// Nội dung riêng cho Oracle. Mỗi mục ghi đè phần tương ứng của bài gốc (viết cho PostgreSQL).
// rep: các cặp [mẫu, thay thế] áp lên HTML của mô phỏng, dùng khi chỉ khác vài chỗ cú pháp.
// Mốc phiên bản: 19c là nền, tính năng mới hơn được ghi rõ.
const ORA = {};
{
const NUM = [/\binteger\b/g, 'NUMBER(10)'], TXT = [/\btext\b/g, 'VARCHAR2(200 CHAR)'];

ORA['quan-he'] = {
  code: `-- Đọc cấu trúc bảng (tên bảng lưu bằng chữ HOA)
SELECT column_name, data_type, nullable
FROM user_tab_columns
WHERE table_name = 'BAI_HAT'
ORDER BY column_id;
-- Trong SQL*Plus, SQLcl, SQL Developer
DESC bai_hat`,
  facts: ['Trong Oracle, schema gắn với user: bảng của user NHAC nằm trong schema NHAC. PostgreSQL và SQL Server tách riêng hai khái niệm.', 'Tên không đặt trong ngoặc kép được đổi thành chữ hoa. `"BaiHat"` tạo tên phân biệt hoa thường và về sau luôn phải viết kèm ngoặc kép.', 'Từ điển dữ liệu có ba lớp: `USER_` (của mình), `ALL_` (mình được phép xem), `DBA_` (toàn bộ).', 'Kiến trúc multitenant: một CDB chứa nhiều PDB. Ứng dụng kết nối vào PDB qua service name.', 'Trước 23ai, câu SELECT nào cũng cần FROM, nên có bảng một dòng `DUAL`: `SELECT SYSDATE FROM dual`.']
};
ORA['quan-he'].quiz = [['Khoá ngoại dùng để làm gì?', [['Tăng tốc mọi truy vấn trên bảng con', 'Oracle không tự tạo index cho cột khoá ngoại, nên khoá ngoại không tự làm truy vấn nhanh hơn.'], ['Đảm bảo giá trị tham chiếu có thật ở bảng cha', 'Đúng. Đây là ràng buộc toàn vẹn tham chiếu.'], ['Đảm bảo giá trị không trùng trong bảng con', 'Không trùng là việc của UNIQUE hoặc khoá chính.']], 1],
  ["Bạn tạo bảng bằng `CREATE TABLE bai_hat (...)`. Tìm nó trong USER_TABLES bằng điều kiện nào?", [["table_name = 'bai_hat'", 'Oracle lưu tên không có ngoặc kép dưới dạng chữ hoa.'], ["table_name = 'BAI_HAT'", 'Đúng.'], ["table_name LIKE 'Bai_Hat'", 'LIKE cũng phân biệt hoa thường.']], 1]];

const T = {
  num: ['NUMBER(p,s)', 'Số thập phân chính xác, dùng cho cả số nguyên lẫn tiền. `NUMBER(10)` là số nguyên tối đa 10 chữ số. Oracle không có kiểu số nguyên riêng: `INTEGER` chỉ là tên khác của `NUMBER(38)`.', [['0.1 + 0.2', '0.3', 'chính xác'], ['7 / 2', '3.5', 'không chia nguyên như PostgreSQL'], ['19.999 vào NUMBER(5,2)', '20', 'làm tròn 2 chữ số'], ['1234.5 vào NUMBER(5,2)', 'Lỗi: ORA-01438', 'tối đa 3 chữ số phần nguyên']]],
  dbl: ['BINARY_DOUBLE', 'Số dấu phẩy động 8 byte, chỉ gần đúng. Hợp với tính toán khoa học, không dùng cho tiền.', [['0.1d + 0.2d', 'xấp xỉ 0.30000000000000004', 'sai số nhị phân'], ['0.1d + 0.2d = 0.3d', 'sai', 'không so sánh bằng =']]],
  vc: ['VARCHAR2(n)', 'Chuỗi độ dài thay đổi. Mặc định n thường tính theo byte, mà chữ có dấu tiếng Việt chiếm 2 đến 3 byte. Ghi rõ `CHAR` để tính theo ký tự.', [["'Ballad' vào VARCHAR2(5 CHAR)", 'Lỗi: ORA-12899', '6 ký tự'], ["'Lặng' vào VARCHAR2(4 BYTE)", 'Lỗi: ORA-12899', '4 ký tự nhưng 6 byte (UTF-8)'], ["'' (chuỗi rỗng)", 'NULL', 'đặc điểm riêng của Oracle']]],
  dt: ['DATE', 'Luôn chứa cả giờ, phút, giây, dù tên là DATE. Trừ hai DATE ra số ngày.', [["DATE '2026-12-31' - DATE '2026-12-01'", '30', 'đơn vị là ngày'], ["ADD_MONTHS(DATE '2026-01-31', 1)", '2026-02-28', 'cắt về cuối tháng'], ["DATE '2026-01-31' + INTERVAL '1' MONTH", 'Lỗi: ORA-01839', 'không tự cắt như PostgreSQL'], ['SYSDATE + 1/24', 'một giờ sau', '1 là một ngày']]],
  ts: ['TIMESTAMP WITH TIME ZONE', 'Lưu thời điểm có phần lẻ của giây và múi giờ gốc. `TIMESTAMP WITH LOCAL TIME ZONE` quy về múi giờ của database và hiển thị theo phiên.', [["TIMESTAMP '2026-12-30 23:00:00 +07:00'", 'giữ nguyên +07:00', 'PostgreSQL thì không giữ múi giờ gốc'], ['... AT TIME ZONE \'UTC\'', '2026-12-30 16:00:00 UTC', 'cùng một thời điểm']]],
  oth: ['CLOB, BLOB, BOOLEAN, JSON', 'CLOB cho văn bản dài, BLOB cho nhị phân. BOOLEAN trong SQL có từ 23ai; bản cũ thường dùng `NUMBER(1)` hoặc `CHAR(1)` kèm CHECK.', [['VARCHAR2 tối đa', '4000 byte', '32767 khi MAX_STRING_SIZE = EXTENDED'], ['BOOLEAN ở 19c', 'Lỗi: chỉ dùng được trong PL/SQL', 'cột bảng có từ 23ai'], ['Kiểu JSON', 'từ 21c', '19c lưu JSON trong VARCHAR2 hoặc CLOB']]]
};
ORA['kieu-du-lieu'] = {
  viz: viz({ m: 'num' }, s => { const [n, d, r] = T[s.m];
    return chips('m', Object.entries(T).map(([k, v]) => [k, v[0]]), s.m) + say(n, d) + tb(['Giá trị đưa vào', 'Oracle trả về', 'Ghi chú'], r, { cell: (v, k) => k === 1 ? (String(v).startsWith('Lỗi') ? 'bad' : 'keep') : '' }); }),
  code: `CREATE TABLE luot_phat (
  id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- từ 12c
  bai_hat_id  NUMBER(10)               NOT NULL,
  phat_luc    TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  thiet_bi    VARCHAR2(100 CHAR),
  thong_tin   CLOB CHECK (thong_tin IS JSON)
);
-- Chuyển kiểu: luôn ghi rõ định dạng
SELECT TO_DATE('31/12/2026', 'DD/MM/YYYY'),
       TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'),
       TO_NUMBER('42')
FROM dual;`,
  steps: ['Xác định miền giá trị thật của dữ liệu (để chọn p và s của NUMBER).', 'Khai báo `VARCHAR2(n CHAR)` cho văn bản tiếng Việt (để n là số ký tự, không phải số byte).', 'Dùng TIMESTAMP WITH TIME ZONE cho thời điểm nhiều vùng (để không mất múi giờ).', 'Ghi rõ định dạng trong TO_DATE và TO_CHAR (để kết quả không phụ thuộc cấu hình NLS của từng máy).'],
  facts: ['`NUMBER` không có p, s nhận mọi giá trị số, dễ lọt dữ liệu lạ. Nên ghi rõ.', '`CHAR(n)` luôn đệm khoảng trắng cho đủ n, dễ gây so sánh sai. Ưu tiên VARCHAR2.', 'Định dạng phút là `MI`, còn `MM` là tháng. `HH24:MM` là lỗi rất hay gặp.', 'Trước 12c, id tự tăng phải dùng SEQUENCE kèm trigger. Sequence vẫn hữu ích: `seq.NEXTVAL`.'],
  trap: ['So sánh DATE mà quên phần giờ', "`WHERE ngay = DATE '2026-12-30'` chỉ khớp đúng 0 giờ. Viết `ngay >= DATE '2026-12-30' AND ngay < DATE '2026-12-31'` (để lấy cả ngày và vẫn dùng được index)."],
  quiz: [["Cột ten có giá trị '' (chuỗi rỗng). Điều kiện nào tìm được dòng đó?", [["ten = ''", "Oracle coi '' là NULL, nên phép = cho UNKNOWN."], ['ten IS NULL', 'Đúng.'], ['LENGTH(ten) = 0', 'LENGTH của NULL là NULL, không phải 0.']], 1],
    ['`SELECT 7 / 2 FROM dual` trả về gì?', [['3', 'Đó là PostgreSQL và SQL Server.'], ['4', 'Oracle không làm tròn phép chia.'], ['3.5', 'Đúng. NUMBER giữ phần thập phân.']], 2]]
};

const C = { ok: ["(104, 'Đêm trắng', 2, 700)", -1, '1 row created.'], nn: ['(104, NULL, 2, 700)', 0, 'ORA-01400: cannot insert NULL into ("NHAC"."BAI_HAT"."TEN")'], ck: ["(104, 'Đêm trắng', 2, -5)", 1, 'ORA-02290: check constraint (NHAC.BAI_HAT_NGHE_CK) violated'], uq: ["(103, 'Đêm trắng', 2, 700)", 2, 'ORA-00001: unique constraint (NHAC.BAI_HAT_PK) violated'], fk: ["(104, 'Đêm trắng', 9, 700)", 3, 'ORA-02291: integrity constraint (NHAC.BAI_HAT_CA_SI_FK) violated - parent key not found'] };
ORA['rang-buoc'] = {
  viz: viz({ m: 'ok' }, s => { const [v, bad, msg] = C[s.m], R = [['NOT NULL', 'ten phải có giá trị'], ['CHECK', 'luot_nghe >= 0'], ['PRIMARY KEY', 'id không trùng'], ['FOREIGN KEY', 'ca_si_id có trong ca_si']];
    return chips('m', [['ok', 'Dòng hợp lệ'], ['nn', 'Thiếu tên'], ['ck', 'Lượt nghe âm'], ['uq', 'Trùng id'], ['fk', 'Ca sĩ số 9']], s.m) + sql(`INSERT INTO bai_hat (id, ten, ca_si_id, luot_nghe)\nVALUES ${v};`, bad < 0 ? [1] : [], bad >= 0 ? [1] : [])
      + tb(['Ràng buộc', 'Điều kiện', 'Kết quả'], R.map((c, i) => [...c, bad < 0 || i !== bad ? 'Thoả' : 'Vi phạm']), { cls: (r, i) => i === bad ? 'bad' : 'keep' }) + say(bad < 0 ? 'Ghi thành công' : 'Oracle từ chối', msg); }),
  code: `CREATE TABLE bai_hat (
  id         NUMBER(10)         CONSTRAINT bai_hat_pk PRIMARY KEY,
  ten        VARCHAR2(200 CHAR) NOT NULL,
  ca_si_id   NUMBER(10)         CONSTRAINT bai_hat_ca_si_fk REFERENCES ca_si (id),
  luot_nghe  NUMBER(10) DEFAULT 0 NOT NULL
             CONSTRAINT bai_hat_nghe_ck CHECK (luot_nghe >= 0),
  CONSTRAINT bai_hat_uk UNIQUE (ca_si_id, ten)
);
ALTER TABLE bai_hat ADD (nam NUMBER(4));
ALTER TABLE bai_hat MODIFY (ten VARCHAR2(300 CHAR));
DROP TABLE bai_hat_cu CASCADE CONSTRAINTS PURGE;
DROP TABLE IF EXISTS tam;   -- chỉ từ 23ai`,
  facts: ['DEFAULT phải đứng trước NOT NULL trong khai báo cột.', 'Không đặt tên thì Oracle sinh tên như `SYS_C0012345`, rất khó đọc khi gặp lỗi ở production.', 'UNIQUE một cột cho phép nhiều NULL. UNIQUE nhiều cột thì khác PostgreSQL: hai dòng (NULL, \'A\') bị coi là trùng, chỉ khi mọi cột đều NULL mới được lặp.', 'DDL tự COMMIT cả trước lẫn sau khi chạy, nên không rollback được CREATE hay ALTER.', 'DROP TABLE đưa bảng vào recycle bin; lấy lại bằng `FLASHBACK TABLE bai_hat TO BEFORE DROP`. Thêm PURGE thì mất hẳn.'],
  quiz: [['Hai dòng (NULL, \'A\') với UNIQUE (ca_si_id, ten) trong Oracle thì sao?', [['Cả hai được ghi', 'Đó là hành vi mặc định của PostgreSQL.'], ['Dòng thứ hai bị từ chối', 'Đúng. Oracle so các cột khác NULL trong khoá.'], ['Cả hai bị từ chối', 'Dòng đầu chưa trùng với ai.']], 1],
    ['Bạn UPDATE vài dòng, chưa COMMIT, rồi chạy ALTER TABLE. UPDATE sẽ?', [['Bị rollback', 'Không, ngược lại.'], ['Vẫn chờ COMMIT', 'DDL không nằm trong transaction của bạn.'], ['Bị COMMIT ngầm', 'Đúng. Oracle commit trước khi chạy DDL.']], 2]]
};

const D0 = [[101, 'Mưa đầu hạ', 300], [102, 'Phố cũ', 150], [103, 'Gió biển', 500]];
const rows = n => n === 1 ? '1 row' : n + ' rows';
const OP = {
  ins: ["INSERT INTO bai_hat VALUES (104, 'Đêm trắng', 700);", d => d.some(r => r[0] === 104) ? ['ORA-00001: unique constraint violated', d, []] : ['1 row created.', [...d, [104, 'Đêm trắng', 700]], [104]]],
  upd: ['UPDATE bai_hat SET luot_nghe = luot_nghe + 50\nWHERE id = 102;', d => { const h = d.filter(r => r[0] === 102).length; return [rows(h) + ' updated.', d.map(r => r[0] === 102 ? [r[0], r[1], r[2] + 50] : r), [102]]; }],
  all: ['UPDATE bai_hat SET luot_nghe = 0;\n-- quên WHERE', d => [rows(d.length) + ' updated.', d.map(r => [r[0], r[1], 0]), d.map(r => r[0])]],
  del: ['DELETE FROM bai_hat WHERE luot_nghe < 200;', d => { const n = d.filter(r => r[2] >= 200); return [rows(d.length - n.length) + ' deleted.', n, []]; }],
  mrg: ["MERGE INTO bai_hat b\nUSING (SELECT 103 AS id, 'Gió biển' AS ten, 900 AS nghe FROM dual) m\nON (b.id = m.id)\nWHEN MATCHED THEN UPDATE SET b.luot_nghe = m.nghe\nWHEN NOT MATCHED THEN INSERT (id, ten, luot_nghe)\n                     VALUES (m.id, m.ten, m.nghe);", d => ['1 row merged.', d.some(r => r[0] === 103) ? d.map(r => r[0] === 103 ? [103, r[1], 900] : r) : [...d, [103, 'Gió biển', 900]], [103]]]
};
ORA['dml'] = {
  viz: viz({ d: D0, saved: D0, hit: [], q: '-- Bấm một lệnh ở trên để chạy', m: '' }, s => acts([['run', 'INSERT', 'ins'], ['run', 'UPDATE có WHERE', 'upd'], ['run', 'UPDATE quên WHERE', 'all'], ['run', 'DELETE', 'del'], ['run', 'MERGE', 'mrg']]) + acts([['com', 'COMMIT'], ['rol', 'ROLLBACK'], ['reset', 'Đặt lại']])
    + sql(s.q) + (s.d.length ? tb(['id', 'ten', 'luot_nghe'], s.d, { cls: r => s.hit.includes(r[0]) ? 'keep' : '' }) : '<p>Bảng trống.</p>')
    + say(s.m || `Bảng có ${s.d.length} dòng`, JSON.stringify(s.d) === JSON.stringify(s.saved) ? 'Không có thay đổi nào đang chờ COMMIT.' : 'Thay đổi chưa COMMIT: chỉ phiên của bạn nhìn thấy.'),
  { run: (s, v) => { const [q, f] = OP[v]; [s.m, s.d, s.hit] = f(s.d); s.q = q; }, com: s => { s.saved = structuredClone(s.d); s.hit = []; s.q = 'COMMIT;'; s.m = 'Commit complete.'; }, rol: s => { s.d = structuredClone(s.saved); s.hit = []; s.q = 'ROLLBACK;'; s.m = 'Rollback complete.'; }, reset: s => { s.d = structuredClone(D0); s.saved = structuredClone(D0); s.hit = []; s.q = '-- Bấm một lệnh ở trên để chạy'; s.m = ''; } }),
  code: `-- Nhiều dòng trong một lệnh (19c)
INSERT ALL
  INTO bai_hat (id, ten) VALUES (201, 'A')
  INTO bai_hat (id, ten) VALUES (202, 'B')
SELECT * FROM dual;
-- Từ 23ai: INSERT INTO bai_hat (id, ten) VALUES (201, 'A'), (202, 'B');

-- Cập nhật dựa trên bảng khác (19c)
UPDATE bai_hat b SET the_loai = 'V-Pop'
WHERE EXISTS (SELECT 1 FROM ca_si c
              WHERE c.id = b.ca_si_id AND c.quoc_gia = 'Việt Nam');

-- Xem lại dữ liệu 10 phút trước
SELECT * FROM bai_hat AS OF TIMESTAMP SYSTIMESTAMP - INTERVAL '10' MINUTE;`,
  steps: ['Viết SELECT với đúng điều kiện WHERE trước (để thấy những dòng sẽ bị tác động).', 'Đổi SELECT thành UPDATE hoặc DELETE rồi chạy; transaction tự mở ở câu này (để còn đường quay lại).', 'Đọc số dòng báo về (để so với số dòng mong đợi).', 'COMMIT nếu đúng, ROLLBACK nếu sai (để chỉ giữ thay đổi đã kiểm tra).'],
  facts: ['Oracle không có `ON CONFLICT`. MERGE làm được cả thêm, sửa và xoá trong một lệnh.', '`TRUNCATE` là DDL: tự COMMIT và không rollback được, khác với PostgreSQL.', '`RETURNING id INTO :bien` trả giá trị vào biến bind hoặc biến PL/SQL, không trả thành bảng kết quả.', 'INSERT ALL với IDENTITY hoặc sequence chỉ sinh một giá trị NEXTVAL cho cả lệnh, nên dễ trùng id.', 'Chèn khối lượng lớn: `INSERT /*+ APPEND */ ... SELECT` ghi thẳng phía trên high water mark.'],
  trap: ['Quên COMMIT', 'Trong SQL Developer hay SQL*Plus, bạn thấy dữ liệu mới nhưng ứng dụng thì không, vì thay đổi chưa commit. Dòng bị sửa còn bị khoá, làm phiên khác treo. Luôn kết thúc bằng COMMIT hoặc ROLLBACK (để nhả khoá).'],
  quiz: [['TRUNCATE TABLE rồi ROLLBACK trong Oracle thì sao?', [['Dữ liệu trở lại', 'Đó là hành vi của PostgreSQL.'], ['Dữ liệu mất, ROLLBACK không có tác dụng', 'Đúng. TRUNCATE là DDL và đã tự commit.'], ['Lỗi cú pháp', 'Cả hai lệnh đều hợp lệ.']], 1],
    ['Muốn thêm nếu chưa có, cập nhật nếu đã có. Trong Oracle dùng gì?', [['INSERT ... ON CONFLICT', 'Cú pháp của PostgreSQL và SQLite.'], ['REPLACE INTO', 'Cú pháp của MySQL.'], ['MERGE', 'Đúng.']], 2]]
};

ORA['where'] = {
  code: `SELECT DISTINCT the_loai FROM bai_hat;
SELECT ten, luot_nghe * 2 AS gap_doi FROM bai_hat
WHERE nam BETWEEN 2020 AND 2023          -- gồm cả hai đầu
  AND the_loai IN ('Pop', 'Rock')
  AND LOWER(ten) LIKE '%mưa%'            -- không phân biệt hoa thường
  AND luot_nghe IS NOT NULL;
-- Tìm ký tự % thật
SELECT ten FROM bai_hat WHERE ten LIKE '%50!%%' ESCAPE '!';
-- Biểu thức chính quy, 'i' là không phân biệt hoa thường
SELECT ten FROM bai_hat WHERE REGEXP_LIKE(ten, '^(mưa|nắng)', 'i');
-- DECODE: cách viết cũ của CASE, hay gặp trong code lâu năm
SELECT ten, DECODE(the_loai, 'Pop', 'P', 'Rock', 'R', '?') FROM bai_hat;`,
  facts: ['Oracle không có `ILIKE`. Dùng `LOWER(ten) LIKE ...` kèm index trên LOWER(ten) nếu cần nhanh.', 'AND có độ ưu tiên cao hơn OR.', 'Alias đặt ở SELECT chưa tồn tại khi WHERE chạy, nên không dùng được trong WHERE.', 'Danh sách IN viết trực tiếp tối đa 1000 phần tử (ORA-01795); 23ai nâng lên 65535. Nhiều hơn thì nạp vào bảng tạm rồi JOIN.', 'DECODE coi hai NULL là bằng nhau, khác với CASE.']
};

ORA['null'] = {
  def: "NULL nghĩa là giá trị không biết hoặc không có. Mọi phép so sánh với NULL cho kết quả UNKNOWN, nên SQL dùng logic ba trị. Riêng Oracle còn coi chuỗi rỗng '' là NULL.",
  viz: viz({ a: 'T', b: 'N' }, s => { const V = { T: true, F: false, N: null }, a = V[s.a], b = V[s.b], L = [['T', 'TRUE'], ['F', 'FALSE'], ['N', 'UNKNOWN']], lab = v => v === null ? 'UNKNOWN' : v ? 'TRUE' : 'FALSE';
    const and = a === false || b === false ? false : a === null || b === null ? null : true, or = a === true || b === true ? true : a === null || b === null ? null : false;
    const R = [['a AND b', and], ['a OR b', or], ['NOT a', a === null ? null : !a], ['LNNVL(a)', a !== true]];
    return cols(chips('a', L, s.a, { label: 'a =' }), chips('b', L, s.b, { label: 'b =' })) + tb(['Điều kiện', 'Kết quả', 'Trong WHERE'], R.map(([e, v]) => [e, lab(v), v === true ? 'Giữ dòng' : 'Loại dòng']), { cls: r => r[1] === 'TRUE' ? 'keep' : r[1] === 'UNKNOWN' ? 'bad' : '' })
      + say('', 'a và b ở đây là kết quả của hai điều kiện. `LNNVL(điều kiện)` của Oracle trả TRUE khi điều kiện là FALSE hoặc UNKNOWN, tiện để lấy đúng phần còn lại.')
      + tb(['Biểu thức với chuỗi', 'Kết quả trong Oracle', 'Trong PostgreSQL'], [["'' IS NULL", 'TRUE', 'FALSE'], ["'a' || NULL", "'a'", 'NULL'], ["LENGTH('')", 'NULL', '0'], ["ten <> ''", 'UNKNOWN với mọi dòng', 'lọc bỏ chuỗi rỗng']], { cell: (v, k) => k === 1 ? 'keep' : '' }); }),
  code: `SELECT * FROM bai_hat WHERE ca_si_id IS NULL;
SELECT ten, NVL(luot_nghe, 0) FROM bai_hat;            -- 2 tham số
SELECT ten, NVL2(luot_nghe, 'có', 'chưa') FROM bai_hat; -- khác NULL / là NULL
SELECT COALESCE(luot_nghe, du_doan, 0) FROM thong_ke;   -- chuẩn SQL, nhiều tham số
SELECT tong / NULLIF(so_bai, 0) FROM thong_ke;          -- tránh chia cho 0
-- So sánh hai cột có thể NULL
SELECT * FROM ca_si WHERE DECODE(quoc_gia, quoc_gia_cu, 0, 1) = 1;`,
  steps: ['Dùng IS NULL hoặc IS NOT NULL khi kiểm tra (để tránh so sánh = NULL luôn UNKNOWN).', 'Dùng NVL hoặc COALESCE khi hiển thị hay tính toán (để thay NULL bằng giá trị mặc định).', "Không so sánh với '' (để khỏi vô tình so sánh với NULL)."],
  facts: ['NVL luôn tính cả hai tham số; COALESCE dừng ở giá trị khác NULL đầu tiên. Nếu tham số thứ hai gọi hàm chậm, dùng COALESCE.', 'Hàm gộp bỏ qua NULL, trừ `COUNT(*)`. SUM trên tập rỗng trả về NULL.', 'ORDER BY tăng dần xếp NULL cuối, giảm dần xếp NULL đầu. Đổi bằng NULLS FIRST hoặc NULLS LAST.', 'Index B-tree một cột không chứa dòng NULL, nên `IS NULL` không dùng được index đó. Mẹo: tạo index `(ca_si_id, 0)`.'],
  quiz: [['Bảng có 12 dòng, một dòng có luot_nghe NULL. COUNT(luot_nghe) trả về?', [['12', 'COUNT(*) mới đếm mọi dòng.'], ['11', 'Đúng. COUNT(cột) bỏ qua NULL.'], ['NULL', 'COUNT luôn trả về một số.']], 1],
    ["`WHERE ghi_chu <> ''` trong Oracle trả về?", [['Không dòng nào', "Đúng. '' là NULL nên điều kiện luôn UNKNOWN."], ['Mọi dòng có ghi chú', 'Đó là kết quả ở PostgreSQL.'], ['Lỗi cú pháp', 'Câu lệnh hợp lệ, chỉ là sai ý.']], 0]]
};

ORA['order-by'] = {
  rep: [[/LIMIT 5 OFFSET (\d+);/g, 'OFFSET $1 ROWS FETCH NEXT 5 ROWS ONLY;'], [/LIMIT 5;/g, 'FETCH FIRST 5 ROWS ONLY;']],
  code: `-- Từ 12c
SELECT ten, luot_nghe FROM bai_hat
ORDER BY luot_nghe DESC NULLS LAST, id
FETCH FIRST 5 ROWS ONLY;
-- WITH TIES: lấy thêm các dòng bằng dòng thứ 5
SELECT ten FROM bai_hat ORDER BY luot_nghe DESC NULLS LAST
FETCH FIRST 5 ROWS WITH TIES;
-- 11g trở về trước: sắp trong subquery rồi mới lọc ROWNUM
SELECT * FROM (
  SELECT ten, luot_nghe FROM bai_hat ORDER BY luot_nghe DESC NULLS LAST
) WHERE ROWNUM <= 5;
-- Keyset: Oracle không so sánh < trên cặp giá trị, phải viết tách
SELECT ten, luot_nghe, id FROM bai_hat
WHERE luot_nghe < :nghe OR (luot_nghe = :nghe AND id < :id)
ORDER BY luot_nghe DESC, id DESC
FETCH FIRST 5 ROWS ONLY;`,
  steps: ['Sắp theo cột người dùng quan tâm (để kết quả có ý nghĩa).', 'Thêm khoá chính vào cuối ORDER BY (để các dòng bằng nhau luôn có thứ tự cố định).', 'Giữ giá trị sắp xếp của dòng cuối trang (để trang sau bắt đầu đúng chỗ).', 'Tạo index theo đúng thứ tự sắp xếp (để FETCH FIRST dừng sớm, không phải sort cả bảng).'],
  facts: ['Oracle không có `LIMIT`. FETCH FIRST được dịch bên trong thành ROW_NUMBER.', 'ROWNUM được gán khi dòng vừa qua WHERE, trước ORDER BY.', '`WHERE ROWNUM = 2` không bao giờ trả dòng nào: dòng đầu tiên nhận số 1, bị loại, dòng kế lại nhận số 1.', 'Sắp xếp tiếng Việt đúng dấu phụ thuộc NLS_SORT: `ORDER BY NLSSORT(ten, \'NLS_SORT = VIETNAMESE\')`.'],
  trap: ['Đặt ROWNUM cùng cấp với ORDER BY', '`SELECT ten FROM bai_hat WHERE ROWNUM <= 5 ORDER BY luot_nghe DESC` lấy 5 dòng bất kỳ rồi mới sắp. Bọc ORDER BY vào subquery hoặc dùng FETCH FIRST (để sắp trước, cắt sau).'],
  quiz: [['Vì sao OFFSET 100000 ROWS chậm?', [['Database phải đọc rồi bỏ 100000 dòng', 'Đúng. OFFSET không nhảy thẳng tới vị trí được.'], ['FETCH NEXT bị vô hiệu khi có OFFSET', 'Hai mệnh đề hoạt động cùng nhau.'], ['OFFSET khoá cả bảng', 'SELECT không khoá dòng.']], 0],
    ['`WHERE ROWNUM = 2` trả về?', [['Dòng thứ hai', 'ROWNUM chỉ tăng khi có dòng được giữ lại.'], ['Lỗi', 'Cú pháp hợp lệ.'], ['Không dòng nào', 'Đúng. Không dòng nào từng nhận số 2.']], 2]]
};

ORA['join'] = {
  code: `-- Nối ba bảng
SELECT n.ten, b.ten, c.ten
FROM luot_thich t
JOIN nguoi_nghe n ON n.id = t.nguoi_nghe_id
JOIN bai_hat b    ON b.id = t.bai_hat_id
LEFT JOIN ca_si c ON c.id = b.ca_si_id;
-- Cú pháp cũ của Oracle: (+) đặt ở phía có thể thiếu
SELECT c.ten, b.ten
FROM ca_si c, bai_hat b
WHERE b.ca_si_id(+) = c.id;      -- tương đương ca_si LEFT JOIN bai_hat
-- Anti join: ca sĩ chưa có bài hát
SELECT c.ten FROM ca_si c
LEFT JOIN bai_hat b ON b.ca_si_id = c.id
WHERE b.id IS NULL;`,
  facts: ['Alias của bảng không được viết AS: `FROM ca_si AS c` báo ORA-00933 ở 19c. Alias của cột thì dùng AS bình thường.', 'Với cú pháp (+), mọi điều kiện trên bảng có thể thiếu đều phải kèm (+), nếu không sẽ thành INNER JOIN. (+) cũng không viết được FULL JOIN.', 'Ba thuật toán: nested loops (ít dòng, có index), hash join (bảng lớn, điều kiện bằng), sort merge join.', 'JOIN với quan hệ một nhiều nhân số dòng lên. SUM sau hai JOIN một nhiều thường bị tính trùng; hãy gộp từng bảng trước.'],
};

ORA['group-by'] = {
  code: `SELECT the_loai,
       COUNT(*)                                       AS so_bai,
       COUNT(DISTINCT ca_si_id)                       AS so_ca_si,
       SUM(CASE WHEN nam >= 2023 THEN luot_nghe END)  AS nghe_moi,
       LISTAGG(ten, ', ') WITHIN GROUP (ORDER BY ten) AS danh_sach
FROM bai_hat
WHERE luot_nghe IS NOT NULL
GROUP BY the_loai
HAVING COUNT(*) >= 2;
-- Tên bài nghe nhiều nhất mỗi thể loại, không cần subquery
SELECT the_loai,
       MAX(ten) KEEP (DENSE_RANK FIRST ORDER BY luot_nghe DESC NULLS LAST) AS top
FROM bai_hat GROUP BY the_loai;
-- Thêm dòng tổng chung
SELECT the_loai, SUM(luot_nghe) FROM bai_hat GROUP BY ROLLUP (the_loai);`,
  facts: ['Cột ngoài GROUP BY mà không nằm trong hàm gộp sẽ báo `ORA-00979: not a GROUP BY expression`. Oracle không có ngoại lệ gom theo khoá chính như PostgreSQL.', 'Dùng alias hoặc số thứ tự trong GROUP BY chỉ có từ 23ai. Bản 19c phải lặp lại cả biểu thức.', 'LISTAGG vượt 4000 byte báo ORA-01489; thêm `ON OVERFLOW TRUNCATE` (từ 12.2). LISTAGG DISTINCT có từ 19c.', 'Bản 19c không có `FILTER (WHERE ...)`: dùng CASE bên trong hàm gộp. FILTER mới xuất hiện ở Oracle AI Database 26ai.'],
};

ORA['subquery'] = {
  code: `-- EXISTS dừng ngay khi tìm thấy một dòng
SELECT c.ten FROM ca_si c
WHERE EXISTS (SELECT 1 FROM bai_hat b WHERE b.ca_si_id = c.id);
-- Inline view trong FROM (không viết AS trước alias)
SELECT t.the_loai, t.tong FROM (
  SELECT the_loai, SUM(luot_nghe) AS tong FROM bai_hat GROUP BY the_loai
) t WHERE t.tong > 500;
-- LATERAL, từ 12c: hai bài nghe nhiều nhất của mỗi ca sĩ
SELECT c.ten, x.ten AS bai FROM ca_si c
CROSS JOIN LATERAL (
  SELECT b.ten FROM bai_hat b WHERE b.ca_si_id = c.id
  ORDER BY b.luot_nghe DESC NULLS LAST
  FETCH FIRST 2 ROWS ONLY
) x;`,
  facts: ['Subquery vô hướng trả về hơn một dòng báo `ORA-01427`; trả về 0 dòng thì thành NULL.', 'Optimizer thường tự biến IN và EXISTS thành semi join, NOT EXISTS thành anti join.', '`CROSS APPLY` và `OUTER APPLY` (từ 12c) tương đương LATERAL, giống SQL Server.', 'Subquery vô hướng trong SELECT được Oracle lưu tạm kết quả theo giá trị đầu vào, nên gọi hàm PL/SQL qua `(SELECT ham(x) FROM dual)` đôi khi nhanh hơn nhiều.']
};

ORA['cte'] = {
  def: 'CTE (WITH) đặt tên cho một kết quả trung gian; Oracle gọi là subquery factoring. CTE đệ quy chạy phần gốc một lần, rồi lặp phần đệ quy trên các dòng vừa sinh ra. Oracle còn có CONNECT BY cho dữ liệu phân cấp.',
  rep: [[/WITH RECURSIVE cay AS \(/g, 'WITH cay (id, ten, cap) AS ('], [/1 AS cap/g, '1']],
  code: `-- CONNECT BY: cách viết riêng của Oracle, rất hay gặp
SELECT LPAD(' ', 2 * (LEVEL - 1)) || ten AS cay,
       LEVEL                             AS cap,
       SYS_CONNECT_BY_PATH(ten, ' / ')   AS duong_dan,
       CONNECT_BY_ISLEAF                 AS la_la
FROM playlist
START WITH cha_id IS NULL
CONNECT BY PRIOR id = cha_id
ORDER SIBLINGS BY ten;
-- CTE đệ quy theo chuẩn SQL (từ 11gR2): bắt buộc liệt kê cột
WITH cay (id, ten, cap) AS (
  SELECT id, ten, 1 FROM playlist WHERE cha_id IS NULL
  UNION ALL
  SELECT p.id, p.ten, c.cap + 1
  FROM playlist p JOIN cay c ON p.cha_id = c.id
)
SEARCH DEPTH FIRST BY ten SET thu_tu
CYCLE id SET bi_lap TO 'Y' DEFAULT 'N'
SELECT * FROM cay ORDER BY thu_tu;
-- Sinh dãy số 1 đến 10
SELECT LEVEL AS n FROM dual CONNECT BY LEVEL <= 10;`,
  steps: ['Viết START WITH hoặc phần gốc của CTE (để có điểm xuất phát).', 'Viết `CONNECT BY PRIOR id = cha_id`, với PRIOR đứng ở phía dòng cha (để đi từ trên xuống).', 'Thêm NOCYCLE hoặc mệnh đề CYCLE nếu dữ liệu có thể vòng lặp (để truy vấn chắc chắn dừng).', 'Dùng ORDER SIBLINGS BY hoặc SEARCH (để sắp xếp mà không phá thứ tự cây).'],
  facts: ['Oracle không có từ khoá RECURSIVE. Thiếu danh sách cột sẽ báo ORA-32039.', 'Phần đệ quy chỉ nhận UNION ALL.', 'Optimizer tự quyết định có lưu tạm CTE hay không. Gợi ý bằng hint `/*+ MATERIALIZE */` hoặc `/*+ INLINE */`.', 'Oracle không cho đặt INSERT, UPDATE, DELETE trong WITH như PostgreSQL.'],
  trap: ['Dữ liệu có vòng lặp', 'CONNECT BY gặp vòng lặp báo `ORA-01436: CONNECT BY loop in user data`, còn CTE đệ quy báo ORA-32044. Thêm `NOCYCLE` hoặc mệnh đề `CYCLE` (để đánh dấu dòng lặp thay vì lỗi).'],
  quiz: [['`CONNECT BY PRIOR id = cha_id` đi theo hướng nào?', [['Từ cha xuống con', 'Đúng. id của dòng trước (cha) bằng cha_id của dòng này.'], ['Từ con lên cha', 'Muốn đi lên phải viết PRIOR cha_id = id.'], ['Không xác định', 'Vị trí của PRIOR quyết định hướng.']], 0],
    ['`WITH cay AS (... UNION ALL ... cay ...)` trong Oracle báo lỗi vì sao?', [['Thiếu RECURSIVE', 'Oracle không có từ khoá này.'], ['Thiếu danh sách cột sau tên CTE', 'Đúng. Phải viết WITH cay (id, ten, cap) AS.'], ['UNION ALL bị cấm', 'UNION ALL là bắt buộc.']], 1]]
};

ORA['window'] = {
  def: 'Oracle gọi là analytic function. Hàm tính giá trị cho mỗi dòng dựa trên một tập dòng liên quan (cửa sổ) và giữ nguyên số dòng. PARTITION BY chia cửa sổ, ORDER BY xác định thứ tự, khung (windowing clause) giới hạn những dòng được tính.',
  code: `-- Bài nghe nhiều nhất mỗi thể loại
SELECT * FROM (
  SELECT ten, the_loai, luot_nghe,
         ROW_NUMBER() OVER (PARTITION BY the_loai
                            ORDER BY luot_nghe DESC NULLS LAST, id) AS stt
  FROM bai_hat
) WHERE stt = 1;
-- Phần trăm trên tổng, trung bình trượt 3 dòng
SELECT ten,
  ROUND(100 * RATIO_TO_REPORT(luot_nghe) OVER (), 1) AS phan_tram,
  AVG(luot_nghe) OVER (ORDER BY nam, id
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)        AS tb_truot
FROM bai_hat;
-- Bỏ qua NULL khi lấy giá trị gần nhất
SELECT id, LAST_VALUE(luot_nghe IGNORE NULLS)
             OVER (ORDER BY id) AS gan_nhat
FROM bai_hat;`,
  facts: ['Analytic function chạy sau WHERE, GROUP BY, HAVING và trước ORDER BY cuối câu.', 'Khi có ORDER BY, khung mặc định là `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, gồm cả các dòng bằng dòng hiện tại.', '`RATIO_TO_REPORT` tính tỉ lệ trên tổng mà không cần tự chia.', 'Mệnh đề `QUALIFY` lọc thẳng trên kết quả analytic function, nhưng chỉ có ở Oracle AI Database 26ai. Bản 19c vẫn phải bọc subquery.'],
  trap: ['Dùng analytic function trong WHERE', '`WHERE ROW_NUMBER() OVER (...) = 1` báo `ORA-30483: window functions are not allowed here`. Bọc vào subquery rồi lọc bên ngoài (để giá trị đã được tính xong).']
};

ORA['tap-hop'] = {
  title: 'UNION, INTERSECT, MINUS',
  rep: [[/>EXCEPT</g, '>MINUS<']],
  code: `SELECT ten, 'ca sĩ' AS loai FROM ca_si
UNION ALL
SELECT ten, 'người nghe' FROM nguoi_nghe
ORDER BY ten;        -- áp dụng cho cả kết quả
-- So sánh hai bảng: hai chiều đều rỗng nghĩa là giống nhau
(SELECT * FROM a MINUS SELECT * FROM b)
UNION ALL
(SELECT * FROM b MINUS SELECT * FROM a);`,
  facts: ['Oracle dùng `MINUS`. Từ khoá EXCEPT, cùng các bản MINUS ALL và INTERSECT ALL, có từ 21c.', 'Các toán tử tập hợp có độ ưu tiên ngang nhau, tính từ trên xuống. Chuẩn SQL và PostgreSQL thì ưu tiên INTERSECT. Hãy đặt ngoặc.', 'Tên cột kết quả lấy từ câu SELECT đầu tiên.', 'Hai nhánh phải cùng nhóm kiểu: ghép NUMBER với VARCHAR2 báo ORA-01790.'],
  quiz: [['A có 1, 1, 2. B có 2, 3. `A UNION ALL B` có mấy dòng?', [['3', 'Đó là UNION: 1, 2, 3.'], ['5', 'Đúng. Giữ nguyên tất cả.'], ['4', 'UNION ALL không loại dòng nào.']], 1],
    ['Trên Oracle 19c, tìm người nghe chưa thích bài nào bằng toán tử nào?', [['EXCEPT', 'Từ khoá này chỉ có từ 21c.'], ['MINUS', 'Đúng.'], ['INTERSECT', 'INTERSECT cho người có ở cả hai danh sách.']], 1]]
};

ORA['erd'] = {
  rep: [NUM, [/tieu_su {2}text/g, 'tieu_su  VARCHAR2(4000)'], [/\btext NOT NULL/g, 'VARCHAR2(200 CHAR) NOT NULL']],
  code: `-- Quan hệ bắt buộc: bài hát phải có ca sĩ
ca_si_id NUMBER(10) NOT NULL REFERENCES ca_si (id)
-- Quan hệ tuỳ chọn: bỏ NOT NULL
-- Quan hệ tự tham chiếu: playlist lồng nhau
cha_id NUMBER(10) REFERENCES playlist (id)
-- Bảng nối có thuộc tính riêng (DEFAULT đứng trước NOT NULL)
ngay_thich DATE DEFAULT SYSDATE NOT NULL`
};

ORA['khoa'] = {
  rep: [NUM, [/>RESTRICT</g, '>Mặc định<'], [/ ON DELETE RESTRICT/g, '   -- không ghi ON DELETE'], [/Bị từ chối/g, 'ORA-02292: child record found']],
  code: `CREATE TABLE bai_hat (
  id       NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- khoá thay thế
  isrc     VARCHAR2(12) UNIQUE,                              -- khoá tự nhiên
  ca_si_id NUMBER REFERENCES ca_si (id) ON DELETE SET NULL
);
CREATE INDEX bai_hat_ca_si_ix ON bai_hat (ca_si_id);  -- Oracle không tự tạo
-- Tìm ràng buộc theo tên trong thông báo lỗi
SELECT table_name, constraint_type, search_condition
FROM user_constraints WHERE constraint_name = 'BAI_HAT_CA_SI_FK';`,
  facts: ['Oracle chỉ có ON DELETE CASCADE và SET NULL. Không ghi gì nghĩa là chặn xoá. Không có ON UPDATE.', 'Khoá ngoại không có index: khi xoá dòng cha hoặc đổi khoá cha, Oracle phải khoá cả bảng con trong chốc lát, dễ gây treo và deadlock.', 'Ràng buộc `DEFERRABLE INITIALLY DEFERRED` được kiểm tra lúc COMMIT, tiện khi hai bảng tham chiếu lẫn nhau.', 'Chèn đồng thời rất nhiều vào khoá tăng dần gây tranh chấp ở block lá cuối của index; có thể dùng reverse key index hoặc hash partition.']
};

ORA['phi-chuan-hoa'] = {
  code: `ALTER TABLE bai_hat ADD (so_thich NUMBER(10) DEFAULT 0 NOT NULL);
-- Ghi hai nơi trong cùng transaction (tự mở ở câu đầu)
INSERT INTO luot_thich (nguoi_nghe_id, bai_hat_id, ngay) VALUES (4, 101, SYSDATE);
UPDATE bai_hat SET so_thich = so_thich + 1 WHERE id = 101;
COMMIT;
-- Đối soát định kỳ
MERGE INTO bai_hat b
USING (SELECT bai_hat_id, COUNT(*) AS n FROM luot_thich GROUP BY bai_hat_id) x
ON (b.id = x.bai_hat_id)
WHEN MATCHED THEN UPDATE SET b.so_thich = x.n WHERE b.so_thich <> x.n;
-- Cột ảo: tính từ chính dòng đó, không bao giờ lệch
ALTER TABLE bai_hat ADD (la_hit AS (CASE WHEN luot_nghe >= 500 THEN 1 ELSE 0 END));`,
  steps: ['Đo truy vấn chậm bằng DBMS_XPLAN (để chắc JOIN hay phép gộp là nguyên nhân).', 'Thử index hoặc materialized view trước (để chưa phải tự đồng bộ dữ liệu).', 'Lưu cột dư thừa và cập nhật trong cùng transaction (để hai nơi không lệch khi lỗi giữa chừng).', 'Viết câu đối soát (để phát hiện và sửa khi dữ liệu lệch).'],
  facts: ['Materialized view với query rewrite: Oracle tự dùng bảng tổng hợp sẵn mà không cần sửa câu truy vấn.', 'Virtual column (từ 11g) không tốn chỗ lưu và vẫn đánh index được.', 'OLTP nghiêng về chuẩn hoá. Kho dữ liệu dùng lược đồ hình sao, thường kèm bitmap index và partition.', 'Result cache `/*+ RESULT_CACHE */` lưu kết quả truy vấn trong bộ nhớ và tự huỷ khi bảng thay đổi.'],
  quiz: [['Khi nào phi chuẩn hoá có lợi nhất?', [['Đọc rất nhiều, ghi ít', 'Đúng. Chi phí ghi thêm được bù bằng nhiều lần đọc rẻ.'], ['Ghi rất nhiều, đọc ít', 'Mỗi lần ghi phải cập nhật thêm nơi, càng tốn hơn.'], ['Bảng có ít dòng', 'Bảng nhỏ gộp trực tiếp đã đủ nhanh.']], 0],
    ['Giá trị suy ra được từ chính dòng đó. Trong Oracle nên dùng gì?', [['Trigger cập nhật cột', 'Chạy được nhưng thừa công và dễ sót.'], ['Virtual column', 'Đúng. Luôn khớp vì được tính khi đọc.'], ['Job đồng bộ hằng đêm', 'Trong ngày dữ liệu vẫn lệch.']], 1]]
};

ORA['b-tree'] = {
  code: `CREATE INDEX bh_loai_nghe_ix ON bai_hat (the_loai, luot_nghe DESC); -- index ghép
CREATE UNIQUE INDEX nn_ten_ux ON nguoi_nghe (LOWER(ten));           -- function-based
CREATE INDEX bh_ca_si_ix ON bai_hat (ca_si_id, 0);                  -- tìm được cả NULL
CREATE INDEX bh_nam_ix ON bai_hat (nam) ONLINE;                     -- không chặn ghi
-- Chỉ index những dòng cần: dòng cho NULL không nằm trong index
CREATE INDEX viec_cho_ix ON viec (CASE WHEN xong = 'N' THEN id END);
-- Thử tắt index trước khi xoá
ALTER INDEX bh_nam_ix INVISIBLE;`,
  steps: ['Tìm cột xuất hiện trong WHERE, JOIN và ORDER BY của truy vấn chậm (để biết cột nào đáng đánh index).', 'Đặt cột so sánh bằng trước, cột khoảng hoặc sắp xếp sau (để index ghép thu hẹp được nhiều nhất).', 'Tạo với ONLINE trên hệ thống đang chạy (để không chặn ghi; cần Enterprise Edition).', 'Kiểm tra lại bằng DBMS_XPLAN (để chắc optimizer dùng index).', 'Chuyển index nghi ngờ sang INVISIBLE một thời gian trước khi xoá (để bật lại ngay nếu có truy vấn chậm đi).'],
  facts: ['Lá của index chứa ROWID, địa chỉ vật lý của dòng: đọc theo ROWID là cách nhanh nhất để lấy một dòng.', 'Các kiểu quét: UNIQUE SCAN, RANGE SCAN, FULL SCAN, FAST FULL SCAN (đọc cả index như một bảng nhỏ), SKIP SCAN (bỏ qua cột đầu có ít giá trị).', 'Bitmap index hợp với cột ít giá trị trong kho dữ liệu. Tránh dùng cho OLTP: sửa một dòng khoá cả dải dòng.', 'Oracle không có INCLUDE hay partial index; thay bằng index ghép và function-based index.', 'Index-organized table lưu cả dòng ngay trong index của khoá chính, giống clustered index của InnoDB.'],
  quiz: [['Index (the_loai, nam) giúp truy vấn nào nhiều nhất?', [["WHERE the_loai = 'Pop' AND nam > 2020", 'Đúng. Bằng ở cột đầu, khoảng ở cột sau.'], ['WHERE nam > 2020', 'Thiếu cột đầu, cùng lắm là skip scan.'], ["WHERE LOWER(the_loai) = 'pop'", 'Cần function-based index riêng.']], 0],
    ['Bảng OLTP nhiều phiên cùng ghi, cột trang_thai có 3 giá trị. Có nên dùng bitmap index?', [['Có, vì ít giá trị khác nhau', 'Đúng cho kho dữ liệu, nhưng ở đây có nhiều phiên ghi.'], ['Không, vì các phiên ghi sẽ chặn nhau', 'Đúng. Một mục bitmap bao nhiều dòng.'], ['Không, vì Oracle không có bitmap index', 'Oracle có, ở Enterprise Edition.']], 1]]
};

const PA = [[0, 'SELECT STATEMENT', 'Gốc của kế hoạch.'], [1, 'SORT ORDER BY   A-Rows 20', 'Sắp 20 dòng trong PGA. Rẻ.'], [2, 'NESTED LOOPS   A-Rows 20', 'Lấy ca sĩ 42 rồi ghép với các bài hát.'], [3, 'TABLE ACCESS BY INDEX ROWID CA_SI   A-Rows 1', 'Dùng ROWID lấy từ index để đọc đúng một dòng.'], [4, 'INDEX UNIQUE SCAN CA_SI_PK   A-Rows 1', 'Tìm ca sĩ 42 qua khoá chính, tối đa một kết quả.'], [3, 'TABLE ACCESS FULL BAI_HAT   A-Rows 20   Buffers 650', 'Nút thắt: đọc toàn bộ bảng, rồi `filter("B"."CA_SI_ID"=42)` chỉ giữ 20 dòng.']];
const PB = [PA[0], PA[1], PA[2], PA[3], PA[4], [3, 'TABLE ACCESS BY INDEX ROWID BATCHED BAI_HAT   A-Rows 20   Buffers 22', 'Đọc đúng những block chứa 20 dòng cần lấy.'], [4, 'INDEX RANGE SCAN BAI_HAT_CA_SI_IX   A-Rows 20', 'Điều kiện chuyển thành `access("B"."CA_SI_ID"=42)`: index đi thẳng tới các mục cần tìm.']];
ORA['explain'] = {
  title: 'Đọc kế hoạch thực thi',
  def: 'Kế hoạch thực thi là cây thao tác mà optimizer chọn. EXPLAIN PLAN chỉ cho kế hoạch dự đoán, không chạy câu lệnh. DBMS_XPLAN.DISPLAY_CURSOR cho kế hoạch đã chạy thật, kèm số dòng thực tế và số block đọc.',
  viz: viz({ m: 'a', i: 5 }, s => { const P = s.m === 'a' ? PA : PB;
    return chips('m', [['a', 'Chưa có index'], ['b', 'Có index ca_si_id']], s.m) + sql("SELECT /*+ GATHER_PLAN_STATISTICS */ c.ten, b.luot_nghe\nFROM bai_hat b JOIN ca_si c ON c.id = b.ca_si_id\nWHERE b.ca_si_id = 42\nORDER BY b.luot_nghe DESC;\nSELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(format => 'ALLSTATS LAST'));")
      + `<ul class="plan">${P.map(([d, t], i) => `<li style="padding-left:${d * 16}px"><button type="button" data-a="i" data-v="${i}" aria-pressed="${+s.i === i}">${esc(t)}</button></li>`).join('')}</ul>` + say('', P[+s.i][2])
      + `<div class="bars">${bar('Buffers', s.m === 'a' ? 650 : 22, 650, (s.m === 'a' ? '650' : '22') + ' block', s.m === 'a')}</div><p class="mute">Kế hoạch minh hoạ, không phải số đo thật. Hãy chạy hai câu trên với bảng của bạn để xem số thật.</p>`; },
  { m: (s, v) => { s.m = v; s.i = v === 'a' ? 5 : 6; } }),
  code: `-- Kế hoạch dự đoán, không chạy câu lệnh
EXPLAIN PLAN FOR SELECT * FROM bai_hat WHERE ca_si_id = 42;
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);
-- Kế hoạch thật của câu đã chạy, theo sql_id
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR('&sql_id', NULL, 'ALLSTATS LAST'));
-- Cập nhật thống kê cho optimizer
BEGIN
  DBMS_STATS.GATHER_TABLE_STATS(ownname => USER, tabname => 'BAI_HAT');
END;
/`,
  steps: ['Chạy câu lệnh với hint GATHER_PLAN_STATISTICS (để Oracle ghi lại số dòng thực tế).', 'Đọc từ thao tác thụt sâu nhất, cùng cấp thì từ trên xuống (để theo đúng thứ tự thực hiện).', 'So E-Rows với A-Rows, nhớ nhân E-Rows với Starts (để phát hiện ước lượng sai).', 'Nhìn cột Buffers (để biết bước nào đọc nhiều block nhất).', 'Xem Predicate Information: access tìm thẳng, filter đọc rồi mới bỏ (để biết index có được tận dụng không).'],
  facts: ['Cost là đơn vị ước lượng nội bộ, không phải thời gian. Đừng so cost giữa hai câu khác nhau.', 'EXPLAIN PLAN không biết giá trị bind thật, nên có thể khác kế hoạch đang chạy.', 'Bind variable peeking và adaptive cursor sharing khiến một câu có thể có nhiều kế hoạch con (child cursor).', 'Muốn giữ kế hoạch ổn định: SQL Plan Baseline (gói DBMS_SPM).', 'TEMP xuất hiện trong kế hoạch nghĩa là sort hoặc hash tràn khỏi PGA ra đĩa.'],
  trap: ['Tin vào EXPLAIN PLAN', 'Câu lệnh chậm trong ứng dụng nhưng EXPLAIN PLAN trông rất đẹp, vì đó chỉ là dự đoán. Dùng DISPLAY_CURSOR với sql_id của câu đang chậm (để xem kế hoạch thật sự được dùng).'],
  quiz: [['E-Rows = 5, Starts = 2000, A-Rows = 10000. Ước lượng thế nào?', [['Sai 2000 lần', 'E-Rows tính cho mỗi lần chạy, phải nhân với Starts.'], ['Chính xác', 'Đúng. 5 × 2000 = 10000.'], ['Không so được', 'So được khi nhân E-Rows với Starts.']], 1],
    ['Điều kiện nằm ở filter thay vì access nghĩa là gì?', [['Index được dùng tối ưu', 'Khi đó điều kiện nằm ở access.'], ['Câu lệnh lỗi', 'Kế hoạch vẫn chạy bình thường.'], ['Dòng được đọc lên rồi mới bị loại', 'Đúng. Có thể cần index phù hợp hơn.']], 2]]
};

const OPT2 = {
  fn: ['Hàm bọc cột', "SELECT * FROM luot_phat\nWHERE TRUNC(phat_luc) = DATE '2026-12-30';", "SELECT * FROM luot_phat\nWHERE phat_luc >= DATE '2026-12-30'\n  AND phat_luc <  DATE '2026-12-31';", [1e6, 2700], 'TRUNC(phat_luc) không dùng được index trên phat_luc. Nếu không sửa được code, tạo function-based index trên TRUNC(phat_luc).'],
  bind: ['Không dùng bind', "-- ứng dụng ghép chuỗi, mỗi id là một câu SQL mới\nSELECT * FROM bai_hat WHERE id = 101;\nSELECT * FROM bai_hat WHERE id = 102;", 'SELECT * FROM bai_hat WHERE id = :id;', [1000, 1], 'Mỗi câu khác chữ phải hard parse riêng, tốn CPU và chiếm shared pool. Dùng bind variable thì 1000 lần gọi chỉ hard parse một lần.', ' lần hard parse'],
  conv: ['Ép kiểu ngầm', '-- so_dien_thoai là VARCHAR2\nSELECT * FROM nguoi_nghe\nWHERE so_dien_thoai = 912345678;', "SELECT * FROM nguoi_nghe\nWHERE so_dien_thoai = '0912345678';", [1e6, 1], 'Oracle đổi điều kiện thành TO_NUMBER(so_dien_thoai) = 912345678, tức là bọc cột trong hàm. Có thể còn gặp ORA-01722 khi một dòng chứa chữ.'],
  like: ['LIKE bắt đầu bằng %', "SELECT * FROM bai_hat\nWHERE LOWER(ten) LIKE '%mưa%';", "CREATE INDEX bh_ten_ctx ON bai_hat (ten)\n  INDEXTYPE IS CTXSYS.CONTEXT PARAMETERS ('SYNC (ON COMMIT)');\nSELECT * FROM bai_hat WHERE CONTAINS(ten, 'mưa') > 0;", [1e6, 900], 'Oracle Text lập index theo từ. Kết quả là tìm theo từ, không hoàn toàn giống tìm chuỗi con.'],
  n1: ['Truy vấn N+1', "SELECT id, ten FROM ca_si FETCH FIRST 100 ROWS ONLY;\n-- rồi lặp 100 lần trong ứng dụng:\nSELECT * FROM bai_hat WHERE ca_si_id = :id;", 'SELECT c.id, c.ten, b.id, b.ten\nFROM (SELECT id, ten FROM ca_si FETCH FIRST 100 ROWS ONLY) c\nLEFT JOIN bai_hat b ON b.ca_si_id = c.id;', [101, 1], 'Giảm từ 101 lượt đi về mạng xuống còn 1. Hibernate hay gây lỗi này khi lazy loading.', ' lượt truy vấn'],
  plsql: ['Vòng lặp từng dòng', "FOR r IN (SELECT id FROM bai_hat WHERE nam < 2000) LOOP\n  UPDATE bai_hat SET the_loai = 'Xưa' WHERE id = r.id;\nEND LOOP;", "UPDATE bai_hat SET the_loai = 'Xưa'\nWHERE nam < 2000;", [10000, 1], 'Mỗi vòng lặp chuyển qua lại giữa PL/SQL và SQL. Viết một câu SQL; nếu buộc phải dùng PL/SQL thì BULK COLLECT và FORALL.', ' lần chạy UPDATE']
};
ORA['toi-uu'] = {
  viz: viz({ m: 'fn', v: 'a' }, s => { const [, a, b, [x, y], why, u = ' dòng đọc'] = OPT2[s.m];
    return chips('m', Object.entries(OPT2).map(([k, v]) => [k, v[0]]), s.m) + chips('v', [['a', 'Trước'], ['b', 'Sau']], s.v) + sql(s.v === 'a' ? a : b)
      + `<div class="bars">${bar('Trước', x, x, x.toLocaleString('vi') + u, true)}${bar('Sau', y, x, y.toLocaleString('vi') + u)}</div>` + say('', why) + '<p class="mute">Con số minh hoạ, không phải số đo thật.</p>'; }),
  code: `-- Câu lệnh tốn thời gian nhất còn trong shared pool
SELECT sql_id, executions, ROUND(elapsed_time / 1e6, 1) AS giay,
       buffer_gets, SUBSTR(sql_text, 1, 80) AS cau_lenh
FROM v$sql
ORDER BY elapsed_time DESC
FETCH FIRST 10 ROWS ONLY;
-- Phiên đang chờ gì
SELECT sid, sql_id, event, blocking_session
FROM v$session
WHERE status = 'ACTIVE' AND type = 'USER';
-- Hint: chỉ dùng khi đã hiểu vì sao optimizer chọn sai
SELECT /*+ INDEX(b bai_hat_ca_si_ix) */ * FROM bai_hat b WHERE ca_si_id = 42;`,
  steps: ['Xếp hạng câu lệnh theo tổng thời gian trong V$SQL hoặc AWR (để sửa cái gây tải nhiều nhất).', 'Lấy sql_id rồi xem kế hoạch thật bằng DISPLAY_CURSOR (để thấy đúng trường hợp chậm).', 'Kiểm tra thống kê bảng còn mới không (để loại nguyên nhân dễ sửa trước).', 'Viết lại điều kiện cho sargable và dùng bind variable (để tận dụng index và không hard parse).', 'Đo lại Buffers và thời gian (để chắc thay đổi có tác dụng).'],
  facts: ['Báo cáo AWR và ASH cần giấy phép Diagnostics Pack. Không có thì dùng Statspack miễn phí.', 'Histogram giúp optimizer khi dữ liệu lệch, ví dụ 99% dòng có trang_thai giống nhau.', 'Tăng array fetch size ở JDBC (mặc định 10) giảm mạnh số lượt đi về khi đọc nhiều dòng.', 'Hint sai cú pháp không báo lỗi mà bị bỏ qua âm thầm. Từ 19c, DBMS_XPLAN có mục Hint Report cho biết hint nào không được dùng.'],
};

const W = (a, b, x) => cols(box('blue', 'Ví của Khoa', `<p style="font-size:28px;font-weight:700">${a}</p>`), box('org', 'Ví của Lan', `<p style="font-size:28px;font-weight:700">${b}</p>`), box(x ? 'mint' : '', 'Tổng', `<p style="font-size:28px;font-weight:700">${a + b}</p>`));
const U = "UPDATE vi SET xu = xu - 50 WHERE ten = 'Khoa';\nUPDATE vi SET xu = xu + 50 WHERE ten = 'Lan';", UC = U + '\nCOMMIT;';
ORA['transaction'] = {
  def: 'Transaction gom nhiều câu lệnh thành một đơn vị: hoặc tất cả có hiệu lực khi COMMIT, hoặc không câu nào. Trong Oracle không có lệnh BEGIN: transaction tự mở ở câu DML đầu tiên và kết thúc bằng COMMIT, ROLLBACK hoặc một lệnh DDL.',
  viz: flow([['auto', 'JDBC autocommit bật, mất điện', [{ t: 'Ban đầu', p: 'Khoa gửi tặng Lan 50 xu. JDBC bật autocommit theo mặc định.', h: sql(U) + W(100, 20, 1) }, { t: 'Trừ xu của Khoa', p: 'Driver commit ngay sau câu đầu tiên.', h: sql(U, [0]) + W(50, 20) }, { t: 'Mất điện trước câu thứ hai', p: 'Khoa mất 50 xu còn Lan không nhận được. Tổng từ 120 còn 70.', h: sql(U, [], [1]) + W(50, 20) }]],
    ['tx', 'Có COMMIT, mất điện', [{ t: 'Câu DML đầu tiên mở transaction', p: 'Giá trị cũ được ghi vào undo (để có thể quay lại). Phiên khác vẫn thấy 100.', h: sql(UC, [0]) + W(50, 20) }, { t: 'Mất điện trước COMMIT', p: 'Khi mở lại, Oracle phát lại redo log rồi dùng undo để huỷ transaction chưa commit. Số dư trở về 100 và 20.', h: sql(UC, [], [1, 2]) + W(100, 20, 1) }]],
    ['err', 'Câu thứ hai bị lỗi', [{ t: 'Trừ xu của Khoa', p: 'Thay đổi đang chờ commit.', h: sql(UC, [0]) + W(50, 20) }, { t: 'Cộng xu cho Lan gặp lỗi', p: 'Oracle chỉ huỷ câu bị lỗi. Khác PostgreSQL, transaction vẫn tiếp tục và câu đầu vẫn còn hiệu lực.', h: sql(UC, [], [1]) + W(50, 20) }, { t: 'Ứng dụng vẫn COMMIT', p: 'Nếu code bỏ qua lỗi, 50 xu biến mất. Phải bắt ngoại lệ và ROLLBACK.', h: sql(UC, [2]) + W(50, 20) }]]]),
  code: `UPDATE vi SET xu = xu - 50 WHERE ten = 'Khoa' AND xu >= 50;  -- tự mở transaction
SAVEPOINT truoc_khi_ghi_log;
INSERT INTO nhat_ky (noi_dung) VALUES ('chuyển 50');   -- nếu lỗi:
ROLLBACK TO SAVEPOINT truoc_khi_ghi_log;               -- chỉ huỷ từ savepoint
UPDATE vi SET xu = xu + 50 WHERE ten = 'Lan';
COMMIT;
-- Trong PL/SQL
BEGIN
  chuyen_xu('Khoa', 'Lan', 50);
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;          -- ném lại lỗi, đừng nuốt
END;
/`,
  steps: ['Tắt autocommit ở driver, ví dụ `conn.setAutoCommit(false)` (để nhiều câu lệnh nằm chung transaction).', 'Kiểm tra số dòng bị tác động bằng SQL%ROWCOUNT hoặc giá trị trả về (để phát hiện số dư không đủ).', 'COMMIT khi xong, ROLLBACK khi có lỗi (để không để khoá treo).', 'Không COMMIT bên trong thủ tục dùng chung (để nơi gọi quyết định ranh giới transaction).'],
  facts: ['Redo ghi lại mọi thay đổi để làm lại sau sự cố; undo giữ giá trị cũ để huỷ và để đọc nhất quán.', 'COMMIT chờ LGWR ghi redo xuống đĩa. Đó là lý do commit từng dòng rất chậm.', 'Từ khoá BEGIN trong Oracle mở khối PL/SQL, không mở transaction.', '`PRAGMA AUTONOMOUS_TRANSACTION` cho phép ghi log và commit độc lập với transaction chính.', 'Thoát SQL*Plus bình thường sẽ tự COMMIT; đóng cửa sổ đột ngột thì ROLLBACK.'],
  trap: ['WHEN OTHERS THEN NULL', 'Khối này nuốt mọi lỗi, transaction dở dang vẫn được commit ở nơi gọi. Luôn ghi log rồi `RAISE` (để nơi gọi biết và rollback).'],
  quiz: [['Câu thứ ba trong transaction Oracle bị lỗi. Hai câu trước thì sao?', [['Tự động bị huỷ', 'Oracle chỉ huỷ câu bị lỗi.'], ['Vẫn còn, chờ COMMIT hoặc ROLLBACK', 'Đúng. Đây là statement-level rollback.'], ['Tự động được commit', 'Chỉ DDL hoặc COMMIT mới làm vậy.']], 1],
    ['Lệnh nào kết thúc transaction ngoài ý muốn?', [['SELECT', 'SELECT không ảnh hưởng transaction.'], ['SAVEPOINT', 'Chỉ đánh dấu một điểm.'], ['CREATE INDEX', 'Đúng. DDL tự commit.']], 2]]
};

const LV = ['READ COMMITTED', 'SERIALIZABLE', 'READ ONLY'];
const RO = 'ORA-01456: may not perform insert/delete/update operation inside a READ ONLY transaction';
const AN = {
  nonrep: ['Non-repeatable read', 'Đọc lại cùng dòng nhưng giá trị khác', l => [['SELECT xu; → 100', ''], ['', 'UPDATE vi SET xu = 30; COMMIT;'], [`SELECT xu; → ${l ? 100 : 30}`, '']], l => l ? [1, 'Mọi câu trong transaction đọc dữ liệu tại thời điểm transaction bắt đầu.'] : [0, 'Mỗi câu lệnh đọc dữ liệu tại SCN lúc câu đó bắt đầu, nên câu thứ hai thấy giá trị vừa commit.']],
  phantom: ['Phantom read', 'Chạy lại điều kiện thì xuất hiện dòng mới', l => [["COUNT(*) WHERE the_loai='Pop'; → 4", ''], ['', 'INSERT bài Pop mới; COMMIT;'], [`COUNT(*) lần nữa; → ${l ? 4 : 5}`, '']], l => l ? [1, 'Dòng mới có SCN lớn hơn thời điểm bắt đầu transaction nên không được thấy.'] : [0, 'Câu thứ hai đọc ở SCN mới nên đếm thêm dòng vừa thêm.']],
  lost: ['Lost update', 'Hai phiên cùng đọc 100 rồi ghi giá trị tự tính', l => [['SELECT xu; → 100', ''], ['', 'SELECT xu; → 100'], ['UPDATE xu = 110; COMMIT;', ''], ['', l === 2 ? 'UPDATE → ORA-01456' : l ? 'UPDATE → ORA-08177' : 'UPDATE xu = 120; COMMIT;']], l => l === 2 ? [1, RO + '.'] : l ? [1, "ORA-08177: can't serialize access for this transaction. Dòng đã bị sửa sau khi transaction bắt đầu, ứng dụng phải chạy lại."] : [0, 'Phiên B ghi đè, mất 10 xu của phiên A. Dùng `SET xu = xu + 20` hoặc SELECT FOR UPDATE để tránh.']],
  skew: ['Write skew', 'Hai bên cùng đọc, sửa hai dòng khác nhau, phá vỡ quy tắc chung', l => [['đếm người trực → 2', ''], ['', 'đếm người trực → 2'], [l === 2 ? 'Khoa nghỉ → ORA-01456' : 'Khoa nghỉ trực; COMMIT;', ''], ['', l === 2 ? 'Lan nghỉ → ORA-01456' : 'Lan nghỉ trực; COMMIT;']], l => l === 2 ? [1, RO + '.'] : l ? [0, 'SERIALIZABLE của Oracle thực chất là snapshot isolation: hai bên sửa hai dòng khác nhau nên không có ORA-08177. Kết quả không còn ai trực. PostgreSQL ở mức SERIALIZABLE thì chặn được trường hợp này.'] : [0, 'Hai bên sửa hai dòng khác nhau nên không ai chờ ai. Kết quả không còn ai trực.']]
};
ORA['isolation'] = {
  viz: viz({ l: '0', a: 'nonrep' }, s => { const l = +s.l, [n, d, t, v] = AN[s.a], [ok, why] = v(l);
    return chips('l', LV.map((x, i) => [String(i), x]), s.l) + chips('a', Object.entries(AN).map(([k, x]) => [k, x[0]]), s.a) + `<p>${d}.</p>` + timeline(t(l)) + `<div class="box ${ok ? 'mint' : 'org'}"><strong>${ok ? 'Không xảy ra' : 'Xảy ra'}: ${n}</strong><p>${md(why)}</p></div>`; }),
  code: `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;   -- câu đầu tiên của transaction
SET TRANSACTION READ ONLY;                      -- báo cáo nhất quán
ALTER SESSION SET ISOLATION_LEVEL = SERIALIZABLE;
-- Chặn write skew: khoá các dòng mà quyết định dựa vào
SELECT ten FROM lich_truc WHERE dang_truc = 'Y' FOR UPDATE;`,
  steps: ['Giữ READ COMMITTED cho nghiệp vụ thông thường (để có độ đồng thời tốt nhất).', 'Dùng SET TRANSACTION READ ONLY cho báo cáo nhiều câu lệnh (để các con số khớp nhau).', 'Dùng SELECT FOR UPDATE khi quyết định dựa trên dòng vừa đọc (để chặn lost update và write skew).', 'Bắt lỗi ORA-08177 rồi chạy lại nếu dùng SERIALIZABLE (để transaction vẫn hoàn thành).'],
  facts: ['Oracle chỉ có READ COMMITTED (mặc định), SERIALIZABLE và chế độ READ ONLY. Không có READ UNCOMMITTED và REPEATABLE READ.', 'Dirty read không bao giờ xảy ra ở Oracle, dù ở mức nào.', 'Nhất quán ở mức câu lệnh: một SELECT chạy 30 phút vẫn trả dữ liệu đúng tại thời điểm nó bắt đầu.', 'SERIALIZABLE có thể báo ORA-08177 cả khi dòng của bạn chưa bị sửa, vì thông tin được theo dõi theo block.'],
  quiz: [['Oracle hỗ trợ mức nào?', [['REPEATABLE READ', 'Oracle không có mức này.'], ['READ COMMITTED và SERIALIZABLE', 'Đúng, cộng thêm chế độ READ ONLY.'], ['READ UNCOMMITTED', 'Oracle không cho dirty read.']], 1],
    ['SERIALIZABLE trong Oracle có chặn write skew không?', [['Có, luôn báo ORA-08177', 'Lỗi này chỉ xuất hiện khi sửa dòng đã bị phiên khác sửa.'], ['Không, vì đó là snapshot isolation', 'Đúng. Cần FOR UPDATE hoặc khoá bảng.'], ['Có, nếu có index', 'Index không thay đổi điều này.']], 1]]
};

const dl = (R, F) => F.map(([n, t, p, k]) => ({ t, p, h: timeline(R, n) + cols(...['Dòng 1', 'Dòng 2'].map((r, i) => box(k[i] ? 'mint' : '', r, `<p>${k[i] || 'Không ai giữ khoá'}</p>`))) }));
ORA['lock'] = {
  def: 'Khoá dòng đảm bảo tại một thời điểm chỉ một transaction sửa một dòng. Deadlock xảy ra khi các transaction chờ khoá của nhau thành vòng tròn; Oracle phát hiện và huỷ câu lệnh đang chờ của một phiên, còn transaction đó phải tự ROLLBACK.',
  viz: flow([['bad', 'Khoá ngược thứ tự', dl([['UPDATE dòng 1', ''], ['', 'UPDATE dòng 2'], ['UPDATE dòng 2 → chờ', ''], ['', 'UPDATE dòng 1 → chờ'], ['ORA-00060', 'vẫn đang chờ'], ['ROLLBACK', 'được khoá dòng 1']], [
    [0, 'A khoá dòng 1', 'UPDATE tự lấy khoá dòng (TX) và giữ tới COMMIT hoặc ROLLBACK.', ['A giữ', '']], [1, 'B khoá dòng 2', 'Hai dòng khác nhau nên chưa ai phải chờ.', ['A giữ', 'B giữ']], [2, 'A cần dòng 2', 'B đang giữ nên A chờ.', ['A giữ', 'B giữ, A chờ']], [3, 'B cần dòng 1', 'A chờ B, B chờ A: vòng tròn khép kín.', ['A giữ, B chờ', 'B giữ, A chờ']],
    [4, 'Oracle báo ORA-00060 cho một phiên', 'Chỉ câu lệnh đang chờ bị huỷ, transaction của A vẫn còn và vẫn giữ dòng 1. Đây là điểm khác PostgreSQL. Trace file ghi lại hai câu lệnh liên quan.', ['A giữ, B chờ', 'B giữ']], [5, 'A phải ROLLBACK', 'Ứng dụng bắt ORA-00060, ROLLBACK rồi làm lại từ đầu. Lúc này B mới chạy tiếp.', ['B giữ', 'B giữ']]])],
    ['ok', 'Khoá cùng thứ tự', dl([['UPDATE dòng 1', ''], ['', 'UPDATE dòng 1 → chờ'], ['UPDATE dòng 2, COMMIT', ''], ['', 'được khoá, UPDATE dòng 1, 2, COMMIT']], [[0, 'A khoá dòng 1', 'Cả hai phiên quy ước khoá theo id tăng dần.', ['A giữ', '']], [1, 'B chờ dòng 1', 'B chưa giữ khoá nào nên không thể tạo vòng chờ.', ['A giữ, B chờ', '']], [2, 'A làm xong', 'COMMIT giải phóng mọi khoá.', ['', '']], [3, 'B chạy tiếp', 'Chậm hơn một chút nhưng không ai bị lỗi.', ['B giữ', 'B giữ']]])]]),
  code: `-- Khoá trước khi đọc để sửa
SELECT * FROM vi WHERE ten IN ('Khoa', 'Lan') ORDER BY ten FOR UPDATE WAIT 5;
SELECT * FROM vi WHERE ten = 'Khoa' FOR UPDATE NOWAIT;    -- bận thì ORA-00054 ngay
SELECT * FROM viec WHERE xong = 'N' FOR UPDATE SKIP LOCKED; -- hàng đợi
-- Khoá lạc quan
UPDATE bai_hat SET ten = 'Mới', version = version + 1
WHERE id = 101 AND version = 7;     -- 0 dòng nghĩa là có xung đột
-- Ai đang chặn ai
SELECT sid, serial#, blocking_session, event, seconds_in_wait
FROM v$session WHERE blocking_session IS NOT NULL;
-- Cho DDL chờ 30 giây thay vì lỗi ngay
ALTER SESSION SET DDL_LOCK_TIMEOUT = 30;`,
  steps: ['Quy ước thứ tự khoá, ví dụ id tăng dần (để không thể tạo vòng chờ).', 'Giữ transaction ngắn, không chờ người dùng khi đang giữ khoá (để phiên khác không treo).', 'Dùng FOR UPDATE WAIT n hoặc NOWAIT (để không chờ vô hạn; UPDATE thường chờ mãi mãi).', 'Bắt ORA-00060 thì ROLLBACK rồi thử lại (để nhả các khoá còn giữ).'],
  facts: ['SELECT thường không lấy khoá dòng và không bao giờ bị UPDATE chặn.', 'Khoá dòng lưu ngay trong block dữ liệu, nên Oracle không leo thang từ khoá dòng lên khoá bảng dù bạn khoá hàng triệu dòng.', 'Nguyên nhân treo hay gặp: khoá ngoại không có index, và phiên SQL Developer quên COMMIT.', '`FOR UPDATE` không đi cùng `FETCH FIRST` (ORA-02014). Muốn lấy một việc từ hàng đợi, mở cursor SKIP LOCKED rồi fetch một dòng.'],
  quiz: [['Phiên nhận ORA-00060 cần làm gì?', [['Không cần, Oracle đã huỷ cả transaction', 'Oracle chỉ huỷ câu lệnh. Các khoá trước đó vẫn được giữ.'], ['ROLLBACK rồi thử lại', 'Đúng.'], ['Chạy lại đúng câu bị lỗi', 'Dễ rơi vào deadlock lần nữa vì vẫn giữ khoá cũ.']], 1],
    ['Muốn báo ngay “đang có người sửa” thay vì để màn hình treo?', [['FOR UPDATE NOWAIT', 'Đúng. Nhận ORA-00054 ngay lập tức.'], ['LOCK TABLE', 'Khoá cả bảng, làm nặng thêm.'], ['READ ONLY', 'Không sửa được dữ liệu.']], 0]]
};

ORA['mvcc'] = {
  title: 'Undo và đọc nhất quán',
  def: 'Oracle ghi đè dòng ngay trong block và cất giá trị cũ vào undo. Mỗi câu lệnh có một mốc SCN (system change number); khi gặp block mới hơn mốc đó, Oracle dùng undo dựng lại bản cũ. Nhờ vậy đọc không chặn ghi, ghi không chặn đọc.',
  viz: viz({ x: 107, gone: false }, s => { const H = [[420, 110, 'Block hiện tại'], [350, 105, 'Undo'], [300, 100, 'Undo']], k = H.findIndex(h => h[1] <= s.x), lost = s.gone && k > 0;
    return tb(['Vị trí', 'luot_nghe', 'SCN thay đổi', 'Câu lệnh'], H.map((h, i) => [h[2], h[0], h[1], s.gone && i ? 'Undo đã bị ghi đè' : i === k ? 'Dùng bản này' : i < k ? 'Quá mới, lùi về bản cũ hơn' : 'Không cần tới']), { cls: (r, i) => s.gone && i ? 'drop' : i === k ? 'keep' : i < k ? 'bad' : '' })
      + say(lost ? 'ORA-01555: snapshot too old' : `Câu lệnh bắt đầu ở SCN ${s.x} đọc được ${H[k][0]}`, lost ? 'Câu lệnh cần bản cũ nhưng undo đã được dùng lại cho transaction khác, nên không dựng lại được dữ liệu.' : k ? `Oracle đi ngược ${k} bước trong undo tới khi SCN không vượt quá ${s.x}.` : 'Block hiện tại đủ cũ, không cần undo.')
      + acts([['gone', s.gone ? 'Khôi phục undo' : 'Ghi đè undo cũ']]); },
  { gone: s => { s.gone = !s.gone; } }, s => rng('x', 'SCN của câu lệnh', 100, 114, s.x)),
  code: `-- Xem dữ liệu quá khứ nhờ undo
SELECT * FROM bai_hat AS OF TIMESTAMP SYSTIMESTAMP - INTERVAL '15' MINUTE
WHERE id = 101;
-- Lịch sử từng phiên bản
SELECT versions_starttime, versions_operation, luot_nghe
FROM bai_hat VERSIONS BETWEEN TIMESTAMP MINVALUE AND MAXVALUE
WHERE id = 101;
-- Đưa cả bảng về trước lúc sửa nhầm
ALTER TABLE bai_hat ENABLE ROW MOVEMENT;
FLASHBACK TABLE bai_hat TO TIMESTAMP SYSTIMESTAMP - INTERVAL '15' MINUTE;`,
  steps: ['Ước lượng truy vấn dài nhất (để đặt UNDO_RETENTION đủ lớn).', 'Cho undo tablespace đủ chỗ (để undo không bị ghi đè sớm).', 'Không COMMIT trong vòng lặp đang đọc cùng bảng (để tránh tự gây ORA-01555).', 'Dùng Flashback Query ngay khi phát hiện sửa nhầm (để lấy lại dữ liệu trước khi undo hết hạn).'],
  facts: ['Oracle không cần VACUUM vì phiên bản cũ nằm ở undo, không nằm trong bảng.', 'DELETE không trả chỗ trống lại cho tablespace: high water mark vẫn giữ nguyên, full scan vẫn đọc đủ block. Thu gọn bằng `ALTER TABLE ... SHRINK SPACE` hoặc MOVE.', 'MOVE đổi ROWID nên phải rebuild index, trừ khi dùng `MOVE ONLINE` (từ 12.2).', 'PostgreSQL chọn cách ngược lại: giữ phiên bản cũ ngay trong bảng rồi dọn bằng VACUUM.'],
  trap: ['COMMIT nhiều lần trong vòng lặp để “nhẹ undo”', 'Vòng lặp đọc cursor lâu mà commit liên tục khiến undo của chính nó được phép ghi đè, cuối cùng gặp ORA-01555 giữa chừng. Viết một câu SQL duy nhất, hoặc chia việc theo khoảng khoá.'],
  quiz: [['UPDATE một dòng trong Oracle làm gì?', [['Tạo dòng mới trong bảng, giữ dòng cũ', 'Đó là cách của PostgreSQL.'], ['Sửa tại chỗ và ghi giá trị cũ vào undo', 'Đúng.'], ['Khoá cả bảng rồi ghi', 'Oracle chỉ khoá dòng.']], 1],
    ['ORA-01555 nghĩa là gì?', [['Undo cần để đọc nhất quán đã bị ghi đè', 'Đúng.'], ['Hết dung lượng bảng', 'Đó là nhóm lỗi ORA-0165x.'], ['Có deadlock', 'Deadlock là ORA-00060.']], 0]]
};

ORA['view-trigger'] = {
  code: `CREATE OR REPLACE VIEW bai_pop AS
  SELECT id, ten FROM bai_hat WHERE the_loai = 'Pop';
CREATE MATERIALIZED VIEW top_ca_si REFRESH COMPLETE ON DEMAND AS
  SELECT ca_si_id, SUM(luot_nghe) AS tong FROM bai_hat GROUP BY ca_si_id;
EXEC DBMS_MVIEW.REFRESH('TOP_CA_SI')

CREATE OR REPLACE TRIGGER bai_hat_ai
AFTER INSERT ON bai_hat
FOR EACH ROW
BEGIN
  INSERT INTO nhat_ky (noi_dung) VALUES ('INSERT ' || :NEW.id);
END;
/
-- Package: phần khai báo công khai và phần thân
CREATE OR REPLACE PACKAGE nhac_pkg AS
  FUNCTION tong_nghe(p_ca_si NUMBER) RETURN NUMBER;
END nhac_pkg;
/
CREATE OR REPLACE PACKAGE BODY nhac_pkg AS
  FUNCTION tong_nghe(p_ca_si NUMBER) RETURN NUMBER IS
    v_tong NUMBER;
  BEGIN
    SELECT NVL(SUM(luot_nghe), 0) INTO v_tong
    FROM bai_hat WHERE ca_si_id = p_ca_si;
    RETURN v_tong;
  END;
END nhac_pkg;
/`,
  steps: ['Tạo view cho truy vấn hay lặp lại (để định nghĩa nằm ở một chỗ).', 'Dùng materialized view cho phép gộp nặng (để đọc nhanh; FAST REFRESH cần materialized view log).', 'Gom thủ tục liên quan vào package (để có giao diện rõ và ít phải biên dịch lại).', 'Kiểm tra `SHOW ERRORS` hoặc USER_ERRORS sau khi tạo (để không bỏ sót đối tượng INVALID).', 'Chỉ dùng trigger cho việc phải luôn xảy ra (để không ẩn logic nghiệp vụ ở nơi khó thấy).'],
  facts: ['Trong thân trigger dùng `:NEW`, `:OLD` có dấu hai chấm; trong mệnh đề WHEN thì không có.', 'SELECT INTO không tìm thấy dòng nào báo NO_DATA_FOUND, nhiều hơn một dòng báo TOO_MANY_ROWS.', '`%TYPE` và `%ROWTYPE` lấy kiểu từ cột hoặc bảng, nên không phải sửa code khi cột đổi độ dài.', 'Dấu `/` trên một dòng riêng bảo SQL*Plus và SQL Developer chạy khối PL/SQL vừa viết.'],
  trap: ['Trigger đọc chính bảng đang bị sửa', 'Trigger FOR EACH ROW trên bai_hat mà SELECT từ bai_hat sẽ báo `ORA-04091: table is mutating`. Chuyển phần kiểm tra vào compound trigger, đoạn AFTER STATEMENT (để đọc khi câu lệnh đã xong), hoặc đưa logic ra thủ tục.']
};

ORA['bao-mat'] = {
  rep: [[/\$1/g, ':1']],
  code: `-- JDBC: PreparedStatement
--   "SELECT * FROM bai_hat WHERE ten = ?"
-- SQL động trong PL/SQL: truyền giá trị qua USING
EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM bai_hat WHERE ten = :t'
  INTO v_dem USING p_ten;
-- Tên bảng, tên cột động: kiểm tra trước khi ghép
v_sql := 'SELECT COUNT(*) FROM ' || DBMS_ASSERT.SQL_OBJECT_NAME(p_bang);

-- Quyền tối thiểu
CREATE USER app_doc IDENTIFIED BY "&mat_khau";
GRANT CREATE SESSION TO app_doc;
GRANT SELECT ON ca_si TO app_doc;
GRANT SELECT ON bai_hat TO app_doc;`,
  facts: ['Mỗi lệnh GRANT chỉ nhận một đối tượng. Muốn gọn thì cấp quyền cho ROLE rồi gán role.', 'Bind variable vừa chặn injection vừa giảm hard parse.', 'Thủ tục mặc định chạy bằng quyền của người tạo (AUTHID DEFINER), nên injection trong đó nguy hiểm hơn. Dùng `AUTHID CURRENT_USER` khi hợp lý.', 'Quyền nhận qua role không có tác dụng trong thủ tục AUTHID DEFINER; phải cấp trực tiếp. Đây là lý do hay gặp ORA-00942 trong package dù SELECT ngoài vẫn chạy.', 'Bảo mật theo dòng: Virtual Private Database (gói DBMS_RLS) tự thêm điều kiện vào truy vấn, có ở Enterprise Edition.']
};

ORA['backup'] = {
  rep: [[/Chỉ dump lúc 0 giờ/g, 'Chỉ export lúc 0 giờ'], [/Bản nền và WAL liên tục/g, 'RMAN và archived redo log'], [/phát lại WAL/g, 'áp archived redo log'], [/Vừa dump xong/g, 'Vừa export xong'], [/Con số của WAL/g, 'Con số của redo log']],
  def: 'RPO là lượng dữ liệu tối đa chấp nhận mất, RTO là thời gian tối đa để hoạt động lại. Database ở chế độ ARCHIVELOG kèm bản sao lưu RMAN cho phép phục hồi về một thời điểm bất kỳ (point-in-time recovery).',
  code: `-- Kiểm tra chế độ
SELECT log_mode, flashback_on FROM v$database;
-- RMAN: sao lưu vật lý
RMAN> BACKUP DATABASE PLUS ARCHIVELOG;
RMAN> RUN {
  SET UNTIL TIME "TO_DATE('2026-12-30 14:59', 'YYYY-MM-DD HH24:MI')";
  RESTORE DATABASE;
  RECOVER DATABASE;
}
RMAN> ALTER DATABASE OPEN RESETLOGS;
# Data Pump: export logic, chuyển giữa các phiên bản
expdp nhac@pdb1 schemas=NHAC directory=DATA_PUMP_DIR dumpfile=nhac.dmp
impdp nhac@pdb2 directory=DATA_PUMP_DIR dumpfile=nhac.dmp remap_schema=NHAC:NHAC_TEST`,
  facts: ['Với sai sót nhỏ, thử Flashback trước khi nghĩ tới RMAN: Flashback Query, Flashback Table, Flashback Drop, Flashback Database.', 'Ở chế độ NOARCHIVELOG chỉ quay về được lần sao lưu cuối, và phải tắt database khi sao lưu.', 'Data Pump không thay thế RMAN: không áp được redo để tiến tới một thời điểm.', 'Đầy vùng lưu archived log (FRA) làm database ngừng nhận ghi. Cần theo dõi dung lượng.', '`RMAN> RESTORE DATABASE VALIDATE;` kiểm tra bản sao lưu đọc được mà không ghi đè gì.'],
  trap: ['Coi Data Guard là backup', 'DELETE nhầm trên máy chính được chuyển sang standby gần như ngay lập tức. Data Guard giúp sẵn sàng cao, còn RMAN và Flashback giúp quay về quá khứ. Cần cả hai.']
};

ORA['sharding'] = {
  rep: [[/Replica (\d)/g, 'Standby $1'], [/replica 1/g, 'standby 1'], [/replica đồng bộ/g, 'standby đồng bộ'], [/replica trễ/g, 'standby trễ'], [/Planner/g, 'Optimizer']],
  code: `-- Interval partition: tự tạo partition cho tháng mới
CREATE TABLE luot_phat (
  id         NUMBER,
  phat_luc   DATE NOT NULL,
  bai_hat_id NUMBER(10)
)
PARTITION BY RANGE (phat_luc) INTERVAL (NUMTOYMINTERVAL(1, 'MONTH')) (
  PARTITION p_2025 VALUES LESS THAN (DATE '2026-01-01'),
  PARTITION p_2026_01 VALUES LESS THAN (DATE '2026-02-01')
);
-- Xoá dữ liệu cũ, giữ global index dùng được
ALTER TABLE luot_phat DROP PARTITION p_2025 UPDATE INDEXES;
-- Đưa dữ liệu nạp sẵn vào trong tích tắc (partition phải có sẵn)
ALTER TABLE luot_phat EXCHANGE PARTITION p_2026_01
  WITH TABLE luot_phat_nap;`,
  steps: ['Tối ưu truy vấn và nâng cấu hình máy trước (để tránh độ phức tạp chưa cần).', 'Dùng Data Guard cho sẵn sàng cao, Active Data Guard nếu cần đọc từ standby (để giảm tải máy chính).', 'Partition bảng rất lớn theo thời gian (để quét ít hơn và dọn dữ liệu cũ nhanh).', 'Dùng RAC khi cần nhiều máy cùng phục vụ một database (để chịu lỗi máy chủ; lưu trữ vẫn dùng chung).', 'Chỉ shard khi các cách trên không đủ (để không trả giá JOIN và transaction liên máy quá sớm).'],
  facts: ['Kiểu partition: RANGE, LIST, HASH, INTERVAL, REFERENCE và kết hợp hai cấp.', 'Partitioning là tuỳ chọn trả phí của Enterprise Edition. Active Data Guard và RAC cũng tính phí riêng ở nhiều trường hợp; kiểm tra giấy phép trước khi dùng.', 'Local index chia theo partition nên DROP PARTITION rất nhẹ. Global index phải được cập nhật hoặc sẽ UNUSABLE.', 'Data Guard có ba chế độ: Maximum Performance (bất đồng bộ), Maximum Availability và Maximum Protection (đồng bộ).', 'RAC không phải sharding: nhiều instance cùng mở một database trên lưu trữ chung.'],
  quiz: [['Standby của Data Guard giúp gì?', [['Tăng khả năng ghi', 'Mọi lượt ghi vẫn đi qua máy chính.'], ['Sẵn sàng cao, và đọc được nếu có Active Data Guard', 'Đúng.'], ['Thay thế backup', 'Lệnh xoá nhầm cũng được chuyển sang.']], 1],
    ['RAC khác sharding ở điểm nào?', [['RAC dùng chung một bộ dữ liệu, sharding chia dữ liệu ra', 'Đúng.'], ['RAC chỉ có một máy', 'RAC gồm nhiều máy chủ.'], ['Hai khái niệm giống nhau', 'Cách lưu dữ liệu khác hẳn.']], 0]]
};

ORA['nosql'] = {
  rep: [[/PostgreSQL, MySQL/g, 'Oracle, PostgreSQL'], [/pgvector, Milvus/g, 'Oracle 23ai, pgvector']],
  code: `-- Oracle cũng lưu và truy vấn JSON (12c trở lên)
CREATE TABLE su_kien (
  id   NUMBER PRIMARY KEY,
  data CLOB CHECK (data IS JSON)      -- từ 21c có kiểu JSON riêng
);
SELECT JSON_VALUE(data, '$.ten') AS ten
FROM su_kien
WHERE JSON_VALUE(data, '$.loai') = 'phat_nhac';
-- Trải mảng JSON thành dòng
SELECT s.id, j.bai
FROM su_kien s,
     JSON_TABLE(s.data, '$.danh_sach[*]' COLUMNS (bai NUMBER PATH '$.bai')) j;
CREATE SEARCH INDEX su_kien_ix ON su_kien (data) FOR JSON;`,
  facts: ['BASE (Basically Available, Soft state, Eventual consistency) là cách gọi đối lập với ACID.', 'JSON Relational Duality View (từ 23ai) cho phép đọc ghi cùng dữ liệu dưới dạng tài liệu JSON hoặc bảng quan hệ.', 'Quorum: với N bản sao, chọn R + W > N để tập đọc và tập ghi luôn giao nhau.', 'Oracle NoSQL Database là sản phẩm riêng, không phải Oracle Database.']
};
}

// Cú pháp Oracle của các bài lab khác PostgreSQL. Khoá: mã bài + số thứ tự. Bài không có ở đây thì viết giống hệt.
const EXORA = {
'kieu-du-lieu:0': ['SELECT ROUND(SUM(luot_nghe) / COUNT(luot_nghe), 2) AS tb\nFROM bai_hat;', 'NUMBER chia ra số thập phân nên không cần ép kiểu.'],
'kieu-du-lieu:1': ["SELECT TO_CHAR(ngay, 'YYYY-MM') AS thang, COUNT(*) AS so_luot\nFROM luot_thich\nGROUP BY TO_CHAR(ngay, 'YYYY-MM')\nORDER BY thang;", 'Trước 23ai, GROUP BY phải lặp lại biểu thức.'],
'rang-buoc:0': ['CREATE TABLE album (\n  id       NUMBER(10) PRIMARY KEY,\n  ten      VARCHAR2(200 CHAR) NOT NULL,\n  ca_si_id NUMBER(10) REFERENCES ca_si (id),\n  gia      NUMBER(12,2) CHECK (gia >= 0)\n);'],
'rang-buoc:1': ['ALTER TABLE bai_hat ADD (so_thich NUMBER(10) DEFAULT 0 NOT NULL);', 'DEFAULT đứng trước NOT NULL, không có từ khoá COLUMN.'],
'dml:1': ["MERGE INTO ca_si c\nUSING (SELECT 3 AS id, 'Chi' AS ten, 'Việt Nam' AS quoc_gia FROM dual) m\nON (c.id = m.id)\nWHEN MATCHED THEN UPDATE SET c.quoc_gia = m.quoc_gia\nWHEN NOT MATCHED THEN INSERT (id, ten, quoc_gia) VALUES (m.id, m.ten, m.quoc_gia);"],
'dml:2': ["UPDATE bai_hat\nSET the_loai = 'K-Pop'\nWHERE the_loai = 'Pop'\n  AND ca_si_id IN (SELECT id FROM ca_si WHERE quoc_gia = 'Hàn Quốc');", 'UPDATE ... FROM chỉ có từ 23ai.'],
'where:1': ["SELECT ten FROM bai_hat WHERE LOWER(ten) LIKE '%đêm%';", 'Oracle không có ILIKE.'],
'null:1': ["SELECT ten FROM ca_si WHERE quoc_gia <> 'Việt Nam' OR quoc_gia IS NULL;\n-- hoặc: WHERE LNNVL(quoc_gia = 'Việt Nam')"],
'order-by:0': ['SELECT id, ten\nFROM bai_hat\nORDER BY luot_nghe DESC NULLS LAST, id\nFETCH FIRST 3 ROWS ONLY;'],
'order-by:1': ['SELECT id, ten\nFROM bai_hat\nWHERE id > 104\nORDER BY id\nFETCH FIRST 4 ROWS ONLY;'],
'order-by:2': ['SELECT ca_si_id, ten FROM (\n  SELECT ca_si_id, ten,\n    ROW_NUMBER() OVER (PARTITION BY ca_si_id ORDER BY nam DESC, id DESC) AS stt\n  FROM bai_hat\n  WHERE ca_si_id IS NOT NULL\n) WHERE stt = 1\nORDER BY ca_si_id;', 'Oracle không có DISTINCT ON.'],
'group-by:2': ['SELECT COUNT(*) AS tong_bai,\n       COUNT(CASE WHEN nam >= 2023 THEN 1 END) AS bai_moi,\n       COUNT(goc_id) AS bai_cover\nFROM bai_hat;', '19c chưa có FILTER.'],
'subquery:2': ['SELECT c.ten AS ca_si, x.ten AS bai\nFROM ca_si c\nCROSS JOIN LATERAL (\n  SELECT b.ten FROM bai_hat b\n  WHERE b.ca_si_id = c.id\n  ORDER BY b.luot_nghe DESC NULLS LAST, b.id\n  FETCH FIRST 2 ROWS ONLY\n) x;'],
'cte:1': ['SELECT ten, LEVEL AS cap\nFROM playlist\nSTART WITH id = 1\nCONNECT BY PRIOR id = cha_id;', 'CTE đệ quy cũng được, nhưng viết WITH cay (id, ten, cap) AS và bỏ RECURSIVE.'],
'cte:2': ["SELECT ten, SUBSTR(SYS_CONNECT_BY_PATH(ten, ' / '), 4) AS duong_dan\nFROM playlist\nSTART WITH cha_id IS NULL\nCONNECT BY PRIOR id = cha_id;", 'SYS_CONNECT_BY_PATH luôn thêm dấu phân cách ở đầu, SUBSTR cắt phần đó.'],
'tap-hop:0': ['SELECT id FROM nguoi_nghe\nMINUS\nSELECT nguoi_nghe_id FROM luot_thich;'],
'erd:0': ['CREATE TABLE playlist_bai_hat (\n  playlist_id NUMBER(10) REFERENCES playlist (id),\n  bai_hat_id  NUMBER(10) REFERENCES bai_hat (id),\n  CONSTRAINT playlist_bai_hat_pk PRIMARY KEY (playlist_id, bai_hat_id)\n);'],
'khoa:0': ["-- Tìm tên ràng buộc trước (Oracle tự sinh dạng SYS_C...)\nSELECT constraint_name FROM user_cons_columns\nWHERE table_name = 'LUOT_THICH' AND column_name = 'BAI_HAT_ID';\n\nALTER TABLE luot_thich DROP CONSTRAINT &ten_rang_buoc;\nALTER TABLE luot_thich ADD CONSTRAINT lt_bai_hat_fk\n  FOREIGN KEY (bai_hat_id) REFERENCES bai_hat (id) ON DELETE CASCADE;\nUPDATE bai_hat SET goc_id = NULL WHERE goc_id = 101;\nDELETE FROM bai_hat WHERE id = 101;", 'Câu tìm tên trả về cả khoá chính lẫn khoá ngoại; xem constraint_type = \'R\' trong USER_CONSTRAINTS để chọn đúng.'],
'chuan-hoa:0': ['CREATE TABLE the_loai (\n  id  NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  ten VARCHAR2(100 CHAR) NOT NULL UNIQUE\n);\nINSERT INTO the_loai (ten)\nSELECT DISTINCT the_loai FROM bai_hat;'],
'phi-chuan-hoa:0': ['ALTER TABLE bai_hat ADD (so_thich NUMBER(10) DEFAULT 0 NOT NULL);\nUPDATE bai_hat b\nSET so_thich = (SELECT COUNT(*) FROM luot_thich t WHERE t.bai_hat_id = b.id);'],
'b-tree:0': ['CREATE INDEX bai_hat_ca_si_ix ON bai_hat (ca_si_id);', 'Oracle bắt buộc đặt tên index.'],
'b-tree:1': ['CREATE INDEX bai_hat_loai_nghe_ix ON bai_hat (the_loai, luot_nghe DESC);'],
'explain:0': ["EXPLAIN PLAN FOR SELECT ten FROM bai_hat WHERE luot_nghe = 777;\nSELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);", 'Lab chạy PostgreSQL nên kế hoạch hiển thị theo định dạng của PostgreSQL.'],
'toi-uu:0': ["SELECT nguoi_nghe_id, bai_hat_id\nFROM luot_thich\nWHERE ngay >= DATE '2026-02-01' AND ngay < DATE '2026-03-01';", 'Dùng DATE \'...\' để không phụ thuộc NLS_DATE_FORMAT.'],
'transaction:0': ["UPDATE vi SET xu = xu - 50 WHERE ten = 'Khoa';\nUPDATE vi SET xu = xu + 50 WHERE ten = 'Lan';\nCOMMIT;", 'Không có BEGIN: transaction tự mở ở câu UPDATE đầu tiên.'],
'transaction:1': ["UPDATE vi SET xu = xu + 5 WHERE ten = 'Lan';\nSAVEPOINT a;\nUPDATE vi SET xu = xu - 5 WHERE ten = 'Khoa';\nROLLBACK TO SAVEPOINT a;\nCOMMIT;"],
'mvcc:0': ["SELECT versions_xid, versions_operation, luot_nghe\nFROM bai_hat VERSIONS BETWEEN SCN MINVALUE AND MAXVALUE\nWHERE id = 101;", 'Oracle không có xmin và ctid; xem lịch sử phiên bản qua undo.'],
'view-trigger:1': ['CREATE TABLE nhat_ky (bai_hat_id NUMBER(10), cu NUMBER(10), moi NUMBER(10));\n\nCREATE OR REPLACE TRIGGER bai_hat_nghe_au\nAFTER UPDATE OF luot_nghe ON bai_hat\nFOR EACH ROW\nBEGIN\n  INSERT INTO nhat_ky VALUES (:NEW.id, :OLD.luot_nghe, :NEW.luot_nghe);\nEND;\n/', 'Thân trigger viết liền, không cần function riêng.'],
'bao-mat:0': ['GRANT SELECT ON ca_si TO app_doc;\nGRANT SELECT ON bai_hat TO app_doc;', 'Mỗi GRANT chỉ nhận một đối tượng.'],
'sharding:0': ["CREATE TABLE luot_phat (id NUMBER(10), phat_luc DATE NOT NULL)\nPARTITION BY RANGE (phat_luc) (\n  PARTITION luot_phat_2025 VALUES LESS THAN (DATE '2026-01-01'),\n  PARTITION luot_phat_2026 VALUES LESS THAN (DATE '2027-01-01')\n);", 'Chỉ khai báo cận trên. Dữ liệu trước 2025 cũng rơi vào partition đầu.'],
'nosql:0': ["SELECT id, JSON_VALUE(data, '$.thiet_bi.ten') AS thiet_bi\nFROM su_kien\nWHERE JSON_VALUE(data, '$.loai') = 'phat';"]
};

// Đổi SEED của PostgreSQL thành script chạy được trong Oracle
const oraSeed = (extra = '') => (SEED + extra).trim().split(/;\s*\n/).map(s => s.trim().replace(/;$/, '')).filter(Boolean).flatMap(s => {
  const m = s.match(/^INSERT INTO (\w+) VALUES\s*([\s\S]+)$/);
  if (!m) return [s.replace(/\binteger\b/g, 'NUMBER(10)').replace(/\btext\b/g, 'VARCHAR2(200 CHAR)').replace(/\bdate\b/g, 'DATE') + ';'];
  return m[2].match(/\((?:[^()']|'[^']*')*\)/g).map(r => `INSERT INTO ${m[1]} VALUES ${r.replace(/'(\d{4}-\d\d-\d\d)'/g, "DATE '$1'")};`);
}).join('\n') + '\nCOMMIT;';
if (typeof module !== 'undefined') module.exports = { ORA, EXORA };
