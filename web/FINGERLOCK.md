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

## Ghi chú

- Trang HTML/CSS/JS được nhúng trong `firmware/lib/WebControl/web-page.h`, không tải thư viện hay font từ Internet.
- API và trang web đều chạy ngay trên ESP32 cổng 80. Trình duyệt tự cập nhật khoảng 1,5 giây.
- Quản lý ID 1–9, thống nhất với bàn phím hiện tại. Mẫu vân tay vẫn nằm trên AS608.
- Khi đăng ký vân tay trên web, mạch tạm ngừng kiểm tra mở cửa để tránh tranh chấp cảm biến.
- Thao tác đăng ký/xóa bằng bàn phím cũ có vòng chờ; nếu đang thao tác tại mạch, hoàn tất trước khi dùng web.
- Thư mục `web/` còn chứa bản Next.js cũ để tham khảo, không tham gia cách chạy này. Bài test proxy Next.js cũ không áp dụng cho firmware tự phát Wi-Fi.
- Cần kiểm tra trên mạch thật: thêm hai lần quét, hủy/hết giờ, xóa, đổi PIN và khởi động lại.
