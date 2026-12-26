# UI/UX

## Đã chốt

- Ấm áp, tối giản, dùng được bằng một tay.
- Màn hình Hôm nay: nút ghi nằm ở nửa dưới màn hình.
- Màn hình Lịch: lịch tháng ở trên, chi tiết ngày đang chọn và ô thêm việc ở dưới.
- Màu: Hồng (ban ngày) và Ban đêm (nền tối).

| Vai trò | Biến CSS | Hồng | Ban đêm |
|---|---|---|---|
| Nền | `--bg` | `#FDF3F5` | `#1A1417` |
| Thẻ | `--card` | `#FFFFFF` | `#261D21` |
| Chữ chính | `--text` | `#45262F` | `#EBDDD8` |
| Chữ phụ | `--muted` | `#7A5560` | `#B5A3A8` |
| Nền nút nhấn | `--accent` | `#F09AB2` | `#E8A0B4` |
| Chữ trên nút nhấn | `--on-accent` | `#451420` | `#2B1219` |
| Chữ và viền nhấn | `--accent-text` | `#A8345A` | `#E8A0B4` |
| Nền nút phụ | `--soft` | `#F9DDE4` | `#45303A` |
| Đường viền | `--line` | `#EBCBD4` | `#45353C` |

- Cỡ chữ: thường 16px, phụ 14px, tiêu đề 20px, thanh dưới 12px, tên việc trên lịch tháng 11px.
- Cỡ nút: nút ghi cao 104px, nút khác tối thiểu 48 x 48px.
- Bo góc: 12px, nút ghi 16px; không đổ bóng.
- Nút ghi có cả biểu tượng và chữ.
- Ghi hoặc xóa xong hiện thông báo kèm nút Hoàn tác, không hỏi lại.
- Thanh dưới có Hôm nay, Lịch, Lịch sử; Cài đặt ở góc trên.
- Nút "Khác" (BB-012): nút ngang cao 48px, nằm dưới ba nút ghi, nền `--soft`, có biểu tượng và chữ. Bấm thì mở form gồm loại (BB-016), ghi chú (tối đa 200 ký tự, bắt buộc khi không chọn loại), ngày và giờ tự điền.
- Form ghi bù (BB-003): có ô ngày, không nhận ngày tương lai. Lưu xong, Lịch sử chuyển tới ngày vừa ghi.
- Lịch sử (BB-011): bấm tên ngày để chọn ngày bất kỳ. Đầu trang là thẻ tổng trong ngày. Dưới cùng có ba nút "Tổng hợp", "Cân đo", "Ghi bù". "Tổng hợp" mở bảng 7 ngày, bấm một dòng để xem ngày đó.
- Thống kê: tã "cả hai" tính một lần ướt và một lần bẩn. Giấc ngủ qua nửa đêm hiện ở cả hai ngày, ghi rõ phần thuộc ngày đang xem.
- Đồng bộ (BB-008): nằm trong Cài đặt, mục "Đồng bộ hai điện thoại". Chưa đăng nhập vẫn ghi được; nút Đăng nhập mở form email và mật khẩu. Đăng nhập rồi thì hiện thẻ trạng thái (đang đồng bộ, đã đồng bộ lúc mấy giờ, mất mạng, lỗi) kèm email. Trạng thái chỉ hiện trong Cài đặt; không có nút Đăng xuất. Mẫu: `mockups/index.html`.
- Logo (BB-014): tô bún trắng có mặt cười, đũa gắp bún, nền hồng `#F09AB2`. File gốc: `app/public/logo.svg`; đổi logo thì xuất lại `icon-192.png`, `icon-512.png` và sửa `ui/NoodleBowl.tsx`. Màu của hình nằm trong các biến `--logo-*`; ban đêm nét viền là `#D0587E` để nổi trên nền tối.
- Màn hình Hôm nay: logo 48px không nền, không có sao, bên trái tiêu đề; nhấc bún một lần khi mở màn hình, cứ 5 giây chớp mắt một lần. Các màn hình khác không có logo.
- Màn hình chào (BB-013): nền `--bg`, tô bún 176px (logo không có nền hồng) ở trên, chữ 20px, trái tim 48px ở dòng riêng bên dưới. Tô bún nhấc bún một lần, chớp mắt một lần, ba ngôi sao sáng dần, xong trong 1 giây.
- Màn hình đã duyệt trong [bản mẫu](../mockups/index.html): Hôm nay, Lịch, Lịch sử, form ghi bù, form Khác, bảng 7 ngày, màn hình chào.
- Ô giờ (BB-015): chạm vào là chọn hết để gõ đè. Gõ 4 số tự thêm dấu hai chấm; `930` ra `09:30`.
- Loại hoạt động (BB-016): các nút loại nằm trên ô ghi chú, bấm lại để bỏ chọn. Nút "+ Loại mới" và "Sửa loại" mở bảng nhỏ để đặt tên, đổi tên hoặc ẩn. Thêm lại đúng tên đã ẩn thì loại cũ hiện lại.
- Tổng hợp theo tuần (BB-017): mỗi dòng ghi ngày thứ Hai đầu tuần và số ngày được tính. Ngày chỉ có phần cuối giấc ngủ đêm trước không tính là ngày có ghi.
- Cân đo (BB-007): danh sách mới nhất ở trên, bấm một dòng để sửa. Nhập kg và cm, dùng dấu phẩy hoặc chấm; chỉ cần một trong hai.
- Sao lưu (BB-006): hai nút "Xuất file" và "Nhập file" trong Cài đặt, kết quả hiện ngay bên dưới. Nhập file chỉ thêm mục thiếu hoặc mới hơn, không xóa gì trên máy.

## Cần chốt

Chưa có.
