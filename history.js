import { phase, fragmentEstimate } from './core.js?v=2.3.0';
import { renderComparison, routes, modes as names, time as measured, protectionNames, fullReport } from './insights.js?v=2.3.0';

const key = 'puppyThinkLess.stats.v1';
const limit = 50;
const sec = n => n == null ? '—' : n.toFixed(1) + 's';

// Never spread a request or response into storage. Save only explicit metrics.
export function snapshot(r, duration) {
    return {
        id: r.id, at: r.at, mode: r.mode, vertex: !!r.vertex, status: phase(r, true),
        family: ['Neon','Carbon'].includes(r.family) ? r.family : undefined,
        target: r.target, thoughts: r.thoughts, total: r.total, candidates: r.candidates,
        fragmentEstimate: fragmentEstimate(r),
        first: r.first, reasoningAt: r.reasoningAt, duration, localAt:r.localAt, hintMissing:r.hintMissing,
        words: r.words, chars: r.chars, sections:r.sections, protection:r.protection, closed: !!r.closed,
        protect: !!r.protect, malformed: !!r.malformed, ambiguous: !!r.ambiguous, stream: !!r.stream, route: r.route,
        headersAt:r.headersAt, packetAt:r.packetAt, displayAt:r.displayAt,
    };
}

export function historyPanel(root, onDelete) {
    const find = s => root.querySelector(s);
    const list = find('[data-list]');
    const opener = find('[data-history]');
    const clear = find('[data-clear]');
    const note = find('[data-memory]');
    const card = find('#puppy-panel');
    let cache = [];
    let persistent = true;
    let confirmTimer;
    let comparing = false;

    function read() {
        if (!persistent) return cache;
        try {
            const saved = JSON.parse(localStorage.getItem(key) || '[]');
            if (Array.isArray(saved)) cache = saved.filter(x => x && typeof x.id === 'string' && Number.isFinite(x.duration)).slice(0, limit);
        } catch { persistent = false; }
        return cache;
    }
    function disarm() {
        clearTimeout(confirmTimer);
        confirmTimer = null;
        clear.textContent = 'Xóa tất cả';
    }
    function render() {
        const rows = read();
        disarm();
        opener.textContent = 'Lịch sử · ' + rows.length;
        clear.disabled = !rows.length;
        find('[data-recent]').setAttribute('aria-pressed', String(!comparing));
        find('[data-compare]').setAttribute('aria-pressed', String(comparing));
        const comparable = comparing ? rows.filter(row => row.route) : [];
        note.textContent = comparing && !comparable.length ? 'Chưa có bản ghi để so sánh. Hãy tạo một phản hồi mới rồi quay lại.' :
            comparing ? 'Trong 50 lượt gần nhất chỉ so sánh mẫu từ bản 2.0 trở lên. Thời gian và suy luận lấy trung vị của mẫu hoàn tất, số trong ngoặc là số mẫu hợp lệ. Suy luận chỉ tính số đo thực từ API. Thiếu thẻ, chưa đóng thẻ hoặc bị cắt cụt đều không đạt.' :
            !persistent ? 'Bộ nhớ cục bộ không khả dụng, chỉ lưu trong phiên trang này' :
            rows.length ? '50 lượt gần nhất trên trình duyệt này · Không lưu nội dung chat' : 'Chưa có lịch sử, sẽ tự động lưu sau khi tạo xong';
        list.replaceChildren();
        if (comparing) return renderComparison(list, comparable);
        for (const row of rows) {
            const item = document.createElement('article');
            const date = new Date(row.at);
            const time = date.toLocaleString('vi-VN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
            const line = document.createElement('div');
            line.className = 'line';
            const title = document.createElement('b');
            title.textContent = time + (row.vertex ? ' · Vertex' : ' · Tương thích OpenAI');
            const remove = document.createElement('button');
            remove.textContent = 'Xóa';
            remove.setAttribute('aria-label','Xóa bản ghi lúc ' + time);
            remove.onclick = () => {
                write(read().filter(x=>x.id !== row.id));
                onDelete(row.id);
            };
            line.append(title, remove);
            const stat = document.createElement('div');
            const usage = row.thoughts == null && row.fragmentEstimate != null
                ? 'Ước lượng đoạn trả về ≈ ' + row.fragmentEstimate
                : 'Suy luận ' + (row.thoughts ?? '—') + (row.target == null ? '' : ' / ' + row.target);
            stat.textContent = usage + ' tokens · ' + (names[row.mode] || '') + ' · ' + row.status;
            const metrics = document.createElement('small');
            metrics.textContent = 'Suy luận đầu ' + sec(row.reasoningAt) + ' · Chữ đầu ' + sec(row.first) + ' · Tổng ' + sec(row.duration);
            const extra = document.createElement('small');
            const parts = [];
            if (row.family) parts.push(row.family);
            if (row.route) parts.push(routes[row.route]);
            if (row.protect && row.protection) parts.push(protectionNames[row.protection]);
            if (row.hintMissing) parts.push('Chưa xác nhận prompt');
            if (row.first == null && row.localAt != null) parts.push('ST xuất chữ khoảng ' + sec(row.localAt));
            if (row.total != null) parts.push('Tổng output ' + row.total + ' tokens');
            if (row.candidates != null) parts.push('Output ứng viên ' + row.candidates + ' tokens');
            const report = fullReport(row, row.status);
            if (report) parts.push('Chuỗi suy luận ' + report.amount, ...(report.percent == null ? [] : [report.percent + '%']), report.detail);
            else if (row.protect ?? (row.words > 0)) parts.push('Preset ' + (row.sections > 1 ? row.sections + ' đoạn tổng ' : '') + (row.chars ?? '—') + (row.words ? ' / ' + row.words : '') + ' từ' +
                (row.ambiguous ? ' (nhiều thẻ)' : row.chars == null ? ' (không nhận diện)' : row.malformed ? ' (lỗi lồng thẻ)' : !row.closed ? ' (chưa đóng thẻ)' : row.chars < row.words ? ' (chưa đủ)' : ' (đã đóng thẻ)'));
            extra.textContent = parts.join(' · ');
            const delivery = document.createElement('small');
            delivery.textContent = 'Header ' + measured(row.headersAt) + ' · Chunk đầu ' + measured(row.packetAt) + ' · Hiển thị ' + measured(row.displayAt);
            item.append(line,stat,metrics);
            if (row.route) item.append(delivery);
            item.append(extra);
            list.append(item);
        }
    }
    function write(rows) {
        cache = rows.slice(0, limit);
        try {
            if (cache.length) localStorage.setItem(key, JSON.stringify(cache));
            else localStorage.removeItem(key);
        } catch { persistent = false; }
        render();
    }
    function show(open) {
        find('main').hidden = open;
        find('[data-archive]').hidden = !open;
        if (open) render();
        else disarm();
        card.scrollTop = 0;
    }
    opener.onclick = () => { comparing = false; show(true); };
    find('[data-recent]').onclick = () => { comparing = false; render(); };
    find('[data-compare]').onclick = () => { comparing = true; render(); };
    find('[data-back]').onclick = () => show(false);
    clear.onclick = () => {
        if (confirmTimer) {
            write([]);
            onDelete(null);
        } else {
            clear.textContent = 'Bấm lại để xóa';
            confirmTimer = setTimeout(disarm, 4000);
        }
    };
    window.addEventListener('storage', event => { if (event.key === key || !event.key) render(); });
    render();
    return row => write([row,...read().filter(x => x.id !== row.id)].sort((a,b)=>b.at-a.at));
}
