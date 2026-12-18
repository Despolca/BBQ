const timingFields = [
    ['Gửi request','start'], ['Nhận header','headersAt'], ['Chunk đầu tiên','packetAt'],
    ['Đoạn suy luận đầu','reasoningAt'], ['Chữ đầu chính văn','first'], ['Hiện chữ trên ST','displayAt'],
];
export const time = n => Number.isFinite(n) ? n.toFixed(2) + ' s' : '—';
export function mountTimings(root) {
    const box = root.querySelector('[data-timing]');
    const fields = timingFields.map(([name,key]) => {
        const entry = document.createElement('div');
        const number = document.createElement('b');
        entry.append(name,number);
        box.append(entry);
        return [key,number];
    });
    return r => {
        for (const [key,el] of fields) el.textContent = time(key === 'start' && r ? 0 : r?.[key]);
    };
}

// Bind to the same request as ST's processor. The first visible .mes_text
// update is a DOM measurement, not a claim about the physical display.
export function observeDisplay(ctx, signal, r, elapsed) {
    const proc = ctx.streamingProcessor;
    const chat = document.querySelector('#chat');
    if (!chat || !signal || proc?.abortController?.signal !== signal || !r.stream) return;
    let wake;
    const observer = new MutationObserver(changes => {
        const node = proc.messageTextDom;
        if (!node?.isConnected || !proc.result?.trim() || !chat.contains(node)) return;
        if (!changes.some(c => c.target === node || node.contains(c.target))) return;
        const text = node.innerText?.trim();
        if (!text || text === '...' || text === '…' || !node.getClientRects().length) return;
        r.displayAt = elapsed();
        observer.disconnect();
        wake?.();
    });
    observer.observe(chat,{subtree:true,childList:true,characterData:true});
    return async () => {
        if (r.displayAt == null && r.first != null && !signal.aborted && !r.error && !r.failure) {
            // A buffered stream may finish before the first DOM update.
            await new Promise(resolve => {
                const timeout = setTimeout(resolve, 1000);
                wake = () => { clearTimeout(timeout); resolve(); };
            });
        }
        observer.disconnect();
    };
}

export function presetCheck(r, done) {
    if (!r.protect) return '';
    const goal = r.words ? ' / ' + r.words : '';
    const measured = r.chars == null ? '' : (r.sections > 1 ? r.sections + ' đoạn tổng ' : '') + r.chars + goal + ' từ · ';
    const issue = r.finish === 'length' ? 'Chạm giới hạn output, có thể bị cắt cụt'
        : r.statsLost && !r.localDone ? 'Thống kê thiếu, không thể đối chiếu'
        : r.error || r.failure || r.unconfirmed || r.resumeState || r.finish === 'content_filter' ? 'Chưa xác nhận phản hồi đầy đủ'
        : r.ambiguous ? 'Khớp nhiều thẻ, hãy chỉ định thủ công'
        : r.malformed ? 'Lỗi lồng thẻ'
        : r.chars == null ? (done ? 'Không nhận diện được thẻ chỉ định, không thể đối chiếu' : 'Đang chờ thẻ chỉ định')
        : !r.closed ? (done ? 'Thiếu thẻ đóng' : 'Đang ghi')
        : !r.chars ? 'Đoạn preset trống' : r.chars < r.words ? 'Còn thiếu ' + (r.words - r.chars) + ' từ'
        : r.words ? 'Đạt độ dài, đã đóng thẻ' : 'Đã đóng thẻ';
    return 'Ghi chép preset ' + measured + issue;
}

export const routes = {standard:'Chế độ chung', google:'Chế độ Google', vertex:'Vertex gốc', prompt:'Không tiêm tham số giảm', skip:'Chưa xác nhận tham số giảm'};
export const modes = { low:'Ép nhẹ', soft:'Ép mạnh', prompt:'Ép bằng prompt', direct:'Viết trực tiếp', preset:'Chỉ bảo vệ preset' };
export const protectionNames = { check:'Chỉ thống kê', normal:'Bảo vệ tiêu chuẩn', strong:'Bảo vệ tăng cường', full:'Bảo vệ đầy đủ' };

const isDoneStatus = status => status === 'Hoàn tất' || status === '已完成';
const isLengthStatus = status => status === 'Chạm giới hạn output' || status === '达到输出上限';

// Only report on a measured, unambiguous visible section. The caller supplies
// the final response status so truncated replies cannot be counted as passing.
export function fullReport(r, status) {
    if (!r.protect || r.protection !== 'full' || r.ambiguous || r.malformed || r.chars == null) return null;
    const amount = (r.sections > 1 ? r.sections + ' đoạn tổng ' : '') + r.chars + (r.words ? ' / ' + r.words : '') + ' từ';
    const percent = r.words > 0 ? Math.min(100, Math.floor(1000 * r.chars / r.words) / 10) : null;
    const closed = r.closed ? 'Đã đóng thẻ' : 'Thiếu thẻ đóng';
    const result = !isDoneStatus(status) ? (isLengthStatus(status) ? 'Có thể bị cắt cụt' : 'Chưa xác nhận phản hồi đầy đủ')
        : !r.chars ? 'Đoạn trống' : r.chars < r.words ? 'Còn thiếu ' + (r.words - r.chars) + ' từ'
        : r.words ? 'Đạt độ dài' : '';
    return {amount, percent, detail:[closed, result].filter(Boolean).join(' · '),
        passed:isDoneStatus(status) && !!r.closed && r.chars > 0 && r.chars >= r.words};
}
export function strategy(row) {
    const target = row.target == null ? '' : ' ' + row.target;
    const expected = row.protect ? ' · ' + (protectionNames[row.protection] || 'Bảo vệ') + ' · ' + (row.words || 'Chỉ thẻ') + (row.words ? ' từ' : '') : '';
    const route = (routes[row.route] || 'Không rõ') + (row.hintMissing ? ' · Chưa xác nhận prompt' : '');
    const channel = row.route === 'vertex' ? route : row.vertex ? 'Vertex ' + route : route;
    return [row.family || 'Alias',channel,(modes[row.mode] || '') + target].join(' · ')
        + '\n' + (row.stream ? 'Streaming' : 'Non-streaming') + expected;
}
function median(values) {
    const a = values.filter(Number.isFinite).sort((x,y)=>x-y);
    const mid = Math.floor(a.length / 2);
    return a.length ? (a[mid] + a[Math.floor((a.length - 1) / 2)]) / 2 : null;
}
export function groups(rows) {
    const map = new Map();
    for (const row of rows) {
        const name = strategy(row);
        if (!map.has(name)) map.set(name, []);
        map.get(name).push(row);
    }
    return [...map].map(([name, items]) => {
        const good = items.filter(i => isDoneStatus(i.status));
        const first = good.map(i => i.first).filter(Number.isFinite);
        const exact = good.map(i => i.thoughts).filter(Number.isFinite);
        const checked = items.filter(i => i.protect && i.words > 0);
        const pass = checked.filter(i => isDoneStatus(i.status) && i.closed && !i.malformed && i.chars >= i.words);
        return {name, total:items.length, ok:good.length, first:median(first), firstN:first.length,
            thoughts:median(exact), exactN:exact.length, pass:pass.length, checked:checked.length};
    });
}
export function renderComparison(box, rows) {
    box.replaceChildren();
    for (const g of groups(rows)) {
        const item = document.createElement('article');
        const title = document.createElement('b');
        const [name,conditions] = g.name.split('\n');
        title.textContent = name;
        const settings = document.createElement('small');
        settings.textContent = conditions + ' · Hoàn tất ' + g.ok + '/' + g.total;
        const metric = document.createElement('small');
        metric.textContent = 'Chữ đầu ' + time(g.first) + ' (' + g.firstN + ') · Suy luận ' + (g.thoughts ?? '—') + ' T (' + g.exactN + ')';
        const result = document.createElement('small');
        const rate = g.checked ? Math.round(100 * g.pass / g.checked) + '% (' + g.pass + '/' + g.checked + ')' : '—';
        result.textContent = 'Đạt chuẩn preset ' + rate;
        item.append(title,settings,metric,result);
        box.append(item);
    }
}
