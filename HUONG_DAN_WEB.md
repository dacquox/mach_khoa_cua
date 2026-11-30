# Web trên ESP32

ESP32 tự phát Wi-Fi và chứa sẵn trang quản lý. Không cần MQTT, Internet, Node.js hay chạy thư mục Next.js.

## Cách dùng

1. Nạp firmware: `pio run -d firmware -t upload`.
2. Trên điện thoại hoặc máy tính, kết nối Wi-Fi **KhoaCuaVanTay**, mật khẩu **12345678**.
3. Nếu điện thoại báo không có Internet, chọn vẫn kết nối mạng này; tắt tính năng tự chuyển sang mạng khác nếu cần.
4. Mở trình duyệt, nhập **http://192.168.4.1** (dùng HTTP).

Trang web có số lượng và danh sách ID vân tay, thêm/xóa vân tay và đổi mật khẩu mở cửa.
Khi thêm vân tay, đặt cùng ngón tay hai lần theo hướng dẫn. Có thể hủy; hết 60 giây sẽ tự hủy.
Mật khẩu mở cửa gồm 4 chữ số, ban đầu là `1234`, được lưu sau khi tắt nguồn.

## Đổi tên / mật khẩu Wi-Fi

Sửa hai dòng trong `firmware/lib/WebControl/config.example.h` rồi nạp lại:

```cpp
#define LOCK_AP_SSID "KhoaCuaVanTay"
#define LOCK_AP_PASSWORD "12345678"
```

Có thể sao chép file này thành `lock-config.h` cùng thư mục để giữ cấu hình riêng ngoài Git.
Nếu đã có `lock-config.h` từ bản trước, đổi các khai báo trong đó sang hai tên ở trên.
Mật khẩu Wi-Fi phải dài 8–63 ký tự. Người kết nối Wi-Fi này có quyền quản lý vân tay, nên đổi mật khẩu mặc định trước khi dùng thực tế.

