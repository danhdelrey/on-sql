// Hàm dùng chung cho mọi bài học.
const LESSONS = [];
const STAGES = ['Nền tảng', 'Truy vấn', 'Thiết kế', 'Bên trong database', 'Vận hành và mở rộng'];
// before: mã bài đứng ngay sau bài được thêm (bỏ trống thì thêm vào cuối)
const lesson = (o, before) => LESSONS.splice(before ? LESSONS.findIndex(l => l.id === before) : LESSONS.length, 0, o);

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Văn bản thường, phần trong `...` thành <code>
const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

// Bảng dữ liệu. cls(row, i) trả về class của dòng, cell(value, col, row) trả về class của ô.
function tb(cols, rows, { cls = () => '', cell = () => '', attr = () => '' } = {}) {
  const num = cols.map((_, k) => k > 0 && rows.some(r => typeof r[k] === 'number') && rows.every(r => r[k] == null || typeof r[k] === 'number'));
  return `<div class="scroll"><table><thead><tr>${cols.map((c, k) => `<th scope="col"${num[k] ? ' class="n"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) =>
    `<tr class="${cls(r, i) || ''}" ${attr(r, i) || ''}>${cols.map((_, k) => `<td class="${num[k] ? 'n ' : ''}${cell(r[k], k, r, i) || ''}">${r[k] == null ? '<i>NULL</i>' : esc(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

// Khối SQL; on = các dòng tô sáng, er = các dòng báo lỗi (đếm từ 0)
const sql = (text, on = [], er = []) => `<pre class="sql" tabindex="0">${text.split('\n').map((l, i) =>
  `<span class="${on.includes(i) ? 'on' : er.includes(i) ? 'er' : l.trim().startsWith('--') ? 'cm' : ''}">${esc(l) || ' '}</span>`).join('')}</pre>`;

const chips = (act, list, cur, { label = '', fill = true } = {}) => `<div class="chips${fill ? ' fill' : ''}" role="group">${label ? `<span>${label}</span>` : ''}${list.map(x => {
  const [v, t] = Array.isArray(x) ? x : [x, x];
  const on = Array.isArray(cur) ? cur.includes(v) : cur === v;
  return `<button type="button" data-a="${act}" data-v="${esc(v)}" aria-pressed="${on}">${esc(t)}</button>`;
}).join('')}</div>`;
// Nút hành động (không có trạng thái bật/tắt)
const acts = (list) => `<div class="chips" role="group">${list.map(([a, t, v = '']) => `<button type="button" data-a="${a}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
const say = (t, p = '') => `<div class="say" aria-live="polite">${t ? `<strong>${md(t)}</strong>` : ''}${p ? `<p>${md(p)}</p>` : ''}</div>`;
const box = (kind, title, html, wide) => `<div class="box ${kind}${wide ? ' wide' : ''}">${title ? `<strong>${esc(title)}</strong>` : ''}${html}</div>`;
const cols = (...h) => `<div class="cols">${h.join('')}</div>`;
const bar = (label, val, max, text, warm) => `<div class="bar${warm ? ' warm' : ''}"><span>${esc(label)}</span><div><div style="width:${Math.max(1, Math.min(100, val / max * 100))}%"></div></div><b>${esc(text ?? val)}</b></div>`;
const rng = (key, label, min, max, val, step = 1) => `<label class="rng">${esc(label)}<input type="range" data-i="${key}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;

// Một mô phỏng: view(s) vẽ kết quả, ctl(s) vẽ thanh trượt / ô nhập (không vẽ lại khi đang kéo).
// XF: các phép thay cú pháp cho hệ đang chọn, đọc lúc gắn mô phỏng vào trang.
let XF = [];
function viz(init, view, on = {}, ctl = () => '') {
  return el => {
    const xf = XF, tr = h => xf.reduce((x, [a, b]) => x.replace(a, b), h);
    const s = structuredClone(init);
    el.className = 'viz';
    el.innerHTML = '<div class="ctl"></div><div class="out"></div>';
    const [c, o] = el.children;
    const draw = all => {
      const f = document.activeElement;
      const key = f && el.contains(f) && f.dataset.a ? [f.dataset.a, f.dataset.v] : null;
      if (all) c.innerHTML = ctl(s);
      o.innerHTML = tr(view(s));
      if (key) [...el.querySelectorAll('[data-a]')].find(b => b.dataset.a === key[0] && b.dataset.v === key[1])?.focus({ preventScroll: true });
    };
    el.onclick = e => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      const { a, v } = b.dataset;
      if (on[a]) on[a](s, v); else s[a] = v;
      draw(true);
    };
    el.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-a]')) { e.preventDefault(); e.target.click(); } };
    el.oninput = e => {
      const i = e.target.dataset.i;
      if (!i) return;
      s[i] = e.target.type === 'range' ? +e.target.value : e.target.value;
      draw(false);
    };
    draw(true);
  };
}

// Mô phỏng theo từng bước. variants: [[khoá, nhãn, frames]]; frame: {t, p, h}
function flow(variants, start = 0) {
  if (!Array.isArray(variants[0])) variants = [['x', '', variants]];
  const get = s => variants.find(v => v[0] === s.m)[2];
  return viz({ i: start, m: variants[0][0] }, s => {
    const fr = get(s), f = fr[s.i];
    return (variants.length > 1 ? chips('m', variants.map(v => [v[0], v[1]]), s.m) : '')
      + f.h + say(f.t, f.p)
      + `<div class="chips"><button type="button" data-a="prev" data-v="" ${s.i ? '' : 'disabled'}>Lùi</button><button type="button" data-a="next" data-v="">${s.i === fr.length - 1 ? 'Xem lại từ đầu' : 'Bước tiếp'}</button><span class="mute">Bước ${s.i + 1}/${fr.length}</span></div>`;
  }, {
    m: (s, v) => { s.m = v; s.i = 0; },
    prev: s => { s.i = Math.max(0, s.i - 1); },
    next: s => { s.i = (s.i + 1) % get(s).length; }
  });
}

// Dòng thời gian hai phiên. rows: [[A, B]]; now = bước hiện tại (các bước sau bị mờ)
const timeline = (rows, now = rows.length, names = ['Phiên A', 'Phiên B']) => `<div class="tl"><strong>${names[0]}</strong><strong>${names[1]}</strong>${rows.map(([a, b], i) => {
  const c = i > now ? ' off' : i === now ? ' now' : '';
  return `<div class="${a ? 'a' + c : ''}">${esc(a || '')}</div><div class="${b ? 'b' + c : ''}">${esc(b || '')}</div>`;
}).join('')}</div>`;

// Tiến độ học, lưu trong trình duyệt của người xem.
const store = {
  d: { done: {}, lab: {}, code: {}, last: '', db: 'ora' },
  load() { try { Object.assign(this.d, JSON.parse(localStorage.getItem('on-sql') || '{}')); } catch { /* không có storage thì chạy bình thường */ } },
  save() { try { localStorage.setItem('on-sql', JSON.stringify(this.d)); } catch { /* bỏ qua */ } }
};
store.load();
