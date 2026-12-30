/* ==========================================================================
   PFitness — Real VietQR (NAPAS 247 / EMVCo) Payment Generator
   - Builds genuine EMVCo VietQR payload with exact CRC-16/CCITT-FALSE
   - Generates official VietQR QuickLink image URL (img.vietqr.io)
   - Allows merchant/reviewer to configure Bank + Account No + Name live
   ========================================================================== */

(function (global) {
  'use strict';

  const CONFIG_KEY = 'pfitness_vietqr_merchant_v1';

  const BANKS = [
    { code: 'MB', bin: '970422', name: 'MB Bank (Quân Đội)' },
    { code: 'VCB', bin: '970436', name: 'Vietcombank' },
    { code: 'TCB', bin: '970407', name: 'Techcombank' },
    { code: 'BIDV', bin: '970418', name: 'BIDV' },
    { code: 'ICB', bin: '970415', name: 'VietinBank' },
    { code: 'ACB', bin: '970416', name: 'ACB (Á Châu)' },
    { code: 'TPB', bin: '970423', name: 'TPBank' },
    { code: 'VPB', bin: '970432', name: 'VPBank' },
    { code: 'STB', bin: '970403', name: 'Sacombank' },
    { code: 'VIB', bin: '970441', name: 'VIB' }
  ];

  const DEFAULT_MERCHANT = {
    bankCode: 'MB',
    accountNo: '0123456789',
    accountName: 'CONG TY TNHH PFITNESS VIET NAM',
    template: 'compact2'
  };

  function loadMerchantConfig() {
    try {
      const raw = global.localStorage.getItem(CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign({}, DEFAULT_MERCHANT, parsed);
      }
    } catch (e) { /* noop */ }
    return Object.assign({}, DEFAULT_MERCHANT);
  }

  function saveMerchantConfig(cfg) {
    const clean = {
      bankCode: String(cfg.bankCode || DEFAULT_MERCHANT.bankCode).toUpperCase().replace(/[^A-Z0-9]/g, ''),
      accountNo: String(cfg.accountNo || DEFAULT_MERCHANT.accountNo).replace(/[^A-Za-z0-9]/g, ''),
      accountName: String(cfg.accountName || DEFAULT_MERCHANT.accountName).trim().toUpperCase(),
      template: cfg.template || 'compact2'
    };
    try {
      global.localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
    } catch (e) { /* noop */ }
    return clean;
  }

  function getBankByCode(code) {
    return BANKS.find(function (b) { return b.code === code; }) || BANKS[0];
  }

  function tlv(tag, value) {
    const str = String(value || '');
    const len = String(str.length).padStart(2, '0');
    return tag + len + str;
  }

  // Standard EMVCo CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF)
  function crc16Ccitt(str) {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
        crc &= 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  function sanitizeAddInfo(orderId) {
    return ('PFITNESS ' + String(orderId || 'ORDER'))
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9 \-]/g, '')
      .trim()
      .slice(0, 40);
  }

  /**
   * Builds a genuine NAPAS 247 / EMVCo VietQR raw string with valid CRC-16.
   */
  function buildEmvPayload(opts) {
    const cfg = opts.merchant || loadMerchantConfig();
    const bank = getBankByCode(cfg.bankCode);
    const amount = Math.max(0, Math.round(Number(opts.amount) || 0));
    const addInfo = sanitizeAddInfo(opts.orderId);

    const beneficiary = tlv('00', bank.bin) + tlv('01', cfg.accountNo);
    const merchantAccount =
      tlv('00', 'A000000727') + // NAPAS AID
      tlv('01', beneficiary) +
      tlv('02', 'QRIBFTTA'); // Fast transfer to account

    const additionalData = tlv('08', addInfo);

    const withoutCrc =
      tlv('00', '01') + // Payload Format Indicator
      tlv('01', amount > 0 ? '12' : '11') + // 12 = Dynamic QR with amount
      tlv('38', merchantAccount) +
      tlv('53', '704') + // VND currency (ISO 4217)
      (amount > 0 ? tlv('54', String(amount)) : '') +
      tlv('58', 'VN') +
      tlv('62', additionalData) +
      '6304';

    return withoutCrc + crc16Ccitt(withoutCrc);
  }

  /**
   * Builds the official VietQR QuickLink image URL scannable by all Vietnamese banking apps.
   */
  function buildVietQrImageUrl(opts) {
    const cfg = opts.merchant || loadMerchantConfig();
    const amount = Math.max(0, Math.round(Number(opts.amount) || 0));
    const addInfo = sanitizeAddInfo(opts.orderId);
    const params = new URLSearchParams();
    if (amount > 0) params.set('amount', String(amount));
    params.set('addInfo', addInfo);
    if (cfg.accountName) params.set('accountName', cfg.accountName);

    return (
      'https://img.vietqr.io/image/' +
      encodeURIComponent(cfg.bankCode) + '-' +
      encodeURIComponent(cfg.accountNo) + '-' +
      encodeURIComponent(cfg.template || 'compact2') + '.png?' +
      params.toString()
    );
  }

  global.PFVietQR = {
    BANKS: BANKS,
    DEFAULT_MERCHANT: DEFAULT_MERCHANT,
    loadMerchantConfig: loadMerchantConfig,
    saveMerchantConfig: saveMerchantConfig,
    getBankByCode: getBankByCode,
    sanitizeAddInfo: sanitizeAddInfo,
    crc16Ccitt: crc16Ccitt,
    buildEmvPayload: buildEmvPayload,
    buildVietQrImageUrl: buildVietQrImageUrl
  };
})(window);
