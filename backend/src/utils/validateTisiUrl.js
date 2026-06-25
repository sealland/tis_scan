const { TISI_HOSTNAME } = require('../config/constants');

function validateTisiUrl(rawValue) {
  const scannedValue = String(rawValue || '').trim();

  if (!scannedValue) {
    return {
      result: 'FAIL',
      scannedValue,
      protocol: null,
      hostname: null,
      failureReasonCode: 'QR_EMPTY',
      reason: 'QR Code ไม่มีข้อมูล',
    };
  }

  try {
    const url = new URL(scannedValue);

    if (url.protocol !== 'https:') {
      return {
        result: 'FAIL',
        scannedValue,
        protocol: url.protocol,
        hostname: url.hostname.toLowerCase(),
        failureReasonCode: 'INVALID_PROTOCOL',
        reason: 'URL ต้องใช้ HTTPS',
      };
    }

    if (url.hostname.toLowerCase() !== TISI_HOSTNAME) {
      return {
        result: 'FAIL',
        scannedValue,
        protocol: url.protocol,
        hostname: url.hostname.toLowerCase(),
        failureReasonCode: 'INVALID_DOMAIN',
        reason: `Domain ไม่ใช่ ${TISI_HOSTNAME}`,
      };
    }

    return {
      result: 'PASS',
      scannedValue,
      protocol: url.protocol,
      hostname: url.hostname.toLowerCase(),
      failureReasonCode: null,
      reason: 'QR Code เชื่อมโยงไปยังระบบ สมอ. ถูกต้อง',
    };
  } catch {
    return {
      result: 'FAIL',
      scannedValue,
      protocol: null,
      hostname: null,
      failureReasonCode: 'INVALID_URL',
      reason: 'ข้อมูลใน QR Code ไม่ใช่ URL ที่ถูกต้อง',
    };
  }
}

module.exports = { validateTisiUrl };
