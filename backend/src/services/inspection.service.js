const { ZONES, FAILURE_REASONS } = require('../config/constants');
const { validateTisiUrl } = require('../utils/validateTisiUrl');
const { formatBangkokDateTime } = require('../utils/datetime');
const inspectionRepo = require('../repositories/inspection.repository');
const hrRepo = require('../repositories/hr.repository');

async function resolveCoInspectors(inspectionId) {
  const members = await inspectionRepo.listCoInspectorsByInspectionId(inspectionId);
  if (!members.length) return [];

  const employees = await hrRepo.findEmployeesByCodes(members.map((m) => m.empCode));
  const employeeMap = new Map(employees.map((e) => [e.empCode, e]));

  return members.map((m) => {
    const emp = employeeMap.get(m.empCode);
    return {
      memberId: m.memberId,
      empCode: m.empCode,
      displayName: emp?.displayName || m.empCode,
      position: emp?.position || null,
    };
  });
}

async function enrichInspection(inspection, summary = null) {
  const inspector = await hrRepo.findEmployeeByCode(inspection.inspectorCode);
  const coInspectors = await resolveCoInspectors(inspection.inspectionId);

  return {
    ...inspection,
    inspectorDisplayName: inspector
      ? hrRepo.mapEmployee(inspector).displayName
      : inspection.inspectorCode,
    coInspectors,
    ...(summary !== null ? { summary } : {}),
  };
}

async function enrichInspectionList(inspections) {
  if (!inspections.length) return [];

  const members = await inspectionRepo.listCoInspectorsByInspectionIds(
    inspections.map((i) => i.inspectionId),
  );
  const empCodes = [
    ...new Set([
      ...inspections.map((i) => i.inspectorCode),
      ...members.map((m) => m.empCode),
    ]),
  ];
  const employees = await hrRepo.findEmployeesByCodes(empCodes);
  const employeeMap = new Map(employees.map((e) => [e.empCode, e]));

  const membersByInspection = new Map();
  members.forEach((m) => {
    if (!membersByInspection.has(m.inspectionId)) {
      membersByInspection.set(m.inspectionId, []);
    }
    membersByInspection.get(m.inspectionId).push({
      memberId: m.memberId,
      empCode: m.empCode,
      displayName: employeeMap.get(m.empCode)?.displayName || m.empCode,
      position: employeeMap.get(m.empCode)?.position || null,
    });
  });

  return inspections.map((inspection) => ({
    ...inspection,
    inspectorDisplayName:
      employeeMap.get(inspection.inspectorCode)?.displayName || inspection.inspectorCode,
    coInspectors: membersByInspection.get(inspection.inspectionId) || [],
  }));
}

async function normalizeCoInspectorCodes(coInspectorCodes, inspectorCode) {
  const unique = [...new Set(
    (coInspectorCodes || [])
      .map((code) => String(code || '').trim())
      .filter(Boolean),
  )].filter((code) => code !== inspectorCode);

  if (!unique.length) return [];

  const employees = await hrRepo.findEmployeesByCodes(unique);
  const found = new Set(employees.map((e) => e.empCode));
  const missing = unique.filter((code) => !found.has(code));

  if (missing.length) {
    const err = new Error(`ไม่พบรหัสพนักงาน: ${missing.join(', ')}`);
    err.status = 400;
    throw err;
  }

  return unique;
}

function assertInspectionAccess(inspection, empCode) {
  if (!inspection) {
    const err = new Error('ไม่พบรอบตรวจ');
    err.status = 404;
    throw err;
  }
  if (inspection.inspectorCode !== empCode) {
    const err = new Error('ไม่มีสิทธิ์เข้าถึงรอบตรวจนี้');
    err.status = 403;
    throw err;
  }
}

function assertInProgress(inspection) {
  if (inspection.status !== 'IN_PROGRESS') {
    const err = new Error('รอบตรวจนี้ปิดแล้ว ไม่สามารถบันทึกได้');
    err.status = 400;
    throw err;
  }
}

async function createInspection({
  inspectionDate,
  zone,
  remark,
  inspectorCode,
  coInspectorCodes,
}) {
  if (!ZONES.includes(zone)) {
    const err = new Error('ZONE ไม่ถูกต้อง');
    err.status = 400;
    throw err;
  }

  if (!inspectionDate) {
    const err = new Error('กรุณาระบุวันที่ตรวจ');
    err.status = 400;
    throw err;
  }

  const normalizedCoInspectors = await normalizeCoInspectorCodes(
    coInspectorCodes,
    inspectorCode,
  );

  const inspection = await inspectionRepo.createInspection({
    inspectionDate,
    zone,
    remark,
    inspectorCode,
    coInspectorCodes: normalizedCoInspectors,
  });

  return enrichInspection(inspection);
}

async function listInspections({ inspectorCode, status }) {
  const inspections = await inspectionRepo.listInspections({ inspectorCode, status });
  return enrichInspectionList(inspections);
}

async function getInspection(inspectionId, empCode) {
  const inspection = await inspectionRepo.getInspectionById(inspectionId);
  assertInspectionAccess(inspection, empCode);
  const summary = await inspectionRepo.getScanSummary(inspectionId);
  return enrichInspection(inspection, summary);
}

async function completeInspection(inspectionId, empCode) {
  const inspection = await inspectionRepo.getInspectionById(inspectionId);
  assertInspectionAccess(inspection, empCode);
  assertInProgress(inspection);
  return inspectionRepo.updateInspectionStatus(inspectionId, 'COMPLETED', empCode);
}

async function cancelInspection(inspectionId, empCode) {
  const inspection = await inspectionRepo.getInspectionById(inspectionId);
  assertInspectionAccess(inspection, empCode);
  assertInProgress(inspection);
  return inspectionRepo.updateInspectionStatus(inspectionId, 'CANCELLED', empCode);
}

async function validateScan(inspectionId, qrRawValue, empCode) {
  const inspection = await inspectionRepo.getInspectionById(inspectionId);
  assertInspectionAccess(inspection, empCode);
  assertInProgress(inspection);

  const validation = validateTisiUrl(qrRawValue);
  const previousCount = validation.scannedValue
    ? await inspectionRepo.countScansByUrl(inspectionId, validation.scannedValue)
    : 0;

  let previousScan = null;
  if (previousCount > 0 && validation.scannedValue) {
    previousScan = await inspectionRepo.findPreviousScanByUrl(
      inspectionId,
      validation.scannedValue,
    );
  }

  return {
    ...validation,
    previousScanCount: previousCount,
    previousScan,
    previousScanFormatted: previousScan
      ? {
          scanDatetime: formatBangkokDateTime(previousScan.scanDatetime),
          createdBy: previousScan.createdBy,
          scanResult: previousScan.scanResult,
        }
      : null,
  };
}

async function saveScan({
  inspectionId,
  qrRawValue,
  failureReasonCode,
  failureReasonText,
  remark,
  scanDurationMs,
  deviceInfo,
  isManualFail,
  createdBy,
}) {
  const inspection = await inspectionRepo.getInspectionById(inspectionId);
  assertInspectionAccess(inspection, createdBy);
  assertInProgress(inspection);

  let validation;
  if (isManualFail) {
    const reason = FAILURE_REASONS.find((r) => r.code === failureReasonCode);
    if (!reason) {
      const err = new Error('สาเหตุไม่ถูกต้อง');
      err.status = 400;
      throw err;
    }
    validation = {
      result: 'FAIL',
      scannedValue: qrRawValue || null,
      protocol: null,
      hostname: null,
      failureReasonCode: failureReasonCode,
      reason: failureReasonText || reason.label,
    };
  } else {
    validation = validateTisiUrl(qrRawValue);
  }

  let isDuplicate = false;
  let duplicateOfDetailId = null;
  let previousCount = 0;

  if (validation.scannedValue) {
    previousCount = await inspectionRepo.countScansByUrl(
      inspectionId,
      validation.scannedValue,
    );
    if (previousCount > 0) {
      const first = await inspectionRepo.findPreviousScanByUrl(
        inspectionId,
        validation.scannedValue,
      );
      isDuplicate = true;
      duplicateOfDetailId = first?.detailId || null;
    }
  }

  const scan = await inspectionRepo.createScan({
    inspectionId,
    qrRawValue: validation.scannedValue,
    qrProtocol: validation.protocol,
    qrHostname: validation.hostname,
    scanResult: validation.result,
    failureReasonCode: validation.failureReasonCode,
    failureReasonText: validation.reason,
    scanDurationMs,
    remark,
    deviceInfo,
    isDuplicate,
    duplicateOfDetailId,
    createdBy,
  });

  return {
    scan,
    previousScanCount: previousCount,
    scanNumber: previousCount + 1,
  };
}

async function listScans(inspectionId, empCode) {
  const inspection = await inspectionRepo.getInspectionById(inspectionId);
  assertInspectionAccess(inspection, empCode);
  const scans = await inspectionRepo.listScans(inspectionId);
  const summary = await inspectionRepo.getScanSummary(inspectionId);
  const enriched = await enrichInspection(inspection, summary);
  return { scans, summary, inspection: enriched };
}

async function getScan(inspectionId, detailId, empCode) {
  const inspection = await inspectionRepo.getInspectionById(inspectionId);
  assertInspectionAccess(inspection, empCode);
  const scan = await inspectionRepo.getScanById(inspectionId, detailId);
  if (!scan) {
    const err = new Error('ไม่พบรายการสแกน');
    err.status = 404;
    throw err;
  }
  return scan;
}

async function saveScanImage(inspectionId, detailId, filePath, empCode) {
  const inspection = await inspectionRepo.getInspectionById(inspectionId);
  assertInspectionAccess(inspection, empCode);

  const scan = await inspectionRepo.getScanById(inspectionId, detailId);
  if (!scan) {
    const err = new Error('ไม่พบรายการสแกน');
    err.status = 404;
    throw err;
  }

  const relativePath = inspectionRepo.buildImageRelativePath(
    inspection.inspectionNo,
    detailId,
  );
  const uploadDir = process.env.UPLOAD_DIR || 'uploads';
  const absolutePath = inspectionRepo.getAbsoluteUploadPath(relativePath, uploadDir);
  inspectionRepo.ensureUploadDir(absolutePath);

  const fs = require('fs');
  fs.renameSync(filePath, absolutePath);

  const basePath = (process.env.PUBLIC_BASE_PATH || '').replace(/\/$/, '');
  const webPath = `${basePath}/uploads/${relativePath.replace(/\\/g, '/')}`;
  return inspectionRepo.updateScanImagePath(inspectionId, detailId, webPath);
}

function getFailureReasons() {
  return FAILURE_REASONS;
}

function getZones() {
  return ZONES;
}

module.exports = {
  createInspection,
  listInspections,
  getInspection,
  completeInspection,
  cancelInspection,
  validateScan,
  saveScan,
  listScans,
  getScan,
  saveScanImage,
  getFailureReasons,
  getZones,
};
