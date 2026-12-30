/* ==========================================================================
   PFitness — Page Renderers & Interactive Handlers for All 8 Pages
   ========================================================================== */

(function (global) {
  'use strict';

  const esc = function (v) { return global.PFSecurity.escapeHtml(v); };
  const vnd = function (n) { return global.PFSecurity.formatVnd(n); };

  // Local UI state for filters & tabs (doesn't need persistent storage)
  const ui = {
    pkgCategory: 'Tất cả',
    pkgDuration: 'Tất cả',
    scheduleView: 'day', // 'day' | 'week'
    selectedDayIso: null,
    filterService: 'Tất cả',
    filterTrainer: 'Tất cả',
    bookingErrors: {},
    checkoutMethod: 'vietqr',
    checkoutAutoRenew: false,
    selectedTokenId: null,
    showQrBankConfig: false,
    accountTab: 'membership',
    advisorStep: 1,
    advisorAnswers: {
      goal: 'Giảm mỡ & Săn chắc',
      level: 'Mới bắt đầu',
      sessionsPerWeek: '3–4 buổi/tuần',
      preferredTime: 'Chiều tối (17:00 – 22:00)',
      budget: '600.000đ – 1.000.000đ/tháng',
      healthConditions: [],
      healthDetail: '',
      healthConsent: false
    },
    lastGatewayMessage: null,
    lastBookingConfirmedId: null
  };

  function statusBadgeHtml(status, statusText, remaining, capacity) {
    if (status === 'FULL') {
      return '<span class="badge badge-full" aria-label="Hết chỗ"><span aria-hidden="true">&#10005;</span> ' + esc(statusText) + ' (0/' + capacity + ')</span>';
    }
    if (status === 'LOW') {
      return '<span class="badge badge-low" aria-label="Sắp đầy"><span aria-hidden="true">&#9650;</span> ' + esc(statusText) + ' (Còn ' + remaining + '/' + capacity + ')</span>';
    }
    return '<span class="badge badge-available" aria-label="Còn chỗ"><span aria-hidden="true">&#9679;</span> ' + esc(statusText) + ' (Còn ' + remaining + '/' + capacity + ')</span>';
  }

  function orderStatusBadge(status) {
    const map = {
      PAID: '<span class="badge badge-available">&#10003; Đã thanh toán (IPN xác thực)</span>',
      PENDING: '<span class="badge badge-low">&#9203; Chờ thanh toán</span>',
      PROCESSING: '<span class="badge badge-info">&#8635; Đang xử lý (Chờ IPN)</span>',
      FAILED: '<span class="badge badge-full">&#10005; Thất bại</span>',
      CANCELLED: '<span class="badge" style="background:#e5e7eb;color:#374151;">Đã hủy</span>'
    };
    return map[status] || '<span class="badge">' + esc(status) + '</span>';
  }

  /* ========================================================================
     1. TRANG CHỦ (#trang-chu)
     ======================================================================== */
  function renderHome() {
    const featuredIds = ['trial-1', 'gym-12', 'gym-yoga-12', 'yoga-12'];
    const featuredPkgs = featuredIds.map(function (id) { return global.PFData.getPackageById(id); }).filter(Boolean);

    return `
      <!-- Cinematic Full-Bleed Hero Banner -->
      <section class="hero-cinema" aria-label="Banner nổi bật PFitness">
        <img class="hero-cinema__bg" src="assets/hero-banner.jpg" alt="Không gian tập luyện chuyên nghiệp đầy năng lượng tại PFitness" />
        <div class="hero-cinema__vignette" aria-hidden="true"></div>
        <div class="hero-cinema__aura hero-cinema__aura--left" aria-hidden="true"></div>
        <div class="hero-cinema__aura hero-cinema__aura--right" aria-hidden="true"></div>

        <div class="container hero-cinema__content">
          <div class="hero-cinema__pill">
            <span>PFITNESS • GYM • YOGA • PT 1:1</span>
            <span aria-hidden="true">•</span>
            <span>BẢO MẬT TUYỆT ĐỐI</span>
          </div>

          <div class="hero-poster">
            <div class="hero-poster__top-row">
              <div class="hero-poster__kicker">BỨT PHÁ</div>
            </div>
            <h1 class="hero-poster__main">MẠNH <span class="outline-word">MẼ</span> HƠN</h1>
            <div class="hero-poster__sub">MỖI NGÀY CÙNG PFITNESS</div>
          </div>

          <a class="hero-cta-pill" href="#goi-tap" data-select-package="trial-1">
            <span>ĐĂNG KÝ GÓI TRẢI NGHIỆM 299K</span>
            <span aria-hidden="true">&rarr;</span>
          </a>

          <div class="hero-secondary-links">
            <a class="hero-ghost-link" href="#dat-lich">Đặt lịch tập (Giữ chỗ 10 phút)</a>
            <a class="hero-ghost-link" href="#tu-van">Tư vấn liệu trình 5 bước</a>
            <a class="hero-ghost-link" href="#bao-mat">Cam kết bảo mật thông tin khách hàng</a>
          </div>
        </div>
      </section>

      <!-- Trust & Security Highlights Bar -->
      <section class="hero-trust-bar" aria-label="Cam kết bảo mật và dịch vụ PFitness">
        <div class="container hero-trust-grid">
          <div class="trust-metric" data-reveal style="--reveal-delay:0ms;">
            <div class="trust-metric__val">CARD</div>
            <div class="xs">Nhập thẻ bảo mật tuyệt đối</div>
          </div>
          <div class="trust-metric" data-reveal style="--reveal-delay:80ms;">
            <div class="trust-metric__val">299K</div>
            <div class="xs">Gói trải nghiệm 1 tháng + Tặng 2 buổi PT 1:1 &amp; InBody</div>
          </div>
          <div class="trust-metric" data-reveal style="--reveal-delay:160ms;">
            <div class="trust-metric__val">10 PHÚT</div>
            <div class="xs">Giữ chỗ tự động có đếm ngược • Chống đặt trùng giờ</div>
          </div>
          <div class="trust-metric" data-reveal style="--reveal-delay:240ms;">
            <div class="trust-metric__val">4 GIỜ</div>
            <div class="xs">Miễn phí đổi/hủy lịch trước giờ tập • Nhắc 24h &amp; 2h</div>
          </div>
        </div>
      </section>

      <!-- Services Section with Illustrated Photos & Hover Zoom -->
      <section class="section">
        <div class="container">
          <div class="section-head" data-reveal>
            <span class="eyebrow">Dịch vụ tại PFitness</span>
            <h2>Lựa chọn mô hình tập luyện phù hợp thể trạng</h2>
            <p class="muted">Không gian chuẩn quốc tế mở cửa 6:30–22:00 từ Thứ 2 đến Thứ 7 (nghỉ Chủ nhật để bảo trì và khử khuẩn).</p>
          </div>
          <div class="grid grid-3">
            <article class="card svc-card" data-reveal style="--reveal-delay:0ms;">
              <div class="pkg-media">
                <img src="assets/pkg-gym.jpg" alt="Khu tập Gym hiện đại PFitness" loading="lazy" />
                <div class="pkg-media__top">
                  <span class="badge badge-navy">GYM HIỆN ĐẠI</span>
                  <span class="badge badge-available">Từ 408k/tháng</span>
                </div>
              </div>
              <div class="pkg-body">
                <h3>Tăng cơ, giảm mỡ &amp; thể lực</h3>
                <p class="small muted">Khu máy tập sức mạnh, tạ tự do, Cardio và Functional tách biệt rõ ràng. Có HLV trực sàn hướng dẫn an toàn mỗi khung giờ.</p>
                <div class="pkg-footer flex-row">
                  <button type="button" class="btn btn-primary btn-sm" data-goto-pkg-cat="Gym">Xem gói Gym &rarr;</button>
                  <a class="btn btn-outline btn-sm" href="#dat-lich">Lịch trống</a>
                </div>
              </div>
            </article>

            <article class="card svc-card" data-reveal style="--reveal-delay:90ms;">
              <div class="pkg-media">
                <img src="assets/pkg-yoga.jpg" alt="Studio Yoga cân bằng PFitness" loading="lazy" />
                <div class="pkg-media__top">
                  <span class="badge badge-available">YOGA CÂN BẰNG</span>
                  <span class="badge badge-navy">10–12 HV/lớp</span>
                </div>
              </div>
              <div class="pkg-body">
                <h3>Dẻo dai, trị liệu &amp; giảm căng thẳng</h3>
                <p class="small muted">Các lớp Hatha, Vinyasa, Yoga văn phòng giảm mỏi cổ–vai–gáy giới hạn sĩ số để HLV chỉnh từng tư thế. Đặt thảm trước trên web.</p>
                <div class="pkg-footer flex-row">
                  <button type="button" class="btn btn-primary btn-sm" data-goto-pkg-cat="Yoga">Xem gói Yoga &rarr;</button>
                  <a class="btn btn-outline btn-sm" href="#dat-lich">Đặt lớp Yoga</a>
                </div>
              </div>
            </article>

            <article class="card svc-card" data-reveal style="--reveal-delay:180ms;">
              <div class="pkg-media">
                <img src="assets/pkg-pt.jpg" alt="Huấn luyện viên PT 1:1 tại PFitness" loading="lazy" />
                <div class="pkg-media__top">
                  <span class="badge badge-recommended">PT 1:1 CÁ NHÂN HÓA</span>
                  <span class="badge badge-navy">Từ 390k/buổi</span>
                </div>
              </div>
              <div class="pkg-body">
                <h3>Huấn luyện riêng theo chỉ số InBody</h3>
                <p class="small muted">HLV chứng chỉ NASM / ACE / NSCA kèm sát kỹ thuật, thiết kế lộ trình tập &amp; gợi ý dinh dưỡng phù hợp lịch làm việc.</p>
                <div class="pkg-footer flex-row">
                  <button type="button" class="btn btn-primary btn-sm" data-goto-pkg-cat="PT 1:1">Xem giá PT 1:1 &rarr;</button>
                  <a class="btn btn-outline btn-sm" href="#tu-van">Nhận gợi ý HLV</a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Featured Pricing Preview with Illustrated Cards & Hover Lift -->
      <section class="section section--alt">
        <div class="container">
          <div class="flex-between mb-2" data-reveal>
            <div>
              <span class="eyebrow">Bảng giá minh bạch</span>
              <h2>Gói tập phổ biến &amp; Khuyên dùng</h2>
            </div>
            <a class="btn btn-navy" href="#goi-tap">Xem toàn bộ bảng giá &amp; So sánh 3 gói &rarr;</a>
          </div>

          <div class="grid grid-4">
            ${featuredPkgs.map(function (pkg, idx) {
              const perMonth = Math.round(pkg.price / pkg.durationMonths);
              const cartItem = (global.PFStore.getState().cart || []).find(function (c) { return c.packageId === pkg.id; });
              return `
                <article class="card pkg-card ${pkg.recommended ? 'card--highlight' : ''}" data-reveal style="--reveal-delay:${idx * 80}ms;">
                  <div class="pkg-media">
                    <img src="${esc(pkg.image)}" alt="${esc(pkg.imageAlt)}" loading="lazy" />
                    <div class="pkg-media__top">
                      <span class="badge ${pkg.recommended ? 'badge-recommended' : 'badge-navy'}">${pkg.recommended ? '&#9733; Khuyên dùng' : esc(pkg.category)}</span>
                      <span class="badge" style="background:rgba(255,255,255,0.92);color:var(--ink);">${esc(pkg.durationLabel)}</span>
                    </div>
                  </div>
                  <div class="pkg-body">
                    <h3>${esc(pkg.name)}</h3>
                    <div class="price-figure">${vnd(pkg.price)}</div>
                    <div class="price-per-month">~${vnd(perMonth)} / tháng</div>
                    <p class="small muted mt-1">${esc(pkg.summary)}</p>
                    <ul class="feature-list">
                      ${pkg.perks.slice(0, 3).map(function (p) { return '<li><span class="check">&#10003;</span><span>' + esc(p) + '</span></li>'; }).join('')}
                    </ul>
                    <div class="pkg-footer grid" style="gap:8px;">
                      <button type="button" class="btn ${pkg.recommended ? 'btn-primary' : 'btn-navy'} btn-block btn-sm" data-add-to-cart="${esc(pkg.id)}">
                        ${cartItem ? '&#10003; Trong giỏ (' + cartItem.qty + ') — Thêm nữa' : '+ Thêm vào giỏ hàng'}
                      </button>
                      <button type="button" class="btn btn-outline btn-block btn-sm" data-select-package="${esc(pkg.id)}">
                        Chọn gói &amp; Đặt lịch &rarr;
                      </button>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- Member Stories -->
      <section class="section">
        <div class="container">
          <div class="section-head" data-reveal>
            <span class="eyebrow">Câu chuyện hội viên</span>
            <h2>Hội viên PFitness thay đổi thế nào sau 90–150 ngày?</h2>
          </div>
          <div class="grid grid-3">
            ${global.PFData.MEMBER_STORIES.map(function (st, idx) {
              return `
                <article class="card card--soft card-interactive" data-reveal style="--reveal-delay:${idx * 90}ms;">
                  <span class="badge badge-available mb-1">${esc(st.result)}</span>
                  <h3 style="font-size:1.25rem;">${esc(st.name)}</h3>
                  <p class="xs muted mb-1">Gói đã dùng: <strong>${esc(st.packageUsed)}</strong></p>
                  <p class="small mb-0">“${esc(st.quote)}”</p>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- FAQ Section -->
      <section class="section section--alt">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Giải đáp thắc mắc</span>
            <h2>Câu hỏi thường gặp (FAQ)</h2>
          </div>
          <div>
            ${global.PFData.FAQS.map(function (item, idx) {
              return `
                <div class="faq-item">
                  <button type="button" class="faq-btn" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="faq-panel-${idx}" data-faq-toggle="${idx}">
                    <span>${esc(item.q)}</span>
                    <span aria-hidden="true">${idx === 0 ? '−' : '+'}</span>
                  </button>
                  <div id="faq-panel-${idx}" class="faq-panel" ${idx === 0 ? '' : 'hidden'}>
                    ${esc(item.a)}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- Quick Consultation Form -->
      <section class="section">
        <div class="container">
          <div class="grid grid-2" style="align-items:start;">
            <div>
              <span class="eyebrow">Đăng ký tập thử &amp; Đo InBody</span>
              <h2>Nhận tư vấn liệu trình miễn phí trong 15 phút</h2>
              <p class="muted">Để lại thông tin để HLV PFitness liên hệ sắp lịch đo chỉ số cơ–mỡ InBody 770 và giới thiệu gói trải nghiệm 299.000đ (kèm 2 buổi PT 1:1).</p>
              <a class="btn btn-outline" href="#tu-van">Hoặc tự làm bài trắc nghiệm tư vấn 5 bước ngay &rarr;</a>
            </div>

            <form id="home-consult-form" class="card" novalidate>
              <h3>Đăng ký lịch tư vấn nhanh</h3>
              <div class="form-group">
                <label class="form-label" for="hc-name">Họ và tên <span class="req">*</span></label>
                <input id="hc-name" name="name" class="form-control" type="text" placeholder="Ví dụ: Nguyễn Văn An" required />
                <div class="field-error" id="hc-err-name" hidden></div>
              </div>
              <div class="grid grid-2" style="gap:12px;">
                <div class="form-group">
                  <label class="form-label" for="hc-phone">Số điện thoại <span class="req">*</span></label>
                  <input id="hc-phone" name="phone" class="form-control" type="tel" placeholder="09xx xxx xxx" required />
                  <div class="field-error" id="hc-err-phone" hidden></div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="hc-email">Email <span class="req">*</span></label>
                  <input id="hc-email" name="email" class="form-control" type="email" placeholder="ban@email.com" required />
                  <div class="field-error" id="hc-err-email" hidden></div>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="hc-goal">Mục tiêu chính</label>
                <select id="hc-goal" name="goal" class="form-control">
                  <option value="Gói trải nghiệm 299k + 2 buổi PT">Trải nghiệm 299.000đ + 2 buổi PT 1:1</option>
                  <option value="Giảm mỡ & Săn chắc">Giảm mỡ &amp; Săn chắc cơ thể</option>
                  <option value="Tăng cơ & Sức mạnh">Tăng cơ &amp; Sức mạnh (Gym / PT 1:1)</option>
                  <option value="Yoga thư giãn & Dẻo dai">Yoga dẻo dai, giảm mỏi vai gáy</option>
                </select>
              </div>
              <button type="submit" class="btn btn-primary btn-block">Gửi đăng ký &amp; Chọn khung giờ tư vấn</button>
              <p class="xs muted mt-1 mb-0">Lưu ý: Tư vấn tập luyện tại PFitness không phải tư vấn y khoa.</p>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     2. GÓI TẬP & SO SÁNH (#goi-tap)
     ======================================================================== */
  function renderPackages() {
    const state = global.PFStore.getState();
    const cats = ['Tất cả', 'Gym', 'Yoga', 'Gym + Yoga', 'Trải nghiệm', 'PT 1:1'];
    const durs = [
      { key: 'Tất cả', label: 'Tất cả thời hạn' },
      { key: '1', label: '1 tháng' },
      { key: '3', label: '3 tháng' },
      { key: '6', label: '6 tháng' },
      { key: '12', label: '12 tháng' },
      { key: '24', label: '24 tháng' }
    ];

    const filtered = global.PFData.PACKAGES.filter(function (pkg) {
      const matchCat = ui.pkgCategory === 'Tất cả' || pkg.category === ui.pkgCategory;
      const matchDur = ui.pkgDuration === 'Tất cả' || String(pkg.durationMonths) === ui.pkgDuration;
      return matchCat && matchDur;
    });

    const comparePkgs = state.compareIds.map(function (id) { return global.PFData.getPackageById(id); }).filter(Boolean);

    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Chọn gói dịch vụ</span>
            <h1>Bảng giá gói tập Gym, Yoga &amp; PT 1:1</h1>
            <p class="muted">Lọc theo dịch vụ và thời hạn; chọn tối đa <strong>3 gói</strong> để so sánh quyền lợi và chi phí mỗi tháng. Mọi mức giá đã bao gồm VAT và không có phí ẩn.</p>
          </div>

          <!-- Highlight Trial & Recommended Banner -->
          <div class="callout callout--amber">
            <span class="callout__icon" aria-hidden="true">&#9733;</span>
            <div class="small">
              <strong>Gợi ý nổi bật:</strong> Hội viên mới có thể bắt đầu với <strong>Gói Trải Nghiệm 299.000đ/tháng (kèm 2 buổi PT 1:1)</strong>, hoặc chọn gói khuyên dùng <strong>Gym + Yoga 12 tháng (7.590.000đ — chỉ 632.500đ/tháng)</strong>.
            </div>
          </div>

          <!-- Filters -->
          <div class="card card--soft mb-2">
            <div class="filter-bar mb-1">
              <strong class="small" style="min-width:95px;">Dịch vụ:</strong>
              <div class="pill-group" role="group" aria-label="Lọc theo dịch vụ">
                ${cats.map(function (c) {
                  return '<button type="button" class="pill-btn ' + (ui.pkgCategory === c ? 'is-active' : '') + '" data-pkg-cat="' + esc(c) + '">' + esc(c) + '</button>';
                }).join('')}
              </div>
            </div>
            <div class="filter-bar mb-0">
              <strong class="small" style="min-width:95px;">Thời hạn:</strong>
              <div class="pill-group" role="group" aria-label="Lọc theo thời hạn">
                ${durs.map(function (d) {
                  return '<button type="button" class="pill-btn ' + (ui.pkgDuration === d.key ? 'is-active' : '') + '" data-pkg-dur="' + esc(d.key) + '">' + esc(d.label) + '</button>';
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Package Cards Grid -->
          ${filtered.length === 0 ? `
            <div class="card text-center">
              <p class="mb-1">Không có gói nào khớp bộ lọc hiện tại (ví dụ gói PT 1:1 tính theo số buổi 1/10/20/36 buổi).</p>
              <button type="button" class="btn btn-outline btn-sm" id="pkg-reset-filters">Hiển thị tất cả gói</button>
            </div>
          ` : `
            <div class="grid grid-3">
              ${filtered.map(function (pkg, idx) {
                const isCompared = state.compareIds.indexOf(pkg.id) !== -1;
                const cartItem = (state.cart || []).find(function (c) { return c.packageId === pkg.id; });
                const monthly = pkg.category === 'PT 1:1'
                  ? vnd(Math.round(pkg.price / pkg.ptSessions)) + ' / buổi'
                  : '~' + vnd(Math.round(pkg.price / pkg.durationMonths)) + ' / tháng';
                return `
                  <article class="card pkg-card ${pkg.recommended ? 'card--highlight' : ''}" data-reveal style="--reveal-delay:${(idx % 3) * 70}ms;">
                    <div class="pkg-media">
                      <img src="${esc(pkg.image)}" alt="${esc(pkg.imageAlt)}" loading="lazy" />
                      <div class="pkg-media__top">
                        <span class="badge ${pkg.recommended ? 'badge-recommended' : (pkg.isTrial ? 'badge-available' : 'badge-navy')}">
                          ${pkg.recommended ? '&#9733; Gói khuyên dùng' : esc(pkg.category)}
                        </span>
                        <span class="badge" style="background:rgba(255,255,255,0.92);color:var(--ink);">${esc(pkg.durationLabel)}</span>
                      </div>
                      <div class="pkg-media__overlay">
                        <span class="xs" style="color:#ffffff;font-weight:700;">${monthly}</span>
                        ${pkg.ptSessions > 0 && pkg.category !== 'PT 1:1' ? '<span class="badge badge-recommended" style="font-size:0.7rem;">+' + pkg.ptSessions + ' buổi PT</span>' : ''}
                      </div>
                    </div>
                    <div class="pkg-body">
                      <h3>${esc(pkg.name)}</h3>
                      <div class="price-figure">${vnd(pkg.price)}</div>
                      <div class="price-per-month">${monthly}${pkg.ptSessions > 0 && pkg.category !== 'PT 1:1' ? ' • Kèm ' + pkg.ptSessions + ' buổi PT 1:1' : ''}</div>
                      <p class="small muted mt-1">${esc(pkg.summary)}</p>
                      <ul class="feature-list">
                        ${pkg.perks.map(function (perk) { return '<li><span class="check">&#10003;</span><span>' + esc(perk) + '</span></li>'; }).join('')}
                      </ul>
                      <div class="pkg-footer">
                        <div class="flex-row" style="gap:6px;">
                          <button type="button" class="btn ${pkg.recommended ? 'btn-primary' : 'btn-navy'} btn-sm" style="flex:1;" data-add-to-cart="${esc(pkg.id)}">
                            ${cartItem ? '&#10003; Giỏ (' + cartItem.qty + ')' : '+ Thêm giỏ'}
                          </button>
                          <button type="button" class="btn btn-outline btn-sm" data-select-package="${esc(pkg.id)}">Đặt lịch</button>
                          <button type="button" class="btn btn-outline btn-sm" data-buy-now="${esc(pkg.id)}">Mua ngay</button>
                        </div>
                        <label class="check-box mt-1" style="padding:8px 10px;">
                          <input type="checkbox" data-toggle-compare="${esc(pkg.id)}" ${isCompared ? 'checked' : ''} />
                          <span class="xs"><strong>${isCompared ? 'Đã chọn so sánh' : 'Thêm vào so sánh'}</strong> (tối đa 3 gói)</span>
                        </label>
                      </div>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `}

          <!-- Sticky Compare Tray -->
          <div class="compare-tray" aria-live="polite">
            <div>
              <strong>So sánh gói (${comparePkgs.length}/3):</strong>
              <span class="small" style="color:#dbe4f3;margin-left:6px;">
                ${comparePkgs.length ? comparePkgs.map(function (p) { return esc(p.name); }).join(' • ') : 'Tick chọn 2–3 gói ở trên để đối chiếu trực tiếp'}
              </span>
            </div>
            <div class="flex-row">
              <button type="button" class="btn btn-primary btn-sm" id="btn-open-compare" ${comparePkgs.length < 2 ? 'disabled' : ''}>So sánh chi tiết (${comparePkgs.length})</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-clear-compare" style="border-color:#93c5fd;">Xóa chọn</button>
            </div>
          </div>

          <!-- Full Matrix Overview Table -->
          <div class="mt-3">
            <h2>Bảng giá tổng hợp theo thời hạn (1 / 3 / 6 / 12 / 24 tháng)</h2>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nhóm dịch vụ</th>
                    <th>1 tháng</th>
                    <th>3 tháng</th>
                    <th>6 tháng</th>
                    <th>12 tháng</th>
                    <th>24 tháng</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Gym</strong></td>
                    <td>1.100.000đ</td>
                    <td>2.420.000đ</td>
                    <td>3.300.000đ</td>
                    <td>5.445.000đ</td>
                    <td>9.790.000đ</td>
                  </tr>
                  <tr>
                    <td><strong>Yoga</strong></td>
                    <td>1.100.000đ</td>
                    <td>2.420.000đ</td>
                    <td>4.345.000đ</td>
                    <td>7.150.000đ</td>
                    <td>12.100.000đ</td>
                  </tr>
                  <tr style="background:#fff3eb;">
                    <td><strong>Gym + Yoga</strong></td>
                    <td>1.500.000đ</td>
                    <td>3.620.000đ</td>
                    <td>5.390.000đ</td>
                    <td><strong>7.590.000đ</strong> <span class="badge badge-recommended">Khuyên dùng</span></td>
                    <td>12.980.000đ</td>
                  </tr>
                  <tr>
                    <td><strong>Gói Trải Nghiệm</strong></td>
                    <td colspan="5"><strong>299.000đ / tháng</strong> — Kèm 2 buổi PT 1:1 &amp; đo InBody 770 miễn phí (dành cho khách hàng mới)</td>
                  </tr>
                  <tr>
                    <td><strong>PT 1:1 Kèm Riêng</strong></td>
                    <td colspan="5">Buổi lẻ: <strong>500.000đ</strong> • Gói 10 buổi: <strong>4.500.000đ</strong> (450k/buổi) • Gói 20 buổi: <strong>8.400.000đ</strong> (420k/buổi) • Gói 36 buổi: <strong>14.040.000đ</strong> (390k/buổi)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     3. LỊCH TRỐNG & BOOKING FORM 4 BƯỚC (#dat-lich)
     ======================================================================== */
  function renderBooking() {
    const state = global.PFStore.getState();
    const sched = global.PFStore.getSchedule();
    const draft = state.bookingDraft;

    if (!ui.selectedDayIso) {
      const openDay = sched.days.find(function (d) { return !d.isClosed; }) || sched.days[0];
      ui.selectedDayIso = openDay.dateIso;
    }

    const selectedDay = sched.days.find(function (d) { return d.dateIso === ui.selectedDayIso; }) || sched.days[0];
    const selectedPkg = global.PFData.getPackageById(draft.packageId || state.selectedPackageId) || global.PFData.getPackageById('gym-yoga-12');
    const selectedSlotInfo = draft.slotId ? global.PFStore.getSlotAvailability(draft.slotId) : null;

    const services = ['Tất cả', 'Gym', 'Yoga', 'PT 1:1', 'Tư vấn / InBody'];
    const filteredSlots = sched.slots.filter(function (s) {
      const matchDay = ui.scheduleView === 'week' ? true : s.dateIso === selectedDay.dateIso;
      const matchSvc = ui.filterService === 'Tất cả' || s.service === ui.filterService;
      const matchTr = ui.filterTrainer === 'Tất cả' || s.trainerId === ui.filterTrainer;
      return matchDay && matchSvc && matchTr;
    });

    const confirmedBk = ui.lastBookingConfirmedId
      ? state.bookings.find(function (b) { return b.id === ui.lastBookingConfirmedId; })
      : null;

    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Lịch trống &amp; Đặt lịch 4 bước</span>
            <h1>${draft.reschedulingBookingId ? 'Đổi lịch tập cho mã ' + esc(draft.reschedulingBookingId) : 'Đặt lịch tập Gym, Yoga, PT 1:1 &amp; Đo InBody'}</h1>
            <p class="muted">Mở cửa <strong>6:30 – 22:00 (Thứ 2 – Thứ 7, nghỉ Chủ nhật)</strong> • Giữ chỗ tự động <strong>10 phút</strong> có đếm ngược • Miễn phí đổi/hủy trước giờ tập tối thiểu <strong>${global.PFData.CANCELLATION_POLICY_HOURS} giờ</strong>.</p>
          </div>

          ${confirmedBk && confirmedBk.status === 'CONFIRMED' ? `
            <div class="callout callout--green mb-2" role="status">
              <span class="callout__icon" aria-hidden="true">&#10003;</span>
              <div style="flex:1;">
                <strong>Đặt lịch thành công! Mã lịch: ${esc(confirmedBk.id)}</strong>
                <div class="small mt-1">${esc(confirmedBk.title)} • ${esc(confirmedBk.dayLabel)} ${esc(confirmedBk.shortDate)} (${esc(confirmedBk.timeRange)}) • ${esc(confirmedBk.room)}</div>
                <div class="small">Đã lên lịch nhắc trước <strong>24 giờ</strong> và <strong>2 giờ</strong> qua: <strong>${esc(confirmedBk.reminderChannels.join(', '))}</strong>.</div>
                <div class="flex-row mt-2">
                  <a class="btn btn-navy btn-sm" target="_blank" rel="noopener noreferrer" href="${esc(global.PFCalendar.buildGoogleCalendarUrl(confirmedBk))}">+ Thêm vào Google Calendar</a>
                  <button type="button" class="btn btn-outline btn-sm" data-download-ics="${esc(confirmedBk.id)}">Tải file .ics (nhắc 24h &amp; 2h)</button>
                  <a class="btn btn-ghost btn-sm" href="#tai-khoan">Quản lý trong Tài khoản</a>
                </div>
              </div>
            </div>
          ` : ''}

          <!-- 4-Step Stepper -->
          <ol class="stepper" style="list-style:none;padding:0;" aria-label="Tiến trình đặt lịch 4 bước">
            ${[
              { n: 1, label: '1. Chọn dịch vụ' },
              { n: 2, label: '2. Chọn giờ & HLV' },
              { n: 3, label: '3. Thông tin khách' },
              { n: 4, label: '4. Xác nhận & Thanh toán' }
            ].map(function (st) {
              const cls = draft.step === st.n ? 'is-active' : (draft.step > st.n ? 'is-done' : '');
              return '<li class="step-item ' + cls + '" data-goto-booking-step="' + st.n + '" style="cursor:pointer;"><span class="step-num">' + (draft.step > st.n ? '&#10003;' : st.n) + '</span><span>' + st.label + '</span></li>';
            }).join('')}
          </ol>

          <!-- STEP 1: Service & Package Selection -->
          ${draft.step === 1 ? `
            <div class="card">
              <h2>Bước 1: Chọn dịch vụ và gói đi kèm</h2>
              <p class="small muted">Chọn loại buổi tập bạn muốn đặt lịch. Bạn có thể đặt buổi tập kèm mua gói hoặc đặt lịch Tư vấn &amp; đo InBody miễn phí.</p>

              <div class="grid grid-4 mb-2">
                ${['Gym', 'Yoga', 'PT 1:1', 'Tư vấn / InBody'].map(function (svc) {
                  const active = draft.service === svc;
                  return `
                    <button type="button" class="card text-left ${active ? 'card--highlight' : ''}" style="cursor:pointer;text-align:left;" data-pick-booking-service="${esc(svc)}">
                      <span class="badge ${active ? 'badge-recommended' : 'badge-navy'} mb-1">${active ? 'Đang chọn' : 'Dịch vụ'}</span>
                      <h3>${esc(svc)}</h3>
                      <p class="xs muted mb-0">
                        ${svc === 'Gym' ? 'Khu máy & tạ tự do, HLV trực sàn' : svc === 'Yoga' ? 'Lớp nhóm 10–12 học viên, có danh sách chờ' : svc === 'PT 1:1' ? 'Huấn luyện kèm riêng 60 phút theo mục tiêu' : 'Đo InBody 770 & tư vấn lộ trình miễn phí'}
                      </p>
                    </button>
                  `;
                }).join('')}
              </div>

              ${draft.service !== 'Tư vấn / InBody' ? `
                <div class="form-group">
                  <label class="form-label" for="booking-pkg-select">Gói dịch vụ sẽ thanh toán (có thể đổi ở bước Thanh toán)</label>
                  <select id="booking-pkg-select" class="form-control">
                    ${global.PFData.PACKAGES.map(function (p) {
                      return '<option value="' + esc(p.id) + '" ' + (p.id === selectedPkg.id ? 'selected' : '') + '>' +
                        esc(p.name) + ' — ' + vnd(p.price) + (p.recommended ? ' ★ Khuyên dùng' : '') + '</option>';
                    }).join('')}
                  </select>
                </div>
              ` : `
                <div class="callout callout--green">
                  <span class="callout__icon">&#10003;</span>
                  <div class="small"><strong>Buổi Tư vấn &amp; Đo InBody 770 hoàn toàn miễn phí</strong> — không cần thanh toán trực tuyến.</div>
                </div>
              `}

              <div class="flex-between mt-2">
                <a class="btn btn-outline" href="#goi-tap">&larr; So sánh bảng giá</a>
                <button type="button" class="btn btn-primary" data-booking-next="2">Tiếp tục: Chọn khung giờ &amp; HLV &rarr;</button>
              </div>
            </div>
          ` : ''}

          <!-- STEP 2: Schedule (Day/Week, Filters, Slot Hold 10 min, Waitlist) -->
          ${draft.step === 2 ? `
            <div class="card">
              <div class="flex-between mb-2">
                <div>
                  <h2 class="mb-0">Bước 2: Chọn khung giờ &amp; Huấn luyện viên</h2>
                  <p class="small muted mb-0">Trạng thái phân biệt bằng cả chữ, biểu tượng và màu sắc.</p>
                </div>
                <div class="pill-group" role="group" aria-label="Chế độ xem lịch">
                  <button type="button" class="pill-btn ${ui.scheduleView === 'day' ? 'is-active' : ''}" data-sched-view="day">Xem theo ngày</button>
                  <button type="button" class="pill-btn ${ui.scheduleView === 'week' ? 'is-active' : ''}" data-sched-view="week">Xem cả tuần</button>
                </div>
              </div>

              <!-- Status Legend -->
              <div class="flex-row mb-2" style="gap:10px;">
                <span class="badge badge-available">&#9679; Còn chỗ</span>
                <span class="badge badge-low">&#9650; Sắp đầy</span>
                <span class="badge badge-full">&#10005; Hết chỗ (Có danh sách chờ)</span>
                <span class="xs muted">• Giờ mở cửa: 6:30–22:00 (Off Chủ nhật)</span>
              </div>

              <!-- Service & Trainer Filters -->
              <div class="grid grid-2 mb-2" style="gap:12px;">
                <div>
                  <label class="form-label small" for="sched-filter-service">Lọc theo dịch vụ</label>
                  <select id="sched-filter-service" class="form-control">
                    ${services.map(function (s) {
                      return '<option value="' + esc(s) + '" ' + (ui.filterService === s ? 'selected' : '') + '>' + esc(s) + '</option>';
                    }).join('')}
                  </select>
                </div>
                <div>
                  <label class="form-label small" for="sched-filter-trainer">Lọc theo Huấn luyện viên</label>
                  <select id="sched-filter-trainer" class="form-control">
                    <option value="Tất cả">Tất cả Huấn luyện viên</option>
                    ${global.PFData.TRAINERS.map(function (t) {
                      return '<option value="' + esc(t.id) + '" ' + (ui.filterTrainer === t.id ? 'selected' : '') + '>' + esc(t.name) + ' (' + esc(t.role) + ')</option>';
                    }).join('')}
                  </select>
                </div>
              </div>

              <!-- Day Selector Tabs (for Day View) -->
              ${ui.scheduleView === 'day' ? `
                <div class="day-tabs" role="tablist" aria-label="Chọn ngày trong tuần">
                  ${sched.days.map(function (d) {
                    const active = d.dateIso === selectedDay.dateIso;
                    return `
                      <button type="button" role="tab" aria-selected="${active ? 'true' : 'false'}"
                        class="day-tab ${active ? 'is-active' : ''} ${d.isClosed ? 'is-closed' : ''}"
                        data-pick-day="${esc(d.dateIso)}">
                        <div class="small"><strong>${esc(d.dayLabel)}</strong></div>
                        <div class="xs">${esc(d.shortDate)} ${d.isClosed ? '(Nghỉ)' : ''}</div>
                      </button>
                    `;
                  }).join('')}
                </div>
              ` : ''}

              <!-- Closed Sunday Notice -->
              ${ui.scheduleView === 'day' && selectedDay.isClosed ? `
                <div class="callout callout--navy">
                  <span class="callout__icon">&#128197;</span>
                  <div>
                    <strong>Chủ nhật (${esc(selectedDay.shortDate)}): PFitness nghỉ định kỳ.</strong>
                    <div class="small">Trung tâm mở cửa từ 6:30 – 22:00 các ngày Thứ 2 – Thứ 7. Vui lòng chọn một ngày khác ở thanh trên.</div>
                  </div>
                </div>
              ` : `
                <div class="grid grid-2">
                  ${filteredSlots.map(function (slot) {
                    const info = global.PFStore.getSlotAvailability(slot.id);
                    const tr = global.PFData.getTrainerById(slot.trainerId);
                    const isSelected = draft.slotId === slot.id;
                    const cardCls = isSelected
                      ? 'slot-card slot-card--selected'
                      : (info.status === 'FULL' ? 'slot-card slot-card--full' : (info.status === 'LOW' ? 'slot-card slot-card--low' : 'slot-card'));

                    return `
                      <article class="${cardCls}">
                        <div class="flex-between">
                          <div>
                            <span class="badge badge-navy">${esc(slot.service)}</span>
                            <strong style="margin-left:6px;">${esc(slot.timeRange)}</strong>
                            ${ui.scheduleView === 'week' ? '<span class="xs muted" style="margin-left:6px;">' + esc(slot.dayLabel) + ' ' + esc(slot.shortDate) + '</span>' : ''}
                          </div>
                          ${statusBadgeHtml(info.status, info.statusText, info.remaining, slot.capacity)}
                        </div>
                        <div>
                          <div style="font-weight:700;">${esc(slot.title)}</div>
                          <div class="xs muted">HLV: <strong>${esc(tr ? tr.name : '')}</strong> • ${esc(slot.room)}</div>
                        </div>
                        <div class="flex-between">
                          ${info.isHeldByMe ? '<span class="xs" style="color:var(--green-dark);font-weight:700;">&#9201; Bạn đang giữ chỗ khung giờ này</span>' : '<span class="xs muted">Đổi/hủy miễn phí trước 4 giờ</span>'}
                          ${info.status === 'FULL' && !info.isHeldByMe
                            ? '<button type="button" class="btn btn-outline btn-sm" data-open-waitlist="' + esc(slot.id) + '">Vào danh sách chờ</button>'
                            : '<button type="button" class="btn ' + (isSelected ? 'btn-navy' : 'btn-primary') + ' btn-sm" data-hold-slot="' + esc(slot.id) + '">' + (isSelected ? '&#10003; Đang giữ chỗ' : 'Chọn &amp; Giữ chỗ 10 phút') + '</button>'
                          }
                        </div>
                      </article>
                    `;
                  }).join('')}
                </div>
                ${filteredSlots.length === 0 ? '<p class="muted text-center mt-2">Không có khung giờ phù hợp bộ lọc. Hãy chọn "Tất cả" để xem thêm lớp.</p>' : ''}
              `}

              <div class="flex-between mt-3">
                <button type="button" class="btn btn-outline" data-booking-prev="1">&larr; Quay lại Bước 1</button>
                <button type="button" class="btn btn-primary" data-booking-next="3" ${!draft.slotId ? 'disabled' : ''}>
                  Tiếp tục: Nhập thông tin khách &rarr;
                </button>
              </div>
            </div>
          ` : ''}

          <!-- STEP 3: Customer Form with Per-Field Validation & Reminder Preferences -->
          ${draft.step === 3 ? `
            <form id="booking-step3-form" class="card" novalidate>
              <h2>Bước 3: Thông tin khách hàng &amp; Cài đặt nhắc lịch</h2>
              ${selectedSlotInfo ? `
                <div class="callout callout--green">
                  <span class="callout__icon">&#128197;</span>
                  <div class="small">
                    <strong>Khung giờ đang giữ chỗ:</strong> ${esc(selectedSlotInfo.slot.title)} — <strong>${esc(selectedSlotInfo.slot.dayLabel)} ${esc(selectedSlotInfo.slot.shortDate)} (${esc(selectedSlotInfo.slot.timeRange)})</strong>
                  </div>
                </div>
              ` : ''}

              ${ui.bookingErrors.duplicate ? `
                <div class="callout callout--red" role="alert">
                  <span class="callout__icon">&#9888;</span>
                  <div class="small"><strong>Chống đặt trùng giờ:</strong> ${esc(ui.bookingErrors.duplicate)}</div>
                </div>
              ` : ''}

              <div class="grid grid-2" style="gap:14px;">
                <div class="form-group">
                  <label class="form-label" for="bk-name">Họ và tên <span class="req">*</span></label>
                  <input id="bk-name" class="form-control ${ui.bookingErrors.customerName ? 'is-invalid' : ''}" type="text" value="${esc(draft.customerName)}" required />
                  ${ui.bookingErrors.customerName ? '<div class="field-error">' + esc(ui.bookingErrors.customerName) + '</div>' : ''}
                </div>

                <div class="form-group">
                  <label class="form-label" for="bk-phone">Số điện thoại (Việt Nam) <span class="req">*</span></label>
                  <input id="bk-phone" class="form-control ${ui.bookingErrors.customerPhone ? 'is-invalid' : ''}" type="tel" value="${esc(draft.customerPhone)}" placeholder="09xxxxxxxx" required />
                  ${ui.bookingErrors.customerPhone ? '<div class="field-error">' + esc(ui.bookingErrors.customerPhone) + '</div>' : '<div class="field-hint">Dùng để chống đặt trùng lịch và gửi nhắc lịch SMS/Zalo.</div>'}
                </div>

                <div class="form-group">
                  <label class="form-label" for="bk-email">Email nhận xác nhận &amp; file .ics <span class="req">*</span></label>
                  <input id="bk-email" class="form-control ${ui.bookingErrors.customerEmail ? 'is-invalid' : ''}" type="email" value="${esc(draft.customerEmail)}" required />
                  ${ui.bookingErrors.customerEmail ? '<div class="field-error">' + esc(ui.bookingErrors.customerEmail) + '</div>' : ''}
                </div>

                <div class="form-group">
                  <label class="form-label" for="bk-goal">Mục tiêu tập luyện <span class="req">*</span></label>
                  <select id="bk-goal" class="form-control">
                    ${['Giảm mỡ toàn thân', 'Tăng cơ & Sức mạnh', 'Dẻo dai & Giảm đau vai gáy', 'Phục hồi vận động cơ bản', 'Giữ dáng & Tăng sức bền'].map(function (g) {
                      return '<option value="' + esc(g) + '" ' + (draft.goal === g ? 'selected' : '') + '>' + esc(g) + '</option>';
                    }).join('')}
                  </select>
                </div>
              </div>

              <!-- Reminder Channels -->
              <div class="form-group">
                <span class="form-label">Nhận nhắc lịch tự động trước 24 giờ và trước 2 giờ qua: <span class="req">*</span></span>
                <div class="flex-row" style="gap:10px;">
                  ${['Email', 'SMS', 'Zalo'].map(function (ch) {
                    const checked = (draft.reminderChannels || []).indexOf(ch) !== -1;
                    return '<label class="check-box" style="padding:8px 14px;"><input type="checkbox" name="bk-reminder" value="' + esc(ch) + '" ' + (checked ? 'checked' : '') + ' /><span>' + esc(ch) + '</span></label>';
                  }).join('')}
                </div>
                ${ui.bookingErrors.reminderChannels ? '<div class="field-error">' + esc(ui.bookingErrors.reminderChannels) + '</div>' : ''}
              </div>

              <!-- Optional Health Information with Dedicated Consent -->
              <div class="card card--soft mb-2">
                <h4 class="mb-1">Thông tin sức khỏe lưu ý cho HLV (Tùy chọn)</h4>
                <p class="xs muted mb-1">Không bắt buộc. Chỉ chia sẻ nếu bạn muốn HLV điều chỉnh bài tập an toàn (ví dụ: tiền sử đau gối/thắt lưng). <strong>Đây không phải tư vấn y khoa.</strong></p>
                <div class="form-group mb-1">
                  <label class="sr-only" for="bk-health">Ghi chú sức khỏe tùy chọn</label>
                  <textarea id="bk-health" class="form-control" rows="2" placeholder="Bỏ trống nếu không có lưu ý đặc biệt...">${esc(draft.healthNote || '')}</textarea>
                </div>
                <label class="check-box">
                  <input id="bk-health-consent" type="checkbox" ${draft.healthConsent ? 'checked' : ''} />
                  <span class="xs"><strong>Ô đồng ý riêng (Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15):</strong> Tôi tự nguyện đồng ý cho PFitness lưu trữ ghi chú sức khỏe (dữ liệu cá nhân nhạy cảm) nêu trên chỉ để HLV điều chỉnh bài tập. Tôi có thể yêu cầu xóa bất cứ lúc nào.</span>
                </label>
                ${ui.bookingErrors.healthConsent ? '<div class="field-error">' + esc(ui.bookingErrors.healthConsent) + '</div>' : ''}
              </div>

              <div class="flex-between">
                <button type="button" class="btn btn-outline" data-booking-prev="2">&larr; Quay lại chọn giờ</button>
                <button type="submit" class="btn btn-primary">Tiếp tục: Xác nhận thông tin &rarr;</button>
              </div>
            </form>
          ` : ''}

          <!-- STEP 4: Final Review & Confirm to Payment -->
          ${draft.step === 4 ? `
            <div class="card">
              <h2>Bước 4: Xác nhận lịch đặt &amp; Chuyển sang Thanh toán</h2>
              ${selectedSlotInfo ? (function () {
                const slot = selectedSlotInfo.slot;
                const tr = global.PFData.getTrainerById(slot.trainerId);
                const isFreeConsult = slot.service === 'Tư vấn / InBody';
                return `
                  <div class="grid grid-2 mb-2">
                    <div class="card card--soft">
                      <h4>Chi tiết buổi tập</h4>
                      <p class="small mb-1"><strong>Dịch vụ:</strong> ${esc(slot.service)} — ${esc(slot.title)}</p>
                      <p class="small mb-1"><strong>Thời gian:</strong> ${esc(slot.dayLabel)}, ${esc(slot.shortDate)} (${esc(slot.timeRange)})</p>
                      <p class="small mb-1"><strong>Huấn luyện viên:</strong> ${esc(tr ? tr.name : 'HLV trực sàn')}</p>
                      <p class="small mb-1"><strong>Phòng tập:</strong> ${esc(slot.room)}</p>
                      <p class="small mb-0"><strong>Chính sách đổi/hủy:</strong> Miễn phí trước giờ tập tối thiểu 4 giờ.</p>
                    </div>
                    <div class="card card--soft">
                      <h4>Thông tin hội viên &amp; Nhắc lịch</h4>
                      <p class="small mb-1"><strong>Họ tên:</strong> ${esc(draft.customerName)}</p>
                      <p class="small mb-1"><strong>SĐT:</strong> ${esc(draft.customerPhone)}</p>
                      <p class="small mb-1"><strong>Email:</strong> ${esc(draft.customerEmail)}</p>
                      <p class="small mb-1"><strong>Nhắc lịch 24h &amp; 2h qua:</strong> ${esc((draft.reminderChannels || []).join(', '))}</p>
                      ${!isFreeConsult && !draft.reschedulingBookingId ? '<p class="small mb-0"><strong>Gói đi kèm:</strong> ' + esc(selectedPkg.name) + ' (' + vnd(selectedPkg.price) + ')</p>' : '<p class="small mb-0"><strong>Chi phí buổi này:</strong> Miễn phí</p>'}
                    </div>
                  </div>
                  <div class="callout callout--navy">
                    <span class="callout__icon">&#128274;</span>
                    <div class="small">
                      <strong>An toàn thanh toán:</strong> Bước thanh toán tiếp theo sẽ chuyển hướng bạn sang Cổng thanh toán được cấp phép (hoặc VietQR / MoMo / Trả tại quầy). Website PFitness tuyệt đối không yêu cầu nhập số thẻ hay CVV.
                    </div>
                  </div>
                  <div class="flex-between mt-2">
                    <button type="button" class="btn btn-outline" data-booking-prev="3">&larr; Sửa thông tin</button>
                    <button type="button" class="btn btn-primary btn-lg" id="btn-confirm-booking">
                      ${draft.reschedulingBookingId ? 'Xác nhận đổi lịch ngay' : (isFreeConsult ? 'Xác nhận đặt lịch tư vấn miễn phí' : 'Xác nhận &amp; Chuyển sang Thanh toán (' + vnd(selectedPkg.price) + ')')}
                    </button>
                  </div>
                `;
              })() : `
                <p class="muted">Bạn chưa giữ chỗ khung giờ nào hoặc phiên giữ chỗ 10 phút đã hết hạn.</p>
                <button type="button" class="btn btn-primary" data-booking-prev="2">Quay lại chọn khung giờ</button>
              `}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderAuthGatePage(routeTitle, actionDesc) {
    return `
      <section class="section">
        <div class="container" style="max-width:680px;">
          <div class="card card--highlight text-center" style="padding:32px 24px;">
            <span class="badge badge-recommended mb-1">Dành cho hội viên PFitness</span>
            <h1>Đăng ký tài khoản để ${esc(actionDesc)}</h1>
            <p class="muted">
              Để đảm bảo an toàn lịch đặt, giữ chỗ 10 phút, xuất hóa đơn và bảo vệ thông tin thanh toán cho hội viên, chức năng <strong>${esc(routeTitle)}</strong> chỉ khả dụng sau khi bạn đăng ký tài khoản hoặc đăng nhập.
            </p>
            <div class="flex-row" style="justify-content:center;margin:20px 0 12px;">
              <button type="button" class="btn btn-primary btn-lg" data-open-auth="register">Đăng ký người mới (30 giây) &rarr;</button>
              <button type="button" class="btn btn-outline btn-lg" data-open-auth="login">Đăng nhập hội viên</button>
            </div>
            <p class="xs muted mb-0">
              Không yêu cầu thông tin thẻ ngân hàng khi đăng ký • Tuân thủ Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15.
            </p>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     4. THANH TOÁN & MÃ VIETQR THẬT + HỘI VIÊN ĐỊNH KỲ (#thanh-toan)
     STRICT PCI DSS: ZERO card number, expiry, CVV, or OTP inputs!
     ======================================================================== */
  function renderCheckout() {
    const state = global.PFStore.getState();
    const order = state.activeOrderId
      ? state.orders.find(function (o) { return o.orderId === state.activeOrderId; })
      : null;

    const hasPayableOrder = Boolean(
      order &&
      (order.status === 'PENDING' || order.status === 'FAILED' || order.status === 'CANCELLED') &&
      order.source !== 'COUNTER_CONFIRMED'
    );
    const showStatusCard = Boolean(
      order && (
        order.status === 'PROCESSING' ||
        order.status === 'FAILED' ||
        (order.status === 'PAID' && ui.lastGatewayMessage) ||
        (order.source === 'COUNTER_CONFIRMED' && ui.lastGatewayMessage)
      )
    );

    const cartSummary = global.PFStore.getCartSummary();
    const selectedPkg = global.PFData.getPackageById(state.selectedPackageId) || global.PFData.getPackageById('gym-yoga-12');
    const pkgForOrder = order ? (global.PFData.getPackageById(order.packageId) || selectedPkg) : selectedPkg;
    const supportsRecurring = ui.checkoutMethod === 'card-redirect' || ui.checkoutMethod === 'momo' || ui.checkoutMethod === 'member-card-token';
    const linkedTokens = Array.isArray(state.paymentTokens) ? state.paymentTokens : [];
    const activeToken = linkedTokens.find(function (t) { return t.id === ui.selectedTokenId; }) || linkedTokens[0] || null;

    const activeItems = (order && Array.isArray(order.items) && order.items.length)
      ? order.items
      : [{ packageId: pkgForOrder.id, name: pkgForOrder.name, durationLabel: pkgForOrder.durationLabel, unitPrice: pkgForOrder.price, qty: 1, subtotal: pkgForOrder.price }];
    const qrOrderId = order ? order.orderId : '';
    const qrAmount = order ? order.amount : 0;
    const merchant = global.PFVietQR.loadMerchantConfig();
    const bankInfo = global.PFVietQR.getBankByCode(merchant.bankCode);
    const qrImgUrl = hasPayableOrder ? global.PFVietQR.buildVietQrImageUrl({ orderId: qrOrderId, amount: qrAmount, merchant: merchant }) : '';
    const qrAddInfo = hasPayableOrder ? global.PFVietQR.sanitizeAddInfo(qrOrderId) : '';
    const qrEmvRaw = hasPayableOrder ? global.PFVietQR.buildEmvPayload({ orderId: qrOrderId, amount: qrAmount, merchant: merchant }) : '';

    // Order history list (hide empty abandoned drafts that were auto-replaced)
    const visibleOrderHistory = state.orders.filter(function (o) {
      return !(o.status === 'CANCELLED' && (o.source === 'CART_DRAFT' || o.source === 'QUICK_DRAFT') && !o.method);
    });

    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Thanh toán &amp; Hội viên định kỳ</span>
            <h1>Thanh Toán</h1>
          </div>

          <!-- Gateway Return / IPN Result Notice -->
          ${ui.lastGatewayMessage ? `
            <div class="callout ${ui.lastGatewayMessage.type === 'success' ? 'callout--green' : (ui.lastGatewayMessage.type === 'error' ? 'callout--red' : 'callout--amber')} mb-2" role="status">
              <span class="callout__icon">${ui.lastGatewayMessage.type === 'success' ? '&#10003;' : '&#9888;'}</span>
              <div style="flex:1;">
                <strong>${esc(ui.lastGatewayMessage.title)}</strong>
                <div class="small mt-1">${esc(ui.lastGatewayMessage.body)}</div>
              </div>
            </div>
          ` : ''}

          <!-- Order Status & Webhook Verification Panel (only shown for active PROCESSING/FAILED or right after payment) -->
          ${showStatusCard ? `
            <div class="card mb-2">
              <div class="flex-between mb-1">
                <h3 class="mb-0">Trạng thái đơn hàng ${esc(order.orderId)}</h3>
                ${orderStatusBadge(order.status)}
              </div>
              <p class="small mb-1">
                <strong>Gói:</strong> ${esc(order.packageName)} • <strong>Số tiền:</strong> ${vnd(order.amount)} •
                <strong>Mã GD cổng:</strong> <span class="mono">${esc(order.gatewayTxnId || 'Chưa có')}</span>
                ${order.cardLast4 ? ' • <strong>Thẻ:</strong> ' + esc(order.cardBrand) + ' **** ' + esc(order.cardLast4) : ''}
                ${order.tokenEncrypted ? ' • <strong>Token mã hóa:</strong> <span class="mono">' + esc(order.tokenEncrypted) + '</span>' : ''}
              </p>
              ${order.failReason ? '<p class="small" style="color:var(--red);"><strong>Lý do từ cổng thanh toán:</strong> ' + esc(order.failReason) + '</p>' : ''}
              <div class="xs muted mb-2">
                Số lần xử lý IPN/Webhook hợp lệ cho đơn này: <strong>${order.webhookCount || 0}</strong> •
                Chỉ kích hoạt gói khi nhận IPN chữ ký số HMAC-SHA256 hợp lệ từ máy chủ cổng thanh toán.
              </div>
              <div class="flex-row">
                ${order.status === 'PROCESSING' ? '<button type="button" class="btn btn-green btn-sm" data-sim-delayed-ipn="' + esc(order.orderId) + '">Xác nhận IPN Thành công trễ (chữ ký hợp lệ)</button>' : ''}
                ${order.lastEventId ? '<button type="button" class="btn btn-outline btn-sm" data-sim-dup-webhook="' + esc(order.orderId) + '">Kiểm thử: Gửi lặp Webhook (Idempotency)</button>' : ''}
                <button type="button" class="btn btn-outline btn-sm" data-sim-spoof-webhook="' + esc(order.orderId) + '">Kiểm thử: Giả mạo Webhook sai chữ ký</button>
                ${order.status === 'PAID' ? '<a class="btn btn-primary btn-sm" href="#tai-khoan">Xem gói &amp; Hóa đơn trong Tài khoản</a>' : ''}
              </div>
            </div>
          ` : ''}

          <!-- EMPTY STATE: No new order to pay yet -->
          ${!hasPayableOrder ? `
            <div class="card card--soft text-center mb-3" style="padding:30px 22px;" id="checkout-empty-state">
              <div style="font-size:2.2rem;line-height:1;margin-bottom:10px;" aria-hidden="true">&#128722;</div>
              <h2>Hiện chưa có đơn hàng mới nào cần thanh toán</h2>
              <p class="muted small" style="max-width:560px;margin:0 auto 18px;">
                ${order && order.status === 'PROCESSING'
                  ? 'Đơn ' + esc(order.orderId) + ' đang chờ ngân hàng xác nhận IPN (xem khung trạng thái phía trên).'
                  : 'Vui lòng chọn gói tập tại mục <strong>Gói tập</strong>, thêm vào <strong>Giỏ hàng</strong> hoặc hoàn tất bước <strong>Đặt lịch tập</strong> để tạo đơn hàng trước khi thanh toán.'}
              </p>

              ${cartSummary.items.length > 0 ? `
                <div class="card mb-2" style="max-width:540px;margin:0 auto 16px;text-align:left;padding:14px;">
                  <div class="flex-between mb-1">
                    <strong class="small">Bạn đang có ${cartSummary.totalItems} gói trong Giỏ hàng:</strong>
                    <button type="button" class="copy-mini-btn" id="btn-open-cart-from-checkout">Chỉnh sửa giỏ</button>
                  </div>
                  ${cartSummary.items.map(function (c) {
                    return '<label class="flex-between xs" style="padding:5px 0;border-bottom:1px dashed var(--border);cursor:pointer;">' +
                      '<span><input type="checkbox" data-co-cart-toggle="' + esc(c.packageId) + '" ' + (c.selected ? 'checked' : '') + ' style="accent-color:var(--ink);margin-right:6px;" />' +
                      esc(c.name) + ' ×' + c.qty + '</span><strong>' + vnd(c.unitPrice * c.qty) + '</strong></label>';
                  }).join('')}
                  <div class="flex-between mt-2">
                    <span class="small"><strong>Tổng đã chọn:</strong> ${vnd(cartSummary.selectedAmount)}</span>
                    <button type="button" class="btn btn-primary btn-sm" id="btn-sync-cart-order" ${cartSummary.selectedItems === 0 ? 'disabled' : ''}>
                      Tạo đơn &amp; Thanh toán ngay &rarr;
                    </button>
                  </div>
                </div>
              ` : ''}

              <div class="flex-row" style="justify-content:center;">
                <a class="btn btn-primary" href="#goi-tap">Chọn Gói tập &amp; Thêm vào giỏ &rarr;</a>
                <a class="btn btn-outline" href="#dat-lich">Đặt lịch tập luyện</a>
              </div>
            </div>
          ` : `
          <div class="grid grid-2" style="align-items:start;">
            <!-- Left: Payment Methods + Real VietQR -->
            <div class="card">
              <div class="flex-between mb-2">
                <h2 class="mb-0">Chọn phương thức thanh toán</h2>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-draft-order" style="color:var(--red);">Hủy đơn này</button>
              </div>

              <div role="radiogroup" aria-label="Phương thức thanh toán">
                <label class="pay-option ${ui.checkoutMethod === 'vietqr' ? 'is-selected' : ''}">
                  <input type="radio" name="pay-method" value="vietqr" ${ui.checkoutMethod === 'vietqr' ? 'checked' : ''} />
                  <div>
                    <strong>Chuyển khoản nhanh VietQR 24/7</strong>
                    <div class="xs muted mt-1">Quét mã VietQR bằng ứng dụng ngân hàng.</div>
                  </div>
                </label>

                <label class="pay-option ${ui.checkoutMethod === 'member-card-token' ? 'is-selected' : ''}">
                  <input type="radio" name="pay-method" value="member-card-token" ${ui.checkoutMethod === 'member-card-token' ? 'checked' : ''} />
                  <div>
                    <strong>Thanh toán bằng Thẻ hội viên PFitness <span class="badge badge-recommended" style="margin-left:4px;">CHỈ ĐƯỢC KHI ĐÃ ĐĂNG KÍ THẺ</span></strong>
                    <div class="xs muted mt-1">Dành cho khách hàng thân thiết đã liên kết thẻ hội viên tại cổng thanh toán.</div>
                  </div>
                </label>

                <label class="pay-option ${ui.checkoutMethod === 'card-redirect' ? 'is-selected' : ''}">
                  <input type="radio" name="pay-method" value="card-redirect" ${ui.checkoutMethod === 'card-redirect' ? 'checked' : ''} />
                  <div>
                    <strong>Thẻ nội địa (NAPAS) / Quốc tế (Visa, Mastercard, JCB)</strong>
                  </div>
                </label>

                <label class="pay-option ${ui.checkoutMethod === 'momo' ? 'is-selected' : ''}">
                  <input type="radio" name="pay-method" value="momo" ${ui.checkoutMethod === 'momo' ? 'checked' : ''} />
                  <div>
                    <strong>Ví điện tử MoMo</strong>
                    <div class="xs muted mt-1">Chuyển hướng sang cổng MoMo xác thực trực tiếp trên ứng dụng.</div>
                  </div>
                </label>

                <label class="pay-option ${ui.checkoutMethod === 'counter' ? 'is-selected' : ''}">
                  <input type="radio" name="pay-method" value="counter" ${ui.checkoutMethod === 'counter' ? 'checked' : ''} />
                  <div>
                    <strong>Thanh toán tại quầy lễ tân PFitness</strong>
                    <div class="xs muted mt-1">Giữ đơn trong 24 giờ, thanh toán tiền mặt hoặc quẹt máy POS tại quầy (6:30–22:00, T2–T7).</div>
                  </div>
                </label>
              </div>

              <!-- Member Card Tokenized Payment Panel (ZERO card/CVV/OTP inputs!) -->
              ${ui.checkoutMethod === 'member-card-token' ? `
                <div class="card card--soft mt-2 mb-2" id="member-card-pay-box">
                  <div class="member-pay-card">
                    <div class="member-pay-card__top">
                      <div>
                        <span class="badge badge-recommended">THẺ HỘI VIÊN PFITNESS</span>
                        <div class="xs" style="color:#dbe4f3;margin-top:4px;">Mã hội viên: <strong class="mono">${esc(state.member.id)}</strong></div>
                      </div>
                      <div class="text-right">
                        <strong style="font-family:var(--font-display);font-size:1.35rem;letter-spacing:0.04em;">PFITNESS VIP</strong>
                        <div class="xs" style="color:#6ee7b7;">Hạn thẻ đến ngày 1/1/2030</div>
                      </div>
                    </div>
                    <div class="member-pay-card__num">
                      ${activeToken ? esc(activeToken.brand.toUpperCase()) + ' •••• •••• •••• ' + esc(activeToken.last4) : 'CHƯA LIÊN KẾT THẺ'}
                    </div>
                    <div class="flex-between xs" style="color:#dbe4f3;margin-top:10px;">
                      <span>CHỦ THẺ: <strong style="color:#fff;">${esc(state.member.name.toUpperCase())}</strong></span>
                      <span class="mono">${activeToken ? esc(activeToken.tokenEncrypted) : '—'}</span>
                    </div>
                  </div>

                  ${linkedTokens.length > 0 ? `
                    <div class="mt-2">
                      <strong class="xs">Chọn thẻ liên kết trên Thẻ hội viên:</strong>
                      ${linkedTokens.map(function (tok) {
                        const isSel = activeToken && tok.id === activeToken.id;
                        return '<label class="token-pick-row ' + (isSel ? 'is-selected' : '') + '">' +
                          '<span style="display:flex;align-items:center;gap:8px;">' +
                            '<input type="radio" name="member-token-pick" value="' + esc(tok.id) + '" ' + (isSel ? 'checked' : '') + ' style="accent-color:var(--ink);" />' +
                            '<span class="small"><strong>' + esc(tok.brand) + ' •••• ' + esc(tok.last4) + '</strong> <span class="xs mono muted">(' + esc(tok.tokenEncrypted) + ')</span></span>' +
                          '</span>' +
                          '<span class="badge badge-available">Đang liên kết</span>' +
                        '</label>';
                      }).join('')}
                    </div>
                  ` : `
                    <div class="callout callout--amber mt-2 mb-0">
                      <span class="callout__icon">&#9888;</span>
                      <div class="xs">
                        <strong>Thẻ hội viên chưa có phương thức thanh toán liên kết.</strong> Vui lòng chọn mục <strong>Thẻ nội địa/quốc tế (Redirect)</strong> và tích đồng ý cấp Token để liên kết thẻ mới an toàn tại cổng thanh toán.
                      </div>
                    </div>
                  `}
                </div>
              ` : ''}

              <!-- Real Scannable VietQR Box -->
              ${ui.checkoutMethod === 'vietqr' ? `
                <div class="vietqr-box mt-2 mb-2">
                  <div class="flex-between mb-1">
                    <span class="badge badge-available">&#10003; Mã VietQR — Quét bằng App Ngân Hàng</span>
                    <button type="button" class="copy-mini-btn" id="btn-toggle-qr-config">&#9881; Đổi STK nhận QR</button>
                  </div>

                  <div class="vietqr-img-wrap">
                    <img
                      class="vietqr-img"
                      src="${esc(qrImgUrl)}"
                      alt="Mã VietQR thanh toán thật cho đơn ${esc(qrOrderId)} số tiền ${vnd(qrAmount)}"
                      onerror="this.style.display='none';this.nextElementSibling.hidden=false;"
                    />
                    <div hidden class="xs muted" style="padding:12px;">
                      Không tải được ảnh từ <code>img.vietqr.io</code> (kiểm tra kết nối mạng). Bạn vẫn có thể dùng thông tin chuyển khoản chính xác hoặc chuỗi chuẩn EMVCo VietQR bên dưới.
                    </div>
                  </div>

                  <div class="vietqr-details">
                    <div class="vietqr-row">
                      <span class="muted">Ngân hàng thụ hưởng:</span>
                      <strong>${esc(bankInfo.name)} (${esc(bankInfo.code)})</strong>
                    </div>
                    <div class="vietqr-row">
                      <span class="muted">Số tài khoản:</span>
                      <span>
                        <strong class="mono">${esc(merchant.accountNo)}</strong>
                        <button type="button" class="copy-mini-btn" data-copy-text="${esc(merchant.accountNo)}">Sao chép</button>
                      </span>
                    </div>
                    <div class="vietqr-row">
                      <span class="muted">Chủ tài khoản:</span>
                      <strong>${esc(merchant.accountName)}</strong>
                    </div>
                    <div class="vietqr-row">
                      <span class="muted">Số tiền chính xác:</span>
                      <span>
                        <strong style="color:var(--red);">${vnd(qrAmount)}</strong>
                        <button type="button" class="copy-mini-btn" data-copy-text="${esc(String(qrAmount))}">Sao chép</button>
                      </span>
                    </div>
                    <div class="vietqr-row">
                      <span class="muted">Nội dung chuyển khoản:</span>
                      <span>
                        <strong class="mono">${esc(qrAddInfo)}</strong>
                        <button type="button" class="copy-mini-btn" data-copy-text="${esc(qrAddInfo)}">Sao chép</button>
                      </span>
                    </div>
                  </div>

                  <details class="mt-1 text-left">
                    <summary class="xs muted" style="cursor:pointer;text-align:left;">Xem chuỗi dữ liệu chuẩn EMVCo VietQR (CRC-16 hợp lệ)</summary>
                    <div class="xs mono mt-1" style="word-break:break-all;background:#fff;padding:8px;border-radius:6px;border:1px solid var(--border);text-align:left;">${esc(qrEmvRaw)}</div>
                  </details>

                  ${ui.showQrBankConfig ? `
                    <div class="card card--soft mt-2" style="text-align:left;">
                      <h4 class="mb-1">Cấu hình Tài khoản nhận VietQR (Quét thử bằng App Ngân hàng)</h4>
                      <p class="xs muted mb-1">Nhập ngân hàng và số tài khoản của bạn để tạo mã QR thật tự điền đúng số tiền &amp; mã đơn khi quét thử trên điện thoại.</p>
                      <div class="grid grid-2" style="gap:8px;">
                        <div>
                          <label class="xs" for="qr-cfg-bank"><strong>Ngân hàng</strong></label>
                          <select id="qr-cfg-bank" class="form-control xs" style="padding:7px 9px;">
                            ${global.PFVietQR.BANKS.map(function (b) {
                              return '<option value="' + esc(b.code) + '" ' + (b.code === merchant.bankCode ? 'selected' : '') + '>' + esc(b.name) + ' (' + esc(b.code) + ')</option>';
                            }).join('')}
                          </select>
                        </div>
                        <div>
                          <label class="xs" for="qr-cfg-acc"><strong>Số tài khoản nhận</strong></label>
                          <input id="qr-cfg-acc" type="text" class="form-control xs mono" style="padding:7px 9px;" value="${esc(merchant.accountNo)}" />
                        </div>
                      </div>
                      <div class="mt-1">
                        <label class="xs" for="qr-cfg-name"><strong>Tên chủ tài khoản (không dấu)</strong></label>
                        <input id="qr-cfg-name" type="text" class="form-control xs" style="padding:7px 9px;" value="${esc(merchant.accountName)}" />
                      </div>
                      <div class="flex-row mt-1">
                        <button type="button" class="btn btn-primary btn-sm" id="btn-save-qr-config">Cập nhật mã QR thật</button>
                      </div>
                    </div>
                  ` : ''}
                </div>
              ` : ''}

              <!-- Recurring Membership Consent (NEVER PRE-CHECKED!) -->
              ${supportsRecurring && !pkgForOrder.isTrial ? `
                <div class="card card--soft mt-2 mb-2" style="border-color:var(--ink);">
                  <h4 class="mb-1">Tùy chọn Hội viên định kỳ (Tokenization)</h4>
                  <label class="check-box" style="background:#fff;">
                    <input id="chk-auto-renew" type="checkbox" ${ui.checkoutAutoRenew ? 'checked' : ''} />
                    <span class="small">
                      <strong>Tôi đồng ý đăng ký tự động gia hạn gói ${esc(pkgForOrder.name)}</strong> (Ô này không tích sẵn).
                      <span class="xs muted" style="display:block;margin-top:4px;">
                        • <strong>Số tiền định kỳ:</strong> ${vnd(pkgForOrder.price)} / chu kỳ ${esc(pkgForOrder.durationLabel)}.<br/>
                        • <strong>Nhắc trước 3 ngày:</strong> PFitness gửi Email/SMS/Zalo thông báo trước khi trừ tiền 3 ngày.<br/>
                        • <strong>Lưu trữ an toàn:</strong> Cổng thanh toán giữ thẻ và cấp token; PFitness chỉ lưu <em>token mã hóa, loại thẻ, 4 số cuối, mã giao dịch</em>.<br/>
                        • <strong>Cách hủy:</strong> Hủy bất cứ lúc nào ngay trong <em>Tài khoản hội viên</em>, không mất phí hủy. Nếu trừ tiền thất bại sẽ có 7 ngày ân hạn &amp; thử lại vào D+1, D+3, D+5.
                      </span>
                    </span>
                  </label>
                </div>
              ` : ''}

              <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-proceed-payment" ${ui.checkoutMethod === 'member-card-token' && !activeToken ? 'disabled' : ''}>
                ${ui.checkoutMethod === 'counter'
                  ? 'Xác nhận giữ đơn &amp; Trả tại quầy PFitness'
                  : (ui.checkoutMethod === 'vietqr'
                    ? 'Mở cổng thanh toán VietQR &amp; Xác nhận giao dịch &rarr;'
                    : (ui.checkoutMethod === 'member-card-token'
                      ? 'Thanh toán bằng Thẻ hội viên (' + (activeToken ? esc(activeToken.brand) + ' **** ' + esc(activeToken.last4) : 'Chưa liên kết') + ') &rarr;'
                      : 'Chuyển hướng sang Cổng thanh toán được cấp phép &rarr;'))}
              </button>
            </div>

            <!-- Right: Cart Selector + Order Summary -->
            <div class="card card--soft">
              <div class="flex-between mb-1">
                <h3 class="mb-0">Tóm tắt đơn hàng</h3>
                <button type="button" class="btn btn-outline btn-sm" id="btn-open-cart-from-checkout">
                  &#128722; Giỏ hàng (${cartSummary.totalItems})
                </button>
              </div>

              ${cartSummary.items.length > 0 ? `
                <div class="card mb-2" style="padding:12px;">
                  <div class="flex-between mb-1">
                    <strong class="xs">Chọn gói trong giỏ hàng để thanh toán:</strong>
                    <button type="button" class="copy-mini-btn" id="btn-sync-cart-order">Cập nhật đơn theo giỏ</button>
                  </div>
                  ${cartSummary.items.map(function (c) {
                    return '<label class="flex-between xs" style="padding:4px 0;cursor:pointer;">' +
                      '<span><input type="checkbox" data-co-cart-toggle="' + esc(c.packageId) + '" ' + (c.selected ? 'checked' : '') + ' style="accent-color:var(--ink);margin-right:6px;" />' +
                      esc(c.name) + ' ×' + c.qty + '</span><strong>' + vnd(c.unitPrice * c.qty) + '</strong></label>';
                  }).join('')}
                </div>
              ` : ''}

              <div class="form-group">
                <label class="form-label small" for="checkout-pkg-switch">Hoặc chọn nhanh 1 gói để thanh toán</label>
                <select id="checkout-pkg-switch" class="form-control">
                  ${global.PFData.PACKAGES.map(function (p) {
                    return '<option value="' + esc(p.id) + '" ' + (p.id === pkgForOrder.id ? 'selected' : '') + '>' + esc(p.name) + ' — ' + vnd(p.price) + '</option>';
                  }).join('')}
                </select>
              </div>
              <div class="flex-between small mb-1">
                <span>Hội viên:</span>
                <strong>${esc(state.member.name)}</strong>
              </div>
              <div class="flex-between small mb-1">
                <span>Mã đơn hàng:</span>
                <strong class="mono">${esc(qrOrderId)}</strong>
              </div>
              <div class="small mb-1">
                <strong>Danh sách gói trong đơn (${activeItems.length}):</strong>
                <div class="mt-1">
                  ${activeItems.map(function (it) {
                    return '<div class="flex-between xs" style="padding:4px 0;border-bottom:1px dashed var(--border);">' +
                      '<span>• ' + esc(it.name) + ' (×' + (it.qty || 1) + ')</span>' +
                      '<strong>' + vnd(it.subtotal || it.unitPrice) + '</strong>' +
                    '</div>';
                  }).join('')}
                </div>
              </div>
              <div class="flex-between small mb-1">
                <span>Tự động gia hạn:</span>
                <strong>${ui.checkoutAutoRenew && supportsRecurring && !pkgForOrder.isTrial ? 'Có (đã chủ động đồng ý)' : 'Không (thanh toán 1 lần)'}</strong>
              </div>
              <hr style="border:0;border-top:1px solid var(--border);margin:12px 0;" />
              <div class="flex-between">
                <strong>Tổng thanh toán (gồm VAT):</strong>
                <span class="price-figure" style="font-size:1.9rem;">${vnd(qrAmount)}</span>
              </div>
              <div class="callout callout--navy mt-2 mb-0">
                <span class="callout__icon">&#128274;</span>
                <div class="xs">
                  Cần hỗ trợ sự cố thanh toán? Mở nút <strong>Hỗ trợ tư vấn</strong> ở góc màn hình hoặc vào <a href="#ho-tro">Trang Hỗ trợ</a>. Chúng tôi không bao giờ hỏi số thẻ, CVV hay OTP.
                </div>
              </div>
            </div>
          </div>
          `}

          <!-- Order History Section right on Payment Page -->
          <div class="mt-3" id="order-history-section">
            <div class="flex-between mb-2">
              <div>
                <span class="eyebrow">Theo dõi giao dịch</span>
                <h2 class="mb-0">Lịch sử đặt hàng (${visibleOrderHistory.length})</h2>
              </div>
              <a class="btn btn-outline btn-sm" href="#goi-tap">+ Chọn thêm gói tập</a>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mã đơn / Thời gian</th>
                    <th>Chi tiết gói đã đặt</th>
                    <th>Phương thức</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  ${visibleOrderHistory.length === 0 ? '<tr><td colspan="6" class="text-center muted">Chưa có đơn hàng nào.</td></tr>' : visibleOrderHistory.map(function (o) {
                    const itemList = Array.isArray(o.items) && o.items.length
                      ? o.items.map(function (it) { return esc(it.name) + (it.qty > 1 ? ' ×' + it.qty : ''); }).join('<br/>')
                      : esc(o.packageName);
                    return `
                      <tr>
                        <td>
                          <strong class="mono">${esc(o.orderId)}</strong>
                          <div class="xs muted">${esc(o.createdAt)}</div>
                          ${o.paidAt ? '<div class="xs" style="color:var(--green-dark);">TT lúc: ' + esc(o.paidAt) + '</div>' : ''}
                        </td>
                        <td class="small">${itemList}${o.gatewayTxnId ? '<div class="xs mono muted">GD: ' + esc(o.gatewayTxnId) + '</div>' : ''}</td>
                        <td class="small">${esc(o.method || 'Chưa thanh toán')}${o.cardLast4 ? '<div class="xs muted">' + esc(o.cardBrand) + ' **** ' + esc(o.cardLast4) + '</div>' : ''}</td>
                        <td><strong>${vnd(o.amount)}</strong></td>
                        <td>${orderStatusBadge(o.status)}</td>
                        <td>
                          <div class="flex-row" style="gap:6px;">
                            ${o.status === 'PAID'
                              ? '<button type="button" class="btn btn-outline btn-sm" data-view-invoice="' + esc(o.orderId) + '">Hóa đơn</button>'
                              : '<button type="button" class="btn btn-primary btn-sm" data-resume-order="' + esc(o.orderId) + '">Thanh toán</button>'}
                            <button type="button" class="btn btn-ghost btn-sm" data-reorder-to-cart="${esc(o.orderId)}">Mua lại</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     5. TÀI KHOẢN HỘI VIÊN (#tai-khoan)
     ======================================================================== */
  function renderAccount() {
    const state = global.PFStore.getState();
    const m = state.membership;
    const member = state.member;

    return `
      <section class="section">
        <div class="container">
          <div class="flex-between mb-2">
            <div>
              <span class="eyebrow">Tài khoản hội viên • ${esc(member.id)}</span>
              <h1 class="mb-0">Xin chào, ${esc(member.name)}</h1>
            </div>
            <div class="flex-row">
              ${!state.auth || !state.auth.isAuthenticated
                ? '<button type="button" class="btn btn-primary btn-sm" data-open-auth="register">Đăng ký người mới</button><button type="button" class="btn btn-outline btn-sm" data-open-auth="login">Đăng nhập</button>'
                : '<span class="badge badge-available">&#10003; Đã đăng nhập</span>'}
              <button type="button" class="btn btn-outline btn-sm" id="btn-reset-demo">Khôi phục dữ liệu mẫu</button>
            </div>
          </div>

          ${!state.auth || !state.auth.isAuthenticated ? `
            <div class="callout callout--navy mb-2">
              <span class="callout__icon">&#128100;</span>
              <div class="small" style="flex:1;">
                <strong>Bạn mới bắt đầu tập tại PFitness?</strong> Đăng ký tài khoản miễn phí để nhận ưu đãi <strong>Gói Trải Nghiệm 299.000đ (+2 buổi PT 1:1 &amp; đo InBody)</strong>, hoặc đăng nhập để quản lý lịch tập &amp; hóa đơn của riêng bạn. (Bên dưới đang hiển thị hồ sơ mẫu để bạn trải nghiệm trước.)
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-primary btn-sm" data-open-auth="register">Đăng ký mới</button>
                <button type="button" class="btn btn-outline btn-sm" data-open-auth="login">Đăng nhập</button>
              </div>
            </div>
          ` : (member.isBeginner ? `
            <div class="callout callout--green mb-2">
              <span class="callout__icon">&#9733;</span>
              <div class="small" style="flex:1;">
                <strong>Chào mừng người mới bắt đầu, ${esc(member.name)}!</strong> Bước tiếp theo dành cho bạn: chọn <strong>Gói Trải Nghiệm 299k (+2 buổi PT 1:1)</strong> hoặc làm bài <strong>Tư vấn liệu trình 5 bước</strong> để chọn HLV phù hợp.
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-primary btn-sm" data-select-package="trial-1">Chọn gói 299k ngay</button>
                <a class="btn btn-navy btn-sm" href="#tu-van">Tư vấn 5 bước</a>
              </div>
            </div>
          ` : '')}

          <!-- 3-Day Renewal / Expiry Reminder Banner -->
          <div class="callout ${m.status === 'GRACE_PERIOD' ? 'callout--red' : 'callout--amber'} mb-2" role="status">
            <span class="callout__icon">${m.status === 'GRACE_PERIOD' ? '&#9888;' : '&#128276;'}</span>
            <div class="small" style="flex:1;">
              ${m.status === 'GRACE_PERIOD'
                ? '<strong>Thông báo trừ tiền định kỳ thất bại (lần ' + m.failedChargeCount + '):</strong> Gói của bạn đang trong <strong>thời gian ân hạn 7 ngày</strong> (đến ' + esc(m.gracePeriodUntil) + '), vẫn được tập bình thường. Hệ thống sẽ thử lại vào ngày D+1, D+3, D+5 hoặc bạn có thể cập nhật thẻ mới qua cổng thanh toán.'
                : '<strong>Nhắc hạn gói &amp; trừ tiền định kỳ trước 3 ngày:</strong> Gói <strong>' + esc(m.packageName) + '</strong> sẽ đến hạn vào ngày <strong>' + esc(m.expiryDate) + '</strong>. ' +
                  (m.autoRenew
                    ? 'Tự động gia hạn đang BẬT (' + vnd(m.price) + '/' + esc(m.billingCycle) + '). Đã gửi thông báo qua ' + esc(member.reminderChannels.join(', ')) + '.'
                    : 'Tự động gia hạn đang TẮT — thẻ của bạn sẽ không bị trừ tiền tự động.')
              }
            </div>
            ${m.status === 'GRACE_PERIOD' ? '<button type="button" class="btn btn-primary btn-sm" id="btn-resolve-grace">Cập nhật thẻ (Redirect)</button>' : ''}
          </div>

          <!-- Account Tabs -->
          <div class="tabs" role="tablist" aria-label="Mục quản lý tài khoản">
            ${[
              { id: 'membership', label: 'Gói hiện tại & Bảo lưu' },
              { id: 'bookings', label: 'Lịch đã đặt (' + state.bookings.filter(function (b) { return b.status !== 'CANCELLED'; }).length + ')' },
              { id: 'orders', label: 'Giao dịch & Hóa đơn (' + state.orders.length + ')' },
              { id: 'tokens', label: 'Phương thức thanh toán & Nhật ký (' + state.paymentTokens.length + ')' }
            ].map(function (t) {
              return '<button type="button" role="tab" aria-selected="' + (ui.accountTab === t.id ? 'true' : 'false') + '" class="tab-btn ' + (ui.accountTab === t.id ? 'is-active' : '') + '" data-acc-tab="' + t.id + '">' + esc(t.label) + '</button>';
            }).join('')}
          </div>

          <!-- TAB 1: Current Membership, Auto-Renew, Freeze, Failed Charge Simulation -->
          ${ui.accountTab === 'membership' ? `
            <div class="grid grid-2">
              <div class="card card--highlight">
                <div class="flex-between mb-1">
                  <span class="badge ${m.status === 'ACTIVE' ? 'badge-available' : (m.status === 'FROZEN' ? 'badge-info' : 'badge-full')}">
                    ${m.status === 'ACTIVE' ? 'Đang hoạt động' : (m.status === 'FROZEN' ? 'Đang bảo lưu' : 'Ân hạn 7 ngày (lỗi trừ tiền)')}
                  </span>
                  <span class="xs muted">Hết hạn: <strong>${esc(m.expiryDate)}</strong></span>
                </div>
                <h2>${esc(m.packageName)}</h2>
                <p class="small muted">Chu kỳ: ${esc(m.billingCycle)} • Mức phí: <strong>${vnd(m.price)}</strong> • Bắt đầu: ${esc(m.startDate)}</p>

                ${m.freezeInfo ? '<div class="callout callout--navy"><div class="small">Đang bảo lưu <strong>' + m.freezeInfo.days + ' ngày</strong> (' + esc(m.freezeInfo.reason) + '). Ngày hết hạn đã được cộng bù đến <strong>' + esc(m.expiryDate) + '</strong>.</div></div>' : ''}

                <div class="card card--soft mb-2">
                  <div class="flex-between">
                    <div>
                      <strong>Tự động gia hạn định kỳ</strong>
                      <div class="xs muted">${m.autoRenew ? 'Đang bật — nhắc trước 3 ngày, hủy ngay không phí.' : 'Đang tắt — không trừ tiền tự động.'}</div>
                    </div>
                    <button type="button" class="btn ${m.autoRenew ? 'btn-danger' : 'btn-green'} btn-sm" id="btn-toggle-autorenew">
                      ${m.autoRenew ? 'Hủy tự động gia hạn ngay' : 'Bật lại gia hạn'}
                    </button>
                  </div>
                </div>

                <div class="flex-row">
                  ${m.status === 'FROZEN'
                    ? '<button type="button" class="btn btn-green btn-sm" id="btn-unfreeze">Mở lại gói ngay</button>'
                    : '<button type="button" class="btn btn-outline btn-sm" id="btn-open-freeze">Bảo lưu gói (7–60 ngày)</button>'
                  }
                  <button type="button" class="btn btn-outline btn-sm" id="btn-sim-recurring-fail">Mô phỏng trừ tiền định kỳ thất bại</button>
                  <a class="btn btn-primary btn-sm" href="#goi-tap">Nâng cấp gói</a>
                </div>
              </div>

              <div class="card">
                <h3>Cài đặt nhắc lịch &amp; Quy trình xử lý lỗi trừ tiền</h3>
                <p class="small muted">Kênh nhận nhắc lịch tập (trước 24h &amp; 2h) và nhắc gia hạn gói (trước 3 ngày):</p>
                <div class="flex-row mb-2">
                  ${['Email', 'SMS', 'Zalo'].map(function (ch) {
                    const on = member.reminderChannels.indexOf(ch) !== -1;
                    return '<label class="check-box" style="padding:8px 12px;"><input type="checkbox" data-member-reminder="' + esc(ch) + '" ' + (on ? 'checked' : '') + ' /><span>' + esc(ch) + '</span></label>';
                  }).join('')}
                </div>
                <div class="card card--soft">
                  <h4>Minh bạch khi trừ tiền định kỳ thất bại</h4>
                  <ol class="small muted" style="padding-left:18px;margin:0;">
                    <li>Gửi thông báo ngay qua Email/SMS/Zalo nêu rõ lý do từ ngân hàng (không ghi số thẻ).</li>
                    <li>Kích hoạt <strong>ân hạn 7 ngày</strong> để hội viên không bị gián đoạn buổi tập.</li>
                    <li>Tự động thử thu lại qua token vào các mốc <strong>D+1, D+3, D+5</strong>.</li>
                    <li>Cho phép cập nhật thẻ mới qua <strong>Redirect Cổng thanh toán</strong>; sau 7 ngày mới tạm dừng gói, không thu phí phạt ẩn.</li>
                  </ol>
                </div>
              </div>
            </div>
          ` : ''}

          <!-- TAB 2: Bookings & Waitlist -->
          ${ui.accountTab === 'bookings' ? `
            <div class="grid" style="gap:14px;">
              ${state.bookings.length === 0 ? '<div class="card"><p class="mb-0">Bạn chưa có lịch tập nào. <a href="#dat-lich">Đặt lịch ngay</a>.</p></div>' : state.bookings.map(function (bk) {
                const tr = global.PFData.getTrainerById(bk.trainerId);
                return `
                  <article class="card">
                    <div class="flex-between mb-1">
                      <div>
                        <span class="badge ${bk.status === 'CONFIRMED' ? 'badge-available' : (bk.status === 'CANCELLED' ? 'badge-full' : 'badge-low')}">
                          ${bk.status === 'CONFIRMED' ? 'Đã xác nhận' : (bk.status === 'CANCELLED' ? 'Đã hủy' : 'Chờ thanh toán')}
                        </span>
                        <strong style="margin-left:8px;">${esc(bk.title)}</strong>
                      </div>
                      <span class="mono xs muted">${esc(bk.id)}</span>
                    </div>
                    <p class="small mb-1">
                      <strong>${esc(bk.dayLabel)} ${esc(bk.shortDate)} (${esc(bk.timeRange)})</strong> • HLV: ${esc(tr ? tr.name : 'HLV trực sàn')} • ${esc(bk.room)}
                    </p>
                    <p class="xs muted mb-2">Nhắc trước 24h &amp; 2h qua: ${esc((bk.reminderChannels || []).join(', '))}${bk.cancelNote ? ' • <strong>' + esc(bk.cancelNote) + '</strong>' : ''}</p>
                    ${bk.status !== 'CANCELLED' ? `
                      <div class="flex-row">
                        <a class="btn btn-navy btn-sm" target="_blank" rel="noopener noreferrer" href="${esc(global.PFCalendar.buildGoogleCalendarUrl(bk))}">+ Google Calendar</a>
                        <button type="button" class="btn btn-outline btn-sm" data-download-ics="${esc(bk.id)}">Tải .ics</button>
                        <button type="button" class="btn btn-outline btn-sm" data-reschedule-bk="${esc(bk.id)}">Đổi lịch</button>
                        <button type="button" class="btn btn-danger btn-sm" data-cancel-bk="${esc(bk.id)}">Hủy lịch (chính sách 4 giờ)</button>
                      </div>
                    ` : ''}
                  </article>
                `;
              }).join('')}

              ${state.waitlist.length ? `
                <div class="card card--soft">
                  <h3>Danh sách chờ (${state.waitlist.length})</h3>
                  ${state.waitlist.map(function (w) {
                    return '<p class="small mb-1">&#9203; <strong>' + esc(w.title) + '</strong> — ' + esc(w.shortDate) + ' (' + esc(w.timeRange) + ') • Mã: <span class="mono">' + esc(w.id) + '</span></p>';
                  }).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}

          <!-- TAB 3: Transaction History & Invoices -->
          ${ui.accountTab === 'orders' ? `
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mã đơn / Ngày</th>
                    <th>Gói tập</th>
                    <th>Phương thức &amp; Thẻ (4 số cuối)</th>
                    <th>Số tiền</th>
                    <th>Trạng thái</th>
                    <th>Hóa đơn</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.orders.map(function (o) {
                    return `
                      <tr>
                        <td><strong class="mono">${esc(o.orderId)}</strong><div class="xs muted">${esc(o.createdAt)}</div></td>
                        <td>${esc(o.packageName)}<div class="xs muted">GD cổng: <span class="mono">${esc(o.gatewayTxnId || '—')}</span></div></td>
                        <td>${esc(o.method || 'Chưa chọn')}${o.cardLast4 ? '<div class="xs muted">' + esc(o.cardBrand) + ' **** ' + esc(o.cardLast4) + '</div>' : ''}</td>
                        <td><strong>${vnd(o.amount)}</strong></td>
                        <td>${orderStatusBadge(o.status)}</td>
                        <td>
                          ${o.status === 'PAID'
                            ? '<button type="button" class="btn btn-outline btn-sm" data-view-invoice="' + esc(o.orderId) + '">Xem hóa đơn</button>'
                            : '<button type="button" class="btn btn-primary btn-sm" data-resume-order="' + esc(o.orderId) + '">Thanh toán lại</button>'}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}

          <!-- TAB 4: Tokenized Payment Methods (MFA protected) & Masked Audit Log -->
          ${ui.accountTab === 'tokens' ? `
            <div class="grid grid-2">
              <div class="card">
                <h3>Phương thức thanh toán đã liên kết (Token)</h3>
                <p class="small muted">PFitness <strong>không lưu số thẻ đầy đủ hay CVV</strong>. Hệ thống chỉ lưu token đã mã hóa do cổng thanh toán cấp, loại thẻ và 4 số cuối. Thao tác xóa/thay đổi yêu cầu xác thực bước 2 (MFA).</p>
                ${state.paymentTokens.length === 0 ? '<p class="small muted">Chưa có phương thức thanh toán nào được liên kết.</p>' : state.paymentTokens.map(function (tok) {
                  return `
                    <div class="card card--soft mb-1">
                      <div class="flex-between">
                        <div>
                          <strong>${esc(tok.brand)} •••• ${esc(tok.last4)}</strong>
                          <div class="xs mono muted">Token mã hóa: ${esc(tok.tokenEncrypted)}</div>
                          <div class="xs muted">Mã GD gần nhất: ${esc(tok.lastTxnId)} • Liên kết: ${esc(tok.addedAt)}</div>
                        </div>
                        <button type="button" class="btn btn-danger btn-sm" data-remove-token="${esc(tok.id)}">Xóa (MFA)</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="card">
                <h3>Nhật ký bảo mật &amp; Truy cập (Đã che dữ liệu nhạy cảm)</h3>
                <p class="xs muted">Mọi sự kiện IPN, giữ chỗ, đổi phương thức thanh toán và bộ lọc che số thẻ DLP đều được ghi nhận và làm sạch PAN/PII.</p>
                <div style="max-height:310px;overflow-y:auto;">
                  ${state.auditLogs.slice(0, 12).map(function (log) {
                    return '<div class="xs" style="padding:7px 0;border-bottom:1px solid var(--border);"><strong class="mono">[' + esc(log.time) + ']</strong> <span class="badge badge-navy" style="padding:1px 6px;font-size:0.68rem;">' + esc(log.actor) + '</span> ' + esc(log.action) + '</div>';
                  }).join('')}
                </div>
              </div>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     6. TƯ VẤN LIỆU TRÌNH 5 BƯỚC (#tu-van)
     ======================================================================== */
  function computeAdvisorRecommendation(ans) {
    let recPkgId = 'gym-yoga-12';
    let recTrainerId = 'hlv-huy';
    if (ans.budget === 'Dưới 600.000đ/tháng') {
      recPkgId = ans.level === 'Mới bắt đầu' ? 'trial-1' : 'gym-12';
    } else if (ans.budget === 'Trên 2.000.000đ/tháng (kèm PT 1:1)') {
      recPkgId = 'pt-20';
      recTrainerId = 'hlv-khoa';
    } else if (ans.goal === 'Dẻo dai & Giảm căng thẳng') {
      recPkgId = 'yoga-12';
      recTrainerId = 'hlv-linh';
    } else if (ans.goal === 'Tăng cơ & Sức mạnh') {
      recPkgId = 'gym-12';
      recTrainerId = 'hlv-khoa';
    } else if (ans.goal === 'Phục hồi vận động cơ bản') {
      recPkgId = 'gym-yoga-6';
      recTrainerId = 'hlv-nam';
    } else {
      recPkgId = 'gym-yoga-12';
      recTrainerId = 'hlv-huy';
    }

    const weeklyPlan = ans.sessionsPerWeek === '5–6 buổi/tuần'
      ? [
          { day: 'Thứ 2', session: 'Gym thân trên + Core (60 phút)' },
          { day: 'Thứ 3', session: 'Yoga Vinyasa giãn cơ & hô hấp' },
          { day: 'Thứ 4', session: 'Gym thân dưới + Cardio nhẹ' },
          { day: 'Thứ 5', session: 'PT 1:1 chỉnh kỹ thuật / Functional' },
          { day: 'Thứ 6', session: 'Gym toàn thân cường độ trung bình' },
          { day: 'Thứ 7', session: 'Yoga trị liệu phục hồi • Chủ nhật: Nghỉ' }
        ]
      : [
          { day: 'Thứ 2', session: 'Gym toàn thân nền tảng (' + ans.preferredTime + ')' },
          { day: 'Thứ 4', session: 'Yoga cân bằng & mở khớp vai–hông' },
          { day: 'Thứ 6', session: 'Gym sức bền / PT 1:1 kèm kỹ thuật' },
          { day: 'Thứ 7 (tùy chọn)', session: 'Cardio nhẹ hoặc Yoga thư giãn • Chủ nhật: Nghỉ' }
        ];

    return {
      pkg: global.PFData.getPackageById(recPkgId),
      trainer: global.PFData.getTrainerById(recTrainerId),
      weeklyPlan: weeklyPlan,
      hasHealthNote: ans.healthConsent && (ans.healthConditions.length > 0 || Boolean(ans.healthDetail.trim()))
    };
  }

  function renderAdvisor() {
    const state = global.PFStore.getState();
    const ans = ui.advisorAnswers;
    const result = state.advisorResult;

    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Tư vấn liệu trình thông minh</span>
            <h1>Khảo sát 5 bước — Gợi ý gói tập, lịch tuần &amp; HLV</h1>
          </div>

          <!-- Mandatory Non-Medical Disclaimer -->
          <div class="callout callout--amber mb-2" role="note">
            <span class="callout__icon" aria-hidden="true">&#9888;</span>
            <div class="small">
              <strong>Lưu ý quan trọng:</strong> Gợi ý liệu trình tại PFitness chỉ nhằm mục đích hỗ trợ lập kế hoạch vận động thể chất, <strong>KHÔNG phải là tư vấn, chẩn đoán hay điều trị y khoa</strong>. Nếu bạn có bệnh lý nền hoặc đang điều trị chấn thương, vui lòng tham khảo ý kiến bác sĩ trước khi tập luyện.
            </div>
          </div>

          <ol class="stepper stepper--5" style="list-style:none;padding:0;">
            ${['1. Mục tiêu', '2. Trình độ', '3. Lịch & Số buổi', '4. Ngân sách', '5. Sức khỏe (Tùy chọn)'].map(function (lbl, idx) {
              const stepNum = idx + 1;
              const cls = ui.advisorStep === stepNum ? 'is-active' : (ui.advisorStep > stepNum ? 'is-done' : '');
              return '<li class="step-item ' + cls + '" data-adv-step="' + stepNum + '" style="cursor:pointer;"><span class="step-num">' + stepNum + '</span><span>' + lbl + '</span></li>';
            }).join('')}
          </ol>

          <div class="card mb-3">
            ${ui.advisorStep === 1 ? `
              <h2>Bước 1/5: Mục tiêu tập luyện chính của bạn là gì?</h2>
              <div class="grid grid-2">
                ${['Giảm mỡ & Săn chắc', 'Tăng cơ & Sức mạnh', 'Dẻo dai & Giảm căng thẳng', 'Phục hồi vận động cơ bản'].map(function (opt) {
                  return '<label class="pay-option ' + (ans.goal === opt ? 'is-selected' : '') + '"><input type="radio" name="adv-goal" value="' + esc(opt) + '" ' + (ans.goal === opt ? 'checked' : '') + ' /><strong>' + esc(opt) + '</strong></label>';
                }).join('')}
              </div>
              <div class="text-right mt-2"><button type="button" class="btn btn-primary" data-adv-next="2">Tiếp theo &rarr;</button></div>
            ` : ''}

            ${ui.advisorStep === 2 ? `
              <h2>Bước 2/5: Trình độ vận động hiện tại của bạn?</h2>
              <div class="grid grid-2">
                ${['Mới bắt đầu', 'Đã tập dưới 6 tháng', 'Trung cấp (tập đều 6–18 tháng)', 'Nâng cao (trên 18 tháng)'].map(function (opt) {
                  return '<label class="pay-option ' + (ans.level === opt ? 'is-selected' : '') + '"><input type="radio" name="adv-level" value="' + esc(opt) + '" ' + (ans.level === opt ? 'checked' : '') + ' /><strong>' + esc(opt) + '</strong></label>';
                }).join('')}
              </div>
              <div class="flex-between mt-2">
                <button type="button" class="btn btn-outline" data-adv-next="1">&larr; Quay lại</button>
                <button type="button" class="btn btn-primary" data-adv-next="3">Tiếp theo &rarr;</button>
              </div>
            ` : ''}

            ${ui.advisorStep === 3 ? `
              <h2>Bước 3/5: Tần suất &amp; khung giờ bạn có thể tập (T2–T7, nghỉ Chủ nhật)</h2>
              <div class="grid grid-2">
                <div class="form-group">
                  <label class="form-label" for="adv-sessions">Số buổi tập dự kiến / tuần</label>
                  <select id="adv-sessions" class="form-control">
                    ${['2–3 buổi/tuần', '3–4 buổi/tuần', '5–6 buổi/tuần'].map(function (o) {
                      return '<option value="' + esc(o) + '" ' + (ans.sessionsPerWeek === o ? 'selected' : '') + '>' + esc(o) + '</option>';
                    }).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="adv-time">Khung giờ ưu tiên</label>
                  <select id="adv-time" class="form-control">
                    ${['Sáng sớm (06:30 – 10:00)', 'Giữa trưa (11:30 – 14:00)', 'Chiều tối (17:00 – 22:00)'].map(function (o) {
                      return '<option value="' + esc(o) + '" ' + (ans.preferredTime === o ? 'selected' : '') + '>' + esc(o) + '</option>';
                    }).join('')}
                  </select>
                </div>
              </div>
              <div class="flex-between mt-2">
                <button type="button" class="btn btn-outline" data-adv-next="2">&larr; Quay lại</button>
                <button type="button" class="btn btn-primary" data-adv-next="4">Tiếp theo &rarr;</button>
              </div>
            ` : ''}

            ${ui.advisorStep === 4 ? `
              <h2>Bước 4/5: Ngân sách dự kiến hàng tháng của bạn?</h2>
              <div class="grid grid-2">
                ${['Dưới 600.000đ/tháng', '600.000đ – 1.000.000đ/tháng', '1.000.000đ – 2.000.000đ/tháng', 'Trên 2.000.000đ/tháng (kèm PT 1:1)'].map(function (opt) {
                  return '<label class="pay-option ' + (ans.budget === opt ? 'is-selected' : '') + '"><input type="radio" name="adv-budget" value="' + esc(opt) + '" ' + (ans.budget === opt ? 'checked' : '') + ' /><strong>' + esc(opt) + '</strong></label>';
                }).join('')}
              </div>
              <div class="flex-between mt-2">
                <button type="button" class="btn btn-outline" data-adv-next="3">&larr; Quay lại</button>
                <button type="button" class="btn btn-primary" data-adv-next="5">Tiếp theo: Sức khỏe (Tùy chọn) &rarr;</button>
              </div>
            ` : ''}

            ${ui.advisorStep === 5 ? `
              <h2>Bước 5/5: Thông tin sức khỏe (HOÀN TOÀN TÙY CHỌN)</h2>
              <p class="small muted">Bạn có thể <strong>bỏ qua bước này</strong> và xem ngay gợi ý, hoặc chia sẻ lưu ý vận động kèm ô đồng ý riêng theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15.</p>
              <div class="flex-row mb-2">
                ${['Mỏi cổ–vai–gáy văn phòng', 'Từng đau khớp gối nhẹ', 'Đau vùng thắt lưng', 'Cần bài tập cường độ nhẹ'].map(function (cond) {
                  const checked = ans.healthConditions.indexOf(cond) !== -1;
                  return '<label class="check-box" style="padding:8px 12px;"><input type="checkbox" name="adv-health-cond" value="' + esc(cond) + '" ' + (checked ? 'checked' : '') + ' /><span>' + esc(cond) + '</span></label>';
                }).join('')}
              </div>
              <div class="form-group">
                <label class="form-label small" for="adv-health-detail">Ghi chú thêm (tùy chọn)</label>
                <input id="adv-health-detail" class="form-control" type="text" value="${esc(ans.healthDetail)}" placeholder="Không bắt buộc nhập..." />
              </div>
              <label class="check-box mb-2" style="background:#fff;">
                <input id="adv-health-consent" type="checkbox" ${ans.healthConsent ? 'checked' : ''} />
                <span class="small"><strong>Ô đồng ý riêng (chưa tích sẵn):</strong> Tôi tự nguyện đồng ý cung cấp thông tin sức khỏe ở trên để PFitness điều chỉnh gợi ý cường độ vận động (không phải tư vấn y khoa).</span>
              </label>
              <div class="flex-between">
                <button type="button" class="btn btn-outline" data-adv-next="4">&larr; Quay lại</button>
                <div class="flex-row">
                  <button type="button" class="btn btn-outline" id="btn-adv-skip-health">Bỏ qua sức khỏe &amp; Xem gợi ý</button>
                  <button type="button" class="btn btn-primary" id="btn-adv-submit">Xem liệu trình gợi ý</button>
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Recommendation Result -->
          ${result ? `
            <div class="card card--highlight" id="advisor-result-box">
              <span class="badge badge-recommended mb-1">Kết quả gợi ý cá nhân hóa</span>
              <h2>Lộ trình gợi ý dành cho bạn</h2>
              <div class="grid grid-3 mt-2">
                <div class="card card--soft">
                  <span class="xs muted">Gói dịch vụ đề xuất</span>
                  <h3>${esc(result.pkg.name)}</h3>
                  <div class="price-figure" style="font-size:1.85rem;">${vnd(result.pkg.price)}</div>
                  <p class="xs muted mt-1">${esc(result.pkg.summary)}</p>
                  <button type="button" class="btn btn-primary btn-sm btn-block mt-1" data-select-package="${esc(result.pkg.id)}">Chọn gói này</button>
                </div>

                <div class="card card--soft">
                  <span class="xs muted">Huấn luyện viên phù hợp</span>
                  <h3>${esc(result.trainer.name)}</h3>
                  <p class="xs"><strong>${esc(result.trainer.role)}</strong></p>
                  <p class="xs muted">${esc(result.trainer.cert)}<br/>Chuyên môn: ${esc(result.trainer.specialty)}</p>
                  <button type="button" class="btn btn-navy btn-sm btn-block mt-1" id="btn-book-inbody-consult">Đặt buổi tư vấn &amp; đo InBody miễn phí</button>
                </div>

                <div class="card card--soft">
                  <span class="xs muted">Lịch tập tuần đề xuất (Nghỉ Chủ nhật)</span>
                  <ul class="feature-list small mb-0">
                    ${result.weeklyPlan.map(function (d) {
                      return '<li><span class="check">&#9679;</span><span><strong>' + esc(d.day) + ':</strong> ' + esc(d.session) + '</span></li>';
                    }).join('')}
                  </ul>
                </div>
              </div>
              <p class="xs muted mt-2 mb-0">
                ${result.hasHealthNote ? 'Đã ghi nhận lưu ý sức khỏe kèm sự đồng ý riêng của bạn để HLV lưu ý giảm tải khớp. ' : ''}
                <strong>Nhắc lại:</strong> Đây là gợi ý tập luyện tham khảo, không thay thế thăm khám hay tư vấn y khoa.
              </p>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     7. HỖ TRỢ & LIVE CHAT WEBSOCKET ARCHITECTURE (#ho-tro)
     ======================================================================== */
  function renderSupport() {
    const state = global.PFStore.getState();
    const isOpen = global.PFSecurity.isWithinBusinessHours(new Date(), state.chat.forceAfterHours);

    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Hỗ trợ sự cố &amp; Live Chat bảo mật</span>
            <h1>Trung tâm Hỗ trợ Thanh toán &amp; Đặt lịch PFitness</h1>
            <p class="muted">
              Trạng thái trực tuyến:
              ${isOpen
                ? '<span class="badge badge-available">&#9679; Đang trong giờ trực (6:30 – 22:00, Thứ 2 – Thứ 7)</span>'
                : '<span class="badge badge-low">&#9203; Ngoài giờ hành chính — Hệ thống tự tạo Phiếu hỗ trợ &amp; hẹn phản hồi</span>'}
            </p>
          </div>

          <div class="callout callout--red mb-2">
            <span class="callout__icon">&#128274;</span>
            <div class="small">
              <strong>Cảnh báo bảo mật:</strong> Chúng tôi không bao giờ hỏi số thẻ, CVV hay OTP qua Live Chat, điện thoại hay Zalo. Nếu bạn vô tình gõ chuỗi số giống số thẻ vào chat bộ lọc sẽ <strong>tự động che trước khi gửi và lưu</strong>.
            </div>
          </div>

          <div class="grid grid-2 mb-3">
            <div class="card">
              <h3>Chọn nhanh sự cố để mở Live Chat</h3>
              <p class="small muted">Khung chat sẽ tự động gắn mã đơn hàng gần nhất (<strong>${esc(state.orders[0] ? state.orders[0].orderId : 'Chưa có')}</strong>) và trạng thái giao dịch hiện tại.</p>
              <div class="grid grid-2" style="gap:10px;">
                <button type="button" class="btn btn-primary btn-sm" data-support-chat="bi-tru-tien">Bị trừ tiền chưa kích hoạt gói</button>
                <button type="button" class="btn btn-outline btn-sm" data-support-chat="thanh-toan-loi">Thanh toán lỗi</button>
                <button type="button" class="btn btn-outline btn-sm" data-support-chat="hoan-tien">Yêu cầu hoàn tiền</button>
                <button type="button" class="btn btn-outline btn-sm" data-support-chat="doi-lich">Hỗ trợ đổi/hủy lịch</button>
              </div>
              <div class="mt-2">
                <button type="button" class="btn btn-navy btn-sm" id="btn-test-chat-mask">Thử nghiệm: Gõ số thẻ giả vào Live Chat để xem tự động che</button>
              </div>
            </div>

            <div class="card">
              <h3>Phiếu hỗ trợ ngoài giờ (${state.supportTickets.length})</h3>
              ${state.supportTickets.length === 0 ? `
                <p class="small muted">Chưa có phiếu hỗ trợ nào. Bạn có thể bật nút <strong>"Mô phỏng ngoài giờ"</strong> trong cửa sổ Live Chat rồi gửi yêu cầu để kiểm thử luồng tạo phiếu tự động và hẹn thời gian phản hồi.</p>
              ` : state.supportTickets.map(function (t) {
                return `
                  <div class="card card--soft mb-1" style="padding:12px;">
                    <div class="flex-between">
                      <strong class="mono">${esc(t.id)}</strong>
                      <span class="badge badge-low">${esc(t.status)}</span>
                    </div>
                    <div class="small mt-1"><strong>Đơn ${esc(t.orderId)}:</strong> ${esc(t.detail)}</div>
                    <div class="xs muted mt-1">${esc(t.sla)} • Tạo lúc ${esc(t.createdAt)}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     8. CHÍNH SÁCH BẢO MẬT & PHÂN TÍCH RỦI RO (#bao-mat)
     ======================================================================== */
  function renderSecurity() {
    const domCardInputs = document.querySelectorAll('input[autocomplete*="cc-"], input[name*="card"], input[name*="cvv"]').length;

    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Chính sách bảo mật &amp; Phòng ngừa rò rỉ dữ liệu thẻ</span>
            <h1>Cam kết bảo vệ dữ liệu thẻ &amp; dữ liệu cá nhân hội viên</h1>
            <p class="muted">Tóm tắt dễ hiểu cho hội viên đối chiếu <strong>PCI DSS v4.0.1</strong>, <strong>Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</strong> và <strong>Nghị định 356/2025/NĐ-CP</strong>.</p>
          </div>

          <!-- Customer-friendly Summary -->
          <div class="grid grid-4 mb-3">
            <article class="card card--highlight">
              <span class="badge badge-available mb-1">1. KHÔNG THU THẬP SỐ THẺ</span>
              <h3>Chuyển hướng cổng cấp phép</h3>
              <p class="small muted mb-0">Website PFitness không có bất kỳ ô nhập số thẻ, ngày hết hạn, CVV hay OTP nào. Khi bạn trả bằng thẻ, trình duyệt chuyển thẳng tới cổng thanh toán đạt chuẩn PCI DSS.</p>
            </article>
            <article class="card">
              <span class="badge badge-navy mb-1">2. CHỈ LƯU TOKEN MÃ HÓA</span>
              <h3>An toàn cho hội viên định kỳ</h3>
              <p class="small muted mb-0">Nếu bạn chủ động đồng ý tự động gia hạn, PFitness chỉ lưu token đã mã hóa, loại thẻ, 4 số cuối và mã giao dịch. Bạn có thể tắt gia hạn và xóa liên kết bất cứ lúc nào.</p>
            </article>
            <article class="card">
              <span class="badge badge-info mb-1">3. MINH BẠCH DỮ LIỆU CÁ NHÂN</span>
              <h3>Không tích sẵn ô đồng ý</h3>
              <p class="small muted mb-0">Mọi đồng ý tự động gia hạn hoặc chia sẻ ghi chú sức khỏe đều là tự chọn (opt-in) riêng biệt, rõ số tiền, chu kỳ và cách hủy theo Luật 91/2025/QH15.</p>
            </article>
            <article class="card">
              <span class="badge badge-low mb-1">4. CHỐNG LỪA ĐẢO &amp; RÒ RỈ</span>
              <h3>Live Chat tự che số thẻ</h3>
              <p class="small muted mb-0">PFitness không bao giờ hỏi số thẻ, CVV hay OTP. Hệ thống tự che chuỗi số thẻ trong chat và nhật ký; mọi thay đổi thẻ đều yêu cầu xác thực MFA.</p>
            </article>
          </div>

          <!-- Live Self-Check Badge -->
          <div class="callout callout--green mb-3">
            <span class="callout__icon">&#10003;</span>
            <div class="small">
              <strong>Kiểm tra trực tiếp trên trang hiện tại:</strong>
              Số ô nhập số thẻ / CVV phát hiện trong DOM: <strong>${domCardInputs}</strong> •
              Chế độ cổng thanh toán: <strong>Hosted Redirect (SAQ A)</strong> •
              Bộ lọc che số thẻ DLP trong Chat &amp; Log: <strong>Đang kích hoạt</strong>.
            </div>
          </div>

          <!-- Legal & Standards Compliance -->
          <h2>Đối chiếu chuẩn quốc tế &amp; pháp luật Việt Nam</h2>
          <div class="grid grid-3 mb-0">
            ${global.PFData.COMPLIANCE_MAPPING.map(function (c) {
              return `
                <article class="card">
                  <span class="badge badge-navy mb-1">${esc(c.standard)}</span>
                  <p class="xs muted"><strong>Phạm vi:</strong> ${esc(c.scope)}</p>
                  <ul class="feature-list small mb-0">
                    ${c.controls.map(function (ctrl) { return '<li><span class="check">&#10003;</span><span>' + esc(ctrl) + '</span></li>'; }).join('')}
                  </ul>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     MODALS (Compare, Waitlist, Freeze, Invoice, MFA Token Removal)
     ======================================================================== */
  function openCompareModal() {
    const state = global.PFStore.getState();
    const pkgs = state.compareIds.map(function (id) { return global.PFData.getPackageById(id); }).filter(Boolean);
    if (pkgs.length < 2) return;

    const html = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tiêu chí so sánh</th>
              ${pkgs.map(function (p) { return '<th>' + esc(p.name) + (p.recommended ? ' ★' : '') + '</th>'; }).join('')}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Nhóm dịch vụ</strong></td>
              ${pkgs.map(function (p) { return '<td>' + esc(p.category) + '</td>'; }).join('')}
            </tr>
            <tr>
              <td><strong>Thời hạn</strong></td>
              ${pkgs.map(function (p) { return '<td>' + esc(p.durationLabel) + '</td>'; }).join('')}
            </tr>
            <tr>
              <td><strong>Tổng giá (gồm VAT)</strong></td>
              ${pkgs.map(function (p) { return '<td><strong>' + vnd(p.price) + '</strong></td>'; }).join('')}
            </tr>
            <tr>
              <td><strong>Chi phí trung bình</strong></td>
              ${pkgs.map(function (p) {
                const avg = p.category === 'PT 1:1' ? vnd(Math.round(p.price / p.ptSessions)) + '/buổi' : '~' + vnd(Math.round(p.price / p.durationMonths)) + '/tháng';
                return '<td>' + avg + '</td>';
              }).join('')}
            </tr>
            <tr>
              <td><strong>Buổi PT 1:1 đi kèm</strong></td>
              ${pkgs.map(function (p) { return '<td>' + (p.ptSessions ? p.ptSessions + ' buổi' : 'Mua riêng') + '</td>'; }).join('')}
            </tr>
            <tr>
              <td><strong>Bảo lưu gói tối đa</strong></td>
              ${pkgs.map(function (p) { return '<td>' + (p.freezeDays ? p.freezeDays + ' ngày' : 'Không áp dụng') + '</td>'; }).join('')}
            </tr>
            <tr>
              <td><strong>Quyền lợi chính</strong></td>
              ${pkgs.map(function (p) { return '<td class="xs">' + p.perks.map(esc).join('<br/>• ') + '</td>'; }).join('')}
            </tr>
            <tr>
              <td><strong>Chọn gói</strong></td>
              ${pkgs.map(function (p) { return '<td><button type="button" class="btn btn-primary btn-sm" data-modal-pick-pkg="' + esc(p.id) + '">Chọn gói này</button></td>'; }).join('')}
            </tr>
          </tbody>
        </table>
      </div>
    `;
    global.PFApp.openModal('So sánh chi tiết ' + pkgs.length + ' gói dịch vụ PFitness', html, function (modalEl) {
      modalEl.querySelectorAll('[data-modal-pick-pkg]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pickedId = btn.getAttribute('data-modal-pick-pkg');
          global.PFApp.closeModal();
          global.PFApp.requireAuth('chọn gói và đặt lịch tập', function () {
            global.PFStore.selectPackage(pickedId);
            global.PFApp.navigate('dat-lich');
          });
        });
      });
    });
  }

  function openWaitlistModal(slotId) {
    const state = global.PFStore.getState();
    const info = global.PFStore.getSlotAvailability(slotId);
    if (!info) return;
    const slot = info.slot;
    const html = `
      <p class="small">Khung giờ <strong>${esc(slot.title)}</strong> (${esc(slot.dayLabel)} ${esc(slot.shortDate)}, ${esc(slot.timeRange)}) hiện đã hết chỗ (0/${slot.capacity}). Đăng ký danh sách chờ để nhận thông báo ưu tiên qua SMS/Zalo/Email ngay khi có người hủy trước 4 giờ.</p>
      <form id="waitlist-form" novalidate>
        <div class="form-group">
          <label class="form-label" for="wl-name">Họ và tên <span class="req">*</span></label>
          <input id="wl-name" class="form-control" value="${esc(state.member.name)}" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="wl-phone">Số điện thoại <span class="req">*</span></label>
          <input id="wl-phone" class="form-control" value="${esc(state.member.phone)}" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="wl-email">Email <span class="req">*</span></label>
          <input id="wl-email" class="form-control" value="${esc(state.member.email)}" required />
        </div>
        <div id="wl-error" class="field-error mb-1" hidden></div>
        <button type="submit" class="btn btn-primary btn-block">Đăng ký vào danh sách chờ</button>
      </form>
    `;
    global.PFApp.openModal('Đăng ký danh sách chờ', html, function (modalEl) {
      modalEl.querySelector('#waitlist-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const name = modalEl.querySelector('#wl-name').value.trim();
        const phone = modalEl.querySelector('#wl-phone').value.trim();
        const email = modalEl.querySelector('#wl-email').value.trim();
        const errEl = modalEl.querySelector('#wl-error');
        if (name.length < 2 || !global.PFSecurity.isValidVnPhone(phone) || !global.PFSecurity.isValidEmail(email)) {
          errEl.textContent = 'Vui lòng nhập đầy đủ Họ tên, SĐT Việt Nam hợp lệ và Email.';
          errEl.hidden = false;
          return;
        }
        const res = global.PFStore.joinWaitlist(slotId, name, phone, email);
        if (!res.ok) {
          errEl.textContent = res.error;
          errEl.hidden = false;
          return;
        }
        global.PFApp.closeModal();
        global.PFApp.showToast('Đã thêm bạn vào danh sách chờ (' + res.entry.id + ').', 'green');
      });
    });
  }

  function openFreezeModal() {
    const html = `
      <form id="freeze-form">
        <p class="small muted">Ngày hết hạn gói sẽ được tự động cộng thêm đúng bằng số ngày bảo lưu. Không phát sinh phí.</p>
        <div class="form-group">
          <label class="form-label" for="fr-days">Số ngày bảo lưu (7 – 60 ngày)</label>
          <input id="fr-days" type="number" min="7" max="60" value="14" class="form-control" />
        </div>
        <div class="form-group">
          <label class="form-label" for="fr-reason">Lý do bảo lưu</label>
          <input id="fr-reason" type="text" value="Đi công tác" class="form-control" />
        </div>
        <button type="submit" class="btn btn-primary btn-block">Xác nhận bảo lưu gói</button>
      </form>
    `;
    global.PFApp.openModal('Bảo lưu gói tập', html, function (modalEl) {
      modalEl.querySelector('#freeze-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const days = modalEl.querySelector('#fr-days').value;
        const reason = modalEl.querySelector('#fr-reason').value;
        global.PFStore.freezeMembership(days, reason);
        global.PFApp.closeModal();
        global.PFApp.showToast('Đã bảo lưu gói thành công (' + days + ' ngày).', 'green');
        global.PFApp.renderCurrentPage();
      });
    });
  }

  function openInvoiceModal(orderId) {
    const state = global.PFStore.getState();
    const order = state.orders.find(function (o) { return o.orderId === orderId; });
    if (!order) return;
    const html = `
      <div class="card card--soft">
        <div class="flex-between mb-1">
          <div>
            <h3 class="mb-0">HÓA ĐƠN ĐIỆN TỬ PFITNESS</h3>
            <div class="xs muted">CÔNG TY TNHH PFITNESS VIỆT NAM • MST: 0316868679</div>
          </div>
          <span class="badge badge-available">ĐÃ THANH TOÁN</span>
        </div>
        <hr style="border:0;border-top:1px solid var(--border);margin:12px 0;" />
        <p class="small mb-1"><strong>Mã đơn hàng:</strong> <span class="mono">${esc(order.orderId)}</span></p>
        <p class="small mb-1"><strong>Mã giao dịch cổng thanh toán:</strong> <span class="mono">${esc(order.gatewayTxnId || 'N/A')}</span></p>
        <p class="small mb-1"><strong>Ngày lập:</strong> ${esc(order.createdAt)}</p>
        <p class="small mb-1"><strong>Khách hàng:</strong> ${esc(order.customerName)} (${esc(order.customerEmail)})</p>
        <div class="small mb-1">
          <strong>Chi tiết dịch vụ:</strong>
          ${Array.isArray(order.items) && order.items.length
            ? order.items.map(function (it) { return '<div class="xs">• ' + esc(it.name) + ' × ' + (it.qty || 1) + ' — ' + vnd(it.subtotal || it.unitPrice) + '</div>'; }).join('')
            : esc(order.packageName)}
        </div>
        <p class="small mb-1"><strong>Phương thức:</strong> ${esc(order.method || 'Thẻ')} ${order.cardLast4 ? '(' + esc(order.cardBrand) + ' **** ' + esc(order.cardLast4) + ')' : ''}</p>
        <p class="small mb-2"><strong>Tổng tiền (đã gồm 8% VAT):</strong> <strong style="font-size:1.2rem;">${vnd(order.amount)}</strong></p>
        <p class="xs muted mb-0">Hóa đơn tuân thủ PCI DSS: tuyệt đối không hiển thị số thẻ đầy đủ (PAN) hay mã bảo mật.</p>
      </div>
      <div class="flex-row mt-2">
        <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">In / Lưu PDF hóa đơn</button>
      </div>
    `;
    global.PFApp.openModal('Hóa đơn điện tử — ' + order.orderId, html);
  }

  function openMfaRemoveTokenModal(tokenId) {
    const html = `
      <div class="callout callout--navy">
        <span class="callout__icon">&#128272;</span>
        <div class="small">
          <strong>Bảo vệ tài khoản bằng MFA (Xác thực đa yếu tố):</strong> Thay đổi hoặc xóa phương thức thanh toán đã liên kết yêu cầu nhập mã xác thực 6 chữ số gửi tới ứng dụng/email bảo mật của bạn.
          <div class="xs mt-1">Mã mô phỏng cho bản demo này: <strong class="mono">246810</strong></div>
        </div>
      </div>
      <form id="mfa-token-form">
        <div class="form-group">
          <label class="form-label" for="mfa-code">Nhập mã xác thực MFA tài khoản (không phải OTP ngân hàng)</label>
          <input id="mfa-code" class="form-control mono" type="text" inputmode="numeric" maxlength="6" placeholder="Nhập 246810" required />
          <div id="mfa-err" class="field-error" hidden></div>
        </div>
        <button type="submit" class="btn btn-danger btn-block">Xác nhận xóa phương thức thanh toán</button>
      </form>
    `;
    global.PFApp.openModal('Xác thực MFA trước khi xóa thẻ liên kết', html, function (modalEl) {
      modalEl.querySelector('#mfa-token-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const code = modalEl.querySelector('#mfa-code').value.trim();
        const err = modalEl.querySelector('#mfa-err');
        if (code !== '246810') {
          err.textContent = 'Mã MFA không chính xác. Vui lòng nhập mã demo 246810.';
          err.hidden = false;
          return;
        }
        global.PFStore.removePaymentToken(tokenId);
        global.PFApp.closeModal();
        global.PFApp.showToast('Đã xóa thẻ liên kết và gửi lệnh thu hồi token sang cổng thanh toán.', 'green');
        global.PFApp.renderCurrentPage();
      });
    });
  }

  /* ========================================================================
     EVENT BINDINGS PER PAGE
     ======================================================================== */
  function bindEvents(route, container) {
    // Shared buttons across pages
    container.querySelectorAll('[data-open-auth]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        global.PFApp.openAuthModal(btn.getAttribute('data-open-auth'));
      });
    });

    container.querySelectorAll('[data-add-to-cart]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        const id = btn.getAttribute('data-add-to-cart');
        global.PFApp.requireAuth('thêm gói tập vào giỏ hàng', function () {
          const res = global.PFStore.addToCart(id, 1);
          if (res.ok) {
            global.PFApp.updateNavState();
            global.PFApp.showToast('Đã thêm "' + res.pkg.name + '" vào giỏ hàng! Bấm biểu tượng Giỏ hàng để chọn & thanh toán.', 'green');
            global.PFApp.renderCurrentPage();
          }
        });
      });
    });

    container.querySelectorAll('[data-select-package]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        const id = btn.getAttribute('data-select-package');
        global.PFApp.requireAuth('chọn gói và đặt lịch tập', function () {
          global.PFStore.selectPackage(id);
          global.PFStore.getState().bookingDraft.step = 2;
          global.PFStore.saveState();
          global.PFApp.showToast('Đã chọn gói tập. Hãy chọn khung giờ buổi tập đầu tiên!', 'green');
          global.PFApp.navigate('dat-lich');
        });
      });
    });

    container.querySelectorAll('[data-buy-now]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        const id = btn.getAttribute('data-buy-now');
        global.PFApp.requireAuth('thanh toán gói tập', function () {
          global.PFStore.createOrderForPackageOnly(id);
          ui.lastGatewayMessage = null;
          global.PFApp.navigate('thanh-toan');
        });
      });
    });

    container.querySelectorAll('[data-download-ics]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const bkId = btn.getAttribute('data-download-ics');
        const bk = global.PFStore.getState().bookings.find(function (b) { return b.id === bkId; });
        if (bk) {
          global.PFCalendar.downloadIcsFile(bk);
          global.PFApp.showToast('Đã tải tệp lịch ' + bk.id + '.ics (kèm nhắc trước 24h & 2h).', 'green');
        }
      });
    });

    // HOME EVENTS
    if (route === 'trang-chu') {
      const videoBtn = container.querySelector('#btn-hero-video');
      if (videoBtn) {
        videoBtn.addEventListener('click', function () {
          const modalHtml = `
            <div style="position:relative;border-radius:12px;overflow:hidden;border:2px solid var(--ink);margin-bottom:14px;">
              <img src="assets/pkg-gym-yoga.jpg" alt="Không gian phòng tập PFitness" style="width:100%;aspect-ratio:16/9;object-fit:cover;" />
              <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,33,61,0.15),rgba(20,33,61,0.86));display:flex;flex-direction:column;justify-content:flex-end;padding:18px;color:#fff;">
                <span class="badge badge-recommended" style="width:fit-content;margin-bottom:8px;">VIRTUAL TOUR PFITNESS (MÔ PHỎNG)</span>
                <h3 style="color:#fff;margin:0 0 4px;">Không gian Gym, Yoga &amp; PT 1:1 chuẩn quốc tế — Mở cửa 6:30–22:00</h3>
                <p class="xs mb-0" style="color:#dbe4f3;">Tham quan khu tạ tự do, studio Yoga ngập nắng, phòng đo InBody 770 và quy trình đặt lịch giữ chỗ 10 phút + thanh toán chuyển hướng PCI DSS.</p>
              </div>
            </div>
            <div class="grid grid-3" style="gap:10px;">
              <div class="card card--soft" style="padding:10px;"><strong class="xs">Khu Gym &amp; Functional</strong><div class="xs muted">HLV trực sàn mọi ca</div></div>
              <div class="card card--soft" style="padding:10px;"><strong class="xs">Studio Yoga 10–12 HV</strong><div class="xs muted">Đặt thảm trước, có danh sách chờ</div></div>
              <div class="card card--soft" style="padding:10px;"><strong class="xs">Thanh toán 0 ô nhập thẻ</strong><div class="xs muted">Redirect cổng PCI DSS 4.0.1</div></div>
            </div>
            <div class="flex-row mt-2">
              <button type="button" class="btn btn-primary btn-sm" id="modal-video-trial">Đăng ký gói Trải nghiệm 299k ngay &rarr;</button>
              <a class="btn btn-outline btn-sm" href="#dat-lich" onclick="window.PFApp.closeModal()">Xem lịch trống</a>
            </div>
          `;
          global.PFApp.openModal('Khám phá không gian PFitness & Công nghệ đặt lịch an toàn', modalHtml, function (modalEl) {
            const cta = modalEl.querySelector('#modal-video-trial');
            if (cta) {
              cta.addEventListener('click', function () {
                global.PFApp.closeModal();
                global.PFApp.requireAuth('đăng ký gói Trải nghiệm 299k', function () {
                  global.PFStore.selectPackage('trial-1');
                  global.PFApp.navigate('dat-lich');
                });
              });
            }
          });
        });
      }

      container.querySelectorAll('[data-goto-pkg-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ui.pkgCategory = btn.getAttribute('data-goto-pkg-cat');
          ui.pkgDuration = 'Tất cả';
          global.PFApp.navigate('goi-tap');
        });
      });

      container.querySelectorAll('[data-faq-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = btn.getAttribute('data-faq-toggle');
          const panel = container.querySelector('#faq-panel-' + idx);
          const expanded = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          btn.querySelector('span[aria-hidden]').textContent = expanded ? '+' : '−';
          if (panel) panel.hidden = expanded;
        });
      });

      const hcForm = container.querySelector('#home-consult-form');
      if (hcForm) {
        hcForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const name = container.querySelector('#hc-name').value.trim();
          const phone = container.querySelector('#hc-phone').value.trim();
          const email = container.querySelector('#hc-email').value.trim();
          const goal = container.querySelector('#hc-goal').value;

          const errName = container.querySelector('#hc-err-name');
          const errPhone = container.querySelector('#hc-err-phone');
          const errEmail = container.querySelector('#hc-err-email');
          let valid = true;

          if (name.length < 2) {
            errName.textContent = 'Vui lòng nhập họ tên ít nhất 2 ký tự.';
            errName.hidden = false;
            valid = false;
          } else { errName.hidden = true; }

          if (!global.PFSecurity.isValidVnPhone(phone)) {
            errPhone.textContent = 'Số điện thoại Việt Nam chưa hợp lệ (10 số bắt đầu 03/05/07/08/09).';
            errPhone.hidden = false;
            valid = false;
          } else { errPhone.hidden = true; }

          if (!global.PFSecurity.isValidEmail(email)) {
            errEmail.textContent = 'Địa chỉ email chưa đúng định dạng.';
            errEmail.hidden = false;
            valid = false;
          } else { errEmail.hidden = true; }

          if (!valid) return;

          global.PFApp.requireAuth('đặt lịch tư vấn & đo InBody miễn phí', function () {
            const draft = global.PFStore.getState().bookingDraft;
            draft.service = 'Tư vấn / InBody';
            draft.customerName = name;
            draft.customerPhone = phone;
            draft.customerEmail = email;
            draft.goal = goal;
            draft.step = 2;
            ui.filterService = 'Tư vấn / InBody';
            global.PFStore.saveState();
            global.PFApp.showToast('Đã ghi nhận thông tin! Hãy chọn khung giờ tư vấn & đo InBody miễn phí.', 'green');
            global.PFApp.navigate('dat-lich');
          });
        });
      }
    }

    // PACKAGES EVENTS
    if (route === 'goi-tap') {
      container.querySelectorAll('[data-pkg-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ui.pkgCategory = btn.getAttribute('data-pkg-cat');
          global.PFApp.renderCurrentPage();
        });
      });
      container.querySelectorAll('[data-pkg-dur]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ui.pkgDuration = btn.getAttribute('data-pkg-dur');
          global.PFApp.renderCurrentPage();
        });
      });
      const resetBtn = container.querySelector('#pkg-reset-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          ui.pkgCategory = 'Tất cả';
          ui.pkgDuration = 'Tất cả';
          global.PFApp.renderCurrentPage();
        });
      }
      container.querySelectorAll('[data-toggle-compare]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          const res = global.PFStore.toggleComparePackage(chk.getAttribute('data-toggle-compare'));
          if (!res.ok) {
            chk.checked = false;
            global.PFApp.showToast(res.error, 'red');
          } else {
            global.PFApp.renderCurrentPage();
          }
        });
      });
      const openCmp = container.querySelector('#btn-open-compare');
      if (openCmp) openCmp.addEventListener('click', openCompareModal);
      const clrCmp = container.querySelector('#btn-clear-compare');
      if (clrCmp) {
        clrCmp.addEventListener('click', function () {
          global.PFStore.getState().compareIds = [];
          global.PFStore.saveState();
          global.PFApp.renderCurrentPage();
        });
      }
    }

    // BOOKING EVENTS
    if (route === 'dat-lich') {
      const draft = global.PFStore.getState().bookingDraft;

      container.querySelectorAll('[data-goto-booking-step]').forEach(function (el) {
        el.addEventListener('click', function () {
          const target = Number(el.getAttribute('data-goto-booking-step'));
          if (target <= draft.step || (target === 2) || (target === 3 && draft.slotId)) {
            draft.step = target;
            global.PFStore.saveState();
            global.PFApp.renderCurrentPage();
          }
        });
      });

      container.querySelectorAll('[data-pick-booking-service]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          draft.service = btn.getAttribute('data-pick-booking-service');
          ui.filterService = draft.service;
          global.PFStore.saveState();
          global.PFApp.renderCurrentPage();
        });
      });

      const pkgSel = container.querySelector('#booking-pkg-select');
      if (pkgSel) {
        pkgSel.addEventListener('change', function () {
          draft.packageId = pkgSel.value;
          global.PFStore.getState().selectedPackageId = pkgSel.value;
          global.PFStore.saveState();
        });
      }

      container.querySelectorAll('[data-booking-next]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          draft.step = Number(btn.getAttribute('data-booking-next'));
          global.PFStore.saveState();
          global.PFApp.renderCurrentPage();
        });
      });

      container.querySelectorAll('[data-booking-prev]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          draft.step = Number(btn.getAttribute('data-booking-prev'));
          global.PFStore.saveState();
          global.PFApp.renderCurrentPage();
        });
      });

      container.querySelectorAll('[data-sched-view]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ui.scheduleView = btn.getAttribute('data-sched-view');
          global.PFApp.renderCurrentPage();
        });
      });

      container.querySelectorAll('[data-pick-day]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ui.selectedDayIso = btn.getAttribute('data-pick-day');
          global.PFApp.renderCurrentPage();
        });
      });

      const fSvc = container.querySelector('#sched-filter-service');
      if (fSvc) {
        fSvc.addEventListener('change', function () {
          ui.filterService = fSvc.value;
          global.PFApp.renderCurrentPage();
        });
      }
      const fTr = container.querySelector('#sched-filter-trainer');
      if (fTr) {
        fTr.addEventListener('change', function () {
          ui.filterTrainer = fTr.value;
          global.PFApp.renderCurrentPage();
        });
      }

      container.querySelectorAll('[data-hold-slot]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const res = global.PFStore.holdSlot(btn.getAttribute('data-hold-slot'));
          if (!res.ok) {
            global.PFApp.showToast(res.error, 'red');
          } else {
            global.PFApp.showToast('Đã giữ chỗ thành công trong 10 phút! Hoàn tất đặt lịch trước khi hết giờ.', 'green');
            global.PFApp.renderCurrentPage();
          }
        });
      });

      container.querySelectorAll('[data-open-waitlist]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openWaitlistModal(btn.getAttribute('data-open-waitlist'));
        });
      });

      const step3Form = container.querySelector('#booking-step3-form');
      if (step3Form) {
        step3Form.addEventListener('submit', function (e) {
          e.preventDefault();
          const name = container.querySelector('#bk-name').value.trim();
          const phone = container.querySelector('#bk-phone').value.trim();
          const email = container.querySelector('#bk-email').value.trim();
          const goal = container.querySelector('#bk-goal').value;
          const healthNote = container.querySelector('#bk-health').value.trim();
          const healthConsent = container.querySelector('#bk-health-consent').checked;
          const channels = Array.from(container.querySelectorAll('input[name="bk-reminder"]:checked')).map(function (c) { return c.value; });

          const errs = {};
          if (name.length < 2) errs.customerName = 'Họ tên phải từ 2 ký tự trở lên.';
          if (!global.PFSecurity.isValidVnPhone(phone)) errs.customerPhone = 'Số điện thoại không đúng định dạng Việt Nam (VD: 0912345678).';
          if (!global.PFSecurity.isValidEmail(email)) errs.customerEmail = 'Email không hợp lệ (VD: ten@domain.vn).';
          if (channels.length === 0) errs.reminderChannels = 'Vui lòng chọn ít nhất 1 kênh nhắc lịch (Email, SMS hoặc Zalo).';
          if (healthNote.length > 0 && !healthConsent) {
            errs.healthConsent = 'Bạn đã nhập thông tin sức khỏe. Vui lòng tích ô đồng ý riêng hoặc xóa ghi chú sức khỏe để bỏ qua.';
          }

          // Duplicate booking check right here
          const slotInfo = draft.slotId ? global.PFStore.getSlotAvailability(draft.slotId) : null;
          if (slotInfo) {
            const dup = global.PFStore.findDuplicateBooking(
              slotInfo.slot.dateIso,
              slotInfo.slot.start,
              slotInfo.slot.end,
              phone,
              email,
              draft.reschedulingBookingId
            );
            if (dup) {
              errs.duplicate = 'Bạn đã có lịch "' + dup.title + '" vào ' + dup.timeRange + ' ngày ' + dup.shortDate + ' (Mã ' + dup.id + '). Vui lòng chọn khung giờ khác hoặc đổi lịch cũ.';
            }
          }

          draft.customerName = name;
          draft.customerPhone = phone;
          draft.customerEmail = email;
          draft.goal = goal;
          draft.reminderChannels = channels;
          draft.healthNote = healthNote;
          draft.healthConsent = healthConsent;
          ui.bookingErrors = errs;

          if (Object.keys(errs).length > 0) {
            global.PFStore.saveState();
            global.PFApp.renderCurrentPage();
            global.PFApp.showToast('Vui lòng kiểm tra các trường báo lỗi màu đỏ.', 'red');
            return;
          }

          draft.step = 4;
          global.PFStore.saveState();
          global.PFApp.renderCurrentPage();
        });
      }

      const confirmBtn = container.querySelector('#btn-confirm-booking');
      if (confirmBtn) {
        confirmBtn.addEventListener('click', function () {
          const res = global.PFStore.confirmBookingAndCreateOrder(draft);
          if (!res.ok) {
            global.PFApp.showToast(res.error, 'red');
            if (res.duplicate) {
              ui.bookingErrors = { duplicate: res.error };
              draft.step = 3;
              global.PFStore.saveState();
              global.PFApp.renderCurrentPage();
            }
            return;
          }

          ui.lastBookingConfirmedId = res.booking.id;
          draft.step = 1;
          global.PFStore.saveState();

          if (res.rescheduled) {
            global.PFApp.showToast('Đã đổi lịch thành công sang khung giờ mới!', 'green');
            global.PFApp.navigate('tai-khoan');
          } else if (res.order) {
            ui.lastGatewayMessage = null;
            global.PFApp.showToast('Đã tạo lịch ' + res.booking.id + '. Hoàn tất thanh toán để kích hoạt gói!', 'green');
            global.PFApp.navigate('thanh-toan');
          } else {
            global.PFApp.showToast('Đặt lịch tư vấn & đo InBody miễn phí thành công!', 'green');
            global.PFApp.renderCurrentPage();
          }
        });
      }
    }

    // CHECKOUT EVENTS
    if (route === 'thanh-toan') {
      container.querySelectorAll('input[name="pay-method"]').forEach(function (radio) {
        radio.addEventListener('change', function () {
          ui.checkoutMethod = radio.value;
          if (ui.checkoutMethod !== 'card-redirect' && ui.checkoutMethod !== 'momo' && ui.checkoutMethod !== 'member-card-token') {
            ui.checkoutAutoRenew = false;
          }
          global.PFApp.renderCurrentPage();
        });
      });

      container.querySelectorAll('input[name="member-token-pick"]').forEach(function (radio) {
        radio.addEventListener('change', function () {
          ui.selectedTokenId = radio.value;
          global.PFApp.renderCurrentPage();
        });
      });

      const openCartFromCo = container.querySelector('#btn-open-cart-from-checkout');
      if (openCartFromCo) {
        openCartFromCo.addEventListener('click', function () {
          global.PFApp.openCartModal();
        });
      }

      const cancelDraftBtn = container.querySelector('#btn-cancel-draft-order');
      if (cancelDraftBtn) {
        cancelDraftBtn.addEventListener('click', function () {
          const st = global.PFStore.getState();
          const cur = st.orders.find(function (o) { return o.orderId === st.activeOrderId; });
          if (cur && cur.status === 'PENDING') {
            cur.status = 'CANCELLED';
          }
          st.activeOrderId = null;
          ui.lastGatewayMessage = null;
          global.PFStore.saveState();
          global.PFApp.showToast('Đã hủy đơn chờ thanh toán.', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      container.querySelectorAll('[data-co-cart-toggle]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          global.PFStore.toggleCartItemSelected(chk.getAttribute('data-co-cart-toggle'), chk.checked);
          global.PFApp.updateNavState();
          global.PFApp.renderCurrentPage();
        });
      });

      const syncCartBtn = container.querySelector('#btn-sync-cart-order');
      if (syncCartBtn) {
        syncCartBtn.addEventListener('click', function () {
          const res = global.PFStore.createOrderFromSelectedCart();
          if (!res.ok) {
            global.PFApp.showToast(res.error, 'red');
            return;
          }
          ui.lastGatewayMessage = null;
          global.PFApp.showToast('Đã cập nhật đơn ' + res.order.orderId + ' & mã VietQR theo giỏ hàng!', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      container.querySelectorAll('[data-view-invoice]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openInvoiceModal(btn.getAttribute('data-view-invoice'));
        });
      });

      container.querySelectorAll('[data-resume-order]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.PFStore.getState().activeOrderId = btn.getAttribute('data-resume-order');
          global.PFStore.saveState();
          ui.lastGatewayMessage = null;
          global.PFApp.renderCurrentPage();
        });
      });

      container.querySelectorAll('[data-reorder-to-cart]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const oid = btn.getAttribute('data-reorder-to-cart');
          const ord = global.PFStore.getState().orders.find(function (o) { return o.orderId === oid; });
          if (!ord) return;
          const items = Array.isArray(ord.items) && ord.items.length ? ord.items : [{ packageId: ord.packageId, qty: 1 }];
          items.forEach(function (it) {
            global.PFStore.addToCart(it.packageId, it.qty || 1);
          });
          global.PFApp.updateNavState();
          global.PFApp.showToast('Đã thêm lại các gói của đơn ' + oid + ' vào giỏ hàng!', 'green');
          global.PFApp.openCartModal();
        });
      });

      const toggleQrCfg = container.querySelector('#btn-toggle-qr-config');
      if (toggleQrCfg) {
        toggleQrCfg.addEventListener('click', function () {
          ui.showQrBankConfig = !ui.showQrBankConfig;
          global.PFApp.renderCurrentPage();
        });
      }

      const saveQrCfg = container.querySelector('#btn-save-qr-config');
      if (saveQrCfg) {
        saveQrCfg.addEventListener('click', function () {
          const bankCode = container.querySelector('#qr-cfg-bank').value;
          const accountNo = container.querySelector('#qr-cfg-acc').value.trim();
          const accountName = container.querySelector('#qr-cfg-name').value.trim();
          if (accountNo.length < 5) {
            global.PFApp.showToast('Vui lòng nhập số tài khoản hợp lệ (tối thiểu 5 ký tự).', 'red');
            return;
          }
          global.PFVietQR.saveMerchantConfig({ bankCode: bankCode, accountNo: accountNo, accountName: accountName });
          ui.showQrBankConfig = false;
          global.PFApp.showToast('Đã cập nhật mã VietQR thật theo tài khoản mới!', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      container.querySelectorAll('[data-copy-text]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const val = btn.getAttribute('data-copy-text');
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(val).then(function () {
              global.PFApp.showToast('Đã sao chép: ' + val, 'green');
            });
          } else {
            global.PFApp.showToast('Nội dung: ' + val, 'green');
          }
        });
      });

      const autoRenewChk = container.querySelector('#chk-auto-renew');
      if (autoRenewChk) {
        autoRenewChk.addEventListener('change', function () {
          ui.checkoutAutoRenew = autoRenewChk.checked;
          global.PFApp.renderCurrentPage();
        });
      }

      const pkgSwitch = container.querySelector('#checkout-pkg-switch');
      if (pkgSwitch) {
        pkgSwitch.addEventListener('change', function () {
          global.PFStore.createOrderForPackageOnly(pkgSwitch.value);
          ui.lastGatewayMessage = null;
          global.PFApp.renderCurrentPage();
        });
      }

      ['#btn-new-checkout-order', '#btn-create-order-from-pkg'].forEach(function (sel) {
        const el = container.querySelector(sel);
        if (el) {
          el.addEventListener('click', function () {
            const st = global.PFStore.getState();
            global.PFStore.createOrderForPackageOnly(st.selectedPackageId || 'gym-yoga-12');
            ui.lastGatewayMessage = null;
            global.PFApp.renderCurrentPage();
          });
        }
      });

      const proceedBtn = container.querySelector('#btn-proceed-payment');
      if (proceedBtn) {
        proceedBtn.addEventListener('click', function () {
          const state = global.PFStore.getState();
          let order = state.orders.find(function (o) { return o.orderId === state.activeOrderId; });
          if (!order || order.status === 'PAID' || order.status === 'PROCESSING') {
            order = global.PFStore.createOrderForPackageOnly(state.selectedPackageId || 'gym-yoga-12');
          }

          const linkedTokens = Array.isArray(state.paymentTokens) ? state.paymentTokens : [];
          const activeToken = linkedTokens.find(function (t) { return t.id === ui.selectedTokenId; }) || linkedTokens[0] || null;

          if (ui.checkoutMethod === 'member-card-token' && !activeToken) {
            global.PFApp.showToast('Thẻ hội viên chưa có thẻ liên kết (Token). Hãy chọn Thẻ nội địa/quốc tế (Redirect) để liên kết mới.', 'red');
            return;
          }

          const methodLabels = {
            'member-card-token': 'Thẻ hội viên PFitness (' + (activeToken ? activeToken.brand + ' **** ' + activeToken.last4 : 'Token') + ')',
            'card-redirect': 'Thẻ nội địa/quốc tế (Redirect PCI DSS)',
            momo: 'Ví điện tử MoMo (Redirect)',
            vietqr: 'Chuyển khoản nhanh VietQR 24/7',
            counter: 'Thanh toán tại quầy PFitness'
          };

          global.PFStore.updateOrderBeforeGateway(order.orderId, methodLabels[ui.checkoutMethod], ui.checkoutAutoRenew);

          if (ui.checkoutMethod === 'counter') {
            global.PFStore.markCounterOrderConfirmed(order.orderId);
            ui.lastGatewayMessage = {
              type: 'success',
              title: 'Đã lưu vào Lịch sử đặt hàng — Trả tại quầy (' + order.orderId + ')',
              body: 'Vui lòng mang mã đơn đến quầy lễ tân PFitness trong vòng 24 giờ (6:30–22:00, T2–T7) để hoàn tất thanh toán qua tiền mặt hoặc máy POS.'
            };
            global.PFApp.renderCurrentPage();
            return;
          }

          // REAL REDIRECT to payment gateway page (zero card inputs on PFitness!)
          const params = new URLSearchParams({
            orderId: order.orderId,
            amount: String(order.amount),
            packageName: order.packageName,
            method: ui.checkoutMethod,
            autoRenew: ui.checkoutAutoRenew ? '1' : '0',
            memberId: state.member.id || '',
            memberName: state.member.name || '',
            cardBrand: activeToken ? activeToken.brand : '',
            cardLast4: activeToken ? activeToken.last4 : '',
            tokenEnc: activeToken ? activeToken.tokenEncrypted : ''
          });
          global.location.href = 'gateway-sim.html?' + params.toString();
        });
      }

      // Delayed IPN simulation (for PROCESSING orders)
      container.querySelectorAll('[data-sim-delayed-ipn]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const oid = btn.getAttribute('data-sim-delayed-ipn');
          const order = global.PFStore.getState().orders.find(function (o) { return o.orderId === oid; });
          if (!order) return;
          const eventId = 'EVT-DELAYED-' + Date.now();
          const sig = global.PFSecurity.computeSimulatedSignature(order.orderId, 'PAID', order.amount, eventId);
          const res = global.PFStore.processSimulatedWebhook({
            orderId: order.orderId,
            status: 'PAID',
            amount: order.amount,
            eventId: eventId,
            signature: sig,
            gatewayTxnId: 'TXN-IPN-' + Date.now().toString().slice(-6),
            cardBrand: 'Visa',
            cardLast4: '4242'
          });
          ui.lastGatewayMessage = {
            type: res.ok ? 'success' : 'error',
            title: 'Đã nhận IPN trễ có chữ ký số hợp lệ',
            body: res.message + ' Gói tập đã được kích hoạt an toàn.'
          };
          global.PFApp.renderCurrentPage();
        });
      });

      // Duplicate webhook idempotency test
      container.querySelectorAll('[data-sim-dup-webhook]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const oid = btn.getAttribute('data-sim-dup-webhook');
          const order = global.PFStore.getState().orders.find(function (o) { return o.orderId === oid; });
          if (!order || !order.lastEventId) return;
          const sig = global.PFSecurity.computeSimulatedSignature(order.orderId, order.status, order.amount, order.lastEventId);
          const res = global.PFStore.processSimulatedWebhook({
            orderId: order.orderId,
            status: order.status,
            amount: order.amount,
            eventId: order.lastEventId, // Same eventId replayed!
            signature: sig
          });
          ui.lastGatewayMessage = {
            type: 'info',
            title: 'Kiểm thử Webhook gửi lặp: Đã chặn trùng (Idempotency)',
            body: res.message + ' Số lần xử lý đơn vẫn giữ nguyên là ' + order.webhookCount + '.'
          };
          global.PFApp.showToast('Chống xử lý trùng webhook hoạt động chính xác!', 'green');
          global.PFApp.renderCurrentPage();
        });
      });

      // Spoofed webhook signature test
      container.querySelectorAll('[data-sim-spoof-webhook]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const oid = btn.getAttribute('data-sim-spoof-webhook');
          const order = global.PFStore.getState().orders.find(function (o) { return o.orderId === oid; });
          if (!order) return;
          const res = global.PFStore.processSimulatedWebhook({
            orderId: order.orderId,
            status: 'PAID',
            amount: order.amount,
            eventId: 'EVT-FAKE-' + Date.now(),
            signature: 'sig_gia_mao_khong_hop_le'
          });
          ui.lastGatewayMessage = {
            type: 'error',
            title: 'Kiểm thử giả mạo Webhook: Đã từ chối',
            body: res.message
          };
          global.PFApp.showToast('Đã chặn webhook giả mạo sai chữ ký!', 'green');
          global.PFApp.renderCurrentPage();
        });
      });
    }

    // ACCOUNT EVENTS
    if (route === 'tai-khoan') {
      container.querySelectorAll('[data-acc-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ui.accountTab = btn.getAttribute('data-acc-tab');
          global.PFApp.renderCurrentPage();
        });
      });

      const resetDemo = container.querySelector('#btn-reset-demo');
      if (resetDemo) {
        resetDemo.addEventListener('click', function () {
          global.PFStore.resetDemoState();
          global.PFApp.showToast('Đã khôi phục dữ liệu mẫu ban đầu.', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      const toggleAuto = container.querySelector('#btn-toggle-autorenew');
      if (toggleAuto) {
        toggleAuto.addEventListener('click', function () {
          const curr = global.PFStore.getState().membership.autoRenew;
          global.PFStore.toggleAutoRenew(!curr);
          global.PFApp.showToast(!curr ? 'Đã bật tự động gia hạn.' : 'Đã hủy tự động gia hạn ngay lập tức — không mất phí.', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      const openFreeze = container.querySelector('#btn-open-freeze');
      if (openFreeze) openFreeze.addEventListener('click', openFreezeModal);

      const unfreeze = container.querySelector('#btn-unfreeze');
      if (unfreeze) {
        unfreeze.addEventListener('click', function () {
          global.PFStore.unfreezeMembership();
          global.PFApp.showToast('Đã mở lại gói tập thành công.', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      const simFail = container.querySelector('#btn-sim-recurring-fail');
      if (simFail) {
        simFail.addEventListener('click', function () {
          global.PFStore.simulateRecurringFailure();
          global.PFApp.showToast('Đã mô phỏng sự cố trừ tiền định kỳ thất bại & kích hoạt ân hạn 7 ngày.', 'red');
          global.PFApp.renderCurrentPage();
        });
      }

      const resolveGrace = container.querySelector('#btn-resolve-grace');
      if (resolveGrace) {
        resolveGrace.addEventListener('click', function () {
          global.PFStore.resolveRecurringFailure();
          global.PFApp.showToast('Đã cập nhật thẻ qua redirect cổng thanh toán. Gói hoạt động bình thường!', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      container.querySelectorAll('[data-member-reminder]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          const st = global.PFStore.getState();
          const vals = Array.from(container.querySelectorAll('[data-member-reminder]:checked')).map(function (c) { return c.getAttribute('data-member-reminder'); });
          st.member.reminderChannels = vals.length ? vals : ['Email'];
          global.PFStore.saveState();
          global.PFApp.showToast('Đã cập nhật kênh nhắc lịch: ' + st.member.reminderChannels.join(', '), 'green');
        });
      });

      container.querySelectorAll('[data-cancel-bk]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const res = global.PFStore.cancelBooking(btn.getAttribute('data-cancel-bk'));
          if (res.ok) {
            global.PFApp.showToast(res.booking.cancelNote, res.freeCancel ? 'green' : 'red');
            global.PFApp.renderCurrentPage();
          }
        });
      });

      container.querySelectorAll('[data-reschedule-bk]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const bkId = btn.getAttribute('data-reschedule-bk');
          const st = global.PFStore.getState();
          const bk = st.bookings.find(function (b) { return b.id === bkId; });
          if (!bk) return;
          st.bookingDraft.reschedulingBookingId = bk.id;
          st.bookingDraft.service = bk.service;
          st.bookingDraft.step = 2;
          ui.filterService = bk.service;
          global.PFStore.saveState();
          global.PFApp.showToast('Chọn khung giờ mới để đổi lịch cho mã ' + bk.id, 'green');
          global.PFApp.navigate('dat-lich');
        });
      });

      container.querySelectorAll('[data-view-invoice]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openInvoiceModal(btn.getAttribute('data-view-invoice'));
        });
      });

      container.querySelectorAll('[data-resume-order]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.PFStore.getState().activeOrderId = btn.getAttribute('data-resume-order');
          global.PFStore.saveState();
          ui.lastGatewayMessage = null;
          global.PFApp.navigate('thanh-toan');
        });
      });

      container.querySelectorAll('[data-remove-token]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openMfaRemoveTokenModal(btn.getAttribute('data-remove-token'));
        });
      });
    }

    // ADVISOR EVENTS
    if (route === 'tu-van') {
      const ans = ui.advisorAnswers;

      container.querySelectorAll('[data-adv-step]').forEach(function (el) {
        el.addEventListener('click', function () {
          ui.advisorStep = Number(el.getAttribute('data-adv-step'));
          global.PFApp.renderCurrentPage();
        });
      });

      container.querySelectorAll('input[name="adv-goal"]').forEach(function (r) {
        r.addEventListener('change', function () { ans.goal = r.value; global.PFApp.renderCurrentPage(); });
      });
      container.querySelectorAll('input[name="adv-level"]').forEach(function (r) {
        r.addEventListener('change', function () { ans.level = r.value; global.PFApp.renderCurrentPage(); });
      });
      container.querySelectorAll('input[name="adv-budget"]').forEach(function (r) {
        r.addEventListener('change', function () { ans.budget = r.value; global.PFApp.renderCurrentPage(); });
      });
      const sessSel = container.querySelector('#adv-sessions');
      if (sessSel) sessSel.addEventListener('change', function () { ans.sessionsPerWeek = sessSel.value; });
      const timeSel = container.querySelector('#adv-time');
      if (timeSel) timeSel.addEventListener('change', function () { ans.preferredTime = timeSel.value; });

      container.querySelectorAll('[data-adv-next]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ui.advisorStep = Number(btn.getAttribute('data-adv-next'));
          global.PFApp.renderCurrentPage();
        });
      });

      const skipHealth = container.querySelector('#btn-adv-skip-health');
      if (skipHealth) {
        skipHealth.addEventListener('click', function () {
          ans.healthConditions = [];
          ans.healthDetail = '';
          ans.healthConsent = false;
          global.PFStore.getState().advisorResult = computeAdvisorRecommendation(ans);
          global.PFStore.saveState();
          global.PFApp.showToast('Đã tạo gợi ý liệu trình (không lưu dữ liệu sức khỏe).', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      const submitAdv = container.querySelector('#btn-adv-submit');
      if (submitAdv) {
        submitAdv.addEventListener('click', function () {
          const conds = Array.from(container.querySelectorAll('input[name="adv-health-cond"]:checked')).map(function (c) { return c.value; });
          const detail = container.querySelector('#adv-health-detail').value.trim();
          const consent = container.querySelector('#adv-health-consent').checked;

          if ((conds.length > 0 || detail.length > 0) && !consent) {
            global.PFApp.showToast('Vui lòng tích ô đồng ý riêng nếu bạn muốn cung cấp thông tin sức khỏe, hoặc nhấn "Bỏ qua sức khỏe".', 'red');
            return;
          }
          ans.healthConditions = conds;
          ans.healthDetail = detail;
          ans.healthConsent = consent;
          global.PFStore.getState().advisorResult = computeAdvisorRecommendation(ans);
          global.PFStore.saveState();
          global.PFApp.showToast('Đã hoàn tất phân tích & gợi ý liệu trình!', 'green');
          global.PFApp.renderCurrentPage();
        });
      }

      const bookConsult = container.querySelector('#btn-book-inbody-consult');
      if (bookConsult) {
        bookConsult.addEventListener('click', function () {
          global.PFApp.requireAuth('đặt buổi tư vấn & đo InBody miễn phí', function () {
            const st = global.PFStore.getState();
            st.bookingDraft.service = 'Tư vấn / InBody';
            st.bookingDraft.step = 2;
            ui.filterService = 'Tư vấn / InBody';
            global.PFStore.saveState();
            global.PFApp.navigate('dat-lich');
          });
        });
      }
    }

    // SUPPORT EVENTS
    if (route === 'ho-tro') {
      container.querySelectorAll('[data-support-chat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.PFChat.openAndTriggerQuick(btn.getAttribute('data-support-chat'));
        });
      });

      const testMask = container.querySelector('#btn-test-chat-mask');
      if (testMask) {
        testMask.addEventListener('click', function () {
          global.PFChat.openChat();
          global.PFChat.sendUserMessage('Thẻ của tôi là 4111 1111 1111 1111, CVV 789, OTP 482910 nhờ kiểm tra giúp');
        });
      }
    }
  }

  function setLastGatewayMessage(msg) {
    ui.lastGatewayMessage = msg;
  }

  global.PFPages = {
    render: function (route) {
      const state = global.PFStore.getState();
      const authed = Boolean(state.auth && state.auth.isAuthenticated);
      if (!authed && route === 'dat-lich') {
        return renderAuthGatePage('Lịch trống & Đặt lịch', 'đặt lịch tập luyện & giữ chỗ 10 phút');
      }
      if (!authed && route === 'thanh-toan') {
        return renderAuthGatePage('Thanh toán', 'thanh toán gói tập qua VietQR / Cổng PCI DSS');
      }
      if (!authed && route === 'tai-khoan') {
        return renderAuthGatePage('Tài khoản hội viên', 'quản lý gói tập, lịch sử giao dịch & hóa đơn');
      }
      switch (route) {
        case 'goi-tap': return renderPackages();
        case 'dat-lich': return renderBooking();
        case 'thanh-toan': return renderCheckout();
        case 'tai-khoan': return renderAccount();
        case 'tu-van': return renderAdvisor();
        case 'ho-tro': return renderSupport();
        case 'bao-mat': return renderSecurity();
        case 'trang-chu':
        default: return renderHome();
      }
    },
    bindEvents: bindEvents,
    setLastGatewayMessage: setLastGatewayMessage
  };
})(window);
