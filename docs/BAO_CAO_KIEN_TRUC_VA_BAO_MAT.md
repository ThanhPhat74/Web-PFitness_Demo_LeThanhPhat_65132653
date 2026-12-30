# Báo Cáo Kiến Trúc, Luồng Nghiệp Vụ & Phòng Ngừa Rò Rỉ Dữ Liệu Thẻ — PFitness

**Chủ đề trọng tâm:** Phòng ngừa rủi ro rò rỉ dữ liệu thẻ của khách hàng thân thiết  
**Đơn vị:** Trung tâm Fitness **PFitness** (Gym, Yoga, PT 1:1 — Mở cửa 6:30–22:00, nghỉ Chủ nhật)

---

## 1. Sơ đồ trang (Sitemap) & Luồng Đặt lịch → Thanh toán

```mermaid
flowchart LR
  H[Trang chủ] --> P[Gói tập & So sánh tối đa 3 gói]
  H --> A[Tư vấn liệu trình 5 bước]
  H --> B[Lịch trống & Đặt lịch 4 bước]
  P --> B
  P --> C[Thanh toán cô lập PCI DSS]
  A -->|Đặt InBody / Chọn gói| B
  B -->|Giữ chỗ 10 phút + Chống trùng| C
  C -->|Redirect Hosted Page| GW[Cổng thanh toán được cấp phép]
  GW -->|Redirect kết quả| C
  GW -.->|Server-to-Server IPN + HMAC| API[Máy chủ PFitness]
  API -->|Kích hoạt gói + Lưu Token mã hóa| ACC[Tài khoản hội viên]
  C -.->|Same-origin Chat / Link| SUP[Hỗ trợ & Live Chat DLP]
  H --> SEC[Chính sách bảo mật]
```

**Luồng đặt lịch → thanh toán (ngắn gọn):**
1. **Chọn gói / Tư vấn liệu trình:** Lọc Gym / Yoga / Gym + Yoga / PT 1:1 / Trải nghiệm 299k, so sánh tối đa 3 gói (khuyên dùng **Gym + Yoga 12 tháng**).
2. **Đặt lịch 4 bước:** Chọn dịch vụ → Chọn khung giờ & HLV (giữ chỗ **10 phút** có đếm ngược; hết chỗ cho vào **danh sách chờ**) → Nhập thông tin khách & chọn kênh nhắc 24h/2h (Email/SMS/Zalo), chống đặt trùng giờ → Xác nhận.
3. **Thanh toán an toàn (0 ô nhập thẻ):** Chọn phương thức (Thẻ nội địa/quốc tế Redirect, MoMo, VietQR, Trả tại quầy); ô đồng ý tự động gia hạn **không tích sẵn**. Trình duyệt chuyển hướng sang cổng thanh toán được cấp phép (`gateway-sim.html` trong bản demo).
4. **Xác nhận bằng IPN & Kích hoạt:** Máy chủ chỉ xác nhận `PAID` sau khi kiểm tra chữ ký số IPN/webhook + số tiền + khóa chống trùng (`idempotency_key`), sau đó kích hoạt gói, xuất hóa đơn, gửi lịch `.ics` / Google Calendar và lưu **token mã hóa + loại thẻ + 4 số cuối** (nếu khách đồng ý định kỳ).

---

## 2. Sơ đồ kiến trúc bản thật (Production Architecture)

```mermaid
flowchart TB
  subgraph Client["Trình duyệt / Di động (HTTPS TLS 1.2+, HSTS, Strict CSP)"]
    WEB["PFitness Web App\n(0 ô nhập thẻ, không script lạ ở Checkout)"]
    CHATUI["Same-Origin Live Chat\n(DLP che số thẻ Client-side)"]
  end

  subgraph Edge["Lớp biên bảo mật"]
    WAF["WAF + DDoS + Rate Limiting\n(Chống XSS/SQLi/Brute-force)"]
  end

  subgraph Core["Máy chủ PFitness (Private VPC)"]
    API["Booking & Order API\n(RBAC, MFA, Prepared Statements)"]
    IPN["Webhook / IPN Verifier\n(Verify HMAC/RSA + Timestamp + Idempotency)"]
    WS["WebSocket Chat Server (wss://)\n(JWT Auth + Server DLP Masking + Ticket Fallback)"]
    SCHED["Reminder & Billing Worker\n(Nhắc 24h/2h, nhắc gia hạn 3 ngày, retry D+1/D+3/D+5)"]
    KMS["KMS / HSM\n(Quản lý khóa AES-256-GCM)"]
  end

  subgraph Data["Lưu trữ & Giám sát"]
    DB[("PostgreSQL\nBookings, Orders, Token mã hóa,\nLoại thẻ, 4 số cuối, Audit Logs")]
    REDIS[("Redis\nSlot Hold TTL 10p, Idempotency, WS Pub/Sub")]
    SIEM["SIEM + PAN Log Scanner\n(Masking log & Cảnh báo 24/7)"]
  end

  subgraph External["Hệ thống bên ngoài được cấp phép"]
    PG["Cổng thanh toán PCI DSS Level 1\n(Hosted Page, 3-D Secure 2.2, Card Vault)"]
    NOTIFY["Cổng Email / SMS Brandname / Zalo ZNS"]
  end

  WEB --> WAF --> API
  CHATUI -->|wss:// cùng tên miền| WAF --> WS
  WEB -->|Redirect trực tiếp| PG
  PG -->|Server-to-Server IPN ký số| WAF --> IPN
  API --> DB
  API --> REDIS
  API --> KMS
  IPN --> DB
  IPN --> REDIS
  WS --> DB
  WS --> REDIS
  SCHED --> DB
  SCHED --> NOTIFY
  SCHED -->|Thu định kỳ bằng Token| PG
  API --> SIEM
  IPN --> SIEM
  WS --> SIEM
```

### Cách triển khai Live Chat bản thật bằng WebSocket (`wss://`)
- **Kết nối cùng tên miền & bảo mật:** Thiết lập endpoint `wss://chat.pfitness.vn/ws` qua TLS 1.3, xác thực bằng cookie phiên `HttpOnly` / JWT ngắn hạn; trang Checkout chỉ dùng widget cùng tên miền (tuyệt đối không nhúng script chat bên thứ ba).
- **Lọc DLP 2 lớp:** Che chuỗi giống số thẻ (13–19 chữ số/Luhn) và CVV/OTP ngay tại trình duyệt trước `ws.send()` và lần 2 tại WebSocket Gateway trước khi đẩy qua Redis Pub/Sub hoặc lưu PostgreSQL.
- **Định tuyến sự cố:** Tự đính kèm `orderId` và trạng thái IPN chỉ đọc; Chatbot trả lời bước đầu, chuyển hàng đợi nhân viên CSKH có phân quyền RBAC; ngoài khung giờ `6:30–22:00 (T2–T7)` hoặc Chủ nhật tự động sinh phiếu hỗ trợ (Ticket) kèm SLA phản hồi.

---

## 3. Bảng phân tích & phòng ngừa rủi ro rò rỉ dữ liệu thẻ (Mục 5)

| Rủi ro | Kịch bản | Phòng ngừa | Phát hiện | Người phụ trách |
|---|---|---|---|---|
| **1. Mã độc đánh cắp thẻ (e-skimming / Magecart)** | Kẻ tấn công tiêm mã JS độc hại vào trang checkout để đọc phím gõ số thẻ, CVV và gửi ra ngoài. | Áp dụng Hosted Redirect (PCI DSS SAQ A): website không có ô nhập thẻ/CVV/OTP. Bật HTTPS/TLS 1.2+, HSTS, CSP (nonce/hash), SRI; cấm quảng cáo và script lạ ở trang thanh toán. | Báo cáo vi phạm CSP (`report-to`), giám sát toàn vẹn DOM/Header theo PCI DSS 4.0.1 Req 6.4.3 & 11.6.1, kiểm tra hash build CI/CD. | Trưởng nhóm Web & AppSec |
| **2. Trang thanh toán giả / Tin nhắn lừa đảo (Phishing / Fake VietQR)** | Giả mạo SMS/Zalo PFitness đòi nhập thẻ/OTP hoặc dán QR giả tại quầy/web để chiếm đoạt tiền. | Triển khai SPF/DKIM/DMARC, SMS/ZNS Brandname chính chủ, hiển thị rõ tên miền cổng hợp lệ & mã đơn động trên VietQR; kiểm tra QR quầy mỗi ca. | Giám sát tên miền giả mạo, kênh báo cáo `security@pfitness.vn`, đối soát bất thường theo mã đơn. | An ninh thông tin & Vận hành CSKH |
| **3. Chiếm tài khoản (Account Takeover)** | Dùng mật khẩu lộ (credential stuffing) hoặc đánh cắp session để đổi thẻ, đặt dịch vụ hoặc trích xuất dữ liệu. | Bắt buộc MFA cho toàn bộ nhân viên và khi hội viên đổi/xóa phương thức thanh toán; băm mật khẩu Argon2id, cookie `HttpOnly/Secure/SameSite`, rate-limit & khóa tạm thời. | Cảnh báo đăng nhập thiết bị/IP lạ, theo dõi spike đăng nhập lỗi trên SIEM, gửi thông báo Email/Zalo khi đổi bảo mật. | Kỹ sư Hệ thống (IAM) & SOC |
| **4. Lộ token thanh toán định kỳ** | Token lưu trong DB hoặc bản backup bị rò rỉ và bị lạm dụng để trừ tiền trái phép. | Dùng merchant-scoped token do cổng thanh toán cấp, mã hóa AES-256-GCM với khóa tách biệt trong KMS/HSM; không xuất token gốc ra UI hoặc log. | Giám sát truy cập KMS, cảnh báo truy vấn hàng loạt bảng `payment_tokens`, đối chiếu lệnh thu ngoài chu kỳ. | Kiến trúc sư Backend & DBA |
| **5. Lộ dữ liệu thẻ qua log hoặc Live Chat** | Khách gõ 16 số thẻ/CVV/OTP vào khung chat hoặc hệ thống ghi payload nhạy cảm vào tệp log lỗi. | Bộ lọc DLP tự che chuỗi giống số thẻ (13–19 chữ số/Luhn) và CVV/OTP trước khi gửi/lưu; cảnh báo cố định "Chúng tôi không bao giờ hỏi số thẻ, CVV hay OTP"; che dữ liệu trong log ứng dụng. | Quét định kỳ kho log và DB chat bằng PAN scanner; kích hoạt cảnh báo tức thời mỗi khi bộ lọc DLP chặn dữ liệu. | Kỹ sư Backend & Trưởng nhóm CSKH |
| **6. Giả mạo Webhook / IPN hoặc gửi lặp** | Kẻ xấu gửi request IPN giả để kích hoạt gói miễn phí, hoặc cổng gửi lặp IPN làm xử lý đơn 2 lần. | Chỉ xác nhận đã trả tiền từ IPN/webhook máy chủ-tới-máy chủ có kiểm tra chữ ký số (HMAC-SHA256/RSA), kiểm tra timestamp, IP whitelist, khớp số tiền và khóa `idempotency_key` duy nhất trong DB. | Ghi log mọi IPN sai chữ ký hoặc trùng `eventId`; cảnh báo SOC khi phát hiện IPN không hợp lệ. | Kỹ sư Tích hợp Thanh toán |
| **7. Nhân viên lạm quyền (Insider Threat)** | Nhân viên lễ tân/CSKH xem dữ liệu ngoài nhiệm vụ, xuất danh sách khách hoặc duyệt hoàn tiền gian lận. | Phân quyền tối thiểu (RBAC), tách biệt quyền tạo & duyệt hoàn tiền, chỉ hiện 4 số cuối thẻ, khóa xuất dữ liệu hàng loạt, ký NDA và thu hồi quyền ngay khi nghỉ việc. | Nhật ký kiểm toán bất biến (immutable audit log), cảnh báo tra cứu bất thường ngoài giờ làm việc (6:30–22:00). | Quản lý Vận hành & DPO |
| **8. Lỗ hổng XSS / SQL Injection** | Tiêm mã JS qua ô ghi chú đặt lịch (XSS) hoặc chèn SQL qua tham số lọc lịch (SQLi) để đánh cắp phiên/DB. | Escape HTML đầu ra nghiêm ngặt, 100% Prepared Statements / Parameterized Queries, kiểm tra đầu vào theo whitelist ở cả Client & Server, bật WAF và CSP. | Quét SAST/DAST tự động trong CI/CD, Pentest định kỳ hàng năm, cảnh báo rule XSS/SQLi trên WAF. | Đội Phát triển & AppSec |
| **9. Script bên thứ ba (Supply-Chain)** | Widget chat ngoài, pixel quảng cáo hoặc thư viện CDN bị chiếm quyền và tiêm mã đọc dữ liệu checkout. | Loại bỏ hoàn toàn script quảng cáo/tracking và widget ngoài khỏi trang Thanh toán; chat checkout dùng cùng tên miền hoặc link trang Hỗ trợ; ghim phiên bản, SRI và kiểm kê script. | Giám sát tự động danh sách script thực thi trên trang checkout, cảnh báo CSP khi phát sinh kết nối tên miền lạ. | Trưởng nhóm Frontend & AppSec |

### Đối chiếu chuẩn bảo mật & pháp lý Việt Nam
- **PCI DSS v4.0.1 (SAQ A):** Tách biệt hoàn toàn dữ liệu thẻ bằng Hosted Redirect; kiểm soát script checkout (Req 6.4.3 & 11.6.1); mã hóa token (Req 3.5/3.6); bắt buộc MFA (Req 8.4); ghi log an toàn không chứa PAN (Req 10); kế hoạch ứng cứu sự cố (Req 12.10).
- **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15:** Phân tách dữ liệu cơ bản & dữ liệu nhạy cảm (sức khỏe, tài chính); đồng ý tự nguyện **không tích sẵn** cho tự động gia hạn và thông tin sức khỏe tùy chọn; tối thiểu hóa dữ liệu; quyền xóa phương thức thanh toán/rút đồng ý; nghĩa vụ thông báo vi phạm trong **72 giờ**.
- **Nghị định 356/2025/NĐ-CP:** Hướng dẫn thi hành Luật 91/2025/QH15 — lập hồ sơ DPIA cho quy trình thanh toán/sức khỏe, áp dụng mã hóa & che dữ liệu (DLP), chỉ định DPO và chuẩn hóa thông báo sự cố gửi Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (A05 — Bộ Công an).

### Kế hoạch ứng cứu sự cố (Incident Response Plan)
1. **Phát hiện & Phân loại (0–30 phút):** Nhận cảnh báo từ SIEM/CSP/DLP hoặc hội viên; phân mức P1 nếu liên quan thẻ/token/tài khoản.
2. **Cô lập & Ngăn chặn (30 phút – 2 giờ):** Vô hiệu hóa token/tài khoản nghi lộ, khóa phiên, cô lập tính năng bị ảnh hưởng, giữ nguyên hiện trường log.
3. **Điều tra pháp chứng & Phối hợp Cổng thanh toán (2–24 giờ):** Trích xuất audit log, phối hợp cổng thanh toán thu hồi token, vá lỗi gốc rễ.
4. **Thông báo Cơ quan chức năng & Khách hàng (≤ 72 giờ):** Báo cáo Cục A05 (Bộ Công an) theo Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP; thông báo minh bạch tới hội viên bị ảnh hưởng cùng hướng dẫn bảo vệ.
5. **Khắc phục & Đánh giá lại (Sau 72 giờ):** Kiểm thử xâm nhập lại, siết kiểm soát và đào tạo nhân sự.

---

## 4. Danh sách kiểm thử & Kết quả xác minh tự động (`node tests/verify-tests.js`)

| Mã | Hạng mục kiểm thử | Kết quả mong đợi | Trạng thái |
|---|---|---|---|
| **TC-01** | **Không có ô nhập thẻ** (toàn web & gateway mô phỏng) | 0 `<input>` thu thập số thẻ, ngày hết hạn, CVV hay OTP; `gateway-sim.html` ghi rõ **MÔ PHỎNG** và chỉ có 4 nút trạng thái. | **ĐẠT** |
| **TC-02** | **Bảng giá, gói khuyên dùng & lịch nghỉ Chủ nhật** | Khớp 100% giá mẫu 1/3/6/12/24T, Trải nghiệm 299k (+2 PT), đánh dấu Gym + Yoga 12T khuyên dùng, Chủ nhật không mở slot. | **ĐẠT** |
| **TC-03** | **So sánh tối đa 3 gói** | Cho phép chọn đến gói thứ 3 và chặn gói thứ 4 với thông báo rõ ràng. | **ĐẠT** |
| **TC-04** | **Đặt trùng giờ & Giữ chỗ 10 phút** | Chặn đặt trùng khung giờ cho cùng SĐT/Email; giữ chỗ 10 phút có đếm ngược và tự nhả chỗ khi hết hạn. | **ĐẠT** |
| **TC-05** | **Thanh toán thất bại (FAILED)** | Trạng thái đơn thành `FAILED`, không kích hoạt gói tập mới và không lưu token thẻ. | **ĐẠT** |
| **TC-06** | **Webhook giả mạo & Webhook gửi lặp (Idempotency)** | Từ chối webhook sai chữ ký (`INVALID_SIGNATURE`); webhook gửi lặp cùng `eventId` bị bỏ qua an toàn (`webhookCount` giữ nguyên = 1). | **ĐẠT** |
| **TC-07** | **Số thẻ, CVV, OTP gõ vào Live Chat bị che** | Chuỗi `4111 1111 1111 1111`, `5200-1234-5678-9012`, `CVV: 789`, `OTP 482910` bị che thành `[ĐÃ CHE SỐ THẺ BẢO MẬT]` / `[ĐÃ CHE]` trước khi hiển thị và lưu `localStorage`. | **ĐẠT** |
| **TC-08** | **Đồng ý định kỳ không tích sẵn, xuất `.ics`, đủ 9 rủi ro** | Checkbox tự động gia hạn mặc định `false`; file `.ics` chứa `VALARM` `-P1D` (24h) và `-PT2H` (2h); bảng mục 5 đủ 9 nhóm rủi ro. | **ĐẠT** |
| **TC-09** | **Tương phản WCAG AA & điều hướng bàn phím** | Nút chính `#F26A1B` chữ `#14213D` đạt 5.21:1 (>= 4.5:1); chữ chính `#14213D` trên `#FFFFFF` đạt 15.8:1; hỗ trợ Tab/Enter/Escape và skip-link. | **ĐẠT** |
| **TC-10** | **Render toàn bộ 8 trang & kiểm tra Checkout sạch input** | Cả 8 trang render không lỗi; trang `#thanh-toan` chỉ có radio/checkbox chọn phương thức, không có ô nhập văn bản/số thẻ nào. | **ĐẠT** |
