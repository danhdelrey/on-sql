// Chặng 2: Truy vấn
{
const B = [[101, 'Mưa đầu hạ', 'Pop', 300], [102, 'Phố cũ', 'Ballad', 150], [103, 'Gió biển', 'Rock', 500], [105, 'Đêm trắng', 'Ballad', 700], [106, 'Nắng mới', 'Pop', 450], [107, 'Tàu đêm', 'Jazz', 120], [109, 'Sóng ngầm', 'Rock', null]];

lesson({ s: 1, id: 'where', title: 'SELECT và WHERE',
  def: 'WHERE tính một biểu thức logic cho từng dòng và chỉ giữ dòng cho kết quả TRUE. SELECT chọn cột hoặc biểu thức cần trả về từ các dòng còn lại.',
  viz: viz({ min: 200, g: 'Pop', op: 'OR' }, s => {
    const cond = r => { const a = r[3] == null ? null : r[3] >= s.min, b = r[2] === s.g; return s.op === 'AND' ? (b === false || a === false ? false : a === null ? null : true) : (a || b ? true : a === null ? null : false); };
    const n = B.filter(r => cond(r) === true).length;
    return chips('op', ['AND', 'OR'], s.op, { label: 'Nối bằng', fill: false }) + chips('g', ['Pop', 'Ballad', 'Rock', 'Jazz'], s.g, { label: 'Thể loại', fill: false })
      + sql(`SELECT ten, the_loai, luot_nghe\nFROM bai_hat\nWHERE luot_nghe >= ${s.min}\n   ${s.op} the_loai = '${s.g}';`, [2, 3])
      + tb(['ten', 'the_loai', 'luot_nghe', 'WHERE'], B.map(r => [r[1], r[2], r[3], { true: 'TRUE', false: 'FALSE', null: 'UNKNOWN' }[cond(r)]]), { cls: r => r[3] === 'TRUE' ? 'keep' : 'drop' })
      + say(`Giữ ${n}/${B.length} dòng`, 'Bài Sóng ngầm chưa có lượt nghe (NULL), nên phép so sánh `>=` cho kết quả UNKNOWN chứ không phải FALSE.'); },
  {}, s => rng('min', 'luot_nghe tối thiểu', 0, 700, s.min, 50)),
  code: `SELECT DISTINCT the_loai FROM bai_hat;
SELECT ten, luot_nghe * 2 AS gap_doi FROM bai_hat
WHERE nam BETWEEN 2020 AND 2023        -- gồm cả hai đầu
  AND the_loai IN ('Pop', 'Rock')
  AND ten ILIKE '%mưa%'                -- không phân biệt hoa thường
  AND luot_nghe IS NOT NULL;
SELECT ten, CASE WHEN luot_nghe >= 500 THEN 'hit'
                 WHEN luot_nghe >= 200 THEN 'khá'
                 ELSE 'ít nghe' END AS muc
FROM bai_hat;`,
  steps: ['Liệt kê đúng các cột cần dùng (để giảm dữ liệu truyền đi và không vỡ khi bảng thêm cột).', 'Viết điều kiện lọc ở WHERE (để loại dòng thừa càng sớm càng tốt).', 'Đặt ngoặc khi trộn AND với OR (để thứ tự ưu tiên rõ ràng).', 'Dùng khoảng nửa mở cho thời gian, `>= đầu AND < cuối` (để không sót hay trùng thời điểm ở ranh giới).'],
  facts: ['AND có độ ưu tiên cao hơn OR.', 'Alias đặt ở SELECT chưa tồn tại khi WHERE chạy, nên không dùng được trong WHERE.', '`LIKE`: dấu % khớp chuỗi bất kỳ, dấu _ khớp đúng một ký tự. `ILIKE` là mở rộng của PostgreSQL.'],
  trap: ['Trộn AND và OR không có ngoặc', "`WHERE the_loai = 'Pop' OR the_loai = 'Rock' AND luot_nghe > 400` được hiểu là Pop bất kỳ, hoặc Rock trên 400. Viết `(the_loai = 'Pop' OR the_loai = 'Rock') AND luot_nghe > 400` (để điều kiện lượt nghe áp dụng cho cả hai)."],
  quiz: [['Vì sao `SELECT luot_nghe * 2 AS x FROM bai_hat WHERE x > 500` báo lỗi?', [['WHERE không cho phép so sánh số', 'WHERE so sánh số bình thường.'], ['WHERE được xử lý trước SELECT nên chưa có x', 'Đúng. Hãy lặp lại biểu thức hoặc bọc trong subquery.'], ['Alias phải viết hoa', 'Viết hoa hay thường không liên quan.']], 1],
    ['`BETWEEN 10 AND 20` tương đương điều kiện nào?', [['> 10 AND < 20', 'BETWEEN lấy cả hai đầu.'], ['>= 10 AND < 20', 'Đầu trên cũng được tính.'], ['>= 10 AND <= 20', 'Đúng. BETWEEN bao gồm cả hai đầu.']], 2]]
});

const and3 = (a, b) => a === false || b === false ? false : a === null || b === null ? null : true;
const or3 = (a, b) => a === true || b === true ? true : a === null || b === null ? null : false;
const V = { T: true, F: false, N: null }, lab = v => v === null ? 'UNKNOWN' : v ? 'TRUE' : 'FALSE';
lesson({ s: 1, id: 'null', title: 'NULL',
  def: 'NULL nghĩa là giá trị không biết hoặc không có. Mọi phép so sánh với NULL cho kết quả UNKNOWN, nên SQL dùng logic ba trị: TRUE, FALSE và UNKNOWN.',
  viz: viz({ a: 'T', b: 'N' }, s => { const a = V[s.a], b = V[s.b]; const L = [['T', 'TRUE'], ['F', 'FALSE'], ['N', 'NULL']];
    const R = [['a AND b', and3(a, b)], ['a OR b', or3(a, b)], ['NOT a', a === null ? null : !a], ['a = b', a === null || b === null ? null : a === b], ['a IS NULL', a === null], ['a IS DISTINCT FROM b', a !== b]];
    return cols(chips('a', L, s.a, { label: 'a =' }), chips('b', L, s.b, { label: 'b =' }))
      + tb(['Biểu thức', 'Kết quả', 'Trong WHERE'], R.map(([e, v]) => [e, lab(v), v === true ? 'Giữ dòng' : 'Loại dòng']), { cls: r => r[1] === 'TRUE' ? 'keep' : r[1] === 'UNKNOWN' ? 'bad' : '' })
      + say('', 'AND trả FALSE ngay khi có một vế FALSE; OR trả TRUE ngay khi có một vế TRUE. Các trường hợp còn lại có NULL đều là UNKNOWN.'); }),
  code: `SELECT * FROM bai_hat WHERE ca_si_id IS NULL;
SELECT ten, COALESCE(luot_nghe, 0) FROM bai_hat;  -- giá trị khác NULL đầu tiên
SELECT tong / NULLIF(so_bai, 0) FROM thong_ke;    -- tránh chia cho 0
SELECT COUNT(*), COUNT(luot_nghe) FROM bai_hat;   -- 12 và 11`,
  steps: ['Dùng IS NULL hoặc IS NOT NULL khi kiểm tra (để tránh so sánh = NULL luôn UNKNOWN).', 'Dùng COALESCE khi hiển thị hoặc tính toán (để thay NULL bằng giá trị mặc định).', 'Dùng IS DISTINCT FROM khi so sánh hai cột có thể NULL (để hai NULL được coi là giống nhau).'],
  facts: ['Hàm gộp bỏ qua NULL, trừ `COUNT(*)`. AVG chia cho số giá trị khác NULL.', 'SUM trên tập rỗng trả về NULL, không phải 0.', 'ORDER BY tăng dần trong PostgreSQL xếp NULL cuối cùng; đổi bằng `NULLS FIRST`. MySQL và SQL Server xếp NULL đầu tiên.', 'GROUP BY và DISTINCT gộp mọi NULL vào một nhóm.'],
  trap: ['NOT IN với danh sách có NULL', '`WHERE id NOT IN (1, NULL)` không trả về dòng nào, vì `id <> NULL` là UNKNOWN. Dùng `NOT EXISTS` (để NULL trong truy vấn con không làm mất toàn bộ kết quả).'],
  quiz: [['Bảng có 12 dòng, một dòng có luot_nghe NULL. COUNT(luot_nghe) trả về?', [['12', 'COUNT(*) mới đếm mọi dòng.'], ['11', 'Đúng. COUNT(cột) bỏ qua NULL.'], ['NULL', 'COUNT luôn trả về một số.']], 1],
    ['FALSE AND NULL cho kết quả gì?', [['FALSE', 'Đúng. Dù vế kia là gì, AND với FALSE vẫn là FALSE.'], ['UNKNOWN', 'Chỉ UNKNOWN khi vế còn lại là TRUE hoặc NULL.'], ['Lỗi kiểu', 'NULL hợp lệ trong biểu thức logic.']], 0]]
});

lesson({ s: 1, id: 'order-by', title: 'ORDER BY và phân trang',
  def: 'ORDER BY là cách duy nhất đảm bảo thứ tự kết quả. Phân trang bằng OFFSET vẫn phải đọc rồi bỏ các dòng phía trước; phân trang bằng khoá (keyset) nhảy thẳng tới vị trí sau dòng cuối của trang trước.',
  viz: viz({ p: 4, m: 'off' }, s => { const N = 40, k = 5, from = (s.p - 1) * k, off = s.m === 'off';
    return chips('m', [['off', 'OFFSET'], ['key', 'Keyset']], s.m)
      + sql(off ? `SELECT id, ten FROM bai_hat\nORDER BY id\nLIMIT 5 OFFSET ${from};` : `SELECT id, ten FROM bai_hat\nWHERE id > ${from}   -- id cuối của trang trước\nORDER BY id\nLIMIT 5;`, [off ? 2 : 1])
      + `<div class="cells">${Array.from({ length: N }, (_, i) => `<span class="${i >= from && i < from + k ? 'keep' : off && i < from ? 'bad' : ''}">${i + 1}</span>`).join('')}</div>`
      + `<div class="bars">${bar('Dòng phải đọc', off ? from + k : k, N, off ? from + k : k, off)}${bar('Dòng trả về', k, N)}</div>`
      + say(`Trang ${s.p}`, off ? `Database đọc ${from + k} dòng rồi bỏ ${from} dòng. Trang càng sâu càng chậm.` : 'Với index trên id, database luôn chỉ đọc 5 dòng dù ở trang nào.'); },
  {}, s => rng('p', 'Trang', 1, 8, s.p)),
  code: `SELECT ten, luot_nghe FROM bai_hat
ORDER BY luot_nghe DESC NULLS LAST, id   -- id phá thế hoà
LIMIT 5;
-- Keyset với hai cột sắp xếp
SELECT ten, luot_nghe, id FROM bai_hat
WHERE (luot_nghe, id) < (450, 108)
ORDER BY luot_nghe DESC, id DESC
LIMIT 5;
-- Cú pháp chuẩn SQL, dùng được ở SQL Server và Oracle
SELECT ten FROM bai_hat ORDER BY id OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY;`,
  steps: ['Sắp theo cột người dùng quan tâm (để kết quả có ý nghĩa).', 'Thêm khoá chính vào cuối ORDER BY (để các dòng bằng nhau luôn có thứ tự cố định).', 'Giữ giá trị sắp xếp của dòng cuối trang (để trang sau bắt đầu đúng chỗ).', 'Tạo index theo đúng thứ tự sắp xếp (để LIMIT dừng sớm, không phải sort cả bảng).'],
  facts: ['ORDER BY dùng được alias vì nó chạy sau SELECT.', 'Keyset không nhảy được tới trang bất kỳ, hợp với cuộn vô hạn và API.', '`DISTINCT ON (ca_si_id)` của PostgreSQL lấy dòng đầu tiên mỗi nhóm theo ORDER BY.'],
  trap: ['Sắp theo cột có giá trị trùng', 'Hai bài cùng 450 lượt nghe có thể đổi chỗ giữa hai lần chạy, khiến một bài xuất hiện ở cả trang 1 và trang 2. Thêm `id` vào ORDER BY (để thứ tự xác định hoàn toàn).'],
  quiz: [['Vì sao OFFSET 100000 chậm?', [['Database phải đọc rồi bỏ 100000 dòng', 'Đúng. OFFSET không nhảy thẳng tới vị trí được.'], ['LIMIT bị vô hiệu khi có OFFSET', 'LIMIT vẫn hoạt động bình thường.'], ['OFFSET khoá cả bảng', 'SELECT không khoá bảng theo cách chặn người khác đọc hay ghi.']], 0],
    ['Cần gì để keyset pagination đúng?', [['Bảng có dưới 1000 dòng', 'Keyset phát huy tác dụng nhất ở bảng lớn.'], ['Dùng COUNT(*) trước', 'Không cần đếm tổng.'], ['Thứ tự sắp xếp là duy nhất cho mỗi dòng', 'Đúng. Nếu trùng, có thể bỏ sót dòng ở ranh giới trang.']], 2]]
});

const K = [[1, 'An'], [2, 'Bình'], [3, 'Chi']], D = [[101, 1, 300], [102, 1, 150], [103, 2, 500], [104, null, 90]];
lesson({ s: 1, id: 'join', title: 'JOIN',
  def: 'JOIN tạo ra dòng mới bằng cách ghép mỗi cặp dòng của hai bảng thoả điều kiện ON. Loại JOIN quyết định số phận của những dòng không tìm được cặp.',
  viz: viz({ m: 'LEFT' }, s => { const kl = s.m === 'LEFT' || s.m === 'FULL', kr = s.m === 'RIGHT' || s.m === 'FULL', x = s.m === 'CROSS';
    let res = [];
    if (x) K.forEach(k => D.forEach(d => res.push([k[1], d[0], d[2]])));
    else { K.forEach(k => { const m = D.filter(d => d[1] === k[0]); m.forEach(d => res.push([k[1], d[0], d[2]])); if (!m.length && kl) res.push([k[1], null, null]); }); if (kr) res.push([null, 104, 90]); }
    const c = (ok, keep) => x || ok ? 'white' : keep ? 'keep' : 'drop';
    return chips('m', [['INNER', 'INNER JOIN'], ['LEFT', 'LEFT JOIN'], ['RIGHT', 'RIGHT JOIN'], ['FULL', 'FULL JOIN'], ['CROSS', 'CROSS JOIN']], s.m)
      + cols(box('blue', 'ca_si (bảng trái)', tb(['id', 'ten'], K, { cls: r => c(D.some(d => d[1] === r[0]), kl) })), box('org', 'bai_hat (bảng phải)', tb(['id', 'ca_si_id', 'luot_nghe'], D, { cls: r => c(r[1] != null, kr) }), true))
      + sql(`SELECT c.ten, b.id, b.luot_nghe\nFROM ca_si c\n${s.m} JOIN bai_hat b${x ? '' : ' ON b.ca_si_id = c.id'};`, [2])
      + say(`Kết quả: ${res.length} dòng`, { INNER: 'Chỉ giữ các cặp khớp. Chi và bài 104 biến mất.', LEFT: 'Giữ mọi ca sĩ. Chi chưa có bài hát nên các cột của bai_hat là NULL.', RIGHT: 'Giữ mọi bài hát. Bài 104 chưa rõ ca sĩ nên cột ten là NULL.', FULL: 'Giữ dòng không khớp của cả hai bảng.', CROSS: 'Ghép mọi dòng trái với mọi dòng phải: 3 × 4 = 12 dòng, không có ON.' }[s.m])
      + tb(['c.ten', 'b.id', 'b.luot_nghe'], res, { cls: r => r[0] == null || r[1] == null ? 'keep' : '' }); }),
  code: `-- Nối ba bảng
SELECT n.ten, b.ten, c.ten
FROM luot_thich t
JOIN nguoi_nghe n ON n.id = t.nguoi_nghe_id
JOIN bai_hat b    ON b.id = t.bai_hat_id
LEFT JOIN ca_si c ON c.id = b.ca_si_id;
-- Self join: bản cover và bản gốc nằm cùng bảng
SELECT cv.ten AS ban_cover, g.ten AS ban_goc
FROM bai_hat cv JOIN bai_hat g ON g.id = cv.goc_id;
-- Anti join: ca sĩ chưa có bài hát
SELECT c.ten FROM ca_si c
LEFT JOIN bai_hat b ON b.ca_si_id = c.id
WHERE b.id IS NULL;`,
  steps: ['Chọn bảng giữ vai trò chính ở FROM (để LEFT JOIN bảo toàn đúng bảng bạn cần).', 'Đặt alias ngắn cho từng bảng (để phân biệt các cột trùng tên như id).', 'Nối khoá ngoại với khoá chính trong ON (để mỗi dòng chỉ ghép với đúng dòng liên quan).', 'Đánh index cho cột khoá ngoại (để database tìm dòng khớp mà không quét cả bảng).'],
  facts: ['Ba thuật toán: nested loop (ít dòng, có index), hash join (bảng lớn, điều kiện bằng), merge join (hai phía đã sắp xếp).', 'JOIN với quan hệ một nhiều nhân số dòng lên. SUM sau hai JOIN một nhiều thường bị tính trùng; hãy gộp từng bảng trước.', 'MySQL không có FULL JOIN; thay bằng LEFT JOIN kết hợp UNION với RIGHT JOIN.'],
  trap: ['LEFT JOIN bị biến thành INNER JOIN', 'Viết `WHERE b.luot_nghe > 200` sau LEFT JOIN sẽ loại luôn ca sĩ chưa có bài hát, vì so sánh với NULL không bao giờ đúng. Chuyển điều kiện vào ON (để chỉ lọc bài hát mà vẫn giữ đủ ca sĩ).'],
  quiz: [['Muốn tìm ca sĩ chưa có bài hát nào, bạn dùng cách nào?', [['INNER JOIN rồi đếm số bài hát bằng 0', 'INNER JOIN đã bỏ ca sĩ không có bài hát, nên không còn dòng nào để đếm.'], ['LEFT JOIN rồi lọc WHERE b.id IS NULL', 'Đúng. LEFT JOIN giữ lại mọi ca sĩ, và ca sĩ chưa có bài hát có b.id là NULL.'], ['LEFT JOIN rồi lọc WHERE b.id = NULL', 'So sánh = NULL cho kết quả UNKNOWN, nên không trả về dòng nào. Phải dùng IS NULL.']], 1],
    ['Bảng A 100 dòng CROSS JOIN bảng B 50 dòng cho bao nhiêu dòng?', [['150', 'Đó là phép cộng, giống UNION ALL.'], ['100', 'CROSS JOIN không giới hạn theo bảng trái.'], ['5000', 'Đúng. Tích Descartes: 100 × 50.']], 2]]
});

const G = [['An', 'Pop', 300], ['An', 'Ballad', 150], ['Bình', 'Rock', 500], ['Bình', 'Ballad', 700], ['Chi', 'Pop', 450], ['Chi', 'Jazz', 120], ['An', 'Pop', 450]];
lesson({ s: 1, id: 'group-by', title: 'GROUP BY và HAVING',
  def: 'GROUP BY chia các dòng thành nhóm có cùng giá trị ở cột gom, rồi mỗi nhóm rút lại thành một dòng. HAVING lọc các nhóm sau khi hàm gộp đã tính xong.',
  viz: viz({ g: 'the_loai', f: 'SUM', h: 400 }, s => { const k = s.g === 'ca_si' ? 0 : 1, m = new Map();
    G.forEach(r => m.set(r[k], [...(m.get(r[k]) || []), r]));
    const F = { SUM: a => a.reduce((x, y) => x + y, 0), COUNT: a => a.length, AVG: a => Math.round(a.reduce((x, y) => x + y, 0) / a.length), MAX: a => Math.max(...a) }[s.f];
    const lim = s.f === 'COUNT' ? 1 : s.h, R = [...m].map(([n, a]) => [n, a.map(r => r[2]).join(', '), F(a.map(r => r[2]))]);
    return chips('g', [['the_loai', 'Gom theo the_loai'], ['ca_si', 'Gom theo ca_si']], s.g) + chips('f', ['SUM', 'COUNT', 'AVG', 'MAX'], s.f)
      + sql(`SELECT ${s.g}, ${s.f}(luot_nghe)\nFROM bai_hat\nGROUP BY ${s.g}\nHAVING ${s.f}(luot_nghe) > ${lim};`, [2, 3])
      + tb([s.g, 'luot_nghe trong nhóm', s.f + '(luot_nghe)'], R, { cls: r => r[2] > lim ? 'keep' : 'drop' })
      + say(`${G.length} dòng thành ${R.length} nhóm, HAVING giữ ${R.filter(r => r[2] > lim).length} nhóm`, s.f === 'COUNT' ? 'Với COUNT, ngưỡng cố định là 1 (để chỉ giữ nhóm có từ hai bài).' : 'Kéo thanh trượt để đổi ngưỡng của HAVING.'); },
  {}, s => rng('h', 'Ngưỡng HAVING', 0, 900, s.h, 50)),
  code: `SELECT the_loai,
       COUNT(*)                                   AS so_bai,
       COUNT(DISTINCT ca_si_id)                   AS so_ca_si,
       SUM(luot_nghe) FILTER (WHERE nam >= 2023)  AS nghe_moi,
       STRING_AGG(ten, ', ' ORDER BY ten)         AS danh_sach
FROM bai_hat
WHERE luot_nghe IS NOT NULL
GROUP BY the_loai
HAVING COUNT(*) >= 2;
-- Thêm dòng tổng chung
SELECT the_loai, SUM(luot_nghe) FROM bai_hat GROUP BY ROLLUP (the_loai);`,
  steps: ['Lọc dòng thừa bằng WHERE (để giảm dữ liệu trước khi gom).', 'Chọn cột GROUP BY đúng mức chi tiết cần báo cáo (để mỗi dòng kết quả là một nhóm mong muốn).', 'Tính hàm gộp trong SELECT (để rút mỗi nhóm về một giá trị).', 'Lọc nhóm bằng HAVING (để so sánh trên kết quả hàm gộp).'],
  facts: ['Mọi cột trong SELECT phải nằm trong GROUP BY hoặc trong hàm gộp. PostgreSQL cho phép ngoại lệ khi bạn gom theo khoá chính của bảng.', 'Không có GROUP BY thì cả bảng là một nhóm, luôn trả về đúng một dòng.', '`GROUPING SETS`, `ROLLUP`, `CUBE` tính nhiều mức gộp trong một câu.'],
  trap: ['Lọc bằng HAVING thứ đáng lẽ thuộc WHERE', "`HAVING the_loai = 'Pop'` cho kết quả đúng nhưng database có thể phải gom mọi thể loại trước. Đặt điều kiện trên cột thường vào WHERE (để bỏ dòng trước khi gom)."],
  quiz: [['Điều kiện `SUM(luot_nghe) > 500` đặt ở đâu?', [['WHERE', 'WHERE chạy trước khi gom nhóm nên chưa có SUM.'], ['HAVING', 'Đúng. HAVING chạy sau khi hàm gộp tính xong.'], ['ON', 'ON chỉ ghép dòng khi JOIN.']], 1],
    ['`SELECT ca_si_id, ten, COUNT(*) FROM bai_hat GROUP BY ca_si_id` sai ở đâu?', [['ten không nằm trong GROUP BY hay hàm gộp', 'Đúng. Một nhóm có nhiều ten, database không biết lấy giá trị nào.'], ['COUNT(*) cần DISTINCT', 'COUNT(*) hợp lệ.'], ['Thiếu HAVING', 'HAVING không bắt buộc.']], 0]]
});

const SQ = [['Mưa đầu hạ', 'Pop', 300], ['Nắng mới', 'Pop', 450], ['Phố cũ', 'Ballad', 150], ['Đêm trắng', 'Ballad', 700]];
const avg = g => { const a = SQ.filter(r => r[1] === g).map(r => r[2]); return a.reduce((x, y) => x + y, 0) / a.length; };
lesson({ s: 1, id: 'subquery', title: 'Subquery',
  def: 'Subquery là câu SELECT nằm trong câu lệnh khác. Subquery độc lập chỉ cần tính một lần; subquery tương quan tham chiếu dòng của truy vấn ngoài nên về logic được tính lại cho từng dòng.',
  viz: flow([['cor', 'Tương quan', SQ.map((r, i) => ({ t: `Dòng ${i + 1}: ${r[0]}`, p: `Truy vấn trong nhận b.the_loai = '${r[1]}', tính trung bình ${avg(r[1])}. So sánh ${r[2]} > ${avg(r[1])} là ${r[2] > avg(r[1]) ? 'TRUE nên giữ dòng' : 'FALSE nên bỏ dòng'}.`,
    h: sql(`SELECT ten FROM bai_hat b\nWHERE luot_nghe > (\n  SELECT AVG(luot_nghe) FROM bai_hat\n  WHERE the_loai = b.the_loai   -- '${r[1]}'\n);`, [3]) + tb(['ten', 'the_loai', 'luot_nghe', 'AVG cùng thể loại'], SQ.map((x, k) => [...x, k <= i ? avg(x[1]) : '…']), { cls: (x, k) => k < i ? (x[2] > avg(x[1]) ? 'keep' : 'drop') : k === i ? 'sel' : '' }) }))],
  ['ind', 'Độc lập', [{ t: 'Tính truy vấn trong một lần', p: 'Trung bình của cả bảng là 400. Kết quả này không phụ thuộc dòng nào ở ngoài.', h: sql('SELECT ten FROM bai_hat\nWHERE luot_nghe > (\n  SELECT AVG(luot_nghe) FROM bai_hat\n);', [2]) + tb(['ten', 'the_loai', 'luot_nghe'], SQ) },
    { t: 'So từng dòng với 400', p: 'Mọi dòng dùng chung một giá trị.', h: sql('SELECT ten FROM bai_hat\nWHERE luot_nghe > 400;', [1]) + tb(['ten', 'the_loai', 'luot_nghe'], SQ, { cls: r => r[2] > 400 ? 'keep' : 'drop' }) }]]]),
  code: `-- EXISTS dừng ngay khi tìm thấy một dòng
SELECT c.ten FROM ca_si c
WHERE EXISTS (SELECT 1 FROM bai_hat b WHERE b.ca_si_id = c.id);
-- Bảng dẫn xuất trong FROM
SELECT t.the_loai, t.tong FROM (
  SELECT the_loai, SUM(luot_nghe) AS tong FROM bai_hat GROUP BY the_loai
) t WHERE t.tong > 500;
-- LATERAL: hai bài nghe nhiều nhất của mỗi ca sĩ
SELECT c.ten, x.ten FROM ca_si c
CROSS JOIN LATERAL (
  SELECT ten FROM bai_hat b WHERE b.ca_si_id = c.id
  ORDER BY luot_nghe DESC NULLS LAST LIMIT 2
) x;`,
  steps: ['Viết và chạy riêng truy vấn trong (để chắc nó trả đúng số dòng, số cột).', 'Dùng EXISTS khi chỉ cần biết có hay không (để database dừng sớm).', 'Dùng NOT EXISTS thay NOT IN (để không bị NULL làm mất kết quả).', 'Chuyển subquery tương quan sang JOIN hoặc window function khi bảng lớn (để tránh tính lặp).'],
  facts: ['Subquery vô hướng trả về hơn một dòng sẽ báo lỗi; trả về 0 dòng thì thành NULL.', 'Planner PostgreSQL thường biến IN và EXISTS thành semi join, tốc độ như nhau.', 'Bảng dẫn xuất trong FROM cần alias ở nhiều hệ; PostgreSQL 16 trở lên cho phép bỏ.'],
  trap: ['Dùng = với subquery trả nhiều dòng', '`WHERE ca_si_id = (SELECT id FROM ca_si WHERE quoc_gia = \'Việt Nam\')` chạy được khi chỉ có một ca sĩ và lỗi khi có người thứ hai. Dùng `IN` (để chấp nhận nhiều giá trị).'],
  quiz: [['Dấu hiệu nào cho biết subquery là tương quan?', [['Nó nằm trong mệnh đề FROM', 'Vị trí không quyết định tính tương quan.'], ['Nó dùng hàm gộp', 'Subquery độc lập cũng dùng hàm gộp được.'], ['Nó tham chiếu cột của truy vấn ngoài', 'Đúng. Vì vậy kết quả thay đổi theo từng dòng ngoài.']], 2],
    ['Subquery trong NOT IN có thể trả NULL. Nên đổi thành gì?', [['NOT EXISTS', 'Đúng. NOT EXISTS chỉ quan tâm có dòng khớp hay không.'], ['<> ALL', '<> ALL hoạt động giống NOT IN và cũng gặp lỗi với NULL.'], ['LEFT JOIN không có WHERE', 'Thiếu điều kiện IS NULL thì không loại được dòng nào.']], 0]]
});

const PL = [[1, 'Của tôi', null], [2, 'Tập trung', 1], [3, 'Đêm khuya', 1], [4, 'Jazz chậm', 3], [5, 'Không lời', 2], [6, 'Piano', 5]];
const RQ = `WITH RECURSIVE cay AS (
  SELECT id, ten, 1 AS cap FROM playlist
  WHERE cha_id IS NULL
  UNION ALL
  SELECT p.id, p.ten, c.cap + 1
  FROM playlist p JOIN cay c ON p.cha_id = c.id
)
SELECT * FROM cay;`;
const LV = [[1], [2, 3], [4, 5], [6], []];
lesson({ s: 1, id: 'cte', title: 'CTE và đệ quy',
  def: 'CTE (WITH) đặt tên cho một kết quả trung gian dùng trong phạm vi một câu lệnh. CTE đệ quy chạy phần gốc một lần, rồi lặp phần đệ quy trên các dòng vừa sinh ra cho đến khi không còn dòng mới.',
  viz: flow(LV.map((ids, i) => ({ t: i === 0 ? 'Phần gốc' : ids.length ? `Lần lặp ${i}` : 'Dừng', p: i === 0 ? 'Lấy playlist không có cha (để có điểm xuất phát).' : ids.length ? `Tìm playlist có cha nằm trong các dòng vừa sinh ở lần trước, được ${ids.length} dòng.` : 'Không playlist nào nhận Piano làm cha, nên lần lặp này trả 0 dòng và CTE kết thúc.',
    h: sql(RQ, i === 0 ? [1, 2] : ids.length ? [4, 5] : [7]) + cols(box('blue', 'playlist', tb(['id', 'ten', 'cha_id'], PL, { cls: r => ids.includes(r[0]) ? 'keep' : '' })), box('', 'Kết quả tích luỹ', tb(['id', 'ten', 'cap'], LV.slice(0, i + 1).flatMap((l, k) => l.map(id => [id, PL.find(p => p[0] === id)[1], k + 1])), { cls: r => ids.includes(r[0]) ? 'keep' : '' }))) }))),
  code: `-- CTE thường: chia truy vấn dài thành từng bước có tên
WITH tong AS (
  SELECT ca_si_id, SUM(luot_nghe) AS t FROM bai_hat GROUP BY ca_si_id
), tb AS (
  SELECT AVG(t) AS a FROM tong
)
SELECT c.ten, tong.t FROM tong
JOIN ca_si c ON c.id = tong.ca_si_id
WHERE tong.t > (SELECT a FROM tb);
-- CTE ghi dữ liệu: xoá và lưu lại trong cùng câu lệnh
WITH xoa AS (DELETE FROM bai_hat WHERE nam < 2000 RETURNING *)
SELECT COUNT(*) FROM xoa;`,
  steps: ['Viết phần gốc trả về dòng xuất phát (để có dữ liệu cho lần lặp đầu).', 'Nối bằng UNION ALL (để thêm dòng mới vào kết quả).', 'Viết phần đệ quy JOIN bảng với chính CTE (để đi tiếp một cấp).', 'Thêm giới hạn độ sâu nếu dữ liệu có thể vòng lặp (để truy vấn chắc chắn dừng).'],
  facts: ['Từ PostgreSQL 12, CTE dùng một lần và không có tác dụng phụ được gộp vào truy vấn chính. Ép tính riêng bằng `AS MATERIALIZED`.', 'Dùng `UNION` thay `UNION ALL` để bỏ dòng trùng, giúp dừng khi đồ thị có chu trình.', 'SQL Server viết CTE đệ quy không có từ khoá RECURSIVE.'],
  trap: ['Đệ quy không có điểm dừng', 'Nếu playlist A là cha của B và B là cha của A, UNION ALL lặp mãi. Thêm `WHERE cap < 50` hoặc mệnh đề `CYCLE` (để chặn chu trình).'],
  quiz: [['CTE đệ quy dừng khi nào?', [['Sau đúng 100 lần lặp', 'SQL Server mặc định giới hạn 100, còn PostgreSQL không có giới hạn này.'], ['Khi phần đệ quy không trả thêm dòng nào', 'Đúng.'], ['Khi gặp NULL đầu tiên', 'NULL không làm đệ quy dừng.']], 1],
    ['Mỗi lần lặp, phần đệ quy đọc gì từ CTE?', [['Chỉ các dòng sinh ở lần lặp ngay trước', 'Đúng. Đó là working table.'], ['Toàn bộ kết quả tích luỹ', 'Kết quả tích luỹ được giữ riêng để trả về cuối cùng.'], ['Chỉ phần gốc', 'Chỉ lần lặp đầu tiên mới đọc phần gốc.']], 0]]
});

const W = [['Nắng mới', 'Pop', 450], ['Về nhà', 'Pop', 450], ['Mưa đầu hạ', 'Pop', 300], ['Đêm trắng', 'Ballad', 700], ['Phố cũ', 'Ballad', 150]];
lesson({ s: 1, id: 'window', title: 'Window function',
  def: 'Window function tính giá trị cho mỗi dòng dựa trên một tập dòng liên quan (cửa sổ) và giữ nguyên số dòng. PARTITION BY chia cửa sổ, ORDER BY xác định thứ tự, khung (frame) giới hạn những dòng được tính.',
  viz: viz({ f: 'RANK', i: 2 }, s => { const val = (i, f) => { const p = W.map((r, k) => k).filter(k => W[k][1] === W[i][1]), at = p.indexOf(i), v = p.map(k => W[k][2]);
      return { ROW_NUMBER: at + 1, RANK: v.findIndex(x => x === W[i][2]) + 1, DENSE_RANK: new Set(v.slice(0, at + 1)).size, SUM: v.slice(0, at + 1).reduce((a, b) => a + b, 0), LAG: at ? v[at - 1] : null, AVG: Math.round(v.reduce((a, b) => a + b, 0) / v.length) }[f]; };
    const T = { ROW_NUMBER: ['ROW_NUMBER()', 'Đánh số liên tục, dòng bằng nhau vẫn khác số.'], RANK: ['RANK()', 'Dòng bằng nhau cùng hạng, hạng sau bị nhảy: 1, 1, 3.'], DENSE_RANK: ['DENSE_RANK()', 'Dòng bằng nhau cùng hạng, hạng sau không nhảy: 1, 1, 2.'], SUM: ['SUM(luot_nghe)', 'Tổng luỹ kế: cộng từ đầu nhóm đến dòng hiện tại.'], LAG: ['LAG(luot_nghe)', 'Lấy giá trị của dòng ngay trước; dòng đầu nhóm là NULL.'], AVG: ['AVG(luot_nghe)', 'Không có ORDER BY nên khung là cả nhóm.'] }[s.f];
    const i = +s.i, inF = k => W[k][1] === W[i][1] && (s.f === 'AVG' ? true : s.f === 'LAG' ? k === i - 1 : k <= i);
    return chips('f', ['ROW_NUMBER', 'RANK', 'DENSE_RANK', 'SUM', 'LAG', 'AVG'], s.f)
      + sql(`SELECT ten, the_loai, luot_nghe,\n       ${T[0]} OVER (\n         PARTITION BY the_loai${s.f === 'AVG' ? '' : `\n         ORDER BY luot_nghe DESC${s.f === 'SUM' ? '\n         ROWS UNBOUNDED PRECEDING' : ''}`}\n       ) AS kq\nFROM bai_hat;`, s.f === 'AVG' ? [1, 2] : s.f === 'SUM' ? [1, 2, 3, 4] : [1, 2, 3])
      + tb(['ten', 'the_loai', 'luot_nghe', 'kq'], W.map((r, k) => [...r, val(k, s.f)]), { cls: (r, k) => k === i ? 'sel' : inF(k) ? 'keep' : '', attr: (r, k) => `data-a="i" data-v="${k}" tabindex="0"` })
      + say(`Dòng đang chọn: ${W[i][0]}`, T[1] + ' Nền xanh lá là các dòng góp vào kết quả. Bấm dòng khác để xem.'); }),
  code: `-- Bài nghe nhiều nhất mỗi thể loại
SELECT * FROM (
  SELECT ten, the_loai, luot_nghe,
         ROW_NUMBER() OVER (PARTITION BY the_loai
                            ORDER BY luot_nghe DESC NULLS LAST, id) AS stt
  FROM bai_hat
) t WHERE stt = 1;
-- Phần trăm trên tổng, trung bình trượt 3 dòng
SELECT ten,
  ROUND(100.0 * luot_nghe / SUM(luot_nghe) OVER (), 1) AS phan_tram,
  AVG(luot_nghe) OVER (ORDER BY nam, id
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)          AS tb_truot
FROM bai_hat;`,
  steps: ['Chọn PARTITION BY (để xác định phép tính bắt đầu lại ở đâu).', 'Chọn ORDER BY trong OVER (để xếp hạng hoặc cộng dồn theo đúng thứ tự).', 'Ghi rõ ROWS BETWEEN khi cộng dồn (để dòng bằng nhau không bị gộp chung khung).', 'Bọc trong subquery hoặc CTE rồi lọc ở ngoài (để dùng được kết quả trong WHERE).'],
  facts: ['Window function chạy sau WHERE, GROUP BY, HAVING và trước ORDER BY cuối câu.', 'Khi có ORDER BY, khung mặc định là `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, gồm cả các dòng bằng dòng hiện tại.', 'LAST_VALUE thường trả giá trị lạ vì khung mặc định kết thúc ở dòng hiện tại.'],
  trap: ['Dùng window function trong WHERE', '`WHERE ROW_NUMBER() OVER (...) = 1` báo lỗi vì WHERE chạy trước. Bọc truy vấn vào CTE rồi lọc bên ngoài (để giá trị đã được tính xong).'],
  quiz: [['Điểm 90, 90, 80. RANK và DENSE_RANK của 80 là?', [['2 và 3', 'Ngược lại: RANK mới nhảy số.'], ['3 và 2', 'Đúng. RANK nhảy qua hạng 2, DENSE_RANK thì không.'], ['3 và 3', 'DENSE_RANK không để trống hạng.']], 1],
    ['Khác biệt chính giữa window function và GROUP BY?', [['Window function giữ nguyên số dòng', 'Đúng. GROUP BY rút mỗi nhóm về một dòng.'], ['Window function không dùng được SUM', 'SUM, AVG, COUNT đều dùng được với OVER.'], ['GROUP BY không lọc được', 'GROUP BY lọc nhóm bằng HAVING.']], 0]]
});

const S1 = ['An', 'Bình', 'Bình', 'Chi'], S2 = ['Bình', 'Chi', 'Dương'];
lesson({ s: 1, id: 'tap-hop', title: 'UNION, INTERSECT, EXCEPT',
  def: 'Toán tử tập hợp ghép kết quả của hai câu SELECT theo chiều dọc. Hai câu phải có cùng số cột và kiểu tương thích. Trừ các bản ALL, kết quả được loại dòng trùng.',
  viz: viz({ m: 'UNION' }, s => { const u = a => [...new Set(a)]; const R = { UNION: u([...S1, ...S2]), 'UNION ALL': [...S1, ...S2], INTERSECT: u(S1).filter(x => S2.includes(x)), EXCEPT: u(S1).filter(x => !S2.includes(x)) }[s.m];
    return chips('m', ['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'], s.m)
      + sql(`SELECT ten FROM ca_si_pop\n${s.m}\nSELECT ten FROM ca_si_rock;`, [1])
      + cols(box('blue', 'ca_si_pop', tb(['ten'], S1.map(x => [x]), { cls: r => R.includes(r[0]) ? 'white' : 'drop' })), box('org', 'ca_si_rock', tb(['ten'], S2.map(x => [x]), { cls: r => R.includes(r[0]) && s.m !== 'EXCEPT' ? 'white' : 'drop' })), box('mint', `Kết quả: ${R.length} dòng`, tb(['ten'], R.map(x => [x]))))
      + say('', { UNION: 'Gộp hai danh sách rồi loại trùng.', 'UNION ALL': 'Nối nguyên hai danh sách, giữ cả dòng trùng. Nhanh hơn vì không phải kiểm tra trùng.', INTERSECT: 'Chỉ giữ giá trị có ở cả hai phía.', EXCEPT: 'Lấy giá trị phía trên không có ở phía dưới. Đổi chỗ hai câu sẽ ra kết quả khác.' }[s.m]); }),
  code: `SELECT ten, 'ca sĩ' AS loai FROM ca_si
UNION ALL
SELECT ten, 'người nghe' FROM nguoi_nghe
ORDER BY ten;        -- áp dụng cho cả kết quả
-- So sánh hai bảng: hai chiều đều rỗng nghĩa là giống nhau
(SELECT * FROM a EXCEPT SELECT * FROM b)
UNION ALL
(SELECT * FROM b EXCEPT SELECT * FROM a);`,
  steps: ['Cho hai câu cùng số cột, cùng thứ tự (để giá trị ghép đúng cột).', 'Dùng UNION ALL khi biết chắc không trùng hoặc cần giữ trùng (để bỏ bước loại trùng tốn thời gian).', 'Đặt ORDER BY ở cuối cùng (để sắp cả kết quả gộp).'],
  facts: ['Tên cột kết quả lấy từ câu SELECT đầu tiên.', 'INTERSECT được ưu tiên trước UNION và EXCEPT.', 'Toán tử tập hợp coi hai NULL là giống nhau, khác với phép =.', 'Oracle dùng `MINUS` thay cho EXCEPT ở các bản cũ.'],
  trap: ['Dùng UNION theo thói quen', 'UNION âm thầm bỏ dòng trùng, làm tổng tính ra bị thiếu, và còn tốn công loại trùng. Chỉ dùng UNION khi thật sự cần kết quả duy nhất.'],
  quiz: [['A có 1, 1, 2. B có 2, 3. `A UNION ALL B` có mấy dòng?', [['3', 'Đó là UNION: 1, 2, 3.'], ['5', 'Đúng. Giữ nguyên tất cả.'], ['4', 'UNION ALL không loại dòng nào.']], 1],
    ['Tìm người nghe chưa thích bài nào bằng toán tử tập hợp?', [['INTERSECT', 'INTERSECT cho người có ở cả hai danh sách, tức là đã thích.'], ['UNION', 'UNION gộp cả hai danh sách.'], ['EXCEPT', 'Đúng. Lấy mọi người nghe trừ đi người có trong luot_thich.']], 2]]
});
}
