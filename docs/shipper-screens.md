# Ve Ve / Shipper

Each source was opened during the design review. The last two columns track application implementation and rendered verification. The three S046 authentication states use the shared authentication flow. S047 currently supports a single identity image; S070 hands over one collection at a time. Calls and QR handovers use a local simulation. Identifiers in Destinations refer to screen IDs. Every secondary route supports return to its caller.

| Source | Screen | Role | Route | Components and state | Destinations | Implementation | Render QA |
|---|---|---|---|---|---|---|---|
| S046 · Đồng hành cùng Ve Ve.png | S046 | Shipper | /shipper/S046 | Login/register segmented switch, green partner banner, phone and password | S046F S047 S051 | Shared authentication integration | Web 390x844 render + visual verified |
| S046F · Khôi phục mật khẩu Ve Ve.png | S046F | Shipper | /shipper/S046F | Recovery banner, phone, OTP notice | S046R S046 | Shared authentication integration | Web 390x844 render pass (0 errors) |
| S046R · Tạo mật khẩu mới.png | S046R | Shipper | /shipper/S046R | OTP, new password and confirmation | S046 | Shared authentication integration | Web 390x844 render pass (0 errors) |
| S047 · Xác minh danh tính.png | S047 | Shipper | /shipper/S047 | Identity form, front/back ID rows, portrait capture | S047P S048 | Implemented | Web 390x844 render pass (0 errors) |
| S047P · Chụp ảnh xác thực.png | S047P | Shipper | /shipper/S047P | Camera confirmation dialog, retake and use | S047 | Implemented | Web 390x844 render pass (0 errors) |
| S048 · Khu vực hoạt động.png | S048 | Shipper | /shipper/S048 | Region progress, city, map, district chips and vehicle | S049 | Implemented | Web 390x844 render pass (0 errors) |
| S049 · Sẵn sàng lăn bánh.png | S049 | Shipper | /shipper/S049 | Partner checklist and road safety note | S050 | Implemented | Web 390x844 render pass (0 errors) |
| S050 · Hồ sơ đang được duyệt.png | S050 | Shipper | /shipper/S050 | Application status dialog, review timeline | S051 S054 | Implemented | Web 390x844 render + visual verified |
| S051 · Chào Nguyễn Thái Sơn!.png | S051 | Shipper | /shipper/S051 | Profile, availability, map, daily stats, radar, goal and support rows; role tabs | S075 S051O S052 S053 S054 S064 S073 | Implemented | Web 390x844 render + visual verified |
| S051O · Đang tạm nghỉ.png | S051O | Shipper | /shipper/S051O | Offline banner, daily earnings and role tabs | S051 S064 S073 S075 | Implemented | Web 390x844 render pass (0 errors) |
| S052 · Đơn quanh đây.png | S052 | Shipper | /shipper/S052 | Distance chips, map and matching order rows | S055 S055B | Implemented | Web 390x844 render pass (0 errors) |
| S053 · Mục tiêu hôm nay.png | S053 | Shipper | /shipper/S053 | Earnings goal, progress, weight and completed totals | S052 S064 | Implemented | Web 390x844 render pass (0 errors) |
| S054 · Hỗ trợ khẩn cấp.png | S054 | Shipper | /shipper/S054 | Safety banner, location, active job and emergency contact rows | S054C | Implemented | Web 390x844 render pass (0 errors) |
| S054C · Liên hệ hỗ trợ.png | S054C | Shipper | /shipper/S054C | Support simulation dialog, location and order metadata | S054 | Implemented | Web 390x844 render pass (0 errors) |
| S055 · Đơn quanh đây.png | S055 | Shipper | /shipper/S055 | Map, new order payout, address, weight and timer | S056 S052 | Implemented | Web 390x844 render pass (0 errors) |
| S055B · Đơn quanh đây.png | S055B | Shipper | /shipper/S055B | Second nearby order offer, address and timer | S056B S052 | Implemented | Web 390x844 render pass (0 errors) |
| S056 · Chi tiết đơn #ECO-0842.png | S056 | Shipper | /shipper/S056 | Map, first job details, customer contact and note | S059C S057 | Implemented | Web 390x844 render pass (0 errors) |
| S056B · Chi tiết đơn #ECO-0843.png | S056B | Shipper | /shipper/S056B | Map, second job details, customer contact and note | S059C S057B | Implemented | Web 390x844 render pass (0 errors) |
| S057 · Nhận chuyến xanh này_.png | S057 | Shipper | /shipper/S057 | First order acceptance dialog and checklist | S058 S052 | Implemented | Web 390x844 render pass (0 errors) |
| S057B · Nhận chuyến xanh này_.png | S057B | Shipper | /shipper/S057B | Second order acceptance dialog and checklist | S058B S052 | Implemented | Web 390x844 render pass (0 errors) |
| S058 · Lộ trình đến khách.png | S058 | Shipper | /shipper/S058 | Directions banner, route map, ETA and address | S059 | Implemented | Web 390x844 render pass (0 errors) |
| S058B · Lộ trình đến Hùng Vương.png | S058B | Shipper | /shipper/S058B | Second route map, distance and radar return | S051 S059 | Implemented | Web 390x844 render pass (0 errors) |
| S059 · Đã tới điểm thu gom.png | S059 | Shipper | /shipper/S059 | Arrival dialog, customer contact and absence report | S059C S059M S060 S063 | Implemented | Web 390x844 render pass (0 errors) |
| S059C · Gọi khách.png | S059C | Shipper | /shipper/S059C | Mock call dialog with masked phone | S059 | Implemented | Web 390x844 render pass (0 errors) |
| S059M · Nhắn tin cho khách.png | S059M | Shipper | /shipper/S059M | Message composer, suggested text and demo send | S059 | Implemented | Web 390x844 render pass (0 errors) |
| S060 · Cân thực tế tại điểm gom.png | S060 | Shipper | /shipper/S060 | Per-material weight entry, totals and customer consent | S061 | Implemented | Web 390x844 render pass (0 errors) |
| S061 · Ảnh xác nhận thu gom.png | S061 | Shipper | /shipper/S061 | Evidence preview, pickup details and additional shot | S061P S062 | Implemented | Web 390x844 render pass (0 errors) |
| S061P · Chụp bằng chứng.png | S061P | Shipper | /shipper/S061P | Capture confirmation dialog and retake | S061 | Implemented | Web 390x844 render pass (0 errors) |
| S062 · Thêm một chuyến xanh.png | S062 | Shipper | /shipper/S062 | Pickup confirmation, load progress and handover link | S051 S070 S069 | Implemented | Web 390x844 render pass (0 errors) |
| S063 · Khách không có nhà.png | S063 | Shipper | /shipper/S063 | Missed pickup report, contact attempts, description and photo | S063A S059 | Implemented | Web 390x844 render pass (0 errors) |
| S063A · Đã gửi báo cáo sự cố.png | S063A | Shipper | /shipper/S063A | Incident acknowledgement dialog | S051 | Implemented | Web 390x844 render pass (0 errors) |
| S064 · Ví & thu nhập.png | S064 | Shipper | /shipper/S064 | Available balance, period chips, bar chart, income history and tabs | S065 S066 S067 S068 | Implemented | Web 390x844 render pass (0 errors) |
| S065 · Lịch sử rút tiền.png | S065 | Shipper | /shipper/S065 | Withdrawal filters and transaction list | S065D | Implemented | Web 390x844 render pass (0 errors) |
| S065D · Chi tiết rút tiền.png | S065D | Shipper | /shipper/S065D | Withdrawal detail summary and settlement metadata | S065 | Implemented | Web 390x844 render pass (0 errors) |
| S066 · Liên kết nhận tiền.png | S066 | Shipper | /shipper/S066 | Bank/e-wallet tabs, account form and bank select | S066E S066A | Implemented | Web 390x844 render pass (0 errors) |
| S066A · Đã liên kết nhận tiền.png | S066A | Shipper | /shipper/S066A | Payout account confirmation dialog | S064 | Implemented | Web 390x844 render pass (0 errors) |
| S066E · Liên kết ví điện tử.png | S066E | Shipper | /shipper/S066E | Wallet provider and phone dialog | S066A | Implemented | Web 390x844 render pass (0 errors) |
| S067 · Rút tiền về tài khoản.png | S067 | Shipper | /shipper/S067 | Available funds, amount chips, masked bank and fee breakdown | S067OTP S066 | Implemented | Web 390x844 render pass (0 errors) |
| S067A · Đã gửi yêu cầu rút tiền.png | S067A | Shipper | /shipper/S067A | Request submitted dialog and history | S065 S064 | Implemented | Web 390x844 render pass (0 errors) |
| S067OTP · Xác thực yêu cầu rút.png | S067OTP | Shipper | /shipper/S067OTP | Demo withdrawal OTP and amount | S067A | Implemented | Web 390x844 render pass (0 errors) |
| S068 · Biến động số dư.png | S068 | Shipper | /shipper/S068 | Read/unread filters and grouped wallet events | S069 S065D | Implemented | Web 390x844 render pass (0 errors) |
| S069 · Chi tiết giao dịch.png | S069 | Shipper | /shipper/S069 | Transaction breakdown, balance changes and support | S068 S054 | Implemented | Web 390x844 render pass (0 errors) |
| S070 · Tạo chuyến bàn giao.png | S070 | Shipper | /shipper/S070 | Cargo weight, material totals, vehicle and note | S071 | Implemented | Web 390x844 render pass (0 errors) |
| S071 · Trạm nào gần bạn_.png | S071 | Shipper | /shipper/S071 | Station map, filters and station rows | S071B S072 | Implemented | Web 390x844 render pass (0 errors) |
| S071B · Thông tin trạm khác.png | S071B | Shipper | /shipper/S071B | Alternate station details and eligibility | S071 | Implemented | Web 390x844 render pass (0 errors) |
| S072 · Quét QR tại trạm.png | S072 | Shipper | /shipper/S072 | Demo QR capture, station and trip code | S072A S071 | Implemented | Web 390x844 render pass (0 errors) |
| S072A · Đã gửi mã bàn giao.png | S072A | Shipper | /shipper/S072A | Submitted handover dialog, waiting for station | S073 | Implemented | Web 390x844 render pass (0 errors) |
| S073 · Những chuyến đã đi.png | S073 | Shipper | /shipper/S073 | Handover history, totals, settlement filter and ratings | S070 S074 S072A | Implemented | Web 390x844 render pass (0 errors) |
| S074 · Trạm đón bạn thế nào_.png | S074 | Shipper | /shipper/S074 | Station rating, feedback chips and comments | S073 | Implemented | Web 390x844 render pass (0 errors) |
| S075 · Hồ sơ đối tác.png | S075 | Shipper | /shipper/S075 | Verified partner card, statistics and preferences | S047 S048 S066 S054 S075N S075L | Implemented | Web 390x844 render pass (0 errors) |
| S075L · Đăng xuất Ve Ve_.png | S075L | Shipper | /shipper/S075L | Logout confirmation dialog | S046 S075 | Implemented | Web 390x844 render pass (0 errors) |
| S075N · Âm báo đơn mới.png | S075N | Shipper | /shipper/S075N | Audio preference dialog and save | S075 | Implemented | Web 390x844 render pass (0 errors) |

