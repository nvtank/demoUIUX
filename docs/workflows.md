# Dữ liệu và API trong bản demo

Bản đồ thiết kế theo [Figma](figma-map.md). Xem [kiến trúc ban đầu](architecture.md) và [API Admin](admin-api.md) để tra cứu các module đã có. Đường dẫn dưới đây đi sau /api. GET /openapi.json trên cổng 4000 liệt kê operation và schema cho các luồng chính.

## Kiến trúc

Ứng dụng Expo Router dùng Zustand cho nháp thao tác theo tài khoản và TanStack Query cho dữ liệu hộ gia đình. Express kiểm tra chữ ký JWT và trạng thái người dùng trong PostgreSQL trước khi gọi router. Web đặt cookie HttpOnly SameSite Strict qua header X-EcoLoop-Client có giá trị web. Mobile gửi Bearer JWT từ SecureStore. Phiên hết hạn sau 8 giờ. Log chỉ lưu phương thức, mẫu đường dẫn, trạng thái và thời gian.

Migrations SQL có khóa giao dịch và sổ schema_migrations. Prisma Client 6 ánh xạ vật liệu, ảnh quét và giỏ thu gom. Các module SQL hiện có sử dụng pg với cùng database. Không dùng prisma db push hay migrate reset trên schema này. Client mobile chỉ gọi HTTP.

```mermaid
erDiagram
  users ||--o{ waste_scans : captures
  materials ||--o{ waste_scans : classifies
  users ||--o| waste_carts : owns
  waste_carts ||--o{ waste_cart_items : contains
  materials ||--o{ waste_cart_items : describes
  users ||--o| collector_verifications : submits
  users ||--o{ participants : joins
  challenges ||--o{ participants : includes
  users ||--o{ orders : books
  orders ||--o{ order_items : contains
  orders ||--o{ order_history : records
  orders ||--o| wallet_transactions : credits
  orders ||--o| earnings : pays
  stations ||--o{ orders : receives
  stations ||--o| iot_devices : monitors
  iot_devices ||--o{ iot_readings : samples
  users ||--o{ redemptions : owns
  vouchers ||--o{ redemptions : issues
```

| Nghiệp vụ | Nơi lưu |
| --- | --- |
| Hồ sơ, đối tác, tùy chọn | users, users.preferences, addresses, collector_verifications |
| Phân loại, giỏ thu gom | materials, waste_scans, waste_carts, waste_cart_items |
| Đặt đơn, trạng thái, ảnh | orders, order_items, order_history, orders.evidence, messages, reviews |
| Tích điểm và đổi quà | wallets, wallet_transactions, vouchers, redemptions |
| Hoạt động cộng đồng | challenges, participants, view challenge_progress, posts, comments, reactions |
| Bàn giao và đối soát | stations, view material_handoffs, inventory, earnings, withdrawals |
| Vận hành | station_dispatches, iot_devices, iot_readings, notifications, audit_logs |

## Hợp đồng nghiệp vụ

| HTTP | Quyền | Dữ liệu và hành vi |
| --- | --- | --- |
| GET /session, POST /auth/logout | Đăng nhập, xóa cookie | Web khôi phục danh tính và xóa cookie khi đăng xuất |
| POST /scans | Hộ | photo là data URI JPEG/PNG, tối đa 1.600.000 ký tự. Trả id, material, provider, confidence |
| GET /scans/{id} | Chính chủ | Ảnh và kết quả đã lưu. Không trả ảnh trong danh sách chung |
| GET, PUT /waste-cart | Hộ | revision và items gồm material_id, weight, note. PUT thay thế giỏ nếu revision còn đúng |
| POST /orders | Hộ | address, scheduled_at theo ISO, items và cartRevision khi gửi giỏ. Tạo đơn và dọn đúng phiên bản giỏ trong cùng giao dịch |
| POST /orders/{id}/{action} | Theo vai trò | Hộ cancel khi PENDING. Ve Ve online và đã duyệt accept hoặc reject. Người nhận đơn start, collect kèm items và evidence, handover kèm station_id |
| GET /admin/orders/{id}/evidence | Admin | Ảnh cân theo đơn |
| POST /admin/orders/{id}/verify | Admin | Chốt cân sau bàn giao. Ghi tồn kho, bút toán ví, thu nhập, trạng thái, thông báo và nhật ký cùng giao dịch |
| POST /vouchers/{id}/redeem | Hộ | Giảm tồn và trừ điểm có kiểm tra số dư. Tạo một mã duy nhất mỗi voucher mỗi hộ, hạn 30 ngày |
| GET /redemptions | Chính chủ | ACTIVE, EXPIRED hoặc USED. Hạn xác định theo thời gian máy chủ |
| POST /redemptions/{id}/use | Hộ | Gửi code. UPDATE có điều kiện theo chủ sở hữu, mã, hạn và trạng thái. Trả 409 nếu không dùng được |
| PUT /partner-verification | Ve Ve | Ảnh hồ sơ minh họa trong photo. Hồ sơ đã duyệt không được ghi đè |
| GET /admin/shippers/{id}/document | Admin | Ảnh xác minh đã nộp |
| PATCH /admin/materials/{id} | Admin | rate từ 1 đến 10.000. Đơn đã đặt giữ đơn giá đã chốt |
| POST, GET /admin/stations/{id}/readings | Admin | Mô phỏng fill_level, battery, temperature khi bật DEMO_MODE. GET trả 20 lần đọc mới nhất |

Phản hồi lỗi JSON có trường error. Mã 401 yêu cầu đăng nhập, 403 thiếu quyền, 409 xung đột đặt đơn hoặc đổi mã, 422 sai dữ liệu, 429 cần chờ. Ảnh đã qua kiểm tra chữ ký và kích thước cơ bản, chưa có hệ thống xử lý ảnh chuyên dụng.

## Các mốc triển khai

| Giai đoạn | Phạm vi |
| --- | --- |
| 1–2 | Đối chiếu thiết kế, biến màu, Inter, kiểu chữ và cấu trúc monorepo |
| 3–4 | Migrations 005–006, Prisma, giới hạn ảnh, RBAC, phiên đăng nhập và API |
| 5–7 | Hộ gia đình, Ve Ve, Admin và đối soát theo từng vai trò |
| 8 | Overlay Spotlight, quyền camera và vị trí, phản hồi chạm, chuyển động và giảm hiệu ứng |
| 9–10 | Bộ kiểm thử và kết quả thực tế trong TESTING.md. Kiểm thử phần cứng tách riêng |
