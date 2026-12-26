# Cấu trúc dữ liệu

Dùng chung cho bản lưu trên máy và Supabase.

## Đã chốt

### `logs`: hoạt động của bé

| Trường | Ý nghĩa |
|---|---|
| `kind` | `feed`, `sleep`, `diaper` hoặc `other` (hoạt động khác, BB-012) |
| `started_at` | Giờ bắt đầu; với tã là giờ thay, với hoạt động khác là giờ làm |
| `ended_at` | Giờ kết thúc. Trống khi đang bú, đang ngủ; tã và hoạt động khác luôn trống |
| `detail` | Bú: `left`, `right`, `bottle`. Tã: `wet`, `dirty`, `both`. Ngủ, hoạt động khác: trống |
| `amount_ml` | Lượng sữa, không bắt buộc |
| `note` | Ghi chú, tối đa 200 ký tự. Chỉ có ở hoạt động khác, bắt buộc khi không có `activity_id` |

### `events`: việc và lịch hẹn

| Trường | Ý nghĩa |
|---|---|
| `title` | Tên việc |
| `date`, `time` | Ngày và giờ hẹn |

### Trường chung của hai bảng, phục vụ đồng bộ (BB-008)

| Trường | Ý nghĩa |
|---|---|
| `id` | Mã riêng, tạo ngay trên máy |
| `updated_at` | Lần sửa cuối |
| `deleted_at` | Giờ xóa. Mục đã xóa chỉ bị ẩn, không xóa hẳn |
| `user_id` | Tài khoản sở hữu; chưa đăng nhập thì không đọc được |

### Trường kỹ thuật, app tự điền

| Trường | Ý nghĩa |
|---|---|
| `pending` | Chỉ có trên máy: `1` khi mục chưa được gửi lên Supabase |
| `synced_at` | Chỉ có trên Supabase: giờ máy chủ nhận bản này, để máy kia biết còn thiếu mục nào |

### Quy tắc

- Quy tắc truy cập và điều kiện của bảng nằm trong `supabase/schema.sql`.

- Bộ đếm tính từ `started_at`, không lưu số giây đã chạy.
- Đổi bên giữa cữ bú: vẫn là một mục, `detail` là bên được chọn cuối cùng.
- Hai máy cùng sửa một mục: giữ bản có `updated_at` mới nhất.
- Hai máy cùng bắt đầu một hoạt động lúc mất mạng: giữ cả hai mục, người dùng tự xóa mục thừa.
- Ngôn ngữ và màu lưu riêng trên từng máy, không đồng bộ.

### Giai đoạn 7

Phần trên Supabase nằm trong `supabase/schema-stage-7.sql`, chạy sau `schema.sql`.

- `activities` (BB-016): loại hoạt động tự thêm, có `name` tối đa 30 ký tự. Ẩn một loại là điền `deleted_at`; mục cũ vẫn lấy được tên.
- `logs.activity_id` (BB-016): mã của loại, chỉ có ở hoạt động khác. Hoạt động khác phải có `note` hoặc `activity_id`.
- `measurements` (BB-007): `date`, `weight_g` (gam), `length_mm` (milimét), cần ít nhất một trong hai số đo.
- Cả hai bảng mới có đủ các trường chung phục vụ đồng bộ.
- File sao lưu (BB-006): JSON chứa cả bốn bảng, kể cả mục đã xóa. Khi nhập, mỗi mục giữ bản có `updated_at` mới nhất.

## Cần chốt

Chưa có.
