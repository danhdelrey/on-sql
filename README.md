# Ôn SQL

Trang tương tác bằng tiếng Việt để ôn lại SQL và database.

- 35 bài học, từ mô hình quan hệ, JOIN, window function, các dạng chuẩn 1NF đến 5NF, đến index, transaction, MVCC và sharding. Mỗi bài có mô phỏng bấm được và câu hỏi tự kiểm tra.
- Chọn hệ ở đầu trang: Oracle (mặc định, lấy 19c làm nền) hoặc PostgreSQL.
- Phòng lab chạy PostgreSQL thật trong trình duyệt bằng [PGlite](https://pglite.dev), có chấm bài tự động, kèm cách viết tương ứng trong Oracle.

Xem trang: https://danhdelrey.github.io/on-sql/

## Chạy trên máy

Trang là HTML, CSS và JS thuần, không cần build. Cần một web server tĩnh (để trình duyệt tải được worker và WebAssembly):

```
python3 -m http.server 8000
```

Rồi mở http://localhost:8000.

## Cấu trúc

- `js/lessons-1.js` đến `js/lessons-5.js`: nội dung và mô phỏng của 5 chặng
- `js/oracle.js`: nội dung ghi đè cho Oracle và lời giải Oracle của phòng lab
- `js/lessons-nf.js`, `js/exercises-nf.js`: chuỗi bài và bài tập về các dạng chuẩn
- `js/exercises.js`: dữ liệu mẫu và bài tập
- `js/db-worker.js`: chạy PostgreSQL trong web worker
- `js/app.js`, `js/core.js`: điều hướng và hàm dùng chung
- `lib/pglite`: PGlite 0.3.14, giấy phép Apache 2.0
