# Chia phần việc cho các agent

## Đã chốt

| Đợt | Phần việc | Tính năng | Thư mục được sửa |
|---|---|---|---|
| 1. Làm một mình | Nền móng | Khung app, thành phần dùng chung, lưu trên máy, khung ba ngôn ngữ | `app/`, trừ nội dung các thư mục tính năng |
| 2. Song song | Ghi nhanh và Hôm nay | BB-001, BB-002 | `app/src/features/tracking/` |
| 2. Song song | Lịch sử | BB-003 | `app/src/features/history/` |
| 2. Song song | Lịch và nhắc hẹn | BB-004, BB-005 | `app/src/features/calendar/` |
| 2. Song song | Cài đặt | BB-009, đổi màu | `app/src/features/settings/` |
| 3. Sau đợt 2 | Đồng bộ | BB-008 | `app/src/data/`, `supabase/` |
| 3. Sau đợt 2 | Đưa lên mạng | Cài được trên điện thoại | `.github/`, cấu hình PWA |

Mỗi agent tính năng được sửa thêm file câu chữ của tính năng đó trong `app/src/i18n/`.

### Quy tắc

- Các agent làm song song không sửa trùng file.
- Nền móng xong và được kiểm tra rồi mới bắt đầu đợt 2. Agent nền móng tạo sẵn màn hình trống, đường dẫn và file câu chữ cho từng tính năng.
- Trong đợt 2, phần dùng chung bị khóa. Agent cần thay đổi ở đó thì báo agent điều phối, không tự sửa.
- Agent điều phối là phiên chat chính với người dùng.
- Mỗi agent làm trên một nhánh git riêng. Agent điều phối kiểm tra rồi gộp từng nhánh một.
- Mỗi agent chỉ đọc `coding.md`, `ui-ux.md`, `data.md` và các dòng backlog của mình. Agent đồng bộ không cần `ui-ux.md`.

## Cần chốt

Chưa có.
