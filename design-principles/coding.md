# Quy ước viết code

## Đã chốt

### Cấu trúc thư mục

Chia theo tính năng, mỗi agent nhận trọn một tính năng.

```
app/
  src/
    app/          khởi động, chuyển màn hình, thanh dưới
    features/     mỗi tính năng một thư mục: tracking, history, calendar, settings
    ui/           thành phần dùng chung: nút, thông báo, bảng trượt
    data/         lưu trên máy (IndexedDB), đồng bộ Supabase
    i18n/         vi, en, de
    styles/       biến CSS cho màu, cỡ chữ
supabase/         SQL tạo bảng và quy tắc truy cập
```

### Cách viết

- React + TypeScript, đóng gói bằng Vite. TypeScript bật `strict`, không dùng `any`.
- Thư viện: React Router (chuyển màn hình), Dexie (IndexedDB), Vitest và fake-indexeddb (kiểm tra tự động), thư viện của Supabase. Thêm thư viện khác phải hỏi người dùng.
- Tên file, tên hàm và ghi chú trong code bằng tiếng Anh. Tên trường dữ liệu đúng như `data.md`.
- Màu và cỡ chữ chỉ lấy từ biến CSS trong `styles/`, giá trị theo `ui-ux.md`.
- Tính năng chỉ đọc và ghi dữ liệu qua `data/`.
- Tính năng không gọi code của nhau, chỉ dùng chung qua `ui/`, `data/`, `i18n/`.
- `mockups/` chỉ để tham khảo giao diện, không chép code sang app.

### Phần dùng chung có sẵn

- Dữ liệu: `data/logs.ts`, `data/events.ts` (đọc bằng hàm `use...`, hàm ghi trả về `undo`), `data/time.ts`, `data/device.ts` (ngôn ngữ, màu).
- Giao diện: lấy từ `ui/index.ts`. Mỗi màn hình bọc trong `Screen`; ghi hoặc xóa xong gọi `useToast().show({ message, undo })`.
- Câu chữ: `useMessages(...)`; câu dùng chung ở `i18n/common.ts`. Ngày, giờ: `useFormat()`.
- CSS riêng của tính năng: file `*.module.css` trong thư mục tính năng.
- Mở Cài đặt: chuyển tới đường dẫn `/settings`.

### Ba ngôn ngữ (BB-009)

- Mọi chữ trên màn hình nằm trong `i18n/`. Mỗi tính năng có file câu chữ riêng. Thêm một câu thì thêm đủ cả ba ngôn ngữ.
- Ngày tháng hiển thị theo ngôn ngữ đang chọn.

### Kiểm tra trước khi báo xong

- Có kiểm tra tự động cho: tính giờ, lưu dữ liệu, đồng bộ, đủ câu ở ba ngôn ngữ.
- Mở app ở cỡ 360 x 800, đủ ngày/đêm và ba ngôn ngữ, so với bản mẫu và "Xong khi" trong backlog.

## Cần chốt

Chưa có.
