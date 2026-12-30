/* ==========================================================================
   PFitness — Floating Live Chat Widget (AI-Powered, DLP Card Masking,
   Order Context, Escalation to Agent & After-Hours Ticket Creation)
   ========================================================================== */

(function (global) {
  'use strict';

  const esc = function (v) { return global.PFSecurity.escapeHtml(v); };

  let isOpen = false;
  let isTyping = false;
  let currentRoute = 'trang-chu';
  let fabPos = null; // { left, top }
  let drawerPos = null; // { left, top }
  let suppressNextFabClick = false;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function applyPosition(el, pos) {
    if (!el || !pos) return;
    el.style.left = pos.left + 'px';
    el.style.top = pos.top + 'px';
    el.style.right = 'auto';
    el.style.bottom = 'auto';
  }

  function clampAndApplyPositions() {
    const fab = document.getElementById('chat-fab');
    const drawer = document.getElementById('chat-drawer');
    const margin = 10;
    if (fab && fabPos) {
      const r = fab.getBoundingClientRect();
      fabPos.left = clamp(fabPos.left, margin, Math.max(margin, global.innerWidth - r.width - margin));
      fabPos.top = clamp(fabPos.top, margin, Math.max(margin, global.innerHeight - r.height - margin));
      applyPosition(fab, fabPos);
    }
    if (drawer && drawerPos) {
      const r = drawer.getBoundingClientRect();
      drawerPos.left = clamp(drawerPos.left, margin, Math.max(margin, global.innerWidth - r.width - margin));
      drawerPos.top = clamp(drawerPos.top, margin, Math.max(margin, global.innerHeight - r.height - margin));
      applyPosition(drawer, drawerPos);
    }
  }

  function anchorDrawerNearFab() {
    const fab = document.getElementById('chat-fab');
    const drawer = document.getElementById('chat-drawer');
    if (!fab || !drawer || !fabPos || drawerPos) return;
    const margin = 12;
    const fr = fab.getBoundingClientRect();
    const dw = drawer.offsetWidth || Math.min(410, global.innerWidth - 28);
    const dh = drawer.offsetHeight || Math.min(540, global.innerHeight - 110);

    let left = fr.right - dw;
    let top = fr.top - dh - 12;
    if (top < margin) top = fr.bottom + 12;
    left = clamp(left, margin, Math.max(margin, global.innerWidth - dw - margin));
    top = clamp(top, margin, Math.max(margin, global.innerHeight - dh - margin));

    applyPosition(drawer, { left: left, top: top });
  }

  function makeDraggable(targetEl, handleEl, opts) {
    if (!targetEl || !handleEl) return;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;
    let moved = false;

    handleEl.addEventListener('pointerdown', function (e) {
      // Do not drag when clicking interactive buttons inside the drawer header
      if (opts.ignoreSelector && e.target.closest(opts.ignoreSelector)) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

      const rect = targetEl.getBoundingClientRect();
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      moved = false;

      if (handleEl.setPointerCapture) {
        try { handleEl.setPointerCapture(pointerId); } catch (err) { /* noop */ }
      }
    });

    handleEl.addEventListener('pointermove', function (e) {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 6) return;

      if (!moved) {
        moved = true;
        targetEl.classList.add('is-dragging');
        handleEl.classList.add('is-dragging');
      }

      const margin = 10;
      const rect = targetEl.getBoundingClientRect();
      const nextLeft = clamp(origLeft + dx, margin, Math.max(margin, global.innerWidth - rect.width - margin));
      const nextTop = clamp(origTop + dy, margin, Math.max(margin, global.innerHeight - rect.height - margin));
      const pos = { left: nextLeft, top: nextTop };
      applyPosition(targetEl, pos);
      if (typeof opts.onMove === 'function') opts.onMove(pos);
    });

    function finishDrag(e) {
      if (pointerId === null || (e && e.pointerId !== pointerId)) return;
      pointerId = null;
      targetEl.classList.remove('is-dragging');
      handleEl.classList.remove('is-dragging');
      if (moved && typeof opts.onDragEnd === 'function') {
        opts.onDragEnd();
      }
      moved = false;
    }

    handleEl.addEventListener('pointerup', finishDrag);
    handleEl.addEventListener('pointercancel', finishDrag);
  }

  function getActiveOrder() {
    const state = global.PFStore.getState();
    return state.orders.find(function (o) { return o.orderId === state.activeOrderId; }) || state.orders[0] || null;
  }

  function orderStatusText(status) {
    const m = {
      PAID: 'Đã thanh toán (IPN hợp lệ)',
      PENDING: 'Chờ thanh toán',
      PROCESSING: 'Đang xử lý (Chờ IPN ngân hàng)',
      FAILED: 'Thanh toán thất bại',
      CANCELLED: 'Đã hủy phiên'
    };
    return m[status] || status;
  }

  function formatMultilineSafe(text) {
    return esc(text).replace(/\n/g, '<br/>');
  }

  function syncAiConfigUI() {
    if (!global.PFAssistant) return;
    const cfg = global.PFAssistant.loadConfig();
    const provSel = document.getElementById('ai-provider-select');
    const modelInp = document.getElementById('ai-model-input');
    const keyRow = document.getElementById('ai-key-row');
    const keyInp = document.getElementById('ai-key-input');
    const hintEl = document.getElementById('ai-mode-hint');
    if (!provSel || !modelInp || !keyRow || !hintEl) return;

    provSel.value = cfg.provider || 'auto';
    modelInp.value = cfg.model || (cfg.provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash');
    if (keyInp && !keyInp.value && cfg.apiKey) keyInp.value = cfg.apiKey;

    const needsKey = provSel.value === 'gemini' || provSel.value === 'openai';
    keyRow.hidden = !needsKey;
    modelInp.hidden = provSel.value === 'auto' || provSel.value === 'builtin';

    if (provSel.value === 'gemini') {
      hintEl.textContent = cfg.apiKey ? 'Đang kết nối Gemini AI trực tiếp' : 'Cần dán Gemini API Key (Google AI Studio)';
    } else if (provSel.value === 'openai') {
      hintEl.textContent = cfg.apiKey ? 'Đang kết nối OpenAI trực tiếp' : 'Cần dán OpenAI API Key';
    } else if (provSel.value === 'builtin') {
      hintEl.textContent = 'AI Nội bộ PFitness (chạy offline, hiểu dữ liệu trung tâm)';
    } else {
      hintEl.textContent = 'Tự ưu tiên Proxy /api/chat (nếu chạy server.js) hoặc AI PFitness';
    }
  }

  function renderChat() {
    const state = global.PFStore.getState();
    const drawer = document.getElementById('chat-drawer');
    const fab = document.getElementById('chat-fab');
    const statusLine = document.getElementById('chat-status-line');
    const contextEl = document.getElementById('chat-context');
    const messagesEl = document.getElementById('chat-messages');
    const toggleHoursBtn = document.getElementById('chat-toggle-hours');
    if (!drawer || !messagesEl) return;

    drawer.classList.toggle('is-open', isOpen);
    fab.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

    const inHours = global.PFSecurity.isWithinBusinessHours(new Date(), state.chat.forceAfterHours);
    const cfg = global.PFAssistant ? global.PFAssistant.loadConfig() : { provider: 'auto' };
    const aiTag = cfg.provider === 'gemini' && cfg.apiKey
      ? 'Gemini AI'
      : (cfg.provider === 'openai' && cfg.apiKey ? 'OpenAI' : 'AI Tư vấn');

    if (statusLine) {
      const originNote = currentRoute === 'thanh-toan' ? ' • Cùng tên miền' : '';
      statusLine.textContent = (inHours ? aiTag + ' trực tuyến (6:30–22:00, T2–T7)' : 'Ngoài giờ — Tự tạo phiếu hỗ trợ') + originNote;
    }

    if (toggleHoursBtn) {
      toggleHoursBtn.textContent = state.chat.forceAfterHours ? 'Ngoài giờ: BẬT' : 'Ngoài giờ';
      toggleHoursBtn.classList.toggle('chat-head-btn--active', Boolean(state.chat.forceAfterHours));
    }

    const order = getActiveOrder();
    if (contextEl) {
      contextEl.innerHTML =
        '<div style="flex:1;min-width:0;"><strong>Mã đơn:</strong> <span class="mono">' + esc(order ? order.orderId : 'Chưa có') + '</span> • ' +
        '<span>' + esc(order ? orderStatusText(order.status) : '—') + '</span></div>' +
        '<div class="flex-row" style="gap:6px;flex-shrink:0;">' +
          (currentRoute === 'thanh-toan' ? '<a href="#ho-tro" class="xs">Hỗ trợ &rarr;</a>' : '') +
          '<button type="button" id="chat-clear-btn" class="chat-clear-btn" title="Xóa toàn bộ lịch sử trò chuyện">&#128465; Xóa lịch sử</button>' +
        '</div>';

      const clearBtn = contextEl.querySelector('#chat-clear-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          global.PFStore.clearChatHistory();
          isTyping = false;
          triggerMiniBotReaction('Đã dọn sạch!');
          renderChat();
          if (global.PFApp && global.PFApp.showToast) {
            global.PFApp.showToast('Đã xóa lịch sử trò chuyện!', 'green');
          }
        });
      }
    }

    const miniBot = document.getElementById('chat-mini-bot');
    if (miniBot) {
      miniBot.classList.toggle('is-thinking', Boolean(isTyping));
    }

    const msgsHtml = state.chat.messages.map(function (msg) {
      const cls = msg.sender === 'user'
        ? 'msg msg--user'
        : (msg.sender === 'agent' ? 'msg msg--agent' : (msg.sender === 'system' ? 'msg msg--system' : 'msg msg--bot'));
      const label = msg.sender === 'user'
        ? 'Bạn'
        : (msg.sender === 'agent'
          ? 'Nhân viên CSKH PFitness'
          : (msg.sender === 'system' ? 'Cảnh báo bảo mật DLP' : (msg.source || 'Trợ lý AI PFitness')));
      return '<div class="' + cls + '">' +
        '<div>' + formatMultilineSafe(msg.text) + '</div>' +
        '<div class="msg-meta">' + esc(label) + ' • ' + esc(msg.time) + '</div>' +
      '</div>';
    }).join('');

    const typingHtml = isTyping
      ? '<div class="msg msg--typing" aria-live="polite">Trợ lý AI đang trả lời<span class="typing-dots" aria-hidden="true"><span></span><span></span><span></span></span></div>'
      : '';

    messagesEl.innerHTML = msgsHtml + typingHtml;
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function handleAiOrAgentReply(topicKey, sanitizedUserText) {
    const state = global.PFStore.getState();
    const order = getActiveOrder();
    const orderTag = order ? (order.orderId + ' (' + orderStatusText(order.status) + ')') : 'chưa có đơn gần đây';
    const inHours = global.PFSecurity.isWithinBusinessHours(new Date(), state.chat.forceAfterHours);

    // Out-of-hours: create Support Ticket + SLA immediately
    if (!inHours) {
      const ticket = global.PFStore.createSupportTicket(topicKey || 'Hỗ trợ ngoài giờ', sanitizedUserText, order ? order.orderId : null);
      global.PFStore.appendChatMessage(
        'bot',
        'Hiện đang ngoài giờ trực (PFitness hoạt động 6:30–22:00 Thứ 2–Thứ 7, nghỉ Chủ nhật). Hệ thống đã tự động tạo Phiếu hỗ trợ ' +
        ticket.id + ' gắn với đơn ' + ticket.orderId + '. Cam kết: ' + ticket.sla + '.',
        'Hệ thống Phiếu hỗ trợ'
      );
      isTyping = false;
      renderChat();
      if (currentRoute === 'ho-tro') global.PFApp.renderCurrentPage();
      return;
    }

    // Explicit human escalation
    if (topicKey === 'nhan-vien' || /gap nhan vien|chuyen nhan vien|noi chuyen voi nguoi|tu van vien/.test(sanitizedUserText.toLowerCase())) {
      state.chat.escalatedToAgent = true;
      global.PFStore.appendChatMessage(
        'agent',
        'Chào bạn, tôi là Thu Hà — Chuyên viên CSKH PFitness. Tôi đã tiếp nhận hội thoại và thấy mã đơn ' + orderTag + ' trên hệ thống (chỉ hiển thị 4 số cuối thẻ & mã giao dịch cổng theo chuẩn PCI DSS). Bạn cho mình biết chi tiết vấn đề cần hỗ trợ nhé!',
        'Nhân viên CSKH PFitness'
      );
      isTyping = false;
      renderChat();
      return;
    }

    // AI reply (Real Gemini/OpenAI/Proxy or Smart Built-in AI)
    try {
      const aiRes = await global.PFAssistant.generateReply(sanitizedUserText, topicKey);
      global.PFStore.appendChatMessage('bot', aiRes.text, aiRes.source);
    } catch (err) {
      global.PFStore.appendChatMessage(
        'bot',
        'Xin lỗi, kết nối AI tạm gián đoạn. Bạn có thể thử gửi lại hoặc bấm "Chuyển nhân viên" để gặp trực tiếp CSKH PFitness nhé.',
        'Trợ lý AI PFitness'
      );
    } finally {
      isTyping = false;
      renderChat();
    }
  }

  function sendUserMessage(rawText, quickKey) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed || isTyping) return;

    const res = global.PFStore.appendChatMessage('user', trimmed);
    if (res.dlp.detected) {
      global.PFStore.appendChatMessage(
        'system',
        'BẢO MẬT DLP: Hệ thống đã phát hiện và tự động che chuỗi giống số thẻ/CVV/OTP trước khi gửi tới AI và lưu lịch sử. Chúng tôi không bao giờ hỏi số thẻ, CVV hay OTP!'
      );
      global.PFApp.showToast('Đã tự động che dữ liệu thẻ nhạy cảm trước khi gửi AI!', 'red');
    }

    isTyping = true;
    renderChat();

    // Small natural delay so typing indicator is visible
    setTimeout(function () {
      handleAiOrAgentReply(quickKey || null, res.message.text);
    }, 320);
  }

  function openChat() {
    isOpen = true;
    anchorDrawerNearFab();
    renderChat();
    const input = document.getElementById('chat-input');
    if (input) input.focus();
  }

  function closeChat() {
    isOpen = false;
    renderChat();
  }

  function openAndTriggerQuick(key) {
    const labels = {
      'bi-tru-tien': 'Tôi bị trừ tiền nhưng chưa kích hoạt gói tập',
      'thanh-toan-loi': 'Giao dịch thanh toán của tôi báo lỗi',
      'hoan-tien': 'Tôi cần hỗ trợ hoàn tiền đơn hàng',
      'doi-lich': 'Tôi muốn đổi lịch buổi tập đã đặt',
      'nhan-vien': 'Vui lòng chuyển tôi gặp nhân viên hỗ trợ'
    };
    openChat();
    sendUserMessage(labels[key] || key, key);
  }

  function setRoute(route) {
    currentRoute = route;
    const fabLabel = document.getElementById('chat-fab-label');
    if (fabLabel) {
      fabLabel.textContent = 'Hỗ trợ tư vấn';
    }
    renderChat();
  }

  let miniBotBubbleTimer = null;

  function triggerMiniBotReaction(customText) {
    const miniBot = document.getElementById('chat-mini-bot');
    const bubble = document.getElementById('mini-bot-bubble');
    if (!miniBot) return;
    miniBot.classList.remove('is-happy');
    void miniBot.offsetWidth;
    miniBot.classList.add('is-happy');
    if (bubble) {
      const quips = [
        'Hỏi giá gói nhé!',
        'Cần xem lịch trống?',
        '0 ô nhập thẻ PCI!',
        'Mình đang trực nè!'
      ];
      bubble.textContent = customText || quips[Math.floor(Math.random() * quips.length)];
      bubble.hidden = false;
      if (miniBotBubbleTimer) clearTimeout(miniBotBubbleTimer);
      miniBotBubbleTimer = setTimeout(function () {
        bubble.hidden = true;
      }, 2400);
    }
  }

  function init() {
    const fab = document.getElementById('chat-fab');
    const drawer = document.getElementById('chat-drawer');
    const dragHandle = document.getElementById('chat-drag-handle');
    const miniBot = document.getElementById('chat-mini-bot');
    if (miniBot) {
      miniBot.addEventListener('click', function () {
        triggerMiniBotReaction();
      });
    }
    const closeBtn = document.getElementById('chat-close');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');
    const toggleHoursBtn = document.getElementById('chat-toggle-hours');
    const aiCfgBtn = document.getElementById('chat-ai-config-btn');
    const aiPanel = document.getElementById('chat-ai-panel');
    const provSel = document.getElementById('ai-provider-select');
    const modelInp = document.getElementById('ai-model-input');
    const keyInp = document.getElementById('ai-key-input');
    const saveAiBtn = document.getElementById('ai-save-btn');

    // Make floating button draggable anywhere in viewport
    makeDraggable(fab, fab, {
      onMove: function (pos) {
        fabPos = pos;
        if (isOpen && !drawerPos) anchorDrawerNearFab();
      },
      onDragEnd: function () {
        suppressNextFabClick = true;
        setTimeout(function () { suppressNextFabClick = false; }, 120);
      }
    });

    // Make open chat drawer draggable via its header bar
    makeDraggable(drawer, dragHandle, {
      ignoreSelector: 'button, a, input, select',
      onMove: function (pos) {
        drawerPos = pos;
      }
    });

    global.addEventListener('resize', clampAndApplyPositions);

    if (fab) {
      fab.addEventListener('click', function () {
        if (suppressNextFabClick) return;
        isOpen = !isOpen;
        if (isOpen) anchorDrawerNearFab();
        renderChat();
        if (isOpen && input) input.focus();
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeChat);

    if (toggleHoursBtn) {
      toggleHoursBtn.addEventListener('click', function () {
        const st = global.PFStore.getState();
        st.chat.forceAfterHours = !st.chat.forceAfterHours;
        global.PFStore.saveState();
        renderChat();
        if (currentRoute === 'ho-tro') global.PFApp.renderCurrentPage();
      });
    }

    if (aiCfgBtn && aiPanel) {
      aiCfgBtn.addEventListener('click', function () {
        const opening = aiPanel.hidden;
        aiPanel.hidden = !opening;
        aiCfgBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
        aiCfgBtn.classList.toggle('chat-head-btn--active', opening);
        if (opening) syncAiConfigUI();
      });
    }

    if (provSel) {
      provSel.addEventListener('change', function () {
        if (modelInp) {
          modelInp.value = provSel.value === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash';
        }
        const cfg = global.PFAssistant.loadConfig();
        cfg.provider = provSel.value;
        global.PFAssistant.saveConfig(cfg);
        syncAiConfigUI();
      });
    }

    if (saveAiBtn && provSel && modelInp && keyInp) {
      saveAiBtn.addEventListener('click', function () {
        const nextCfg = {
          provider: provSel.value,
          model: modelInp.value.trim() || (provSel.value === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash'),
          apiKey: keyInp.value.trim()
        };
        if ((nextCfg.provider === 'gemini' || nextCfg.provider === 'openai') && !nextCfg.apiKey) {
          global.PFApp.showToast('Vui lòng dán API Key trước khi lưu chế độ gọi API trực tiếp.', 'red');
          return;
        }
        global.PFAssistant.saveConfig(nextCfg);
        if (aiPanel) aiPanel.hidden = true;
        if (aiCfgBtn) {
          aiCfgBtn.setAttribute('aria-expanded', 'false');
          aiCfgBtn.classList.remove('chat-head-btn--active');
        }
        renderChat();
        global.PFApp.showToast('Đã lưu cấu hình AI cho khung chat!', 'green');
      });
    }

    document.querySelectorAll('.quick-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        openAndTriggerQuick(chip.getAttribute('data-quick'));
      });
    });

    if (form && input) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const val = input.value;
        input.value = '';
        sendUserMessage(val);
      });
    }

    syncAiConfigUI();
    renderChat();
  }

  global.PFChat = {
    init: init,
    openChat: openChat,
    closeChat: closeChat,
    openAndTriggerQuick: openAndTriggerQuick,
    sendUserMessage: sendUserMessage,
    setRoute: setRoute,
    renderChat: renderChat
  };
})(window);
