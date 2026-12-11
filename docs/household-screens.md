# Household screen inventory

All 83 household source PNGs were opened and visually inspected. The source image set includes no separate vector assets. The photographed item, camera frame and abstract maps are illustrations. The marketplace category controls on 026–027 select voucher categories. Purchasable products require a separate shopping entry.

| Source | ID | Role | Route | Components and states | Destinations | Implementation / rendered QA |
|---|---|---|---|---|---|---|
| 001 · EcoLoop.png | 001 | Household | /user/001 | gradient hero, two action rows, role picker | 002 / 003 / role picker | Authentication module / Web 390x844 render + visual verified |
| 002 · Sống xanh, thật dễ.png | 002 | Household | /user/002 | three-step explainer | 003 / 004 | Authentication module / Web 390x844 render pass (0 errors) |
| 003 · Chào mừng trở lại.png | 003 | Household | /user/003 | login inputs, recovery link | 006 / 004 / 008 | Authentication module / Web 390x844 render + visual verified |
| 004 · Tạo tài khoản xanh.png | 004 | Household | /user/004 | registration, consent, password rules | 005 / 003 | Authentication module / Web 390x844 render pass (0 errors) |
| 005 · Xác thực số điện thoại.png | 005 | Household | /user/005 | six OTP cells, resend timer | 007 | Authentication module / Web 390x844 render pass (0 errors) |
| 006 · Quên mật khẩu.png | 006 | Household | /user/006 | recovery identifier, three-step explanation | 046 / 003 | Authentication module / Web 390x844 render pass (0 errors) |
| 007 · Làm quen một chút nhé.png | 007 | Household | /user/007 | initial profile, city, interests | 008 | Authentication module / Web 390x844 render pass (0 errors) |
| 008 · Chào Sơn, ngày mới xanh!.png | 008 | Household | /user/008 | address row, wallet, stats, five tabs | 041 / 033 / 018 / 036 / 010 / 011 | UI source mapped / Web 390x844 render + visual verified |
| 009 · Hôm nay bạn gom gì_.png | 009 | Household | /user/009 | AI hero, camera, manual, basket shortcuts | 012 / 016 / 048 / 018 | UI source mapped / Web 390x844 render pass (0 errors) |
| 010 · Ưu đãi nổi bật.png | 010 | Household | /user/010 | reward sorting chips, partner cards | 028 / 026 | UI source mapped / Web 390x844 render pass (0 errors) |
| 011 · Lịch sử thu gom.png | 011 | Household | /user/011 | summary, status filters, order cards | 022 / 024 / 025 | UI source mapped / Web 390x844 render pass (0 errors) |
| 012 · Quét rác thông minh.png | 012 | Household | /user/012 | camera preview, recognition and guide tabs | 013 / 016 | UI source mapped / Web 390x844 render pass (0 errors) |
| 013 · AI đang phân tích.png | 013 | Household | /user/013 | scan beam, progress, processing checklist | 014 / 015 | UI source mapped / Web 390x844 render pass (0 errors) |
| 014 · Đã nhận diện vật liệu.png | 014 | Household | /user/014 | material result, estimate, prep guidelines | 017 / 012 | UI source mapped / Web 390x844 render pass (0 errors) |
| 015 · Thử lại một chút nhé.png | 015 | Household | /user/015 | low-confidence retry, lighting hint | 012 / 016 | UI source mapped / Web 390x844 render pass (0 errors) |
| 016 · Phân loại đúng cách.png | 016 | Household | /user/016 | search, material categories, prep list | 017 | UI source mapped / Web 390x844 render pass (0 errors) |
| 017 · Thêm vào giỏ rác.png | 017 | Household | /user/017 | material chips, weight stepper, note, estimates | 018 / 048 / 012 | UI source mapped / Web 390x844 render pass (0 errors) |
| 018 · Ve Ve đến đâu_.png | 018 | Household | /user/018 | location field, map, instructions, step 1 | 019 | UI source mapped / Web 390x844 render pass (0 errors) |
| 019 · Bạn có bao nhiêu rác_.png | 019 | Household | /user/019 | materials, weight stepper, reward estimate, step 2 | 017 / 020 | UI source mapped / Web 390x844 render pass (0 errors) |
| 020 · Chọn giờ thuận tiện.png | 020 | Household | /user/020 | date chips, timeslot radios, step 3 | 021 | UI source mapped / Web 390x844 render pass (0 errors) |
| 021 · Kiểm tra lịch thu gom.png | 021 | Household | /user/021 | review address, time, value and points, step 4 | 018 / 022 | UI source mapped / Web 390x844 render pass (0 errors) |
| 022 · Đang tìm Ve Ve gần bạn.png | 022 | Household | /user/022 | map, matching timeline, request status | 024 / 023 | UI source mapped / Web 390x844 render pass (0 errors) |
| 023 · Hủy lịch thu gom_.png | 023 | Household | /user/023 | cancellation reason radios, notes | 011 / 022 | UI source mapped / Web 390x844 render pass (0 errors) |
| 024 · Ve Ve đang đến.png | 024 | Household | /user/024 | map route, ETA, shipper contact | 025 / 023 | UI source mapped / Web 390x844 render pass (0 errors) |
| 025 · Bạn hài lòng chứ_.png | 025 | Household | /user/025 | five-star review, tags and feedback | 011 | UI source mapped / Web 390x844 render pass (0 errors) |
| 026 · Chợ quà xanh.png | 026 | Household | /user/026 | balance, search, category chips, offer cards | 027 / 028 / 031 / 033 | UI source mapped / Web 390x844 render pass (0 errors) |
| 027 · Ưu đãi theo sở thích.png | 027 | Household | /user/027 | category tabs, ordered partner offers | 028 / 026 | UI source mapped / Web 390x844 render pass (0 errors) |
| 028 · Cà phê ngon, sống xanh.png | 028 | Household | /user/028 | offer hero, redemption rules and expiry | 029 | UI source mapped / Web 390x844 render pass (0 errors) |
| 029 · Xác nhận đổi quà.png | 029 | Household | /user/029 | quantity and balance preview, confirmation | 030 / 028 | UI source mapped / Web 390x844 render pass (0 errors) |
| 030 · Quà xanh đã sẵn sàng.png | 030 | Household | /user/030 | receipt and voucher wallet action | 031 / 026 | UI source mapped / Web 390x844 render pass (0 errors) |
| 031 · Ví voucher của tôi.png | 031 | Household | /user/031 | active, used and expired filters | 032 | UI source mapped / Web 390x844 render pass (0 errors) |
| 032 · Voucher Lá Coffee.png | 032 | Household | /user/032 | voucher code, demonstration QR, terms | 031 | UI source mapped / Web 390x844 render pass (0 errors) |
| 033 · Lịch sử Eco-Coins.png | 033 | Household | /user/033 | balance, credit/debit filters, ledger | 032 / 011 | UI source mapped / Web 390x844 render pass (0 errors) |
| 034 · Nhịp sống xanh.png | 034 | Household | /user/034 | editorial tabs, challenge and article links | 035 / 036 / 037 / 038 | UI source mapped / Web 390x844 render pass (0 errors) |
| 035 · Những người gieo xanh.png | 035 | Household | /user/035 | period filters, impact ranking | 038 | UI source mapped / Web 390x844 render pass (0 errors) |
| 036 · 7 ngày xanh hơn.png | 036 | Household | /user/036 | challenge progress and tasks | 012 / 018 | UI source mapped / Web 390x844 render pass (0 errors) |
| 037 · Tái chế từ điều nhỏ.png | 037 | Household | /user/037 | bottle illustration, preparation checklist | 034 | UI source mapped / Web 390x844 render pass (0 errors) |
| 038 · Lan tỏa vòng xanh.png | 038 | Household | /user/038 | impact card, share text, channels | 034 / system share | UI source mapped / Web 390x844 render pass (0 errors) |
| 039 · Góc xanh của tôi.png | 039 | Household | /user/039 | profile hero, wallet stats, account menu | 040 / 041 / 042 / 043 / 045 | UI source mapped / Web 390x844 render pass (0 errors) |
| 040 · Chỉnh sửa thông tin.png | 040 | Household | /user/040 | avatar and profile form, logout | 039 / 003 | UI source mapped / Web 390x844 render pass (0 errors) |
| 041 · Địa chỉ của tôi.png | 041 | Household | /user/041 | map, default and office address, edit | 039 / 018 | UI source mapped / Web 390x844 render pass (0 errors) |
| 042 · Thông báo theo ý bạn.png | 042 | Household | /user/042 | six notification preferences, save | 039 | UI source mapped / Web 390x844 render pass (0 errors) |
| 043 · EcoLoop luôn ở đây.png | 043 | Household | /user/043 | FAQ search, assistance, contact | 044 / FAQ detail | UI source mapped / Web 390x844 render pass (0 errors) |
| 044 · Góp ý để tốt hơn.png | 044 | Household | /user/044 | topic chips, feedback form and attachments | 043 | UI source mapped / Web 390x844 render pass (0 errors) |
| 045 · Hiển thị & trợ năng.png | 045 | Household | /user/045 | appearance, text scale, contrast and motion options | 039 | UI source mapped / Web 390x844 render pass (0 errors) |
| 046 · Nhập mã khôi phục.png | 046 | Household | /user/046 | recovery OTP and resend | 047 / 006 | Authentication module / Web 390x844 render pass (0 errors) |
| 047 · Tạo mật khẩu mới.png | 047 | Household | /user/047 | new password and confirmation | 003 | Authentication module / Web 390x844 render pass (0 errors) |
| 048 · Giỏ rác của tôi.png | 048 | Household | /user/048 | basket estimate, material list and editing | 017 / 012 / 018 | UI source mapped / Web 390x844 render pass (0 errors) |
| U49 · Chọn vai trò của bạn.png | U49 | Household | /user/U49 | role list | 003/S046/A076 | Authentication module / Web 390x844 render + visual verified |
| U50 · Liên hệ Ve Ve.png | U50 | Household | /user/U50 | contact modal | 024 | UI source mapped / Web 390x844 render pass (0 errors) |
| U51 · Nhắn tin với Ve Ve.png | U51 | Household | /user/U51 | order message form | U52/024 | UI source mapped / Web 390x844 render pass (0 errors) |
| U52 · Đã gửi tin nhắn.png | U52 | Household | /user/U52 | message receipt modal | 024/U51 | UI source mapped / Web 390x844 render pass (0 errors) |
| U53 · Cập nhật ảnh đại diện.png | U53 | Household | /user/U53 | avatar source chooser | U53C/040 | UI source mapped / Web 390x844 render pass (0 errors) |
| U53C · Xem trước ảnh đại diện.png | U53C | Household | /user/U53C | avatar preview modal | 040/U53 | UI source mapped / Web 390x844 render pass (0 errors) |
| U54 · Liên hệ EcoLoop.png | U54 | Household | /user/U54 | helpline modal | 044/043 | UI source mapped / Web 390x844 render pass (0 errors) |
| U55 · Đính kèm ảnh phản hồi.png | U55 | Household | /user/U55 | attachment modal | 044 | UI source mapped / Web 390x844 render pass (0 errors) |
| U56 · Hướng dẫn quét AI.png | U56 | Household | /user/U56 | scan guide | 012/016 | UI source mapped / Web 390x844 render pass (0 errors) |
| U57 · Đã chia sẻ thành tích.png | U57 | Household | /user/U57 | share receipt modal | 034/038 | UI source mapped / Web 390x844 render pass (0 errors) |
| U58 · Phản hồi đã được gửi.png | U58 | Household | /user/U58 | feedback receipt modal | 043 | UI source mapped / Web 390x844 render pass (0 errors) |
| U59 · Đã lưu cài đặt.png | U59 | Household | /user/U59 | settings receipt modal | 039/042/045 | UI source mapped / Web 390x844 render pass (0 errors) |
| U60 · Chi tiết đơn #ECO-0842.png | U60 | Household | /user/U60 | completed order summary | 011/025 | UI source mapped / Web 390x844 render pass (0 errors) |
| U61 · Chi tiết đơn #ECO-0815.png | U61 | Household | /user/U61 | completed order summary | 011 | UI source mapped / Web 390x844 render pass (0 errors) |
| U62 · Chi tiết đơn #ECO-0793.png | U62 | Household | /user/U62 | completed order summary | 011 | UI source mapped / Web 390x844 render pass (0 errors) |
| U63 · GreenMart · Giảm 15% giỏ xanh.png | U63 | Household | /user/U63 | partner offer | U64/026 | UI source mapped / Web 390x844 render pass (0 errors) |
| U64 · Xác nhận đổi quà.png | U64 | Household | /user/U64 | redemption confirmation modal | U65/U63 | UI source mapped / Web 390x844 render pass (0 errors) |
| U65 · Đổi quà thành công.png | U65 | Household | /user/U65 | redemption receipt modal | U66/026 | UI source mapped / Web 390x844 render pass (0 errors) |
| U66 · Voucher GreenMart.png | U66 | Household | /user/U66 | voucher QR | 031 | UI source mapped / Web 390x844 render pass (0 errors) |
| U67 · Nhà Xanh · Túi vải tái sử dụng.png | U67 | Household | /user/U67 | partner offer | U68/026 | UI source mapped / Web 390x844 render pass (0 errors) |
| U68 · Xác nhận đổi quà.png | U68 | Household | /user/U68 | redemption confirmation modal | U69/U67 | UI source mapped / Web 390x844 render pass (0 errors) |
| U69 · Đổi quà thành công.png | U69 | Household | /user/U69 | redemption receipt modal | U70/026 | UI source mapped / Web 390x844 render pass (0 errors) |
| U70 · Voucher Nhà Xanh.png | U70 | Household | /user/U70 | voucher QR | 031 | UI source mapped / Web 390x844 render pass (0 errors) |
| U71 · Nhà Xanh · Bộ ống hút tre.png | U71 | Household | /user/U71 | partner offer | U72/026 | UI source mapped / Web 390x844 render pass (0 errors) |
| U72 · Xác nhận đổi quà.png | U72 | Household | /user/U72 | redemption confirmation modal | U73/U71 | UI source mapped / Web 390x844 render pass (0 errors) |
| U73 · Đổi quà thành công.png | U73 | Household | /user/U73 | redemption receipt modal | U74/026 | UI source mapped / Web 390x844 render pass (0 errors) |
| U74 · Voucher Nhà Xanh.png | U74 | Household | /user/U74 | voucher QR | 031 | UI source mapped / Web 390x844 render pass (0 errors) |
| U75 · Giỏ voucher · Đã sử dụng.png | U75 | Household | /user/U75 | used history modal | 031 | UI source mapped / Web 390x844 render pass (0 errors) |
| U76 · Giỏ voucher · Hết hạn.png | U76 | Household | /user/U76 | expired history modal | 031 | UI source mapped / Web 390x844 render pass (0 errors) |
| U77 · Thu gom đang xử lý.png | U77 | Household | /user/U77 | pending orders modal | 011/022 | UI source mapped / Web 390x844 render pass (0 errors) |
| U78 · Phân loại rác hữu cơ.png | U78 | Household | /user/U78 | organics guide modal | 016 | UI source mapped / Web 390x844 render pass (0 errors) |
| U79 · Rác nguy hại.png | U79 | Household | /user/U79 | hazardous guide modal | 016 | UI source mapped / Web 390x844 render pass (0 errors) |
| U80 · Thoát khỏi EcoLoop_.png | U80 | Household | /user/U80 | logout confirmation modal | 003/039 | UI source mapped / Web 390x844 render pass (0 errors) |
| U81 · Đã gửi đánh giá.png | U81 | Household | /user/U81 | review receipt modal | 011 | UI source mapped / Web 390x844 render pass (0 errors) |
| U82 · Đã hủy yêu cầu thu gom.png | U82 | Household | /user/U82 | cancellation receipt modal | 018/008 | UI source mapped / Web 390x844 render pass (0 errors) |


