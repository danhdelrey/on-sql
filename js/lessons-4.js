// Chặng 4: Bên trong database
{
lesson({ s: 3, id: 'b-tree', title: 'Index B-tree',
  def: 'Index B-tree là cây cân bằng giữ các khoá theo thứ tự, mỗi lá trỏ tới vị trí dòng trong bảng. Tìm một khoá chỉ cần đi từ gốc xuống lá, nên số trang đọc tăng theo logarit của số dòng.',
  viz: viz({ k: 14, m: 'eq' }, s => { const key = s.k * 10, hi = s.m === 'rg' ? key + 50 : key, fn = s.m === 'fn';
    const hit = v => v >= key && v <= hi, first = Math.floor((s.k - 1) / 3), last = Math.min(8, Math.floor((Math.min(27, s.k + (s.m === 'rg' ? 5 : 0)) - 1) / 3));
    const leafOn = i => !fn && i >= first && i <= last, mid = Math.floor(first / 3);
    const leaves = last - first + 1, reads = fn ? 27 : 2 + leaves;
    const q = { eq: `WHERE id = ${key}`, rg: `WHERE id BETWEEN ${key} AND ${key + 50}`, fn: `WHERE id + 0 = ${key}` }[s.m];
    return chips('m', [['eq', 'Tìm bằng'], ['rg', 'Tìm khoảng'], ['fn', 'Bọc cột trong biểu thức']], s.m) + sql(`SELECT * FROM bai_hat ${q};`)
      + `<div class="tree"><div class="node ${fn ? '' : 'on'}">100 | 190</div><div class="lv">${[0, 1, 2].map(m => `<div style="display:grid"><div class="node ${!fn && m === mid ? 'on' : ''}">${m * 90 + 40} | ${m * 90 + 70}</div><div class="leaves">${[0, 1, 2].map(l => { const i = m * 3 + l; return `<div class="leaf ${leafOn(i) ? 'on' : ''}">${[1, 2, 3].map(x => { const v = (i * 3 + x) * 10; return `<div class="${hit(v) && !fn ? 'keep' : ''}">${v}</div>`; }).join('')}</div>`; }).join('')}</div></div>`).join('')}</div></div>`
      + `<div class="bars">${bar(fn ? 'Không dùng được index' : 'Đọc qua index', reads, 27, fn ? '27 dòng' : `${reads} node`, fn)}${bar('Quét cả bảng', 27, 27, '27 dòng', true)}</div>`
      + say('', { eq: `Gốc so ${key} với 100 và 190 để chọn nhánh, node giữa chọn lá, lá chứa khoá.`, rg: `Đi tới lá chứa ${key}, rồi theo liên kết ngang giữa các lá cho tới ${Math.min(270, key + 50)} (để không phải quay lại gốc).`, fn: 'Cây sắp theo id, không sắp theo id + 0. Planner không suy ra được vị trí nên phải kiểm tra từng dòng.' }[s.m]); },
  {}, s => rng('k', 'Khoá cần tìm (× 10)', 1, 27, s.k)),
  code: `CREATE INDEX idx_nghe ON bai_hat (the_loai, luot_nghe DESC);  -- index ghép
CREATE UNIQUE INDEX ON nguoi_nghe (lower(ten));               -- index biểu thức
CREATE INDEX ON bai_hat (nam) WHERE luot_nghe IS NOT NULL;    -- index một phần
CREATE INDEX ON bai_hat (ca_si_id) INCLUDE (ten);             -- đọc chỉ từ index
CREATE INDEX CONCURRENTLY idx_nam ON bai_hat (nam);           -- không chặn ghi`,
  steps: ['Tìm cột xuất hiện trong WHERE, JOIN và ORDER BY của truy vấn chậm (để biết cột nào đáng đánh index).', 'Đặt cột so sánh bằng trước, cột khoảng hoặc sắp xếp sau (để index ghép thu hẹp được nhiều nhất).', 'Tạo bằng CONCURRENTLY trên hệ thống đang chạy (để không chặn ghi).', 'Kiểm tra lại bằng EXPLAIN (để chắc planner dùng index).', 'Xoá index không ai dùng (để mỗi lần ghi bớt phải cập nhật thừa).'],
  facts: ['Quy tắc tiền tố trái: index (a, b, c) phục vụ tốt điều kiện trên a, trên a và b, trên cả ba.', 'Cây thật có hàng trăm khoá mỗi trang, nên hàng triệu dòng thường chỉ sâu 3 tới 4 tầng.', 'Loại khác: Hash (chỉ phép bằng), GIN (jsonb, mảng, toàn văn), GiST (hình học, khoảng), BRIN (bảng rất lớn ghi theo thời gian).', 'Trong MySQL InnoDB, bảng chính là B-tree theo khoá chính (clustered index), index phụ trỏ tới khoá chính.'],
  trap: ['Đánh index cho mọi cột', 'Mỗi INSERT phải cập nhật tất cả index của bảng, tốn đĩa và bộ nhớ. Cột ít giá trị khác nhau như giới tính hầu như không được dùng, vì lấy nửa bảng qua index chậm hơn quét thẳng.'],
  quiz: [['Index (the_loai, nam) giúp truy vấn nào nhiều nhất?', [["WHERE the_loai = 'Pop' AND nam > 2020", 'Đúng. Bằng ở cột đầu, khoảng ở cột sau.'], ['WHERE nam > 2020', 'Thiếu cột đầu nên index khó thu hẹp phạm vi.'], ["WHERE lower(the_loai) = 'pop'", 'Bọc cột trong hàm thì cần index biểu thức riêng.']], 0],
    ['Vì sao planner bỏ qua index dù cột có index?', [['Vì index chỉ dùng được một lần', 'Index dùng được không giới hạn.'], ['Vì điều kiện khớp phần lớn bảng, quét tuần tự rẻ hơn', 'Đúng. Đọc ngẫu nhiên nhiều trang đắt hơn đọc tuần tự.'], ['Vì phải ghi tên index trong SELECT', 'PostgreSQL tự chọn index.']], 1]]
});

const P1 = [[0, 'Sort (rows=20) 10.259 ms', 'Sắp 20 dòng cuối cùng theo luot_nghe trong bộ nhớ (quicksort, 17kB). Bước này rẻ.'], [1, 'Nested Loop (rows=20) 10.094 ms', 'Với mỗi bài hát, lấy ca sĩ tương ứng. Thời gian gồm cả các node con.'], [2, 'Seq Scan on bai_hat (rows=20) 9.724 ms', 'Nút thắt: đọc đủ 100.000 dòng, `Rows Removed by Filter: 99980`. Chỉ giữ 20 dòng, dấu hiệu rõ của việc thiếu index.'], [2, 'Materialize (rows=1 loops=20)', 'Giữ kết quả phía trong để dùng lại 20 lần.'], [3, 'Index Scan using ca_si_pkey (rows=1) 0.010 ms', 'Tìm ca sĩ 42 qua khoá chính.']];
const P2 = [[0, 'Sort (rows=20) 0.116 ms', 'Vẫn sắp 20 dòng.'], [1, 'Nested Loop (rows=20) 0.088 ms', 'Ghép một ca sĩ với 20 bài.'], [2, 'Index Scan using ca_si_pkey (rows=1) 0.010 ms', 'Tìm ca sĩ 42 qua khoá chính.'], [2, 'Bitmap Heap Scan on bai_hat (rows=20) 0.056 ms', 'Đọc đúng 20 trang chứa dòng cần lấy (`Heap Blocks: exact=20`).'], [3, 'Bitmap Index Scan on bai_hat_ca_si_id_idx 0.015 ms', 'Index mới trả về vị trí của 20 dòng, không cần quét bảng.']];
lesson({ s: 3, id: 'explain', title: 'Đọc EXPLAIN',
  def: 'EXPLAIN in ra cây kế hoạch mà planner chọn, kèm chi phí và số dòng ước lượng. EXPLAIN ANALYZE chạy truy vấn thật và thêm thời gian, số dòng thực tế của từng node.',
  viz: viz({ m: 'a', i: 2 }, s => { const P = s.m === 'a' ? P1 : P2;
    return chips('m', [['a', 'Chưa có index'], ['b', 'Có index ca_si_id']], s.m) + sql('EXPLAIN ANALYZE\nSELECT c.ten, b.luot_nghe\nFROM bai_hat b JOIN ca_si c ON c.id = b.ca_si_id\nWHERE b.ca_si_id = 42\nORDER BY b.luot_nghe DESC;')
      + `<ul class="plan">${P.map(([d, t], i) => `<li style="padding-left:${d * 20}px"><button type="button" data-a="i" data-v="${i}" aria-pressed="${+s.i === i}">${esc(t)}</button></li>`).join('')}</ul>` + say('', P[+s.i][2])
      + `<div class="bars">${bar('Tổng thời gian', s.m === 'a' ? 10.345 : 0.183, 10.345, s.m === 'a' ? '10,345 ms' : '0,183 ms', s.m === 'a')}</div><p class="mute">Kế hoạch rút gọn từ một lần chạy PostgreSQL 17 với 100.000 bài hát và 5.000 ca sĩ. Máy khác sẽ cho thời gian khác.</p>`; },
  { m: (s, v) => { s.m = v; s.i = v === 'a' ? 2 : 4; } }),
  code: `EXPLAIN (ANALYZE, BUFFERS) SELECT ...;
-- cost=0.28..8.30 : chi phí tới dòng đầu .. tới dòng cuối (đơn vị tương đối)
-- rows=20         : số dòng, ước lượng hoặc thực tế
-- loops=20        : node chạy 20 lần; thời gian ghi là trung bình mỗi lần
ANALYZE bai_hat;   -- cập nhật thống kê cho planner`,
  steps: ['Đọc từ node thụt sâu nhất ra ngoài (để theo đúng hướng dữ liệu chảy).', 'Tìm node chiếm nhiều thời gian nhất, nhớ nhân với loops (để biết chỗ đáng sửa).', 'So rows ước lượng với rows thực tế (để phát hiện thống kê cũ).', 'Nhìn Rows Removed by Filter (để thấy công đọc bị bỏ đi).', 'Sửa một thứ rồi đo lại (để biết chắc thay đổi nào có tác dụng).'],
  facts: ['Cách quét: Seq Scan, Index Scan, Index Only Scan (không đọc bảng), Bitmap Scan (nhiều dòng rải rác).', 'Ước lượng lệch hàng chục lần thường khiến planner chọn sai thuật toán JOIN.', '`Sort Method: external merge Disk` nghĩa là vượt `work_mem` và phải ghi ra đĩa.'],
  trap: ['Chạy EXPLAIN ANALYZE với lệnh ghi', '`EXPLAIN ANALYZE DELETE ...` xoá thật. Bọc trong `BEGIN; ... ROLLBACK;` (để xem kế hoạch mà không mất dữ liệu).'],
  quiz: [['Node ghi actual time=0.01..0.05 loops=2000. Tổng thời gian khoảng?', [['0.05 ms', 'Đó là một lần lặp.'], ['100 ms', 'Đúng. 0.05 × 2000.'], ['2000 ms', 'Phải nhân thời gian mỗi lần với số lần.']], 1],
    ['Ước lượng 5 dòng, thực tế 50.000. Nên thử gì trước?', [['Khởi động lại server', 'Không làm thống kê đúng hơn.'], ['Thêm LIMIT', 'Thay đổi kết quả, không sửa nguyên nhân.'], ['Chạy ANALYZE cho bảng', 'Đúng. Thống kê cũ là nguyên nhân hay gặp nhất.']], 2]]
});

const OPT = {
  fn: ['Hàm bọc cột', "SELECT * FROM luot_phat\nWHERE date(phat_luc) = '2026-12-30';", "SELECT * FROM luot_phat\nWHERE phat_luc >= '2026-12-30'\n  AND phat_luc <  '2026-12-31';", [1e6, 2700], 'Điều kiện trên cột nguyên bản cho phép dùng index phat_luc.'],
  like: ['LIKE bắt đầu bằng %', "SELECT * FROM bai_hat\nWHERE ten LIKE '%mưa%';", "CREATE EXTENSION pg_trgm;\nCREATE INDEX ON bai_hat USING gin (ten gin_trgm_ops);\nSELECT * FROM bai_hat WHERE ten LIKE '%mưa%';", [1e6, 900], 'B-tree chỉ giúp khi biết phần đầu chuỗi. Index trigram tách chuỗi thành cụm 3 ký tự nên tìm được ở giữa.'],
  n1: ['Truy vấn N+1', "SELECT id, ten FROM ca_si LIMIT 100;\n-- rồi lặp 100 lần trong ứng dụng:\nSELECT * FROM bai_hat WHERE ca_si_id = ?;", "SELECT * FROM bai_hat\nWHERE ca_si_id = ANY($1);  -- mảng 100 id", [101, 2], 'Số dòng đọc như nhau, nhưng 101 lượt đi về mạng giảm còn 2. ORM thường gây lỗi này khi lazy loading.'],
  or: ['OR trên hai cột', "SELECT * FROM bai_hat\nWHERE ca_si_id = 7 OR goc_id = 55;", "SELECT * FROM bai_hat WHERE ca_si_id = 7\nUNION\nSELECT * FROM bai_hat WHERE goc_id = 55;", [1e6, 40], 'Khi có index riêng cho từng cột, mỗi nhánh dùng index của mình. PostgreSQL đôi khi tự làm việc này bằng BitmapOr, nên hãy kiểm tra EXPLAIN trước.'],
  cnt: ['Đếm để biết có hay không', "SELECT COUNT(*) FROM luot_phat\nWHERE bai_hat_id = 101;  -- rồi so > 0", "SELECT EXISTS (\n  SELECT 1 FROM luot_phat WHERE bai_hat_id = 101\n);", [48000, 1], 'EXISTS dừng ở dòng đầu tiên, còn COUNT phải đếm hết.']
};
lesson({ s: 3, id: 'toi-uu', title: 'Tối ưu truy vấn',
  def: 'Tối ưu truy vấn là giảm lượng dữ liệu phải đọc và số lượt đi về giữa ứng dụng và database. Điều kiện sargable là điều kiện viết sao cho index dùng được, tức là để cột đứng một mình ở một vế.',
  viz: viz({ m: 'fn', v: 'a' }, s => { const [, a, b, [x, y], why] = OPT[s.m], bad = s.v === 'a', u = s.m === 'n1' ? ' lượt truy vấn' : ' dòng đọc';
    return chips('m', Object.entries(OPT).map(([k, v]) => [k, v[0]]), s.m) + chips('v', [['a', 'Trước'], ['b', 'Sau']], s.v)
      + sql(bad ? a : b) + `<div class="bars">${bar('Trước', x, x, x.toLocaleString('vi') + u, true)}${bar('Sau', y, x, y.toLocaleString('vi') + u)}</div>` + say('', why) + '<p class="mute">Con số minh hoạ cho bảng 1 triệu dòng.</p>'; }),
  code: `-- Tìm truy vấn tốn thời gian nhất (cần bật pg_stat_statements)
SELECT query, calls, total_exec_time, mean_exec_time
FROM pg_stat_statements
ORDER BY total_exec_time DESC LIMIT 10;
-- Index chưa từng được dùng
SELECT relname, indexrelname FROM pg_stat_user_indexes WHERE idx_scan = 0;`,
  steps: ['Xếp hạng truy vấn theo tổng thời gian (để sửa cái gây tải nhiều nhất, không phải cái trông xấu nhất).', 'Chạy EXPLAIN ANALYZE với tham số thật (để thấy đúng kế hoạch của trường hợp chậm).', 'Viết lại điều kiện cho sargable (để tận dụng index đã có).', 'Chỉ lấy cột và dòng cần thiết (để giảm đọc, truyền và có thể dùng Index Only Scan).', 'Đo lại rồi mới giữ thay đổi (để không thêm phức tạp vô ích).'],
  facts: ['Kết nối tốn tài nguyên: mỗi kết nối PostgreSQL là một tiến trình. Dùng connection pool như PgBouncer.', 'Chèn nhiều dòng nên gộp vào một INSERT hoặc dùng `COPY`.', 'Cache ở ứng dụng là bước sau cùng, vì phải xử lý thêm việc dữ liệu cũ.'],
  trap: ['SELECT * trong code ứng dụng', 'Lấy cả cột text hoặc jsonb lớn mà không dùng, chặn Index Only Scan, và đổi hành vi khi bảng thêm cột. Ghi rõ tên cột.'],
  quiz: [['Điều kiện nào sargable?', [['WHERE nam + 1 = 2024', 'Cột nằm trong biểu thức.'], ['WHERE nam = 2024 - 1', 'Đúng. Cột đứng một mình, vế phải tính trước được.'], ['WHERE nam::text = \'2023\'', 'Ép kiểu cũng là bọc cột trong hàm.']], 1],
    ['Trang hiện 50 ca sĩ, mỗi ca sĩ kèm số bài, và gửi 51 truy vấn. Sửa sao?', [['Gộp thành một câu JOIN và GROUP BY', 'Đúng. Một lượt đi về thay vì 51.'], ['Tăng số kết nối', 'Vẫn 51 truy vấn.'], ['Thêm index cho cột ten', 'Không liên quan tới số lượt truy vấn.']], 0]]
});

const wal = (a, b, x) => cols(box('blue', 'Ví của Khoa', `<p style="font-size:28px;font-weight:700">${a}</p>`), box('org', 'Ví của Lan', `<p style="font-size:28px;font-weight:700">${b}</p>`), box(x ? 'mint' : '', 'Tổng', `<p style="font-size:28px;font-weight:700">${a + b}</p>`));
const TX = "BEGIN;\nUPDATE vi SET xu = xu - 50 WHERE ten = 'Khoa';\nUPDATE vi SET xu = xu + 50 WHERE ten = 'Lan';\nCOMMIT;", NT = TX.split('\n').slice(1, 3).join('\n');
lesson({ s: 3, id: 'transaction', title: 'Transaction và ACID',
  def: 'Transaction gom nhiều câu lệnh thành một đơn vị: hoặc tất cả có hiệu lực khi COMMIT, hoặc không câu nào. ACID gồm Atomicity (nguyên tử), Consistency (nhất quán), Isolation (cô lập), Durability (bền vững).',
  viz: flow([['no', 'Không transaction, mất điện', [{ t: 'Ban đầu', p: 'Khoa gửi tặng Lan 50 xu.', h: sql(NT) + wal(100, 20, 1) }, { t: 'Trừ xu của Khoa', p: 'Mỗi câu tự commit ngay, thay đổi đã nằm trên đĩa.', h: sql(NT, [0]) + wal(50, 20) }, { t: 'Mất điện trước câu thứ hai', p: 'Khởi động lại, Khoa mất 50 xu còn Lan không nhận được. Tổng từ 120 còn 70.', h: sql(NT, [], [1]) + wal(50, 20) }]],
    ['yes', 'Có transaction, mất điện', [{ t: 'BEGIN', p: 'Mở transaction (để hai câu lệnh thành một khối).', h: sql(TX, [0]) + wal(100, 20, 1) }, { t: 'Trừ xu của Khoa', p: 'Thay đổi chỉ transaction này nhìn thấy, chưa commit.', h: sql(TX, [1]) + wal(50, 20) }, { t: 'Mất điện trước COMMIT', p: 'Khi khởi động lại, WAL không có bản ghi COMMIT nên thay đổi bị bỏ qua. Số dư trở về 100 và 20.', h: sql(TX, [], [2, 3]) + wal(100, 20, 1) }]],
    ['ok', 'Chạy trọn vẹn', [{ t: 'BEGIN và trừ xu', p: 'Khoa còn 50 trong transaction.', h: sql(TX, [0, 1]) + wal(50, 20) }, { t: 'Cộng xu cho Lan', p: 'Tổng lại là 120.', h: sql(TX, [2]) + wal(50, 70, 1) }, { t: 'COMMIT', p: 'WAL được ghi xuống đĩa rồi mới báo thành công (để dữ liệu sống sót nếu mất điện ngay sau đó).', h: sql(TX, [3]) + wal(50, 70, 1) }]]]),
  code: `BEGIN;
UPDATE vi SET xu = xu - 50 WHERE ten = 'Khoa' AND xu >= 50;
SAVEPOINT truoc_khi_ghi_log;
INSERT INTO nhat_ky VALUES ('chuyển 50');   -- nếu lỗi:
ROLLBACK TO truoc_khi_ghi_log;              -- chỉ huỷ từ savepoint
UPDATE vi SET xu = xu + 50 WHERE ten = 'Lan';
COMMIT;`,
  steps: ['Gom đúng những câu lệnh phải cùng thành công (để transaction vừa đủ, không dài thừa).', 'Kiểm tra số dòng bị tác động (để phát hiện số dư không đủ).', 'COMMIT khi xong, ROLLBACK khi có lỗi (để không để transaction treo).', 'Đưa gọi API, gửi email ra ngoài transaction (để không giữ khoá trong lúc chờ mạng).'],
  facts: ['WAL (write-ahead log): thay đổi được ghi vào log trước khi ghi vào file dữ liệu. Nhờ đó phục hồi được sau sự cố.', 'Trong PostgreSQL, một câu lỗi làm cả transaction ở trạng thái aborted, phải ROLLBACK hoặc quay về savepoint.', 'PostgreSQL rollback được cả DDL như CREATE TABLE. MySQL thì DDL tự commit.'],
  trap: ['Transaction để mở quá lâu', 'Phiên “idle in transaction” giữ khoá và ngăn VACUUM dọn dòng chết, làm bảng phình to. Đặt `idle_in_transaction_session_timeout` (để database tự ngắt phiên bị quên).'],
  quiz: [['Tính chất nào đảm bảo dữ liệu còn sau khi COMMIT rồi mất điện?', [['Isolation', 'Isolation nói về các transaction chạy đồng thời.'], ['Atomicity', 'Atomicity nói về việc tất cả hoặc không gì cả.'], ['Durability', 'Đúng. WAL đã được ghi xuống đĩa trước khi báo thành công.']], 2],
    ['Câu thứ ba trong transaction PostgreSQL bị lỗi. Câu thứ tư sẽ?', [['Bị từ chối cho đến khi ROLLBACK', 'Đúng. Transaction đang ở trạng thái aborted.'], ['Chạy bình thường', 'Đó là hành vi của MySQL với nhiều loại lỗi.'], ['Tự động commit', 'PostgreSQL không commit transaction đã lỗi.']], 0]]
});

const AN = {
  dirty: ['Dirty read', 'Đọc dữ liệu chưa commit của phiên khác', l => [['BEGIN;', ''], ['', 'BEGIN;'], ['', 'UPDATE vi SET xu = 0; -- chưa commit'], ['SELECT xu; → 100', ''], ['', 'ROLLBACK;']], () => [true, 'PostgreSQL không bao giờ cho dirty read. READ UNCOMMITTED được xử lý như READ COMMITTED. Theo chuẩn SQL, mức này được phép đọc giá trị 0.']],
  nonrep: ['Non-repeatable read', 'Đọc lại cùng dòng nhưng giá trị khác', l => [['BEGIN;', ''], ['SELECT xu; → 100', ''], ['', 'UPDATE vi SET xu = 30; COMMIT;'], [`SELECT xu; → ${l < 2 ? 30 : 100}`, '']], l => l < 2 ? [false, 'Mỗi câu lệnh chụp snapshot mới, nên câu thứ hai thấy giá trị vừa commit.'] : [true, 'Cả transaction dùng một snapshot, nên hai lần đọc giống nhau.']],
  phantom: ['Phantom read', 'Chạy lại điều kiện thì xuất hiện dòng mới', l => [['BEGIN;', ''], ["COUNT(*) WHERE the_loai='Pop'; → 4", ''], ['', "INSERT bài Pop mới; COMMIT;"], [`COUNT(*) lần nữa; → ${l < 2 ? 5 : 4}`, '']], l => l < 2 ? [false, 'Snapshot mới ở câu thứ hai nên đếm thêm dòng mới.'] : [true, l === 2 ? 'Chuẩn SQL cho phép phantom ở mức này, nhưng snapshot của PostgreSQL chặn luôn.' : 'Bị chặn ở mức cao nhất.']],
  skew: ['Write skew', 'Hai bên cùng đọc, cùng quyết định, phá vỡ quy tắc chung', l => [['BEGIN; đếm người trực → 2', ''], ['', 'BEGIN; đếm người trực → 2'], ['Khoa nghỉ trực; COMMIT;', ''], ['', l === 3 ? 'Lan nghỉ trực; → lỗi 40001' : 'Lan nghỉ trực; COMMIT;']], l => l === 3 ? [true, 'PostgreSQL phát hiện hai transaction không thể xếp nối tiếp và huỷ một bên. Ứng dụng phải chạy lại transaction đó.'] : [false, 'Hai bên sửa hai dòng khác nhau nên không xung đột. Kết quả không còn ai trực dù quy tắc cần ít nhất một người.']]
};
const LVL = ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'];
lesson({ s: 3, id: 'isolation', title: 'Isolation level',
  def: 'Isolation level quy định một transaction nhìn thấy gì từ các transaction chạy đồng thời. Mức càng cao thì càng ít hiện tượng bất thường, đổi lại có thể phải chờ hoặc chạy lại nhiều hơn.',
  viz: viz({ l: '1', a: 'nonrep' }, s => { const l = +s.l, [n, d, tl, v] = AN[s.a], [ok, why] = v(l);
    return chips('l', LVL.map((x, i) => [String(i), x]), s.l) + chips('a', Object.entries(AN).map(([k, x]) => [k, x[0]]), s.a) + `<p>${d}.</p>` + timeline(tl(l))
      + `<div class="box ${ok ? 'mint' : 'org'}"><strong>${ok ? 'Không xảy ra' : 'Xảy ra'}: ${n}</strong><p>${esc(why)}</p></div>`; }),
  code: `BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT SUM(xu) FROM vi;   -- mọi câu nhìn cùng một snapshot
COMMIT;
-- Mặc định: PostgreSQL, SQL Server, Oracle là READ COMMITTED
-- MySQL InnoDB là REPEATABLE READ
SHOW transaction_isolation;`,
  steps: ['Bắt đầu với READ COMMITTED (để có độ đồng thời tốt nhất).', 'Dùng REPEATABLE READ cho báo cáo nhiều câu lệnh (để các con số khớp nhau).', 'Dùng SERIALIZABLE khi quy tắc phụ thuộc nhiều dòng (để database chặn write skew).', 'Viết vòng lặp thử lại khi gặp lỗi 40001 (để transaction bị huỷ vẫn hoàn thành).'],
  facts: ['Lost update: hai phiên đọc 100, cùng ghi 100 + 1. Tránh bằng `SET xu = xu + 1`, `SELECT ... FOR UPDATE` hoặc cột version.', 'REPEATABLE READ trong PostgreSQL báo lỗi khi bạn sửa dòng đã bị phiên khác sửa sau snapshot.', 'SQL Server mặc định dùng khoá đọc; bật READ_COMMITTED_SNAPSHOT để đọc bằng phiên bản dòng.'],
  trap: ['Đọc ra ứng dụng, tính rồi ghi lại', '`SELECT xu` rồi `UPDATE vi SET xu = 90` ghi đè thay đổi của phiên khác. Để database tính, `SET xu = xu - 10` (để phép trừ dùng giá trị mới nhất).'],
  quiz: [['Mức mặc định của PostgreSQL?', [['READ COMMITTED', 'Đúng.'], ['REPEATABLE READ', 'Đây là mặc định của MySQL InnoDB.'], ['SERIALIZABLE', 'Phải tự chọn mức này.']], 0],
    ['Báo cáo chạy 5 câu SELECT cần số liệu cùng một thời điểm. Tối thiểu dùng mức nào?', [['READ COMMITTED', 'Mỗi câu có snapshot riêng nên số liệu có thể lệch.'], ['REPEATABLE READ', 'Đúng. Cả transaction dùng một snapshot.'], ['Phải khoá cả bảng', 'Snapshot đủ rồi, không cần chặn người khác ghi.']], 1]]
});

const DL = (rows, fr) => fr.map(([n, t, p], i) => ({ t, p, h: timeline(rows, n) + cols(...['Dòng 1', 'Dòng 2'].map((r, k) => box(fr[i][3][k] ? 'mint' : '', r, `<p>${fr[i][3][k] || 'Không ai giữ khoá'}</p>`))) }));
lesson({ s: 3, id: 'lock', title: 'Lock và deadlock',
  def: 'Khoá dòng đảm bảo tại một thời điểm chỉ một transaction sửa một dòng. Deadlock xảy ra khi các transaction chờ khoá của nhau thành vòng tròn; database phát hiện và huỷ một transaction.',
  viz: flow([['bad', 'Khoá ngược thứ tự', DL([['UPDATE dòng 1', ''], ['', 'UPDATE dòng 2'], ['UPDATE dòng 2 → chờ', ''], ['', 'UPDATE dòng 1 → chờ'], ['tiếp tục, COMMIT', 'ERROR: deadlock detected']], [
    [0, 'A khoá dòng 1', 'UPDATE tự lấy khoá dòng và giữ tới hết transaction.', ['A giữ', '']], [1, 'B khoá dòng 2', 'Hai dòng khác nhau nên chưa ai phải chờ.', ['A giữ', 'B giữ']], [2, 'A cần dòng 2', 'B đang giữ nên A chờ.', ['A giữ', 'B giữ, A chờ']], [3, 'B cần dòng 1', 'A đang giữ nên B chờ. A chờ B, B chờ A: vòng tròn khép kín.', ['A giữ, B chờ', 'B giữ, A chờ']], [4, 'PostgreSQL huỷ một bên', 'Sau deadlock_timeout (mặc định 1 giây), database tìm thấy vòng chờ và huỷ một transaction, ở đây là B. A chạy tiếp, B phải thử lại.', ['A giữ', 'A giữ']]])],
    ['ok', 'Khoá cùng thứ tự', DL([['UPDATE dòng 1', ''], ['', 'UPDATE dòng 1 → chờ'], ['UPDATE dòng 2, COMMIT', ''], ['', 'được khoá, UPDATE dòng 1, 2, COMMIT']], [
      [0, 'A khoá dòng 1', 'Cả hai phiên quy ước khoá theo id tăng dần.', ['A giữ', '']], [1, 'B chờ dòng 1', 'B chưa giữ khoá nào nên không thể tạo vòng chờ.', ['A giữ, B chờ', '']], [2, 'A làm xong', 'COMMIT giải phóng mọi khoá.', ['', '']], [3, 'B chạy tiếp', 'Chậm hơn một chút nhưng không ai bị huỷ.', ['B giữ', 'B giữ']]])]]),
  code: `-- Khoá bi quan: khoá trước khi đọc để sửa
SELECT * FROM vi WHERE ten IN ('Khoa', 'Lan') ORDER BY id FOR UPDATE;
-- Hàng đợi công việc: nhiều worker không giẫm chân nhau
SELECT * FROM viec WHERE xong = false
ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
-- Khoá lạc quan: chỉ ghi nếu chưa ai sửa
UPDATE bai_hat SET ten = 'Mới', version = version + 1
WHERE id = 101 AND version = 7;     -- 0 dòng nghĩa là có xung đột
SET lock_timeout = '2s';`,
  steps: ['Quy ước thứ tự khoá, ví dụ id tăng dần (để không thể tạo vòng chờ).', 'Giữ transaction ngắn (để giảm thời gian giữ khoá).', 'Đặt lock_timeout (để không chờ vô hạn).', 'Bắt lỗi 40P01 rồi thử lại (để người dùng không thấy lỗi deadlock).'],
  facts: ['Trong PostgreSQL, SELECT thường không chặn UPDATE và ngược lại, nhờ MVCC.', 'ALTER TABLE thường cần khoá ACCESS EXCLUSIVE, chặn cả SELECT. Lệnh này xếp hàng chờ cũng chặn các truy vấn đến sau nó.', 'Khoá lạc quan hợp khi hiếm xung đột; khoá bi quan hợp khi xung đột thường xuyên.'],
  trap: ['UPDATE hàng loạt không theo thứ tự', 'Hai job cùng UPDATE nhiều dòng theo thứ tự khác nhau rất dễ deadlock. Khoá trước bằng `SELECT ... ORDER BY id FOR UPDATE` (để mọi job lấy khoá cùng thứ tự).'],
  quiz: [['Cách phòng deadlock hiệu quả nhất?', [['Tăng RAM', 'Không liên quan tới thứ tự khoá.'], ['Luôn khoá tài nguyên theo cùng một thứ tự', 'Đúng. Không còn vòng chờ.'], ['Bỏ hết index', 'Còn làm transaction chậm và giữ khoá lâu hơn.']], 1],
    ['`FOR UPDATE SKIP LOCKED` hợp với việc gì?', [['Nhiều worker lấy việc từ một bảng hàng đợi', 'Đúng. Worker bỏ qua việc người khác đang giữ.'], ['Báo cáo cần đủ mọi dòng', 'Nó bỏ sót dòng đang bị khoá.'], ['Tạo index', 'Không liên quan.']], 0]]
});

const VR = [['v1', 300, 100, 105], ['v2', 350, 105, 110], ['v3', 420, 110, null]];
lesson({ s: 3, id: 'mvcc', title: 'MVCC',
  def: 'MVCC (điều khiển tương tranh đa phiên bản) giữ nhiều phiên bản của mỗi dòng. UPDATE tạo phiên bản mới thay vì ghi đè, và mỗi snapshot chọn phiên bản nó được phép thấy. Nhờ vậy đọc không chặn ghi, ghi không chặn đọc.',
  viz: viz({ x: 107, vac: false }, s => { const seen = v => v[2] < s.x && (v[3] === null || v[3] >= s.x), rows = s.vac ? VR.slice(2) : VR, hit = rows.find(seen);
    return tb(['phiên bản', 'luot_nghe', 'xmin (tạo bởi)', 'xmax (thay bởi)', 'Snapshot'], rows.map(v => [v[0], v[1], v[2], v[3], seen(v) ? 'Thấy' : v[2] >= s.x ? 'Chưa tồn tại' : 'Đã cũ']), { cls: r => r[4] === 'Thấy' ? 'keep' : 'drop' })
      + say(`Snapshot chụp khi transaction ${s.x} bắt đầu`, hit ? `Nó thấy phiên bản có xmin < ${s.x} và chưa bị thay trước đó, nên đọc được ${hit[1]}.` : s.vac ? 'Phiên bản cũ đã bị dọn. Trong thực tế VACUUM không xoá phiên bản mà một snapshot đang mở còn cần; ở đây ta giả định không còn ai dùng.' : 'Dòng này chưa tồn tại trong snapshot.')
      + acts([['vac', s.vac ? 'Khôi phục phiên bản cũ' : 'Chạy VACUUM']]) + '<p class="mute">Giả định mọi transaction có số nhỏ hơn snapshot đều đã commit.</p>'; },
  { vac: s => { s.vac = !s.vac; } }, s => rng('x', 'Transaction của snapshot', 99, 114, s.x)),
  code: `-- Cột ẩn cho biết phiên bản của dòng
SELECT xmin, xmax, ctid, * FROM bai_hat WHERE id = 101;
VACUUM (VERBOSE) bai_hat;      -- đánh dấu chỗ trống để dùng lại
VACUUM FULL bai_hat;           -- ghi lại bảng, khoá toàn bộ
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables;`,
  steps: ['Theo dõi n_dead_tup (để biết bảng nào nhiều phiên bản chết).', 'Tìm transaction mở lâu trong pg_stat_activity (để gỡ thứ đang ngăn VACUUM).', 'Chỉnh autovacuum riêng cho bảng ghi nhiều (để dọn thường xuyên hơn).', 'Tránh VACUUM FULL trên hệ thống đang chạy (để không khoá bảng).'],
  facts: ['Số transaction dài 32 bit và quay vòng; VACUUM đóng băng dòng cũ để tránh wraparound.', 'HOT update: nếu cột sửa không có index và trang còn chỗ, PostgreSQL không phải cập nhật index.', 'MySQL InnoDB và Oracle ghi đè dòng và giữ bản cũ ở undo log, nên không cần VACUUM kiểu này.'],
  trap: ['Tắt autovacuum để “đỡ tốn tài nguyên”', 'Dòng chết tích tụ, bảng và index phình to, truy vấn chậm dần. Nếu autovacuum chạy nhiều, hãy chỉnh cho nó chạy nhỏ và thường hơn, đừng tắt.'],
  quiz: [['UPDATE một dòng trong PostgreSQL thực chất làm gì?', [['Ghi đè giá trị cũ tại chỗ', 'Đó là cách của InnoDB, kèm undo log.'], ['Tạo phiên bản mới và đánh dấu phiên bản cũ', 'Đúng. xmax của bản cũ được đặt bằng số transaction.'], ['Xoá index rồi tạo lại', 'Index chỉ thêm mục mới khi cần.']], 1],
    ['Vì sao transaction mở nhiều giờ làm bảng phình to?', [['Nó khoá mọi lệnh INSERT', 'MVCC không chặn INSERT.'], ['Nó nhân đôi mọi dòng', 'Chỉ UPDATE và DELETE tạo dòng chết.'], ['VACUUM phải giữ các phiên bản mà nó còn có thể thấy', 'Đúng.']], 2]]
});
}
