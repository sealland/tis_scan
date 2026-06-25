const TISI_HOSTNAME = 'appdb.tisi.go.th';
const DEFAULT_PORT = 5057;

const FAILURE_REASONS = [
  { code: 'QR_UNREADABLE', label: 'สแกน QR Code ไม่ได้' },
  { code: 'QR_EMPTY', label: 'QR Code ไม่มีข้อมูล' },
  { code: 'INVALID_URL', label: 'ข้อมูลไม่ใช่ URL' },
  { code: 'INVALID_PROTOCOL', label: 'URL ไม่ใช่ HTTPS' },
  { code: 'INVALID_DOMAIN', label: 'Domain ไม่ใช่ appdb.tisi.go.th' },
  { code: 'QR_FADED', label: 'QR Code จาง' },
  { code: 'QR_DAMAGED', label: 'QR Code ชำรุดหรือฉีกขาด' },
  { code: 'QR_DIRTY', label: 'QR Code สกปรก' },
  { code: 'QR_WET', label: 'ป้ายเปียก' },
  { code: 'QR_FOLDED', label: 'ป้ายพับหรือยับ' },
  { code: 'QR_BLOCKED', label: 'QR Code ถูกปิดบัง' },
  { code: 'LABEL_MISSING', label: 'ไม่พบป้าย' },
  { code: 'OTHER', label: 'อื่น ๆ' },
];

const ZONES = ['CD1', 'CD2', 'CD3'];

module.exports = {
  TISI_HOSTNAME,
  DEFAULT_PORT,
  FAILURE_REASONS,
  ZONES,
};
