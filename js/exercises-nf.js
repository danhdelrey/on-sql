// Bài tập lab cho các dạng chuẩn. pre: bảng thô tạo sẵn; raw: 1 để kèm bảng thô khi chép dữ liệu cho Oracle.
{
const P = {
  ds: `CREATE TABLE album_tho (album_id integer PRIMARY KEY, ten_album text NOT NULL, bai_hat text NOT NULL);
INSERT INTO album_tho VALUES (1,'Mùa hạ','Mưa đầu hạ, Phố cũ, Về nhà'),(2,'Khơi xa','Gió biển, Đêm trắng');
`,
  cot: `CREATE TABLE album_cot (album_id integer PRIMARY KEY, bai_1 text, bai_2 text, bai_3 text);
INSERT INTO album_cot VALUES (1,'Mưa đầu hạ','Phố cũ','Về nhà'),(2,'Gió biển','Đêm trắng',NULL);
`,
  n1: `CREATE TABLE album_tho (album_id integer, stt integer, bai_hat text NOT NULL, ten_album text NOT NULL, nam integer, PRIMARY KEY (album_id, stt));
INSERT INTO album_tho VALUES (1,1,'Mưa đầu hạ','Mùa hạ',2021),(1,2,'Phố cũ','Mùa hạ',2021),(1,3,'Về nhà','Mùa hạ',2021),(2,1,'Gió biển','Khơi xa',2020),(2,2,'Đêm trắng','Khơi xa',2020);
`,
  bad: `CREATE TABLE album_tho (album_id integer, stt integer, bai_hat text NOT NULL, ten_album text NOT NULL, nam integer, PRIMARY KEY (album_id, stt));
INSERT INTO album_tho VALUES (1,1,'Mưa đầu hạ','Mùa hạ',2021),(1,2,'Phố cũ','Mùa Hạ',2021),(2,1,'Gió biển','Khơi xa',2020),(2,2,'Đêm trắng','Khơi xa',2020),(3,1,'Nắng mới','Sương sớm',2023),(3,2,'Tàu đêm','Sương sớm',2024);
`,
  n2: `CREATE TABLE album_2nf (album_id integer PRIMARY KEY, ten_album text NOT NULL, ca_si_id integer NOT NULL, ten_ca_si text NOT NULL, quoc_gia text);
INSERT INTO album_2nf VALUES (1,'Mùa hạ',1,'An','Việt Nam'),(2,'Khơi xa',2,'Bình','Việt Nam'),(3,'Sương sớm',1,'An','Việt Nam'),(4,'Lặng',3,'Chi','Hàn Quốc');
`,
  hv: `CREATE TABLE dang_ky (hoc_vien text, mon text, giang_vien text NOT NULL, PRIMARY KEY (hoc_vien, mon));
INSERT INTO dang_ky VALUES ('Khoa','Piano','Thầy Tú'),('Lan','Piano','Thầy Tú'),('Lan','Guitar','Cô Vy'),('Minh','Piano','Cô Hà');
`,
  mv: `CREATE TABLE ca_si_tho (ca_si text, the_loai text, ngon_ngu text, PRIMARY KEY (ca_si, the_loai, ngon_ngu));
INSERT INTO ca_si_tho VALUES ('An','Pop','Việt'),('An','Pop','Anh'),('An','Ballad','Việt'),('An','Ballad','Anh'),('Bình','Rock','Việt'),('Bình','Rock','Anh'),('Bình','Rock','Nhật');
`
};
// Nội dung các bảng kèm khoá chính, khoá ngoại của chúng
const state = (...t) => t.map(([n, c]) => `SELECT '${n}' AS bang, concat_ws(' | ', ${c}) AS noi_dung FROM ${n}`).join(' UNION ALL ')
  + ` UNION ALL SELECT c.conrelid::regclass::text, CASE contype WHEN 'p' THEN 'khoá chính: ' ELSE 'khoá ngoại: ' END || (SELECT string_agg(a.attname, ', ' ORDER BY a.attname) FROM pg_attribute a WHERE a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)) FROM pg_constraint c WHERE contype IN ('p', 'f') AND conrelid IN (${t.map(([n]) => `'${n}'::regclass`).join(', ')}) ORDER BY 1, 2`;

Object.assign(EX, {
'phu-thuoc-ham': [
{ t: 'Tìm vi phạm phụ thuộc hàm', raw: 1, pre: P.bad, p: 'Bảng `album_tho` (album_id, stt, bai_hat, ten_album, nam). Theo nghiệp vụ, album_id → ten_album. Tìm album_id đang vi phạm. Cột: album_id.', s: 'SELECT album_id\nFROM album_tho\nGROUP BY album_id, ten_album;', h: 'Gom theo album_id rồi đếm số tên khác nhau: HAVING COUNT(DISTINCT ten_album) > 1.', a: 'SELECT album_id\nFROM album_tho\nGROUP BY album_id\nHAVING COUNT(DISTINCT ten_album) > 1;' },
{ t: 'Hai phụ thuộc cùng lúc', raw: 1, pre: P.bad, p: 'Vẫn bảng `album_tho`. Với mỗi album_id vi phạm album_id → (ten_album, nam) ở bất kỳ cột nào, trả album_id, so_ten, so_nam (số giá trị khác nhau).', s: 'SELECT album_id, COUNT(ten_album) AS so_ten, COUNT(nam) AS so_nam\nFROM album_tho\nGROUP BY album_id;', h: 'Dùng COUNT(DISTINCT ...) cho cả hai cột, và OR trong HAVING.', a: 'SELECT album_id,\n       COUNT(DISTINCT ten_album) AS so_ten,\n       COUNT(DISTINCT nam) AS so_nam\nFROM album_tho\nGROUP BY album_id\nHAVING COUNT(DISTINCT ten_album) > 1 OR COUNT(DISTINCT nam) > 1;' }],
'nf1': [
{ t: 'Tách danh sách trong ô', raw: 1, pre: P.ds, p: "Bảng `album_tho` (album_id, ten_album, bai_hat) lưu các bài cách nhau bằng dấu phẩy và một khoảng trắng. Trả mỗi bài một dòng. Cột: album_id, stt, bai.", s: 'SELECT album_id, 1 AS stt, bai_hat AS bai\nFROM album_tho;', h: "unnest(string_to_array(bai_hat, ', ')) WITH ORDINALITY AS x(bai, stt) trong CROSS JOIN LATERAL.", a: "SELECT t.album_id, x.stt, x.bai\nFROM album_tho t\nCROSS JOIN LATERAL unnest(string_to_array(t.bai_hat, ', '))\n  WITH ORDINALITY AS x(bai, stt);" },
{ t: 'Gom cột lặp thành dòng', raw: 1, pre: P.cot, p: 'Bảng `album_cot` (album_id, bai_1, bai_2, bai_3). Trả mỗi bài một dòng, bỏ ô NULL. Cột: album_id, stt, bai.', s: 'SELECT album_id, 1 AS stt, bai_1 AS bai\nFROM album_cot;', h: 'UNION ALL ba câu SELECT, mỗi câu một cột, kèm WHERE ... IS NOT NULL.', a: 'SELECT album_id, 1 AS stt, bai_1 AS bai FROM album_cot WHERE bai_1 IS NOT NULL\nUNION ALL\nSELECT album_id, 2, bai_2 FROM album_cot WHERE bai_2 IS NOT NULL\nUNION ALL\nSELECT album_id, 3, bai_3 FROM album_cot WHERE bai_3 IS NOT NULL;' }],
'nf2': [
{ t: 'Đưa về 2NF', raw: 1, pre: P.n1, p: 'Bảng `album_tho` (album_id, stt, bai_hat, ten_album, nam) có khoá (album_id, stt). Tạo bảng `album` (album_id, ten_album, nam) và `album_bai` (album_id, stt, bai_hat), có khoá chính và khoá ngoại, rồi chép dữ liệu sang.', s: 'CREATE TABLE album (\n  album_id  integer PRIMARY KEY,\n  ten_album text NOT NULL,\n  nam       integer\n);\nINSERT INTO album\nSELECT album_id, ten_album, nam FROM album_tho;', h: 'Thiếu DISTINCT nên trùng khoá. Sau đó tạo album_bai với PRIMARY KEY (album_id, stt) và REFERENCES album (album_id).', a: 'CREATE TABLE album (\n  album_id  integer PRIMARY KEY,\n  ten_album text NOT NULL,\n  nam       integer\n);\nINSERT INTO album\nSELECT DISTINCT album_id, ten_album, nam FROM album_tho;\n\nCREATE TABLE album_bai (\n  album_id integer REFERENCES album (album_id),\n  stt      integer,\n  bai_hat  text NOT NULL,\n  PRIMARY KEY (album_id, stt)\n);\nINSERT INTO album_bai\nSELECT album_id, stt, bai_hat FROM album_tho;', c: state(['album', 'album_id, ten_album, nam'], ['album_bai', 'album_id, stt, bai_hat']) }],
'nf3': [
{ t: 'Đưa về 3NF', raw: 1, pre: P.n2, p: 'Bảng `album_2nf` (album_id, ten_album, ca_si_id, ten_ca_si, quoc_gia). Tạo bảng `ca_si_3nf` (ca_si_id, ten_ca_si, quoc_gia) có khoá chính, chép dữ liệu, thêm khoá ngoại ở album_2nf rồi bỏ hai cột thừa.', s: 'CREATE TABLE ca_si_3nf (\n  ca_si_id  integer PRIMARY KEY,\n  ten_ca_si text NOT NULL,\n  quoc_gia  text\n);\nINSERT INTO ca_si_3nf\nSELECT DISTINCT ca_si_id, ten_ca_si, quoc_gia FROM album_2nf;', h: 'ALTER TABLE album_2nf ADD FOREIGN KEY (ca_si_id) REFERENCES ca_si_3nf (ca_si_id), DROP COLUMN ten_ca_si, DROP COLUMN quoc_gia.', a: 'CREATE TABLE ca_si_3nf (\n  ca_si_id  integer PRIMARY KEY,\n  ten_ca_si text NOT NULL,\n  quoc_gia  text\n);\nINSERT INTO ca_si_3nf\nSELECT DISTINCT ca_si_id, ten_ca_si, quoc_gia FROM album_2nf;\n\nALTER TABLE album_2nf\n  ADD FOREIGN KEY (ca_si_id) REFERENCES ca_si_3nf (ca_si_id),\n  DROP COLUMN ten_ca_si,\n  DROP COLUMN quoc_gia;', c: state(['album_2nf', 'album_2nf.*'], ['ca_si_3nf', 'ca_si_id, ten_ca_si, quoc_gia']) }],
'bcnf': [
{ t: 'Đưa về BCNF', raw: 1, pre: P.hv, p: 'Bảng `dang_ky` (hoc_vien, mon, giang_vien), với giang_vien → mon. Tạo `giang_vien` (ten, mon) và `hoc_vien_gv` (hoc_vien, giang_vien) có khoá chính, khoá ngoại, rồi chép dữ liệu.', s: 'CREATE TABLE giang_vien (\n  ten text PRIMARY KEY,\n  mon text NOT NULL\n);\nINSERT INTO giang_vien\nSELECT DISTINCT giang_vien, mon FROM dang_ky;', h: 'hoc_vien_gv có PRIMARY KEY (hoc_vien, giang_vien) và giang_vien REFERENCES giang_vien (ten).', a: 'CREATE TABLE giang_vien (\n  ten text PRIMARY KEY,\n  mon text NOT NULL\n);\nINSERT INTO giang_vien\nSELECT DISTINCT giang_vien, mon FROM dang_ky;\n\nCREATE TABLE hoc_vien_gv (\n  hoc_vien   text,\n  giang_vien text REFERENCES giang_vien (ten),\n  PRIMARY KEY (hoc_vien, giang_vien)\n);\nINSERT INTO hoc_vien_gv\nSELECT hoc_vien, giang_vien FROM dang_ky;', c: state(['giang_vien', 'ten, mon'], ['hoc_vien_gv', 'hoc_vien, giang_vien']) }],
'nf4': [
{ t: 'Đưa về 4NF', raw: 1, pre: P.mv, p: 'Bảng `ca_si_tho` (ca_si, the_loai, ngon_ngu), hai danh sách độc lập. Tạo `ca_si_the_loai` (ca_si, the_loai) và `ca_si_ngon_ngu` (ca_si, ngon_ngu) có khoá chính, rồi chép dữ liệu.', s: 'CREATE TABLE ca_si_the_loai (\n  ca_si    text,\n  the_loai text,\n  PRIMARY KEY (ca_si, the_loai)\n);\nINSERT INTO ca_si_the_loai\nSELECT ca_si, the_loai FROM ca_si_tho;', h: 'Mỗi cặp lặp lại theo cột thứ ba nên cần SELECT DISTINCT.', a: 'CREATE TABLE ca_si_the_loai (\n  ca_si    text,\n  the_loai text,\n  PRIMARY KEY (ca_si, the_loai)\n);\nINSERT INTO ca_si_the_loai\nSELECT DISTINCT ca_si, the_loai FROM ca_si_tho;\n\nCREATE TABLE ca_si_ngon_ngu (\n  ca_si    text,\n  ngon_ngu text,\n  PRIMARY KEY (ca_si, ngon_ngu)\n);\nINSERT INTO ca_si_ngon_ngu\nSELECT DISTINCT ca_si, ngon_ngu FROM ca_si_tho;', c: state(['ca_si_the_loai', 'ca_si, the_loai'], ['ca_si_ngon_ngu', 'ca_si, ngon_ngu']) },
{ t: 'Kiểm tra tách có mất mát không', raw: 1, pre: P.mv, p: 'Vẫn bảng `ca_si_tho`. Dựng lại bảng bằng cách JOIN phần (ca_si, the_loai) với phần (ca_si, ngon_ngu), rồi trả một dòng: so_goc (số dòng gốc) và so_ghep (số dòng sau khi ghép).', s: 'SELECT COUNT(*) AS so_goc,\n       COUNT(*) AS so_ghep\nFROM ca_si_tho a JOIN ca_si_tho b ON b.ca_si = a.ca_si;', h: 'Mỗi phần phải SELECT DISTINCT trước khi JOIN. Dùng hai subquery vô hướng.', a: 'WITH a AS (SELECT DISTINCT ca_si, the_loai FROM ca_si_tho),\n     b AS (SELECT DISTINCT ca_si, ngon_ngu FROM ca_si_tho),\n     g AS (SELECT a.ca_si, a.the_loai, b.ngon_ngu\n           FROM a JOIN b ON b.ca_si = a.ca_si)\nSELECT (SELECT COUNT(*) FROM ca_si_tho) AS so_goc, COUNT(*) AS so_ghep\nFROM g;' }]
});

const ct = s => s.replace(/\binteger\b/g, 'NUMBER(10)').replace(/\btext\b/g, 'VARCHAR2(200 CHAR)');
const A = (k, i) => EX[k][i].a;
Object.assign(EXORA, {
'nf1:0': ["SELECT t.album_id, n.stt,\n       TRIM(REGEXP_SUBSTR(t.bai_hat, '[^,]+', 1, n.stt)) AS bai\nFROM album_tho t\nCROSS JOIN LATERAL (\n  SELECT LEVEL AS stt FROM dual\n  CONNECT BY LEVEL <= REGEXP_COUNT(t.bai_hat, ',') + 1\n) n;", 'CONNECT BY LEVEL sinh dãy số, REGEXP_SUBSTR lấy phần tử thứ n.'],
'nf1:1': ['SELECT album_id, stt, bai\nFROM album_cot\nUNPIVOT (bai FOR stt IN (bai_1 AS 1, bai_2 AS 2, bai_3 AS 3));', 'UNPIVOT tự bỏ dòng NULL. Cách UNION ALL cũng chạy được trong Oracle.'],
'nf2:0': [ct(A('nf2', 0)) + '\nCOMMIT;'],
'nf3:0': [ct(A('nf3', 0)).replace(/ALTER TABLE[\s\S]+$/, 'ALTER TABLE album_2nf ADD CONSTRAINT album_ca_si_fk\n  FOREIGN KEY (ca_si_id) REFERENCES ca_si_3nf (ca_si_id);\nALTER TABLE album_2nf DROP (ten_ca_si, quoc_gia);'), 'Oracle bỏ nhiều cột bằng một mệnh đề DROP (...). ALTER TABLE cũng tự COMMIT phần INSERT phía trên.'],
'bcnf:0': [ct(A('bcnf', 0)) + '\nCOMMIT;'],
'nf4:0': [ct(A('nf4', 0)) + '\nCOMMIT;']
});
}
