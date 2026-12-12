# Kiểm thử EcoLoop

## Bằng chứng và giới hạn

Ngày 12/12/2026. Xem [các lần chạy trên PR](https://github.com/nvtank/demoUIUX/pull/1/checks) để đối chiếu kết quả của commit mới nhất. Báo cáo này ghi lại các mốc đã quan sát.

| Kiểm tra | Bằng chứng |
| --- | --- |
| Kiểm tra cục bộ | 5 bài Node chạy trực tiếp trên mã nguồn, đọc cú pháp 41 tệp TS/TSX. Môi trường cục bộ nhận 403 khi tải npm nên các bước cần thư viện chạy trên GitHub Actions |
| Cài đặt, ESLint, TypeScript | Đã qua với npm ci, Node 22.18 và Prisma generate trong [lần chạy 48938672989](https://github.com/nvtank/demoUIUX/actions/runs/48938672989) |
| API và lưu trữ | 15 bài kiểm thử tính cả nhóm cha. PGlite cho hồi quy, PostgreSQL 16 trong Docker cho Prisma. Chạy migration, seed, mở lại API, kiểm tra ví và giỏ sau restart |
| Docker và Expo | Compose báo healthy, /health trả 200. Metro xuất được bundle Web, iOS và Android. Bản xuất JavaScript chưa chứng minh camera, GPS, SecureStore và haptic hoạt động trên máy thật |
| Chromium, khung nhìn 390 × 884 | Ở mốc trên, Ve Ve và Admin qua. Hộ gia đình đăng nhập, xem hướng dẫn, bỏ qua, tải lại, kiểm tra số dư rồi mở camera. Test dừng do bộ chọn trùng câu mô tả với nút chọn ảnh. PR đã chuyển sang chọn đúng nút và bổ sung bài đặt đơn. Xem kết quả hiện tại ở Checks |
| Thử thiết bị | Chưa chạy iOS Simulator, Android Emulator, iPhone hoặc Android thật. Chưa kiểm chứng mọi kích thước màn hình, quyền phần cứng và tốc độ chuyển cảnh |

## Đối chiếu giao diện

Đã xem ảnh kết xuất từ Chromium của [lần chạy 48938439146](https://github.com/nvtank/demoUIUX/actions/runs/48938439146) cạnh các frame Figma. Ảnh được tạo từ dữ liệu demo. Xem tệp web-smoke ở mục Artifacts của lần chạy tương ứng.

- 008 và G02 giữ thẻ ví 342 × 178 ở khung rộng 390. Spotlight đo vùng ví và đặt tooltip theo tọa độ thật. Trình duyệt không có thanh trạng thái iPhone nên vị trí dọc có chênh lệch. Số dư seed đã cộng các chuyến trước, khác số minh họa. Test đối chiếu số dư từ API.
- S051 cần bản đồ cao hơn, thẻ đơn gần đây xanh đậm và hai thẻ số liệu rộng đều. Đã điều chỉnh bố cục, giữ số liệu thật và ghi chú khoảng cách mô phỏng.
- A078 cần thẻ cảnh báo màu vàng và khối cơ cấu vật liệu trước nhóm vận hành. Đã chuyển chỉnh đơn giá vào kiểm kê để giữ dashboard gọn.
- Chưa có đối chiếu ảnh từng pixel cho đủ 211 frame. Các bảng kiểm kê cũ và biên bản ngày 05/12 trong thư mục này là tài liệu lịch sử.

## Chạy lại

Cần Docker, Node 22.18+ và cổng 4000, 8081 còn trống. Dùng checkout mới, file môi trường test và volume riêng. Smoke test tạo dữ liệu mẫu trong database demo. Tránh dùng chung database với phiên trình bày.

```bash
npm ci
npm run test:offline
npm run lint
npm run typecheck
npm test
npm run demo:env -- 127.0.0.1
docker compose up --build --wait
cd apps/mobile
npx expo export --platform all
cd ../..
npx playwright install chromium
npm run test:web
```

Playwright tự phục vụ nội dung của apps/mobile/dist. Ảnh ở test-results. Trên runner Linux tối giản dùng npx playwright install --with-deps chromium.

## Các tình huống cần thử trên thiết bị trước khi trình diễn

1. Hộ gia đình đăng nhập, từ chối quyền ảnh, chuyển sang nhập tay rồi cấp lại quyền. Chụp ảnh, kiểm tra nhãn mô phỏng và chỉnh vật liệu. Kiểm tra ảnh ngang, ảnh lớn, ánh sáng yếu và điều hướng quay lại.
2. Tạo đơn từ điện thoại. Kiểm tra bằng hai tài khoản khác trên hai phiên riêng. Ve Ve nhận, cân, chụp và bàn giao. Admin xem bằng chứng rồi đối soát. Gửi lại xác nhận cũ, hệ thống phải từ chối và giữ nguyên số dư.
3. Đổi quà, xác nhận sử dụng một lần, kiểm tra lịch sử sau khi đóng app. Thử sai mã và mã hết hạn trên dữ liệu thử nghiệm.
4. Mở lại ứng dụng, kiểm tra Spotlight đã bỏ qua, bật lại từ Trợ giúp. Kiểm tra bàn phím, safe area, chữ 120%, giảm chuyển động, bấm nhanh và cuộn trên thiết bị nhỏ.
