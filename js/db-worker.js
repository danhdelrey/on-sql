// PostgreSQL (PGlite) chạy trong worker, để truy vấn lặp vô hạn không làm treo trang.
import { PGlite } from '../lib/pglite/index.js';

const raw = v => v;
const TEXT_TYPES = [114, 1082, 1083, 1114, 1184, 1186, 1700, 3802, 2950];
let db;

async function get(name, base, total) {
  const res = await fetch(new URL('../lib/pglite/' + name, import.meta.url));
  if (!res.ok) throw new Error('Không tải được ' + name + ' (' + res.status + ')');
  const reader = res.body.getReader(), parts = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); n += value.length;
    postMessage({ progress: (base + n) / total });
  }
  return new Blob(parts);
}

async function boot({ wasm, data }) {
  const total = wasm + data;
  const w = await get('pglite.wasm', 0, total);
  const d = await get('pglite-data.json', wasm, total);
  // File hệ thống của PostgreSQL được nén gzip và mã hoá base64 trong JSON
  const bin = Uint8Array.from(atob(JSON.parse(await d.text()).data), c => c.charCodeAt(0));
  const fsBundle = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).blob();
  const wasmModule = await WebAssembly.compile(await w.arrayBuffer());
  db = await PGlite.create({ wasmModule, fsBundle, parsers: { ...Object.fromEntries(TEXT_TYPES.map(t => [t, raw])), 20: Number } });
}

const pack = r => ({ cols: r.fields.map(f => f.name), rows: r.rows.map(x => x.map(v => v == null ? null : typeof v === 'object' ? JSON.stringify(v) : typeof v === 'boolean' ? String(v) : v)), n: r.affectedRows });

// Tạo lại dữ liệu mẫu, chạy câu lệnh, rồi chạy câu kiểm tra nếu có
async function run({ seed, pre, sql, check }) {
  await db.exec('ROLLBACK').catch(() => {});
  await db.exec('RESET ALL; DISCARD TEMP; SET search_path = public; SET enable_seqscan = on; DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await db.exec(seed + (pre || ''));
  let out;
  try { out = await db.exec(sql, { rowMode: 'array' }); }
  catch (e) { return { error: e.message, hint: e.hint || e.detail || '' }; }
  const last = out.filter(r => r.fields.length).pop();
  const res = { result: last ? pack(last) : null, n: out.reduce((a, r) => a + (r.affectedRows || 0), 0) };
  if (check) {
    try { await db.exec('ROLLBACK').catch(() => {}); res.state = pack((await db.exec(check, { rowMode: 'array' })).filter(r => r.fields.length).pop()); }
    catch (e) { res.stateError = e.message; }
  }
  return res;
}

let queue = Promise.resolve();
onmessage = e => {
  const m = e.data;
  queue = queue.then(async () => {
    try { postMessage({ id: m.id, ok: m.boot ? (await boot(m.boot), true) : await run(m) }); }
    catch (err) { postMessage({ id: m.id, fail: String(err && err.message || err) }); }
  });
};
