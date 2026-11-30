# Mạch khóa cửa vân tay sử dụng ESP32

Dự án xây dựng mạch khóa cửa sử dụng **ESP32**, cho phép mở cửa bằng vân tay đã đăng ký hoặc mật khẩu nhập trên bàn phím. ESP32 xử lý thông tin xác thực, điều khiển relay đóng/mở khóa và thông báo trạng thái qua màn hình LCD cùng còi buzzer.

## Chức năng chính

- Nhận dạng vân tay bằng cảm biến AS608 để mở cửa.
- Mở cửa bằng mật khẩu 4 chữ số; mật khẩu mặc định là `1234`.
- Đăng ký và xóa vân tay theo ID từ `1` đến `9` qua bàn phím.
- Hiển thị hướng dẫn và kết quả xác thực trên LCD 16×2 giao tiếp I2C.
- Phát âm báo khi nhấn phím, mở cửa hoặc xác thực không hợp lệ.
- Tự ngắt relay sau khi mở cửa, với thời gian chờ 1 giây trong chương trình.

## Thành phần chính

| Thành phần | Vai trò |
| --- | --- |
| ESP32 NodeMCU-32S | Điều khiển và xử lý hoạt động của hệ thống |
| Cảm biến vân tay AS608 | Thu nhận và đối chiếu vân tay |
| Bàn phím ma trận 4×3 | Nhập mật khẩu và chọn ID vân tay |
| LCD 16×2 I2C | Hiển thị thông tin và hướng dẫn thao tác |
| Relay | Điều khiển cơ cấu khóa cửa |
| Buzzer | Phát âm báo |
| Nút nhấn | Kích hoạt thao tác xóa vân tay |

## Cách sử dụng cơ bản

1. **Mở bằng vân tay:** đặt ngón tay đã đăng ký lên cảm biến.
2. **Mở bằng mật khẩu:** nhập đủ 4 chữ số trên bàn phím; hệ thống tự kiểm tra. Nhấn `*` để xóa ký tự vừa nhập.
3. **Đăng ký vân tay:** nhấn `#`, chọn ID từ `1` đến `9`, sau đó quét cùng một ngón tay hai lần theo hướng dẫn trên LCD.
4. **Xóa vân tay:** nhấn rồi thả nút xóa, chọn ID từ `1` đến `9` để xóa mẫu tương ứng.

## Web quản lý khóa cửa

ESP32 tự phát Wi-Fi **KhoaCuaVanTay** (mật khẩu mặc định **12345678**). Kết nối vào mạng này rồi mở **http://192.168.4.1** để xem số lượng/ID, thêm/xóa vân tay và đổi mật khẩu mở cửa. Không cần MQTT, Internet hay chạy máy chủ riêng. Xem [hướng dẫn](web/FINGERLOCK.md).
