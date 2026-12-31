// Chặng 5: Vận hành và mở rộng
{
lesson({ s: 4, id: 'view-trigger', title: 'View, procedure, trigger',
  def: 'View là truy vấn được đặt tên, tính lại mỗi lần đọc. Materialized view lưu kết quả xuống đĩa và chỉ mới khi REFRESH. Function và procedure chứa logic chạy trong database; trigger tự chạy khi dòng thay đổi.',
  viz: viz({ n: 4, mv: 4, log: [] }, s => cols(box('org', 'bai_hat (bảng gốc)', `<p style="font-size:28px;font-weight:700">${s.n} dòng</p>`), box('blue', 'View', `<p style="font-size:28px;font-weight:700">COUNT = ${s.n}</p>`), box(s.mv === s.n ? 'mint' : '', 'Materialized view', `<p style="font-size:28px;font-weight:700">COUNT = ${s.mv}</p><p>${s.mv === s.n ? 'Đang khớp' : `Cũ, lệch ${s.n - s.mv} dòng`}</p>`))
    + acts([['ins', 'Thêm bài hát'], ['ref', 'REFRESH'], ['rst', 'Đặt lại']])
    + box('', 'nhat_ky (do trigger ghi)', s.log.length ? tb(['stt', 'hanh_dong'], s.log.map((x, i) => [i + 1, x])) : '<p>Chưa có dòng nào. Thêm một bài hát để thấy trigger ghi vào đây.</p>')
    + say('', 'Sau khi thêm bài hát, view đúng ngay, materialized view giữ số cũ cho tới khi REFRESH, còn trigger đã ghi nhật ký mà ứng dụng không phải làm gì.'),
  { ins: s => { s.n++; s.log.push(`INSERT bài ${100 + s.n}`); s.log = s.log.slice(-5); }, ref: s => { s.mv = s.n; }, rst: s => { s.n = s.mv = 4; s.log = []; } }),
  code: `CREATE VIEW bai_pop AS SELECT id, ten FROM bai_hat WHERE the_loai = 'Pop';
CREATE MATERIALIZED VIEW top_ca_si AS
  SELECT ca_si_id, SUM(luot_nghe) AS tong FROM bai_hat GROUP BY ca_si_id;
CREATE UNIQUE INDEX ON top_ca_si (ca_si_id);
REFRESH MATERIALIZED VIEW CONCURRENTLY top_ca_si;

CREATE FUNCTION ghi_nhat_ky() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO nhat_ky (noi_dung) VALUES (TG_OP || ' ' || NEW.id);
  RETURN NEW;
END $$;
CREATE TRIGGER sau_khi_them AFTER INSERT ON bai_hat
FOR EACH ROW EXECUTE FUNCTION ghi_nhat_ky();`,
  steps: ['Tạo view cho truy vấn hay lặp lại (để định nghĩa nằm ở một chỗ).', 'Dùng materialized view cho phép gộp nặng chấp nhận dữ liệu hơi cũ (để đọc nhanh).', 'Lên lịch REFRESH CONCURRENTLY (để người đọc không bị chặn khi làm mới).', 'Chỉ dùng trigger cho việc phải luôn xảy ra, như nhật ký kiểm toán (để không ẩn logic nghiệp vụ ở nơi khó thấy).'],
  facts: ['Function gọi được trong SELECT và nằm trong transaction của người gọi. Procedure gọi bằng CALL và có thể COMMIT bên trong.', 'Trigger BEFORE sửa được NEW trước khi ghi; trigger AFTER thấy dòng đã ghi.', 'View đơn giản trên một bảng có thể INSERT, UPDATE được. Thêm `WITH CHECK OPTION` để chặn dòng nằm ngoài điều kiện của view.'],
  trap: ['Nghĩ rằng view làm truy vấn nhanh hơn', 'View thường chỉ thay tên bằng câu SELECT bên trong, tốc độ không đổi. Muốn lưu kết quả sẵn phải dùng materialized view.'],
  quiz: [['Đọc materialized view ngay sau khi bảng gốc đổi, bạn thấy gì?', [['Dữ liệu cũ', 'Đúng, cho tới khi REFRESH.'], ['Dữ liệu mới', 'Đó là view thường.'], ['Lỗi', 'Đọc bình thường, chỉ là số cũ.']], 0],
    ['Muốn tự chuẩn hoá email về chữ thường trước khi lưu, dùng gì?', [['Trigger AFTER INSERT', 'Dòng đã ghi xong, phải UPDATE thêm một lần.'], ['Trigger BEFORE INSERT OR UPDATE', 'Đúng. Sửa NEW trước khi ghi.'], ['Materialized view', 'Không thay đổi dữ liệu gốc.']], 1]]
});

lesson({ s: 4, id: 'bao-mat', title: 'Quyền và SQL injection',
  def: 'SQL injection xảy ra khi dữ liệu người dùng được nối vào chuỗi SQL và bị hiểu thành cú pháp. Truy vấn tham số hoá gửi câu lệnh và dữ liệu tách rời, nên dữ liệu không bao giờ trở thành lệnh.',
  viz: viz({ t: "x' OR '1'='1", m: 'cat' }, s => { const cat = s.m === 'cat', q = `SELECT * FROM bai_hat WHERE ten = '${s.t}';`;
    const quote = s.t.includes("'"), all = /'\s*or\s*'1'\s*=\s*'1$/i.test(s.t), names = ['Mưa đầu hạ', 'Phố cũ', 'Gió biển'], one = names.filter(n => n === s.t);
    const n = !cat ? one.length : all ? 3 : one.length;
    return chips('m', [['cat', 'Nối chuỗi'], ['par', 'Tham số hoá']], s.m)
      + sql(cat ? `-- code: "... WHERE ten = '" + input + "'"\n${q}` : `-- câu lệnh gửi đi\nSELECT * FROM bai_hat WHERE ten = $1;\n-- tham số gửi riêng\n$1 = ${s.t}`, cat ? [] : [1], cat && quote ? [1] : [])
      + `<div class="box ${cat && quote ? 'org' : 'mint'}"><strong>${cat && all ? 'Trả về cả bảng' : cat && quote ? 'Dấu nháy đã phá cấu trúc câu lệnh' : `Trả về ${n} dòng`}</strong><p>${cat && all ? "Điều kiện thành ten = 'x' OR '1'='1', luôn đúng với mọi dòng." : cat && quote ? 'Phần sau dấu nháy được đọc như SQL. Câu lệnh lỗi hoặc chạy khác ý bạn.' : cat ? 'Lần này an toàn vì giá trị không có dấu nháy, nhưng code vẫn có lỗ hổng.' : 'Cả chuỗi được so sánh như một tên bài hát bình thường.'}</p></div>`; },
  {}, s => `<label for="inj" style="font-weight:500">Người dùng nhập vào ô tìm bài hát</label><input class="txt" id="inj" data-i="t" value="${esc(s.t)}" autocomplete="off" spellcheck="false">`),
  code: `-- Ứng dụng dùng driver với tham số
-- db.query('SELECT * FROM bai_hat WHERE ten = $1', [input])

-- Quyền tối thiểu
CREATE ROLE app_doc LOGIN;
GRANT USAGE ON SCHEMA public TO app_doc;
GRANT SELECT ON bai_hat, ca_si TO app_doc;
REVOKE ALL ON nguoi_nghe FROM app_doc;

-- Bảo mật theo dòng: mỗi người chỉ thấy lượt thích của mình
ALTER TABLE luot_thich ENABLE ROW LEVEL SECURITY;
CREATE POLICY cua_toi ON luot_thich
USING (nguoi_nghe_id = current_setting('app.user_id')::int);`,
  steps: ['Truyền mọi giá trị qua tham số (để dữ liệu không thành cú pháp).', 'Đối chiếu tên cột, tên bảng động với danh sách cho phép (để xử lý phần không tham số hoá được).', 'Cấp cho ứng dụng đúng quyền nó cần (để thiệt hại nhỏ khi có lỗ hổng).', 'Tách tài khoản chạy migration và tài khoản chạy ứng dụng (để ứng dụng không DROP được bảng).', 'Băm mật khẩu bằng bcrypt hoặc argon2 (để lộ database không lộ mật khẩu).'],
  facts: ['ORM an toàn khi dùng API thường, nhưng các hàm chạy SQL thô vẫn dính lỗi nếu nối chuỗi.', 'Tên cột trong ORDER BY không truyền được bằng tham số; phải dùng danh sách cho phép.', 'Chủ sở hữu bảng mặc định bỏ qua row level security; dùng `FORCE ROW LEVEL SECURITY` nếu cần.'],
  trap: ['Tự thay dấu nháy để “làm sạch”', 'Cách này bỏ sót trường hợp số không có nháy và các quy tắc mã hoá ký tự. Dùng tham số của driver (để không phụ thuộc vào việc lọc đúng).'],
  quiz: [['Cách phòng SQL injection đúng nhất?', [['Chặn từ khoá DROP', 'Kẻ tấn công còn nhiều cách khác.'], ['Truy vấn tham số hoá', 'Đúng.'], ['Ẩn thông báo lỗi', 'Chỉ giảm thông tin lộ ra, lỗ hổng vẫn còn.']], 1],
    ['Người dùng chọn cột sắp xếp. Xử lý thế nào?', [['ORDER BY $1', 'Tham số được hiểu là một hằng số, không phải tên cột.'], ['Nối thẳng chuỗi người dùng gửi', 'Đây chính là injection.'], ['So với danh sách cột cho phép rồi mới ghép', 'Đúng.']], 2]]
});

lesson({ s: 4, id: 'backup', title: 'Backup và phục hồi',
  def: 'RPO là lượng dữ liệu tối đa chấp nhận mất, RTO là thời gian tối đa để hoạt động lại. Bản sao lưu nền kèm WAL liên tục cho phép phục hồi về một thời điểm bất kỳ (PITR).',
  viz: viz({ h: 15, m: 'dump' }, s => { const pitr = s.m === 'pitr', lost = pitr ? 0 : s.h;
    return chips('m', [['dump', 'Chỉ dump lúc 0 giờ'], ['pitr', 'Bản nền và WAL liên tục']], s.m)
      + `<div class="cells">${Array.from({ length: 24 }, (_, i) => `<span class="${i < s.h ? (pitr ? 'keep' : 'bad') : ''}" style="${i === s.h ? 'outline:2px solid var(--ink)' : ''}">${i}h</span>`).join('')}</div>`
      + say(`Lúc ${s.h} giờ ai đó chạy DELETE quên WHERE`, pitr ? `Khôi phục bản nền lúc 0 giờ, rồi phát lại WAL tới ngay trước ${s.h} giờ. Giữ được gần như toàn bộ thay đổi trong ngày.` : lost ? `Chỉ quay lại được 0 giờ. Mất ${lost} giờ dữ liệu.` : 'Vừa dump xong nên hầu như không mất gì.')
      + `<div class="bars">${bar('Giờ dữ liệu mất', lost, 24, pitr ? 'dưới 1 phút' : lost + ' giờ', lost > 0)}</div><p class="mute">Con số của WAL giả định log được đẩy đi liên tục.</p>`; },
  {}, s => rng('h', 'Giờ xảy ra sự cố', 0, 23, s.h)),
  code: `# Backup logic: gọn, chuyển được giữa các phiên bản
pg_dump -Fc -f nhac.dump nhac
pg_restore -d nhac_moi nhac.dump
# Backup vật lý: nền cho PITR và replica
pg_basebackup -D /backup/nen -X stream
# Phục hồi tới một thời điểm (postgresql.conf)
restore_command = 'cp /backup/wal/%f %p'
recovery_target_time = '2026-12-30 14:59:00+07'`,
  steps: ['Thống nhất RPO và RTO (để chọn cách backup đủ dùng).', 'Đặt lịch backup tự động (để không phụ thuộc trí nhớ).', 'Giữ 3 bản, 2 loại lưu trữ, 1 bản ở nơi khác (để một sự cố không phá hết).', 'Phục hồi thử định kỳ vào môi trường riêng (để biết chắc bản backup dùng được và đo RTO thật).', 'Cảnh báo khi backup thất bại (để phát hiện trước lúc cần).'],
  facts: ['pg_dump chụp một snapshot nhất quán mà không chặn đọc ghi.', 'pg_dump không gồm role và tablespace; dùng thêm `pg_dumpall --globals-only`.', 'Các công cụ như pgBackRest, WAL-G lo việc nén, mã hoá và lưu lên cloud.'],
  trap: ['Coi replica là backup', 'DELETE nhầm trên máy chính được nhân bản sang replica trong tích tắc. Replica giúp sẵn sàng cao, còn backup giúp quay về quá khứ. Cần cả hai.'],
  quiz: [['RPO 5 phút nghĩa là gì?', [['Phải phục hồi xong trong 5 phút', 'Đó là RTO.'], ['Backup mỗi ngày trong 5 phút', 'RPO nói về lượng dữ liệu mất.'], ['Chấp nhận mất tối đa 5 phút dữ liệu', 'Đúng.']], 2],
    ['Bước nào hay bị bỏ qua nhất nhưng quyết định backup có dùng được không?', [['Phục hồi thử', 'Đúng. Backup chưa phục hồi thử thì chưa biết chắc dùng được.'], ['Đặt tên file đẹp', 'Không ảnh hưởng.'], ['Backup vào giờ hành chính', 'Thời điểm ít quan trọng hơn việc kiểm chứng.']], 0]]
});

const USERS = Array.from({ length: 24 }, (_, i) => [i + 1, i < 17 ? 'VN' : i < 21 ? 'KR' : 'JP', [2026, 2025, 2024][i % 3]]);
lesson({ s: 4, id: 'sharding', title: 'Replication, sharding',
  def: 'Replication giữ nhiều bản sao của cùng dữ liệu để tăng khả năng đọc và sẵn sàng. Partitioning chia một bảng thành nhiều phần trong cùng một máy. Sharding chia dữ liệu ra nhiều máy, mỗi máy giữ một phần.',
  viz: viz({ m: 'shard', k: 'id', n: '3', sync: 'async', lag: true }, s => {
    let h = chips('m', [['rep', 'Replication'], ['part', 'Partitioning'], ['shard', 'Sharding']], s.m);
    if (s.m === 'rep') { const sy = s.sync === 'sync'; h += chips('sync', [['async', 'Bất đồng bộ'], ['sync', 'Đồng bộ']], s.sync)
      + `<div class="nodes">${box('mint', 'Máy chính (ghi)', '<p>luot_nghe = 420</p>')}${box(sy ? 'mint' : 'org', 'Replica 1 (đọc)', `<p>luot_nghe = ${sy ? 420 : 350}</p>`)}${box('org', 'Replica 2 (đọc)', '<p>luot_nghe = 350</p>')}</div>`
      + say(sy ? 'COMMIT chờ replica 1 xác nhận' : 'COMMIT trả về ngay', sy ? 'Mất máy chính vẫn còn dữ liệu ở replica 1, đổi lại mỗi lần ghi chậm thêm một lượt mạng. Nếu replica đồng bộ duy nhất chết, việc ghi bị treo.' : 'Nhanh, nhưng replica trễ một chút. Người vừa ghi có thể đọc phải số cũ, và mất máy chính ngay lúc này sẽ mất thay đổi chưa kịp gửi.'); }
    else if (s.m === 'part') h += sql("SELECT COUNT(*) FROM luot_phat\nWHERE phat_luc >= '2026-01-01';", [1]) + `<div class="nodes">${[['luot_phat_2024', 0], ['luot_phat_2025', 0], ['luot_phat_2026', 1]].map(([n, on]) => box(on ? 'mint' : '', n, `<p>${on ? 'Được quét' : 'Bỏ qua'}</p>`)).join('')}</div>` + say('Partition pruning', 'Planner thấy điều kiện phat_luc và bỏ qua hai partition không thể chứa dữ liệu. Xoá dữ liệu cũ chỉ cần DROP một partition, gần như tức thì.');
    else { const n = +s.n, S = Array.from({ length: n }, () => []); const ct = { VN: 0, KR: 1 % n, JP: 2 % n };
      USERS.forEach(u => S[s.k === 'id' ? (u[0] * 7 + 3) % n : ct[u[1]]].push(u)); const mx = Math.max(...S.map(x => x.length)), mn = Math.min(...S.map(x => x.length));
      const moved = USERS.filter(u => (u[0] * 7 + 3) % n !== (u[0] * 7 + 3) % (n + 1)).length;
      h += chips('k', [['id', 'Chia theo hash(id)'], ['ct', 'Chia theo quốc gia']], s.k) + chips('n', ['2', '3', '4'], s.n, { label: 'Số máy', fill: false })
        + `<div class="bars">${S.map((x, i) => bar('Máy ' + (i + 1), x.length, 24, x.length + ' người', x.length === mx && mx > mn * 2)).join('')}</div>`
        + say(s.k === 'id' ? 'Tải chia khá đều' : 'Một máy gánh phần lớn', s.k === 'id' ? `Nhược điểm: thêm một máy với phép chia lấy dư, ${moved}/24 người phải chuyển chỗ. Consistent hashing giảm số này.` : 'Phần lớn người nghe ở VN nên máy 1 thành điểm nóng. Khoá chia cần nhiều giá trị và phân bố đều.'); }
    return h; }),
  code: `CREATE TABLE luot_phat (
  id bigint, phat_luc timestamptz NOT NULL, bai_hat_id int
) PARTITION BY RANGE (phat_luc);
CREATE TABLE luot_phat_2026 PARTITION OF luot_phat
  FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');
DROP TABLE luot_phat_2024;           -- xoá dữ liệu cũ
-- Độ trễ của replica
SELECT now() - pg_last_xact_replay_timestamp() AS do_tre;`,
  steps: ['Tối ưu truy vấn và nâng cấu hình máy trước (để tránh độ phức tạp chưa cần).', 'Thêm replica cho tải đọc (để giảm việc cho máy chính).', 'Partition bảng rất lớn theo thời gian (để quét ít hơn và dọn dữ liệu cũ nhanh).', 'Chỉ shard khi một máy không chịu nổi tải ghi (để không trả giá JOIN và transaction liên máy quá sớm).', 'Chọn shard key có trong hầu hết truy vấn (để mỗi truy vấn chỉ chạm một máy).'],
  facts: ['Khoá chính của bảng partition phải chứa cột chia partition.', 'Đọc thấy bản ghi của chính mình (read-your-writes): sau khi ghi, đọc từ máy chính trong vài giây.', 'Citus thêm sharding cho PostgreSQL; Vitess làm việc này cho MySQL.', 'Failover tự động cần cơ chế bầu chọn để tránh hai máy cùng nhận ghi (split brain).'],
  trap: ['Chọn shard key tăng dần theo thời gian', 'Chia theo khoảng của ngày tạo khiến mọi lượt ghi mới dồn vào máy cuối. Dùng hash hoặc khoá ghép có thành phần phân bố đều.'],
  quiz: [['Replica giúp gì?', [['Tăng khả năng ghi', 'Mọi lượt ghi vẫn phải qua máy chính.'], ['Tăng khả năng đọc và sẵn sàng', 'Đúng.'], ['Thay thế backup', 'Lệnh xoá nhầm cũng được nhân bản.']], 1],
    ['Partitioning khác sharding ở điểm nào?', [['Partition nằm trong một máy, shard nằm trên nhiều máy', 'Đúng.'], ['Partition chỉ dùng cho NoSQL', 'PostgreSQL có partition sẵn.'], ['Hai khái niệm giống hệt nhau', 'Sharding là chia ngang qua nhiều máy.']], 0]]
});

const DBS = [['Quan hệ', 'PostgreSQL, MySQL', 'Dữ liệu có cấu trúc, cần transaction và JOIN'], ['Key-value', 'Redis, DynamoDB', 'Cache, phiên đăng nhập, tra theo khoá'], ['Document', 'MongoDB', 'Tài liệu lồng nhau, đọc cả cụm một lần'], ['Wide-column', 'Cassandra, ScyllaDB', 'Ghi cực nhiều, truy vấn biết trước'], ['Graph', 'Neo4j', 'Quan hệ nhiều bước, gợi ý bạn bè'], ['Vector', 'pgvector, Milvus', 'Tìm theo độ giống nhau của embedding']];
lesson({ s: 4, id: 'nosql', title: 'NoSQL và CAP',
  def: 'NoSQL là nhóm database không theo mô hình quan hệ, thường đổi một phần ràng buộc lấy khả năng mở rộng ngang. Định lý CAP: khi mạng giữa các node bị đứt (P), hệ phân tán phải chọn giữa nhất quán (C) và sẵn sàng (A).',
  viz: viz({ m: 'CP', cut: true }, s => { const c = s.cut, cp = s.m === 'CP';
    return chips('m', [['CP', 'Ưu tiên nhất quán (CP)'], ['AP', 'Ưu tiên sẵn sàng (AP)']], s.m) + acts([['cut', c ? 'Nối lại mạng' : 'Ngắt mạng giữa hai node']])
      + `<div class="nodes">${box('blue', 'Node A', `<p>Người dùng ghi luot_nghe = 420</p><p><b>${c && cp ? 'Từ chối ghi' : 'Đã ghi 420'}</b></p>`)}${box(c ? 'org' : 'mint', 'Mạng', `<p style="font-weight:600">${c ? 'Đứt' : 'Thông suốt'}</p>`)}${box('blue', 'Node B', `<p>Người khác đọc luot_nghe</p><p><b>${c ? 'Trả về 350' : 'Trả về 420'}</b></p>`)}</div>`
      + say(!c ? 'Mạng bình thường: có cả C và A' : cp ? 'Không ai đọc sai, nhưng A không ghi được' : 'Ai cũng được phục vụ, nhưng B trả số cũ', !c ? 'CAP chỉ buộc chọn khi có phân mảnh mạng. Lúc bình thường, đánh đổi là giữa độ trễ và nhất quán (PACELC).' : cp ? 'Không liên lạc được với đa số node nên A dừng nhận ghi (để hai node không lệch nhau). Ví dụ: etcd, ZooKeeper.' : 'Khi mạng nối lại, hệ thống phải hoà giải hai giá trị, gọi là nhất quán cuối cùng. Ví dụ: Cassandra ở cấu hình thường gặp.')
      + tb(['Loại', 'Ví dụ', 'Hợp với'], DBS); },
  { cut: s => { s.cut = !s.cut; } }),
  code: `-- PostgreSQL cũng lưu và tìm tài liệu JSON
CREATE TABLE su_kien (id bigint PRIMARY KEY, data jsonb NOT NULL);
CREATE INDEX ON su_kien USING gin (data);
SELECT data->>'ten' FROM su_kien
WHERE data @> '{"loai": "phat_nhac"}';`,
  steps: ['Liệt kê các truy vấn chính và tỉ lệ đọc ghi (để biết hệ thống thật sự cần gì).', 'Bắt đầu với database quan hệ nếu chưa rõ (để có transaction, JOIN và ràng buộc).', 'Thêm hệ chuyên dụng cho đúng phần cần, như Redis làm cache (để không thay toàn bộ).', 'Xác định phần nào chấp nhận dữ liệu cũ (để chọn mức nhất quán cho từng thao tác).'],
  facts: ['BASE (Basically Available, Soft state, Eventual consistency) là cách gọi đối lập với ACID.', 'Quorum: với N bản sao, chọn R + W > N để tập đọc và tập ghi luôn giao nhau.', 'NewSQL như CockroachDB, Spanner, TiDB giữ SQL và transaction trên nhiều máy.'],
  trap: ['Chọn NoSQL vì “không cần schema”', 'Schema vẫn tồn tại, chỉ chuyển vào code ứng dụng và khó kiểm soát hơn. Chọn theo kiểu truy vấn và quy mô, không phải để tránh thiết kế.'],
  quiz: [['Khi mạng giữa các node đứt, CAP nói gì?', [['Phải bỏ khả năng chịu phân mảnh', 'Đứt mạng là sự kiện ngoài ý muốn, không chọn bỏ được.'], ['Có thể giữ cả ba', 'Đúng lúc đứt mạng thì không thể.'], ['Phải chọn giữa nhất quán và sẵn sàng', 'Đúng.']], 2],
    ['N = 3, W = 2. R tối thiểu để luôn đọc được bản mới nhất?', [['2', 'Đúng. 2 + 2 > 3.'], ['1', '1 + 2 = 3, chưa lớn hơn 3.'], ['3', 'Đủ nhưng không phải tối thiểu.']], 0]]
});
}
