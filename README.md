# PFitness — Website Đặt lịch & Thanh toán Bảo mật PCI DSS (Demo)

Bản demo responsive, ưu tiên di động bằng HTML/CSS/JavaScript thuần (100% tiếng Việt) cho trung tâm **PFitness** (Gym, Yoga, PT 1:1 — mở cửa 6:30–22:00, nghỉ Chủ nhật), với chủ đề trọng tâm: **"Phòng ngừa rủi ro rò rỉ dữ liệu thẻ của khách hàng thân thiết"**.

## Cách chạy nhanh
1. **Cách 1 (trực tiếp):** Mở tệp `index.html` bằng trình duyệt bất kỳ (Chrome, Edge, Safari, Firefox). Khung chat hỗ trợ sẵn **Trợ lý AI nội bộ PFitness**, hoặc bấm biểu tượng **⚙ AI** trên khung chat để dán **Gemini API Key / OpenAI API Key** cho AI trả lời trực tiếp.
2. **Cách 2 (máy chủ cục bộ kèm Proxy AI cùng tên miền `/api/chat`):**
   ```powershell
   $env:GEMINI_API_KEY="YOUR_GEMINI_KEY"
   node server.js
   ```
   Sau đó mở `http://localhost:3000`.
3. **Chạy bộ kiểm thử tự động (11 ca kiểm thử bảo mật & nghiệp vụ):**
   ```bash
   node tests/verify-tests.js
   ```

## Cấu trúc dự án
- `index.html` — Khung giao diện 8 trang (`Trang chủ`, `Gói tập`, `Lịch trống & Đặt lịch`, `Thanh toán`, `Tài khoản hội viên`, `Tư vấn liệu trình`, `Hỗ trợ`, `Chính sách bảo mật`) + Live Chat nổi.
- `gateway-sim.html` — Trang Cổng thanh toán mô phỏng (**MÔ PHỎNG**, không có ô nhập số thẻ, chỉ có 4 nút Thành công / Thất bại / Hủy / Đang xử lý).
- `css/styles.css` — Hệ thống thiết kế mobile-first, đạt tương phản WCAG AA (`#FFFFFF`, `#14213D`, `#F26A1B`, `#1F8A5B`), font Barlow Condensed & Be Vietnam Pro.
- `js/data.js` — Dữ liệu gói tập, bảng giá mẫu, HLV, lịch tuần (off Chủ nhật), FAQ, bảng phân tích 9 rủi ro & đối chiếu pháp lý.
- `js/security.js` — Bộ lọc DLP che số thẻ/CVV/OTP, escape chống XSS, kiểm tra chữ ký IPN mô phỏng, kiểm tra giờ mở cửa.
- `js/store.js` — Quản lý trạng thái, giữ chỗ 10 phút, chống đặt trùng, bảo lưu gói, token hóa, xử lý IPN chống trùng (idempotency).
- `js/calendar.js` — Tạo link Google Calendar & xuất tệp `.ics` có sẵn nhắc trước 24 giờ và 2 giờ.
- `js/pages.js` — Giao diện và tương tác chi tiết cho toàn bộ 8 trang.
- `js/chat.js` — Live Chat xử lý sự cố (chọn nhanh, gắn mã đơn, tự che số thẻ, chuyển nhân viên, tạo phiếu ngoài giờ).
- `js/app.js` — Bộ định tuyến hash, đồng hồ giữ chỗ 10 phút, xử lý kết quả trả về từ cổng thanh toán.
- `tests/verify-tests.js` — Bộ kiểm thử tự động bằng Node.js.
- `docs/BAO_CAO_KIEN_TRUC_VA_BAO_MAT.md` — Sơ đồ trang, kiến trúc bản thật, bảng phân tích rủi ro mục 5 & danh sách kiểm thử.
