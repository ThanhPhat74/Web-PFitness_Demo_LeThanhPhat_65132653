/* ==========================================================================
   PFitness — AI Chat Engine (Real Gemini / OpenAI / Same-Origin Proxy +
   Smart Context-Aware Vietnamese Conversational Engine)
   SECURITY: Strictly runs DLP card/CVV/OTP masking BEFORE any AI request!
   ========================================================================== */

(function (global) {
  'use strict';

  const CONFIG_KEY = 'pfitness_ai_config_v1';

  function loadConfig() {
    return {
      provider: 'auto', // Mặc định Tự động (Proxy /api/chat -> AI Nội bộ PFitness)
      apiKey: '',
      model: 'gemini-2.5-flash'
    };
  }

  function saveConfig(cfg) {
    try {
      global.sessionStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    } catch (e) { /* noop */ }
  }

  function buildLiveSystemPrompt() {
    const state = global.PFStore.getState();
    const order = state.orders.find(function (o) { return o.orderId === state.activeOrderId; }) || state.orders[0];
    const activeBookings = state.bookings.filter(function (b) { return b.status !== 'CANCELLED'; }).slice(0, 3);
    const sched = global.PFStore.getSchedule();
    const todayOpen = sched.days.find(function (d) { return !d.isClosed; });
    const todaySlots = todayOpen
      ? sched.slots.filter(function (s) { return s.dateIso === todayOpen.dateIso; }).map(function (s) {
          const av = global.PFStore.getSlotAvailability(s.id);
          return s.timeRange + ' ' + s.service + ' (' + av.statusText + ' ' + av.remaining + '/' + s.capacity + ')';
        })
      : [];

    return [
      'Bạn là Trợ lý AI CSKH & Tư vấn chính thức của trung tâm thể hình PFitness (Việt Nam). Trả lời hoàn toàn bằng tiếng Việt tự nhiên, thân thiện, ngắn gọn, rõ ràng (tối đa 4-6 câu hoặc gạch đầu dòng ngắn).',
      '',
      'QUY TẮC BẢO MẬT BẮT BUỘC (PCI DSS 4.0.1 & Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15):',
      '- TUYỆT ĐỐI KHÔNG bao giờ yêu cầu khách hàng cung cấp số thẻ, ngày hết hạn, mã CVV/CVC hay mã OTP ngân hàng.',
      '- PFitness dùng cơ chế chuyển hướng (Redirect) sang cổng thanh toán được cấp phép; website không có ô nhập thẻ; hội viên định kỳ chỉ lưu token mã hóa, loại thẻ, 4 số cuối và mã giao dịch.',
      '- Nếu khách hỏi về bệnh lý/y khoa, nhấn mạnh rõ đây chỉ là tư vấn vận động thể chất, không phải tư vấn y khoa.',
      '',
      'THÔNG TIN TRUNG TÂM PFITNESS:',
      '- Dịch vụ: Gym, Yoga, PT 1:1, đo InBody 770. Giờ mở cửa: 6:30–22:00 (Thứ 2 – Thứ 7), NGHỈ CHỦ NHẬT.',
      '- Chính sách: Giữ chỗ 10 phút khi đặt lịch; đổi/hủy lịch miễn phí trước giờ tập tối thiểu 4 giờ; nhắc lịch trước 24h & 2h (Email/SMS/Zalo + Google Calendar/.ics); nhắc gia hạn định kỳ trước 3 ngày; ô tự động gia hạn không tích sẵn và hủy được ngay trong Tài khoản hội viên.',
      '- Bảng giá (1 / 3 / 6 / 12 / 24 tháng):',
      '  + Gym: 1.100.000 / 2.420.000 / 3.300.000 / 5.445.000 / 9.790.000đ',
      '  + Yoga: 1.100.000 / 2.420.000 / 4.345.000 / 7.150.000 / 12.100.000đ',
      '  + Gym + Yoga: 1.500.000 / 3.620.000 / 5.390.000 / 7.590.000đ (GÓI KHUYÊN DÙNG 12 tháng) / 12.980.000đ',
      '  + Gói trải nghiệm: 299.000đ/tháng kèm 2 buổi PT 1:1 & đo InBody.',
      '  + PT 1:1: 500.000đ/buổi lẻ; 4.500.000đ/10 buổi; 8.400.000đ/20 buổi; 14.040.000đ/36 buổi.',
      '- Địa chỉ: 188 Nguyễn Thị Minh Khai, Q.3, TP.HCM • Hotline: 1900 6868 79.',
      '',
      'NGỮ CẢNH HỘI VIÊN HIỆN TẠI:',
      '- Hội viên: ' + state.member.name + ' | Gói đang có: ' + state.membership.packageName + ' (Trạng thái: ' + state.membership.status + ', hết hạn: ' + state.membership.expiryDate + ', tự động gia hạn: ' + (state.membership.autoRenew ? 'BẬT' : 'TẮT') + ').',
      '- Đơn hàng gần nhất: ' + (order ? (order.orderId + ' — ' + order.packageName + ' (' + global.PFSecurity.formatVnd(order.amount) + '), trạng thái: ' + order.status + (order.failReason ? ', lý do: ' + order.failReason : '')) : 'Chưa có'),
      '- Lịch tập sắp tới: ' + (activeBookings.length ? activeBookings.map(function (b) { return b.id + ' ' + b.title + ' (' + b.dayLabel + ' ' + b.shortDate + ' ' + b.timeRange + ')'; }).join('; ') : 'Chưa có'),
      '- Lịch trống ngày gần nhất (' + (todayOpen ? todayOpen.dayLabel + ' ' + todayOpen.shortDate : '') + '): ' + todaySlots.slice(0, 6).join(' | ')
    ].join('\n');
  }

  function buildConversationHistory(maxTurns) {
    const state = global.PFStore.getState();
    return state.chat.messages
      .filter(function (m) { return m.sender === 'user' || m.sender === 'bot' || m.sender === 'agent'; })
      .slice(-(maxTurns || 10))
      .map(function (m) {
        // Double-mask before sending outside
        const safe = global.PFSecurity.maskSensitiveCardData(m.text).sanitized;
        return {
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: safe
        };
      });
  }

  // 1. Try Same-Origin Backend Proxy (/api/chat) when served via node server.js
  async function trySameOriginProxy(systemPrompt, history) {
    if (!global.location || global.location.protocol === 'file:') return null;
    try {
      const resp = await global.fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemPrompt: systemPrompt,
          messages: history
        })
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      if (data && data.reply) {
        return { text: data.reply, source: data.source || 'AI Proxy (Same-Origin)' };
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  // 2. Direct Gemini API (when user enters Gemini API key in Chat AI Settings)
  async function callGeminiDirect(apiKey, model, systemPrompt, history) {
    const safeModel = model || 'gemini-2.5-flash';
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(safeModel) + ':generateContent?key=' + encodeURIComponent(apiKey);
    const contents = history.map(function (m) {
      return {
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      };
    });

    const resp = await global.fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: contents,
        generationConfig: { temperature: 0.55, maxOutputTokens: 450 }
      })
    });

    if (!resp.ok) {
      const errTxt = await resp.text();
      throw new Error('Gemini API lỗi (' + resp.status + '): ' + errTxt.slice(0, 140));
    }
    const data = await resp.json();
    const reply = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
      ? data.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('').trim()
      : '';
    if (!reply) throw new Error('Gemini không trả về nội dung.');
    return { text: reply, source: 'Gemini AI (' + safeModel + ')' };
  }

  // 3. Direct OpenAI-compatible API
  async function callOpenAIDirect(apiKey, model, systemPrompt, history) {
    const safeModel = model || 'gpt-4o-mini';
    const messages = [{ role: 'system', content: systemPrompt }].concat(history);
    const resp = await global.fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: safeModel,
        messages: messages,
        temperature: 0.55,
        max_tokens: 450
      })
    });
    if (!resp.ok) {
      const errTxt = await resp.text();
      throw new Error('OpenAI API lỗi (' + resp.status + '): ' + errTxt.slice(0, 140));
    }
    const data = await resp.json();
    const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content
      ? data.choices[0].message.content.trim()
      : '';
    if (!reply) throw new Error('OpenAI không trả về nội dung.');
    return { text: reply, source: 'OpenAI (' + safeModel + ')' };
  }

  /* ========================================================================
     4. Smart Built-in Vietnamese Conversational AI Engine (Zero-Key Fallback)
     Understands natural Vietnamese queries, active orders, live schedule,
     pricing, workout coaching, security & policies.
     ======================================================================== */
  function normalizeVi(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function generateSmartLocalReply(userText, quickKey) {
    const state = global.PFStore.getState();
    const order = state.orders.find(function (o) { return o.orderId === state.activeOrderId; }) || state.orders[0];
    const sched = global.PFStore.getSchedule();
    const vnd = global.PFSecurity.formatVnd;
    const norm = normalizeVi(userText);

    // Quick-action specific context-rich replies
    if (quickKey === 'bi-tru-tien' || /tru tien|chua kich hoat|khong thay goi|chua len goi/.test(norm)) {
      if (order && order.status === 'PROCESSING') {
        return 'Mình kiểm tra thấy đơn ' + order.orderId + ' (' + order.packageName + ' — ' + vnd(order.amount) + ') đang ở trạng thái Đang xử lý (chờ IPN từ ngân hàng). Thông thường IPN xác thực chữ ký về trong 5–60 giây. Nếu quá 5 phút chưa kích hoạt, bạn bấm "Chuyển nhân viên" để mình đối soát theo mã giao dịch cổng nhé (tuyệt đối không gửi số thẻ hay OTP).';
      }
      if (order && order.status === 'PAID') {
        return 'Tin vui là đơn ' + order.orderId + ' (' + order.packageName + ') đã được xác thực IPN thành công với mã GD ' + (order.gatewayTxnId || 'hợp lệ') + ' và gói đã kích hoạt trong Tài khoản hội viên rồi ạ! Bạn thử mở mục Tài khoản hội viên để kiểm tra hóa đơn nhé.';
      }
      return 'Mình thấy đơn gần nhất ' + (order ? order.orderId + ' đang ở trạng thái ' + order.status : 'chưa hoàn tất') + '. PFitness chỉ kích hoạt gói sau khi nhận IPN có chữ ký số từ cổng thanh toán để tránh lỗi và gian lận. Nếu ngân hàng đã báo trừ tiền nhưng trạng thái đơn chưa đổi sau 5 phút, bạn chỉ cần nhắn mã đơn hoặc bấm "Chuyển nhân viên" để đối soát hoàn/kích hoạt ngay (không cần gửi số thẻ).';
    }

    if (quickKey === 'thanh-toan-loi' || /loi thanh toan|thanh toan loi|that bai|bi tu choi|khong thanh toan duoc|3ds/.test(norm)) {
      const reason = order && order.failReason ? (' Lý do cổng trả về: "' + order.failReason + '".') : '';
      return 'Với đơn ' + (order ? order.orderId + ' (' + order.packageName + ' — ' + vnd(order.amount) + ')' : 'của bạn') + ', giao dịch báo thất bại.' + reason + ' Bạn yên tâm là gói chưa bị trừ tiền hai lần. Bạn có thể quay lại trang Thanh toán để thử lại thẻ khác (bật thanh toán trực tuyến/3-D Secure) hoặc chuyển sang VietQR/MoMo rất nhanh nhé!';
    }

    if (quickKey === 'hoan-tien' || /hoan tien|refund|tra lai tien/.test(norm)) {
      return 'PFitness hỗ trợ hoàn tiền về đúng phương thức thanh toán gốc trong 3–7 ngày làm việc (dựa trên mã giao dịch cổng ' + (order && order.gatewayTxnId ? order.gatewayTxnId : 'của đơn ' + (order ? order.orderId : '')) + ', bạn không cần nhập lại số thẻ). Bạn cho mình biết lý do hoàn tiền hoặc bấm "Chuyển nhân viên" để lập yêu cầu hoàn tiền có mã theo dõi ngay nhé!';
    }

    if (quickKey === 'doi-lich' || /doi lich|huy lich|chinh sach huy|bo buoi/.test(norm)) {
      const activeBk = state.bookings.find(function (b) { return b.status !== 'CANCELLED'; });
      const bkNote = activeBk ? (' Lịch sắp tới của bạn là ' + activeBk.title + ' lúc ' + activeBk.timeRange + ' ngày ' + activeBk.shortDate + ' (Mã ' + activeBk.id + ').') : '';
      return 'Bạn có thể Đổi lịch hoặc Hủy lịch miễn phí trước giờ tập tối thiểu 4 giờ ngay tại mục Tài khoản hội viên → Lịch đã đặt.' + bkNote + ' Nếu hủy sát giờ (< 4 giờ), buổi PT lẻ sẽ không được hoàn theo quy định giữ chỗ của trung tâm.';
    }

    // Greetings & casual opening ("alo", "chào", "hi", "có ai không", "hello")
    if (/^(alo+|a lo+|chao|xin chao|hi+|hello+|hey+|co ai o do khong|co ai khong|shop oi|ad oi|ban oi)\b/.test(norm) && norm.length <= 35) {
      const orderHint = order && order.status === 'FAILED'
        ? ' Mình thấy đơn ' + order.orderId + ' của bạn vừa gặp lỗi thanh toán — bạn cần mình kiểm tra nguyên nhân hay đổi phương thức sang VietQR/MoMo không?'
        : (order && order.status === 'PROCESSING'
          ? ' Mình thấy đơn ' + order.orderId + ' đang chờ ngân hàng xác nhận IPN — bạn đang cần kiểm tra đơn này đúng không?'
          : ' Bạn đang muốn hỏi về bảng giá gói tập, lịch trống hôm nay, tư vấn lộ trình giảm mỡ/tăng cơ hay hỗ trợ thanh toán ạ?');
      return 'Chào ' + state.member.name.split(' ').slice(-1)[0] + '! Mình là Trợ lý AI của PFitness đây ạ.' + orderHint;
    }

    // Opening hours & Sunday / Location / Hotline
    if (/gio mo cua|may gio|mo cua|dong cua|chu nhat|cn |cuoi tuan|dia chi|o dau|hotline|so dien thoai/.test(norm)) {
      return 'PFitness mở cửa từ 6:30 đến 22:00 các ngày Thứ 2 – Thứ 7, và NGHỈ ĐỊNH KỲ Chủ nhật hàng tuần để bảo trì máy móc & khử khuẩn phòng tập. Địa chỉ: 188 Nguyễn Thị Minh Khai, Quận 3, TP.HCM • Hotline: 1900 6868 79.';
    }

    // Workout & Program Advice (check before pricing so "giảm mỡ" doesn't collide with "giá")
    if (/\b(giam mo|giam can|tang co|moi tap|nguoi moi|tu van|lieu trinh|inbody|dau lung|dau goi|vai gay|suc khoe)\b/.test(norm)) {
      let rec = 'Nếu mục tiêu là giảm mỡ/giữ dáng cho người mới, mình gợi ý bắt đầu với Gói Trải Nghiệm 299k (+2 buổi PT 1:1) hoặc Gym + Yoga 12 tháng (tập 3–4 buổi/tuần xen kẽ Gym sức mạnh và Yoga giãn cơ).';
      if (/\btang co\b/.test(norm)) {
        rec = 'Để tăng cơ hiệu quả, bạn nên tập Gym 4 buổi/tuần kết hợp 10–20 buổi PT 1:1 cùng HLV Trần Đăng Khoa (NASM-CPT) để chuẩn kỹ thuật tạ tự do và đo InBody định kỳ.';
      } else if (/\b(vai gay|dau lung|stress|cang thang|deo dai)\b/.test(norm)) {
        rec = 'Với tình trạng mỏi cổ–vai–gáy hoặc giảm stress, các lớp Yoga trị liệu/Hatha cùng HLV Nguyễn Ngọc Linh (RYT-500) vào 12:00 hoặc 18:00 rất phù hợp ạ.';
      }
      return rec + ' Bạn có thể vào trang Tư vấn liệu trình để làm khảo sát 5 bước và đặt đo InBody miễn phí! (Lưu ý: đây là gợi ý vận động thể chất, không phải tư vấn y khoa.)';
    }

    // Pricing queries (Gym, Yoga, Gym + Yoga, Trial 299k, PT 1:1)
    if (/\b(gia|bao nhieu|goi|bang gia|hoc phi|chi phi|khuyen dung|trai nghiem|299k?|pt 1:1|pt1:1|hlv rieng)\b/.test(norm)) {
      if (/trai nghiem|tap thu|299/.test(norm)) {
        return 'Gói Trải Nghiệm Toàn Diện cho hội viên mới chỉ 299.000đ/tháng, tập không giới hạn Gym & Yoga, tặng kèm 2 buổi PT 1:1 và 1 lần đo InBody 770 miễn phí (không tự động gia hạn sau tháng đầu). Bạn có muốn mình mở trang Gói tập để đăng ký ngay không?';
      }
      if (/pt|hlv|kem rieng|1:1/.test(norm)) {
        return 'Bảng giá PT 1:1 kèm riêng tại PFitness:\n• Buổi lẻ: 500.000đ/buổi (kèm đo InBody)\n• Gói 10 buổi: 4.500.000đ (450k/buổi)\n• Gói 20 buổi: 8.400.000đ (420k/buổi)\n• Gói 36 buổi: 14.040.000đ (390k/buổi)\nNếu mới bắt đầu, bạn có thể thử gói Trải nghiệm 299k (đã tặng sẵn 2 buổi PT 1:1) trước nhé!';
      }
      if (/gym\s*\+\s*yoga|combo|ca hai|khuyen dung/.test(norm)) {
        return 'Bảng giá gói Gym + Yoga (1 / 3 / 6 / 12 / 24 tháng): 1.500.000đ / 3.620.000đ / 5.390.000đ / 7.590.000đ / 12.980.000đ. Trong đó gói Gym + Yoga 12 tháng (7.590.000đ — chỉ ~632.500đ/tháng, tặng 3 buổi PT & bảo lưu 60 ngày) là gói KHUYÊN DÙNG được hội viên chọn nhiều nhất ạ!';
      }
      if (/yoga/.test(norm)) {
        return 'Bảng giá gói Yoga (1 / 3 / 6 / 12 / 24 tháng): 1.100.000đ / 2.420.000đ / 4.345.000đ / 7.150.000đ / 12.100.000đ. Bạn được tham gia tất cả lớp Hatha, Vinyasa, Yoga văn phòng và đặt thảm trước trên web. Bạn muốn so sánh thêm với gói Gym + Yoga không?';
      }
      if (/gym/.test(norm)) {
        return 'Bảng giá gói Gym (1 / 3 / 6 / 12 / 24 tháng): 1.100.000đ / 2.420.000đ / 3.300.000đ / 5.445.000đ / 9.790.000đ (gói 12 tháng chỉ ~454k/tháng, tặng 2 buổi PT & bảo lưu 45 ngày). Bạn có thể vào mục Gói tập để so sánh tối đa 3 gói cạnh nhau nhé!';
      }
      return 'PFitness có các gói linh hoạt 1/3/6/12/24 tháng:\n• Gói Trải nghiệm: 299.000đ/tháng (+2 buổi PT)\n• Gym: từ 1.100.000đ (1T) đến 5.445.000đ (12T)\n• Yoga: từ 1.100.000đ (1T) đến 7.150.000đ (12T)\n• Gym + Yoga 12 tháng (Khuyên dùng): 7.590.000đ (~632k/tháng)\n• PT 1:1: từ 390.000đ–500.000đ/buổi. Bạn quan tâm mục tiêu nào để mình gợi ý sát nhất?';
    }

    // Schedule & Slot availability queries
    if (/lich|trong|con cho|lop|khung gio|dat lich|danh sach cho|waitlist|hom nay|ngay mai/.test(norm)) {
      const openDay = sched.days.find(function (d) { return !d.isClosed; });
      const daySlots = openDay ? sched.slots.filter(function (s) { return s.dateIso === openDay.dateIso; }) : [];
      const wantedSvc = /yoga/.test(norm) ? 'Yoga' : (/pt/.test(norm) ? 'PT 1:1' : (/gym/.test(norm) ? 'Gym' : null));
      const matched = wantedSvc ? daySlots.filter(function (s) { return s.service === wantedSvc; }) : daySlots.slice(0, 4);
      const listStr = matched.map(function (s) {
        const av = global.PFStore.getSlotAvailability(s.id);
        return '• ' + s.timeRange + ' — ' + s.title + ': ' + av.statusText + ' (' + av.remaining + '/' + s.capacity + ')';
      }).join('\n');
      return 'Lịch ' + (wantedSvc || 'tập') + ' gần nhất (' + (openDay ? openDay.dayLabel + ' ' + openDay.shortDate : '') + '):\n' + listStr + '\nKhi chọn khung giờ ở trang Lịch trống & Đặt lịch, hệ thống sẽ giữ chỗ 10 phút có đếm ngược. Lớp hết chỗ có thể đăng ký danh sách chờ ạ!';
    }

    // Security / Card / PCI DSS / Auto-renew / Freeze / Health / Workout Advice
    if (/bao mat|so the|cvv|otp|pci|ro ri|token|lua dao|webhook|luat|91\/2025|356\/2025/.test(norm)) {
      return 'Về bảo mật thẻ (chuẩn PCI DSS 4.0.1 & Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15): Website PFitness KHÔNG có ô nhập số thẻ, ngày hết hạn, CVV hay OTP. Khi thanh toán thẻ, trình duyệt chuyển hướng thẳng sang cổng thanh toán được cấp phép; với hội viên định kỳ hệ thống chỉ lưu token đã mã hóa, loại thẻ và 4 số cuối. Bạn có thể xem chi tiết tại trang Chính sách bảo mật.';
    }

    if (/gia han|dinh ky|tu dong|xoa the|huy the|bao luu|freeze|tam dung/.test(norm)) {
      return 'Quản lý gói rất linh hoạt ngay tại mục Tài khoản hội viên:\n• Tự động gia hạn: Ô đồng ý không tích sẵn, có nhắc trước 3 ngày và bạn bấm hủy được ngay 1 chạm không mất phí.\n• Xóa thẻ đã liên kết: Thực hiện tại tab Phương thức thanh toán (có xác thực MFA để bảo vệ tài khoản).\n• Bảo lưu gói: Hỗ trợ 7–60 ngày (cộng bù ngày hết hạn) cho gói từ 3 tháng trở lên.';
    }

    if (/\b(cam on|thank|ok|duoc roi|tot qua|tuyet)\b/.test(norm)) {
      return 'Rất vui được hỗ trợ bạn! Nếu cần đặt lịch, kiểm tra đơn ' + (order ? order.orderId : '') + ' hay tư vấn thêm về gói tập, bạn cứ nhắn mình bất cứ lúc nào nhé.';
    }

    if (/don hang|trang thai|kiem tra don|hoa don|ma don/.test(norm)) {
      if (!order) return 'Hiện chưa có đơn hàng nào trong phiên này. Bạn có thể chọn gói tại trang Gói tập để tạo đơn mới ạ.';
      return 'Đơn gần nhất của bạn là ' + order.orderId + ' — ' + order.packageName + ' (' + vnd(order.amount) + '), phương thức: ' + (order.method || 'chưa chọn') + ', trạng thái hiện tại: ' + order.status + '.' + (order.status === 'PAID' ? ' Bạn có thể xem/in hóa đơn điện tử tại Tài khoản hội viên → Giao dịch & Hóa đơn.' : ' Bạn muốn thanh toán lại hoặc đổi phương thức tại trang Thanh toán không?');
    }

    // Conversational fallback
    return 'Mình đã nhận được câu hỏi: "' + userText.slice(0, 80) + '". Hiện mình có thể trả lời chi tiết ngay về: bảng giá Gym/Yoga/PT 1:1, lịch lớp còn trống hôm nay, tư vấn lộ trình giảm mỡ–tăng cơ, tình trạng đơn ' + (order ? order.orderId : '') + ', hoặc chính sách bảo mật thẻ PCI DSS. Bạn muốn mình tư vấn cụ thể phần nào trước ạ?';
  }

  async function generateReply(userText, quickKey) {
    // 1. ALWAYS enforce DLP masking before leaving browser
    const maskedInput = global.PFSecurity.maskSensitiveCardData(userText).sanitized;
    const cfg = loadConfig();
    const systemPrompt = buildLiveSystemPrompt();
    const history = buildConversationHistory(10);

    // Ensure latest user message is in history
    if (!history.length || history[history.length - 1].content !== maskedInput) {
      history.push({ role: 'user', content: maskedInput });
    }

    // Mode 1: Direct Gemini API if user configured key
    if (cfg.provider === 'gemini' && cfg.apiKey) {
      try {
        return await callGeminiDirect(cfg.apiKey, cfg.model, systemPrompt, history);
      } catch (err) {
        const fallback = generateSmartLocalReply(maskedInput, quickKey);
        return {
          text: fallback + '\n\n(Lưu ý kỹ thuật: Không gọi được Gemini API — ' + err.message + ' — nên đã chuyển sang Trợ lý AI nội bộ PFitness.)',
          source: 'AI Nội bộ PFitness (Fallback)'
        };
      }
    }

    // Mode 2: Direct OpenAI API if user configured key
    if (cfg.provider === 'openai' && cfg.apiKey) {
      try {
        return await callOpenAIDirect(cfg.apiKey, cfg.model, systemPrompt, history);
      } catch (err) {
        const fallback = generateSmartLocalReply(maskedInput, quickKey);
        return {
          text: fallback + '\n\n(Lưu ý kỹ thuật: Không gọi được OpenAI API — ' + err.message + ' — nên đã chuyển sang Trợ lý AI nội bộ PFitness.)',
          source: 'AI Nội bộ PFitness (Fallback)'
        };
      }
    }

    // Mode 3: Auto -> Try Same-Origin Backend Proxy (/api/chat) first, then Smart Built-in AI
    if (cfg.provider === 'auto') {
      const proxyRes = await trySameOriginProxy(systemPrompt, history);
      if (proxyRes) return proxyRes;
    }

    // Mode 4: Smart Built-in Vietnamese Conversational AI Engine
    return {
      text: generateSmartLocalReply(maskedInput, quickKey),
      source: 'Trợ lý AI PFitness'
    };
  }

  global.PFAssistant = {
    loadConfig: loadConfig,
    saveConfig: saveConfig,
    generateReply: generateReply,
    generateSmartLocalReply: generateSmartLocalReply,
    buildLiveSystemPrompt: buildLiveSystemPrompt
  };
})(window);
