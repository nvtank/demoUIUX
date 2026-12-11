# API vận hành EcoLoop

Các đường dẫn dưới đây nằm dưới `/api/admin`. Mỗi yêu cầu cần Bearer JWT của quản trị viên đang hoạt động. Lỗi trả JSON `{"error":"…"}`. Danh sách trả mảng JSON và hỗ trợ `q`, `page` (từ 1), `limit` (1–500). Các thay đổi dữ liệu quản trị được ghi vào nhật ký trong cùng giao dịch.

| Phương thức | Đường dẫn | Tham số, dữ liệu hoặc kết quả |
|---|---|---|
| GET | /stats | period = Hôm nay, Tuần này hoặc Tháng này. Số hộ, đối tác, trạm, đơn, đơn hoàn thành, kg nhập, yêu cầu rút tiền chờ duyệt |
| GET | /growth | months = 1–24. Số tài khoản mới theo tháng |
| GET | /users, /shippers, /orders, /stations, /dispatches, /inventory, /inspections | Danh sách khai thác vận hành. Đơn chứa thông tin hộ, đối tác, trạm và từng vật liệu |
| GET | /products, /categories, /vouchers, /posts, /campaigns, /withdrawals, /notifications, /audit, /settings, /incidents | Dữ liệu quản trị theo loại |
| POST | /stations | name, address, capacity (kg), sensor_code, material |
| POST | /stations/:id/dispatch | vehicle. Mỗi trạm chỉ có một lệnh điều phối chưa hoàn thành |
| POST | /dispatches/:id/complete | Xác nhận dọn điểm, cập nhật mức đầy và thời gian đo |
| POST | /orders/:id/verify | Chốt phiếu đang HANDED_OVER, nhập kho, ghi ví, ghi thu nhập và đổi trạng thái |
| POST | /shippers/:id/approve hoặc /reject | Từ chối yêu cầu reason. Chỉ xét hồ sơ đang chờ |
| POST | /withdrawals/:id/approve hoặc /reject | Chỉ chấp nhận yêu cầu chưa xử lý |
| PATCH | /users/:id | active (boolean). Chỉ thay đổi tài khoản hộ |
| POST | /categories | name |
| POST hoặc PATCH | /products hoặc /products/:id | name, category_id, price, stock |
| POST hoặc PATCH | /vouchers hoặc /vouchers/:id | name, brand, category, cost, stock, active |
| POST | /campaigns | name, voucher_id, starts_at, ends_at, points, quantity, audience |
| POST | /notifications | title, body, target, audience, send_at. Lưu bản ghi theo từng tài khoản nhận |
| PATCH | /posts/:id | hidden (boolean) |
| PATCH | /settings/:key | value cho một tùy chọn cấu hình được cho phép |
| PUT | /settings | station_name, hours, fill_threshold (1–100), cập nhật cùng giao dịch |

Khai báo đối tượng thông báo hỗ trợ Hộ gia đình, Ve Ve và Tất cả. Trang đích hỗ trợ Chợ quà xanh, Trang chủ và Lịch sử thu gom. Đối tượng chiến dịch hỗ trợ Tất cả hộ, Thành viên mới và Cấp 3+. Dữ liệu IoT, kiểm tra vật liệu và lịch sử điều phối mẫu được khởi tạo trong seed thử nghiệm.
