# Product Backlog

Các tính năng đã chốt. ID không đổi và không dùng lại.

- **Ưu tiên**: Must / Should / Later
- **Lợi ích, Chi phí**: Thấp / Vừa / Cao
- **Trạng thái**: Chưa làm / Đang làm / Đã kiểm tra / Đã huỷ

| ID | Tính năng | Lợi ích | Chi phí | Ưu tiên | Xong khi | Trạng thái |
|---|---|---|---|---|---|---|
| BB-001 | Ghi bú, ngủ, tã | Cao | Vừa | Must | Từ màn hình chính, ghi tã (ướt/bẩn/cả hai) hoặc bắt đầu/dừng bú, ngủ trong tối đa 2 chạm, giờ tự điền. Cữ bú chọn được vú trái/vú phải/bình sữa, app nhớ lựa chọn lần trước, lượng sữa không bắt buộc. Tắt app mở lại, bộ đếm vẫn đúng. Không cần mạng | Đã kiểm tra |
| BB-002 | Màn hình Hôm nay | Cao | Thấp | Must | Mở app là thấy thời gian từ lần bú, ngủ, tã gần nhất và lịch hẹn hôm nay | Đã kiểm tra |
| BB-003 | Lịch sử theo ngày | Cao | Thấp | Must | Xem được từng ngày; sửa, xóa và ghi bù với giờ đã qua được. Bấm "Ghi bù" từ bất kỳ ngày nào, chọn được ngày đã qua ngay trong form và mục hiện đúng ở ngày đó; không chọn được ngày tương lai | Đã kiểm tra |
| BB-004 | Lịch tháng trực quan | Cao | Vừa | Must | Thấy tên việc/lịch hẹn ngay trên lịch tháng; thêm và sửa ngay tại đó, không chuyển trang | Đã kiểm tra |
| BB-005 | Nhắc hẹn qua Google Calendar | Cao | Thấp | Must | Bấm "Nhắc tôi" thì Google Calendar mở với đúng tên, ngày và giờ; lưu xong thì nhận được thông báo nhắc | Đã kiểm tra |
| BB-006 | Sao lưu ra file | Cao | Thấp | Should | Xuất file, cài lại app, nhập file thì đủ dữ liệu cũ | Đang làm |
| BB-007 | Cân nặng, chiều dài | Vừa | Thấp | Should | Lưu được kèm ngày và xem lại được | Đã kiểm tra |
| BB-008 | Đồng bộ hai điện thoại | Cao | Vừa | Must | Ghi lúc mất mạng, có mạng lại thì máy kia thấy; không mất hay trùng mục nào. Chưa đăng nhập thì không đọc được dữ liệu | Đã kiểm tra |
| BB-009 | Giao diện Việt/Anh/Đức | Vừa | Thấp | Must | Đổi ngôn ngữ trong cài đặt thì mọi nút, ngày tháng và thông báo đổi theo, không bị cắt chữ trên nút | Đã kiểm tra |
| BB-010 | Widget lịch hôm nay trên màn hình chính điện thoại | Vừa | Vừa | Later | Widget hiện giờ và tên các lịch hẹn/sự kiện hôm nay; thêm hoặc sửa trong app thì widget đổi theo; sang ngày mới tự hiện lịch ngày mới, không cần mở app | Chưa làm |
| BB-011 | Thống kê theo ngày | Cao | Vừa | Should | Chọn được ngày bất kỳ để xem. Đầu trang có số cữ bú, tổng ml sữa bình, tổng giờ ngủ, số tã ướt và bẩn. Có bảng 7 ngày gần nhất. Giấc ngủ qua nửa đêm được chia đúng cho hai ngày | Đã kiểm tra |
| BB-012 | Ghi hoạt động khác | Cao | Vừa | Should | Từ Hôm nay bấm "Khác", giờ tự điền và sửa được, nhập ghi chú rồi lưu. Mục hiện trong Lịch sử; sửa, xóa và ghi bù được | Đã kiểm tra |
| BB-013 | Màn hình chào | Vừa | Thấp | Should | Mỗi lần app khởi động lại, hiện "This app is for baby Bún ❤️" khoảng 1 giây rồi tự vào Hôm nay, chạm để bỏ qua. Chuyển từ app khác về thì không hiện. Câu này giữ tiếng Anh ở cả ba ngôn ngữ. Phía trên câu chào có tô bún (logo BB-014) chớp mắt và nhấc bún một lần; điện thoại tắt hiệu ứng động thì hiện hình tĩnh | Đã kiểm tra |
| BB-014 | Logo app: tô bún có mặt cười, đũa gắp bún | Vừa | Thấp | Should | Cài app lên điện thoại Android thì màn hình chính hiện logo này, không bị cắt khi biểu tượng bo tròn | Đã kiểm tra |
| BB-015 | Nhập giờ bằng số | Cao | Thấp | Should | Ở form ghi bù/sửa, form Khác và form lịch hẹn, chạm ô giờ thì hiện bàn phím số, không hiện đồng hồ; gõ `1430` ra `14:30`. Giờ sai thì báo lỗi và không lưu được | Đang làm |
| BB-016 | Tự thêm loại hoạt động | Vừa | Vừa | Should | Trong form Khác, tạo được loại mới (ví dụ "Tắm"), máy kia cũng chọn được. Ghi bằng loại đó chỉ cần một mốc giờ, ghi chú không bắt buộc; không chọn loại thì ghi chú vẫn bắt buộc. Lịch sử hiện tên loại và ghi chú nếu có. Đổi tên hoặc ẩn loại thì mục cũ vẫn còn | Đang làm |
| BB-017 | Tổng hợp theo tuần | Vừa | Thấp | Should | Trong bảng tổng hợp, chuyển được giữa "Theo ngày" (7 ngày qua) và "Theo tuần" (8 tuần gần nhất, thứ Hai đến Chủ nhật). Mỗi tuần hiện trung bình mỗi ngày của số cữ bú, ml sữa bình, giờ ngủ, tã ướt và tã bẩn. Hôm nay và ngày không ghi gì không tính vào trung bình; có hiện số ngày được tính | Đã kiểm tra |
