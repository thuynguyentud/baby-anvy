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
- Nút "Khác" (BB-012): nút ngang cao 48px, nằm dưới ba nút ghi, nền `--soft`, có biểu tượng và chữ. Bấm thì mở form gồm ghi chú (bắt buộc, tối đa 200 ký tự), ngày và giờ tự điền.
- Form ghi bù (BB-003): có ô ngày, không nhận ngày tương lai. Lưu xong, Lịch sử chuyển tới ngày vừa ghi.
- Lịch sử (BB-011): bấm tên ngày để chọn ngày bất kỳ. Đầu trang là thẻ tổng trong ngày. Nút "7 ngày qua" cạnh nút "Ghi bù" mở bảng 7 ngày, bấm một dòng để xem ngày đó.
- Thống kê: tã "cả hai" tính một lần ướt và một lần bẩn. Giấc ngủ qua nửa đêm hiện ở cả hai ngày, ghi rõ phần thuộc ngày đang xem.
- Màn hình chào (BB-013): nền `--bg`, chữ 20px ở giữa, trái tim 48px ở dòng riêng bên dưới.
- Màn hình đã duyệt trong [bản mẫu](../mockups/index.html): Hôm nay, Lịch, Lịch sử, form ghi bù, form Khác, bảng 7 ngày, màn hình chào.

## Cần chốt

Chưa có.
