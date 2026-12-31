// Chặng 1: Nền tảng
{
const CS = [[1, 'An', 'Việt Nam'], [2, 'Bình', 'Việt Nam'], [3, 'Chi', 'Hàn Quốc']];
const BH = [[101, 'Mưa đầu hạ', 1, 300], [102, 'Phố cũ', 1, 150], [103, 'Gió biển', 2, 500]];

lesson({ s: 0, id: 'quan-he', title: 'Mô hình quan hệ',
  def: 'Mô hình quan hệ lưu dữ liệu trong các quan hệ (bảng). Mỗi quan hệ là một tập các bộ (dòng), mỗi bộ có giá trị cho từng thuộc tính (cột) thuộc một miền giá trị xác định. Các bảng liên kết với nhau bằng giá trị khoá, không bằng con trỏ.',
  viz: viz({ m: 'pk' }, s => {
    const T = {
      row: ['Dòng (tuple)', 'Một dòng mô tả một thực thể, ở đây là ca sĩ Bình. Thứ tự dòng trong bảng không có ý nghĩa, nên muốn có thứ tự phải dùng `ORDER BY`.'],
      col: ['Cột (attribute)', 'Mọi giá trị trong một cột có cùng kiểu dữ liệu. Cột `ten` của ca_si chỉ chứa văn bản.'],
      pk: ['Khoá chính (primary key)', 'Cột `id` xác định duy nhất từng dòng: không trùng và không NULL.'],
      fk: ['Khoá ngoại (foreign key)', '`bai_hat.ca_si_id` chỉ được chứa giá trị có thật trong `ca_si.id`. Bài 101 và 102 đều trỏ về ca sĩ 1.']
    }[s.m];
    return chips('m', [['row', 'Dòng'], ['col', 'Cột'], ['pk', 'Khoá chính'], ['fk', 'Khoá ngoại']], s.m)
      + cols(box('blue', 'ca_si', tb(['id', 'ten', 'quoc_gia'], CS, {
        cls: r => s.m === 'row' && r[0] === 2 ? 'keep' : '',
        cell: (v, k, r) => (s.m === 'col' && k === 1) || (s.m === 'pk' && k === 0) || (s.m === 'fk' && k === 0 && r[0] === 1) ? 'keep' : '' })),
        box('org', 'bai_hat', tb(['id', 'ten', 'ca_si_id', 'luot_nghe'], BH, {
          cell: (v, k, r) => (s.m === 'pk' && k === 0) || (s.m === 'fk' && k === 2 && r[2] === 1) ? 'keep' : '' }), true))
      + say(...T);
  }),
  code: `-- Đọc cấu trúc bảng trong PostgreSQL
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'bai_hat';`,
  steps: ['Tìm các thực thể trong bài toán (để biết cần những bảng nào).', 'Liệt kê thuộc tính của từng thực thể (để biết mỗi bảng có những cột nào).', 'Chọn khoá chính cho mỗi bảng (để mỗi dòng luôn được nhận diện chính xác).', 'Thêm khoá ngoại giữa các bảng liên quan (để database chặn tham chiếu tới dòng không tồn tại).'],
  facts: ['Quan hệ trong lý thuyết là tập hợp nên không có dòng trùng. Bảng SQL cho phép trùng nếu bạn không khai báo khoá.', 'SQL là ngôn ngữ khai báo: bạn mô tả kết quả cần lấy, còn planner chọn cách lấy.', 'Nhóm lệnh: DDL (CREATE, ALTER, DROP), DML (INSERT, UPDATE, DELETE), DQL (SELECT), DCL (GRANT, REVOKE), TCL (COMMIT, ROLLBACK).'],
  trap: ['Dựa vào thứ tự dòng “tự nhiên”', 'Chạy `SELECT * FROM bai_hat` thấy đúng thứ tự id không có nghĩa là lần sau vẫn vậy. Sau UPDATE hoặc khi planner đổi cách quét, thứ tự có thể khác. Luôn viết `ORDER BY` (để thứ tự được đảm bảo).'],
  quiz: [['Khoá ngoại dùng để làm gì?', [['Tăng tốc mọi truy vấn trên bảng con', 'PostgreSQL không tự tạo index cho cột khoá ngoại, nên khoá ngoại không tự làm truy vấn nhanh hơn.'], ['Đảm bảo giá trị tham chiếu có thật ở bảng cha', 'Đúng. Đây là ràng buộc toàn vẹn tham chiếu.'], ['Đảm bảo giá trị không trùng trong bảng con', 'Không trùng là việc của UNIQUE hoặc khoá chính. Khoá ngoại vẫn được lặp lại.']], 1],
    ['Câu nào đúng về SQL?', [['Bạn mô tả kết quả, planner chọn cách thực hiện', 'Đúng. SQL là ngôn ngữ khai báo.'], ['Bạn phải chỉ định index cần dùng trong câu lệnh', 'Không cần. Planner tự chọn index dựa trên thống kê.'], ['Câu lệnh luôn chạy đúng thứ tự viết từ trên xuống', 'Không. Về mặt logic, FROM và WHERE được xử lý trước SELECT.']], 0]]
});

const TYPES = {
  int: ['integer', 'Số nguyên 4 byte, từ -2.147.483.648 đến 2.147.483.647. Dùng `bigint` (8 byte) cho id của bảng lớn (để không hết số).', [["'007'", '7', 'mất số 0 đầu'], ['2147483648', 'Lỗi: integer out of range', 'vượt giới hạn'], ['7 / 2', '3', 'chia nguyên, bỏ phần dư']]],
  num: ['numeric', 'Số thập phân chính xác, chậm hơn số dấu phẩy động. Dùng cho tiền và mọi số cần cộng đúng tuyệt đối.', [['0.1 + 0.2', '0.3', 'chính xác'], ['19.999 vào numeric(5,2)', '20.00', 'làm tròn 2 chữ số'], ['1234.5 vào numeric(5,2)', 'Lỗi: numeric field overflow', 'tối đa 3 chữ số phần nguyên']]],
  dbl: ['double precision', 'Số dấu phẩy động 8 byte, nhanh nhưng chỉ gần đúng. Hợp với số đo, thống kê; không dùng cho tiền.', [['0.1 + 0.2', '0.30000000000000004', 'sai số nhị phân'], ['0.1 + 0.2 = 0.3', 'false', 'không so sánh bằng ='], ['1e300 * 10', '1e+301', 'miền giá trị rất rộng']]],
  txt: ['text, varchar(n)', 'Trong PostgreSQL, `text` và `varchar` nhanh như nhau. `varchar(n)` chỉ thêm giới hạn độ dài.', [["'Ballad' vào varchar(5)", 'Lỗi: value too long', '6 ký tự'], ["'007' vào text", '007', 'giữ nguyên số 0 đầu'], ["'Pop' = 'pop'", 'false', 'phân biệt hoa thường']]],
  tz: ['timestamptz', 'Lưu một thời điểm tuyệt đối (quy về UTC) và hiển thị theo múi giờ của phiên. `timestamp` không có múi giờ nên dễ hiểu sai khi server đổi vùng.', [["'2026-12-30 23:00+07'", '2026-12-30 16:00:00+00', 'phiên đặt giờ UTC'], ['cùng giá trị, phiên giờ Việt Nam', '2026-12-30 23:00:00+07', 'vẫn là một thời điểm'], ["date '2026-01-31' + interval '1 month'", '2026-02-28 00:00:00', 'cắt về cuối tháng']]],
  oth: ['boolean, uuid, jsonb', '`boolean` có ba trạng thái: true, false, NULL. `uuid` tạo được ở nhiều máy mà không trùng. `jsonb` lưu JSON dạng nhị phân và đánh được index GIN.', [["'yes'::boolean", 'true', 'nhận nhiều cách viết'], ["'{\"a\":1}'::jsonb -> 'a'", '1', 'lấy giá trị theo khoá'], ["'{\"a\":1}'::jsonb @> '{\"a\":1}'", 'true', 'kiểm tra chứa']]]
};
lesson({ s: 0, id: 'kieu-du-lieu', title: 'Kiểu dữ liệu',
  def: 'Kiểu dữ liệu xác định miền giá trị, dung lượng và các phép toán hợp lệ của một cột. Chọn đúng kiểu để database tự từ chối giá trị sai và so sánh, sắp xếp đúng.',
  viz: viz({ m: 'num' }, s => { const [n, d, r] = TYPES[s.m];
    return chips('m', Object.entries(TYPES).map(([k, v]) => [k, v[0]]), s.m) + say(n, d)
      + tb(['Giá trị đưa vào', 'PostgreSQL trả về', 'Ghi chú'], r, { cell: (v, k) => k === 1 ? (String(v).startsWith('Lỗi') ? 'bad' : 'keep') : '' }); }),
  code: `CREATE TABLE luot_phat (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  bai_hat_id  integer      NOT NULL,
  phat_luc    timestamptz  NOT NULL DEFAULT now(),
  thiet_bi    text,
  thong_tin   jsonb
);
-- Ép kiểu: hai cách viết tương đương
SELECT '42'::integer, CAST('42' AS integer);`,
  steps: ['Xác định miền giá trị thật của dữ liệu (để loại các kiểu không chứa đủ).', 'Dùng numeric cho tiền (để phép cộng không có sai số).', 'Dùng timestamptz cho thời điểm (để dữ liệu đúng khi người dùng ở nhiều múi giờ).', 'Giữ mã có số 0 đầu, số điện thoại ở dạng text (để không mất ký tự).'],
  facts: ['Nên dùng `GENERATED ALWAYS AS IDENTITY` thay cho `serial` vì đây là cú pháp chuẩn SQL.', 'So sánh cột với giá trị khác kiểu có thể khiến index không dùng được.', 'MySQL có `TINYINT(1)` thay cho boolean; SQL Server dùng `BIT` và `NVARCHAR` cho Unicode.'],
  trap: ['Lưu tiền bằng số dấu phẩy động', 'Cộng nhiều giá trị `double precision` sẽ tích luỹ sai số, tổng lệch vài đồng và phép so sánh bằng trả về false. Dùng `numeric(12,2)` hoặc lưu số nguyên theo đơn vị nhỏ nhất.'],
  quiz: [['Cột lưu giá vé cần cộng chính xác nên dùng kiểu nào?', [['real', 'real là số dấu phẩy động, chỉ gần đúng.'], ['numeric(12,2)', 'Đúng. numeric tính chính xác theo hệ thập phân.'], ['text', 'text không cộng được nếu không ép kiểu, và chấp nhận cả giá trị không phải số.']], 1],
    ['`SELECT 7 / 2` trong PostgreSQL trả về gì?', [['3.5', 'Cả hai toán hạng là số nguyên nên kết quả cũng nguyên. Muốn 3.5 phải viết 7 / 2.0.'], ['4', 'Phép chia nguyên cắt bỏ phần dư, không làm tròn lên.'], ['3', 'Đúng. Chia hai số nguyên cho ra số nguyên.']], 2]]
});

const TRY = { ok: ['(104, \'Đêm trắng\', 2, 700)', -1, 'Dòng hợp lệ, được ghi vào bảng.'], nn: ['(104, NULL, 2, 700)', 0, 'null value in column "ten" violates not-null constraint'], ck: ['(104, \'Đêm trắng\', 2, -5)', 1, 'new row violates check constraint "bai_hat_luot_nghe_check"'], uq: ['(103, \'Đêm trắng\', 2, 700)', 2, 'duplicate key value violates unique constraint "bai_hat_pkey"'], fk: ['(104, \'Đêm trắng\', 9, 700)', 3, 'insert on table "bai_hat" violates foreign key constraint'] };
lesson({ s: 0, id: 'rang-buoc', title: 'Bảng và ràng buộc',
  def: 'Ràng buộc (constraint) là điều kiện database kiểm tra ở mỗi lần ghi. Dòng vi phạm bị từ chối và cả câu lệnh thất bại, bất kể dữ liệu đến từ ứng dụng nào.',
  viz: viz({ m: 'ok' }, s => { const [v, bad, msg] = TRY[s.m]; const C = [['NOT NULL', 'ten phải có giá trị'], ['CHECK', 'luot_nghe >= 0'], ['PRIMARY KEY', 'id không trùng'], ['FOREIGN KEY', 'ca_si_id có trong ca_si']];
    return chips('m', [['ok', 'Dòng hợp lệ'], ['nn', 'Thiếu tên'], ['ck', 'Lượt nghe âm'], ['uq', 'Trùng id'], ['fk', 'Ca sĩ số 9']], s.m)
      + sql(`INSERT INTO bai_hat (id, ten, ca_si_id, luot_nghe)\nVALUES ${v};`, bad < 0 ? [1] : [], bad >= 0 ? [1] : [])
      + tb(['Ràng buộc', 'Điều kiện', 'Kết quả'], C.map((c, i) => [...c, bad < 0 || i < bad ? 'Qua' : i === bad ? 'Vi phạm' : 'Chưa xét tới']), { cls: (r, i) => bad < 0 || i < bad ? 'keep' : i === bad ? 'bad' : 'drop' })
      + say(bad < 0 ? 'Ghi thành công' : 'PostgreSQL từ chối', msg); }),
  code: `CREATE TABLE bai_hat (
  id         integer PRIMARY KEY,
  ten        text    NOT NULL,
  ca_si_id   integer REFERENCES ca_si (id),
  luot_nghe  integer NOT NULL DEFAULT 0 CHECK (luot_nghe >= 0),
  UNIQUE (ca_si_id, ten)
);
ALTER TABLE bai_hat ADD COLUMN nam integer;
ALTER TABLE bai_hat ALTER COLUMN ten TYPE varchar(200);
DROP TABLE IF EXISTS bai_hat_cu;`,
  steps: ['Khai báo PRIMARY KEY (để mỗi dòng có định danh duy nhất).', 'Đặt NOT NULL cho cột bắt buộc (để truy vấn không phải xử lý NULL ngoài ý muốn).', 'Thêm CHECK cho quy tắc trong một dòng (để giá trị vô lý không lọt vào).', 'Thêm REFERENCES cho cột liên kết (để không có dòng mồ côi).', 'Đặt tên cho ràng buộc quan trọng (để đọc lỗi và viết migration dễ hơn).'],
  facts: ['UNIQUE cho phép nhiều NULL, vì NULL không bằng NULL. Từ PostgreSQL 15 có `NULLS NOT DISTINCT` để đổi hành vi này.', 'CHECK chỉ bị vi phạm khi biểu thức là FALSE. Kết quả NULL vẫn được qua.', 'PRIMARY KEY và UNIQUE tự tạo index. FOREIGN KEY thì không.'],
  trap: ['CHECK không chặn được NULL', '`CHECK (luot_nghe >= 0)` với giá trị NULL cho kết quả UNKNOWN nên dòng vẫn được ghi. Muốn chặn phải thêm `NOT NULL` (để cột luôn có giá trị thật).'],
  quiz: [['Cột email có UNIQUE và không có NOT NULL. Chèn hai dòng email NULL thì sao?', [['Cả hai được ghi', 'Đúng. Mặc định mỗi NULL được coi là khác nhau.'], ['Dòng thứ hai bị từ chối', 'Mặc định thì không. Chỉ bị chặn khi khai báo NULLS NOT DISTINCT.'], ['Cả hai bị từ chối', 'Chỉ NOT NULL mới chặn giá trị NULL.']], 0],
    ['Ràng buộc nào tự tạo index trong PostgreSQL?', [['FOREIGN KEY', 'Không. Bạn phải tự tạo index cho cột khoá ngoại.'], ['CHECK', 'CHECK chỉ tính biểu thức trên một dòng, không cần index.'], ['UNIQUE', 'Đúng. Database cần index để kiểm tra trùng nhanh.']], 2]]
});

const D0 = [[101, 'Mưa đầu hạ', 300], [102, 'Phố cũ', 150], [103, 'Gió biển', 500]];
const OPS = {
  ins: ["INSERT INTO bai_hat VALUES (104, 'Đêm trắng', 700);", d => d.some(r => r[0] === 104) ? ['Lỗi trùng khoá chính 104', d, []] : ['INSERT 0 1', [...d, [104, 'Đêm trắng', 700]], [104]]],
  upd: ['UPDATE bai_hat SET luot_nghe = luot_nghe + 50\nWHERE id = 102;', d => { const n = d.map(r => r[0] === 102 ? [r[0], r[1], r[2] + 50] : r), h = d.filter(r => r[0] === 102).length; return [`UPDATE ${h}`, n, h ? [102] : []]; }],
  all: ['UPDATE bai_hat SET luot_nghe = 0;\n-- quên WHERE', d => [`UPDATE ${d.length}`, d.map(r => [r[0], r[1], 0]), d.map(r => r[0])]],
  del: ['DELETE FROM bai_hat WHERE luot_nghe < 200;', d => { const n = d.filter(r => r[2] >= 200); return [`DELETE ${d.length - n.length}`, n, []]; }],
  ups: ["INSERT INTO bai_hat VALUES (103, 'Gió biển', 900)\nON CONFLICT (id) DO UPDATE\nSET luot_nghe = EXCLUDED.luot_nghe;", d => { const has = d.some(r => r[0] === 103); return ['INSERT 0 1', has ? d.map(r => r[0] === 103 ? [103, r[1], 900] : r) : [...d, [103, 'Gió biển', 900]], [103]]; }]
};
lesson({ s: 0, id: 'dml', title: 'INSERT, UPDATE, DELETE',
  def: 'DML thay đổi dữ liệu theo tập dòng: một câu UPDATE hoặc DELETE tác động lên mọi dòng thoả WHERE. Mỗi câu lệnh là nguyên tử, hoặc thành công trên tất cả các dòng, hoặc không thay đổi gì.',
  viz: viz({ d: D0, hit: [], q: '-- Bấm một lệnh ở trên để chạy', m: '' }, s => acts([['run', 'INSERT', 'ins'], ['run', 'UPDATE có WHERE', 'upd'], ['run', 'UPDATE quên WHERE', 'all'], ['run', 'DELETE', 'del'], ['run', 'UPSERT', 'ups'], ['reset', 'Đặt lại']])
    + sql(s.q) + (s.d.length ? tb(['id', 'ten', 'luot_nghe'], s.d, { cls: r => s.hit.includes(r[0]) ? 'keep' : '' }) : '<p>Bảng trống.</p>') + say(s.m || `Bảng có ${s.d.length} dòng`),
  { run: (s, v) => { const [q, f] = OPS[v]; const [m, d, h] = f(s.d); s.q = q; s.m = m; s.d = d; s.hit = h; }, reset: s => { s.d = structuredClone(D0); s.hit = []; s.q = '-- Bấm một lệnh ở trên để chạy'; s.m = ''; } }),
  code: `INSERT INTO bai_hat (id, ten) VALUES (201, 'A'), (202, 'B');
-- Chèn từ kết quả truy vấn
INSERT INTO bai_hat_cu SELECT * FROM bai_hat WHERE nam < 2000;
-- Cập nhật dựa trên bảng khác
UPDATE bai_hat b SET the_loai = 'V-Pop'
FROM ca_si c
WHERE b.ca_si_id = c.id AND c.quoc_gia = 'Việt Nam';
-- Trả lại dòng vừa bị tác động
DELETE FROM bai_hat WHERE id = 201 RETURNING *;`,
  steps: ['Viết SELECT với đúng điều kiện WHERE trước (để thấy những dòng sẽ bị tác động).', 'Mở transaction bằng BEGIN (để còn đường quay lại).', 'Đổi SELECT thành UPDATE hoặc DELETE rồi chạy, đọc số dòng báo về (để so với số dòng mong đợi).', 'COMMIT nếu đúng, ROLLBACK nếu sai (để chỉ giữ thay đổi đã kiểm tra).'],
  facts: ['`TRUNCATE` xoá toàn bộ bảng rất nhanh vì không quét từng dòng, và trong PostgreSQL vẫn rollback được.', '`RETURNING` tránh thêm một câu SELECT để lấy id vừa sinh.', 'UPSERT: PostgreSQL và SQLite dùng `ON CONFLICT`, MySQL dùng `ON DUPLICATE KEY UPDATE`, SQL Server dùng `MERGE`.'],
  trap: ['Quên WHERE', '`UPDATE bai_hat SET luot_nghe = 0` hợp lệ về cú pháp và sửa cả bảng. Tập thói quen chạy trong transaction (để ROLLBACK được khi số dòng báo về không như dự tính).'],
  quiz: [['`EXCLUDED` trong ON CONFLICT DO UPDATE là gì?', [['Dòng đang có trong bảng', 'Dòng đang có được gọi bằng tên bảng, ví dụ bai_hat.luot_nghe.'], ['Dòng bạn định chèn nhưng bị xung đột', 'Đúng. Nó cho phép lấy giá trị mới để cập nhật.'], ['Các dòng bị xoá', 'ON CONFLICT không xoá dòng nào.']], 1],
    ['Muốn xoá sạch bảng rất lớn thật nhanh, dùng lệnh nào?', [['DELETE không WHERE', 'DELETE đánh dấu từng dòng, chậm và để lại dòng chết cần VACUUM.'], ['UPDATE mọi cột thành NULL', 'Dòng vẫn còn đó.'], ['TRUNCATE', 'Đúng. TRUNCATE thay file dữ liệu mới thay vì xử lý từng dòng.']], 2]]
});
}
