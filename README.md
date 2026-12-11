# EcoLoop

Hệ sinh thái thu gom và tái chế thông minh kết nối **Hộ gia đình**, **Đối tác thu gom Ve Ve** và **Quản trị vận hành trạm tái chế**.

## Cấu trúc dự án

- `apps/api` — Backend Express + TypeScript + PostgreSQL (`@ecoloop/api`)
- `apps/mobile` — Ứng dụng React Native / Expo Router chạy Web, Android, iOS (`@ecoloop/mobile`)
- `database/migrations` — 4 migration SQL (`001_core.sql` → `004_household.sql`)
- `database/seeds` — 2 seed SQL (`001_demo.sql`, `002_admin.sql`), quản lý version riêng qua bảng `demo_seeds`
- `tests` — Bộ kiểm thử tích hợp end-to-end qua HTTP + cơ sở dữ liệu PostgreSQL-compatible
- `docs` — Bảng kiểm kê 182 màn hình, tài liệu API, ERD và bản bàn giao

---

## 1. Yêu cầu môi trường

- **Node.js** 20+ và **npm** 10+
- **PostgreSQL 16** (hoặc **Docker Desktop** để chạy `docker compose`)
- (Tùy chọn) **EAS CLI** (`npm i -g eas-cli`) để build APK/AAB/iOS

## 2. Cài đặt từ root

```bash
npm install
```

Tạo tệp biến môi trường từ mẫu:

```bash
cp .env.example .env
cp apps/mobile/.env.example apps/mobile/.env
```

Chỉnh `.env` trước khi chạy:

- `POSTGRES_PASSWORD`: đặt mật khẩu mạnh cho PostgreSQL cục bộ
- `JWT_SECRET`: tối thiểu 32 ký tự ngẫu nhiên
- `DEMO_MODE=true`: bật nạp dữ liệu trình diễn và khôi phục mật khẩu OTP mô phỏng (chỉ dùng trong môi trường phát triển, tự động vô hiệu hóa khi `NODE_ENV=production`)
- `DEMO_PASSWORD`: mật khẩu cho 3 tài khoản demo (tối thiểu 8 ký tự). **Đổi giá trị này trước khi nạp seed** nếu muốn đặt mật khẩu khác.

---

## 3. Khởi chạy Backend & Database

### Cách A: Chạy với Docker Compose (khuyến nghị)

```bash
docker compose up -d --build
```

Kiểm tra sức khỏe API:

```bash
curl http://localhost:4000/health
```

Chạy migration và seed (idempotent — chạy lại nhiều lần không nhân đôi dữ liệu):

```bash
docker compose exec api node dist/setup.js --seed
```

### Cách B: Chạy trực tiếp với PostgreSQL cục bộ

1. Tạo database `ecoloop` và đặt `DATABASE_URL` trong `.env`.
2. Build, migrate & seed:

```bash
npm run build -w @ecoloop/api
node apps/api/dist/setup.js --seed
npm run api
```

---

## 4. Khởi chạy Frontend (Expo)

### Cấu hình `EXPO_PUBLIC_API_URL` theo thiết bị (`apps/mobile/.env`)

| Nền tảng | Giá trị `EXPO_PUBLIC_API_URL` |
|---|---|
| Web trình duyệt (`npm run web`) | `http://localhost:4000/api` |
| Android Emulator | `http://10.0.2.2:4000/api` |
| iOS Simulator | `http://localhost:4000/api` |
| Điện thoại thật (cùng Wi-Fi LAN) | `http://<IP_LAN_CUA_MAY_TINH>:4000/api` (ví dụ `http://192.168.1.15:4000/api`) |

> Lưu ý: khi chạy trên Web từ origin khác `http://localhost:8081`, hãy thêm origin đó vào `CORS_ORIGINS` trong `.env` của API (phân tách bằng dấu phẩy).

### Lệnh chạy

```bash
# Chạy Web
npm run web

# Chạy Expo dev server (Android / iOS / Web)
npm start
```

### Tài khoản demo (khi chạy `--seed` với `DEMO_MODE=true`)

Mật khẩu lấy từ `DEMO_PASSWORD` trong `.env`:

| Vai trò | Email | Số điện thoại | Màn hình vào |
|---|---|---|---|
| Hộ gia đình | `user@ecoloop.demo` | `0912345678` | `/user/008` |
| Đối tác Ve Ve | `shipper@ecoloop.demo` | `0912345679` | `/shipper/S051` |
| Quản trị trạm | `admin@ecoloop.demo` | `0912345680` | `/admin/A078` |
| Ve Ve chờ duyệt | `application@ecoloop.demo` | — | `/shipper/S050` |

---

## 5. Kiểm thử & kiểm tra kiểu

```bash
# Typecheck cả API và Mobile
npm run typecheck

# Chạy bộ test tích hợp end-to-end (tự động build API trước)
npm test
```

## 6. Build phát hành

### Web static export

```bash
npm run build -w @ecoloop/mobile
```

Đầu ra tĩnh nằm tại `apps/mobile/dist`.

### Mobile (EAS Build)

Cấu hình nằm tại `apps/mobile/eas.json`:

```bash
cd apps/mobile
eas build --platform android --profile preview      # APK kiểm thử
eas build --platform android --profile production   # AAB lên Google Play
eas build --platform ios --profile production       # IPA (cần Apple signing)
```

---

## 7. Tài liệu tham khảo

- [Bản bàn giao triển khai](docs/BAN-GIAO.md)
- [Kiến trúc, ERD, sơ đồ trạng thái & API toàn hệ thống](docs/architecture.md)
- [Đặc tả Admin API](docs/admin-api.md)
- [Kiểm kê 83 màn Hộ gia đình](docs/household-screens.md)
- [Kiểm kê 52 màn Ve Ve](docs/shipper-screens.md)
- [Kiểm kê 47 màn Admin](docs/admin-screens.md)
