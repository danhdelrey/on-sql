// Chặng 3: Thiết kế
{
const ER = {
  '1-1': ['Một ca sĩ có đúng một hồ sơ, một hồ sơ thuộc đúng một ca sĩ.', [['ca_si', 'blue', ['id', 'ten'], [[1, 'An'], [2, 'Bình']]], ['ho_so', 'org', ['ca_si_id', 'tieu_su'], [[1, 'Sinh ở Huế'], [2, 'Học thanh nhạc']]]], 'Khoá ngoại nằm ở bảng phụ và đồng thời là khoá chính (hoặc UNIQUE), nên không thể có hồ sơ thứ hai cho cùng ca sĩ.', `CREATE TABLE ho_so (\n  ca_si_id integer PRIMARY KEY REFERENCES ca_si (id),\n  tieu_su  text\n);`, [1]],
  '1-n': ['Một ca sĩ có nhiều bài hát, mỗi bài hát thuộc một ca sĩ.', [['ca_si', 'blue', ['id', 'ten'], [[1, 'An'], [2, 'Bình']]], ['bai_hat', 'org', ['id', 'ten', 'ca_si_id'], [[101, 'Mưa đầu hạ', 1], [102, 'Phố cũ', 1], [103, 'Gió biển', 2]]]], 'Khoá ngoại nằm ở phía nhiều. Giá trị 1 lặp lại vì ca sĩ An có hai bài.', `CREATE TABLE bai_hat (\n  id       integer PRIMARY KEY,\n  ten      text NOT NULL,\n  ca_si_id integer REFERENCES ca_si (id)\n);`, [3]],
  'n-n': ['Một người nghe thích nhiều bài, một bài được nhiều người thích.', [['nguoi_nghe', 'blue', ['id', 'ten'], [[1, 'Khoa'], [2, 'Lan']]], ['luot_thich', 'mint', ['nguoi_nghe_id', 'bai_hat_id'], [[1, 101], [1, 103], [2, 101]]], ['bai_hat', 'org', ['id', 'ten'], [[101, 'Mưa đầu hạ'], [103, 'Gió biển']]]], 'Cần bảng nối chứa hai khoá ngoại. Khoá chính ghép hai cột nên một người không thể thích một bài hai lần.', `CREATE TABLE luot_thich (\n  nguoi_nghe_id integer REFERENCES nguoi_nghe (id),\n  bai_hat_id    integer REFERENCES bai_hat (id),\n  PRIMARY KEY (nguoi_nghe_id, bai_hat_id)\n);`, [1, 2, 3]]
};
lesson({ s: 2, id: 'erd', title: 'ERD và quan hệ',
  def: 'ERD (sơ đồ thực thể – quan hệ) mô tả thực thể, thuộc tính và bản số của quan hệ giữa chúng. Bản số (1–1, 1–n, n–n) quyết định khoá ngoại nằm ở đâu và có cần bảng nối không.',
  viz: viz({ m: '1-n' }, s => { const [d, T, why, q, on] = ER[s.m];
    return chips('m', [['1-1', 'Một – một'], ['1-n', 'Một – nhiều'], ['n-n', 'Nhiều – nhiều']], s.m) + `<p>${d}</p>`
      + cols(...T.map(([n, c, h, r]) => box(c, n, tb(h, r, { cell: (v, k) => /_id$/.test(h[k]) ? 'hot' : '' })))) + sql(q, on) + say('', why); }),
  code: `-- Quan hệ bắt buộc: bài hát phải có ca sĩ
ca_si_id integer NOT NULL REFERENCES ca_si (id)
-- Quan hệ tuỳ chọn: bỏ NOT NULL
-- Quan hệ tự tham chiếu: playlist lồng nhau
cha_id integer REFERENCES playlist (id)
-- Bảng nối có thuộc tính riêng
ngay_thich date NOT NULL DEFAULT current_date`,
  steps: ['Gạch chân danh từ trong yêu cầu (để tìm thực thể).', 'Với mỗi cặp, hỏi “một A có mấy B” và “một B có mấy A” (để ra bản số).', 'Hỏi thêm “có thể không có không” (để biết cột khoá ngoại có NOT NULL hay không).', 'Tách quan hệ n–n thành bảng nối (để mỗi ô chỉ chứa một giá trị).'],
  facts: ['Ký hiệu chân quạ: vạch là một, vòng tròn là không, chân quạ là nhiều.', 'Thực thể yếu lấy một phần khoá chính từ thực thể cha, ví dụ dòng trong một album: (album_id, so_thu_tu).', 'Kế thừa có ba cách: một bảng chung, mỗi lớp con một bảng, hoặc mỗi lớp cụ thể một bảng.'],
  trap: ['Lưu danh sách id trong một cột', "Cột `bai_hat_ids = '101,103'` không có khoá ngoại, không JOIN gọn được và khó đánh index. Tạo bảng nối (để mỗi liên kết là một dòng kiểm tra được)."],
  quiz: [['Quan hệ một ca sĩ – nhiều bài hát, khoá ngoại đặt ở đâu?', [['Bảng ca_si', 'Mỗi ca sĩ có nhiều bài, một cột không chứa đủ.'], ['Bảng bai_hat', 'Đúng. Khoá ngoại nằm ở phía nhiều.'], ['Bảng nối riêng', 'Chỉ cần bảng nối khi quan hệ là nhiều – nhiều.']], 1],
    ['Một bài có nhiều nhãn, một nhãn gắn nhiều bài. Cần mấy bảng?', [['1', 'Sẽ phải nhồi danh sách vào một ô.'], ['2', 'Hai bảng chỉ biểu diễn được quan hệ một – nhiều.'], ['3', 'Đúng. Bài hát, nhãn và bảng nối.']], 2]]
});

const FKB = [[101, 'Mưa đầu hạ', 1], [102, 'Phố cũ', 1], [103, 'Gió biển', 2]];
lesson({ s: 2, id: 'khoa', title: 'Khoá chính, khoá ngoại',
  def: 'Khoá ứng viên là tập cột tối thiểu xác định duy nhất một dòng; khoá chính là khoá ứng viên được chọn. Khoá ngoại tham chiếu khoá của bảng khác, và ON DELETE quy định điều xảy ra với bảng con khi dòng cha bị xoá.',
  viz: viz({ m: 'CASCADE', del: false }, s => { const rs = s.m === 'RESTRICT', d = s.del;
    const cs = [[1, 'An'], [2, 'Bình']], bh = FKB.map(r => d && s.m === 'SET NULL' && r[2] === 1 ? [r[0], r[1], null] : r);
    return chips('m', [['RESTRICT', 'RESTRICT'], ['CASCADE', 'CASCADE'], ['SET NULL', 'SET NULL']], s.m) + sql(`ca_si_id integer REFERENCES ca_si (id) ON DELETE ${s.m}\n${d ? 'DELETE FROM ca_si WHERE id = 1;' : '-- chưa xoá'}`, d && !rs ? [1] : [], d && rs ? [1] : [])
      + cols(box('blue', 'ca_si', tb(['id', 'ten'], cs, { cls: r => d && r[0] === 1 ? (rs ? 'bad' : 'drop') : '' })), box('org', 'bai_hat', tb(['id', 'ten', 'ca_si_id'], bh, { cls: r => d && r[2] !== 2 ? (s.m === 'CASCADE' ? 'drop' : s.m === 'SET NULL' ? 'white' : '') : '' }), true))
      + acts([['del', d ? 'Hoàn tác' : 'Xoá ca sĩ An']])
      + say(d ? { RESTRICT: 'Bị từ chối', CASCADE: 'Xoá cả hai bài hát của An', 'SET NULL': 'Bài hát còn lại nhưng mất ca sĩ' }[s.m] : 'Bấm nút để xoá ca sĩ An', d ? { RESTRICT: 'An còn bài hát nên lệnh DELETE thất bại, không dòng nào thay đổi.', CASCADE: 'Dùng khi dòng con vô nghĩa nếu thiếu cha, ví dụ lượt thích của một bài đã xoá.', 'SET NULL': 'Cột ca_si_id phải cho phép NULL. Dùng khi dòng con vẫn có giá trị riêng.' }[s.m] : ''); },
  { m: (s, v) => { s.m = v; s.del = false; }, del: s => { s.del = !s.del; } }),
  code: `CREATE TABLE bai_hat (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, -- khoá thay thế
  isrc     text UNIQUE,                                     -- khoá tự nhiên
  ca_si_id bigint REFERENCES ca_si (id) ON DELETE SET NULL
);
CREATE INDEX ON bai_hat (ca_si_id);   -- PostgreSQL không tự tạo`,
  steps: ['Liệt kê các khoá ứng viên (để biết điều gì thật sự duy nhất).', 'Chọn khoá thay thế làm khoá chính (để giá trị nghiệp vụ đổi mà tham chiếu không vỡ).', 'Giữ UNIQUE cho khoá tự nhiên (để vẫn chặn được dữ liệu trùng).', 'Chọn ON DELETE theo ý nghĩa dữ liệu (để xoá dòng cha không gây hậu quả bất ngờ).', 'Tạo index cho cột khoá ngoại (để JOIN và kiểm tra khi xoá cha không quét cả bảng con).'],
  facts: ['Mặc định là `NO ACTION`: gần giống RESTRICT nhưng kiểm tra được hoãn tới cuối transaction nếu khai báo DEFERRABLE.', 'UUID v4 ngẫu nhiên làm index phân mảnh; UUID v7 có phần thời gian ở đầu nên chèn gần như tuần tự.', 'Khoá ghép (a, b) tạo index hỗ trợ tìm theo a hoặc theo cả a và b, ít hữu ích khi chỉ tìm theo b.'],
  trap: ['Dùng CASCADE ở mọi nơi', 'Xoá một dòng cha có thể kéo theo hàng triệu dòng qua nhiều bảng mà không cảnh báo. Mặc định nên giữ NO ACTION, chỉ bật CASCADE cho dữ liệu phụ thuộc hoàn toàn.'],
  quiz: [['Khoá thay thế (surrogate key) là gì?', [['Khoá do hệ thống sinh, không mang nghĩa nghiệp vụ', 'Đúng. Ví dụ id tự tăng hoặc UUID.'], ['Khoá ngoại trỏ về chính bảng đó', 'Đó là khoá ngoại tự tham chiếu.'], ['Khoá gồm nhiều cột', 'Đó là khoá ghép.']], 0],
    ['Xoá bài hát thì lượt thích của bài đó không còn ý nghĩa. Chọn gì?', [['ON DELETE SET NULL', 'bai_hat_id nằm trong khoá chính của bảng nối nên không thể NULL.'], ['ON DELETE RESTRICT', 'Sẽ không xoá được bài nào đã có lượt thích.'], ['ON DELETE CASCADE', 'Đúng. Lượt thích phụ thuộc hoàn toàn vào bài hát.']], 2]]
});

lesson({ s: 2, id: 'chuan-hoa', title: 'Chuẩn hoá: tổng quan',
  def: 'Chuẩn hoá tách bảng dựa trên phụ thuộc hàm (X → Y: biết X thì xác định được Y) để mỗi sự kiện chỉ lưu ở một chỗ. Mục đích là loại bỏ dị thường khi thêm, sửa, xoá.',
  viz: flow([
    { t: 'Bảng ban đầu', p: 'Một ô chứa nhiều giá trị. Không thể tìm “ai có bài Phố cũ” bằng phép so sánh bằng, cũng không đặt được khoá ngoại.', h: tb(['album_id', 'album', 'ca_si', 'quoc_gia', 'bai_hat'], [[1, 'Mùa hạ', 'An', 'Việt Nam', 'Mưa đầu hạ, Phố cũ'], [2, 'Khơi xa', 'Bình', 'Việt Nam', 'Gió biển']], { cell: (v, k) => k === 4 ? 'bad' : '' }) },
    { t: '1NF: mỗi ô một giá trị', p: 'Tách mỗi bài thành một dòng, khoá là (album_id, stt). Nhưng tên album lặp lại, vì album chỉ phụ thuộc album_id, tức là một phần của khoá.', h: tb(['album_id', 'stt', 'bai_hat', 'album', 'ca_si', 'quoc_gia'], [[1, 1, 'Mưa đầu hạ', 'Mùa hạ', 'An', 'Việt Nam'], [1, 2, 'Phố cũ', 'Mùa hạ', 'An', 'Việt Nam'], [2, 1, 'Gió biển', 'Khơi xa', 'Bình', 'Việt Nam']], { cell: (v, k) => k < 2 ? 'keep' : k > 2 ? 'bad' : '' }) },
    { t: '2NF: không phụ thuộc một phần khoá', p: 'Đưa thông tin album về bảng riêng. Vẫn còn quoc_gia phụ thuộc ca_si, mà ca_si không phải khoá: đây là phụ thuộc bắc cầu album_id → ca_si → quoc_gia.', h: cols(box('blue', 'album', tb(['album_id', 'album', 'ca_si', 'quoc_gia'], [[1, 'Mùa hạ', 'An', 'Việt Nam'], [2, 'Khơi xa', 'Bình', 'Việt Nam']], { cell: (v, k) => k === 3 ? 'bad' : '' }), true), box('org', 'bai_trong_album', tb(['album_id', 'stt', 'bai_hat'], [[1, 1, 'Mưa đầu hạ'], [1, 2, 'Phố cũ'], [2, 1, 'Gió biển']]))) },
    { t: '3NF: không phụ thuộc bắc cầu', p: 'Quốc gia chuyển sang bảng ca_si. Đổi quốc gia của An giờ chỉ sửa đúng một dòng.', h: cols(box('mint', 'ca_si', tb(['id', 'ten', 'quoc_gia'], [[1, 'An', 'Việt Nam'], [2, 'Bình', 'Việt Nam']])), box('blue', 'album', tb(['album_id', 'album', 'ca_si_id'], [[1, 'Mùa hạ', 1], [2, 'Khơi xa', 2]])), box('org', 'bai_trong_album', tb(['album_id', 'stt', 'bai_hat'], [[1, 1, 'Mưa đầu hạ'], [1, 2, 'Phố cũ'], [2, 1, 'Gió biển']]))) },
    { t: 'BCNF: mọi vế trái đều là khoá', p: 'Ví dụ khác: mỗi giảng viên chỉ dạy một môn, nhưng khoá là (hoc_vien, mon). Phụ thuộc giang_vien → mon có vế trái không phải khoá. Tách thành (giang_vien, mon) và (hoc_vien, giang_vien).', h: cols(box('', 'Đạt 3NF, chưa đạt BCNF', tb(['hoc_vien', 'mon', 'giang_vien'], [['Khoa', 'Piano', 'Thầy Tú'], ['Lan', 'Piano', 'Thầy Tú'], ['Lan', 'Guitar', 'Cô Vy']], { cell: (v, k) => k ? 'bad' : '' })), box('mint', 'Sau khi tách', tb(['giang_vien', 'mon'], [['Thầy Tú', 'Piano'], ['Cô Vy', 'Guitar']]) + tb(['hoc_vien', 'giang_vien'], [['Khoa', 'Thầy Tú'], ['Lan', 'Thầy Tú'], ['Lan', 'Cô Vy']]))) }
  ]),
  code: `-- Kiểm tra nghi ngờ phụ thuộc ca_si → quoc_gia bị vi phạm:
-- cùng ca sĩ mà có hơn một quốc gia
SELECT ca_si, COUNT(DISTINCT quoc_gia)
FROM album
GROUP BY ca_si
HAVING COUNT(DISTINCT quoc_gia) > 1;`,
  steps: ['Tách ô chứa nhiều giá trị thành nhiều dòng (để đạt 1NF và lọc được từng giá trị).', 'Ghi các phụ thuộc hàm của nghiệp vụ (để biết cột nào xác định cột nào).', 'Chuyển cột chỉ phụ thuộc một phần khoá ra bảng riêng (để đạt 2NF).', 'Chuyển cột phụ thuộc cột không phải khoá ra bảng riêng (để đạt 3NF).', 'Kiểm tra mọi vế trái có phải siêu khoá không (để đạt BCNF).'],
  facts: ['Cách nhớ 3NF: mỗi cột không khoá phụ thuộc vào khoá, toàn bộ khoá, và chỉ khoá.', 'Bảng có khoá chính một cột và đã đạt 1NF thì tự động đạt 2NF nếu đó là khoá ứng viên duy nhất.', '4NF xử lý phụ thuộc đa trị; thực tế phần lớn hệ thống dừng ở 3NF hoặc BCNF.'],
  trap: ['Nhầm bản chụp lịch sử với dữ liệu lặp', 'Giá vé tại thời điểm mua lưu trong bảng vé không phải là dư thừa: giá hiện hành đổi sau này không được làm đổi vé cũ. Chỉ tách khi hai giá trị luôn phải bằng nhau.'],
  quiz: [['Khoá (album_id, stt), cột ten_album chỉ phụ thuộc album_id. Vi phạm dạng nào?', [['1NF', 'Mỗi ô vẫn chỉ có một giá trị.'], ['2NF', 'Đúng. Đây là phụ thuộc vào một phần khoá.'], ['Không vi phạm', 'ten_album sẽ bị lặp theo từng bài trong album.']], 1],
    ['Dị thường cập nhật là gì?', [['Phải sửa cùng một thông tin ở nhiều dòng, sót một dòng là mâu thuẫn', 'Đúng.'], ['UPDATE chạy quá chậm', 'Đó là vấn đề hiệu năng, không phải dị thường.'], ['Hai transaction cùng sửa một dòng', 'Đó là vấn đề tương tranh.']], 0]]
});

lesson({ s: 2, id: 'phi-chuan-hoa', title: 'Phi chuẩn hoá',
  def: 'Phi chuẩn hoá cố ý lưu dữ liệu dư thừa để giảm JOIN hoặc phép gộp khi đọc. Đổi lại, mỗi lần ghi phải cập nhật thêm chỗ và có nguy cơ lệch dữ liệu.',
  viz: viz({ r: 20, n: 50 }, s => { const a = s.r * s.n + 1, b = s.r + 2, m = Math.max(a, b);
    return cols(box('blue', 'Chuẩn hoá', '<p>Đếm lượt thích từ bảng luot_thich mỗi lần đọc.</p>'), box('org', 'Phi chuẩn hoá', '<p>Thêm cột bai_hat.so_thich, tăng 1 mỗi khi có lượt thích.</p>'))
      + say(`Cứ 1 lượt thích mới thì có ${s.r} lượt xem, mỗi bài có ${s.n} lượt thích`)
      + `<div class="bars">${bar('Chuẩn hoá', a, m, a.toLocaleString('vi') + ' dòng', a > b)}${bar('Phi chuẩn hoá', b, m, b.toLocaleString('vi') + ' dòng', b > a)}</div>`
      + say('', a > b ? `Số dòng phải đọc và ghi ít hơn khoảng ${Math.round(a / b).toLocaleString('vi')} lần khi lưu sẵn số đếm.` : 'Ở tỉ lệ này lưu sẵn không có lợi, chỉ thêm việc khi ghi.') + '<p class="mute">Mô hình đơn giản: đếm số dòng chạm tới, chưa tính cache và index.</p>'; },
  {}, s => rng('r', 'Số lượt xem trên mỗi lượt thích', 0, 100, s.r) + rng('n', 'Số lượt thích của mỗi bài', 1, 500, s.n)),
  code: `ALTER TABLE bai_hat ADD COLUMN so_thich integer NOT NULL DEFAULT 0;
-- Ghi hai nơi trong cùng transaction
BEGIN;
INSERT INTO luot_thich (nguoi_nghe_id, bai_hat_id) VALUES (4, 101);
UPDATE bai_hat SET so_thich = so_thich + 1 WHERE id = 101;
COMMIT;
-- Đối soát định kỳ
UPDATE bai_hat b SET so_thich = x.n
FROM (SELECT bai_hat_id, COUNT(*) n FROM luot_thich GROUP BY 1) x
WHERE x.bai_hat_id = b.id AND b.so_thich <> x.n;`,
  steps: ['Đo truy vấn chậm thật bằng EXPLAIN ANALYZE (để chắc JOIN hay phép gộp là nguyên nhân).', 'Thử index hoặc materialized view trước (để chưa phải tự đồng bộ dữ liệu).', 'Lưu cột dư thừa và cập nhật trong cùng transaction (để hai nơi không lệch khi lỗi giữa chừng).', 'Viết câu đối soát (để phát hiện và sửa khi dữ liệu lệch).'],
  facts: ['OLTP (nhiều giao dịch nhỏ) nghiêng về chuẩn hoá. OLAP (phân tích) dùng lược đồ hình sao: một bảng fact và nhiều bảng dimension đã phi chuẩn hoá.', 'Cột sinh `GENERATED ALWAYS AS (...) STORED` lưu giá trị tính từ chính dòng đó mà không bao giờ lệch.', 'Bộ đếm trên dòng rất nóng gây tranh chấp khoá; có thể chia thành nhiều bộ đếm nhỏ rồi cộng lại.'],
  trap: ['Phi chuẩn hoá quá sớm', 'Thêm cột dư thừa khi chưa đo khiến mọi luồng ghi phức tạp hơn mà không ai thấy nhanh hơn. Bắt đầu từ 3NF, chỉ nới khi có số liệu.'],
  quiz: [['Khi nào phi chuẩn hoá có lợi nhất?', [['Đọc rất nhiều, ghi ít', 'Đúng. Chi phí ghi thêm được bù bằng nhiều lần đọc rẻ.'], ['Ghi rất nhiều, đọc ít', 'Mỗi lần ghi phải cập nhật thêm nơi, càng tốn hơn.'], ['Bảng có ít dòng', 'Bảng nhỏ gộp trực tiếp đã đủ nhanh.']], 0],
    ['Cách nào giữ cột dư thừa đúng mà không cần code đồng bộ?', [['Nhắc cả nhóm nhớ cập nhật', 'Con người sẽ quên.'], ['Bỏ transaction cho nhanh', 'Lỗi giữa chừng sẽ làm lệch dữ liệu.'], ['Cột GENERATED nếu giá trị tính từ chính dòng đó', 'Đúng. Database tự tính lại mỗi khi dòng thay đổi.']], 2]]
});
}
