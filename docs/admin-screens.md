# Kiểm kê màn hình Admin

Đã mở 47 PNG và kiểm tra bố cục bằng tám bảng ảnh. Nhóm màn hình theo bốn tab Tổng quan, Điểm thu, Nhập kho, Hệ thống. A083 nằm trong thư mục con do dấu gạch chéo trong tên điểm thu. Các route dưới đây là đích thiết kế. Trạng thái kiểm thử giao diện thực tế được ghi riêng.

| Nguồn (dataset/) | ID | Vai trò | Route | Thành phần | Đích | Triển khai | Render |
|---|---|---|---|---|---|---|---|
| A076 · Cổng vận hành EcoLoop.png | A076 | Admin | /admin/A076 | Mã trạm, email, mật khẩu, đăng nhập, quên mật khẩu | A077, A078 | Dùng luồng xác thực chung | Web 390x844 + desktop 1280px đã kiểm ảnh |
| A077 · Khôi phục truy cập trạm.png | A077 | Admin | /admin/A077 | Email công việc, mã trạm, hướng dẫn, gửi liên kết | A077A, A076 | Dùng luồng xác thực chung | Web 390x844 render pass (0 lỗi) |
| A077A · Đã gửi liên kết khôi phục.png | A077A | Admin | /admin/A077A | Hộp thoại đã gửi email, thời hạn liên kết | A076, A077 | Dùng luồng xác thực chung | Web 390x844 render pass (0 lỗi) |
| A078 · Tổng quan hệ sinh thái.png | A078 | Admin | /admin/A078 | Khoảng thời gian, KPI tổng kg, đơn, trạm, lối tắt và tỷ trọng vật liệu | A079, A080, A081, A082, A092, A094 | Đã nối màn hình và API | Web 390x844 + desktop 1280px đã kiểm ảnh |
| A079 · Đội ngũ đang hoạt động.png | A079 | Admin | /admin/A079 | Bản đồ minh họa, thống kê đội ngũ, bộ lọc và danh sách Ve Ve | A095D, A078 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A080 · Vòng đời của nhựa.png | A080 | Admin | /admin/A080 | Lọc tháng/trạm, biểu đồ tỷ lệ nhựa theo tuần, cân đối vật liệu | A078 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A081 · Tăng trưởng vòng xanh.png | A081 | Admin | /admin/A081 | Khoảng tháng, KPI hộ/đối tác, biểu đồ tăng trưởng, tỷ lệ quay lại | A081E, A078 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A081E · Xuất báo cáo tăng trưởng.png | A081E | Admin | /admin/A081E | Hộp thoại xuất báo cáo, kỳ, khu vực, định dạng | A081 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A082 · Mạng lưới điểm thu.png | A082 | Admin | /admin/A082 | Bộ lọc điểm, bản đồ, KPI kết nối, cảnh báo, nhật ký, thêm điểm | A083, A084, A086, A087 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A083 · Điểm thu Công viên 29/3.png | A083 | Admin | /admin/A083 | Bản đồ điểm, mức đầy, pin, nhiệt độ, sức chứa và nút điều phối | A085, A082 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A084 · Cảnh báo cần xử lý.png | A084 | Admin | /admin/A084 | Cảnh báo ưu tiên, bộ lọc trạng thái, danh sách theo mức đầy | A083, A084A, A085 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A084A · Cảnh báo đã điều phối.png | A084A | Admin | /admin/A084A | Các điểm chờ đội xe xác nhận và cảnh báo chưa giải quyết | A084, A083 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A085 · Điều phối xe khu vực.png | A085 | Admin | /admin/A085 | Bản đồ, chọn xe, ba điểm dừng, giờ xuất phát | A085A, A083 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A085A · Đã gửi lệnh điều phối.png | A085A | Admin | /admin/A085A | Hộp thoại đã gửi lệnh, biển số, tài xế và lộ trình | A084A, A082 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A086 · Nhật ký dọn điểm thu.png | A086 | Admin | /admin/A086 | Lọc nhật ký, KPI, người thực hiện, trọng lượng và ảnh đối soát | A086P, A082 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A086P · Ảnh đối soát điểm thu.png | A086P | Admin | /admin/A086P | Hộp thoại ảnh minh họa sau thu gom và ghi chú | A086 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A087 · Thêm điểm thu mới.png | A087 | Admin | /admin/A087 | Tên, địa chỉ, vị trí, vật liệu, sức chứa và mã cảm biến | A087A, A082 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A087A · Đã tạo điểm thu.png | A087A | Admin | /admin/A087A | Hộp thoại tạo điểm, chi tiết và trạng thái chờ kết nối | A082 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A088 · Quét mã nhận bàn giao.png | A088 | Admin | /admin/A088 | Bước 1/4, vùng quét QR mô phỏng, mã chuyến xe | A089, A092 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A089 · Phân loại đầu vào.png | A089 | Admin | /admin/A089 | Bước 2/4, người giao, vật liệu và chất lượng sơ bộ | A090, A088 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A090 · Xác nhận số cân nhập.png | A090 | Admin | /admin/A090 | Bước 3/4, cân từng vật liệu, chênh lệch và xác nhận đối chiếu | A091, A089 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A091 · Đối soát tiền & điểm.png | A091 | Admin | /admin/A091 | Bước 4/4, hồ sơ, tiền/điểm, ghi chú và chốt nhập kho | A092A, A090 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A092 · Sổ nhập kho.png | A092 | Admin | /admin/A092 | Tìm kiếm, lọc phiếu, lượt nhập, kg, nhận bàn giao và chất lượng | A088, A093, A092A | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A092A · Chi tiết phiếu nhập.png | A092A | Admin | /admin/A092A | Mã phiếu, ngày giờ, người giao/duyệt, khối lượng, trạng thái | A092 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A093 · Chất lượng vật liệu.png | A093 | Admin | /admin/A093 | Lọc kỳ và trạm, KPI đạt chuẩn/tạp chất, biểu đồ chất lượng, lô theo dõi | A092 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A094 · Quản lý hộ gia đình.png | A094 | Admin | /admin/A094 | Tìm hộ, KPI, lối tắt cho đối tác, ưu đãi, thông báo và hệ thống | A094L, A095, A097, A099, A100 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A094D · Chi tiết tài khoản hộ.png | A094D | Admin | /admin/A094D | Trạng thái hộ, khu vực và số liên hệ ẩn một phần | A094L | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A094L · Danh sách hộ gia đình.png | A094L | Admin | /admin/A094L | Lọc hộ theo trạng thái, danh sách, địa bàn | A094D, A094 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A095 · Quản lý đối tác Ve Ve.png | A095 | Admin | /admin/A095 | KPI đối tác, tìm kiếm, lọc duyệt/đã khóa và danh sách | A096, A095D, A094 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A095D · Chi tiết đối tác đã duyệt.png | A095D | Admin | /admin/A095D | Hộp thoại đối tác đã duyệt, sao, số đơn, giấy tờ, xe, khu vực | A095 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A096 · Xét duyệt tài khoản.png | A096 | Admin | /admin/A096 | Hồ sơ chờ xét, kiểm tra giấy tờ/phương tiện, ghi chú và quyết định | A096P, A096A, A096B | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A096A · Phê duyệt thành công.png | A096A | Admin | /admin/A096A | Hộp thoại xác nhận phê duyệt đối tác | A095 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A096B · Xác nhận từ chối hồ sơ_.png | A096B | Admin | /admin/A096B | Hộp thoại xác nhận từ chối với lý do bắt buộc | A096C, A096 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A096C · Đã từ chối hồ sơ.png | A096C | Admin | /admin/A096C | Hộp thoại kết quả từ chối và đã thông báo | A095 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A096P · Hồ sơ xác minh.png | A096P | Admin | /admin/A096P | Hộp thoại xem minh họa giấy tờ và xe | A096 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A097 · Kho ưu đãi xanh.png | A097 | Admin | /admin/A097 | KPI ưu đãi, lượt đổi, lọc theo trạng thái, danh sách voucher | A097E, A097G, A097N, A098 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A097E · Chỉnh sửa ưu đãi.png | A097E | Admin | /admin/A097E | Form ưu đãi Lá Coffee, điểm, số lượng, trạng thái phát hành | A097 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A097G · Chỉnh sửa ưu đãi.png | A097G | Admin | /admin/A097G | Form ưu đãi GreenMart, điểm, số lượng, trạng thái phát hành | A097 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A097N · Chỉnh sửa ưu đãi.png | A097N | Admin | /admin/A097N | Form ưu đãi Nhà Xanh, điểm, số lượng, trạng thái phát hành | A097 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A098 · Tạo chiến dịch đổi điểm.png | A098 | Admin | /admin/A098 | Tên, kỳ, ưu đãi, giá điểm, số lượng, nhóm hộ, ngân sách | A098A, A097 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A098A · Đã lên lịch chiến dịch.png | A098A | Admin | /admin/A098A | Hộp thoại lịch chiến dịch, ngân sách, giới hạn theo hộ | A097 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A099 · Gửi thông báo đẩy.png | A099 | Admin | /admin/A099 | Nhóm nhận, tiêu đề, nội dung, trang đích, xem trước và lịch gửi | A099A, A094 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A099A · Đã lên lịch gửi.png | A099A | Admin | /admin/A099A | Hộp thoại đã lên lịch, thời gian và đối tượng | A094 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A100 · Cài đặt hệ thống.png | A100 | Admin | /admin/A100 | Thẻ trạm, giờ làm, ngưỡng báo, tùy chọn bảo mật/IoT/email, nhật ký | A100T, A100L, A100A | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A100A · Đã lưu cấu hình.png | A100A | Admin | /admin/A100A | Hộp thoại đã lưu cài đặt trạm | A100 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A100L · Phân quyền & nhật ký.png | A100L | Admin | /admin/A100L | KPI tài khoản, vai trò, nhật ký quản trị | A100 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
| A100T · Tùy chọn cấu hình.png | A100T | Admin | /admin/A100T | Hộp thoại chọn bật/tắt và lưu cấu hình | A100 | Đã nối màn hình và API | Web 390x844 render pass (0 lỗi) |
