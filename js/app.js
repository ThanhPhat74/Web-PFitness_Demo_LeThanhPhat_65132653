/* ==========================================================================
   PFitness — Main App Router, Hold Countdown Timer, Modal & Gateway Return
   ========================================================================== */

(function (global) {
  'use strict';

  const VALID_ROUTES = [
    'trang-chu',
    'goi-tap',
    'dat-lich',
    'thanh-toan',
    'tai-khoan',
    'tu-van',
    'ho-tro',
    'bao-mat'
  ];

  const PROTECTED_ROUTES = ['dat-lich', 'thanh-toan', 'tai-khoan'];

  const ROUTE_LABELS = {
    'dat-lich': 'đặt lịch tập luyện',
    'thanh-toan': 'thanh toán gói tập',
    'tai-khoan': 'quản lý tài khoản hội viên'
  };

  let currentRoute = 'trang-chu';
  let lastFocusedEl = null;
  let pendingAfterAuth = null;

  function isAuthenticated() {
    const st = global.PFStore.getState();
    return Boolean(st.auth && st.auth.isAuthenticated);
  }

  function requireAuth(actionLabel, onAuthorized) {
    if (isAuthenticated()) {
      if (typeof onAuthorized === 'function') onAuthorized();
      return true;
    }
    pendingAfterAuth = typeof onAuthorized === 'function' ? onAuthorized : null;
    showToast('Vui lòng đăng ký tài khoản hoặc đăng nhập để ' + (actionLabel || 'tiếp tục') + '.', 'red');
    openAuthModal('register', actionLabel);
    return false;
  }

  function parseHash() {
    const raw = (global.location.hash || '#trang-chu').slice(1);
    const parts = raw.split('?');
    const route = VALID_ROUTES.indexOf(parts[0]) !== -1 ? parts[0] : 'trang-chu';
    const params = new URLSearchParams(parts[1] || '');
    return { route: route, params: params };
  }

  function showToast(message, variant) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast' + (variant ? ' toast--' + variant : '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 4400);
  }

  function openModal(title, html, onReady) {
    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;

    lastFocusedEl = document.activeElement;
    titleEl.textContent = title;
    bodyEl.innerHTML = html;
    backdrop.hidden = false;
    backdrop.classList.add('is-open');

    if (typeof onReady === 'function') {
      onReady(backdrop);
    }
    const closeBtn = document.getElementById('modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function updateHoldStrip() {
    const expired = global.PFStore.checkHoldExpiration();
    if (expired) {
      showToast('Phiên giữ chỗ 10 phút đã hết hạn và chỗ đã được nhả lại lịch.', 'red');
      if (currentRoute === 'dat-lich') renderCurrentPage();
    }

    const hold = global.PFStore.getState().slotHold;
    const strip = document.getElementById('hold-strip');
    const desc = document.getElementById('hold-strip-desc');
    const timer = document.getElementById('hold-strip-timer');
    if (!strip || !desc || !timer) return;

    if (!hold) {
      strip.hidden = true;
      return;
    }

    const remainingSec = Math.max(0, Math.ceil((hold.expiresAt - Date.now()) / 1000));
    strip.hidden = false;
    desc.textContent = hold.title + ' (' + hold.dayLabel + ' ' + hold.shortDate + ', ' + hold.timeRange + ')';
    timer.textContent = global.PFSecurity.formatCountdown(remainingSec);
  }

  function renderAuthNavSlot() {
    const slot = document.getElementById('nav-auth-slot');
    if (!slot) return;
    const state = global.PFStore.getState();
    const esc = global.PFSecurity.escapeHtml;

    if (state.auth && state.auth.isAuthenticated) {
      const parts = String(state.member.name || 'HV').trim().split(/\s+/);
      const shortName = parts.slice(-2).join(' ');
      const initials = (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
      slot.innerHTML =
        '<a class="nav-user-pill" href="#tai-khoan" title="Tài khoản của ' + esc(state.member.name) + '">' +
          '<span class="nav-user-avatar" aria-hidden="true">' + esc(initials) + '</span>' +
          '<span>' + esc(shortName) + '</span>' +
        '</a>' +
        '<button type="button" class="btn btn-outline btn-sm" id="nav-btn-logout" style="padding:5px 9px;font-size:0.76rem;">Đăng xuất</button>';

      const logoutBtn = slot.querySelector('#nav-btn-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          global.PFStore.logoutUser();
          showToast('Bạn đã đăng xuất khỏi tài khoản PFitness.', 'green');
          renderCurrentPage();
        });
      }
    } else {
      slot.innerHTML =
        '<button type="button" class="btn btn-outline btn-sm" id="nav-btn-login" style="padding:6px 10px;font-size:0.78rem;">Đăng nhập</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="nav-btn-register" style="padding:6px 10px;font-size:0.78rem;">Đăng ký mới</button>';

      const loginBtn = slot.querySelector('#nav-btn-login');
      const regBtn = slot.querySelector('#nav-btn-register');
      if (loginBtn) loginBtn.addEventListener('click', function () { openAuthModal('login'); });
      if (regBtn) regBtn.addEventListener('click', function () { openAuthModal('register'); });
    }
  }

  function openAuthModal(defaultTab, reasonLabel) {
    let activeTab = defaultTab === 'login' ? 'login' : 'register';
    const esc = global.PFSecurity.escapeHtml;

    function completeAuthSuccess(toastMsg, fallbackRoute) {
      closeModal();
      showToast(toastMsg, 'green');
      const nextAction = pendingAfterAuth;
      pendingAfterAuth = null;
      if (typeof nextAction === 'function') {
        nextAction();
      } else if (fallbackRoute) {
        navigate(fallbackRoute);
      } else {
        renderCurrentPage();
      }
    }

    function renderModalContent() {
      const reasonBanner = reasonLabel
        ? '<div class="callout callout--amber mb-2"><span class="callout__icon">&#128274;</span><div class="xs"><strong>Yêu cầu tài khoản hội viên:</strong> Vui lòng <strong>đăng ký tài khoản mới</strong> (hoặc đăng nhập) để ' + esc(reasonLabel) + '.</div></div>'
        : '';

      const html = `
        ${reasonBanner}
        <div class="tabs" role="tablist" style="margin-bottom:16px;">
          <button type="button" role="tab" aria-selected="${activeTab === 'register'}" class="tab-btn ${activeTab === 'register' ? 'is-active' : ''}" data-auth-tab="register">Đăng ký người mới bắt đầu</button>
          <button type="button" role="tab" aria-selected="${activeTab === 'login'}" class="tab-btn ${activeTab === 'login' ? 'is-active' : ''}" data-auth-tab="login">Đăng nhập hội viên</button>
        </div>

        ${activeTab === 'login' ? `
          <form id="auth-login-form" novalidate>
            <div class="callout callout--navy mb-2">
              <span class="callout__icon">&#128274;</span>
              <div class="xs">
                <strong>Bảo vệ chống chiếm tài khoản:</strong> Tự động khóa tạm 60 giây nếu nhập sai mật khẩu 5 lần liên tiếp.
                <div class="mt-1">Tài khoản mẫu: <strong class="mono">thanhphat@pfitness-demo.vn</strong> / <strong class="mono">PFitness@2026</strong></div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="auth-login-id">Email hoặc Số điện thoại <span class="req">*</span></label>
              <input id="auth-login-id" class="form-control" type="text" placeholder="ban@email.com hoặc 09xxxxxxxx" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="auth-login-pw">Mật khẩu <span class="req">*</span></label>
              <input id="auth-login-pw" class="form-control" type="password" placeholder="Nhập mật khẩu..." required />
            </div>
            <div id="auth-login-err" class="field-error mb-2" hidden></div>
            <button type="submit" class="btn btn-primary btn-block">Đăng nhập ngay</button>
            <div class="flex-between mt-2">
              <button type="button" class="btn btn-outline btn-sm" id="btn-auth-demo-login">Đăng nhập nhanh tài khoản mẫu</button>
              <button type="button" class="btn btn-ghost btn-sm" data-auth-tab="register">Chưa có tài khoản? Đăng ký mới &rarr;</button>
            </div>
          </form>
        ` : `
          <form id="auth-register-form" novalidate>
            <div class="callout callout--green mb-2">
              <span class="callout__icon">&#9733;</span>
              <div class="xs">
                <strong>Dành cho người mới bắt đầu:</strong> Tạo tài khoản chỉ mất 30 giây — mở khóa tính năng đặt lịch, thanh toán VietQR &amp; ưu đãi <strong>Gói Trải Nghiệm 299.000đ (+2 buổi PT 1:1)</strong>. Không yêu cầu thông tin thẻ ngân hàng.
              </div>
            </div>
            <div class="grid grid-2" style="gap:10px;">
              <div class="form-group mb-1">
                <label class="form-label" for="reg-name">Họ và tên <span class="req">*</span></label>
                <input id="reg-name" class="form-control" type="text" placeholder="VD: Lê Minh Khôi" required />
              </div>
              <div class="form-group mb-1">
                <label class="form-label" for="reg-phone">Số điện thoại VN <span class="req">*</span></label>
                <input id="reg-phone" class="form-control" type="tel" placeholder="09xxxxxxxx" required />
              </div>
              <div class="form-group mb-1">
                <label class="form-label" for="reg-email">Email <span class="req">*</span></label>
                <input id="reg-email" class="form-control" type="email" placeholder="ten@email.com" required />
              </div>
              <div class="form-group mb-1">
                <label class="form-label" for="reg-pw">Mật khẩu (≥ 8 ký tự, chữ &amp; số) <span class="req">*</span></label>
                <input id="reg-pw" class="form-control" type="password" placeholder="VD: TapGym2026" required />
              </div>
            </div>
            <div class="grid grid-2 mt-1" style="gap:10px;">
              <div class="form-group mb-1">
                <label class="form-label" for="reg-level">Kinh nghiệm tập luyện</label>
                <select id="reg-level" class="form-control">
                  <option value="Mới bắt đầu (chưa từng tập)">Mới bắt đầu (chưa từng tập)</option>
                  <option value="Đã tự tập dưới 6 tháng">Đã tự tập dưới 6 tháng</option>
                  <option value="Đã quen tập Gym/Yoga">Đã quen tập Gym/Yoga</option>
                </select>
              </div>
              <div class="form-group mb-1">
                <label class="form-label" for="reg-goal">Mục tiêu đầu tiên</label>
                <select id="reg-goal" class="form-control">
                  <option value="Trải nghiệm 299k + 2 buổi PT">Trải nghiệm 299k + 2 buổi PT 1:1</option>
                  <option value="Giảm mỡ & Săn chắc">Giảm mỡ &amp; Săn chắc</option>
                  <option value="Tăng cơ nền tảng">Tăng cơ nền tảng</option>
                  <option value="Yoga thư giãn & giảm mỏi vai gáy">Yoga thư giãn &amp; giảm mỏi vai gáy</option>
                </select>
              </div>
            </div>
            <div class="form-group mt-1 mb-1">
              <span class="form-label small">Kênh nhận nhắc lịch tập (24h &amp; 2h):</span>
              <div class="flex-row" style="gap:8px;">
                <label class="check-box" style="padding:6px 10px;"><input type="checkbox" name="reg-rem" value="Email" checked /> <span class="xs">Email</span></label>
                <label class="check-box" style="padding:6px 10px;"><input type="checkbox" name="reg-rem" value="SMS" /> <span class="xs">SMS</span></label>
                <label class="check-box" style="padding:6px 10px;"><input type="checkbox" name="reg-rem" value="Zalo" checked /> <span class="xs">Zalo</span></label>
              </div>
            </div>
            <label class="check-box mt-1 mb-2" style="background:#fff;">
              <input id="reg-consent" type="checkbox" />
              <span class="xs"><strong>Tôi đồng ý</strong> với Chính sách bảo mật PFitness và việc xử lý dữ liệu cá nhân cơ bản để đặt lịch theo <strong>Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15</strong> (ô này không tích sẵn).</span>
            </label>
            <div id="auth-reg-err" class="field-error mb-2" hidden></div>
            <button type="submit" class="btn btn-primary btn-block">Hoàn tất đăng ký tài khoản người mới &rarr;</button>
            <div class="flex-between mt-2">
              <button type="button" class="btn btn-outline btn-sm" id="btn-auth-demo-login">Hoặc dùng tài khoản mẫu</button>
              <button type="button" class="btn btn-ghost btn-sm" data-auth-tab="login">Đã có tài khoản? Đăng nhập &rarr;</button>
            </div>
          </form>
        `}
      `;

      openModal(activeTab === 'login' ? 'Đăng nhập PFitness' : 'Đăng ký tài khoản cho người mới bắt đầu', html, function (modalEl) {
        modalEl.querySelectorAll('[data-auth-tab]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            activeTab = btn.getAttribute('data-auth-tab');
            renderModalContent();
          });
        });

        const demoBtn = modalEl.querySelector('#btn-auth-demo-login');
        if (demoBtn) {
          demoBtn.addEventListener('click', function () {
            global.PFStore.loginDemoMember();
            completeAuthSuccess('Đã đăng nhập tài khoản hội viên (Lê Thành Phát)!', null);
          });
        }

        const loginForm = modalEl.querySelector('#auth-login-form');
        if (loginForm) {
          loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const idVal = modalEl.querySelector('#auth-login-id').value;
            const pwVal = modalEl.querySelector('#auth-login-pw').value;
            const errEl = modalEl.querySelector('#auth-login-err');
            const res = global.PFStore.loginUser(idVal, pwVal);
            if (!res.ok) {
              errEl.textContent = res.error;
              errEl.hidden = false;
              return;
            }
            completeAuthSuccess('Đăng nhập thành công! Chào mừng ' + res.user.name + '.', null);
          });
        }

        const regForm = modalEl.querySelector('#auth-register-form');
        if (regForm) {
          regForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const channels = Array.from(modalEl.querySelectorAll('input[name="reg-rem"]:checked')).map(function (c) { return c.value; });
            const res = global.PFStore.registerBeginner({
              name: modalEl.querySelector('#reg-name').value,
              phone: modalEl.querySelector('#reg-phone').value,
              email: modalEl.querySelector('#reg-email').value,
              password: modalEl.querySelector('#reg-pw').value,
              level: modalEl.querySelector('#reg-level').value,
              goal: modalEl.querySelector('#reg-goal').value,
              reminderChannels: channels,
              privacyConsent: modalEl.querySelector('#reg-consent').checked
            });
            const errEl = modalEl.querySelector('#auth-reg-err');
            if (!res.ok) {
              errEl.textContent = res.error;
              errEl.hidden = false;
              return;
            }
            completeAuthSuccess('Chào mừng người mới ' + res.user.name + '! Tài khoản đã sẵn sàng.', 'tai-khoan');
          });
        }
      });
    }

    renderModalContent();
  }

  function openCartModal() {
    if (!isAuthenticated()) {
      requireAuth('xem giỏ hàng và lựa chọn gói thanh toán', function () {
        openCartModal();
      });
      return;
    }
    const esc = global.PFSecurity.escapeHtml;
    const vnd = global.PFSecurity.formatVnd;

    function renderCartBody() {
      const summary = global.PFStore.getCartSummary();
      const html = summary.items.length === 0
        ? `
          <div class="text-center" style="padding:20px 8px;">
            <p class="muted mb-2">Giỏ hàng của bạn hiện đang trống. Hãy chọn gói tập yêu thích để thêm vào giỏ!</p>
            <div class="flex-row" style="justify-content:center;">
              <button type="button" class="btn btn-primary btn-sm" id="cart-quick-trial">+ Thêm Gói Trải Nghiệm 299k</button>
              <button type="button" class="btn btn-navy btn-sm" id="cart-quick-rec">+ Thêm Gym + Yoga 12T (Khuyên dùng)</button>
              <button type="button" class="btn btn-outline btn-sm" id="cart-browse-pkgs">Xem tất cả gói tập</button>
            </div>
          </div>
        `
        : `
          <p class="xs muted mb-2">Tick chọn các gói bạn muốn thanh toán ngay, điều chỉnh số lượng rồi bấm <strong>Đi đến Thanh toán</strong>.</p>
          <div class="grid" style="gap:10px;">
            ${summary.items.map(function (item) {
              return `
                <div class="card card--soft" style="padding:12px;">
                  <div class="flex-between" style="align-items:flex-start;gap:10px;">
                    <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;flex:1;">
                      <input type="checkbox" data-cart-toggle="${esc(item.packageId)}" ${item.selected ? 'checked' : ''} style="width:18px;height:18px;margin-top:3px;accent-color:var(--ink);" />
                      <img src="${esc(item.image || 'assets/pkg-gym.jpg')}" alt="${esc(item.name)}" style="width:62px;height:44px;object-fit:cover;border-radius:6px;flex-shrink:0;" />
                      <div>
                        <strong class="small" style="display:block;">${esc(item.name)}</strong>
                        <span class="xs muted">${esc(item.durationLabel)} • Đơn giá: ${vnd(item.unitPrice)}</span>
                      </div>
                    </label>
                    <div class="text-right">
                      <strong style="display:block;">${vnd(item.unitPrice * item.qty)}</strong>
                      <div class="flex-row mt-1" style="gap:4px;justify-content:flex-end;">
                        <button type="button" class="copy-mini-btn" data-cart-qty="${esc(item.packageId)}" data-delta="-1" aria-label="Giảm số lượng">−</button>
                        <span class="xs" style="min-width:20px;text-align:center;font-weight:700;">${item.qty}</span>
                        <button type="button" class="copy-mini-btn" data-cart-qty="${esc(item.packageId)}" data-delta="1" aria-label="Tăng số lượng">+</button>
                        <button type="button" class="copy-mini-btn" style="color:var(--red);" data-cart-remove="${esc(item.packageId)}" aria-label="Xóa khỏi giỏ">Xóa</button>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <hr style="border:0;border-top:1px solid var(--border);margin:14px 0;" />
          <div class="flex-between mb-2">
            <div>
              <strong class="small">Đã chọn thanh toán: ${summary.selectedItems} gói</strong>
              <div class="xs muted">Các gói không tích sẽ vẫn giữ nguyên trong giỏ hàng.</div>
            </div>
            <div class="price-figure" style="font-size:1.85rem;">${vnd(summary.selectedAmount)}</div>
          </div>
          <div class="flex-between">
            <button type="button" class="btn btn-outline btn-sm" id="cart-browse-pkgs">+ Chọn thêm gói</button>
            <button type="button" class="btn btn-primary" id="cart-go-checkout" ${summary.selectedItems === 0 ? 'disabled' : ''}>
              Đi đến Thanh toán (${vnd(summary.selectedAmount)}) &rarr;
            </button>
          </div>
        `;

      openModal('Giỏ hàng gói tập PFitness (' + summary.totalItems + ')', html, function (modalEl) {
        const quickTrial = modalEl.querySelector('#cart-quick-trial');
        if (quickTrial) {
          quickTrial.addEventListener('click', function () {
            global.PFStore.addToCart('trial-1', 1);
            updateNavState();
            renderCartBody();
          });
        }
        const quickRec = modalEl.querySelector('#cart-quick-rec');
        if (quickRec) {
          quickRec.addEventListener('click', function () {
            global.PFStore.addToCart('gym-yoga-12', 1);
            updateNavState();
            renderCartBody();
          });
        }
        const browseBtn = modalEl.querySelector('#cart-browse-pkgs');
        if (browseBtn) {
          browseBtn.addEventListener('click', function () {
            closeModal();
            navigate('goi-tap');
          });
        }
        modalEl.querySelectorAll('[data-cart-toggle]').forEach(function (chk) {
          chk.addEventListener('change', function () {
            global.PFStore.toggleCartItemSelected(chk.getAttribute('data-cart-toggle'), chk.checked);
            updateNavState();
            renderCartBody();
          });
        });
        modalEl.querySelectorAll('[data-cart-qty]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            global.PFStore.updateCartItemQty(btn.getAttribute('data-cart-qty'), Number(btn.getAttribute('data-delta')));
            updateNavState();
            renderCartBody();
          });
        });
        modalEl.querySelectorAll('[data-cart-remove]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            global.PFStore.removeFromCart(btn.getAttribute('data-cart-remove'));
            updateNavState();
            renderCartBody();
          });
        });
        const goCheckout = modalEl.querySelector('#cart-go-checkout');
        if (goCheckout) {
          goCheckout.addEventListener('click', function () {
            const res = global.PFStore.createOrderFromSelectedCart();
            if (!res.ok) {
              showToast(res.error, 'red');
              return;
            }
            global.PFPages.setLastGatewayMessage(null);
            closeModal();
            navigate('thanh-toan');
          });
        }
      });
    }

    renderCartBody();
  }

  function updateNavState() {
    document.querySelectorAll('.nav-link[data-route]').forEach(function (link) {
      const isActive = link.getAttribute('data-route') === currentRoute;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const state = global.PFStore.getState();
    const cartSummary = global.PFStore.getCartSummary();
    const cartBadge = document.getElementById('nav-cart-badge');
    if (cartBadge) {
      cartBadge.hidden = cartSummary.totalItems === 0;
      cartBadge.textContent = String(cartSummary.totalItems);
    }

    // Payment icon badge ONLY shows when the active order is still PENDING/PROCESSING (auto-clears to hidden once PAID!)
    const activeOrder = state.orders.find(function (o) { return o.orderId === state.activeOrderId; });
    const hasUnpaidActive = Boolean(
      activeOrder &&
      (activeOrder.status === 'PENDING' || activeOrder.status === 'PROCESSING') &&
      activeOrder.source !== 'COUNTER_CONFIRMED'
    );
    const badge = document.getElementById('nav-checkout-badge');
    if (badge) {
      badge.hidden = !hasUnpaidActive;
      badge.textContent = hasUnpaidActive ? '1' : '0';
    }
    renderAuthNavSlot();
  }

  function handleGatewayReturnParams(params) {
    if (!params.get('gwReturn')) return;

    const orderId = params.get('orderId');
    const status = params.get('status');
    const amount = Number(params.get('amount') || 0);
    const eventId = params.get('eventId');
    const sig = params.get('sig');
    const txnId = params.get('txnId');
    const brand = params.get('brand') || '';
    const last4 = params.get('last4') || '';
    const reason = params.get('reason') || '';

    const state = global.PFStore.getState();
    state.activeOrderId = orderId;

    const res = global.PFStore.processSimulatedWebhook({
      orderId: orderId,
      status: status,
      amount: amount,
      eventId: eventId,
      signature: sig,
      gatewayTxnId: txnId,
      cardBrand: brand,
      cardLast4: last4,
      reason: reason
    });

    if (status === 'PAID' && res.ok) {
      global.PFPages.setLastGatewayMessage({
        type: 'success',
        title: 'Thanh toán thành công qua Cổng mô phỏng PCI DSS!',
        body: 'IPN đã được xác thực chữ ký HMAC-SHA256. Gói tập và lịch đặt đã kích hoạt. ' +
          (res.order && res.order.tokenEncrypted ? 'Đã lưu token mã hóa (' + res.order.tokenEncrypted + ') & 4 số cuối ' + last4 + ' cho hội viên định kỳ.' : 'Không lưu thông tin thẻ.')
      });
    } else if (status === 'FAILED') {
      global.PFPages.setLastGatewayMessage({
        type: 'error',
        title: 'Thanh toán thất bại — Gói chưa được kích hoạt',
        body: (reason || 'Cổng thanh toán báo lỗi giao dịch.') + ' Bạn có thể thử lại hoặc đổi phương thức thanh toán khác.'
      });
    } else if (status === 'CANCELLED') {
      global.PFPages.setLastGatewayMessage({
        type: 'amber',
        title: 'Bạn đã hủy giao dịch tại cổng thanh toán',
        body: 'Chưa có khoản tiền nào bị trừ. Nếu phiên giữ chỗ 10 phút vẫn còn hiệu lực, bạn có thể chọn lại phương thức thanh toán bên dưới.'
      });
    } else if (status === 'PROCESSING') {
      global.PFPages.setLastGatewayMessage({
        type: 'amber',
        title: 'Giao dịch đang xử lý tại ngân hàng (Chờ IPN)',
        body: 'Hệ thống CHƯA kích hoạt gói cho đến khi nhận được webhook/IPN chữ ký hợp lệ từ máy chủ cổng thanh toán. Dùng nút "Mô phỏng nhận IPN Thành công trễ" bên dưới để kiểm thử.'
      });
    }

    // Clean query params from hash so refreshing doesn't replay confusing URL state
    if (global.history && global.history.replaceState) {
      global.history.replaceState(null, '', '#thanh-toan');
    }
  }

  function initScrollReveal(container) {
    const els = Array.from(container.querySelectorAll('[data-reveal]'));
    if (!els.length) return;
    if (typeof global.IntersectionObserver !== 'function') {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    const observer = new global.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    els.forEach(function (el) { observer.observe(el); });
  }

  function renderCurrentPage() {
    const main = document.getElementById('main-content');
    if (!main) return;
    main.innerHTML = global.PFPages.render(currentRoute);
    global.PFPages.bindEvents(currentRoute, main);
    initScrollReveal(main);
    updateNavState();
    updateHoldStrip();
    global.PFChat.setRoute(currentRoute);
  }

  function navigate(route) {
    if (VALID_ROUTES.indexOf(route) === -1) route = 'trang-chu';
    const nav = document.getElementById('main-nav');
    const navToggle = document.getElementById('nav-toggle');
    if (nav) nav.classList.remove('is-open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');

    if (PROTECTED_ROUTES.indexOf(route) !== -1 && !isAuthenticated()) {
      requireAuth(ROUTE_LABELS[route] || 'truy cập chức năng này', function () {
        navigate(route);
      });
      return;
    }

    if (global.location.hash !== '#' + route) {
      global.location.hash = '#' + route;
    } else {
      currentRoute = route;
      renderCurrentPage();
    }
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRouteChange() {
    const parsed = parseHash();
    const isGwReturn = Boolean(parsed.params.get('gwReturn'));
    if (parsed.route === 'thanh-toan' && isGwReturn) {
      handleGatewayReturnParams(parsed.params);
    }

    // Enforce Auth Gate on protected routes (dat-lich, thanh-toan, tai-khoan)
    if (PROTECTED_ROUTES.indexOf(parsed.route) !== -1 && !isAuthenticated() && !isGwReturn) {
      currentRoute = parsed.route;
      renderCurrentPage();
      pendingAfterAuth = function () {
        renderCurrentPage();
      };
      openAuthModal('register', ROUTE_LABELS[parsed.route] || 'sử dụng chức năng này');
      return;
    }

    currentRoute = parsed.route;
    renderCurrentPage();
    const main = document.getElementById('main-content');
    if (main) main.focus({ preventScroll: true });
  }

  function init() {
    // Mobile nav toggle
    const navToggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('main-nav');
    if (navToggle && nav) {
      navToggle.addEventListener('click', function () {
        const open = nav.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    // Release hold strip button
    const releaseBtn = document.getElementById('hold-strip-release');
    if (releaseBtn) {
      releaseBtn.addEventListener('click', function () {
        global.PFStore.releaseHold('Hội viên chủ động nhả chỗ');
        showToast('Đã nhả khung giờ đang giữ.', 'green');
        renderCurrentPage();
      });
    }

    // Modal close events & keyboard Escape support
    const modalClose = document.getElementById('modal-close');
    const modalBackdrop = document.getElementById('modal-backdrop');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (e) {
        if (e.target === modalBackdrop) closeModal();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (modalBackdrop && !modalBackdrop.hidden) {
          closeModal();
        } else {
          global.PFChat.closeChat();
          if (nav) nav.classList.remove('is-open');
          if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
        }
      }
    });

    const cartNavBtn = document.getElementById('nav-cart-btn');
    if (cartNavBtn) {
      cartNavBtn.addEventListener('click', function () {
        if (nav) nav.classList.remove('is-open');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
        openCartModal();
      });
    }

    // Intercept clicks on protected links (dat-lich, thanh-toan, tai-khoan) when logged out
    document.addEventListener('click', function (e) {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const targetRoute = link.getAttribute('href').slice(1).split('?')[0];
      if (PROTECTED_ROUTES.indexOf(targetRoute) !== -1 && !isAuthenticated()) {
        e.preventDefault();
        requireAuth(ROUTE_LABELS[targetRoute] || 'sử dụng chức năng này', function () {
          navigate(targetRoute);
        });
      }
    });

    global.PFChat.init();
    global.addEventListener('hashchange', handleRouteChange);

    // 1-second timer for 10-minute slot hold countdown
    global.setInterval(updateHoldStrip, 1000);

    handleRouteChange();
  }

  global.PFApp = {
    navigate: navigate,
    renderCurrentPage: renderCurrentPage,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    openAuthModal: openAuthModal,
    openCartModal: openCartModal,
    updateNavState: updateNavState,
    requireAuth: requireAuth,
    isAuthenticated: isAuthenticated
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
