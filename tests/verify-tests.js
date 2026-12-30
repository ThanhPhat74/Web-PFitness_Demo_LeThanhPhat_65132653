/* ==========================================================================
   PFitness — Automated Security & Functional Verification Suite (Node.js)
   Run: node tests/verify-tests.js
   ========================================================================== */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

function loadBrowserContext() {
  const storage = {};
  const sandbox = {
    console,
    Date,
    Math,
    URLSearchParams,
    setTimeout,
    clearTimeout,
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; }
    },
    sessionStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {}
    },
    document: {
      querySelectorAll: () => []
    },
    location: { hash: '#trang-chu', href: '', protocol: 'file:' }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  ['js/data.js', 'js/security.js', 'js/store.js', 'js/vietqr.js', 'js/calendar.js', 'js/pages.js', 'js/ai-assistant.js'].forEach((rel) => {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  });

  return { sandbox, storage };
}

const results = [];
function runTest(id, name, fn) {
  try {
    fn();
    results.push({ id, name, pass: true });
    console.log('[PASS]', id, '-', name);
  } catch (err) {
    results.push({ id, name, pass: false, error: err.message });
    console.error('[FAIL]', id, '-', name, '=>', err.message);
  }
}

// TC-01: Zero card number / expiry / CVV / OTP inputs across entire site & gateway demo
runTest('TC-01', 'Không có bất kỳ ô nhập số thẻ, ngày hết hạn, CVV hay OTP trên toàn website & gateway mô phỏng', () => {
  const files = ['index.html', 'gateway-sim.html', 'js/pages.js', 'js/chat.js', 'js/ai-assistant.js'];
  const forbiddenPatterns = [
    /autocomplete=["']cc-/i,
    /name=["'][^"']*(card|pan|cvv|cvc|expiry|expdate|otp)[^"']*["']/i,
    /id=["'][^"']*(card-number|cardNumber|cvv|cvc|card-exp|bank-otp)[^"']*["']/i,
    /placeholder=["'][^"']*(số thẻ|mã cvv|nhập otp|4111|mm\/yy)[^"']*["']/i
  ];

  files.forEach((rel) => {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    forbiddenPatterns.forEach((re) => {
      assert.strictEqual(re.test(content), false, `Phát hiện pattern ô nhập thẻ trong ${rel}: ${re}`);
    });
  });

  // Ensure gateway-sim.html explicitly states MÔ PHỎNG and has 4 simulation buttons
  const gwHtml = fs.readFileSync(path.join(ROOT, 'gateway-sim.html'), 'utf8');
  assert.ok(gwHtml.includes('MÔ PHỎNG'), 'gateway-sim.html phải ghi rõ MÔ PHỎNG');
  ['sim-success', 'sim-failed', 'sim-cancel', 'sim-processing'].forEach((btnId) => {
    assert.ok(gwHtml.includes(btnId), `Thiếu nút mô phỏng ${btnId}`);
  });
});

// TC-02: Pricing exact match, Recommended Gym + Yoga 12T, Trial 299k + 2 PT, Sunday closed
runTest('TC-02', 'Bảng giá mẫu chính xác, đánh dấu Gym + Yoga 12T khuyên dùng, nghỉ Chủ nhật', () => {
  const { sandbox } = loadBrowserContext();
  const { PFData } = sandbox;

  const expected = {
    'gym-1': 1100000, 'gym-3': 2420000, 'gym-6': 3300000, 'gym-12': 5445000, 'gym-24': 9790000,
    'yoga-1': 1100000, 'yoga-3': 2420000, 'yoga-6': 4345000, 'yoga-12': 7150000, 'yoga-24': 12100000,
    'gym-yoga-1': 1500000, 'gym-yoga-3': 3620000, 'gym-yoga-6': 5390000, 'gym-yoga-12': 7590000, 'gym-yoga-24': 12980000,
    'trial-1': 299000
  };
  Object.keys(expected).forEach((id) => {
    const pkg = PFData.getPackageById(id);
    assert.ok(pkg, `Thiếu gói ${id}`);
    assert.strictEqual(pkg.price, expected[id], `Sai giá gói ${id}`);
  });

  assert.strictEqual(PFData.getPackageById('gym-yoga-12').recommended, true, 'Gym + Yoga 12T phải được đánh dấu khuyên dùng');
  assert.strictEqual(PFData.getPackageById('trial-1').ptSessions, 2, 'Gói trải nghiệm phải kèm 2 buổi PT');

  const sched = PFData.buildInitialSchedule();
  const sunday = sched.days.find((d) => d.dayOfWeek === 0);
  assert.ok(sunday && sunday.isClosed, 'Chủ nhật phải đóng cửa (isClosed = true)');
  const sundaySlots = sched.slots.filter((s) => s.dateIso === sunday.dateIso);
  assert.strictEqual(sundaySlots.length, 0, 'Không được mở slot vào Chủ nhật');
});

// TC-03: Compare max 3 packages
runTest('TC-03', 'So sánh tối đa 3 gói dịch vụ (chặn gói thứ 4)', () => {
  const { sandbox } = loadBrowserContext();
  const { PFStore } = sandbox;
  PFStore.getState().compareIds = [];
  assert.strictEqual(PFStore.toggleComparePackage('gym-1').ok, true);
  assert.strictEqual(PFStore.toggleComparePackage('yoga-1').ok, true);
  assert.strictEqual(PFStore.toggleComparePackage('gym-yoga-12').ok, true);
  const fourth = PFStore.toggleComparePackage('trial-1');
  assert.strictEqual(fourth.ok, false, 'Phải chặn chọn gói thứ 4 để so sánh');
});

// TC-04: 10-minute slot hold + Duplicate booking prevention
runTest('TC-04', 'Giữ chỗ 10 phút và chống đặt trùng khung giờ', () => {
  const { sandbox } = loadBrowserContext();
  const { PFStore } = sandbox;
  const existingBk = PFStore.getState().bookings[0];

  // Attempt to book exact same slot for same phone/email
  const dupRes = PFStore.confirmBookingAndCreateOrder({
    slotId: existingBk.slotId,
    packageId: 'gym-1',
    customerName: existingBk.customerName,
    customerPhone: existingBk.customerPhone,
    customerEmail: existingBk.customerEmail,
    goal: 'Tăng cơ',
    reminderChannels: ['Email'],
    healthNote: '',
    healthConsent: false
  });
  assert.strictEqual(dupRes.ok, false, 'Phải chặn đặt trùng khung giờ');
  assert.ok(dupRes.duplicate, 'Phải trả về thông tin lịch bị trùng');

  // Test 10-minute slot hold & auto expiration
  const availSlot = PFStore.getSchedule().slots.find((s) => PFStore.getSlotAvailability(s.id).remaining > 0);
  const holdRes = PFStore.holdSlot(availSlot.id);
  assert.strictEqual(holdRes.ok, true);
  assert.ok(holdRes.hold.expiresAt - Date.now() > 590000, 'Thời gian giữ chỗ phải là 10 phút');

  // Force expiration
  PFStore.getState().slotHold.expiresAt = Date.now() - 1000;
  assert.strictEqual(PFStore.checkHoldExpiration(), true, 'Hết giờ phải tự nhả chỗ');
  assert.strictEqual(PFStore.getState().slotHold, null);
});

// TC-05: Failed payment does NOT activate package
runTest('TC-05', 'Thanh toán thất bại (FAILED) không kích hoạt gói và không tạo token', () => {
  const { sandbox } = loadBrowserContext();
  const { PFStore, PFSecurity } = sandbox;

  const order = PFStore.createOrderForPackageOnly('yoga-6');
  const prevPkg = PFStore.getState().membership.packageId;
  const prevTokens = PFStore.getState().paymentTokens.length;
  const eventId = 'EVT-FAIL-TEST-1';
  const sig = PFSecurity.computeSimulatedSignature(order.orderId, 'FAILED', order.amount, eventId);

  const res = PFStore.processSimulatedWebhook({
    orderId: order.orderId,
    status: 'FAILED',
    amount: order.amount,
    eventId,
    signature: sig,
    reason: '3DS bị từ chối'
  });

  assert.strictEqual(res.ok, true);
  assert.strictEqual(order.status, 'FAILED');
  assert.strictEqual(PFStore.getState().membership.packageId, prevPkg, 'Thanh toán thất bại không được kích hoạt gói mới');
  assert.strictEqual(PFStore.getState().paymentTokens.length, prevTokens, 'Thanh toán thất bại không được lưu token');
});

// TC-06: Webhook signature spoofing rejected & Duplicate webhook blocked by Idempotency
runTest('TC-06', 'Từ chối Webhook giả mạo sai chữ ký và chặn Webhook gửi lặp (Idempotency)', () => {
  const { sandbox } = loadBrowserContext();
  const { PFStore, PFSecurity } = sandbox;

  const order = PFStore.createOrderForPackageOnly('gym-yoga-12');
  PFStore.updateOrderBeforeGateway(order.orderId, 'Thẻ quốc tế (Redirect PCI DSS)', true);

  // 1. Spoofed webhook with wrong signature
  const spoof = PFStore.processSimulatedWebhook({
    orderId: order.orderId,
    status: 'PAID',
    amount: order.amount,
    eventId: 'EVT-SPOOF-99',
    signature: 'sig_invalid_attacker'
  });
  assert.strictEqual(spoof.ok, false);
  assert.strictEqual(spoof.code, 'INVALID_SIGNATURE');
  assert.strictEqual(order.status, 'PENDING');

  // 2. Valid webhook first delivery
  const eventId = 'EVT-VALID-100';
  const validSig = PFSecurity.computeSimulatedSignature(order.orderId, 'PAID', order.amount, eventId);
  const first = PFStore.processSimulatedWebhook({
    orderId: order.orderId,
    status: 'PAID',
    amount: order.amount,
    eventId,
    signature: validSig,
    gatewayTxnId: 'TXN-REAL-100',
    cardBrand: 'Mastercard',
    cardLast4: '5511'
  });
  assert.strictEqual(first.ok, true);
  assert.strictEqual(first.duplicate, false);
  assert.strictEqual(order.status, 'PAID');
  assert.strictEqual(order.webhookCount, 1);

  // 3. Duplicate replay of same eventId
  const second = PFStore.processSimulatedWebhook({
    orderId: order.orderId,
    status: 'PAID',
    amount: order.amount,
    eventId,
    signature: validSig
  });
  assert.strictEqual(second.ok, true);
  assert.strictEqual(second.duplicate, true, 'Webhook gửi lặp phải được gắn cờ duplicate');
  assert.strictEqual(order.webhookCount, 1, 'webhookCount không được tăng khi nhận lại cùng eventId');
});

// TC-07: Card number, CVV, OTP typed in Live Chat are masked BEFORE sending and saving
runTest('TC-07', 'Số thẻ, CVV, OTP gõ vào Live Chat bị tự động che trước khi lưu', () => {
  const { sandbox, storage } = loadBrowserContext();
  const { PFStore } = sandbox;

  const secretInput = 'Nhờ kiểm tra thẻ 4111 1111 1111 1111 và 5200-1234-5678-9012, CVV: 789, OTP 482910';
  const res = PFStore.appendChatMessage('user', secretInput);

  assert.strictEqual(res.dlp.detected, true, 'DLP phải phát hiện dữ liệu thẻ/CVV/OTP');
  assert.strictEqual(res.message.text.includes('4111'), false, 'Không được giữ số thẻ 4111 trong tin nhắn');
  assert.strictEqual(res.message.text.includes('5200'), false, 'Không được giữ số thẻ 5200 trong tin nhắn');
  assert.strictEqual(res.message.text.includes('789'), false, 'Không được giữ CVV trong tin nhắn');
  assert.strictEqual(res.message.text.includes('482910'), false, 'Không được giữ OTP trong tin nhắn');
  assert.ok(res.message.text.includes('[ĐÃ CHE SỐ THẺ BẢO MẬT]'));

  const persistedRaw = JSON.stringify(storage);
  assert.strictEqual(persistedRaw.includes('4111 1111'), false, 'Dữ liệu lưu trong localStorage tuyệt đối không chứa số thẻ');
  assert.strictEqual(persistedRaw.includes('482910'), false, 'Dữ liệu lưu trong localStorage tuyệt đối không chứa OTP');
});

// TC-08: Auto-renew checkbox NOT pre-checked, ICS has 24h & 2h alarms, 9 risks present
runTest('TC-08', 'Ô đồng ý gia hạn không tích sẵn, xuất .ics có nhắc 24h & 2h, đủ 9 rủi ro mục 5', () => {
  const { sandbox } = loadBrowserContext();
  const { PFStore, PFCalendar, PFData } = sandbox;

  const pagesSrc = fs.readFileSync(path.join(ROOT, 'js/pages.js'), 'utf8');
  assert.ok(pagesSrc.includes('checkoutAutoRenew: false'), 'Ô đồng ý tự động gia hạn phải mặc định chưa tích (false)');

  const bk = PFStore.getState().bookings[0];
  const ics = PFCalendar.buildIcsContent(bk);
  assert.ok(ics.includes('TRIGGER:-P1D'), 'File .ics phải có nhắc trước 24 giờ (-P1D)');
  assert.ok(ics.includes('TRIGGER:-PT2H'), 'File .ics phải có nhắc trước 2 giờ (-PT2H)');

  const gcal = PFCalendar.buildGoogleCalendarUrl(bk);
  assert.ok(gcal.startsWith('https://calendar.google.com/calendar/render?'), 'Link Google Calendar hợp lệ');

  assert.strictEqual(PFData.RISK_MATRIX.length, 9, 'Phải có đủ 9 nhóm rủi ro theo yêu cầu mục 5');
});

// TC-09: WCAG AA Color Contrast Check (#14213D on #F26A1B and #14213D on #FFFFFF)
runTest('TC-09', 'Kiểm tra độ tương phản màu WCAG AA (>= 4.5:1) cho nút chính cam #F26A1B chữ xanh than #14213D', () => {
  function relLum(hex) {
    const rgb = [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)].map((x) => {
      const c = parseInt(x, 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function ratio(h1, h2) {
    const l1 = relLum(h1);
    const l2 = relLum(h2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  const btnRatio = ratio('#F26A1B', '#14213D');
  const bodyRatio = ratio('#FFFFFF', '#14213D');
  assert.ok(btnRatio >= 4.5, `Độ tương phản nút chính quá thấp: ${btnRatio.toFixed(2)}`);
  assert.ok(bodyRatio >= 4.5, `Độ tương phản văn bản chính quá thấp: ${bodyRatio.toFixed(2)}`);
});

// TC-10: Auth Gate blocks unauthenticated protected routes; authenticated user renders all 8 pages cleanly with 0 card inputs
runTest('TC-10', 'Chặn Đặt lịch/Thanh toán/Tài khoản khi chưa đăng nhập; sau đăng nhập cả 8 trang render chuẩn (0 ô thẻ)', () => {
  const { sandbox } = loadBrowserContext();

  // 1. Unauthenticated access to protected routes must show Register/Login gate
  ['dat-lich', 'thanh-toan', 'tai-khoan'].forEach((r) => {
    const gatedHtml = sandbox.PFPages.render(r);
    assert.ok(gatedHtml.includes('data-open-auth="register"'), `Trang ${r} phải yêu cầu đăng ký/đăng nhập khi chưa xác thực`);
  });

  // 2. Authenticate and verify all 8 routes render full UI with 0 card inputs on Checkout
  sandbox.PFStore.loginDemoMember();
  const routes = ['trang-chu', 'goi-tap', 'dat-lich', 'thanh-toan', 'tai-khoan', 'tu-van', 'ho-tro', 'bao-mat'];
  routes.forEach((r) => {
    const html = sandbox.PFPages.render(r);
    assert.ok(typeof html === 'string' && html.length > 500, `Trang ${r} render quá ngắn hoặc rỗng`);
    if (r === 'trang-chu') {
      assert.strictEqual(html.includes('4 Lớp Khiên'), false, 'Đã xóa phần "4 Lớp Khiên Phòng Ngừa Rò Rỉ Dữ Liệu Thẻ" khỏi Trang chủ');
    }
    if (r === 'thanh-toan') {
      // Before creating a new order, Checkout must show empty state (not a pre-filled payment form!)
      assert.ok(html.includes('checkout-empty-state'), 'Khi chưa có đơn mới, trang Thanh toán phải hiện trạng thái chưa có đơn cần thanh toán');
      assert.strictEqual(html.includes('btn-proceed-payment'), false, 'Không được hiện sẵn form thanh toán khi chưa có đơn hàng mới');

      // Now create an order and verify full Checkout + Real VietQR + 0 card inputs
      sandbox.PFStore.createOrderForPackageOnly('gym-yoga-12');
      const activeCheckoutHtml = sandbox.PFPages.render('thanh-toan');
      const inputs = activeCheckoutHtml.match(/<input\b[^>]*>/gi) || [];
      inputs.forEach((tag) => {
        assert.ok(/type="(radio|checkbox)"/i.test(tag), `Trang thanh toán chỉ được phép có radio/checkbox chọn phương thức, không được có ô nhập thẻ: ${tag}`);
      });
      assert.strictEqual(/id="chk-auto-renew"[^>]*checked/i.test(activeCheckoutHtml), false, 'Ô đồng ý tự động gia hạn không được tích sẵn');
      assert.ok(activeCheckoutHtml.includes('https://img.vietqr.io/image/'), 'Trang thanh toán phải hiển thị mã VietQR thật khi đã có đơn mới');
    }
  });
});

// TC-11: AI Assistant natural Vietnamese responses & live context
runTest('TC-11', 'Trợ lý AI trả lời tự nhiên theo ngữ cảnh (chào hỏi, bảng giá, lịch trống, tư vấn, bảo mật)', () => {
  const { sandbox } = loadBrowserContext();
  const { PFAssistant } = sandbox;

  const rAlo = PFAssistant.generateSmartLocalReply('alo');
  assert.ok(rAlo.includes('Trợ lý AI') && !rAlo.includes('Tôi đã ghi nhận nội dung'), 'Trả lời "alo" phải tự nhiên, không dùng câu mẫu cũ');

  const rPrice = PFAssistant.generateSmartLocalReply('giá gói gym + yoga 12 tháng bao nhiêu?');
  assert.ok(rPrice.includes('7.590.000đ'), 'AI phải trả đúng giá Gym + Yoga 12 tháng');

  const rSun = PFAssistant.generateSmartLocalReply('chủ nhật phòng tập có mở cửa không?');
  assert.ok(rSun.includes('6:30') && /chủ nhật/i.test(rSun), 'AI phải trả đúng giờ mở cửa & nghỉ Chủ nhật');

  const rYoga = PFAssistant.generateSmartLocalReply('lịch yoga hôm nay còn chỗ không?');
  assert.ok(/Yoga/i.test(rYoga) && /(Còn chỗ|Sắp đầy|Hết chỗ)/.test(rYoga), 'AI phải đọc được lịch trống thực tế');

  const rCoach = PFAssistant.generateSmartLocalReply('mình muốn giảm mỡ cho người mới');
  assert.ok(rCoach.includes('không phải tư vấn y khoa'), 'AI tư vấn tập luyện phải kèm lưu ý không phải tư vấn y khoa');

  const sysPrompt = PFAssistant.buildLiveSystemPrompt();
  assert.ok(sysPrompt.includes('PF-20251226-001') && sysPrompt.includes('PCI DSS'), 'System prompt cho Gemini/OpenAI phải đính kèm ngữ cảnh đơn & quy tắc bảo mật');
});

// TC-12: Hero banner & all package illustration assets exist and render properly
runTest('TC-12', 'Banner trang chủ và hình ảnh minh họa tất cả gói tập tồn tại & hiển thị đầy đủ', () => {
  const { sandbox } = loadBrowserContext();
  const requiredAssets = [
    'assets/hero-banner.jpg',
    'assets/pkg-gym.jpg',
    'assets/pkg-yoga.jpg',
    'assets/pkg-gym-yoga.jpg',
    'assets/pkg-pt.jpg',
    'assets/pkg-trial.jpg'
  ];
  requiredAssets.forEach((rel) => {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full) && fs.statSync(full).size > 10000, `Thiếu hoặc lỗi tệp ảnh: ${rel}`);
  });

  sandbox.PFData.PACKAGES.forEach((pkg) => {
    assert.ok(pkg.image && fs.existsSync(path.join(ROOT, pkg.image)), `Gói ${pkg.id} thiếu ảnh minh họa`);
  });

  const homeHtml = sandbox.PFPages.render('trang-chu');
  assert.ok(homeHtml.includes('assets/hero-banner.jpg'), 'Trang chủ phải hiển thị hero-banner.jpg');
  assert.ok(homeHtml.includes('btn-hero-video'), 'Trang chủ phải có nút XEM VIDEO');
  assert.ok(homeHtml.includes('ĐĂNG KÝ GÓI TRẢI NGHIỆM 299K'), 'Trang chủ phải có nút CTA gói trải nghiệm');

  const pkgHtml = sandbox.PFPages.render('goi-tap');
  assert.ok(pkgHtml.includes('pkg-media') && pkgHtml.includes('assets/pkg-gym-yoga.jpg'), 'Trang Gói tập phải hiển thị ảnh minh họa cho từng gói');
});

// TC-13: Beginner Registration, Login, Password Hashing & 5-Attempt Lockout
runTest('TC-13', 'Đăng ký người mới bắt đầu, đăng nhập bảo mật và khóa tạm sau 5 lần nhập sai', () => {
  const { sandbox, storage } = loadBrowserContext();
  const { PFStore } = sandbox;

  // Reject missing consent
  const noConsent = PFStore.registerBeginner({
    name: 'Lê Minh Khôi',
    phone: '0987654321',
    email: 'khoi.new@pfitness.vn',
    password: 'TapGym2026',
    privacyConsent: false
  });
  assert.strictEqual(noConsent.ok, false, 'Phải yêu cầu đồng ý chính sách bảo mật (không tích sẵn)');

  // Successful beginner registration
  const reg = PFStore.registerBeginner({
    name: 'Lê Minh Khôi',
    phone: '0987654321',
    email: 'khoi.new@pfitness.vn',
    password: 'TapGym2026',
    goal: 'Trải nghiệm 299k + 2 buổi PT',
    privacyConsent: true
  });
  assert.strictEqual(reg.ok, true);
  assert.strictEqual(PFStore.getState().auth.isAuthenticated, true);
  assert.strictEqual(PFStore.getState().member.isBeginner, true);
  assert.strictEqual(JSON.stringify(storage).includes('TapGym2026'), false, 'Không được lưu mật khẩu dạng rõ (plaintext)');

  // Logout & test 5 failed logins -> lockout
  PFStore.logoutUser();
  assert.strictEqual(PFStore.getState().auth.isAuthenticated, false);
  let lastFail = null;
  for (let i = 0; i < 5; i++) {
    lastFail = PFStore.loginUser('khoi.new@pfitness.vn', 'SaiMatKhau1');
  }
  assert.strictEqual(lastFail.ok, false);
  assert.strictEqual(lastFail.locked, true, 'Phải khóa tạm sau 5 lần nhập sai mật khẩu');

  // Clear lockout & login with valid credentials
  PFStore.getState().auth.lockoutUntil = 0;
  PFStore.getState().auth.failedLoginAttempts = 0;
  const loginOk = PFStore.loginUser('0987654321', 'TapGym2026');
  assert.strictEqual(loginOk.ok, true, 'Đăng nhập bằng SĐT + mật khẩu đúng phải thành công');
});

// TC-14: Icon nav items (Trang chủ, Thanh toán, Hỗ trợ) & Draggable "Hỗ trợ tư vấn" chat
runTest('TC-14', 'Icon thanh điều hướng (Trang chủ, Thanh toán, Hỗ trợ) & nút kéo thả "Hỗ trợ tư vấn"', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const chatJs = fs.readFileSync(path.join(ROOT, 'js/chat.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css/styles.css'), 'utf8');

  ['data-tooltip="Trang chủ"', 'data-tooltip="Thanh toán"', 'data-tooltip="Hỗ trợ"'].forEach((attr) => {
    assert.ok(indexHtml.includes(attr), `Thiếu nút icon điều hướng ${attr}`);
  });
  assert.ok(indexHtml.includes('<span id="chat-fab-label">Hỗ trợ tư vấn</span>'), 'Phải đổi tên nút chat thành "Hỗ trợ tư vấn"');
  assert.ok(indexHtml.includes('id="chat-drag-handle"'), 'Cửa sổ chat phải có thanh kéo di chuyển');
  assert.ok(chatJs.includes('makeDraggable'), 'chat.js phải hỗ trợ kéo thả vị trí');
  assert.ok(css.includes('[hidden]'), 'CSS phải có rule [hidden] để ẩn badge số 0 khi không có đơn chờ');

  // Text nav items on left, Icon nav items on right
  const textIdx = indexHtml.indexOf('nav-list--text');
  const rightIdx = indexHtml.indexOf('nav-list--right');
  assert.ok(textIdx > 0 && rightIdx > textIdx, 'Thanh công cụ phải xếp chữ bên trái và các icon item bên phải');

  // Mini-bot mascot & Clear chat history
  assert.ok(indexHtml.includes('id="chat-mini-bot"') && css.includes('@keyframes miniBotPatrol'), 'Phải có bot mini di chuyển xung quanh khung chat');
  assert.ok(chatJs.includes('chat-clear-btn') && chatJs.includes('clearChatHistory'), 'Phải có nút Xóa lịch sử trò chuyện');

  const { sandbox } = loadBrowserContext();
  sandbox.PFStore.appendChatMessage('user', 'Xin chào');
  sandbox.PFStore.appendChatMessage('user', 'Hỏi giá gói');
  assert.ok(sandbox.PFStore.getState().chat.messages.length >= 3);
  sandbox.PFStore.clearChatHistory();
  assert.strictEqual(sandbox.PFStore.getState().chat.messages.length, 1, 'clearChatHistory phải xóa lịch sử về 1 lời chào mới');
});

// TC-15: Real VietQR EMVCo payload (NAPAS 247 + CRC16) & QuickLink image URL
runTest('TC-15', 'Tạo mã VietQR thanh toán thật chuẩn EMVCo NAPAS 247 (CRC-16 hợp lệ) & img.vietqr.io', () => {
  const { sandbox } = loadBrowserContext();
  const { PFVietQR } = sandbox;

  const emv = PFVietQR.buildEmvPayload({ orderId: 'PF-2026-888', amount: 7590000 });
  assert.ok(emv.startsWith('000201010212'), 'Payload VietQR động phải bắt đầu bằng 000201010212');
  assert.ok(emv.includes('A000000727'), 'Payload phải chứa mã NAPAS AID A000000727');
  assert.ok(emv.includes('5303704'), 'Payload phải có mã tiền tệ VND (704)');
  assert.ok(emv.includes('54077590000'), 'Payload phải chứa đúng số tiền 7590000');

  const bodyWithoutCrc = emv.slice(0, -4);
  const crc = emv.slice(-4);
  assert.strictEqual(PFVietQR.crc16Ccitt(bodyWithoutCrc), crc, 'Mã kiểm tra CRC-16/CCITT-FALSE phải hợp lệ');

  const url = PFVietQR.buildVietQrImageUrl({ orderId: 'PF-2026-888', amount: 7590000 });
  assert.ok(url.startsWith('https://img.vietqr.io/image/MB-0123456789-compact2.png?'), 'URL ảnh VietQR thật phải đúng định dạng');
  assert.ok(url.includes('amount=7590000') && url.includes('PF-2026-888'), 'URL VietQR phải gắn đúng số tiền & mã đơn');
});

// TC-16: Shopping Cart selection, Multi-item Checkout, Badge Auto-Clear after PAID & Order History
runTest('TC-16', 'Giỏ hàng chọn gói thanh toán, xóa số badge sau khi thanh toán xong và ghi Lịch sử đặt hàng', () => {
  const { sandbox } = loadBrowserContext();
  const { PFStore, PFSecurity, PFPages } = sandbox;
  PFStore.loginDemoMember();

  // Create two abandoned drafts first to verify old bug ("stuck 3 on icon") never happens again
  PFStore.createOrderForPackageOnly('gym-1');
  PFStore.createOrderForPackageOnly('yoga-1');

  // Add 3 packages to cart, untick 1, checkout the 2 selected packages
  PFStore.addToCart('gym-yoga-12', 1);
  PFStore.addToCart('pt-10', 1);
  PFStore.addToCart('trial-1', 1);
  PFStore.toggleCartItemSelected('trial-1', false);

  const sumBefore = PFStore.getCartSummary();
  assert.strictEqual(sumBefore.totalItems, 3);
  assert.strictEqual(sumBefore.selectedItems, 2);
  assert.strictEqual(sumBefore.selectedAmount, 7590000 + 4500000);

  const ordRes = PFStore.createOrderFromSelectedCart();
  assert.strictEqual(ordRes.ok, true);
  assert.strictEqual(ordRes.order.items.length, 2);
  assert.strictEqual(ordRes.order.amount, 12090000);

  // Complete payment via valid signed IPN
  const evtId = 'EVT-CART-PAID-1';
  const sig = PFSecurity.computeSimulatedSignature(ordRes.order.orderId, 'PAID', ordRes.order.amount, evtId);
  const ipnRes = PFStore.processSimulatedWebhook({
    orderId: ordRes.order.orderId,
    status: 'PAID',
    amount: ordRes.order.amount,
    eventId: evtId,
    signature: sig,
    gatewayTxnId: 'TXN-VQR-999'
  });
  assert.strictEqual(ipnRes.ok, true);
  assert.strictEqual(ordRes.order.status, 'PAID');

  // Purchased items removed from cart (only unselected trial-1 remains); ZERO PENDING orders left!
  const remainingPending = PFStore.getState().orders.filter((o) => o.status === 'PENDING' || o.status === 'PROCESSING');
  assert.strictEqual(remainingPending.length, 0, 'Sau khi thanh toán xong phải xóa sạch số đơn chờ trên icon Thanh toán');
  assert.strictEqual(PFStore.getCartSummary().totalItems, 1, '2 gói đã mua phải tự động xóa khỏi giỏ, chỉ giữ gói chưa tick');

  // Verify Order History renders on Checkout page with the new multi-item order
  const coHtml = PFPages.render('thanh-toan');
  assert.ok(coHtml.includes('order-history-section') && coHtml.includes('Lịch sử đặt hàng'), 'Trang thanh toán phải có bảng Lịch sử đặt hàng');
  assert.ok(coHtml.includes(ordRes.order.orderId) && coHtml.includes('PT 1:1 — Gói 10 Buổi'), 'Lịch sử đặt hàng phải hiển thị đầy đủ các gói đã thanh toán');

  // Verify openCartModal does NOT infinitely recurse when authenticated (works with LF or CRLF)
  const appSrc = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  assert.ok(/function openCartModal\(\)\s*\{\s*if\s*\(!isAuthenticated\(\)\)/.test(appSrc), 'openCartModal phải kiểm tra !isAuthenticated() trước khi gọi requireAuth để không bị đệ quy vô hạn');
});

const failed = results.filter((r) => !r.pass);
console.log(`\nTổng kết: ${results.length - failed.length}/${results.length} ca kiểm thử ĐẠT.`);
if (failed.length > 0) {
  process.exit(1);
}
