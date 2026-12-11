# EcoLoop — Kiến trúc, ERD, Luồng trạng thái & Đặc tả API

Tài liệu tổng hợp cấu trúc cơ sở dữ liệu, vòng đời đơn thu gom và danh mục API toàn hệ thống (bổ sung cho `docs/admin-api.md`).

---

## 1. Sơ đồ ERD (Entity-Relationship Diagram)

```mermaid
erDiagram
    users ||--o| wallets : owns
    users ||--o{ addresses : saves
    users ||--o{ orders : creates_as_household
    users ||--o{ orders : collects_as_shipper
    users ||--o{ wallet_transactions : records
    users ||--o{ earnings : earns
    users ||--o{ withdrawals : requests
    users ||--o{ redemptions : redeems
    users ||--o{ cart_items : adds
    users ||--o{ shop_orders : places
    users ||--o{ posts : writes
    users ||--o{ comments : comments
    users ||--o{ reactions : reacts
    users ||--o{ notifications : receives
    users ||--o{ feedback : submits
    users ||--o{ incidents : reports
    users ||--o{ audit_logs : performs

    stations ||--o{ orders : receives
    stations ||--o{ inventory : stores
    stations ||--o{ station_dispatches : dispatches
    stations ||--o{ material_inspections : inspects

    materials ||--o{ order_items : measured_in
    materials ||--o{ inventory : tracked_in
    materials ||--o{ material_inspections : inspected_in

    orders ||--o{ order_items : contains
    orders ||--o{ order_history : logs
    orders ||--o{ rejections : rejected_by
    orders ||--o| reviews : rated_by
    orders ||--o{ messages : discusses

    vouchers ||--o{ redemptions : redeemed_as
    vouchers ||--o{ admin_campaigns : promoted_by

    categories ||--o{ products : groups
    products ||--o{ cart_items : in_cart
    products ||--o{ shop_items : ordered_in
    shop_orders ||--o{ shop_items : includes

    posts ||--o{ comments : has
    posts ||--o{ reactions : has
    challenges ||--o{ participants : joined_by
```

---

## 2. Sơ đồ chuyển trạng thái đơn thu gom (`orders.status`)

```mermaid
stateDiagram-v2
    [*] --> PENDING : Hộ gia đình tạo đơn (POST /api/orders)
    PENDING --> CANCELLED : Hộ gia đình hủy đơn (POST /api/orders/:id/cancel)
    PENDING --> PENDING : Ve Ve từ chối (POST /api/orders/:id/reject -> ghi bảng rejections)
    PENDING --> ACCEPTED : Ve Ve nhận đơn (POST /api/orders/:id/accept, SELECT ... FOR UPDATE)
    ACCEPTED --> IN_PROGRESS : Ve Ve bắt đầu di chuyển (POST /api/orders/:id/start)
    IN_PROGRESS --> COLLECTED : Ve Ve cân thực tế & chụp bằng chứng (POST /api/orders/:id/collect)
    COLLECTED --> HANDED_OVER : Ve Ve bàn giao về trạm (POST /api/orders/:id/handover)
    HANDED_OVER --> COMPLETED : Admin kiểm kho & chốt đối soát (POST /api/admin/orders/:id/verify)
    COMPLETED --> [*]
    CANCELLED --> [*]
```

**Đảm bảo toàn vẹn giao dịch khi Admin xác minh (`verify`):**
- Khóa hàng `orders` bằng `SELECT ... FOR UPDATE`.
- Chỉ cho phép chuyển từ `HANDED_OVER` → `COMPLETED` đúng 1 lần (gửi đồng thời lần 2 trả `409`).
- Trong cùng 1 transaction: ghi `order_history(VERIFIED & COMPLETED)`, cộng `wallets.balance`, ghi `wallet_transactions` (ràng buộc `UNIQUE(order_id)`), ghi `earnings` (ràng buộc `UNIQUE(order_id)`), cộng `inventory` theo `(station_id, material_id)`, ghi `audit_logs` và tạo thông báo cho hộ gia đình.

---

## 3. Từ điển dữ liệu chính (Data Dictionary)

| Bảng | Mục đích | Ràng buộc nổi bật |
|---|---|---|
| `users` | Tài khoản 3 vai trò (`user`, `shipper`, `admin`) | `email` UNIQUE, `phone` UNIQUE, `approved`, `online`, `active`, `demo`, `preferences` jsonb, `avatar` |
| `wallets` | Số dư Eco-Coins của mỗi tài khoản | `balance >= 0` |
| `wallet_transactions` | Sổ cái biến động Eco-Coins | `order_id` UNIQUE (chống cộng điểm trùng) |
| `orders` | Đơn thu gom tái chế | `status` CHECK 8 trạng thái, khóa hàng khi chuyển trạng thái |
| `order_items` | Vật liệu và khối lượng (kg) từng đơn | `PRIMARY KEY(order_id, material_id)`, `weight > 0` |
| `earnings` | Thu nhập Ve Ve theo đơn hoàn tất | `order_id` UNIQUE (chống cộng thu nhập trùng) |
| `withdrawals` | Yêu cầu rút tiền Ve Ve (`PENDING`, `APPROVED`, `REJECTED`) | `amount > 0`, trừ số dư khả dụng ngay khi `PENDING` |
| `vouchers` & `redemptions` | Kho ưu đãi và mã đã đổi | `vouchers.active`, `vouchers.stock >= 0`, `UNIQUE(user_id, voucher_id)` |
| `products`, `cart_items`, `shop_orders`, `shop_items` | Cửa hàng sản phẩm xanh | Kiểm tra `stock` bằng `FOR UPDATE OF p` khi checkout |
| `stations`, `inventory`, `station_dispatches`, `material_inspections` | Mạng lưới điểm thu, tồn kho vật liệu, điều phối và kiểm định chất lượng | `station_dispatch_open` unique partial index khi `finished_at IS NULL` |
| `posts`, `comments`, `reactions`, `challenges`, `participants` | Cộng đồng sống xanh | `posts.hidden` ẩn bài khỏi feed khi Admin kiểm duyệt |
| `notifications`, `admin_broadcasts` | Thông báo cá nhân & lịch đẩy toàn hệ thống | Chỉ trả về khi `created_at <= now()` |
| `recovery` | Vé khôi phục mật khẩu OTP cho tài khoản demo | Lưu SHA-256 của `ticket` và `otp`, hết hạn sau 5 phút |
| `schema_migrations`, `demo_seeds` | Theo dõi migration và phiên bản seed | Advisory locks (`5204801`, `5204802`) bảo đảm idempotent |

---

## 4. Đặc tả API toàn hệ thống

Tất cả endpoint dưới `/api` (trừ `/api/auth/*`) yêu cầu header `Authorization: Bearer <token>`.

### 4.1. Xác thực (`/api/auth`)

| Method | Path | Body | Kết quả |
|---|---|---|---|
| `GET` | `/health` | — | `200 { status: "ok" }` |
| `POST` | `/api/auth/login` | `{ email, password }` (`email` nhận cả SĐT) | `200 { id, name, role, token }` |
| `POST` | `/api/auth/register` | `{ name, email, phone, password, partner? }` | `201 { id, name, role, token }` (`partner=true` tạo `shipper` chưa duyệt) |
| `POST` | `/api/auth/recovery` | `{ email }` (chỉ tài khoản `demo` trong dev) | `200 { ticket, demo_code }` |
| `POST` | `/api/auth/reset` | `{ ticket, otp, password }` | `200 { ok: true }` |

### 4.2. Tài khoản, hồ sơ & cộng đồng

| Method | Path | Quyền | Mô tả |
|---|---|---|---|
| `GET` / `PATCH` | `/api/me` | Mọi vai trò | Xem / cập nhật `name`, `phone` và số dư ví |
| `GET` / `PUT` | `/api/avatar` | Mọi vai trò | Lấy / lưu ảnh đại diện base64 (JPEG/PNG) |
| `GET` / `PUT` | `/api/preferences` | Mọi vai trò | Đọc / gộp tùy chọn hiển thị, thông báo, giỏ rác |
| `PATCH` | `/api/availability` | `shipper` đã duyệt | Bật/tắt trạng thái trực tuyến (`{ online }`) |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/addresses`, `/api/addresses/:id` | Mọi vai trò | Quản lý địa chỉ thu gom của tài khoản |
| `GET` | `/api/materials`, `/api/stations` | Mọi vai trò | Danh mục vật liệu tái chế và điểm thu |
| `GET` / `PATCH` | `/api/notifications`, `/api/notifications/:id` | Mọi vai trò | Danh sách thông báo đã tới giờ gửi / đánh dấu đã đọc |
| `GET` | `/api/wallet`, `/api/earnings`, `/api/withdrawals` | Theo chủ sở hữu | Lịch sử Eco-Coins, thu nhập và rút tiền |
| `POST` | `/api/feedback`, `/api/support-feedback` | Mọi vai trò | Gửi góp ý / hỗ trợ kèm ảnh minh họa |
| `POST` | `/api/incidents` | `shipper` | Báo sự cố thu gom (kiểm tra quyền sở hữu `order_id`) |
| `GET` / `POST` | `/api/posts`, `/api/posts/:id/comments`, `/api/posts/:id/react` | Mọi vai trò | Feed bài viết (ẩn bài `hidden=true`), bình luận, thả tim |
| `GET` / `POST` | `/api/challenges`, `/api/challenges/:id/join` | Mọi vai trò | Danh sách thử thách và tham gia |
| `GET` | `/api/leaderboard?period=week\|month\|area` | Mọi vai trò | Bảng xếp hạng khối lượng tái chế |

### 4.3. Luồng thu gom & rút tiền

| Method | Path | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/api/orders` | Theo vai trò | Hộ: đơn của mình; Ve Ve: đơn của mình + đơn `PENDING` chưa từ chối (nếu đã duyệt & online); Admin: tất cả |
| `POST` | `/api/orders` | `user` | Tạo đơn thu gom mới (`address`, `scheduled_at`, `items`) |
| `POST` | `/api/orders/:id/cancel` | `user` (chủ đơn) | Hủy đơn khi `PENDING` |
| `POST` | `/api/orders/:id/accept` | `shipper` đã duyệt & online | Nhận đơn (chống nhận trùng) |
| `POST` | `/api/orders/:id/reject` | `shipper` đã duyệt & online | Từ chối đơn (ẩn khỏi danh sách của Ve Ve này) |
| `POST` | `/api/orders/:id/start` | `shipper` (được gán) | Chuyển `ACCEPTED` → `IN_PROGRESS` |
| `POST` | `/api/orders/:id/collect` | `shipper` (được gán) | Cập nhật cân thực tế `items` + `evidence`, chuyển `COLLECTED` |
| `POST` | `/api/orders/:id/handover` | `shipper` (được gán) | Bàn giao về `station_id`, chuyển `HANDED_OVER` |
| `GET` / `POST` | `/api/orders/:id/messages` | `user` hoặc `shipper` của đơn | Trao đổi tin nhắn theo đơn |
| `POST` | `/api/orders/:id/review` | `user` (chủ đơn) | Đánh giá 1–5 sao khi đơn `COMPLETED` |
| `POST` | `/api/withdrawals` | `shipper` | Tạo yêu cầu rút tiền (`>= 100.000đ`, kiểm tra số dư khả dụng) |

### 4.4. Chợ quà xanh & Cửa hàng sản phẩm

| Method | Path | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/api/vouchers` | Mọi vai trò | Danh sách ưu đãi đang bật (`active = true`) |
| `POST` | `/api/vouchers/:id/redeem` | `user` | Đổi voucher (khóa kho, trừ Eco-Coins, 1 lần/tài khoản) |
| `GET` | `/api/redemptions` | Mọi vai trò | Ví voucher đã đổi |
| `GET` | `/api/products?q=&category=&page=` | Mọi vai trò | Tìm kiếm & phân trang sản phẩm xanh |
| `GET` / `PUT` | `/api/cart`, `/api/cart/:id` | `user` | Xem / cập nhật số lượng giỏ hàng (kiểm tra tồn kho) |
| `POST` | `/api/checkout` | `user` | Thanh toán mô phỏng (`scenario`: `success` \| `pending` \| `failed`) |
| `GET` | `/api/shop-orders` | Mọi vai trò | Lịch sử đơn mua hàng |

### 4.5. Quản trị trạm (`/api/admin/*`)

Xem chi tiết đầy đủ tại [`docs/admin-api.md`](./admin-api.md).
