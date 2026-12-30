/* ==========================================================================
   PFitness — Local State Store (Packages, Slot Hold, Bookings, Orders, IPN,
   Tokens, Audit Logs & Support Tickets)
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'pfitness_demo_state_v2';

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function addDaysIso(daysFromNow) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function nowLabel() {
    const d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function hashPasswordDemo(raw) {
    const str = 'pfit_salt_v1:' + String(raw || '');
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'argon2id_demo_' + (h >>> 0).toString(16).padStart(8, '0');
  }

  function createDefaultState() {
    const sched = global.PFData.buildInitialSchedule();
    const firstOpenDay = sched.days.find(function (d) { return !d.isClosed; }) || sched.days[0];
    const sampleSlot = sched.slots.find(function (s) { return s.dateIso === firstOpenDay.dateIso && s.service === 'Gym'; }) || sched.slots[0];

    return {
      auth: {
        isAuthenticated: false,
        currentUserId: null,
        failedLoginAttempts: 0,
        lockoutUntil: 0,
        users: [
          {
            id: 'MEM-65132653',
            name: 'Lê Thành Phát',
            phone: '0912345678',
            email: 'thanhphat@pfitness-demo.vn',
            passwordHash: hashPasswordDemo('PFitness@2026'),
            level: 'Hội viên thân thiết',
            goal: 'Giảm mỡ & Tăng sức bền',
            reminderChannels: ['Email', 'Zalo'],
            isBeginner: false,
            createdAt: '26/12/2025'
          }
        ]
      },
      member: {
        id: 'MEM-65132653',
        name: 'Lê Thành Phát',
        phone: '0912345678',
        email: 'thanhphat@pfitness-demo.vn',
        goal: 'Giảm mỡ & Tăng sức bền',
        reminderChannels: ['Email', 'Zalo'],
        renewalReminderDays: 3,
        isBeginner: false
      },
      membership: {
        packageId: 'gym-yoga-12',
        packageName: 'Gym + Yoga 12 Tháng',
        status: 'ACTIVE', // ACTIVE | FROZEN | GRACE_PERIOD | PAUSED
        startDate: addDaysIso(-362),
        expiryDate: addDaysIso(3), // Đúng mốc nhắc trước 3 ngày!
        price: 7590000,
        billingCycle: '12 tháng',
        autoRenew: true,
        freezeInfo: null,
        failedChargeCount: 0,
        gracePeriodUntil: null
      },
      paymentTokens: [
        {
          id: 'pm-tok-1',
          brand: 'Visa',
          last4: '4242',
          tokenEncrypted: 'tok_aes256_pfit_****89a2',
          lastTxnId: 'TXN-PG-20251226-01',
          addedAt: '26/12/2025'
        }
      ],
      compareIds: ['gym-12', 'gym-yoga-12'],
      selectedPackageId: 'gym-yoga-12',
      cart: [], // [{ id, packageId, name, category, durationLabel, unitPrice, qty, selected, image }]
      slotHold: null, // { slotId, dateIso, timeRange, service, title, trainerId, expiresAt }
      bookingDraft: {
        step: 1,
        service: 'Gym',
        packageId: 'gym-yoga-12',
        slotId: null,
        customerName: 'Lê Thành Phát',
        customerPhone: '0912345678',
        customerEmail: 'thanhphat@pfitness-demo.vn',
        goal: 'Giảm mỡ toàn thân',
        reminderChannels: ['Email', 'Zalo'],
        healthNote: '',
        healthConsent: false,
        reschedulingBookingId: null
      },
      bookings: sampleSlot ? [
        {
          id: 'BK-2026-001',
          slotId: sampleSlot.id,
          dateIso: sampleSlot.dateIso,
          dayLabel: sampleSlot.dayLabel,
          shortDate: sampleSlot.shortDate,
          start: sampleSlot.start,
          end: sampleSlot.end,
          timeRange: sampleSlot.timeRange,
          service: sampleSlot.service,
          title: sampleSlot.title,
          trainerId: sampleSlot.trainerId,
          room: sampleSlot.room,
          customerName: 'Lê Thành Phát',
          customerPhone: '0912345678',
          customerEmail: 'thanhphat@pfitness-demo.vn',
          goal: 'Giữ dáng & tăng sức bền',
          reminderChannels: ['Email', 'Zalo'],
          status: 'CONFIRMED', // CONFIRMED | PENDING_PAYMENT | CANCELLED
          orderId: 'PF-20251226-001',
          createdAt: nowLabel()
        }
      ] : [],
      waitlist: [],
      orders: [
        {
          orderId: 'PF-20251226-001',
          packageId: 'gym-yoga-12',
          packageName: 'Gym + Yoga 12 Tháng',
          items: [
            {
              packageId: 'gym-yoga-12',
              name: 'Gym + Yoga 12 Tháng',
              durationLabel: '12 tháng',
              unitPrice: 7590000,
              qty: 1,
              subtotal: 7590000
            }
          ],
          amount: 7590000,
          method: 'Thẻ quốc tế (Redirect PCI DSS)',
          autoRenewConsent: true,
          status: 'PAID', // PENDING | PROCESSING | PAID | FAILED | CANCELLED
          gatewayTxnId: 'TXN-PG-20251226-01',
          cardBrand: 'Visa',
          cardLast4: '4242',
          tokenEncrypted: 'tok_aes256_pfit_****89a2',
          webhookVerified: true,
          webhookCount: 1,
          createdAt: '26/12/2025 09:15',
          customerName: 'Lê Thành Phát',
          customerEmail: 'thanhphat@pfitness-demo.vn',
          customerPhone: '0912345678',
          bookingId: 'BK-2026-001'
        }
      ],
      activeOrderId: null,
      processedWebhookEvents: ['EVT-20251226-INIT'],
      advisorResult: null,
      chat: {
        forceAfterHours: false,
        escalatedToAgent: false,
        messages: [
          {
            id: 'msg-welcome',
            sender: 'bot',
            source: 'Trợ lý AI PFitness',
            text: 'Chào bạn! Mình là Trợ lý AI của PFitness. Bạn có thể hỏi tự nhiên về giá gói tập, lịch trống hôm nay, tư vấn lộ trình giảm mỡ/tăng cơ hoặc kiểm tra sự cố đơn hàng nhé!',
            time: nowLabel()
          }
        ]
      },
      supportTickets: [],
      auditLogs: [
        {
          time: nowLabel(),
          actor: 'Hệ thống IPN',
          action: 'Xác thực chữ ký HMAC-SHA256 thành công cho đơn PF-20251226-001 (Visa **** 4242, token tok_aes256_pfit_****89a2).'
        },
        {
          time: nowLabel(),
          actor: 'Hệ thống Nhắc lịch',
          action: 'Lên lịch thông báo trước 3 ngày cho kỳ gia hạn gói Gym + Yoga 12 Tháng.'
        }
      ]
    };
  }

  let state = loadState();
  let scheduleCache = global.PFData.buildInitialSchedule();
  let orderSeq = 0;
  const listeners = [];

  function generateOrderId() {
    orderSeq = (orderSeq + 1) % 100;
    return 'PF-' + Date.now().toString().slice(-6) + String(orderSeq).padStart(2, '0');
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(createDefaultState(), parsed);
    } catch (err) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors in restricted mode
    }
    listeners.forEach(function (fn) {
      try { fn(state); } catch (e) { /* noop */ }
    });
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function getState() {
    return state;
  }

  function getSchedule() {
    return scheduleCache;
  }

  function resetDemoState() {
    state = createDefaultState();
    scheduleCache = global.PFData.buildInitialSchedule();
    saveState();
  }

  function addAuditLog(actor, rawAction) {
    const masked = global.PFSecurity.maskSensitiveCardData(rawAction);
    state.auditLogs.unshift({
      time: nowLabel(),
      actor: actor,
      action: masked.sanitized
    });
    if (state.auditLogs.length > 40) {
      state.auditLogs.length = 40;
    }
  }

  // Slot occupancy calculation (includes baseBooked + active bookings + active hold)
  function getSlotAvailability(slotId) {
    const slot = scheduleCache.slots.find(function (s) { return s.id === slotId; });
    if (!slot) return null;

    const now = Date.now();
    const activeHoldCount = (state.slotHold && state.slotHold.slotId === slotId && state.slotHold.expiresAt > now) ? 1 : 0;
    const confirmedBookings = state.bookings.filter(function (b) {
      return b.slotId === slotId && b.status !== 'CANCELLED' && b.id !== 'BK-2026-001';
    }).length;

    const used = Math.min(slot.capacity, slot.baseBooked + confirmedBookings + activeHoldCount);
    const remaining = Math.max(0, slot.capacity - used);
    let status = 'AVAILABLE';
    let statusText = 'Còn chỗ';
    if (remaining === 0) {
      status = 'FULL';
      statusText = 'Hết chỗ';
    } else if (remaining <= 2 || remaining / slot.capacity <= 0.25) {
      status = 'LOW';
      statusText = 'Sắp đầy';
    }

    return {
      slot: slot,
      used: used,
      remaining: remaining,
      status: status,
      statusText: statusText,
      isHeldByMe: activeHoldCount === 1
    };
  }

  function toggleComparePackage(packageId) {
    const idx = state.compareIds.indexOf(packageId);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
      saveState();
      return { ok: true, action: 'removed' };
    }
    if (state.compareIds.length >= 3) {
      return { ok: false, error: 'Bạn chỉ có thể so sánh tối đa 3 gói cùng lúc. Hãy bỏ chọn 1 gói trước.' };
    }
    state.compareIds.push(packageId);
    saveState();
    return { ok: true, action: 'added' };
  }

  function selectPackage(packageId) {
    const pkg = global.PFData.getPackageById(packageId);
    if (!pkg) return false;
    state.selectedPackageId = pkg.id;
    state.bookingDraft.packageId = pkg.id;
    if (pkg.category === 'Gym' || pkg.category === 'Yoga' || pkg.category === 'PT 1:1') {
      state.bookingDraft.service = pkg.category;
    } else {
      state.bookingDraft.service = 'Gym';
    }
    saveState();
    return true;
  }

  // 10-minute slot hold
  function holdSlot(slotId) {
    const info = getSlotAvailability(slotId);
    if (!info) return { ok: false, error: 'Không tìm thấy khung giờ này.' };
    if (info.remaining === 0 && !info.isHeldByMe) {
      return { ok: false, error: 'Khung giờ đã hết chỗ. Bạn có thể đăng ký danh sách chờ.' };
    }

    const slot = info.slot;
    const expiresAt = Date.now() + global.PFData.HOLD_DURATION_SECONDS * 1000;
    state.slotHold = {
      slotId: slot.id,
      dateIso: slot.dateIso,
      dayLabel: slot.dayLabel,
      shortDate: slot.shortDate,
      start: slot.start,
      end: slot.end,
      timeRange: slot.timeRange,
      service: slot.service,
      title: slot.title,
      trainerId: slot.trainerId,
      room: slot.room,
      expiresAt: expiresAt
    };
    state.bookingDraft.slotId = slot.id;
    state.bookingDraft.service = slot.service;
    addAuditLog('Đặt lịch', 'Giữ chỗ 10 phút cho khung giờ ' + slot.timeRange + ' ngày ' + slot.shortDate + ' (' + slot.title + ').');
    saveState();
    return { ok: true, hold: state.slotHold };
  }

  function releaseHold(reason) {
    if (!state.slotHold) return;
    const prev = state.slotHold;
    state.slotHold = null;
    if (state.bookingDraft.slotId === prev.slotId) {
      state.bookingDraft.slotId = null;
    }
    if (reason) {
      addAuditLog('Đặt lịch', reason + ' (' + prev.timeRange + ' ngày ' + prev.shortDate + ').');
    }
    saveState();
  }

  function checkHoldExpiration() {
    if (state.slotHold && state.slotHold.expiresAt <= Date.now()) {
      releaseHold('Hết thời gian giữ chỗ 10 phút — hệ thống tự động nhả chỗ');
      return true;
    }
    return false;
  }

  // Duplicate booking check (same date + overlapping time for same phone or email)
  function findDuplicateBooking(dateIso, start, end, phone, email, ignoreBookingId) {
    const cleanPhone = String(phone || '').replace(/[\s.\-]/g, '');
    const cleanEmail = String(email || '').trim().toLowerCase();
    return state.bookings.find(function (b) {
      if (b.status === 'CANCELLED') return false;
      if (ignoreBookingId && b.id === ignoreBookingId) return false;
      if (b.dateIso !== dateIso) return false;
      const sameUser = (cleanPhone && b.customerPhone.replace(/[\s.\-]/g, '') === cleanPhone) ||
                       (cleanEmail && b.customerEmail.toLowerCase() === cleanEmail);
      if (!sameUser) return false;
      // Overlap check: startA < endB && startB < endA
      return start < b.end && b.start < end;
    }) || null;
  }

  function joinWaitlist(slotId, name, phone, email) {
    const slot = scheduleCache.slots.find(function (s) { return s.id === slotId; });
    if (!slot) return { ok: false, error: 'Không tìm thấy lớp.' };
    const exists = state.waitlist.some(function (w) {
      return w.slotId === slotId && w.phone === phone;
    });
    if (exists) {
      return { ok: false, error: 'Số điện thoại này đã có trong danh sách chờ của khung giờ này.' };
    }
    const entry = {
      id: 'WL-' + Date.now().toString().slice(-5),
      slotId: slot.id,
      title: slot.title,
      dateIso: slot.dateIso,
      shortDate: slot.shortDate,
      timeRange: slot.timeRange,
      name: name,
      phone: phone,
      email: email,
      createdAt: nowLabel()
    };
    state.waitlist.unshift(entry);
    addAuditLog('Danh sách chờ', 'Đăng ký danh sách chờ cho ' + slot.title + ' (' + slot.shortDate + ' ' + slot.timeRange + ').');
    saveState();
    return { ok: true, entry: entry };
  }

  function confirmBookingAndCreateOrder(draftInput) {
    const slot = scheduleCache.slots.find(function (s) { return s.id === draftInput.slotId; });
    if (!slot) {
      return { ok: false, error: 'Vui lòng chọn một khung giờ tập hợp lệ trước khi xác nhận.' };
    }

    const dup = findDuplicateBooking(
      slot.dateIso,
      slot.start,
      slot.end,
      draftInput.customerPhone,
      draftInput.customerEmail,
      draftInput.reschedulingBookingId
    );
    if (dup) {
      return {
        ok: false,
        duplicate: dup,
        error: 'Phát hiện đặt trùng giờ! Bạn đã có lịch "' + dup.title + '" vào ' + dup.timeRange + ' ngày ' + dup.shortDate + ' (Mã: ' + dup.id + ').'
      };
    }

    // If rescheduling an existing booking
    if (draftInput.reschedulingBookingId) {
      const existing = state.bookings.find(function (b) { return b.id === draftInput.reschedulingBookingId; });
      if (existing) {
        existing.slotId = slot.id;
        existing.dateIso = slot.dateIso;
        existing.dayLabel = slot.dayLabel;
        existing.shortDate = slot.shortDate;
        existing.start = slot.start;
        existing.end = slot.end;
        existing.timeRange = slot.timeRange;
        existing.service = slot.service;
        existing.title = slot.title;
        existing.trainerId = slot.trainerId;
        existing.room = slot.room;
        existing.reminderChannels = draftInput.reminderChannels.slice();
        state.bookingDraft.reschedulingBookingId = null;
        state.slotHold = null;
        addAuditLog('Đổi lịch', 'Đổi lịch ' + existing.id + ' sang ' + slot.shortDate + ' ' + slot.timeRange + '.');
        saveState();
        return { ok: true, booking: existing, order: null, rescheduled: true };
      }
    }

    const isFreeConsult = slot.service === 'Tư vấn / InBody' && !draftInput.chargePackage;
    const pkg = isFreeConsult ? null : global.PFData.getPackageById(draftInput.packageId || state.selectedPackageId);

    const bookingId = 'BK-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
    const orderId = pkg ? generateOrderId() : null;

    const booking = {
      id: bookingId,
      slotId: slot.id,
      dateIso: slot.dateIso,
      dayLabel: slot.dayLabel,
      shortDate: slot.shortDate,
      start: slot.start,
      end: slot.end,
      timeRange: slot.timeRange,
      service: slot.service,
      title: slot.title,
      trainerId: slot.trainerId,
      room: slot.room,
      customerName: draftInput.customerName.trim(),
      customerPhone: draftInput.customerPhone.trim(),
      customerEmail: draftInput.customerEmail.trim(),
      goal: draftInput.goal,
      reminderChannels: draftInput.reminderChannels.slice(),
      healthNote: draftInput.healthConsent ? draftInput.healthNote.trim() : '',
      healthConsent: Boolean(draftInput.healthConsent),
      status: pkg ? 'PENDING_PAYMENT' : 'CONFIRMED',
      orderId: orderId,
      createdAt: nowLabel()
    };

    state.bookings.unshift(booking);

    let order = null;
    if (pkg) {
      order = {
        orderId: orderId,
        packageId: pkg.id,
        packageName: pkg.name,
        items: [
          {
            packageId: pkg.id,
            name: pkg.name,
            durationLabel: pkg.durationLabel,
            unitPrice: pkg.price,
            qty: 1,
            subtotal: pkg.price
          }
        ],
        amount: pkg.price,
        method: null,
        autoRenewConsent: false,
        status: 'PENDING',
        gatewayTxnId: null,
        cardBrand: null,
        cardLast4: null,
        tokenEncrypted: null,
        webhookVerified: false,
        webhookCount: 0,
        createdAt: nowLabel(),
        customerName: booking.customerName,
        customerEmail: booking.customerEmail,
        customerPhone: booking.customerPhone,
        bookingId: booking.id
      };
      state.orders.unshift(order);
      state.activeOrderId = order.orderId;
    } else {
      state.slotHold = null;
    }

    addAuditLog('Đặt lịch', 'Tạo lịch ' + booking.id + ' (' + slot.shortDate + ' ' + slot.timeRange + ')' + (order ? ' kèm đơn hàng ' + order.orderId : ' — tư vấn miễn phí'));
    saveState();
    return { ok: true, booking: booking, order: order, rescheduled: false };
  }

  // ========================================================================
  // SHOPPING CART (Giỏ hàng) & MULTI-ITEM CHECKOUT
  // ========================================================================
  function ensureCartArray() {
    if (!Array.isArray(state.cart)) state.cart = [];
    return state.cart;
  }

  function addToCart(packageId, qty) {
    const pkg = global.PFData.getPackageById(packageId);
    if (!pkg) return { ok: false, error: 'Không tìm thấy gói dịch vụ.' };
    const cart = ensureCartArray();
    const addQty = Math.max(1, Number(qty) || 1);
    const existing = cart.find(function (c) { return c.packageId === pkg.id; });
    if (existing) {
      existing.qty = Math.min(5, existing.qty + addQty);
      existing.selected = true;
    } else {
      cart.push({
        id: 'cart-' + pkg.id,
        packageId: pkg.id,
        name: pkg.name,
        category: pkg.category,
        durationLabel: pkg.durationLabel,
        unitPrice: pkg.price,
        qty: addQty,
        selected: true,
        image: pkg.image
      });
    }
    state.selectedPackageId = pkg.id;
    addAuditLog('Giỏ hàng', 'Thêm gói ' + pkg.name + ' vào giỏ hàng.');
    saveState();
    return { ok: true, cart: cart, pkg: pkg };
  }

  function toggleCartItemSelected(packageId, selected) {
    const cart = ensureCartArray();
    const item = cart.find(function (c) { return c.packageId === packageId; });
    if (!item) return;
    item.selected = typeof selected === 'boolean' ? selected : !item.selected;
    saveState();
  }

  function updateCartItemQty(packageId, delta) {
    const cart = ensureCartArray();
    const item = cart.find(function (c) { return c.packageId === packageId; });
    if (!item) return;
    item.qty = item.qty + Number(delta || 0);
    if (item.qty <= 0) {
      state.cart = cart.filter(function (c) { return c.packageId !== packageId; });
    } else if (item.qty > 5) {
      item.qty = 5;
    }
    saveState();
  }

  function removeFromCart(packageId) {
    const cart = ensureCartArray();
    state.cart = cart.filter(function (c) { return c.packageId !== packageId; });
    saveState();
  }

  function clearCart() {
    state.cart = [];
    saveState();
  }

  function getCartSummary() {
    const cart = ensureCartArray();
    let totalItems = 0;
    let selectedItems = 0;
    let selectedAmount = 0;
    cart.forEach(function (c) {
      totalItems += c.qty;
      if (c.selected) {
        selectedItems += c.qty;
        selectedAmount += c.unitPrice * c.qty;
      }
    });
    return {
      items: cart,
      totalItems: totalItems,
      selectedItems: selectedItems,
      selectedAmount: selectedAmount
    };
  }

  function createOrderFromSelectedCart() {
    const cart = ensureCartArray();
    const chosen = cart.filter(function (c) { return c.selected && c.qty > 0; });
    if (chosen.length === 0) {
      return { ok: false, error: 'Vui lòng chọn ít nhất 1 gói trong giỏ hàng trước khi thanh toán.' };
    }

    // Cancel stale unpaid cart drafts so old PENDING orders don't pile up
    state.orders.forEach(function (o) {
      if (o.status === 'PENDING' && o.source === 'CART_DRAFT') {
        o.status = 'CANCELLED';
      }
    });

    const items = chosen.map(function (c) {
      return {
        packageId: c.packageId,
        name: c.name,
        durationLabel: c.durationLabel,
        unitPrice: c.unitPrice,
        qty: c.qty,
        subtotal: c.unitPrice * c.qty
      };
    });
    const totalAmount = items.reduce(function (sum, it) { return sum + it.subtotal; }, 0);
    const titleSummary = items.length === 1
      ? items[0].name + (items[0].qty > 1 ? ' (x' + items[0].qty + ')' : '')
      : items[0].name + ' + ' + (items.length - 1) + ' gói khác';

    const orderId = generateOrderId();
    const order = {
      orderId: orderId,
      packageId: items[0].packageId,
      packageName: titleSummary,
      items: items,
      cartPackageIds: chosen.map(function (c) { return c.packageId; }),
      amount: totalAmount,
      method: null,
      autoRenewConsent: false,
      status: 'PENDING',
      source: 'CART_DRAFT',
      gatewayTxnId: null,
      cardBrand: null,
      cardLast4: null,
      tokenEncrypted: null,
      webhookVerified: false,
      webhookCount: 0,
      createdAt: nowLabel(),
      customerName: state.member.name,
      customerEmail: state.member.email,
      customerPhone: state.member.phone,
      bookingId: null
    };
    state.orders.unshift(order);
    state.activeOrderId = order.orderId;
    state.selectedPackageId = items[0].packageId;
    addAuditLog('Đơn hàng', 'Khởi tạo đơn ' + order.orderId + ' từ giỏ hàng (' + items.length + ' mục — ' + global.PFSecurity.formatVnd(totalAmount) + ').');
    saveState();
    return { ok: true, order: order };
  }

  function createOrderForPackageOnly(packageId) {
    const pkg = global.PFData.getPackageById(packageId);
    if (!pkg) return null;

    // Replace previous abandoned unpaid quick-buy drafts so badge count never inflates
    state.orders.forEach(function (o) {
      if (o.status === 'PENDING' && (o.source === 'QUICK_DRAFT' || o.source === 'CART_DRAFT')) {
        o.status = 'CANCELLED';
      }
    });

    const orderId = generateOrderId();
    const order = {
      orderId: orderId,
      packageId: pkg.id,
      packageName: pkg.name,
      items: [
        {
          packageId: pkg.id,
          name: pkg.name,
          durationLabel: pkg.durationLabel,
          unitPrice: pkg.price,
          qty: 1,
          subtotal: pkg.price
        }
      ],
      amount: pkg.price,
      method: null,
      autoRenewConsent: false,
      status: 'PENDING',
      source: 'QUICK_DRAFT',
      gatewayTxnId: null,
      cardBrand: null,
      cardLast4: null,
      tokenEncrypted: null,
      webhookVerified: false,
      webhookCount: 0,
      createdAt: nowLabel(),
      customerName: state.member.name,
      customerEmail: state.member.email,
      customerPhone: state.member.phone,
      bookingId: null
    };
    state.orders.unshift(order);
    state.activeOrderId = order.orderId;
    state.selectedPackageId = pkg.id;
    addAuditLog('Đơn hàng', 'Khởi tạo đơn hàng ' + order.orderId + ' cho gói ' + pkg.name + '.');
    saveState();
    return order;
  }

  function markCounterOrderConfirmed(orderId) {
    const order = state.orders.find(function (o) { return o.orderId === orderId; });
    if (!order) return null;
    order.status = 'PENDING';
    order.source = 'COUNTER_CONFIRMED';
    // Remove checked-out items from cart once user confirmed counter order
    if (Array.isArray(order.cartPackageIds) && order.cartPackageIds.length) {
      state.cart = ensureCartArray().filter(function (c) {
        return order.cartPackageIds.indexOf(c.packageId) === -1;
      });
    }
    state.activeOrderId = order.orderId;
    addAuditLog('Trả tại quầy', 'Xác nhận đơn giữ chỗ tại quầy ' + order.orderId + ' (giữ đơn 24h).');
    saveState();
    return order;
  }

  function updateOrderBeforeGateway(orderId, method, autoRenewConsent) {
    const order = state.orders.find(function (o) { return o.orderId === orderId; });
    if (!order) return null;
    order.method = method;
    order.autoRenewConsent = Boolean(autoRenewConsent);
    saveState();
    return order;
  }

  /**
   * Simulates server-side IPN/Webhook verification with cryptographic signature check
   * and idempotency protection against duplicate webhook deliveries.
   */
  function processSimulatedWebhook(payload) {
    if (!payload || !payload.orderId || !payload.eventId) {
      return { ok: false, code: 'INVALID_PAYLOAD', message: 'Thiếu dữ liệu webhook.' };
    }

    // 1. Signature verification
    if (!global.PFSecurity.verifySimulatedSignature(payload)) {
      addAuditLog('Bảo mật IPN', 'TỪ CHỐI webhook giả mạo sai chữ ký cho đơn ' + payload.orderId + ' (eventId: ' + payload.eventId + ').');
      saveState();
      return { ok: false, code: 'INVALID_SIGNATURE', message: 'Từ chối webhook: Chữ ký số không hợp lệ (nghi ngờ giả mạo).' };
    }

    const order = state.orders.find(function (o) { return o.orderId === payload.orderId; });
    if (!order) {
      return { ok: false, code: 'ORDER_NOT_FOUND', message: 'Không tìm thấy đơn hàng ' + payload.orderId };
    }

    // 2. Amount integrity check
    if (Number(payload.amount) !== Number(order.amount)) {
      addAuditLog('Bảo mật IPN', 'TỪ CHỐI webhook sai lệch số tiền cho đơn ' + order.orderId + '.');
      saveState();
      return { ok: false, code: 'AMOUNT_MISMATCH', message: 'Từ chối webhook: Số tiền không khớp với đơn hàng.' };
    }

    // 3. Idempotency check (anti-duplicate webhook processing)
    if (state.processedWebhookEvents.indexOf(payload.eventId) !== -1) {
      addAuditLog('IPN Idempotency', 'Bỏ qua webhook gửi lặp (eventId: ' + payload.eventId + ') cho đơn ' + order.orderId + ' — không cộng dồn hay kích hoạt lại.');
      saveState();
      return {
        ok: true,
        duplicate: true,
        order: order,
        message: 'Webhook gửi lặp (eventId ' + payload.eventId + ') đã được phát hiện và bỏ qua an toàn nhờ khóa chống trùng (Idempotency).'
      };
    }

    state.processedWebhookEvents.push(payload.eventId);
    order.webhookCount = (order.webhookCount || 0) + 1;
    order.webhookVerified = true;
    order.gatewayTxnId = payload.gatewayTxnId || ('TXN-PG-' + Date.now().toString().slice(-6));
    order.lastEventId = payload.eventId;

    if (payload.status === 'PAID') {
      order.status = 'PAID';
      order.paidAt = nowLabel();
      if (payload.cardBrand) order.cardBrand = payload.cardBrand;
      if (payload.cardLast4) order.cardLast4 = payload.cardLast4;

      // Remove purchased items from shopping cart so cart & payment badges clear immediately!
      const paidPkgIds = Array.isArray(order.cartPackageIds) && order.cartPackageIds.length
        ? order.cartPackageIds
        : (Array.isArray(order.items) ? order.items.map(function (it) { return it.packageId; }) : [order.packageId]);
      state.cart = ensureCartArray().filter(function (c) {
        return paidPkgIds.indexOf(c.packageId) === -1;
      });

      // Clear any other stale unpaid draft orders so payment icon badge drops cleanly to 0
      state.orders.forEach(function (o) {
        if (o.orderId !== order.orderId && o.status === 'PENDING') {
          o.status = 'CANCELLED';
        }
      });

      // Confirm linked booking & release temporary hold
      if (order.bookingId) {
        const bk = state.bookings.find(function (b) { return b.id === order.bookingId; });
        if (bk) bk.status = 'CONFIRMED';
      }
      state.slotHold = null;

      // Activate membership package
      const pkg = global.PFData.getPackageById(order.packageId);
      if (pkg) {
        state.membership.packageId = pkg.id;
        state.membership.packageName = pkg.name;
        state.membership.status = 'ACTIVE';
        state.membership.startDate = addDaysIso(0);
        state.membership.expiryDate = addDaysIso(pkg.durationMonths * 30);
        state.membership.price = pkg.price;
        state.membership.billingCycle = pkg.durationLabel;
        state.membership.autoRenew = Boolean(order.autoRenewConsent);
        state.membership.failedChargeCount = 0;
        state.membership.gracePeriodUntil = null;
      }

      // Tokenization for recurring consent ONLY
      if (order.autoRenewConsent && payload.cardLast4) {
        const tokenEnc = global.PFSecurity.generateEncryptedTokenDemo();
        order.tokenEncrypted = tokenEnc;
        const already = state.paymentTokens.some(function (t) { return t.last4 === payload.cardLast4 && t.brand === payload.cardBrand; });
        if (!already) {
          state.paymentTokens.unshift({
            id: 'pm-tok-' + Date.now().toString().slice(-5),
            brand: payload.cardBrand || 'Visa',
            last4: payload.cardLast4,
            tokenEncrypted: tokenEnc,
            lastTxnId: order.gatewayTxnId,
            addedAt: nowLabel()
          });
        }
      }

      addAuditLog('IPN Thành công', 'Xác nhận PAID cho đơn ' + order.orderId + ' (eventId: ' + payload.eventId + ', TXN: ' + order.gatewayTxnId + ').');
    } else if (payload.status === 'FAILED') {
      order.status = 'FAILED';
      order.failReason = payload.reason || 'Ngân hàng phát hành từ chối hoặc xác thực 3-D Secure không thành công.';
      addAuditLog('IPN Thất bại', 'Đơn ' + order.orderId + ' thất bại: ' + order.failReason);
    } else if (payload.status === 'CANCELLED') {
      order.status = 'CANCELLED';
      addAuditLog('Thanh toán', 'Khách hàng hủy phiên tại cổng thanh toán cho đơn ' + order.orderId + '.');
    } else if (payload.status === 'PROCESSING') {
      order.status = 'PROCESSING';
      addAuditLog('IPN Đang xử lý', 'Đơn ' + order.orderId + ' đang chờ ngân hàng đối soát — chưa kích hoạt gói.');
    }

    saveState();
    return { ok: true, duplicate: false, order: order, message: 'Đã xử lý IPN hợp lệ cho đơn ' + order.orderId + '.' };
  }

  function cancelBooking(bookingId) {
    const bk = state.bookings.find(function (b) { return b.id === bookingId; });
    if (!bk) return { ok: false, error: 'Không tìm thấy lịch đặt.' };

    const startDt = new Date(bk.dateIso + 'T' + bk.start + ':00');
    const hoursUntil = (startDt.getTime() - Date.now()) / 3600000;
    const freeCancel = hoursUntil >= global.PFData.CANCELLATION_POLICY_HOURS;

    bk.status = 'CANCELLED';
    bk.cancelNote = freeCancel
      ? 'Hủy miễn phí (trước giờ tập >= 4 giờ)'
      : 'Hủy muộn (trong vòng < 4 giờ trước giờ tập — không hoàn buổi lẻ theo chính sách)';
    addAuditLog('Hủy lịch', 'Hủy lịch ' + bk.id + ': ' + bk.cancelNote);
    saveState();
    return { ok: true, freeCancel: freeCancel, booking: bk };
  }

  function toggleAutoRenew(enabled) {
    state.membership.autoRenew = Boolean(enabled);
    addAuditLog('Hội viên định kỳ', enabled ? 'Bật tự động gia hạn gói tập.' : 'Hủy tự động gia hạn ngay trong tài khoản hội viên.');
    saveState();
  }

  function freezeMembership(days, reason) {
    const d = Math.max(7, Math.min(60, Number(days) || 14));
    state.membership.status = 'FROZEN';
    state.membership.freezeInfo = {
      days: d,
      reason: reason || 'Đi công tác / lý do cá nhân',
      requestedAt: nowLabel()
    };
    const currExp = new Date(state.membership.expiryDate + 'T00:00:00');
    currExp.setDate(currExp.getDate() + d);
    state.membership.expiryDate = currExp.getFullYear() + '-' + pad2(currExp.getMonth() + 1) + '-' + pad2(currExp.getDate());
    addAuditLog('Bảo lưu gói', 'Bảo lưu gói ' + d + ' ngày. Ngày hết hạn mới: ' + state.membership.expiryDate + '.');
    saveState();
  }

  function unfreezeMembership() {
    state.membership.status = 'ACTIVE';
    state.membership.freezeInfo = null;
    addAuditLog('Bảo lưu gói', 'Kích hoạt lại gói tập đang bảo lưu.');
    saveState();
  }

  function removePaymentToken(tokenId) {
    const tok = state.paymentTokens.find(function (t) { return t.id === tokenId; });
    if (!tok) return false;
    state.paymentTokens = state.paymentTokens.filter(function (t) { return t.id !== tokenId; });
    if (state.paymentTokens.length === 0) {
      state.membership.autoRenew = false;
    }
    addAuditLog('Bảo mật thẻ (MFA)', 'Đã xóa phương thức thanh toán liên kết ' + tok.brand + ' **** ' + tok.last4 + ' và gửi lệnh thu hồi token sang cổng thanh toán.');
    saveState();
    return true;
  }

  function simulateRecurringFailure() {
    state.membership.status = 'GRACE_PERIOD';
    state.membership.failedChargeCount = (state.membership.failedChargeCount || 0) + 1;
    state.membership.gracePeriodUntil = addDaysIso(7);
    addAuditLog('Thanh toán định kỳ', 'Mô phỏng trừ tiền định kỳ thất bại lần ' + state.membership.failedChargeCount + '. Kích hoạt ân hạn 7 ngày (đến ' + state.membership.gracePeriodUntil + '), lên lịch thử lại D+1, D+3, D+5.');
    saveState();
  }

  function resolveRecurringFailure() {
    state.membership.status = 'ACTIVE';
    state.membership.failedChargeCount = 0;
    state.membership.gracePeriodUntil = null;
    addAuditLog('Thanh toán định kỳ', 'Hội viên đã cập nhật phương thức thanh toán qua redirect cổng thanh toán. Gói hoạt động bình thường trở lại.');
    saveState();
  }

  function appendChatMessage(sender, rawText, sourceLabel) {
    const check = global.PFSecurity.maskSensitiveCardData(rawText);
    const msg = {
      id: 'msg-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      sender: sender,
      text: check.sanitized,
      source: sourceLabel || '',
      time: nowLabel(),
      wasMasked: check.detected
    };
    state.chat.messages.push(msg);
    if (check.detected) {
      addAuditLog('DLP Live Chat', 'Đã tự động che dữ liệu nhạy cảm (' + check.reasons.join(', ') + ') trước khi gửi và lưu hội thoại.');
    }
    saveState();
    return { message: msg, dlp: check };
  }

  function clearChatHistory() {
    state.chat.escalatedToAgent = false;
    state.chat.messages = [
      {
        id: 'msg-welcome-' + Date.now(),
        sender: 'bot',
        source: 'Trợ lý AI PFitness',
        text: 'Đã làm mới cuộc trò chuyện! Mình là Trợ lý AI PFitness — bạn cần hỗ trợ giá gói tập, lịch trống, tư vấn liệu trình hay kiểm tra đơn hàng nào ạ?',
        time: nowLabel()
      }
    ];
    addAuditLog('Hỗ trợ tư vấn', 'Hội viên đã xóa lịch sử trò chuyện trong khung chat.');
    saveState();
    return state.chat.messages;
  }

  function createSupportTicket(topic, detail, orderId) {
    const maskedDetail = global.PFSecurity.maskSensitiveCardData(detail).sanitized;
    const ticket = {
      id: 'TKT-' + Date.now().toString().slice(-6),
      topic: topic,
      detail: maskedDetail,
      orderId: orderId || (state.orders[0] ? state.orders[0].orderId : 'Không có'),
      status: 'Đang chờ phản hồi',
      sla: 'Phản hồi trong vòng 30 phút kể từ 6:30 sáng ngày làm việc kế tiếp (Thứ 2 – Thứ 7)',
      createdAt: nowLabel()
    };
    state.supportTickets.unshift(ticket);
    addAuditLog('Phiếu hỗ trợ', 'Tạo phiếu ngoài giờ ' + ticket.id + ' cho đơn ' + ticket.orderId + '.');
    saveState();
    return ticket;
  }

  // Authentication & Beginner Onboarding
  function syncActiveMember(user) {
    state.member.id = user.id;
    state.member.name = user.name;
    state.member.phone = user.phone;
    state.member.email = user.email;
    state.member.goal = user.goal || 'Giảm mỡ & Săn chắc';
    state.member.reminderChannels = (user.reminderChannels && user.reminderChannels.length) ? user.reminderChannels.slice() : ['Email', 'Zalo'];
    state.member.isBeginner = Boolean(user.isBeginner);

    state.bookingDraft.customerName = user.name;
    state.bookingDraft.customerPhone = user.phone;
    state.bookingDraft.customerEmail = user.email;
    state.bookingDraft.goal = user.goal || state.bookingDraft.goal;
    state.bookingDraft.reminderChannels = state.member.reminderChannels.slice();
  }

  function registerBeginner(input) {
    const name = String(input.name || '').trim();
    const phone = String(input.phone || '').replace(/[\s.\-]/g, '');
    const email = String(input.email || '').trim().toLowerCase();
    const password = String(input.password || '');
    const goal = String(input.goal || 'Trải nghiệm 299k + 2 buổi PT');
    const level = String(input.level || 'Mới bắt đầu');
    const channels = Array.isArray(input.reminderChannels) && input.reminderChannels.length ? input.reminderChannels : ['Email', 'Zalo'];

    if (name.length < 2) return { ok: false, field: 'name', error: 'Vui lòng nhập họ và tên từ 2 ký tự trở lên.' };
    if (!global.PFSecurity.isValidVnPhone(phone)) return { ok: false, field: 'phone', error: 'Số điện thoại Việt Nam chưa hợp lệ (VD: 0912345678).' };
    if (!global.PFSecurity.isValidEmail(email)) return { ok: false, field: 'email', error: 'Email chưa đúng định dạng.' };
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return { ok: false, field: 'password', error: 'Mật khẩu tối thiểu 8 ký tự, bao gồm cả chữ cái và chữ số.' };
    }
    if (!input.privacyConsent) {
      return { ok: false, field: 'privacyConsent', error: 'Vui lòng tích đồng ý Chính sách bảo mật & Luật BVDLCN 91/2025/QH15.' };
    }

    const exists = state.auth.users.some(function (u) {
      return u.email.toLowerCase() === email || u.phone.replace(/[\s.\-]/g, '') === phone;
    });
    if (exists) {
      return { ok: false, field: 'email', error: 'Email hoặc số điện thoại này đã được đăng ký. Vui lòng chuyển sang tab Đăng nhập.' };
    }

    const newUser = {
      id: 'NEW-' + Date.now().toString().slice(-6),
      name: name,
      phone: phone,
      email: email,
      passwordHash: hashPasswordDemo(password),
      level: level,
      goal: goal,
      reminderChannels: channels,
      isBeginner: true,
      createdAt: nowLabel()
    };

    state.auth.users.unshift(newUser);
    state.auth.isAuthenticated = true;
    state.auth.currentUserId = newUser.id;
    state.auth.failedLoginAttempts = 0;
    state.auth.lockoutUntil = 0;
    syncActiveMember(newUser);

    addAuditLog('Đăng ký người mới', 'Tạo tài khoản ' + newUser.id + ' (' + newUser.email + ') — mục tiêu: ' + goal + '. Không thu thập dữ liệu thẻ.');
    saveState();
    return { ok: true, user: newUser };
  }

  function loginUser(identifier, password) {
    const now = Date.now();
    if (state.auth.lockoutUntil && state.auth.lockoutUntil > now) {
      const waitSec = Math.ceil((state.auth.lockoutUntil - now) / 1000);
      return { ok: false, locked: true, error: 'Tài khoản tạm khóa bảo vệ (nhập sai quá 5 lần). Vui lòng thử lại sau ' + waitSec + ' giây.' };
    }

    const idNorm = String(identifier || '').trim().toLowerCase();
    const phoneNorm = idNorm.replace(/[\s.\-]/g, '');
    const pwHash = hashPasswordDemo(password);

    const user = state.auth.users.find(function (u) {
      return (u.email.toLowerCase() === idNorm || u.phone.replace(/[\s.\-]/g, '') === phoneNorm) && u.passwordHash === pwHash;
    });

    if (!user) {
      state.auth.failedLoginAttempts = (state.auth.failedLoginAttempts || 0) + 1;
      if (state.auth.failedLoginAttempts >= 5) {
        state.auth.lockoutUntil = now + 60000;
        addAuditLog('Bảo mật IAM', 'Khóa tạm 60 giây do nhập sai mật khẩu 5 lần liên tiếp (chống Account Takeover).');
        saveState();
        return { ok: false, locked: true, error: 'Bạn đã nhập sai 5 lần liên tiếp. Hệ thống tạm khóa đăng nhập 60 giây để bảo vệ tài khoản.' };
      }
      const left = 5 - state.auth.failedLoginAttempts;
      saveState();
      return { ok: false, error: 'Email/SĐT hoặc mật khẩu chưa chính xác (còn ' + left + ' lần thử).' };
    }

    state.auth.isAuthenticated = true;
    state.auth.currentUserId = user.id;
    state.auth.failedLoginAttempts = 0;
    state.auth.lockoutUntil = 0;
    syncActiveMember(user);
    addAuditLog('Đăng nhập', 'Hội viên ' + user.id + ' đăng nhập thành công.');
    saveState();
    return { ok: true, user: user };
  }

  function loginDemoMember() {
    const demoUser = state.auth.users.find(function (u) { return u.id === 'MEM-65132653'; }) || state.auth.users[0];
    if (!demoUser) return { ok: false };
    state.auth.isAuthenticated = true;
    state.auth.currentUserId = demoUser.id;
    state.auth.failedLoginAttempts = 0;
    state.auth.lockoutUntil = 0;
    syncActiveMember(demoUser);
    addAuditLog('Đăng nhập', 'Đăng nhập nhanh tài khoản hội viên mẫu ' + demoUser.id + '.');
    saveState();
    return { ok: true, user: demoUser };
  }

  function logoutUser() {
    const prevId = state.auth.currentUserId || state.member.id;
    state.auth.isAuthenticated = false;
    state.auth.currentUserId = null;
    addAuditLog('Đăng xuất', 'Hội viên ' + prevId + ' đã đăng xuất phiên an toàn.');
    saveState();
  }

  global.PFStore = {
    getState: getState,
    getSchedule: getSchedule,
    saveState: saveState,
    subscribe: subscribe,
    resetDemoState: resetDemoState,
    addAuditLog: addAuditLog,
    getSlotAvailability: getSlotAvailability,
    toggleComparePackage: toggleComparePackage,
    selectPackage: selectPackage,
    holdSlot: holdSlot,
    releaseHold: releaseHold,
    checkHoldExpiration: checkHoldExpiration,
    findDuplicateBooking: findDuplicateBooking,
    joinWaitlist: joinWaitlist,
    confirmBookingAndCreateOrder: confirmBookingAndCreateOrder,
    addToCart: addToCart,
    toggleCartItemSelected: toggleCartItemSelected,
    updateCartItemQty: updateCartItemQty,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    getCartSummary: getCartSummary,
    createOrderFromSelectedCart: createOrderFromSelectedCart,
    createOrderForPackageOnly: createOrderForPackageOnly,
    markCounterOrderConfirmed: markCounterOrderConfirmed,
    updateOrderBeforeGateway: updateOrderBeforeGateway,
    processSimulatedWebhook: processSimulatedWebhook,
    cancelBooking: cancelBooking,
    toggleAutoRenew: toggleAutoRenew,
    freezeMembership: freezeMembership,
    unfreezeMembership: unfreezeMembership,
    removePaymentToken: removePaymentToken,
    simulateRecurringFailure: simulateRecurringFailure,
    resolveRecurringFailure: resolveRecurringFailure,
    appendChatMessage: appendChatMessage,
    clearChatHistory: clearChatHistory,
    createSupportTicket: createSupportTicket,
    registerBeginner: registerBeginner,
    loginUser: loginUser,
    loginDemoMember: loginDemoMember,
    logoutUser: logoutUser
  };
})(window);
