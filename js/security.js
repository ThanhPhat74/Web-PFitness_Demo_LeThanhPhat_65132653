/* ==========================================================================
   PFitness — Security Utilities, DLP Card Masking, XSS Escape & Validation
   ========================================================================== */

(function (global) {
  'use strict';

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatVnd(amount) {
    const num = Number(amount) || 0;
    return num.toLocaleString('vi-VN') + 'đ';
  }

  function isValidVnPhone(phone) {
    const cleaned = String(phone || '').replace(/[\s.\-]/g, '');
    return /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(cleaned);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function luhnCheck(digits) {
    let sum = 0;
    let shouldDouble = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits.charAt(i), 10);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  }

  /**
   * DLP filter: Masks any card-like number (13-19 digits, with optional spaces/hyphens/dots)
   * and explicit CVV/CVC/OTP tokens BEFORE sending or storing in chat/logs.
   */
  function maskSensitiveCardData(input) {
    let text = String(input || '');
    const reasons = [];

    // 1. Detect card-like digit sequences (13 to 19 digits, allowing separators)
    const cardPattern = /(?:\d[\s\-.]?){13,19}/g;
    text = text.replace(cardPattern, function (match) {
      const digitsOnly = match.replace(/\D/g, '');
      if (digitsOnly.length >= 13 && digitsOnly.length <= 19) {
        const isLuhn = luhnCheck(digitsOnly);
        reasons.push(isLuhn ? 'Số thẻ hợp lệ (Luhn)' : 'Chuỗi số giống số thẻ (' + digitsOnly.length + ' chữ số)');
        return '[ĐÃ CHE SỐ THẺ BẢO MẬT]';
      }
      return match;
    });

    // 2. Detect explicit CVV / CVC / OTP labels with digits
    const secretCodePattern = /\b(cvv|cvc|csc|otp|mã\s*otp|mã\s*bảo\s*mật)\s*[:=\-]?\s*(\d{3,8})\b/gi;
    text = text.replace(secretCodePattern, function (_, label) {
      reasons.push('Mã ' + label.toUpperCase());
      return label.toUpperCase() + ': [ĐÃ CHE]';
    });

    return {
      sanitized: text,
      detected: reasons.length > 0,
      reasons: reasons
    };
  }

  /**
   * Lightweight deterministic signature simulator for demo IPN/Webhook verification.
   * Production MUST use HMAC-SHA256 / RSA on the backend with a secret stored in KMS.
   */
  function computeSimulatedSignature(orderId, status, amount, eventId) {
    const secret = 'PFIT_DEMO_HMAC_SECRET_2026';
    const raw = [orderId, status, String(amount), eventId, secret].join('|');
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    return 'sig_hmac_demo_' + hex.padStart(12, '0');
  }

  function verifySimulatedSignature(payload) {
    if (!payload || !payload.signature) return false;
    const expected = computeSimulatedSignature(
      payload.orderId,
      payload.status,
      payload.amount,
      payload.eventId
    );
    return payload.signature === expected;
  }

  function generateEncryptedTokenDemo() {
    const chars = 'abcdef0123456789';
    let suffix = '';
    for (let i = 0; i < 8; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    return 'tok_aes256_pfit_****' + suffix.slice(-4);
  }

  /**
   * PFitness opening hours: 6:30 - 22:00, Mon - Sat (off Sunday).
   */
  function isWithinBusinessHours(now, forceAfterHours) {
    if (forceAfterHours) return false;
    const d = now instanceof Date ? now : new Date();
    const day = d.getDay();
    if (day === 0) return false; // Sunday closed
    const mins = d.getHours() * 60 + d.getMinutes();
    return mins >= 6 * 60 + 30 && mins < 22 * 60;
  }

  function formatCountdown(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return mm + ':' + ss;
  }

  global.PFSecurity = {
    escapeHtml: escapeHtml,
    formatVnd: formatVnd,
    isValidVnPhone: isValidVnPhone,
    isValidEmail: isValidEmail,
    luhnCheck: luhnCheck,
    maskSensitiveCardData: maskSensitiveCardData,
    computeSimulatedSignature: computeSimulatedSignature,
    verifySimulatedSignature: verifySimulatedSignature,
    generateEncryptedTokenDemo: generateEncryptedTokenDemo,
    isWithinBusinessHours: isWithinBusinessHours,
    formatCountdown: formatCountdown
  };
})(window);
