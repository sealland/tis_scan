const TISI_HOSTNAME = 'appdb.tisi.go.th';

export function validateTisiQrCode(rawValue) {
  const scannedValue = String(rawValue || '').trim();

  if (!scannedValue) {
    return {
      result: 'FAIL',
      scannedValue,
      reason: 'QR Code ไม่มีข้อมูล',
    };
  }

  try {
    const url = new URL(scannedValue);
    const isValidProtocol = url.protocol === 'https:';
    const isValidHostname = url.hostname.toLowerCase() === TISI_HOSTNAME;
    const isPass = isValidProtocol && isValidHostname;

    return {
      result: isPass ? 'PASS' : 'FAIL',
      scannedValue,
      protocol: url.protocol,
      hostname: url.hostname.toLowerCase(),
      reason: isPass
        ? 'QR Code เชื่อมโยงไปยังระบบ สมอ. ถูกต้อง'
        : 'URL ไม่ได้เชื่อมโยงไปยัง https://appdb.tisi.go.th',
    };
  } catch {
    return {
      result: 'FAIL',
      scannedValue,
      reason: 'ข้อมูลใน QR Code ไม่ใช่ URL ที่ถูกต้อง',
    };
  }
}

export function formatScanDatetime(isoString) {
  if (!isoString) return '-';
  const d = new Date(isoString);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(d);

  const get = (type) => parts.find((p) => p.type === type)?.value || '';
  return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}:${get('second')}`;
}

export function todayBangkokDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}
