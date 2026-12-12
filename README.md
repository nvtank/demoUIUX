# EcoLoop

Ứng dụng demo thu gom vật liệu tái chế tại Đà Nẵng. Hộ gia đình đặt chuyến, Ve Ve cân thực tế và đưa vật liệu về trạm. Admin xác nhận nhập kho để hệ thống ghi điểm và thu nhập.

[Đối chiếu 211 frame Figma](docs/figma-map.md) · [Kiến trúc và ERD](docs/architecture.md) · [API và dữ liệu mới](docs/workflows.md) · [Kiểm thử](docs/TESTING.md)

## Chạy từ thư mục gốc

Cần Node.js 22.18 hoặc 24, npm 10+ và Docker Desktop có Compose v2. Dùng dữ liệu giả lập trên mạng tin cậy. Cổng 4000 dành cho API và 8081 dành cho Expo. PostgreSQL chỉ nằm trong mạng Docker.

```bash
npm ci
npm run demo:env -- 127.0.0.1
docker compose up --build --wait
docker compose ps
npm run web
```

Mở [bản Web](http://127.0.0.1:8081/user/003), [health](http://127.0.0.1:4000/health) và [OpenAPI](http://127.0.0.1:4000/openapi.json). Docker tự chạy migration theo thứ tự và chỉ nạp mỗi phiên bản dữ liệu mẫu một lần. Khi đổi nhánh hãy chạy lại lệnh build. Script tạo hai file môi trường với khóa JWT và mật khẩu PostgreSQL ngẫu nhiên. File có sẵn được giữ nguyên.

| Vai trò | Email demo | Màn đầu khi đăng nhập |
| --- | --- | --- |
| Hộ gia đình | user@ecoloop.demo | /user/008 |
| Ve Ve | shipper@ecoloop.demo | /shipper/S051 |
| Admin | admin@ecoloop.demo | /admin/A078 |

Mật khẩu demo mặc định là `EcoLoop-demo-2026`. Nếu tự đặt `DEMO_PASSWORD`, dùng giá trị ở lần seed đầu tiên. Ba tài khoản có thể đăng nhập qua /user/003. API xác định vai trò từ tài khoản. Dùng ba hồ sơ trình duyệt riêng hoặc ba thiết bị để mở cả ba vai trò cùng lúc. Một cửa sổ ẩn danh mới có thể chia sẻ cookie với cửa sổ ẩn danh đang mở.

## Demo trên điện thoại

1. Cho máy tính và điện thoại vào cùng Wi-Fi. Dùng `ipconfig` trên Windows hoặc `ip addr` trên Linux để tìm IPv4 LAN của máy tính, ví dụ 192.168.1.20.
2. Khi chưa có file môi trường, thay 127.0.0.1 ở lệnh tạo cấu hình bằng IP đó. Nếu đã chạy bản Web, chỉnh `apps/mobile/.env` thành `EXPO_PUBLIC_API_URL=http://192.168.1.20:4000/api`. Khởi động lại Metro sau khi đổi biến.
3. Kiểm tra trên điện thoại bằng cách mở `http://192.168.1.20:4000/health`. Chỉ cho phép kết nối LAN cần thiết tới 4000 và 8081. Tránh mở cổng ra Internet.
4. Chạy các lệnh bên dưới. Dừng Metro Web cũ nếu nó đang chiếm 8081. Quét QR bằng Camera trên iOS hoặc Expo Go trên Android khi phiên bản cài đặt hỗ trợ SDK 54.

```bash
docker compose up --build --wait
npm start
```

Nếu muốn dùng cả trình duyệt qua LAN, thêm `http://192.168.1.20:8081` vào `CORS_ORIGINS` ở file gốc rồi chạy lại Compose. Dùng cùng hostname cho Web và API để gửi cookie. Trình duyệt cần localhost hoặc HTTPS cho camera và định vị. Có thể chọn ảnh thư viện và nhập địa chỉ thủ công. Khi dùng Expo Go, chỉ bật camera và vị trí khi cần.

Nếu Expo Go trên máy không hỗ trợ SDK 54, dùng development build. Dự án có sẵn `apps/mobile/eas.json`. Các lệnh EAS sau là tùy chọn, cần tài khoản, cấu hình ký và thiết bị phù hợp. Hãy kiểm tra hạn mức và chi phí trước khi chạy. Với bản cài độc lập, đặt EXPO_PUBLIC_API_URL tới API HTTPS truy cập được trong môi trường build.

```bash
cd apps/mobile
npx eas-cli login
npx eas-cli build --profile development --platform ios
npx eas-cli build --profile development --platform android
npx expo start --dev-client
```

## Kịch bản trình diễn

1. Hộ gia đình mở hướng dẫn, chạm Quét rác, cho phép camera hoặc chọn ảnh. Bộ nhận diện mô phỏng trả về vật liệu và độ tin cậy. Có thể sửa loại và khối lượng trước khi lưu giỏ.
2. Chọn địa chỉ, xác nhận số kg, chọn một ngày giờ trong tương lai và đặt lịch. Ghi lại mã đơn để tránh nhầm với đơn mẫu.
3. Ve Ve bật nhận đơn, chọn đúng mã, nhận chuyến, di chuyển, xác nhận số cân, chụp ảnh bằng chứng và bàn giao tại trạm.
4. Admin vào Nhập kho, chọn chuyến đang chờ, kiểm tra ảnh và xác nhận. Điểm bằng phần nguyên của tổng kg nhân đơn giá từng vật liệu. Mỗi đơn chỉ được ghi điểm và thu nhập một lần.
5. Hộ gia đình xem ví, lịch sử và đánh giá. Đổi ưu đãi, mở QR, xác nhận dùng tại quầy rồi xem mục Đã dùng. Thử đăng nhập lại và kiểm tra giỏ, điểm, voucher và Spotlight. Trong Trợ giúp có nút xem lại hướng dẫn.

## Phạm vi demo

- Phiên JWT, phân quyền, dữ liệu ảnh, sổ điểm, đơn thu gom, tin nhắn trong ứng dụng, trạng thái voucher và thao tác quản trị được xử lý trên API và PostgreSQL.
- Nhận diện AI dùng dữ liệu mô phỏng theo ảnh. OTP khôi phục chỉ cấp cho tài khoản demo. Mô phỏng cuộc gọi, GPS và bản đồ, tín hiệu IoT, QR bàn giao tại trạm, thao tác quầy voucher, thanh toán, rút tiền và gửi thông báo ra ngoài. Không có dịch vụ ngân hàng hay SMS thật.
- Ảnh được lưu trong cơ sở dữ liệu demo. Chỉ dùng ảnh minh họa, tuyệt đối tránh giấy tờ hoặc thông tin cá nhân thật. Không dùng cấu hình này làm production.

## Kiểm thử và vận hành

```bash
npm run lint
npm run typecheck
npm run test:offline
npm test
```

Bộ API tự khởi tạo PGlite hoặc container PostgreSQL 16 riêng, do đó cần Docker cho bộ đầy đủ. Hướng dẫn kiểm thử Web có trong [TESTING.md](docs/TESTING.md).

```bash
docker compose logs --tail 80 api
docker compose exec api node dist/setup.js
docker compose exec api node dist/setup.js --seed
docker compose down
```

`docker compose down` giữ dữ liệu. **Chỉ khi muốn xóa toàn bộ dữ liệu demo** mới chạy `docker compose down -v`, sau đó `docker compose up --build --wait`. Trạng thái Spotlight nằm trên thiết bị nên có thể mở lại qua Trợ giúp sau khi đặt lại database.
