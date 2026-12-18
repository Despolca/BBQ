import { yaml } from '/lib.js';
import { defaults, normalize, matches, modelFamily, prepare, inspectHints, readUsage, phase, compare, fragmentEstimate, liveStats, routeOf, withPresetMinimum, tagCandidates, countPreset } from './core.js?v=2.3.0';
import { mountTimings, observeDisplay, presetCheck, fullReport, routes, protectionNames } from './insights.js?v=2.3.0';
import { displayName, mountFloating } from './floating.js?v=2.3.0';

import { snapshot, historyPanel } from './history.js?v=2.3.0';
import { stallGuard, trackOutput } from './resume.js?v=2.3.0';

const ctx = SillyTavern.getContext();
const key = 'puppyThinkLess';
const saved = ctx.extensionSettings[key] ?? {
    ...(ctx.extensionSettings.puppyThinkLessBeta22 ?? ctx.extensionSettings.puppyThinkLessBeta21 ?? ctx.extensionSettings.puppyThinkLessBeta2), resume:false,
};
const s = ctx.extensionSettings[key] = normalize(saved);
// Before 2.1, LOW alone never appended a prompt, even with counting enabled.
if (saved.mode === 'low' && saved.protection == null) s.protection = 'check';
const puppy = new URL('./puppy.png', import.meta.url).href;
const icon = (paths, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths}</svg>`;
const modes = [
    ['low','Ép nhẹ','Yêu cầu LOW, không đặt mục tiêu mềm cho suy luận.'],
    ['soft','Ép mạnh','Hạ tham số suy luận, đồng thời dùng prompt chỉ định mục tiêu mềm.'],
    ['direct','Viết trực tiếp','Hạ tham số suy luận, nhắc bắt đầu ngay từ mục hiển thị đầu tiên của preset.'],
    ['prompt','Ép bằng prompt','Chỉ thêm prompt, phù hợp với proxy không hỗ trợ hạ tham số.'],
    ['preset','Chỉ bảo vệ preset','Giữ nguyên thiết lập suy luận của ST, chỉ dùng phần bảo vệ độ dài bên dưới.'],
    ['off','Tắt','Giữ nguyên thiết lập của ST, dừng thống kê của extension.'],
];
const protections = [
    ['check','Chỉ thống kê','Chỉ đối chiếu số từ và thẻ, không chèn thêm yêu cầu độ dài.'],
    ['normal','Tiêu chuẩn','Nhắc giữ nguyên mục hiển thị và độ dài, tự nhận diện yêu cầu độ dài của preset.'],
    ['strong','Tăng cường','Nhấn mạnh viết đủ từng đoạn, bổ sung chi tiết và đóng kín thẻ.'],
    ['full','Đầy đủ','Ưu tiên đáp ứng mục tiêu độ dài, viết đủ từng đoạn, chính văn tính riêng.'],
];
const transports = [
    ['standard','Chế độ chung','Yêu cầu LOW qua reasoning_effort, phù hợp với đa số proxy tương thích OpenAI.'],
    ['google','Chế độ Google','Truyền tham số Google qua extra_body, cần proxy hỗ trợ.'],
];
const chevron = icon('<path d="m9 6 6 6-6 6"/>',16);
const host = document.createElement('div');
host.id = 'puppy-thinkless';
const panel = host.attachShadow({ mode: 'open' });
const $p = selector => panel.querySelector(selector);
panel.innerHTML = `
<link rel="stylesheet" href="${new URL('./style.css?v=2.3.0', import.meta.url).href}">
<div class="live-pill" hidden aria-hidden="true">
 <div data-metrics>
  <b data-live-label></b><span data-live-time></span>
  <span data-live-key></span><span data-live-detail></span>
 </div>
 <div data-quote><b></b><span></span></div>
</div>
<button class="ball puppy-art" type="button" aria-label="${displayName}, bấm mở bảng, kéo để di chuyển" title="${displayName} · Bấm mở / Kéo" aria-controls="puppy-panel" aria-expanded="false">
 <img alt="" src="${puppy}" draggable="false"><i></i>
</button>
<section id="puppy-panel" role="dialog" aria-label="${displayName}" hidden>
 <header>
  <div class="brand">Puppy <em>ThinkLess</em></div>
  <div class="subtitle" title="Neon / Carbon">
   <span class="bbq">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#713834" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
     <g transform="rotate(42 12 12)">
      <path d="M12 -1v26" stroke-width="2"/>
      <rect x="7" y="1" width="10" height="6.5" rx="2.5" fill="#fa967e"/>
      <rect x="7.5" y="7.5" width="9" height="4" rx="1.8" fill="#94c8a2"/>
      <rect x="6.5" y="11.5" width="11" height="7" rx="2.5" fill="#ffbf61"/>
      <path d="M10 1v2m3-2v2m-3 8.5V14m3-2.5V14"/>
     </g>
     <path d="M3 5h5M5.5 2.5v5M18 19h3m-1.5-1.5v3" stroke="#cc6383"/>
    </svg>BBQ Gà Gà
   </span>
   <span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>2.3.0
  </div>
  <img class="mascot" alt="" src="${puppy}" draggable="false">
  <div class="actions">
   <button class="icon" data-pin aria-label="Ghim bảng" title="Ghim bảng" aria-pressed="false">${icon('<path d="m15 3 6 6-2.5 1.5-4 4-.5 4-8.5-8.5 4-.5 4-4Z M9.5 14.5 3 21"/>',17)}</button>
   <button class="icon" data-close aria-label="Đóng bảng" title="Đóng bảng">${icon('<path d="m6 6 12 12M6 18 18 6"/>')}</button>
  </div>
 </header>
 <main>
  <div class="setting-rows">
   <button type="button" data-page="mode">Điều khiển suy luận<span></span>${chevron}</button>
   <button type="button" data-page="transport">Cách tiêm tham số<span></span>${chevron}</button>
  </div>
  <small data-route-note></small>
  <div data-soft>
   <div data-budget>
   <div class="line"><label for="pt-count">Mục tiêu mềm <span>Tokens</span></label>
    <div class="edit"><input id="pt-count" aria-label="Mục tiêu mềm tùy chỉnh" type="number" min="0" max="8192" step="1" inputmode="numeric" data-k="budget">${icon('<path d="m5 15 12-12 4 4-12 12-6 2Z M14 6l4 4"/>',13)}</div>
   </div>
   <div class="nums">${[0,128,256].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>
   <small data-zero>0 chỉ mang nghĩa cố gắng bỏ qua suy luận gốc, không giới hạn độ dài preset.</small>
   </div>
   <label class="switch">Bảo vệ đoạn hiển thị của preset<input type="checkbox" role="switch" data-k="preserve"></label>
   <div class="line length" data-length>
    <label for="pt-words">Mục tiêu chuỗi suy luận <span>từ</span></label>
    <input id="pt-words" type="number" inputmode="numeric" min="0" max="20000" step="1" data-k="words">
   </div>
   <div data-tag>
    <button type="button" data-page="protection">Mức bảo vệ<span></span>${chevron}</button>
    <button type="button" data-page="tagMode">Nhận diện thẻ<span></span>${chevron}</button>
    <small data-protect-note></small>
   </div>
  </div>
  <section class="log" aria-label="Thống kê suy luận gốc">
   <div class="line"><h3>Lượng suy luận</h3><button data-history></button><span class="phase" role="status" data-phase></span></div>
   <div class="line count"><div><b data-stats>—</b><span data-target></span> <span>tokens</span></div><span data-result></span></div>
   <div class="track"><div data-bar></div></div>
   <small data-estimate></small>
   <div class="times">
    <div><b data-reason>—</b>Suy luận đầu</div>
    <div><b data-first>—</b>Chữ đầu</div>
    <div><b data-time>—</b>Tổng thời gian</div>
   </div>
   <small data-preset></small>
   <div data-length-report hidden>
    <div class="line"><b>Độ dài chuỗi suy luận</b><span data-amount></span></div>
    <div class="line" data-progress><div class="track"><div data-fill></div></div><b data-percent></b></div>
    <div data-detail></div>
   </div>
   <small data-extra></small>
   <small data-status></small>
  </section>
  <button type="button" class="line" aria-controls="pt-times" aria-expanded="false" data-times-toggle>Thời gian lượt này<span>Mở rộng</span></button>
  <section id="pt-times" hidden>
   <small data-sent></small><div data-timing></div>
   <small>Tính từ lúc gửi request. Chunk đầu tiên có thể là gói giữ kết nối, mốc hiển thị trên ST được ước lượng theo lần cập nhật đầu tiên của vùng chính văn liên kết. Khi không đo được sẽ hiện —.</small>
  </section>
  <label class="switch resume">Tự viết tiếp sau 10 giây đứng chữ<input type="checkbox" role="switch" data-k="resume"></label>
  <small data-resume-note>Chỉ thử tối đa một lần với chat đơn dạng stream, sẽ gửi thêm request.</small>
  <button type="button" data-page="appearance">
   ${icon('<path d="M12 3a9 9 0 1 0 0 18c2 0 2.5-1.7 1.5-3-1.4-2 0-4 2-4H18c2 0 3-1.6 3-3.5C21 6.5 17 3 12 3Z"/><path d="M7 13h.1M9 8.5h.1M14 7h.1M17.5 10h.1" stroke-width="2.8"/>',16)}
   Giao diện<span data-look-label></span>${chevron}
  </button>
  <details>
   <summary>${icon('<path d="M3 6h4m4 0h10M3 18h10m4 0h4"/><circle cx="9" cy="6" r="2.2"/><circle cx="15" cy="18" r="2.2"/>',16)}Cài đặt thêm${icon('<path d="m6 9 6 6 6-6"/>',16)}</summary>
   <div class="size-control">
    <div>
     <div class="line"><label for="pt-size">Kích thước bong bóng</label><output for="pt-size"></output></div>
     <input id="pt-size" type="range" min="28" max="80" value="44">
     <button type="button" data-size-reset>Khôi phục mặc định</button>
    </div>
    <div class="puppy-art" aria-hidden="true"><img alt="" src="${puppy}" draggable="false"><i></i></div>
   </div>
   <label class="switch">Thanh trạng thái trực tiếp<input type="checkbox" role="switch" data-live-toggle></label>
   <small>Khi bật thống kê usage, thanh sẽ mở lúc đang tạo và tự thu gọn sau 5 giây kết thúc. ≈ là ước lượng.</small>
   <div data-sayings-group>
    <label class="switch">Cún con lẩm bẩm<input type="checkbox" role="switch" data-sayings></label>
    <div data-frequency>
     <div class="nums" role="group" aria-label="Tần suất lẩm bẩm">
      <button type="button" data-rate="rare">Ít nói</button>
      <button type="button" data-rate="normal">Vừa phải</button>
      <button type="button" data-rate="often">Lắm lời</button>
     </div>
     <div class="line"><small data-interval></small><button type="button" data-custom-open aria-expanded="false" aria-controls="pt-editor">Tự viết</button></div>
     <div id="pt-editor" data-custom-editor hidden>
      <label for="pt-sayings">Mỗi dòng một câu, dùng / tách thành 2 vế, mỗi vế tối đa 24 ký tự.</label>
      <textarea id="pt-sayings" rows="3" placeholder="Ôm hôm nay/Vẫn còn tồn kho đầy" maxlength="5000" spellcheck="false"></textarea>
      <small role="status" data-custom-feedback>Tự lưu trên máy này, phát ngẫu nhiên cùng kho câu sẵn có.</small>
     </div>
    </div>
   </div>
   <label class="switch">Đọc thống kê usage<input type="checkbox" role="switch" data-k="monitor"></label>
   <label class="switch" data-option>Kèm thống kê usage khi stream<input type="checkbox" role="switch" data-k="usage"></label>
   <small>Bật mục này nếu stream bị thiếu thống kê. Nếu proxy báo lỗi, hãy tắt đi. Mục tiêu mềm có thể bị vượt quá nhưng sẽ không cắt cụt chính văn.</small>
   <label class="alias">Model ID bổ sung
    <input type="text" placeholder="Tùy chọn, nhập đầy đủ tên model" data-k="alias" autocomplete="off">
   </label>
   <small>Tương thích OpenAI / Vertex AI · v2.3.0</small>
  </details>
 </main>
 <section data-picker hidden aria-labelledby="pt-page-name">
  <div class="picker-head"><button type="button" data-return>‹ Quay lại</button><h3 id="pt-page-name"></h3></div>
  <div data-choices></div>
  <div data-appearance hidden>
   <div role="group" aria-label="Chế độ hiển thị" class="scheme">
    <button type="button" data-mode="light">${icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',16)}Sáng</button>
    <button type="button" data-mode="dark">${icon('<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/><path d="M17 3v5m-2.5-2.5h5"/>',16)}Tối</button>
    <button type="button" data-mode="auto">${icon('<rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8m-4-3v3"/>',16)}Hệ thống</button>
   </div>
   <h3>Bảng màu chủ đề</h3>
   <div role="group" aria-label="Bảng màu chủ đề" class="swatches"></div>
  </div>
  <div data-tag-settings hidden>
   <div class="manual-tag">
    <label for="pt-tag">Chỉ định thủ công</label>
    <div class="line">
     <input id="pt-tag" maxlength="50" placeholder="VD: story-record" autocomplete="off" spellcheck="false" aria-describedby="pt-tag-help">
     <button type="button" data-use-tag>Dùng</button>
    </div>
    <small id="pt-tag-help">Nhập tên thẻ, hoặc dán trực tiếp thẻ mở.</small>
   </div>
   <h3>Ứng viên lượt này</h3>
   <div data-candidates></div>
   <small>Bấm chọn ứng viên để cố định thủ công, có hiệu lực từ lượt tạo tiếp theo. Vẫn giữ nguyên khi đổi preset cho đến khi chuyển lại tự động.</small>
  </div>
 </section>
 <section data-archive hidden>
  <div class="line"><button data-back>‹ Quay lại</button><h3>Lịch sử tạo</h3><button data-clear>Xóa tất cả</button></div>
  <div class="nums archive-tabs"><button data-recent aria-pressed="true">Gần đây</button><button data-compare aria-pressed="false">So sánh</button></div>
  <small data-memory></small><div data-list></div>
 </section>
</section>`;
const ui = mountFloating(host, panel);
const timings = mountTimings(panel);
const timingToggle = $p('[data-times-toggle]');
timingToggle.onclick = () => {
    const box = $p('#pt-times');
    box.hidden = !box.hidden;
    timingToggle.setAttribute('aria-expanded',String(!box.hidden));
    timingToggle.querySelector('span').textContent = box.hidden ? 'Mở rộng' : 'Thu gọn';
    if (!box.hidden) box.scrollIntoView({block:'nearest'});
};
const guard = stallGuard(() => SillyTavern.getContext(), () => s.resume && s.monitor && s.mode !== 'off');
let displayed;
const saveRow = historyPanel(panel, deleted => {
    if (displayed && (deleted == null || deleted === displayed)) reset();
});
let options = [];
let recognized = '';
let tagStatus = 'Chờ nhận diện';
function showTag() {
    const el = $p('[data-page=tagMode] span');
    const text = s.tagMode === 'manual' ? 'Thủ công · ' + s.tagName : 'Tự động · ' + (recognized || tagStatus);
    if (el.textContent !== text) el.textContent = el.title = text;
}
function sync() {
    showTag();
    const vertex = SillyTavern.getContext().chatCompletionSettings?.chat_completion_source === 'vertexai';
    const budget = ['soft','prompt'].includes(s.mode);
    $p('[data-page=mode] span').textContent = modes.find(([k])=>k===s.mode)[1];
    const route = $p('[data-page=transport]');
    route.hidden = ['off','prompt','preset'].includes(s.mode);
    route.disabled = vertex;
    route.querySelector('span').textContent = vertex ? 'Vertex gốc' : routes[s.transport];
    $p('[data-route-note]').textContent = [
        s.mode === 'direct' ? 'Mở đầu trực tiếp theo preset, giữ nguyên mục hiển thị.' : '',
        s.mode === 'preset' ? (s.preserve ? 'Giữ nguyên thiết lập suy luận gốc của ST.' : 'Chưa bật bảo vệ độ dài, hiện chỉ quan sát request.')
        : s.mode === 'prompt' ? 'Chỉ dùng prompt điều khiển mục tiêu mềm, không tiêm tham số giảm.'
        : s.mode === 'off' ? '' : vertex ? 'Đang dùng kênh Vertex gốc, backend cũ cần bản patch đi kèm.'
        : s.transport === 'google' ? 'Cần proxy hỗ trợ extra_body. Tắt tóm tắt suy luận nhưng vẫn có suy luận gốc.' : '',
    ].filter(Boolean).join(' ');
    $p('[data-soft]').hidden = s.mode === 'off';
    $p('[data-budget]').hidden = !budget;
    $p('[data-length]').hidden = !s.preserve;
    $p('[data-tag]').hidden = !s.preserve;
    $p('[data-page=protection] span').textContent = protections.find(([value]) => value === s.protection)[1];
    $p('[data-protect-note]').textContent = s.protection === 'check' ? 'Chỉ thống kê, không thêm yêu cầu độ dài.'
        : s.words === 0 ? 'Chỉ giữ nguyên độ dài gốc của preset, không thêm con số.'
        : s.protection === 'full' ? 'Khi preset yêu cầu dài hơn sẽ áp dụng mục tiêu cao hơn.' : 'Điều chỉnh mục tiêu lượt này theo preset, cộng dồn các đoạn cùng tên thẻ.';
    $p('[data-zero]').hidden = s.budget !== 0;
    $p('[data-option]').hidden = !s.monitor || s.mode === 'off' || SillyTavern.getContext().chatCompletionSettings?.chat_completion_source === 'vertexai';
    $p('.resume').hidden = !s.monitor || s.mode === 'off';
    $p('[data-resume-note]').hidden = !s.resume || !s.monitor || s.mode === 'off';
    for (const field of panel.querySelectorAll('[data-k]')) {
        if (field.type === 'checkbox') field.checked = s[field.dataset.k];
        else field.value = s[field.dataset.k];
    }
    for (const btn of panel.querySelectorAll('[data-n]')) btn.setAttribute('aria-pressed', String(+btn.dataset.n === s.budget));
}
let generation = 0;
let timer;
let active = false;
let foregroundSignal;
function hasForeground() {
    if (!foregroundSignal || foregroundSignal.aborted) return false;
    const proc = SillyTavern.getContext().streamingProcessor;
    return proc?.abortController?.signal === foregroundSignal && !proc.isStopped && !proc.isFinished;
}
function reset() {
    active = false;
    foregroundSignal = undefined;
    displayed = null;
    generation++;
    clearInterval(timer);
    const off = s.mode === 'off' || !s.monitor;
    ui.state(off ? 'off' : 'idle');
    ui.live(null);
    timings(null);
    $p('[data-sent]').textContent = '';
    $p('[data-phase]').textContent = s.mode === 'off' ? 'Đã tắt' : s.monitor ? 'Chờ request' : 'Đã tắt thống kê';
    for (const k of ['stats','reason','first','time']) $p('[data-'+k+']').textContent = '—';
    for (const k of ['result','extra','status','preset','estimate']) $p('[data-'+k+']').textContent = '';
    const budget = ['soft','prompt'].includes(s.mode);
    $p('[data-target]').textContent = budget ? ' / ' + s.budget : '';
    $p('[data-bar]').style.width = '0%';
    $p('[data-length-report]').hidden = true;
    $p('.track').hidden = !budget || s.budget === 0;
}
function changed() {
    guard.cancel();
    if (!s.monitor) { s.usage = false; s.resume = false; }
    sync();
    if (active && s.monitor && s.mode !== 'off') {
        $p('[data-route-note]').textContent = 'Thay đổi có hiệu lực từ request tiếp theo, thống kê vẫn hiển thị phản hồi hiện tại.';
    } else reset();
    ctx.saveSettingsDebounced();
}
panel.addEventListener('change', e => {
    const field = e.target;
    const k = field.dataset.k;
    if (!Object.hasOwn(defaults, k)) return;
    s[k] = field.type === 'checkbox' ? field.checked : field.value.trim();
    if (['budget','words'].includes(k)) Object.assign(s, normalize(s));
    changed();
});
const picker = $p('[data-picker]');
const card = $p('#puppy-panel');
let opener, previousScroll;
function returnToMain() {
    picker.hidden = true;
    $p('main').hidden = false;
    card.scrollTop = previousScroll;
    opener?.focus({preventScroll:true});
}
$p('[data-return]').onclick = returnToMain;
function chooseTag(tag) {
    s.tagMode = tag ? 'manual' : 'auto';
    if (tag) s.tagName = tag;
    recognized = '';
    tagStatus = 'Chờ nhận diện';
    if (active) $p('[data-route-note]').textContent = 'Thay đổi có hiệu lực từ request tiếp theo, thống kê vẫn hiển thị phản hồi hiện tại.';
    showTag();
    ctx.saveSettingsDebounced();
    returnToMain();
}
function renderCandidates() {
    const list = $p('[data-candidates]');
    list.replaceChildren();
    if (!options.length) list.textContent = 'Chưa có ứng viên, hãy tạo một lượt rồi xem lại.';
    for (const option of options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = option;
        btn.setAttribute('aria-pressed', String(s.tagMode === 'manual' && s.tagName.toLowerCase() === option.toLowerCase()));
        btn.onclick = () => chooseTag(option);
        list.append(btn);
    }
}
const tagInput = $p('#pt-tag');
$p('[data-use-tag]').onclick = () => {
    const tag = tagInput.value.trim().replace(/^<([^<>]+)>$/, '$1').trim().replace(/\s+/g, ' ');
    if (!tag || normalize({tagName:tag}).tagName !== tag) {
        $p('#pt-tag-help').textContent = 'Vui lòng nhập tên thẻ hợp lệ, tối đa 48 ký tự, không chứa thuộc tính hay ký tự đặc biệt.';
        tagInput.focus();
        return;
    }
    chooseTag(tag);
};
tagInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $p('[data-use-tag]').click(); }
});
for (const row of panel.querySelectorAll('[data-page]')) row.onclick = () => {
    opener = row;
    previousScroll = card.scrollTop;
    const field = row.dataset.page;
    const tags = field === 'tagMode';
    const appearance = field === 'appearance';
    $p('[data-appearance]').hidden = !appearance;
    const entries = appearance ? [] : tags ? [['auto','Tự động nhận diện','Theo preset hiện tại, đối chiếu bằng thẻ hiển thị trong phản hồi.']]
        : {mode:modes,transport:transports,protection:protections}[field];
    $p('#pt-page-name').textContent = {appearance:'Giao diện',tagMode:'Nhận diện thẻ',mode:'Điều khiển suy luận',transport:'Cách tiêm tham số',protection:'Mức bảo vệ'}[field];
    $p('[data-tag-settings]').hidden = !tags;
    if (tags) {
        tagInput.value = s.tagMode === 'manual' ? s.tagName : recognized || (options.length === 1 ? options[0] : '');
        $p('#pt-tag-help').textContent = 'Nhập tên thẻ, hoặc dán trực tiếp thẻ mở.';
        $p('.manual-tag').classList.toggle('selected', s.tagMode === 'manual');
        renderCandidates();
    }
    const list = $p('[data-choices]');
    list.replaceChildren();
    for (const [value,name,description] of entries) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.choice = value;
        button.setAttribute('aria-pressed', String(s[field] === value));
        const badge = value === 'soft' || value === 'standard' ? '<span class="recommended">Khuyên dùng</span>' : '';
        button.innerHTML = `<div><b>${name}</b>${badge}<small>${description}</small></div>${icon('<path d="m5 12 4 4L19 6"/>',20)}`;
        button.onclick = () => {
            if (tags) return chooseTag(null);
            if (s[field] !== value) { s[field] = value; changed(); }
            returnToMain();
        };
        list.append(button);
    }
    $p('main').hidden = true;
    picker.hidden = false;
    card.scrollTop = 0;
    $p('[data-return]').focus({preventScroll:true});
};
for (const btn of panel.querySelectorAll('[data-n]')) btn.addEventListener('click', () => {
    if (+btn.dataset.n !== s.budget) { s.budget = +btn.dataset.n; changed(); }
});
sync();
reset();
if (ctx.eventTypes.CHATCOMPLETION_SOURCE_CHANGED) ctx.eventSource.on(ctx.eventTypes.CHATCOMPLETION_SOURCE_CHANGED, sync);
for (const event of ['OAI_PRESET_CHANGED_AFTER','PRESET_CHANGED','CHAT_CHANGED']) {
    if (ctx.eventTypes[event]) ctx.eventSource.on(ctx.eventTypes[event], () => {
        options = [];
        recognized = '';
        tagStatus = 'Chờ nhận diện';
        showTag();
        if (!picker.hidden) renderCandidates();
    });
}

ctx.eventSource.on(ctx.eventTypes.CHAT_COMPLETION_SETTINGS_READY, data => {
    if (s.mode === 'off' || !matches(data, s)) return;
    // This event has no AbortSignal. Always prepare the request, but don't
    // clear the active chat's UI for another extension's concurrent request.
    if (hasForeground()) {
        prepare(data, s, yaml);
        return;
    }
    sync();
    reset();
    options = tagCandidates(data.messages);
    recognized = '';
    tagStatus = options.length > 1 ? options.length + ' ứng viên' : options.length ? 'Chờ xác nhận ' + options[0] : 'Chờ nhận diện';
    showTag();
    if (!picker.hidden && !$p('[data-tag-settings]').hidden) renderCandidates();
    const note = prepare(data, s, yaml);
    $p('[data-status]').textContent = data.model + ' · ' + note;
});

const seconds = value => value == null ? '—' : value.toFixed(1) + ' giây';
function draw(r, now, done) {
    if (r.protect && r.tagMode === 'auto') {
        const next = r.ambiguous ? '' : r.matchedTag || '';
        if ((r.ambiguous && tagStatus !== 'Khớp nhiều thẻ') || next !== recognized || done) {
            recognized = next;
            tagStatus = r.ambiguous ? 'Khớp nhiều thẻ' : done ? 'Chưa nhận diện' : 'Chờ nhận diện';
            if (!r.tagOptions.length && (r.ambiguous || next)) {
                options = r.matches || [next];
                if (!picker.hidden && !$p('[data-tag-settings]').hidden) renderCandidates();
            }
            showTag();
        }
    }
    timings(r);
    const warn = r.failure || r.error || r.statsLost || r.unconfirmed || ['length','content_filter'].includes(r.finish);
    ui.state(warn ? 'warn' : !done ? 'busy' : r.target != null && r.thoughts > r.target ? 'over' : 'done');
    const live = liveStats(r, now, done);
    ui.live(live, done);
    $p('[data-phase]').textContent = phase(r, done);
    const estimate = fragmentEstimate(r);
    $p('[data-stats]').textContent = estimate != null ? '≈ ' + estimate : r.thoughts ?? (done ? '—' : '…');
    $p('[data-target]').textContent = estimate == null && r.target != null ? ' / ' + r.target : '';
    $p('[data-estimate]').textContent = estimate == null ? '' : done
        ? 'API không cung cấp mục suy luận riêng. Đoạn trả về có thể chỉ là tóm tắt, không đủ cơ sở đánh giá đạt mục tiêu.'
        : 'Đang chờ API trả về mục suy luận riêng, hiện chỉ ước lượng theo độ dài đoạn trả về.';
    $p('[data-result]').textContent = compare(r, done).replace('thống kê stream bên dưới','thống kê stream');
    $p('.track').hidden = estimate != null || !(r.target > 0);
    if (r.target > 0 && r.thoughts != null) {
        $p('[data-bar]').style.width = Math.min(100, 100 * r.thoughts / r.target) + '%';
    }
    $p('[data-reason]').textContent = seconds(r.reasoningAt);
    $p('[data-first]').textContent = seconds(r.first);
    $p('[data-time]').textContent = seconds(now);
    const info = [];
    if (r.localAt != null && r.first == null) info.push('ST xuất chữ khoảng ' + seconds(r.localAt) + ' (quan sát cục bộ)');
    if (r.localDone && r.protect) info.push('Đối chiếu preset theo chính văn ST nhận được');
    if (r.candidates != null) info.push('Output ứng viên ' + r.candidates + ' tokens');
    const report = done && fullReport(r, phase(r, true));
    $p('[data-preset]').textContent = report ? '' : presetCheck(r,done);
    const box = $p('[data-length-report]');
    box.hidden = !report;
    if (report) {
        box.classList.toggle('passed', !!report.passed);
        $p('[data-amount]').textContent = report.amount;
        $p('[data-detail]').textContent = report.detail;
        $p('[data-progress]').hidden = report.percent == null;
        if (report.percent != null) {
            $p('[data-percent]').textContent = report.percent + '%';
            $p('[data-fill]').style.width = report.percent + '%';
        }
    }
    if (r.total != null) info.push('Tổng output ' + r.total + ' tokens');
    if (live.label === 'Đang đứng') {
        info.push('Đã ' + Math.floor(now - r.last) + ' giây không có tiến triển mới');
    }
    if (done && r.stream && r.first != null) info.push('Sau chữ đầu ' + seconds(now - r.first));
    $p('[data-extra]').textContent = info.join(' · ');
}

// Stop only the statistics reader if ST has already finished consuming its
// independent branch. Give trailing usage frames a chance to arrive first.
async function observeUsage(response, r, elapsed, proc, signal, id) {
    const stop = new AbortController();
    let finishedAt;
    const watchdog = proc && setInterval(() => {
        if (signal.aborted || proc.isStopped) stop.abort();
        else if (proc.isFinished || SillyTavern.getContext().streamingProcessor !== proc || id !== generation) {
            finishedAt ??= elapsed();
            if (elapsed() - finishedAt >= 1) stop.abort();
        }
    }, 250);
    try {
        await readUsage(response.clone(), r, elapsed, stop.signal);
        if (stop.signal.aborted || (r.first == null && (r.localAt != null || proc?.result?.trim()))) r.statsLost = true;
    } catch {
        // A failed clone/decoder does not imply that the original request failed.
        r.statsLost = true;
    } finally {
        clearInterval(watchdog);
    }
    if (!r.statsLost) return;
    // Keep sampling this specific processor while its original stream runs.
    while (proc && !signal.aborted && !proc.isFinished && !proc.isStopped && id === generation &&
        SillyTavern.getContext().streamingProcessor === proc) {
        await new Promise(resolve => setTimeout(resolve, 250));
    }
    if (signal?.aborted || proc?.isStopped) {
        r.failure = proc?.isStopped ? 'Stream ST bị ngắt' : 'Đã dừng';
        return;
    }
    if (!proc?.isFinished || !proc.result?.trim()) return;
    r.localDone = true;
    if (!r.protect) return;
    // Recount once, from the start, without duplicating partially parsed text.
    const local = {tagMode:r.tagMode, tagName:r.tagName, tagOptions:r.tagOptions};
    countPreset(local, proc.result);
    for (const key of ['chars','sections','closed','malformed','ambiguous','matchedTag','matches']) r[key] = local[key];
}

// Observe only matching same-origin requests. Return ST's original promise unchanged.
const previous = window.fetch;
window.fetch = function(input, init) {
    let r, check, progress, proc, routeLabel;
    try {
        if (s.monitor && s.mode !== 'off' && typeof init?.body === 'string' && init.method === 'POST') {
            const url = new URL(typeof input === 'string' ? input : input.url, location.href);
            if (url.origin === location.origin && url.pathname === '/api/backends/chat-completions/generate') {
                const d = JSON.parse(init.body);
                const background = hasForeground() && (init.signal !== foregroundSignal || d.type === 'quiet');
                if (matches(d, s) && !background) {
                    const effective = withPresetMinimum(s,d.messages);
                    const {hint, sent, controlSent} = inspectHints(d.messages,effective);
                    const at = Date.now();
                    r = { id: at + '-' + Math.random().toString(36).slice(2), at, stream: !!d.stream,
                        mode: s.mode, family: modelFamily(d.model), vertex: d.chat_completion_source === 'vertexai', requested: s.usage,
                        outputUnits: 0, route: routeOf(d,s,yaml), tagName:s.tagName, protect: s.preserve,
                        tagMode:s.tagMode, tagOptions:tagCandidates(d.messages),
                        protection:s.protection, words: s.preserve ? effective.words : 0,
                        target: controlSent && ['soft','prompt'].includes(s.mode) ? s.budget : null };
                    routeLabel = routes[r.route];
                    if (r.route === 'skip' || (hint && !sent)) {
                        const hintStatus = !hint ? 'Không thêm prompt' : sent ? 'Đã ghi prompt' : 'Chưa xác nhận prompt';
                        const notes = $p('[data-status]').textContent.split(' · ').slice(1)
                            .filter(note => /bỏ qua|chặn|xung đột|lỗi phân tích/i.test(note));
                        $p('[data-status]').textContent = [d.model,routeLabel,hintStatus,...notes].join(' · ');
                        if (hint && !sent) routeLabel += ' · Chưa xác nhận prompt';
                    }
                    if (hint && !sent) r.hintMissing = true;
                    check = guard.arm(r, d, init.signal);
                    if (r.stream) progress = trackOutput(() => SillyTavern.getContext(), init.signal);
                    if (progress) proc = SillyTavern.getContext().streamingProcessor;
                }
            }
        }
    } catch { /* leave unsupported transports untouched */ }
    const request = previous.apply(this, arguments);
    if (!r) return request;
    const id = ++generation;
    active = true;
    foregroundSignal = proc ? init.signal : undefined;
    const modeName = modes.find(([k])=>k===r.mode)?.[1];
    $p('[data-sent]').textContent = 'Request lượt này · ' + modeName + (r.target == null ? '' : ' ' + r.target)
        + ' · ' + routeLabel + (r.stream ? ' · Streaming' : ' · Non-streaming')
        + (r.protect ? ' · ' + protectionNames[r.protection] + (r.words ? ' ' + r.words + ' từ' : '') : '');
    const start = performance.now();
    const elapsed = () => (performance.now() - start) / 1000;
    let finishDisplay;
    try { finishDisplay = observeDisplay(SillyTavern.getContext(), init.signal, r, elapsed); } catch { /* timing is optional */ }
    clearInterval(timer);
    draw(r, 0, false);
    timer = setInterval(() => {
        if (id === generation) {
            const now = elapsed();
            progress?.(r, now);
            check?.(now);
            draw(r, now, false);
        }
    }, 250);
    request.then(async response => {
        r.headersAt = elapsed();
        if (!response.ok) r.failure = 'HTTP ' + response.status;
        else await observeUsage(response, r, elapsed, proc, init.signal, id);
    }, error => {
        r.failure = init.signal?.aborted || error?.name === 'AbortError' ? 'Đã dừng' : 'Request bị gián đoạn';
    }).catch(() => {
        r.statsLost = true;
    }).finally(async () => {
        const duration = elapsed();
        if (id === generation) clearInterval(timer);
        const displayDone = finishDisplay?.();
        if (r.handover) await r.handover;
        if (id === generation) {
            active = false;
            displayed = r.id;
            draw(r, duration, true);
        }
        await displayDone;
        if (id === generation) timings(r);
        saveRow(snapshot(r, duration));
    });
    return request;
};
