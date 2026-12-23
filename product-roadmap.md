# Product Roadmap

- **Tên app**: Baby_AnVy
- **Mục tiêu**: App cho điện thoại Android, ba ngôn ngữ Việt/Anh/Đức giúp ghi hoạt động của bé và xem lịch gia đình thật nhanh, ít thao tác, chỉ có những gì cần dùng. Bản đầu dùng được trước khi bé sinh, khoảng cuối tháng 3/2027.
- **Phạm vi**: Phase 1 (bảng giai đoạn bên dưới) là bản thử ý tưởng và quy trình làm việc của các agent. Về sau mở rộng lên vài chục màn hình.
- **Người dùng**: Hai vợ chồng, đều dùng điện thoại Android, chung một tài khoản, đăng nhập một lần trên mỗi máy. Giai đoạn đầu mẹ dùng là chính.
- **Thiết kế**: Xem thư mục `design-principles/`.
- **Công nghệ**: PWA viết bằng React + TypeScript, đóng gói bằng Vite, cài lên màn hình chính điện thoại Android, đăng trên GitHub Pages qua GitHub Actions. Dữ liệu lưu trên Supabase (gói miễn phí), kèm bản lưu trên máy để dùng khi mất mạng.

| Giai đoạn | Kết quả cần có | Trạng thái |
|---|---|---|
| 1. Phân tích yêu cầu | Chốt mục tiêu, người dùng, công nghệ và các tính năng Must | Hoàn thành |
| 2. Thiết kế (Design) | Chốt trong `design-principles/` trước khi viết code: nguyên tắc UI/UX, quy ước viết code (coding convention), cấu trúc dữ liệu chung (tính sẵn cho đồng bộ hai máy, BB-008), cách chia phần việc để các agent làm song song không sửa trùng file | Hoàn thành |
| 3. Bản chạy trên một máy | BB-001, BB-002, BB-003, BB-009 chạy được, có đủ hai màu. Cần trước: cài Node.js | Đang làm. BB-002, BB-003, BB-009 xong; BB-001 còn thiếu mở app khi mất mạng |
| 4. Lịch và nhắc hẹn | BB-004, BB-005 chạy được. Làm song song với giai đoạn 3 | Đang làm. BB-004 xong; BB-005 còn thử nhận thông báo trên điện thoại thật |
| 5. Supabase và đồng bộ | BB-008 chạy được. Cần trước: người dùng tạo dự án Supabase | Chưa làm |
| 6. Đưa lên GitHub Pages và dùng thử | App cài được trên điện thoại; các tính năng Must đạt điều kiện "Xong khi" trước cuối tháng 3/2027 | Chưa làm |
| 7. Bổ sung nếu còn thời gian | BB-006, BB-007 chạy được | Chưa làm |
