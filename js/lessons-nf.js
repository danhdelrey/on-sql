// Chuỗi bài về các dạng chuẩn, nằm trong chặng Thiết kế, ngay trước bài Phi chuẩn hoá.
// ora: phần ghi đè khi người học chọn Oracle.
{
const add = o => lesson({ s: 2, ...o }, 'phi-chuan-hoa');
const big = (cols, rows, bad = [], key = [], opt = {}) => tb(cols, rows, { cell: (v, k, r, i) => (opt.hot && opt.hot(i, k)) || (bad.includes(k) ? 'bad' : key.includes(k) ? 'keep' : ''), cls: opt.cls });

/* ---------- Phụ thuộc hàm ---------- */
const AT = ['album_id', 'stt', 'bai_hat', 'ten_album', 'ca_si_id', 'ten_ca_si', 'quoc_gia'];
const FD = [[['album_id'], ['ten_album', 'ca_si_id']], [['ca_si_id'], ['ten_ca_si', 'quoc_gia']], [['album_id', 'stt'], ['bai_hat']]];
const closure = X => { const has = new Set(X), log = []; for (let go = true; go;) { go = false; for (const [a, b] of FD) if (a.every(x => has.has(x)) && b.some(x => !has.has(x))) { b.forEach(x => has.add(x)); log.push([a.join(', ') + ' → ' + b.join(', '), [...has].join(', ')]); go = true; } } return [has, log]; };
const full = X => closure(X)[0].size === AT.length;
add({ id: 'phu-thuoc-ham', title: 'Phụ thuộc hàm và khoá',
  def: 'Phụ thuộc hàm X → Y nghĩa là hai dòng có cùng X thì chắc chắn có cùng Y. Bao đóng X⁺ là tập mọi cột suy ra được từ X. X là siêu khoá khi X⁺ chứa mọi cột, và là khoá ứng viên khi không bỏ bớt được cột nào.',
  viz: viz({ X: ['album_id'] }, s => { const [has, log] = closure(s.X), ok = has.size === AT.length, extra = s.X.filter(x => full(s.X.filter(y => y !== x)));
    return '<p>Chọn các cột cho X rồi xem suy ra được những cột nào.</p>' + chips('t', AT, s.X)
      + cols(box('blue', 'Các phụ thuộc hàm', FD.map(([a, b]) => `<p><code>${a.join(', ')} → ${b.join(', ')}</code></p>`).join('')),
        box(ok ? 'mint' : '', 'Bao đóng X⁺', `<div class="cells">${AT.map(a => `<span class="${s.X.includes(a) ? 'keep' : has.has(a) ? 'keep' : ''}" style="${has.has(a) ? '' : 'opacity:.5'}">${a}</span>`).join('')}</div>`, true))
      + (log.length ? tb(['Áp dụng', 'X⁺ sau bước này'], log) : '')
      + say(!s.X.length ? 'Chưa chọn cột nào' : ok ? (extra.length ? 'Siêu khoá, nhưng thừa cột' : 'Khoá ứng viên') : 'Chưa phải khoá',
        !s.X.length ? 'Bấm một cột ở trên.' : ok ? (extra.length ? `Bỏ \`${extra[0]}\` đi vẫn suy ra được mọi cột, nên đây không phải khoá ứng viên.` : 'Suy ra được mọi cột và không bỏ bớt được cột nào.') : `Còn thiếu: ${AT.filter(a => !has.has(a)).join(', ')}.`); },
  { t: (s, v) => { s.X = s.X.includes(v) ? s.X.filter(x => x !== v) : AT.filter(a => a === v || s.X.includes(a)); } }),
  code: `-- Dữ liệu có vi phạm album_id → ten_album không?
-- Mỗi dòng trả về là một vi phạm
SELECT album_id, COUNT(DISTINCT ten_album) AS so_ten
FROM album_bai
GROUP BY album_id
HAVING COUNT(DISTINCT ten_album) > 1;

-- (album_id, stt) có xác định duy nhất dòng không?
SELECT album_id, stt, COUNT(*) AS so_dong
FROM album_bai
GROUP BY album_id, stt
HAVING COUNT(*) > 1;`,
  steps: ['Liệt kê mọi cột của bảng (để biết cần suy ra tới đâu).', 'Hỏi người hiểu nghiệp vụ “biết cái này thì chắc chắn biết cái gì” (để có danh sách phụ thuộc hàm).', 'Tìm cột không nằm ở vế phải của phụ thuộc nào (để biết cột chắc chắn thuộc mọi khoá).', 'Tính bao đóng của tập cột đó, thiếu thì thêm từng cột (để tìm khoá ứng viên nhỏ nhất).', 'Đánh dấu cột nào thuộc một khoá ứng viên nào đó (để dùng khi xét 2NF và 3NF).'],
  facts: ['Thuộc tính khoá (prime attribute) là cột nằm trong ít nhất một khoá ứng viên. Các cột còn lại là thuộc tính không khoá.', 'Phụ thuộc tầm thường là khi Y nằm trong X, ví dụ (a, b) → a. Loại này luôn đúng và không ảnh hưởng tới dạng chuẩn.', 'Ba luật Armstrong: phản xạ, tăng trưởng (X → Y thì XZ → YZ), bắc cầu (X → Y và Y → Z thì X → Z).', 'Một bảng có thể có nhiều khoá ứng viên. Khoá chính chỉ là một khoá được chọn.'],
  trap: ['Suy phụ thuộc hàm từ dữ liệu mẫu', 'Trong 10 dòng mẫu, mỗi tên ca sĩ ứng với một quốc gia không có nghĩa là ten_ca_si → quoc_gia: ngày mai có thể có hai ca sĩ trùng tên. Dữ liệu chỉ bác bỏ được phụ thuộc hàm, còn quy tắc nghiệp vụ mới xác nhận được.'],
  quiz: [['R(A, B, C, D) với A → B, B → C. Khoá ứng viên là gì?', [['A', 'A⁺ = {A, B, C}, còn thiếu D.'], ['(A, D)', 'Đúng. A và D không nằm ở vế phải nào, và (A, D)⁺ đủ cả bốn cột.'], ['(A, B, D)', 'Đây là siêu khoá, nhưng B thừa.']], 1],
    ['X → Y đúng. Điều nào chắc chắn suy ra được?', [['Y → X', 'Biết quốc gia không suy ra được ca sĩ.'], ['Hai dòng khác X thì khác Y', 'Hai ca sĩ khác nhau vẫn có thể cùng quốc gia.'], ['Hai dòng cùng X thì cùng Y', 'Đúng. Đó là định nghĩa.']], 2]]
});

/* ---------- 1NF ---------- */
const F1 = {
  list: ['Danh sách trong một ô', big(['album_id', 'ten_album', 'bai_hat'], [[1, 'Mùa hạ', 'Mưa đầu hạ, Phố cũ, Về nhà'], [2, 'Khơi xa', 'Gió biển, Đêm trắng']], [2], [0]),
    "SELECT ten_album FROM album_tho\nWHERE bai_hat LIKE '%Phố cũ%';", 'Tìm kiểu này khớp nhầm cả “Phố cũ (cover)”, không dùng được index thường, và không đặt được khoá ngoại tới bảng bài hát.'],
  rep: ['Nhóm cột lặp lại', big(['album_id', 'ten_album', 'bai_1', 'bai_2', 'bai_3'], [[1, 'Mùa hạ', 'Mưa đầu hạ', 'Phố cũ', 'Về nhà'], [2, 'Khơi xa', 'Gió biển', 'Đêm trắng', null]], [2, 3, 4], [0]),
    "SELECT ten_album FROM album_tho\nWHERE bai_1 = 'Phố cũ'\n   OR bai_2 = 'Phố cũ'\n   OR bai_3 = 'Phố cũ';", 'Album có 4 bài thì phải ALTER TABLE thêm cột và sửa mọi câu truy vấn. Album ít bài thì để thừa NULL.'],
  mix: ['Một cột nhiều ý nghĩa', big(['album_id', 'ten_album', 'thoi_luong'], [[1, 'Mùa hạ', '41 phút'], [2, 'Khơi xa', '2460 giây']], [2], [0]),
    "SELECT AVG(thoi_luong) FROM album_tho;\n-- lỗi: không tính trung bình được trên chữ", 'Đơn vị nằm trong giá trị nên không so sánh hay cộng được. Tách thành cột số, đơn vị ghi ở tên cột: thoi_luong_giay.']
};
const N1 = { rows: [[1, 1, 'Mưa đầu hạ'], [1, 2, 'Phố cũ'], [1, 3, 'Về nhà'], [2, 1, 'Gió biển'], [2, 2, 'Đêm trắng']] };
add({ id: 'nf1', title: '1NF: mỗi ô một giá trị',
  def: 'Bảng đạt dạng chuẩn 1 (1NF) khi mỗi ô chứa đúng một giá trị nguyên tử thuộc miền của cột, không có nhóm cột lặp lại, và mỗi dòng được xác định bởi một khoá.',
  viz: viz({ m: 'list', v: 'a' }, s => { const [, bad, q, why] = F1[s.m], a = s.v === 'a';
    const good = s.m === 'mix' ? big(['album_id', 'ten_album', 'thoi_luong_giay'], [[1, 'Mùa hạ', 2460], [2, 'Khơi xa', 2460]], [], [0]) : cols(box('blue', 'album', big(['album_id', 'ten_album'], [[1, 'Mùa hạ'], [2, 'Khơi xa']], [], [0])), box('org', 'album_bai', big(['album_id', 'stt', 'bai_hat'], N1.rows, [], [0, 1]), true));
    return chips('m', Object.entries(F1).map(([k, v]) => [k, v[0]]), s.m) + chips('v', [['a', 'Chưa đạt 1NF'], ['b', 'Đã đạt 1NF']], s.v)
      + (a ? bad : good) + sql(a ? q : s.m === 'mix' ? 'SELECT AVG(thoi_luong_giay) FROM album;' : "SELECT a.ten_album FROM album a\nJOIN album_bai b ON b.album_id = a.album_id\nWHERE b.bai_hat = 'Phố cũ';")
      + say(a ? 'Khó khăn khi truy vấn' : 'Sau khi sửa', a ? why : s.m === 'mix' ? 'Cột chỉ còn số nên cộng, so sánh và lấy trung bình được. Hoá ra hai album dài bằng nhau.' : 'Mỗi bài là một dòng: so sánh bằng, đánh index và thêm bài thứ tư đều không phải sửa cấu trúc. Khoá là (album_id, stt), tô xanh.'); }),
  code: `-- Tách danh sách trong ô thành nhiều dòng
SELECT t.album_id, x.stt, x.bai
FROM album_tho t
CROSS JOIN LATERAL unnest(string_to_array(t.bai_hat, ', '))
  WITH ORDINALITY AS x(bai, stt);

-- Gom cột lặp thành dòng
SELECT album_id, 1 AS stt, bai_1 AS bai FROM album_cot WHERE bai_1 IS NOT NULL
UNION ALL
SELECT album_id, 2, bai_2 FROM album_cot WHERE bai_2 IS NOT NULL
UNION ALL
SELECT album_id, 3, bai_3 FROM album_cot WHERE bai_3 IS NOT NULL;`,
  steps: ['Tìm ô có dấu phẩy, dấu chấm phẩy hoặc cột đánh số kiểu bai_1, bai_2 (để phát hiện dấu hiệu vi phạm).', 'Chuyển mỗi giá trị thành một dòng (để lọc và JOIN được từng giá trị).', 'Thêm cột thứ tự nếu thứ tự có ý nghĩa (để không mất thông tin khi tách).', 'Khai báo khoá chính cho bảng mới (để mỗi dòng xác định duy nhất).'],
  facts: ['“Nguyên tử” tuỳ vào cách dùng. Họ tên để chung một cột vẫn ổn nếu không bao giờ cần lọc riêng theo họ.', 'JSON và mảng trong một cột là lựa chọn có chủ đích, hợp khi luôn đọc cả cụm. Nếu phải lọc, JOIN hoặc cập nhật từng phần tử thì nên tách bảng.', 'Đạt 1NF chưa hết dư thừa: khi tách dòng, thông tin album có thể bị lặp lại. Đó là việc của 2NF.'],
  trap: ['Tách bằng cách thêm cột', 'Thấy ô chứa ba số điện thoại rồi tạo sdt_1, sdt_2, sdt_3 chỉ đổi kiểu vi phạm này sang kiểu khác. Hãy tạo bảng con (để số lượng giá trị không bị giới hạn bởi số cột).'],
  quiz: [['Bảng nào đạt 1NF?', [["(id, ten, the_loai = 'Pop, Rock')", 'Ô the_loai chứa hai giá trị.'], ['(id, ten, the_loai_1, the_loai_2)', 'Đây là nhóm cột lặp lại.'], ['(bai_hat_id, the_loai), mỗi thể loại một dòng', 'Đúng.']], 2],
    ['Sau khi tách danh sách bài thành dòng, khoá chính hợp lý là gì?', [['album_id', 'Một album giờ có nhiều dòng nên album_id bị lặp.'], ['(album_id, stt)', 'Đúng.'], ['bai_hat', 'Một bài có thể nằm trong nhiều album.']], 1]],
  ora: { code: `-- Tách danh sách trong ô thành nhiều dòng (12c trở lên)
SELECT t.album_id, n.stt,
       TRIM(REGEXP_SUBSTR(t.bai_hat, '[^,]+', 1, n.stt)) AS bai
FROM album_tho t
CROSS JOIN LATERAL (
  SELECT LEVEL AS stt FROM dual
  CONNECT BY LEVEL <= REGEXP_COUNT(t.bai_hat, ',') + 1
) n;

-- Gom cột lặp thành dòng, tự bỏ qua NULL
SELECT album_id, stt, bai
FROM album_cot
UNPIVOT (bai FOR stt IN (bai_1 AS 1, bai_2 AS 2, bai_3 AS 3));`,
  facts: ['“Nguyên tử” tuỳ vào cách dùng. Họ tên để chung một cột vẫn ổn nếu không bao giờ cần lọc riêng theo họ.', 'Oracle có nested table và VARRAY cho phép lưu tập giá trị trong một cột. Về thiết kế, bảng con thường dễ truy vấn và đánh index hơn.', '`UNPIVOT` bỏ dòng NULL theo mặc định; muốn giữ thì viết `UNPIVOT INCLUDE NULLS`.', 'Đạt 1NF chưa hết dư thừa: khi tách dòng, thông tin album có thể bị lặp lại. Đó là việc của 2NF.'] }
});

/* ---------- Mô phỏng dị thường: cùng một thao tác trên bảng gộp và bảng đã tách ---------- */
// cfg: raw/split là hàm(op) trả HTML; txt[op] = [tiêu đề nút, lời khi gộp, lời khi tách]
const anomaly = cfg => viz({ v: 'raw', op: 'none' }, s => { const r = s.v === 'raw', t = cfg.txt[s.op];
  return chips('v', [['raw', cfg.names[0]], ['split', cfg.names[1]]], s.v)
    + chips('op', [['none', 'Dữ liệu ban đầu'], ...Object.entries(cfg.txt).filter(([k]) => k !== 'none').map(([k, x]) => [k, x[0]])], s.op)
    + (r ? cfg.raw(s.op) : cfg.split(s.op)) + say(...(r ? t[1] : t[2])); });

/* ---------- 2NF ---------- */
const R2 = [[1, 1, 'Mưa đầu hạ', 'Mùa hạ', 2021], [1, 2, 'Phố cũ', 'Mùa hạ', 2021], [1, 3, 'Về nhà', 'Mùa hạ', 2021], [2, 1, 'Gió biển', 'Khơi xa', 2020]];
const C2 = ['album_id', 'stt', 'bai_hat', 'ten_album', 'nam'];
add({ id: 'nf2', title: '2NF: phụ thuộc cả khoá',
  def: 'Bảng đạt 2NF khi đã đạt 1NF và không có thuộc tính không khoá nào chỉ phụ thuộc vào một phần của khoá ứng viên. Vi phạm 2NF chỉ xảy ra khi có khoá gồm nhiều cột.',
  viz: anomaly({ names: ['Bảng gộp (mới đạt 1NF)', 'Đã tách (2NF)'],
    raw: op => op === 'del' ? big(C2, R2, [], [], { cls: r => r[0] === 2 ? 'drop' : '' }) : big(C2, op === 'upd' ? R2.map((r, i) => i ? r : [1, 1, r[2], 'Mùa hạ (bản mới)', 2021]) : op === 'ins' ? [...R2, [3, null, null, 'Sương sớm', 2026]] : R2, op === 'none' ? [3, 4] : [], op === 'none' ? [0, 1] : [], { hot: (i, k) => op === 'upd' && i < 3 && k === 3 ? 'bad' : op === 'ins' && i === 4 && (k === 1 || k === 2) ? 'bad' : '' }),
    split: op => cols(box('blue', 'album', big(['album_id', 'ten_album', 'nam'], [[1, op === 'upd' ? 'Mùa hạ (bản mới)' : 'Mùa hạ', 2021], [2, 'Khơi xa', 2020], ...(op === 'ins' ? [[3, 'Sương sớm', 2026]] : [])], [], op === 'none' ? [0] : [], { hot: (i, k) => (op === 'upd' && !i && k === 1) || (op === 'ins' && i === 2) || (op === 'del' && i === 1) ? 'keep' : '' })), box('org', 'album_bai', big(['album_id', 'stt', 'bai_hat'], R2.map(r => r.slice(0, 3)), [], op === 'none' ? [0, 1] : [], { cls: r => op === 'del' && r[0] === 2 ? 'drop' : '' }), true)),
    txt: { none: ['', ['Khoá là (album_id, stt)', 'Cột bai_hat cần cả hai cột khoá. Nhưng `album_id → ten_album, nam`: hai cột tô cam chỉ cần một phần của khoá nên lặp lại theo từng bài.'], ['Mỗi bảng nói về một thứ', 'Bảng album có khoá album_id; bảng album_bai có khoá (album_id, stt). Tên album chỉ còn lưu một lần.']],
      upd: ['Đổi tên album 1', ['Dị thường khi sửa', 'Chỉ sửa một dòng thì album 1 có hai tên khác nhau. Muốn đúng phải sửa cả ba dòng.'], ['Sửa đúng một dòng', 'Tên chỉ nằm ở một chỗ nên không thể mâu thuẫn.']],
      ins: ['Thêm album chưa có bài', ['Dị thường khi thêm', 'stt nằm trong khoá nên không được NULL. Không ghi được album mới cho tới khi có bài đầu tiên.'], ['Thêm được ngay', 'Album tồn tại độc lập với bài hát.']],
      del: ['Xoá bài Gió biển', ['Dị thường khi xoá', 'Đó là bài duy nhất của album 2. Xoá dòng này làm mất luôn tên và năm của album.'], ['Album vẫn còn', 'Chỉ dòng trong album_bai bị xoá.']] } }),
  code: `CREATE TABLE album (
  album_id  integer PRIMARY KEY,
  ten_album text NOT NULL,
  nam       integer
);
INSERT INTO album
SELECT DISTINCT album_id, ten_album, nam FROM album_tho;

CREATE TABLE album_bai (
  album_id integer REFERENCES album (album_id),
  stt      integer,
  bai_hat  text NOT NULL,
  PRIMARY KEY (album_id, stt)
);
INSERT INTO album_bai
SELECT album_id, stt, bai_hat FROM album_tho;`,
  steps: ['Xác định mọi khoá ứng viên (để biết có khoá nào gồm nhiều cột không; nếu không thì bảng tự đạt 2NF).', 'Với từng cột không khoá, thử bỏ bớt một cột của khoá (để xem nó còn được xác định không).', 'Chuyển cột phụ thuộc một phần sang bảng mới, lấy phần khoá đó làm khoá chính (để thông tin chỉ lưu một lần).', 'Giữ phần khoá đó ở bảng cũ làm khoá ngoại (để JOIN lại được).', 'JOIN hai bảng và so với bảng gốc (để chắc không mất hay sinh thêm dòng).'],
  facts: ['Tách bảng R theo phụ thuộc X → Y thành (X, Y) và R bỏ Y luôn không mất thông tin (định lý Heath).', 'Đặt khoá thay thế id cho bảng gộp không làm hết vi phạm: (album_id, stt) vẫn là khoá ứng viên và ten_album vẫn lặp.', 'Bảng nối nhiều – nhiều là nơi hay vi phạm 2NF nhất, khi ai đó thêm tên bài hoặc tên người nghe vào cho tiện.'],
  trap: ['Thêm cột id rồi coi như đạt 2NF', 'Khoá chính một cột khiến bảng trông như đạt 2NF, nhưng định nghĩa xét mọi khoá ứng viên. Thêm UNIQUE (album_id, stt) là thấy ngay khoá thật (để không bỏ sót phụ thuộc một phần).'],
  quiz: [['Bảng luot_thich(nguoi_nghe_id, bai_hat_id, ngay, ten_nguoi_nghe). Cột nào vi phạm 2NF?', [['ngay', 'Ngày thích phụ thuộc cả người và bài.'], ['ten_nguoi_nghe', 'Đúng. Nó chỉ cần nguoi_nghe_id.'], ['Không cột nào', 'Tên người nghe bị lặp ở mỗi lượt thích.']], 1],
    ['Bảng có mọi khoá ứng viên chỉ gồm một cột và đã đạt 1NF thì?', [['Tự động đạt 2NF', 'Đúng. Không có phần nào của khoá để phụ thuộc vào.'], ['Tự động đạt 3NF', 'Vẫn có thể có phụ thuộc bắc cầu.'], ['Chưa kết luận được 2NF', 'Với khoá một cột thì kết luận được.']], 0]],
  ora: { code: `CREATE TABLE album (
  album_id  NUMBER(10) CONSTRAINT album_pk PRIMARY KEY,
  ten_album VARCHAR2(200 CHAR) NOT NULL,
  nam       NUMBER(4)
);
INSERT INTO album (album_id, ten_album, nam)
SELECT DISTINCT album_id, ten_album, nam FROM album_tho;

CREATE TABLE album_bai (
  album_id NUMBER(10) CONSTRAINT ab_album_fk REFERENCES album (album_id),
  stt      NUMBER(3),
  bai_hat  VARCHAR2(200 CHAR) NOT NULL,
  CONSTRAINT album_bai_pk PRIMARY KEY (album_id, stt)
);
INSERT INTO album_bai (album_id, stt, bai_hat)
SELECT album_id, stt, bai_hat FROM album_tho;
COMMIT;` }
});

/* ---------- 3NF ---------- */
const R3 = [[1, 'Mùa hạ', 1, 'An', 'Việt Nam'], [2, 'Khơi xa', 2, 'Bình', 'Việt Nam'], [3, 'Sương sớm', 1, 'An', 'Việt Nam'], [4, 'Lặng', 3, 'Chi', 'Hàn Quốc']];
const C3 = ['album_id', 'ten_album', 'ca_si_id', 'ten_ca_si', 'quoc_gia'];
add({ id: 'nf3', title: '3NF: không bắc cầu',
  def: 'Bảng đạt 3NF khi đã đạt 2NF và không có thuộc tính không khoá nào phụ thuộc bắc cầu vào khoá. Phát biểu tương đương: với mọi phụ thuộc không tầm thường X → A, hoặc X là siêu khoá, hoặc A là thuộc tính khoá.',
  viz: anomaly({ names: ['Bảng gộp (mới đạt 2NF)', 'Đã tách (3NF)'],
    raw: op => op === 'del' ? big(C3, R3, [], [], { cls: r => r[0] === 4 ? 'drop' : '' }) : big(C3, op === 'upd' ? R3.map((r, i) => i ? r : [...r.slice(0, 4), 'Nhật Bản']) : op === 'ins' ? [...R3, [null, null, 4, 'Dương', 'Nhật Bản']] : R3, op === 'none' ? [3, 4] : [], op === 'none' ? [0] : [], { hot: (i, k) => op === 'upd' && (i === 0 || i === 2) && k === 4 ? 'bad' : op === 'ins' && i === 4 && k < 2 ? 'bad' : '' }),
    split: op => cols(box('blue', 'ca_si', big(['ca_si_id', 'ten_ca_si', 'quoc_gia'], [[1, 'An', op === 'upd' ? 'Nhật Bản' : 'Việt Nam'], [2, 'Bình', 'Việt Nam'], [3, 'Chi', 'Hàn Quốc'], ...(op === 'ins' ? [[4, 'Dương', 'Nhật Bản']] : [])], [], op === 'none' ? [0] : [], { hot: (i, k) => (op === 'upd' && !i && k === 2) || (op === 'ins' && i === 3) || (op === 'del' && i === 2) ? 'keep' : '' })), box('org', 'album', big(['album_id', 'ten_album', 'ca_si_id'], R3.map(r => r.slice(0, 3)), [], op === 'none' ? [0] : [], { cls: r => op === 'del' && r[0] === 4 ? 'drop' : '' }), true)),
    txt: { none: ['', ['album_id → ca_si_id → ten_ca_si, quoc_gia', 'Khoá chỉ có một cột nên bảng đạt 2NF. Nhưng hai cột tô cam phụ thuộc vào ca_si_id, mà ca_si_id không phải khoá của bảng này.'], ['Mỗi sự kiện ở một chỗ', 'Thông tin ca sĩ nằm trong bảng có khoá là ca_si_id. Bảng album chỉ giữ khoá ngoại.']],
      upd: ['Đổi quốc gia của An', ['Dị thường khi sửa', 'An có hai album. Sửa sót một dòng thì An vừa ở Nhật Bản vừa ở Việt Nam.'], ['Sửa đúng một dòng', 'Mọi album của An tự thấy giá trị mới khi JOIN.']],
      ins: ['Thêm ca sĩ chưa có album', ['Dị thường khi thêm', 'Khoá chính album_id không được NULL nên chưa lưu được ca sĩ Dương.'], ['Thêm được ngay', 'Ca sĩ không cần chờ có album.']],
      del: ['Xoá album Lặng', ['Dị thường khi xoá', 'Đây là album duy nhất của Chi. Xoá album làm mất luôn thông tin Chi ở Hàn Quốc.'], ['Chi vẫn còn', 'Chỉ dòng album bị xoá.']] } }),
  code: `CREATE TABLE ca_si_3nf (
  ca_si_id  integer PRIMARY KEY,
  ten_ca_si text NOT NULL,
  quoc_gia  text
);
INSERT INTO ca_si_3nf
SELECT DISTINCT ca_si_id, ten_ca_si, quoc_gia FROM album_2nf;

ALTER TABLE album_2nf
  ADD FOREIGN KEY (ca_si_id) REFERENCES ca_si_3nf (ca_si_id),
  DROP COLUMN ten_ca_si,
  DROP COLUMN quoc_gia;
-- Cần xem gộp như cũ thì tạo view
CREATE VIEW album_day_du AS
SELECT a.album_id, a.ten_album, c.ten_ca_si, c.quoc_gia
FROM album_2nf a JOIN ca_si_3nf c ON c.ca_si_id = a.ca_si_id;`,
  steps: ['Với mỗi cột không khoá, hỏi “có cột không khoá nào khác quyết định nó không” (để tìm phụ thuộc bắc cầu).', 'Kiểm tra dữ liệu cũ có mâu thuẫn chưa (để SELECT DISTINCT không tạo ra hai dòng cho cùng một ca sĩ).', 'Tạo bảng mới với cột trung gian làm khoá chính (để sự kiện chỉ lưu một lần).', 'Giữ cột trung gian ở bảng cũ làm khoá ngoại (để JOIN lại được).', 'Tạo view nếu code cũ cần dạng gộp (để đổi cấu trúc mà ít phải sửa ứng dụng).'],
  facts: ['Mọi bảng đều tách được về 3NF mà không mất thông tin và vẫn giữ được mọi phụ thuộc hàm. BCNF thì không đảm bảo điều thứ hai.', 'Dấu hiệu dễ thấy: có cặp cột kiểu xxx_id và ten_xxx đứng cạnh nhau trong bảng không phải của xxx.', 'Cột tính được từ cột khác cùng dòng, như thanh_tien = so_luong × don_gia, cũng là phụ thuộc bắc cầu. Dùng cột sinh hoặc view thay cho cột thường.'],
  trap: ['Tách quá tay', 'ma_buu_chinh → tinh đúng trên lý thuyết, nhưng tách bảng riêng chỉ đáng khi bạn thật sự quản lý danh mục đó. Hãy cân nhắc tần suất thay đổi và hậu quả khi lệch (để không thêm JOIN mà chẳng được gì).'],
  quiz: [['Bảng bai_hat(id, ten, album_id, ten_album), khoá id. Đạt dạng nào cao nhất?', [['1NF', 'Khoá một cột nên đã đạt 2NF.'], ['2NF', 'Đúng. id → album_id → ten_album là bắc cầu.'], ['3NF', 'ten_album phụ thuộc cột không khoá album_id.']], 1],
    ['Bảng nguoi_nghe(id, email, ten), email là duy nhất và bắt buộc. email → ten có vi phạm 3NF không?', [['Có, vì email không phải khoá chính', 'Định nghĩa xét khoá ứng viên, không chỉ khoá chính.'], ['Không, vì email là khoá ứng viên', 'Đúng. Vế trái là siêu khoá.'], ['Có, vì bắc cầu id → email → ten', 'Bắc cầu qua một khoá ứng viên không tính là vi phạm.']], 1]],
  ora: { code: `CREATE TABLE ca_si_3nf (
  ca_si_id  NUMBER(10) CONSTRAINT ca_si_3nf_pk PRIMARY KEY,
  ten_ca_si VARCHAR2(200 CHAR) NOT NULL,
  quoc_gia  VARCHAR2(100 CHAR)
);
INSERT INTO ca_si_3nf (ca_si_id, ten_ca_si, quoc_gia)
SELECT DISTINCT ca_si_id, ten_ca_si, quoc_gia FROM album_2nf;

ALTER TABLE album_2nf ADD CONSTRAINT album_ca_si_fk
  FOREIGN KEY (ca_si_id) REFERENCES ca_si_3nf (ca_si_id);
CREATE INDEX album_ca_si_ix ON album_2nf (ca_si_id);
ALTER TABLE album_2nf DROP (ten_ca_si, quoc_gia);
-- Bảng rất lớn: đánh dấu trước, xoá thật lúc rảnh
-- ALTER TABLE album_2nf SET UNUSED (ten_ca_si, quoc_gia);
CREATE OR REPLACE VIEW album_day_du AS
SELECT a.album_id, a.ten_album, c.ten_ca_si, c.quoc_gia
FROM album_2nf a JOIN ca_si_3nf c ON c.ca_si_id = a.ca_si_id;` }
});

/* ---------- BCNF ---------- */
const RB = [['Khoa', 'Piano', 'Thầy Tú'], ['Lan', 'Piano', 'Thầy Tú'], ['Lan', 'Guitar', 'Cô Vy'], ['Minh', 'Piano', 'Cô Hà']];
add({ id: 'bcnf', title: 'BCNF: vế trái là khoá',
  def: 'Bảng đạt BCNF (Boyce–Codd) khi với mọi phụ thuộc không tầm thường X → Y, X là siêu khoá. BCNF chặt hơn 3NF ở chỗ không còn ngoại lệ cho trường hợp Y là thuộc tính khoá.',
  viz: anomaly({ names: ['Đạt 3NF, chưa đạt BCNF', 'Đã tách (BCNF)'],
    raw: op => op === 'del' ? big(['hoc_vien', 'mon', 'giang_vien'], RB, [], [], { cls: r => r[0] === 'Minh' ? 'drop' : '' }) : big(['hoc_vien', 'mon', 'giang_vien'], op === 'upd' ? RB.map((r, i) => i ? r : ['Khoa', 'Organ', 'Thầy Tú']) : op === 'ins' ? [...RB, [null, 'Trống', 'Thầy Quân']] : op === 'two' ? [...RB, ['Lan', 'Piano', 'Cô Hà']] : RB, op === 'none' ? [1, 2] : [], op === 'none' ? [0] : [], { hot: (i, k) => (op === 'upd' && i < 2 && k === 1) || (op === 'ins' && i === 4 && !k) || (op === 'two' && i === 4) ? 'bad' : '' }),
    split: op => cols(box('blue', 'giang_vien', big(['giang_vien', 'mon'], [['Thầy Tú', op === 'upd' ? 'Organ' : 'Piano'], ['Cô Vy', 'Guitar'], ['Cô Hà', 'Piano'], ...(op === 'ins' ? [['Thầy Quân', 'Trống']] : [])], [], op === 'none' ? [0] : [], { hot: (i, k) => (op === 'upd' && !i && k) || (op === 'ins' && i === 3) || (op === 'del' && i === 2) ? 'keep' : '' })), box('org', 'hoc_vien_gv', big(['hoc_vien', 'giang_vien'], [...RB.map(r => [r[0], r[2]]), ...(op === 'two' ? [['Lan', 'Cô Hà']] : [])], [], op === 'none' ? [0, 1] : [], { cls: r => op === 'del' && r[0] === 'Minh' ? 'drop' : op === 'two' && r[0] === 'Lan' && r[1] !== 'Cô Vy' ? 'bad' : '' }))),
    txt: { none: ['', ['Mỗi giảng viên dạy một môn; mỗi môn, một học viên học một giảng viên', 'Hai khoá ứng viên: (hoc_vien, mon) và (hoc_vien, giang_vien). `giang_vien → mon` có vế trái không phải khoá. 3NF cho qua vì mon là thuộc tính khoá, BCNF thì không.'], ['Mọi vế trái đều là khoá', 'giang_vien là khoá của bảng đầu. Bảng sau chỉ còn khoá, không có phụ thuộc nào khác.']],
      upd: ['Thầy Tú chuyển sang dạy Organ', ['Dị thường khi sửa', 'Sửa sót một dòng thì thầy Tú dạy hai môn, trái quy tắc.'], ['Sửa một dòng', 'Môn của giảng viên chỉ lưu một chỗ.']],
      ins: ['Thêm giảng viên chưa có học viên', ['Dị thường khi thêm', 'hoc_vien nằm trong khoá nên không được NULL.'], ['Thêm được ngay', 'Giảng viên không cần chờ có học viên.']],
      del: ['Minh nghỉ học', ['Dị thường khi xoá', 'Mất luôn thông tin cô Hà dạy Piano.'], ['Cô Hà vẫn còn', 'Chỉ dòng đăng ký bị xoá.']],
      two: ['Lan học Piano với hai người', ['Khoá chặn được', 'Khoá chính (hoc_vien, mon) đã có (Lan, Piano) nên dòng mới bị từ chối.'], ['Không khoá nào chặn được', 'Đây là cái giá của BCNF: quy tắc (hoc_vien, mon) → giang_vien trải trên hai bảng, phải kiểm tra bằng trigger hoặc trong ứng dụng.']] } }),
  code: `CREATE TABLE giang_vien (
  ten text PRIMARY KEY,
  mon text NOT NULL
);
CREATE TABLE hoc_vien_gv (
  hoc_vien   text,
  giang_vien text REFERENCES giang_vien (ten),
  PRIMARY KEY (hoc_vien, giang_vien)
);
-- Tìm vi phạm quy tắc "mỗi môn chỉ học một giảng viên"
SELECT h.hoc_vien, g.mon, COUNT(*) AS so_gv
FROM hoc_vien_gv h JOIN giang_vien g ON g.ten = h.giang_vien
GROUP BY h.hoc_vien, g.mon
HAVING COUNT(*) > 1;`,
  steps: ['Liệt kê mọi khoá ứng viên, chú ý các khoá có chung cột (để nhận ra trường hợp 3NF khác BCNF).', 'Với từng phụ thuộc hàm, tính bao đóng vế trái (để biết nó có phải siêu khoá không).', 'Tách theo phụ thuộc vi phạm X → Y thành (X, Y) và phần còn lại giữ X (để không mất thông tin).', 'Kiểm tra quy tắc nào không còn nằm trọn trong một bảng (để biết phải tự kiểm soát gì).', 'Quyết định dừng ở 3NF nếu quy tắc bị mất quan trọng hơn phần dư thừa (để khoá vẫn bảo vệ được dữ liệu).'],
  facts: ['3NF và BCNF chỉ khác nhau khi có nhiều khoá ứng viên ghép và chúng chồng lên nhau. Phần lớn bảng đạt 3NF cũng đạt BCNF.', 'Tách về BCNF luôn giữ được thông tin, nhưng có thể không giữ được mọi phụ thuộc hàm.', 'Mọi bảng chỉ có hai cột đều đạt BCNF.'],
  trap: ['Ép mọi bảng lên BCNF', 'Nếu tách làm mất một quy tắc mà trước đó khoá chính tự bảo vệ, bạn đổi một ít dư thừa lấy rủi ro sai dữ liệu. Khi đó giữ 3NF là lựa chọn hợp lý.'],
  quiz: [['R(A, B, C) có AB → C và C → B. R đạt dạng nào cao nhất?', [['2NF', 'B là thuộc tính khoá nên C → B không vi phạm 3NF.'], ['3NF', 'Đúng. C không phải siêu khoá nên chưa đạt BCNF.'], ['BCNF', 'C → B có vế trái không phải siêu khoá.']], 1],
    ['Nhược điểm có thể gặp khi tách về BCNF?', [['Mất dữ liệu khi JOIN lại', 'Tách đúng cách luôn khôi phục được.'], ['Một số quy tắc không còn kiểm tra được bằng khoá', 'Đúng.'], ['Không đặt được khoá ngoại', 'Vẫn đặt được như thường.']], 1]],
  ora: { code: `CREATE TABLE giang_vien (
  ten VARCHAR2(100 CHAR) CONSTRAINT giang_vien_pk PRIMARY KEY,
  mon VARCHAR2(100 CHAR) NOT NULL
);
CREATE TABLE hoc_vien_gv (
  hoc_vien   VARCHAR2(100 CHAR),
  giang_vien VARCHAR2(100 CHAR)
             CONSTRAINT hvgv_gv_fk REFERENCES giang_vien (ten),
  CONSTRAINT hoc_vien_gv_pk PRIMARY KEY (hoc_vien, giang_vien)
);
-- Tìm vi phạm quy tắc "mỗi môn chỉ học một giảng viên"
SELECT h.hoc_vien, g.mon, COUNT(*) AS so_gv
FROM hoc_vien_gv h JOIN giang_vien g ON g.ten = h.giang_vien
GROUP BY h.hoc_vien, g.mon
HAVING COUNT(*) > 1;` }
});

/* ---------- 4NF, 5NF ---------- */
const TL = ['Pop', 'Ballad', 'Rock', 'Jazz', 'Folk', 'R&B'], NN = ['Việt', 'Anh', 'Hàn', 'Nhật', 'Pháp', 'Hoa'];
add({ id: 'nf4', title: '4NF và 5NF',
  def: 'Phụ thuộc đa trị X ↠ Y nghĩa là mỗi X ứng với một tập giá trị Y, độc lập với các cột còn lại. Bảng đạt 4NF khi mọi phụ thuộc đa trị không tầm thường đều có vế trái là siêu khoá. 5NF đòi hỏi bảng không thể tách tiếp thành nhiều bảng nhỏ hơn mà vẫn ghép lại đúng.',
  viz: viz({ m: 3, n: 2 }, s => { const a = TL.slice(0, s.m), b = NN.slice(0, s.n), P = a.flatMap(x => b.map(y => ['An', x, y]));
    return say(`An hát ${s.m} thể loại và ${s.n} ngôn ngữ`, 'Thể loại và ngôn ngữ không liên quan nhau: `ca_si ↠ the_loai` và `ca_si ↠ ngon_ngu`.')
      + cols(box('org', `Chung một bảng: ${P.length} dòng`, tb(['ca_si', 'the_loai', 'ngon_ngu'], P.slice(0, 8)) + (P.length > 8 ? `<p>… và ${P.length - 8} dòng nữa</p>` : '')), box('mint', `Hai bảng: ${s.m + s.n} dòng`, tb(['ca_si', 'the_loai'], a.map(x => ['An', x])) + tb(['ca_si', 'ngon_ngu'], b.map(x => ['An', x]))))
      + `<div class="bars">${bar('Chung một bảng', P.length, 36, P.length + ' dòng', P.length > s.m + s.n)}${bar('Tách hai bảng', s.m + s.n, 36, s.m + s.n + ' dòng')}</div>`
      + say('', `Thêm một ngôn ngữ: bảng chung phải chèn ${s.m} dòng, bảng tách chỉ 1 dòng. Chèn thiếu một dòng thì dữ liệu ngầm hiểu sai rằng An không hát thể loại đó bằng ngôn ngữ mới.`); },
  {}, s => rng('m', 'Số thể loại', 1, 6, s.m) + rng('n', 'Số ngôn ngữ', 1, 6, s.n)),
  code: `CREATE TABLE ca_si_the_loai (
  ca_si    text,
  the_loai text,
  PRIMARY KEY (ca_si, the_loai)
);
CREATE TABLE ca_si_ngon_ngu (
  ca_si    text,
  ngon_ngu text,
  PRIMARY KEY (ca_si, ngon_ngu)
);
-- Bảng gốc có thật sự là mọi tổ hợp không?
-- Rỗng nghĩa là tách được mà không sinh thêm dòng
SELECT a.ca_si, a.the_loai, b.ngon_ngu
FROM ca_si_tho a JOIN ca_si_tho b ON b.ca_si = a.ca_si
EXCEPT
SELECT ca_si, the_loai, ngon_ngu FROM ca_si_tho;`,
  steps: ['Tìm bảng mà mọi cột đều nằm trong khoá, chứa từ hai danh sách trở lên (để khoanh vùng nơi hay vi phạm 4NF).', 'Hỏi hai danh sách có liên quan nhau không (để phân biệt phụ thuộc đa trị với quan hệ ba bên thật).', 'Nếu độc lập, tách mỗi danh sách một bảng (để số dòng là phép cộng thay vì phép nhân).', 'JOIN lại và so với bảng gốc (để chắc không sinh dòng thừa).'],
  facts: ['Bảng vi phạm 4NF vẫn có thể đạt BCNF, vì không có phụ thuộc hàm nào sai.', 'Nếu có quy tắc “An hát Rock bằng tiếng Anh, hát Ballad bằng tiếng Việt” thì hai danh sách có liên quan. Khi đó giữ một bảng ba cột là đúng.', '5NF hiếm gặp: chỉ cần khi quan hệ ba bên suy ra được trọn vẹn từ ba quan hệ hai bên.', 'Thực tế: nhắm tới 3NF hoặc BCNF, và để ý 4NF ở các bảng nối ba cột.'],
  trap: ['Tách quan hệ ba bên thật', 'Bảng (nguoi_nghe, bai_hat, thiet_bi) ghi ai nghe bài gì trên máy nào. Tách thành ba bảng hai cột rồi JOIN lại sẽ sinh ra những lượt nghe chưa từng xảy ra. Luôn so kết quả JOIN với bảng gốc trước khi tách.'],
  quiz: [['Ca sĩ hát 4 thể loại và 3 ngôn ngữ độc lập. Để chung một bảng cần mấy dòng?', [['7', 'Đó là khi tách hai bảng.'], ['12', 'Đúng. Phải lưu mọi tổ hợp 4 × 3.'], ['4', 'Sẽ mất thông tin ngôn ngữ.']], 1],
    ['Khi nào giữ bảng (ca_si, the_loai, ngon_ngu) là đúng?', [['Khi ngôn ngữ phụ thuộc vào thể loại mà ca sĩ hát', 'Đúng. Mỗi dòng là một sự kiện ba bên thật.'], ['Khi hai danh sách độc lập', 'Đó là lúc cần tách.'], ['Không bao giờ', 'Quan hệ ba bên thật thì phải giữ.']], 0]],
  ora: { code: `CREATE TABLE ca_si_the_loai (
  ca_si    VARCHAR2(100 CHAR),
  the_loai VARCHAR2(100 CHAR),
  CONSTRAINT ca_si_the_loai_pk PRIMARY KEY (ca_si, the_loai)
);
CREATE TABLE ca_si_ngon_ngu (
  ca_si    VARCHAR2(100 CHAR),
  ngon_ngu VARCHAR2(100 CHAR),
  CONSTRAINT ca_si_ngon_ngu_pk PRIMARY KEY (ca_si, ngon_ngu)
);
-- Bảng gốc có thật sự là mọi tổ hợp không?
-- Rỗng nghĩa là tách được mà không sinh thêm dòng
SELECT a.ca_si, a.the_loai, b.ngon_ngu
FROM ca_si_tho a JOIN ca_si_tho b ON b.ca_si = a.ca_si
MINUS
SELECT ca_si, the_loai, ngon_ngu FROM ca_si_tho;` }
});
}
