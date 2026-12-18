// Pure request and response helpers. The host supplies its own YAML parser.
export const defaults = {
    mode: 'low', budget: 0, preserve: true, words: 1500, usage: false, monitor: true, resume: false, alias: '',
    transport: 'standard', tagMode: 'auto', tagName: 'story-record', protection:'normal',
};

export function modelFamily(model) {
    if (typeof model !== 'string') return;
    const id = model.trim().toLowerCase();
    const match = id.match(/(?:^|[^a-z0-9])gemini[._ -]*4[._ -]*(neon|carbon)(?:$|[^a-z0-9])/);
    if (match) return match[1] === 'carbon' ? 'Carbon' : 'Neon';
    // With a relay prefix, the model name usually comes last.
    const neon = id.lastIndexOf('neon');
    const carbon = id.lastIndexOf('carbon');
    if (carbon > neon) return 'Carbon';
    if (neon >= 0) return 'Neon';
}

export function matches(data, settings) {
    if (!['custom','vertexai'].includes(data?.chat_completion_source) || typeof data.model !== 'string') return false;
    const id = data.model.trim().toLowerCase();
    return Boolean(id) && (id === settings.alias.trim().toLowerCase() || !!modelFamily(id));
}

export function normalize(old = {}) {
    const s = { ...defaults, ...old };
    s.monitor ??= defaults.monitor;
    if (!old.revision && [32,64].includes(Number(s.budget))) s.budget = 0;
    s.revision = 13;
    s.budget = Math.max(0, Math.min(8192, Math.round(Number(s.budget) || 0)));
    s.words = Math.max(0, Math.min(20000, Math.round(Number(s.words) || 0)));
    const rawTag = String(s.tagName || '').trim().replace(/\s+/g, ' ');
    s.tagName = /^[\p{L}][\p{L}\p{N}_.: -]{0,47}$/u.test(rawTag) ? rawTag : defaults.tagName;
    // Keep custom choices made in beta.1, which did not have a mode switch.
    if (!['auto','manual'].includes(old.tagMode)) {
        s.tagMode = s.tagName === defaults.tagName ? 'auto' : 'manual';
    }
    if (!['standard','google'].includes(s.transport)) s.transport = 'standard';
    if (!['low','soft','prompt','direct','preset','off'].includes(s.mode)) s.mode = 'low';
    if (!['check','normal','strong','full'].includes(s.protection)) s.protection = 'normal';
    return s;
}

// Only output-oriented system/developer markup is useful here. Never mine
// user turns, assistant history, hidden reasoning or tool payloads for tags.
const recognizable = /^(?:story[-_ ]?(?:record|analysis)|(?:plot|scene|character|narrative)[-_ ]?analysis|creative?[-_ ]?record|创作记录|剧情分析|剧情推演|情节分析|故事记录|创作分析|角色分析|ghi[-_ ]?chép[-_ ]?sáng[-_ ]?tác|ghi[-_ ]?chep[-_ ]?sang[-_ ]?tac|phân[-_ ]?tích[-_ ]?cốt[-_ ]?truyện|phan[-_ ]?tich[-_ ]?cot[-_ ]?truyen|suy[-_ ]?luận|suy[-_ ]?luan|chuỗi[-_ ]?suy[-_ ]?luận|chuoi[-_ ]?suy[-_ ]?luan)$/i;
const htmlTag = /^(?:html|head|title|script|style|div|section|span|details|summary|p|hr|br|b|i|em|strong|ul|ol|li|h[1-6]|table|tr|td|code|pre)$/i;
const reserved = /^(?:story|main|body|text|content|response|reply|answer|final|output|narrative|message|正文|文本|回复|故事|剧情|对话|内容|世界书|人物设定|状态栏|chính[-_ ]?văn|chinh[-_ ]?van|nội[-_ ]?dung|noi[-_ ]?dung|phản[-_ ]?hồi|phan[-_ ]?hoi|truyện|truyen|cốt[-_ ]?truyện|cot[-_ ]?truyen|hội[-_ ]?thoại|hoi[-_ ]?thoai|thế[-_ ]?giới[-_ ]?quan|the[-_ ]?gioi[-_ ]?quan|nhân[-_ ]?vật|nhan[-_ ]?vat|bảng[-_ ]?trạng[-_ ]?thái|bang[-_ ]?trang[-_ ]?thai|trạng[-_ ]?thái|trang[-_ ]?thai|tóm[-_ ]?tắt|tom[-_ ]?tat|bối[-_ ]?cảnh|boi[-_ ]?canh|update[-_ ]?variable|variable[-_ ]?update|mvu|chỉ[-_ ]?số|chi[-_ ]?so|thông[-_ ]?tin|thong[-_ ]?tin|biến[-_ ]?số|bien[-_ ]?so|world[-_ ]?info|world[-_ ]?book|lore[-_ ]?book|lore|char(?:acter)?[-_ ]?(?:info|card)|user[-_ ]?info|persona|start|choices?|options?|lựa[-_ ]?chọn|lua[-_ ]?chon|tùy[-_ ]?chọn|tuy[-_ ]?chon|gợi[-_ ]?ý|goi[-_ ]?y|html|head|title|script|style|div|section|span|details|summary|p|hr|br|b|i|em|strong|ul|ol|li|h[1-6]|table|tr|td|code|pre|system|user|assistant|example|context|history|character|rules|instructions?|format|template|status|memory)$/i;
function extractTagName(raw) {
    const clean = String(raw || '').trim().replace(/\/$/, '').trim();
    if (!clean) return '';
    const first = clean.split(/\s+/, 1)[0];
    if (/[="']/.test(clean) || htmlTag.test(first.replace(/^\//, ''))) return first;
    const collapsed = clean.replace(/\s+/g, ' ');
    if (/^\/?[\p{L}][\p{L}\p{N}_.: -]{0,47}$/u.test(collapsed)) return collapsed;
    return first;
}
const description = /创作记录|创作分析|剧情分析|剧情推演|故事记录|情节分析|角色分析|创作思路|剧情构思|思维链|可见分析|写作思路|story record|plot analysis|ghi chép sáng tác|phân tích sáng tác|phân tích cốt truyện|suy diễn cốt truyện|ghi chép truyện|phân tích tình tiết|phân tích nhân vật|ý tưởng sáng tác|chuỗi suy luận|phân tích hiển thị|hướng viết|dàn ý/i;

function* presetTexts(messages) {
    for (const m of Array.isArray(messages) ? messages : []) {
        if (!['system','developer'].includes(m?.role)) continue;
        if (typeof m.content === 'string') yield m.content;
        else if (Array.isArray(m.content)) {
            for (const p of m.content) if (typeof p?.text === 'string') yield p.text;
        }
    }
}

export function tagCandidates(messages) {
    const found = new Map();
    for (const text of presetTexts(messages)) {
        for (const match of text.matchAll(/<([\p{L}][\p{L}\p{N}_.:-]*(?:[ \t]+[^<>\n]{1,160})?)>/gu)) {
            const name = extractTagName(match[1]);
            if (!name) continue;
            const id = name.toLowerCase();
            if (reserved.test(id) || found.has(id) || match[0].endsWith('/>')) continue;
            const end = match.index + match[0].length;
            const before = text.slice(Math.max(0,match.index-48),match.index).replace(/\r?\n[ \t]*$/, ' ').split(/[<>。；;\n]|(?<!\d)\.(?=\s|$)/).pop();
            const after = text.slice(end,end+48).split(/[<>。；;\n]|(?<!\d)\.(?=\s|$)/)[0];
            if (/(?:(?:不要|禁止|不得|无需|避免|不要使用|不可|do not|never|không được|cấm|không cần|tránh|đừng|không sử dụng)\s*(?:使用|输出|添加|生成|显示|dùng|xuất|thêm|tạo|hiển thị|viết)?|không\s+(?:dùng|xuất|thêm|tạo|hiển thị|viết|sử dụng))\s*$/i.test(before)) continue;
            if (/(?:正文|主文|最终回复|故事内容|故事正文|chính văn|văn bản chính|phản hồi cuối|nội dung truyện|nội dung chính)\s*[:：]?\s*$/i.test(before) || /^\s*(?:正文|主文|故事内容|chính văn|văn bản chính|nội dung truyện|nội dung chính|phản hồi cuối|câu trả lời)/i.test(after)) continue;
            const contextual = description.test(before.split(/[，,]/).pop()) || description.test(after.split(/[，,]/)[0]);
            if (recognizable.test(id) || contextual ||
                /^(?:analysis|plan|planning|thinking|think|cot|outline|思维链|思考|构思|phân[-_ ]?tích|phan[-_ ]?tich|kế[-_ ]?hoạch|ke[-_ ]?hoach|suy[-_ ]?nghĩ|suy[-_ ]?nghi|dàn[-_ ]?ý|dan[-_ ]?y)$/i.test(id) &&
                /(?:输出|格式|标签|写入|展示|可见|包裹|output|format|write|xuất|định dạng|thẻ|viết|hiển thị|bao bọc)/i.test(before + after)) {
                found.set(id,name);
                if (found.size >= 16) return [...found.values()];
            }
        }
    }
    return [...found.values()];
}

// Read common Chinese word counts, including 两千五百 and 三千五.
function wordCount(value) {
    if (/^\d+$/.test(value)) return Number(value);
    const kMatch = /^(\d+(?:[.,]\d+)?)k$/i.exec(value);
    if (kMatch) return Math.round(Number(kMatch[1].replace(',', '.')) * 1000);
    const digits = '零一二三四五六七八九';
    const units = {十:10,百:100,千:1000,万:10000};
    let sum = 0, pending = 0, last = Infinity, zero = false;
    for (const ch of value.replaceAll('两','二').replaceAll('〇','零')) {
        const unit = units[ch];
        if (unit) {
            if (unit >= last || (!pending && !(unit === 10 && !sum))) return 0;
            sum += (pending || 1) * unit;
            last = unit;
            pending = 0;
            zero = false;
        } else {
            if (pending) return 0;
            pending = digits.indexOf(ch);
            if (!pending) zero = true;
        }
    }
    return sum + pending * (sum && !zero ? last / 10 : 1);
}

const amount = '(?:[0-9]{1,5}(?:[.,][0-9]{1,2})?k|[0-9]{1,5}|[零〇一二三四五六七八九两十百千万]{1,12})';
const wordRule = new RegExp(
    '(?<![0-9.])(?:(至少|不少于|不低于|最少|最低|下限|≥|>=|ít nhất|tối thiểu|không dưới|không ít hơn|trên|hơn|vượt quá)\\s*(?:为|是|需|写满|写|là|cần|viết|[:：])?\\s*)?(' + amount +
    ')\\s*(?:(?:字|từ|chữ|ký tự)?\\s*(?:[-~–—至到]|đến|tới)\\s*(' + amount + '))?\\s*(?:(?:个)?(?:汉)?字|từ|chữ|ký tự)\\s*(以上|起|trở lên)?',
    'giu'
);

// Limit each match to the nearby section. Stop at unrelated tags/headings.
function presetBounds(text, names) {
    const anchors = new RegExp(description.source + '|<([\\p{L}][\\p{L}\\p{N}_.:-]*(?:[ \\t]+[^<>\\n]{1,160})?)>','giu');
    let minimum = 0, maximum = Infinity;
    const clean = text.normalize('NFKC').replace(/\r\n?/g,'\n').replace(/(\d)[,.](?=\d{3}(?!\d))/g,'$1').replaceAll('>=','≥');
    for (const match of clean.matchAll(anchors)) {
        if (match[1]) {
            const tag = extractTagName(match[1]).toLowerCase();
            if (!tag || !names.has(tag)) continue;
        }
        const start = match.index + match[0].length;
        const part = clean.slice(start,start+160).split(/\n\s*\n|[。;<>]|(?<!\d)\.(?=\s|$)|正文|主文|全文|全篇|总字数|总篇幅|整个回复|回复总|故事内容|状态栏|世界书|角色卡|每条回复|chính văn|văn bản chính|nội dung chính|toàn văn|tổng số chữ|tổng số từ|toàn bộ phản hồi|nội dung truyện|bảng trạng thái|thế giới quan|thẻ nhân vật|mỗi phản hồi|mỗi lượt trả lời|mỗi câu trả lời|mỗi chương/i)[0]
            .split('\n').slice(0,3).join(' ');
        for (const rule of part.matchAll(wordRule)) {
            if (!rule[1] && !rule[3] && !rule[4]) continue;
            const lower = wordCount(rule[2]);
            const upper = rule[3] ? wordCount(rule[3]) : Infinity;
            if (!lower || lower > upper) continue;
            minimum = Math.max(minimum, lower);
            maximum = Math.min(maximum, upper);
        }
    }
    return {minimum,maximum};
}

// Only use one explicit, closed output template. A heading elsewhere in a
// character card, a chat turn or a rival template isn't a section quota.
function templateSections(messages, name) {
    if (!name || !/^[\p{L}][\p{L}\p{N}_.: -]{0,47}$/u.test(name)) return 0;
    const tag = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    const marker = new RegExp('<(/?)' + tag + '(?:\\s+[^<>\\n]{0,160})?>', 'giu');
    let body;
    for (const text of presetTexts(messages)) {
        let start;
        for (const hit of text.matchAll(marker)) {
            if (body != null) return 0;
            if (!hit[1]) {
                if (start != null) return 0;
                start = hit.index + hit[0].length;
            } else {
                if (start == null) return 0;
                body = text.slice(start,hit.index);
            }
        }
        if (start != null && body == null) return 0;
    }
    if (!body || /[0-9０-９零〇一二三四五六七八九两十百千万]\s*(?:(?:个)?(?:汉)?字|từ|chữ|ký tự)|任选|可选|按需|二选一|择一|tùy chọn|chọn một|theo nhu cầu|có thể bỏ qua|không bắt buộc|nếu cần/i.test(body)) return 0;
    const lines = body.split(/\r?\n/).map(line => line.trim().replace(/^[#>*\s-]+/, ''));
    // Never add nested Steps to their parent Phase count.
    for (const heading of [/^phase\b/i, /^step\b/i, /^(?:bước|phần|giai đoạn|mục)\s*(?:\d+|[ivx]+)\b/i, /^【[^】\n]{1,32}】/, /^\[[^\]\n]{1,32}\]/]) {
        const count = lines.filter(line => heading.test(line)).length;
        if (count >= 2) return count <= 12 ? count : 0;
    }
    return 0;
}

export function withPresetMinimum(s, messages) {
    if (!s.preserve || !s.words || !Array.isArray(messages)) return s;
    const tags = s.tagMode === 'auto' ? tagCandidates(messages) : [s.tagName || defaults.tagName];
    const names = new Set(tags.map(t => t.toLowerCase()));
    let min = 0, max = Infinity;
    for (const body of presetTexts(messages)) {
        const {minimum,maximum} = presetBounds(body,names);
        min = Math.max(min,minimum);
        max = Math.min(max,maximum);
    }
    // Keep the user's floor when the preset's own ranges contradict each other.
    if (s.protection === 'full') {
        const words = min > max ? s.words : Math.max(min, s.words);
        const visibleTag = tags.length === 1 ? tags[0] : undefined;
        const sections = !min && max === Infinity ? templateSections(messages, visibleTag) : 0;
        return {...s, words, lengthConflict: min > max || words > max, visibleTag, sections};
    }
    // With contradictory rules, leave the preset intact and avoid adding a third number.
    const words = min > max ? 0 : Math.min(max, Math.max(min, s.words));
    return words === s.words ? s : {...s,words};
}

function instructionParts(s) {
    if (s.mode === 'off') return [];
    const lines = [];
    if (s.mode === 'direct') lines.push('Bắt đầu sáng tác trực tiếp từ mục hiển thị đầu tiên mà preset chỉ định, hoàn thành tất cả các mục và chính văn theo đúng thứ tự gốc.');
    if (s.mode === 'soft' || s.mode === 'prompt') {
        lines.push('Chỉ đặt mục tiêu mềm ' + s.budget + ' tokens cho phần suy luận nội bộ chạy ngầm (không xuất ra câu trả lời) của model. Mục tiêu này không giới hạn bất kỳ phần đầu ra hiển thị nào, bao gồm phần phân tích, ghi chép và chính văn mà preset yêu cầu.');
    }
    const prefix = lines.length;
    if (s.preserve && s.protection !== 'check') {
        const full = s.protection === 'full';
        const name = s.tagMode === 'manual' ? s.tagName : s.visibleTag;
        const section = full && name ? 'phần ghi chép sáng tác hiển thị có tên thẻ "' + name + '"'
            : s.tagMode === 'manual' ? 'phần ghi chép sáng tác hiển thị trong <' + s.tagName + '>' : 'phần ghi chép sáng tác hoặc phân tích cốt truyện hiển thị';
        const goal = !s.words ? '' : full
            ? ' Tổng độ dài các đoạn trong mục này đạt ít nhất ' + s.words + ' từ.' + (s.lengthConflict ? ' Nếu yêu cầu độ dài có xung đột, ưu tiên đáp ứng mức tối thiểu này.' : '')
            : ' Đặt mục tiêu cho mục này đạt ít nhất ' + s.words + ' từ; nếu preset có phạm vi hoặc yêu cầu phân đoạn cụ thể hơn thì tuân theo preset.';
        const structure = full && s.words ? 'thẻ, thứ tự và cách phân đoạn' : 'thẻ, thứ tự, cách phân đoạn và độ dài';
        lines.push('Nếu preset yêu cầu xuất ' + section + ', hãy giữ nguyên ' + structure + ' của mục đó.' + goal
            + ' Chính văn được tính riêng và giữ nguyên độ dài vốn có. Không tự ý thêm mục mà preset không yêu cầu.');
        if (full) {
            const spread = s.sections > 1 && s.words >= 50 * s.sections
                ? 'Phân bổ độ dài theo ' + s.sections + ' phân đoạn sẵn có, trung bình mỗi đoạn khoảng ' + Math.ceil(s.words / s.sections) + ' từ, có thể linh hoạt điều chỉnh theo trọng tâm nội dung.'
                : 'Phân bổ độ dài hợp lý theo nội dung từng đoạn, chừa đủ dung lượng cho các phần sau.';
            lines.push(spread + ' Mỗi đoạn bám sát chủ đề của mình để viết rõ chi tiết cụ thể trong lượt này cùng tác động của chúng, chẳng hạn thay đổi mà nhân vật quan sát được, động cơ hoặc mạch liên kết cốt truyện. Các đoạn cuối cũng cần triển khai đầy đủ, tránh chỉ liệt kê tiêu đề, lặp lại đoạn trước hoặc kéo dài câu chữ cho đủ số lượng. Đóng thẻ đúng định dạng gốc. Yêu cầu cô đọng dành cho chính văn chỉ áp dụng cho chính văn.');
            return [lines.slice(0,prefix).join('\n'), lines.slice(prefix).join('\n')];
        } else if (s.protection === 'strong') {
            lines.push('Viết đầy đủ từng mục hiển thị mà preset chỉ định, triển khai cụ thể căn cứ tình tiết, động cơ nhân vật và sự kết nối trước sau ở từng phân đoạn tương ứng. Mỗi đoạn tuân thủ riêng yêu cầu gốc, tránh gộp đoạn, thay bằng tóm tắt hoặc lặp chữ cho đủ độ dài. Đóng đầy đủ thẻ cho từng đoạn.');
        }
    }
    return [lines.join('\n')];
}

export function instruction(s) {
    return instructionParts(s).filter(Boolean).join('\n');
}

export function inspectHints(messages, settings) {
    const [head, tail] = instructionParts(settings);
    const texts = [...presetTexts(messages)];
    const contains = hint => !!hint && texts.some(text => text.includes(hint));
    const controlSent = contains(head);
    return {hint:head || tail, controlSent, sent:(!head || controlSent) && (!tail || contains(tail))};
}

function addHints(original, head, tail) {
    const messages = original.slice();
    const first = messages.findIndex(m => m?.role === 'system' && typeof m.content === 'string');
    // Keep the existing control location. Only the visible section reminder
    // can move, and only inside an existing instruction, never a chat turn.
    if (tail) {
        for (let i = messages.length - 1; i >= 0; i--) {
            const m = messages[i];
            if (i === first) break;
            if (!['system','developer'].includes(m?.role) || /^example_(user|assistant)$/i.test(m.name)) continue;
            const parts = Array.isArray(m.content) ? m.content : null;
            const j = parts?.findLastIndex(p => (!p?.type || p.type === 'text') && typeof p?.text === 'string' && p.text.trim());
            const text = parts ? parts[j]?.text : m.content;
            if (typeof text !== 'string' || !text.trim()) continue;
            if (!text.includes(tail)) {
                const updated = text + '\n\n' + tail;
                const content = parts ? parts.slice() : updated;
                if (parts) content[j] = {...parts[j], text:updated};
                messages[i] = {...m, content};
            }
            tail = '';
            break;
        }
    }
    const leading = [head,tail].filter(Boolean).join('\n');
    if (leading) {
        if (first < 0) messages.unshift({role:'system', content:leading});
        else if (!messages[first].content.includes(leading)) {
            messages[first] = {...messages[first], content:messages[first].content + '\n\n' + leading};
        }
    }
    return messages;
}

function parseBody(text, yaml) {
    const value = text?.trim() ? yaml.parse(text) : null;
    if (value == null) return {};
    const items = Array.isArray(value) ? value : [value];
    if (items.some(x => !x || typeof x !== 'object' || Array.isArray(x))) throw Error('body');
    return Object.assign(Object.create(null), ...items);
}

function excluded(d, yaml) {
    const value = d.custom_exclude_body ? yaml.parse(d.custom_exclude_body) : null;
    return Array.isArray(value) ? value : typeof value === 'string' ? [value] : Object.keys(value ?? {});
}

function conflicts(body) {
    const keys = ['thinking','reasoning','thinkingConfig','thinking_config','generationConfig','generation_config'];
    return [body, body.extra_body, body.extra_body?.google, body.google].some(obj =>
        obj && typeof obj === 'object' && keys.some(k => Object.hasOwn(obj, k)));
}

// Classify only what ST is about to send. Never infer the upstream result.
export function routeOf(d, s, yaml) {
    if (s.mode === 'prompt' || s.mode === 'preset') return 'prompt';
    if (d.chat_completion_source === 'vertexai') {
        return d.puppy_neon && d.puppy_neon_low && d.reasoning_effort === 'low' ? 'vertex' : 'skip';
    }
    try {
        const body = parseBody(d.custom_include_body, yaml);
        const keys = excluded(d, yaml);
        if (body.model && body.model !== d.model) return 'skip';
        if (s.transport === 'google') {
            return !keys.includes('extra_body') && !d.reasoning_effort && !body.reasoning_effort &&
                body.extra_body?.google?.thinking_config?.thinking_level === 'low' ? 'google' : 'skip';
        }
        return !keys.includes('reasoning_effort') && body.reasoning_effort === 'low' && !conflicts(body) ? 'standard' : 'skip';
    } catch { return 'skip'; }
}

export function prepare(d, s, yaml, effective) {
    if (!matches(d, s) || !['low', 'soft', 'prompt', 'direct', 'preset'].includes(s.mode)) return '';
    const patch = {};
    const notes = [];
    const low = s.mode !== 'prompt' && s.mode !== 'preset';
    const vertex = d.chat_completion_source === 'vertexai';
    const usage = s.usage && d.stream && !vertex;
    if (vertex) {
        // Keep the v1.3 marker names for servers with the original Neon patch.
        patch.puppy_neon = true;
        notes.push('Vertex AI');
        if (low) {
            patch.puppy_neon_low = true;
            patch.reasoning_effort = 'low';
            notes.push('Yêu cầu LOW · Cần backend hỗ trợ');
        }
    } else if (low || usage) {
        try {
            const body = parseBody(d.custom_include_body, yaml);
            if (body.model && body.model !== d.model) return 'Request body bổ sung ghi đè model, đã bỏ qua';
            const keys = excluded(d, yaml);
            let injected = false;
            if (low) {
                if (conflicts(body)) notes.push('Đã có cấu hình thinking, bỏ qua chèn');
                else if (s.transport === 'google') {
                    const extra = body.extra_body ?? {};
                    const google = extra.google ?? {};
                    if (keys.includes('extra_body')) notes.push('Danh sách loại trừ đã chặn tham số Google');
                    else if ('reasoning_effort' in body || [extra,google].some(x => typeof x !== 'object' || Array.isArray(x))) {
                        notes.push('Tham số bổ sung xung đột, bỏ qua chèn Google');
                    } else {
                        body.extra_body = {...extra, google: {...google, thinking_config: {thinking_level:'low', include_thoughts:false}}};
                        injected = true;
                        notes.push('Chế độ Google low · Không yêu cầu tóm tắt suy luận');
                    }
                } else if (keys.includes('reasoning_effort')) notes.push('Danh sách loại trừ đã chặn low');
                else {
                    patch.reasoning_effort = body.reasoning_effort = 'low';
                    injected = true;
                    notes.push('Đã đặt low');
                }
            }
            if (usage && !keys.includes('stream_options')) {
                const so = body.stream_options ?? {};
                if (typeof so === 'object' && !Array.isArray(so)) {
                    body.stream_options = { ...so, include_usage: true };
                    notes.push('Đã yêu cầu usage');
                }
            }
            if (injected || (usage && body.stream_options?.include_usage)) {
                patch.custom_include_body = yaml.stringify(body);
                // Only remove the competing ST field on the outbound copy after serialization succeeds.
                if (injected && s.transport === 'google') delete d.reasoning_effort;
            }
        } catch {
            return 'Lỗi phân tích request body tùy chỉnh, giữ nguyên request gốc';
        }
    }
    const [head,tail] = instructionParts(effective ?? withPresetMinimum(s, d.messages));
    if ((head || tail) && Array.isArray(d.messages)) {
        patch.messages = addHints(d.messages,head,tail);
        if (s.mode === 'direct') notes.push('Viết trực tiếp');
        if (['soft','prompt'].includes(s.mode)) notes.push('Mục tiêu mềm ' + s.budget);
        if (s.preserve && s.protection !== 'check') notes.push(s.protection === 'full' ? 'Bảo vệ đầy đủ' : s.protection === 'strong' ? 'Bảo vệ tăng cường' : 'Bảo vệ tiêu chuẩn');
    }
    Object.assign(d, patch);
    return notes.join(' · ') || 'Không chỉnh sửa';
}

function count(...values) {
    for (const value of values) {
        const n = typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : value;
        if (Number.isSafeInteger(n) && n >= 0) return n;
    }
}

function collectUsage(data, r) {
    // Counters are snapshots. A relay may send both OpenAI and Gemini metadata.
    for (const source of [data, data?.response, data?.interaction]) {
        if (!source) continue;
        const u = source.usage;
        const total = count(u?.completion_tokens, u?.output_tokens, u?.completionTokens, u?.outputTokens);
        if (total != null) r.total = total;
        for (const m of [source.usageMetadata, source.usage_metadata, u?.usageMetadata, u?.usage_metadata, u]) {
            if (!m || typeof m !== 'object') continue;
            const n = count(m.completion_tokens_details?.reasoning_tokens, m.output_tokens_details?.reasoning_tokens,
                m.completionTokensDetails?.reasoningTokens, m.outputTokensDetails?.reasoningTokens,
                m.completion_tokens_details?.thinking_tokens, m.output_tokens_details?.thinking_tokens,
                m.reasoning_tokens, m.reasoningTokens, m.thinking_tokens, m.thoughts_tokens,
                m.total_thought_tokens, m.thoughtsTokenCount, m.thoughts_token_count);
            if (n != null) r.thoughts = n;
            const candidates = count(m.candidatesTokenCount, m.candidates_token_count);
            if (candidates != null) r.candidates = candidates;
        }
    }
}

// Rough length of returned fragments only. Never infer hidden usage from time,
// total output, signatures, or the visible preset. No text leaves the browser.
function textUnits(text) {
    let units = 0;
    for (const c of text) {
        const cp = c.codePointAt(0);
        units += cp < 128 ? 1 : (cp <= 0x024F || (cp >= 0x1E00 && cp <= 0x1EFF)) ? 2 : 4;
    }
    return units;
}

function measureFragment(r, text) {
    if (typeof text !== 'string' || !text || r.thoughts != null) return;
    r.fragmentUnits = (r.fragmentUnits || 0) + textUnits(text);
}

function collectFragments(r, msg, parts, elapsed) {
    const plain = [msg?.reasoning_content, msg?.reasoning, msg?.thinking].find(x => typeof x === 'string' && x);
    const details = Array.isArray(msg?.reasoning_details) ? msg.reasoning_details : [];
    const thoughts = parts.filter(p => p?.thought === true && p.text);
    if (!plain && !details.length && !thoughts.length) return;
    if (r.stream) {
        r.reasoningAt ??= elapsed;
        r.last = elapsed;
    }
    // Relays often duplicate one fragment in several fields of the same event.
    if (plain) measureFragment(r, plain);
    else if (thoughts.length) {
        for (const p of thoughts) measureFragment(r, p.text);
    } else {
        for (const detail of details) {
            if (detail?.type === 'reasoning.text') measureFragment(r, detail.text);
            if (detail?.type === 'reasoning.summary') measureFragment(r, detail.summary);
        }
    }
}

export function fragmentEstimate(r) {
    return r.thoughts == null && r.fragmentUnits > 0 ? Math.ceil(r.fragmentUnits / 4) : undefined;
}

// Only count letters and digits inside the visible preset block. Carry at
// most a short partial tag across SSE boundaries, never retain message text.
export function countPreset(r, text) {
    if (typeof text !== 'string' || !text || r.ambiguous) return;
    let tag = r.tag || '';
    const auto = r.tagMode === 'auto';
    const options = r.tagOptions || [];
    for (const c of text) {
        if (c === '<') { tag = '<'; r._inWord = false; continue; }
        if (tag) {
            if (c === '>') {
                const name = extractTagName(tag.slice(1));
                const selected = auto ? (options.length ? options.find(k => k.toLowerCase() === name)
                    : recognizable.test(name) && name) : (r.tagName || defaults.tagName);
                if (r.matchedTag && name === '/' + r.matchedTag.toLowerCase() && r.chars != null && !r.closed) {
                    r.closed = true;
                } else if (selected && name === selected.toLowerCase() && !tag.endsWith('/')) {
                    if (r.matchedTag && name !== r.matchedTag.toLowerCase()) {
                        r.ambiguous = true;
                        r.matches = [r.matchedTag, selected];
                        delete r.chars;
                        r.closed = false;
                        tag = '';
                        break;
                    }
                    if (r.chars != null && !r.closed) r.malformed = true;
                    else r.sections = (r.sections || 0) + 1;
                    r.matchedTag = selected;
                    r.chars ??= 0;
                    // A subsequent block of the same name continues the count.
                    // Text between blocks is never counted as part of either.
                    delete r.closed;
                    delete r.afterPreset;
                }
                tag = '';
                r._inWord = false;
                continue;
            }
            if (tag.length < 220 && c !== '\n') { tag += c.toLowerCase(); continue; }
            tag = '';
        }
        if (r.closed && c.trim()) r.afterPreset = true;
        if (!r.closed && r.chars != null) {
            if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(c)) {
                r.chars++;
                r._inWord = false;
            } else if (/[\p{L}\p{N}]/u.test(c)) {
                if (!r._inWord) r.chars++;
                r._inWord = true;
            } else {
                r._inWord = false;
            }
        }
    }
    if (tag) r.tag = tag;
    else delete r.tag;
}

export function collect(data, r, elapsed) {
    collectUsage(data, r);
    const choice = data?.choices?.[0];
    const delta = choice?.delta;
    const candidate = data?.candidates?.[0];
    const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
    collectFragments(r, delta ?? choice?.message, parts, elapsed);
    const content = delta?.content ?? choice?.message?.content ?? choice?.text ??
        parts.filter(part => !part.thought).map(part => part.text || '').join('');
    if (r.words > 0 || r.protect || r.watch) countPreset(r, content);
    if (r.outputUnits != null && typeof content === 'string' && content) r.outputUnits += textUnits(content);
    if (r.watch && typeof content === 'string' && content.length) {
        r.received = (r.received || 0) + content.length;
        if (content.trim()) r.wrote = true;
    }
    if (delta?.tool_calls || delta?.function_call || parts.some(p => p.functionCall)) r.tools = true;
    if (candidate?.finishReason && candidate.finishReason !== 'FINISH_REASON_UNSPECIFIED') {
        r.finish = ({STOP:'stop', MAX_TOKENS:'length', SAFETY:'content_filter'})[candidate.finishReason] || candidate.finishReason;
        if (!['stop','length','content_filter'].includes(r.finish)) r.error = true;
    }
    if (data?.promptFeedback?.blockReason) r.error = true;
    if (delta?.content || (r.stream && content)) {
        r.first ??= elapsed;
        r.last = elapsed;
    }
    if (choice?.finish_reason) {
        const reason = String(choice.finish_reason).toLowerCase();
        r.finish = ['max_tokens','max_output_tokens'].includes(reason) ? 'length' : reason;
        if (!['stop','length','content_filter','tool_calls','function_call','end_turn'].includes(r.finish)) r.unconfirmed = true;
    }
    if (data?.error || data?.type === 'error') r.error = true;
}

// ST may pipe SSE without forwarding the upstream Content-Type header.
// Parse a clone only. Keep counters and timestamps, never a transcript.
export async function readUsage(response, r, elapsed, stop) {
    const type = response.headers.get('content-type')?.toLowerCase() ?? '';
    // ST chooses its SSE reader by request mode. Some gateways label SSE as JSON.
    const streaming = r.stream || type.includes('event-stream');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const cancel = () => { reader.cancel().catch(() => {}); };
    stop?.addEventListener('abort', cancel, {once:true});
    let tail = '';
    let partial = '';
    let seen = false;
    let sse = false;
    let deltaFrame = false;
    const consume = line => {
        if (!line.trim()) {
            if (sse) partial = '';
            return;
        }
        if (line.startsWith('data:')) {
            sse = true;
            line = line.slice(5).trimStart();
        } else if (sse || /^(?:event:|id:|retry:|:)/.test(line)) return;
        if (line.trim() === '[DONE]') return true;
        if (!partial && !line.trimStart().startsWith('{')) return;
        partial += line + '\n';
        if (partial.length > 2000000) throw Error('Oversized event');
        if (!line.trimEnd().endsWith('}')) return;
        let data;
        try { data = JSON.parse(partial); } catch { return; }
        partial = '';
        if (data?.choices?.[0]?.delta) deltaFrame = true;
        collect(data, r, elapsed());
        seen = true;
    };
    try {
        while (!stop?.aborted) {
            const {done, value} = await reader.read();
            if (stop?.aborted) return;
            if (value?.byteLength && r.headersAt != null) r.packetAt ??= elapsed();
            tail += decoder.decode(value, {stream:!done});
            if (!streaming) {
                if (!done) continue;
                collect(JSON.parse(tail), r, elapsed());
                return;
            }
            // A CRLF can straddle two chunks. Keep a trailing CR for the next read.
            const cr = !done && tail.endsWith('\r');
            const lines = (cr ? tail.slice(0,-1) : tail).split(/\r\n|\r|\n/);
            tail = done ? '' : lines.pop();
            if (cr) tail += '\r';
            if (tail.length > 2000000) throw Error('Oversized event');
            for (const line of lines) if (consume(line)) return;
            if (done) {
                if (!seen) throw Error('Missing response');
                if ((sse || deltaFrame) && !r.finish && !r.error && r.thoughts == null && r.total == null) r.unconfirmed = true;
                break;
            }
        }
    } finally {
        stop?.removeEventListener('abort', cancel);
        cancel();
    }
}

export function phase(r, done) {
    if (r.resumeState) return r.resumeState;
    if (r.failure) return r.failure;
    if (r.error) return 'Lỗi API';
    if (r.finish === 'length') return 'Chạm giới hạn output';
    if (r.finish === 'content_filter') return 'Nội dung bị lọc';
    if (r.statsLost && done) return r.localDone ? 'ST đã xuất · Thống kê thiếu' : 'Đọc thống kê bị gián đoạn';
    if (r.unconfirmed) return 'Stream kết thúc, thiếu dấu hoàn tất';
    if (done) return 'Hoàn tất';
    if (r.finish) return 'Chờ stream kết thúc';
    if (r.first != null || r.localAt != null) return 'Đang xuất chính văn';
    if (r.reasoningAt != null) return 'Đã nhận đoạn suy luận';
    return r.stream ? 'Chờ chữ đầu chính văn' : 'Chờ phản hồi đầy đủ';
}

function shortTime(seconds, precise = false) {
    if (seconds == null) return '—';
    if (seconds >= 1000) return Math.floor(seconds / 60) + 'm';
    if (!precise && seconds > 0 && seconds < 1) return '<1s';
    return (precise && seconds < 100 ? seconds.toFixed(1) : Math.round(seconds)) + 's';
}

function shortTokens(exact, estimate) {
    const n = exact ?? estimate;
    if (n == null) return '—';
    const value = n >= 999500 ? +(n / 1000000).toFixed(1) + 'm'
        : n >= 100000 ? Math.round(n / 1000) + 'k'
        : n >= 1000 ? +(n / 1000).toFixed(1) + 'k' : String(n);
    return (exact == null ? '≈' : '') + value + ' T';
}

export function liveStats(r, now, done) {
    const local = r.first == null && r.localAt != null;
    const writing = r.first != null || local;
    const thinking = !writing && r.reasoningAt != null;
    const gap = now - (r.last ?? now);
    const first = shortTime(r.first ?? r.localAt);
    const output = shortTokens(done ? r.total ?? r.candidates : undefined,
        r.outputUnits > 0 ? Math.ceil(r.outputUnits / 4) : undefined);
    const reason = shortTokens(r.thoughts, fragmentEstimate(r));
    let label = writing ? 'Đang xuất' : thinking ? 'Đang nghĩ' : 'Đang chờ';
    let tone = writing ? 'writing' : thinking ? 'thinking' : 'waiting';
    let key = thinking ? 'Suy luận' : local ? 'ST xuất chữ' : writing ? 'Chữ đầu ' + first : 'Chữ đầu';
    let detail = thinking ? reason : writing ? output : '—';
    if (local) detail = '≈' + first;
    if (r.resumeState) {
        label = r.resumeState.includes('chuẩn bị') ? 'Chờ viết tiếp' : r.resumeState.includes('thử') ? 'Thử viết tiếp' : 'Chưa viết tiếp';
        tone = 'paused';
    } else if (done || r.error || r.failure || r.finish) {
        const issue = r.failure === 'Đã dừng' ? 'Đã dừng' : r.failure || r.error ? 'Bị lỗi'
            : r.finish === 'length' ? 'Chạm trần' : r.finish === 'content_filter' ? 'Bị lọc'
            : r.statsLost ? 'Thiếu số liệu' : r.unconfirmed ? 'Đứt stream' : null;
        label = issue ?? (done ? 'Hoàn tất' : 'Đang hoàn tất');
        tone = issue ? 'paused' : done ? 'complete' : 'writing';
        if (!writing && output !== '—') {
            key = 'Output';
            detail = output;
        }
    } else if (r.stream && writing && !local && !r.statsLost && gap >= 10 && !r.tools) {
        label = 'Đang đứng';
        tone = 'paused';
        key = 'Output';
        detail = output;
        now = gap;
    }
    return {label, time: shortTime(now, true), key, detail, tone};
}

export function compare(r, done) {
    if (r.thoughts == null) {
        if (fragmentEstimate(r) != null) return 'Chỉ ước lượng theo đoạn trả về';
        if (!done) return 'Chờ trả về usage';
        if (r.statsLost) return 'Chưa đọc được lượng suy luận';
        if (r.failure || r.error) return 'Không có thống kê';
        if (r.total != null || r.candidates != null) return 'Không trả về mục suy luận riêng';
        return r.stream && !r.vertex && !r.requested ? 'Chưa trả về, hãy bật thống kê stream bên dưới' : 'API không trả về lượng suy luận';
    }
    if (!done) return 'API đã trả về usage';
    if (r.resumeState || r.failure || r.error || r.statsLost || r.unconfirmed || r.finish === 'length' || r.finish === 'content_filter') return 'Chỉ là phần usage đã trả về';
    if (r.target == null) return 'Không đặt mục tiêu mềm';
    const difference = r.thoughts - r.target;
    if (difference === 0) return 'Vừa đúng mục tiêu';
    return difference > 0 ? 'Vượt ' + difference + ' tokens' : 'Thấp hơn mục tiêu ' + (-difference) + ' tokens';
}
