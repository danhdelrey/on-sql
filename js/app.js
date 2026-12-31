// Điều hướng, trang tổng quan, trang bài học, phòng lab.
{
const app = document.getElementById('app');
const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const ora = () => store.d.db !== 'pg';
// Bài học theo hệ đang chọn: phần của Oracle ghi đè lên bài gốc
const pick = l => ora() ? { ...l, rep: [], ...l.ora, ...ORA[l.id] } : { ...l, rep: [] };
const nm = l => pick(l).title;
const nextId = () => (LESSONS.find(l => !store.d.done[l.id]) || LESSONS[0]).id;
const doneIn = s => LESSONS.filter(l => l.s === s && store.d.done[l.id]).length;

/* ---------- Tổng quan ---------- */
const DATA = [[1, 'Pop', 300, 'mở'], [2, 'Rock', 250, 'mở'], [3, 'Ballad', 700, 'mở'], [4, 'Pop', 450, 'mở'], [5, 'Jazz', 120, 'mở'], [6, 'Ballad', 200, 'ẩn'], [7, 'Rock', 400, 'mở'], [8, 'Jazz', 900, 'ẩn']];
const base = ['id', 'the_loai', 'luot_nghe', 'trang_thai'], gc = ['the_loai', 'các id', 'SUM(luot_nghe)'], sc = ['the_loai', 'tong_nghe'];
const groups = [['Pop', '1, 4', 750], ['Rock', '2, 7', 650], ['Ballad', '3', 700], ['Jazz', '5', 120]];
const ord = [['Pop', 750], ['Ballad', 700], ['Rock', 650]];
const EXEC = [
  ['FROM', 'Đọc bảng bai_hat', 'Nạp toàn bộ dòng của bảng nguồn (để các mệnh đề sau có dữ liệu mà xử lý).', 'bai_hat', '8 dòng', base, DATA, () => 1],
  ['WHERE', 'Lọc từng dòng', 'Bỏ bài hát đã ẩn trước khi gom nhóm (để giảm số dòng phải tính và không cộng nhầm).', 'Sau WHERE', '8 còn 6 dòng', base, DATA, r => r[3] === 'mở'],
  ['GROUP BY', 'Gom bài hát cùng thể loại', 'Mỗi nhóm chỉ còn một dòng (để hàm SUM tính trên từng nhóm thay vì cả bảng).', 'Sau GROUP BY', '6 dòng thành 4 nhóm', gc, groups, () => 1],
  ['HAVING', 'Lọc theo nhóm', 'Bỏ nhóm có tổng từ 500 trở xuống (để lọc trên kết quả SUM, việc mà WHERE không làm được).', 'Sau HAVING', '4 còn 3 nhóm', gc, groups, r => r[2] > 500],
  ['SELECT', 'Chọn cột và đặt alias', 'Alias tong_nghe ra đời ở bước này (để ORDER BY phía sau dùng được, còn WHERE phía trước thì chưa).', 'Sau SELECT', '3 dòng, 2 cột', sc, [['Pop', 750], ['Rock', 650], ['Ballad', 700]], () => 1],
  ['ORDER BY', 'Sắp xếp giảm dần', 'Xếp thể loại được nghe nhiều lên đầu (để LIMIT lấy đúng những dòng lớn nhất).', 'Sau ORDER BY', '3 dòng', sc, ord, () => 1],
  ['LIMIT', 'Cắt lấy 2 dòng đầu', 'Dừng sau dòng thứ hai (để chỉ trả về phần cần dùng).', 'Kết quả cuối', '2 dòng', sc, ord, (r, i) => i < 2]];
const LINES = [['SELECT the_loai, SUM(luot_nghe) AS tong_nghe', 4], ['FROM bai_hat', 0], ["WHERE trang_thai = 'mở'", 1], ['GROUP BY the_loai', 2], ['HAVING SUM(luot_nghe) > 500', 3], ['ORDER BY tong_nghe DESC', 5], ['LIMIT 2;', 6]];
const heroViz = viz({ i: 1 }, s => { const i = +s.i, [, t, p, lb, ct, c, r, keep] = EXEC[i];
  return chips('i', EXEC.map((x, k) => [String(k), `${k + 1}  ${x[0]}`]), String(i))
    + `<div class="exec" style="margin:0"><div class="q"><pre>${LINES.map(([l, k]) => `<span class="${k === i ? 'on' : k < i ? 'past' : ''}">${esc(l)}</span>`).join('')}</pre><div class="why" aria-live="polite"><strong style="font-size:18px">${t}</strong><p>${p}</p></div><div class="row" style="margin-top:auto"><button type="button" class="btn" data-a="go" data-v="-1">Lùi</button><button type="button" class="btn main" data-a="go" data-v="1">${i === 6 ? 'Chạy lại' : 'Bước tiếp'}</button></div></div>
    <div class="r"><div class="row" style="justify-content:space-between;margin-bottom:10px"><strong>${lb}</strong><span class="mute">${ct}</span></div>${tb(c, r, { cls: (x, k) => keep(x, k) ? '' : 'drop' })}</div></div>`; },
{ go: (s, v) => { s.i = (+s.i + +v + 7) % 7; } });

function home() {
  const n = LESSONS.filter(l => store.d.done[l.id]).length, nx = byId[nextId()];
  app.innerHTML = `<section class="hero"><div class="wrap"><div class="intro"><h1>Nhìn từng dòng dữ liệu đi qua câu lệnh SQL</h1><p>Database không chạy câu lệnh theo thứ tự bạn viết. Bấm từng bước để xem mệnh đề nào chạy trước và nó làm gì với bảng.</p></div><div id="hv"></div></div></section>
  <section class="stages"><div class="wrap"><div class="head"><div><h2>${LESSONS.length} bài, 5 chặng</h2><p class="mute">${n ? `Đã xong ${n} bài. ` : ''}Phòng lab có ${Object.values(EX).flat().length} bài tập chạy trên PostgreSQL thật.</p></div><a class="btn main" href="#bai-${nx.id}">${n === LESSONS.length ? 'Ôn lại từ đầu' : n ? 'Học tiếp' : 'Bắt đầu'}: ${nm(nx)}</a></div>
  ${STAGES.map((st, i) => { const L = LESSONS.filter(l => l.s === i); return `<div class="stage"><div><strong>${st}</strong><span class="mute">${doneIn(i)}/${L.length} bài</span></div><ul>${L.map(l => `<li><a href="#bai-${l.id}" class="${store.d.done[l.id] ? 'done' : ''}">${nm(l)}${store.d.done[l.id] ? ' (xong)' : ''}</a></li>`).join('')}</ul></div>`; }).join('')}</div></section>`;
  XF = ora() ? [[/LIMIT 2;/g, 'FETCH FIRST 2 ROWS ONLY;'], [/7 {2}LIMIT/g, '7  FETCH'], [/để LIMIT lấy/g, 'để FETCH FIRST lấy']] : [];
  heroViz(document.getElementById('hv'));
}

/* ---------- Thanh bên ---------- */
const side = (label, inner) => `<nav class="side" aria-label="${label}"><button type="button" class="sidebtn" aria-expanded="false">${label}<span aria-hidden="true">+</span></button><div class="in">${inner}</div></nav>`;
app.addEventListener('click', e => {
  const b = e.target.closest('.sidebtn');
  if (b) { const o = b.parentElement.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.lastChild.textContent = o ? '−' : '+'; }
});

/* ---------- Bài học ---------- */
function lessonPage(raw) {
  const l = pick(raw);
  store.d.last = l.id; store.save();
  const k = LESSONS.indexOf(raw), nx = LESSONS[k + 1], ex = EX[l.id];
  app.innerHTML = `<div class="shell">${side('Lộ trình', STAGES.map((st, i) => { const L = LESSONS.filter(x => x.s === i); return `<details ${i === l.s ? 'open' : ''}><summary>${st}<span>${doneIn(i)}/${L.length}</span></summary>${L.map(x => `<a href="#bai-${x.id}" ${x === raw ? 'aria-current="page"' : ''}>${nm(x)}${store.d.done[x.id] ? '<span>Xong</span>' : ''}</a>`).join('')}</details>`; }).join(''))}
  <main><article class="lesson"><div><h1>${l.title}</h1><p class="def">${md(l.def)}</p></div><div id="lv"></div>
  <section><h2>Các bước làm</h2><ol>${l.steps.map(x => `<li>${md(x)}</li>`).join('')}</ol></section>
  <section><h2>Cú pháp ${ora() ? 'Oracle' : 'PostgreSQL'} cần nhớ</h2>${sql(l.code)}</section>
  <section class="trap"><h2>Lỗi hay gặp: ${md(l.trap[0])}</h2><p>${md(l.trap[1])}</p></section>
  <section><h2>Chi tiết nên biết</h2><ul class="facts">${l.facts.map(x => `<li>${md(x)}</li>`).join('')}</ul></section>
  <section><h2>Tự kiểm tra</h2>${l.quiz.map(([q, o], i) => `<div class="quiz" data-q="${i}"><p>${md(q)}</p>${o.map((x, j) => `<button type="button" data-o="${j}">${md(x[0])}</button>`).join('')}<p class="fb mute" aria-live="polite">Chọn một đáp án để xem giải thích.</p></div>`).join('')}</section>
  <div class="row"><button type="button" class="btn" id="mark">${store.d.done[l.id] ? 'Bỏ đánh dấu xong' : 'Đánh dấu đã xong'}</button>${ex ? `<a class="btn main" href="#lab-${l.id}">Luyện ${ex.length} bài trong lab</a>` : ''}${nx ? `<a class="btn" href="#bai-${nx.id}">Bài sau: ${nm(nx)}</a>` : '<a class="btn" href="#tong-quan">Về tổng quan</a>'}</div></article></main></div>`;
  XF = l.rep;
  l.viz(document.getElementById('lv'));
  app.querySelectorAll('.quiz').forEach(d => {
    const [, o, right] = l.quiz[d.dataset.q], fb = d.querySelector('.fb');
    d.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return;
      d.querySelectorAll('button').forEach(x => { x.className = ''; x.setAttribute('aria-pressed', x === b); });
      const j = +b.dataset.o; b.className = j === right ? 'ok' : 'no'; fb.classList.remove('mute');
      fb.innerHTML = (j === right || /^Đúng/.test(o[j][1]) ? '' : 'Chưa đúng. ') + md(o[j][1]); };
  });
  document.getElementById('mark').onclick = () => { if (store.d.done[l.id]) delete store.d.done[l.id]; else store.d.done[l.id] = 1; store.save(); const y = scrollY; lessonPage(raw); scrollTo(0, y); document.getElementById('mark').focus({ preventScroll: true }); };
}

/* ---------- Database trong worker ---------- */
const db = {
  w: null, ready: null, n: 0, wait: new Map(), onprogress: () => {},
  start() {
    if (this.ready) return this.ready;
    this.w = new Worker('js/db-worker.js', { type: 'module' });
    this.w.onmessage = e => { const m = e.data; if (m.progress != null) return this.onprogress(m.progress); const p = this.wait.get(m.id); this.wait.delete(m.id); if (p) m.fail ? p[1](new Error(m.fail)) : p[0](m.ok); };
    this.w.onerror = e => { for (const p of this.wait.values()) p[1](new Error(e.message || 'Worker không khởi động được')); this.wait.clear(); };
    this.ready = this.send({ boot: { wasm: 8859436, data: 1916588 } });
    this.ready.catch(() => this.stop());
    return this.ready;
  },
  send(m) { const id = ++this.n; return new Promise((ok, no) => { this.wait.set(id, [ok, no]); this.w.postMessage({ ...m, id }); }); },
  stop() { this.w?.terminate(); this.w = this.ready = null; this.wait.clear(); },
  async run(m) {
    await this.start();
    let t; const limit = new Promise(r => { t = setTimeout(() => { this.stop(); r({ stopped: 1, error: 'Câu lệnh chạy quá 10 giây nên đã bị dừng.', hint: 'Kiểm tra JOIN thiếu ON hoặc CTE đệ quy không có điểm dừng.' }); }, 10000); });
    try { return await Promise.race([this.send(m), limit]); } finally { clearTimeout(t); }
  }
};

/* ---------- Phòng lab ---------- */
const same = (a, b, o) => { const f = r => JSON.stringify(r.map(v => v == null ? null : String(v))); const x = a.rows.map(f), y = b.rows.map(f); if (!o) { x.sort(); y.sort(); } return x.length === y.length && x.every((v, i) => v === y[i]); };
const diff = (a, b) => { const f = r => JSON.stringify(r.map(v => v == null ? null : String(v))), left = b.rows.map(f), miss = [], extra = []; a.rows.forEach((r, i) => { const k = left.indexOf(f(r)); if (k < 0) extra.push(i); else left[k] = null; }); left.forEach((v, i) => { if (v !== null) miss.push(i); }); return { miss, extra }; };
const LIM = 100;
const show = (r, cls) => tb(r.cols, r.rows.slice(0, LIM), { cls }) + (r.rows.length > LIM ? `<p class="mute">Hiện ${LIM} trên ${r.rows.length} dòng.</p>` : '') + (r.rows.length ? '' : '<p class="mute">Không có dòng nào.</p>');

let labRun = 0;
function labPage(id, i) {
  const list = id === 'choi' ? [PLAY] : EX[id], x = list[i], key = id + ':' + i, me = ++labRun;
  const ids = LESSONS.filter(l => EX[l.id]);
  app.innerHTML = `<div class="shell">${side('Danh sách bài tập', `<a href="#lab-choi" ${id === 'choi' ? 'aria-current="page"' : ''}>${PLAY.t}</a>` + ids.map(l => { const E = EX[l.id], d = E.filter((_, k) => store.d.lab[l.id + ':' + k]).length, g = E.filter(e => !e.free).length; return `<details ${l.id === id ? 'open' : ''}><summary>${nm(l)}<span>${g ? `${d}/${g}` : 'xem'}</span></summary>${E.map((e, k) => `<a href="#lab-${l.id}-${k + 1}" ${l.id === id && k === i ? 'aria-current="page"' : ''}>${esc(e.t)}${store.d.lab[l.id + ':' + k] ? '<span>Đạt</span>' : ''}</a>`).join('')}</details>`; }).join(''))}
  <main><div class="lab"><div><h1>${esc(x.t)}</h1><p style="max-width:72ch;font-size:17px">${md(x.p)}</p></div>
  ${ora() ? `<p class="fb pad info">Lab chấm bằng PostgreSQL, vì Oracle không chạy được trong trình duyệt. Bài nào khác cú pháp, bạn sẽ thấy cách viết Oracle sau khi làm đạt hoặc bấm “Xem lời giải”. Muốn chạy trên Oracle thật, chép dữ liệu mẫu rồi dán vào <a href="https://freesql.com" target="_blank" rel="noopener">Oracle FreeSQL</a>.<br><button type="button" class="btn" id="cp" style="margin-top:10px">Chép dữ liệu mẫu cho Oracle</button></p>` : ''}
  <details class="schema" ${innerWidth > 860 ? 'open' : ''}><summary>Các bảng có sẵn</summary><div class="cols">${TABLES.map(t => box(t[1], `${t[0]} (${t[3]})`, `<span>${t[2]}</span>`)).join('')}</div></details>
  <div class="editor"><label for="sql">Câu lệnh của bạn</label><textarea id="sql" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
  <div class="row"><button type="button" class="btn main" id="run">${x.free ? 'Chạy' : 'Chạy và chấm'}</button>${x.h ? '<button type="button" class="btn" id="hint">Gợi ý</button>' : ''}${x.a ? '<button type="button" class="btn" id="sol">Xem lời giải</button>' : ''}<button type="button" class="btn" id="reset">Viết lại từ đầu</button></div><p id="ht" hidden></p></div>
  <div id="fb" class="fb pad info" aria-live="polite">Sửa câu lệnh rồi bấm chạy, hoặc nhấn Ctrl + Enter. Lần chạy đầu cần tải PostgreSQL, khoảng 11 MB.</div><div id="res"></div><section id="oz" hidden></section>
  <div class="row">${lesson_link(id)}${next_link(id, i)}</div></div></main></div>`;
  const $ = q => document.getElementById(q), ta = $('sql'), fb = $('fb'), res = $('res'), btn = $('run');
  ta.value = store.d.code[key] ?? x.s;
  const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 4 + 'px'; };
  fit();
  ta.oninput = () => { store.d.code[key] = ta.value; store.save(); fit(); };
  ta.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } };
  if (x.h) $('hint').onclick = () => { const h = $('ht'); h.hidden = !h.hidden; h.textContent = x.h; };
  // Cách viết trong Oracle, hiện sau khi đạt hoặc khi xem lời giải
  const oz = () => { if (!ora() || !(x.a || EXORA[key])) return; const [q, note] = EXORA[key] || [x.a, 'Câu này viết giống hệt trong Oracle.']; const z = $('oz'); z.hidden = false; z.innerHTML = `<h2 style="margin-bottom:8px">Viết trong Oracle</h2>${sql(q)}${note ? `<p style="margin-top:8px">${esc(note)}</p>` : ''}`; };
  if (x.free && EXORA[key]) oz();
  if (x.a) $('sol').onclick = () => { ta.value = x.a; ta.oninput(); oz(); };
  if (ora()) $('cp').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(oraSeed(x.raw ? x.pre : '')); b.textContent = 'Đã chép'; } catch { const z = $('oz'); z.hidden = false; z.innerHTML = '<h2 style="margin-bottom:8px">Dữ liệu mẫu cho Oracle</h2>' + sql(oraSeed(x.raw ? x.pre : '')); z.scrollIntoView(); } };
  $('reset').onclick = () => { ta.value = x.s; delete store.d.code[key]; store.save(); fit(); };
  btn.onclick = run;
  const say2 = (kind, t, p, pre) => { fb.className = 'fb pad ' + kind; fb.innerHTML = `<strong>${esc(t)}</strong>${p ? `<span>${esc(p)}</span>` : ''}${pre ? `<pre>${esc(pre)}</pre>` : ''}`; };

  async function run() {
    if (btn.disabled) return;
    btn.disabled = true; res.innerHTML = '';
    const mine = () => me === labRun;
    say2('info', 'Đang chạy…');
    db.onprogress = p => { if (mine()) say2('info', p < 1 ? `Đang tải PostgreSQL: ${Math.round(p * 100)}%` : 'Đang khởi động PostgreSQL…', 'Chỉ cần tải một lần cho mỗi lần mở trang.'); };
    try {
      const u = await db.run({ seed: SEED, pre: x.pre, sql: ta.value, check: x.c });
      if (!mine()) return;
      if (u.error) return say2('badb', u.stopped ? 'Đã dừng câu lệnh' : 'PostgreSQL báo lỗi', u.hint, u.error);
      if (x.free) { say2('info', u.result ? `Trả về ${u.result.rows.length} dòng` : `Đã chạy xong, ${u.n} dòng bị tác động`); res.innerHTML = u.result ? show(u.result) : ''; return; }
      const s = await db.run({ seed: SEED, pre: x.pre, sql: x.a, check: x.c });
      if (!mine()) return;
      if (s.error) throw new Error(s.error);
      const A = x.c ? u.state : u.result, Bx = x.c ? s.state : s.result;
      if (!A) { say2('badb', 'Chưa đạt', x.c ? 'Chưa tìm thấy đối tượng hoặc dữ liệu mà đề bài yêu cầu.' : 'Câu lệnh không trả về bảng kết quả nào.', u.stateError); res.innerHTML = `<h2 style="margin-bottom:8px">Kết quả cần đạt</h2>` + show(Bx); return; }
      const ok = A.cols.length === Bx.cols.length && same(A, Bx, x.o), d = diff(A, Bx);
      if (ok) { oz(); store.d.lab[key] = 1; store.save(); const cur = app.querySelector('.side a[aria-current]'); if (cur && !cur.querySelector('span')) cur.insertAdjacentHTML('beforeend', '<span>Đạt</span>'); const sm = cur?.closest('details')?.querySelector('summary span'); if (sm) sm.textContent = `${list.filter((_, k) => store.d.lab[id + ':' + k]).length}/${list.filter(e => !e.free).length}`; }
      say2(ok ? 'good' : 'badb', ok ? 'Đạt' : 'Chưa đạt', ok ? `Kết quả khớp cả ${Bx.rows.length} dòng.` : A.cols.length !== Bx.cols.length ? `Kết quả cần ${Bx.cols.length} cột, câu của bạn trả ${A.cols.length} cột.` : !d.miss.length && !d.extra.length ? 'Đúng các dòng nhưng sai thứ tự.' : [d.miss.length && `Thiếu ${d.miss.length} dòng`, d.extra.length && `${d.extra.length} dòng không đúng`].filter(Boolean).join(', ') + '.');
      const cap = x.c ? ['Trạng thái sau khi bạn chạy', 'Trạng thái cần đạt'] : ['Kết quả của bạn', 'Kết quả cần đạt'];
      res.innerHTML = `<div class="cols"><div style="flex-basis:320px"><strong>${cap[0]}</strong>${show(A, (r, k) => !ok && d.extra.includes(k) ? 'bad' : '')}</div><div style="flex-basis:320px"><strong>${cap[1]}</strong>${show(Bx, (r, k) => !ok && d.miss.includes(k) ? 'keep' : '')}</div></div>${!ok && (d.miss.length || d.extra.length) ? '<p class="mute" style="margin-top:8px">Nền cam: dòng thừa hoặc sai. Nền xanh: dòng bạn còn thiếu.</p>' : ''}`;
    } catch (e) { if (mine()) say2('badb', 'Không chạy được PostgreSQL trong trình duyệt này', 'Thử tải lại trang, hoặc mở bằng Chrome, Edge, Firefox bản mới.', e.message); }
    finally { btn.disabled = false; }
  }
}
const lesson_link = id => byId[id] ? `<a class="btn" href="#bai-${id}">Xem lại bài ${nm(byId[id])}</a>` : '';
const next_link = (id, i) => { if (id === 'choi') return ''; if (EX[id][i + 1]) return `<a class="btn main" href="#lab-${id}-${i + 2}">Bài tập sau</a>`; const L = LESSONS.filter(l => EX[l.id]), n = L[L.findIndex(l => l.id === id) + 1]; return n ? `<a class="btn main" href="#lab-${n.id}">Sang ${nm(n)}</a>` : ''; };

/* ---------- Điều hướng ---------- */
const dbs = document.querySelectorAll('[data-db]');
dbs.forEach(b => { b.onclick = () => { if (store.d.db === b.dataset.db) return; store.d.db = b.dataset.db; store.save(); const y = scrollY; route(); scrollTo(0, y); }; });
function route() {
  dbs.forEach(b => b.setAttribute('aria-pressed', (b.dataset.db === 'ora') === ora()));
  const h = location.hash.slice(1); let nav = 'home';
  const m = h.match(/^lab-(.+?)(?:-(\d+))?$/);
  if (h === 'hoc' || h.startsWith('bai-')) { nav = 'bai'; lessonPage(byId[h.slice(4)] || byId[store.d.last] || byId[nextId()]); }
  else if (h === 'lab') { nav = 'lab'; labPage(EX[store.d.last] ? store.d.last : 'where', 0); }
  else if (m && (EX[m[1]] || m[1] === 'choi')) { nav = 'lab'; const max = m[1] === 'choi' ? 1 : EX[m[1]].length; labPage(m[1], Math.min(max, Math.max(1, +m[2] || 1)) - 1); }
  else home();
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
}
