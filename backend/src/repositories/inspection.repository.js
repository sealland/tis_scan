const path = require('path');
const fs = require('fs');
const { getAppPool, sql } = require('../config/database');
const { bangkokDateStamp, formatBangkokDate } = require('../utils/datetime');

function mapHeader(row) {
  if (!row) return null;
  return {
    inspectionId: row.inspection_id,
    inspectionNo: row.inspection_no,
    inspectionDate: row.inspection_date,
    zone: row.zone,
    inspectorCode: row.inspector_code,
    status: row.status,
    startDatetime: row.start_datetime,
    endDatetime: row.end_datetime,
    remark: row.remark,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

function mapDetail(row) {
  if (!row) return null;
  return {
    detailId: row.detail_id,
    inspectionId: row.inspection_id,
    qrRawValue: row.qr_raw_value,
    qrProtocol: row.qr_protocol,
    qrHostname: row.qr_hostname,
    scanResult: row.scan_result,
    failureReasonCode: row.failure_reason_code,
    failureReasonText: row.failure_reason_text,
    scanDatetime: row.scan_datetime,
    scanDurationMs: row.scan_duration_ms,
    imagePath: row.image_path,
    remark: row.remark,
    deviceInfo: row.device_info,
    isDuplicate: Boolean(row.is_duplicate),
    duplicateOfDetailId: row.duplicate_of_detail_id,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

async function generateInspectionNo(transaction) {
  const today = formatBangkokDate();
  const dateStamp = bangkokDateStamp();

  const seqResult = await transaction
    .request()
    .input('seqDate', sql.Date, today)
    .query(`
      MERGE dbo.tbl_qr_inspection_seq AS target
      USING (SELECT @seqDate AS seq_date) AS source
      ON target.seq_date = source.seq_date
      WHEN MATCHED THEN
        UPDATE SET last_seq = last_seq + 1
      WHEN NOT MATCHED THEN
        INSERT (seq_date, last_seq) VALUES (@seqDate, 1)
      OUTPUT inserted.last_seq;
    `);

  const seq = seqResult.recordset[0].last_seq;
  return `INS-${dateStamp}-${String(seq).padStart(4, '0')}`;
}

function mapMember(row) {
  if (!row) return null;
  return {
    memberId: row.member_id,
    inspectionId: row.inspection_id,
    empCode: row.emp_code,
    memberRole: row.member_role,
    createdAt: row.created_at,
  };
}

async function insertCoInspectors(transaction, inspectionId, empCodes) {
  for (const empCode of empCodes) {
    await transaction
      .request()
      .input('inspectionId', sql.BigInt, inspectionId)
      .input('empCode', sql.VarChar(30), empCode)
      .query(`
        INSERT INTO dbo.tbl_qr_inspection_member (inspection_id, emp_code, member_role)
        VALUES (@inspectionId, @empCode, 'CO_INSPECTOR');
      `);
  }
}

async function listCoInspectorsByInspectionId(inspectionId) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .query(`
      SELECT *
      FROM dbo.tbl_qr_inspection_member
      WHERE inspection_id = @inspectionId
        AND member_role = 'CO_INSPECTOR'
      ORDER BY created_at ASC
    `);

  return result.recordset.map(mapMember);
}

async function listCoInspectorsByInspectionIds(inspectionIds) {
  const ids = (inspectionIds || []).filter(Boolean);
  if (!ids.length) return [];

  const pool = await getAppPool();
  const placeholders = ids.map((_, i) => `@id${i}`).join(', ');
  const request = pool.request();
  ids.forEach((id, i) => {
    request.input(`id${i}`, sql.BigInt, id);
  });

  const result = await request.query(`
    SELECT *
    FROM dbo.tbl_qr_inspection_member
    WHERE inspection_id IN (${placeholders})
      AND member_role = 'CO_INSPECTOR'
    ORDER BY inspection_id, created_at ASC
  `);

  return result.recordset.map(mapMember);
}

async function createInspection({ inspectionDate, zone, remark, inspectorCode, coInspectorCodes }) {
  const pool = await getAppPool();
  const transaction = new sql.Transaction(pool);
  await transaction.begin();

  try {
    const inspectionNo = await generateInspectionNo(transaction);

    const result = await transaction
      .request()
      .input('inspectionNo', sql.VarChar(30), inspectionNo)
      .input('inspectionDate', sql.Date, inspectionDate)
      .input('zone', sql.NVarChar(100), zone)
      .input('inspectorCode', sql.VarChar(30), inspectorCode)
      .input('remark', sql.NVarChar(500), remark || null)
      .input('createdBy', sql.VarChar(30), inspectorCode)
      .query(`
        INSERT INTO dbo.tbl_qr_inspection_header (
          inspection_no, inspection_date, zone, inspector_code, remark, created_by
        )
        OUTPUT INSERTED.*
        VALUES (
          @inspectionNo, @inspectionDate, @zone, @inspectorCode, @remark, @createdBy
        );
      `);

    const header = result.recordset[0];
    if (coInspectorCodes?.length) {
      await insertCoInspectors(transaction, header.inspection_id, coInspectorCodes);
    }

    await transaction.commit();
    return mapHeader(header);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function listInspections({ inspectorCode, status }) {
  const pool = await getAppPool();
  const request = pool.request().input('inspectorCode', sql.VarChar(30), inspectorCode);

  let statusFilter = '';
  if (status) {
    request.input('status', sql.VarChar(20), status);
    statusFilter = 'AND status = @status';
  }

  const result = await request.query(`
    SELECT *
    FROM dbo.tbl_qr_inspection_header
    WHERE inspector_code = @inspectorCode
    ${statusFilter}
    ORDER BY start_datetime DESC
  `);

  return result.recordset.map(mapHeader);
}

async function getInspectionById(inspectionId) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .query('SELECT * FROM dbo.tbl_qr_inspection_header WHERE inspection_id = @inspectionId');

  return mapHeader(result.recordset[0]);
}

async function updateInspectionStatus(inspectionId, status, updatedBy) {
  const pool = await getAppPool();
  const endClause = status === 'COMPLETED' ? ', end_datetime = SYSDATETIME()' : '';

  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .input('status', sql.VarChar(20), status)
    .input('updatedBy', sql.VarChar(30), updatedBy)
    .query(`
      UPDATE dbo.tbl_qr_inspection_header
      SET status = @status,
          updated_by = @updatedBy,
          updated_at = SYSDATETIME()
          ${endClause}
      OUTPUT INSERTED.*
      WHERE inspection_id = @inspectionId
    `);

  return mapHeader(result.recordset[0]);
}

async function findPreviousScanByUrl(inspectionId, qrRawValue) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .input('qrRawValue', sql.NVarChar(2000), qrRawValue)
    .query(`
      SELECT TOP 1 *
      FROM dbo.tbl_qr_inspection_detail
      WHERE inspection_id = @inspectionId
        AND qr_raw_value = @qrRawValue
      ORDER BY scan_datetime ASC
    `);

  return mapDetail(result.recordset[0]);
}

async function countScansByUrl(inspectionId, qrRawValue) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .input('qrRawValue', sql.NVarChar(2000), qrRawValue)
    .query(`
      SELECT COUNT(*) AS cnt
      FROM dbo.tbl_qr_inspection_detail
      WHERE inspection_id = @inspectionId
        AND qr_raw_value = @qrRawValue
    `);

  return result.recordset[0].cnt;
}

async function createScan({
  inspectionId,
  qrRawValue,
  qrProtocol,
  qrHostname,
  scanResult,
  failureReasonCode,
  failureReasonText,
  scanDurationMs,
  remark,
  deviceInfo,
  isDuplicate,
  duplicateOfDetailId,
  createdBy,
}) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .input('qrRawValue', sql.NVarChar(2000), qrRawValue)
    .input('qrProtocol', sql.VarChar(20), qrProtocol)
    .input('qrHostname', sql.VarChar(255), qrHostname)
    .input('scanResult', sql.VarChar(10), scanResult)
    .input('failureReasonCode', sql.VarChar(50), failureReasonCode)
    .input('failureReasonText', sql.NVarChar(500), failureReasonText)
    .input('scanDurationMs', sql.Int, scanDurationMs || null)
    .input('remark', sql.NVarChar(1000), remark || null)
    .input('deviceInfo', sql.NVarChar(500), deviceInfo || null)
    .input('isDuplicate', sql.Bit, isDuplicate ? 1 : 0)
    .input('duplicateOfDetailId', sql.BigInt, duplicateOfDetailId || null)
    .input('createdBy', sql.VarChar(30), createdBy)
    .query(`
      INSERT INTO dbo.tbl_qr_inspection_detail (
        inspection_id, qr_raw_value, qr_protocol, qr_hostname,
        scan_result, failure_reason_code, failure_reason_text,
        scan_duration_ms, remark, device_info,
        is_duplicate, duplicate_of_detail_id, created_by
      )
      OUTPUT INSERTED.*
      VALUES (
        @inspectionId, @qrRawValue, @qrProtocol, @qrHostname,
        @scanResult, @failureReasonCode, @failureReasonText,
        @scanDurationMs, @remark, @deviceInfo,
        @isDuplicate, @duplicateOfDetailId, @createdBy
      );
    `);

  return mapDetail(result.recordset[0]);
}

async function listScans(inspectionId) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .query(`
      SELECT *
      FROM dbo.tbl_qr_inspection_detail
      WHERE inspection_id = @inspectionId
      ORDER BY scan_datetime DESC
    `);

  return result.recordset.map(mapDetail);
}

async function getScanById(inspectionId, detailId) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .input('detailId', sql.BigInt, detailId)
    .query(`
      SELECT *
      FROM dbo.tbl_qr_inspection_detail
      WHERE inspection_id = @inspectionId AND detail_id = @detailId
    `);

  return mapDetail(result.recordset[0]);
}

async function updateScanImagePath(inspectionId, detailId, imagePath) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .input('detailId', sql.BigInt, detailId)
    .input('imagePath', sql.NVarChar(1000), imagePath)
    .query(`
      UPDATE dbo.tbl_qr_inspection_detail
      SET image_path = @imagePath
      OUTPUT INSERTED.*
      WHERE inspection_id = @inspectionId AND detail_id = @detailId
    `);

  return mapDetail(result.recordset[0]);
}

async function getScanSummary(inspectionId) {
  const pool = await getAppPool();
  const result = await pool
    .request()
    .input('inspectionId', sql.BigInt, inspectionId)
    .query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN scan_result = 'PASS' THEN 1 ELSE 0 END) AS passCount,
        SUM(CASE WHEN scan_result = 'FAIL' THEN 1 ELSE 0 END) AS failCount
      FROM dbo.tbl_qr_inspection_detail
      WHERE inspection_id = @inspectionId
    `);

  const row = result.recordset[0];
  return {
    total: row.total || 0,
    passCount: row.passCount || 0,
    failCount: row.failCount || 0,
  };
}

function buildImageRelativePath(inspectionNo, detailId) {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const get = (type) => parts.find((p) => p.type === type)?.value || '';
  const yyyy = get('year');
  const mm = get('month');
  const dd = get('day');

  return path.posix.join('qr-inspection', yyyy, mm, dd, inspectionNo, `${detailId}.jpg`);
}

function getAbsoluteUploadPath(relativePath, uploadDir) {
  return path.join(uploadDir, relativePath);
}

function ensureUploadDir(absolutePath) {
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
}

module.exports = {
  createInspection,
  listInspections,
  getInspectionById,
  updateInspectionStatus,
  listCoInspectorsByInspectionId,
  listCoInspectorsByInspectionIds,
  findPreviousScanByUrl,
  countScansByUrl,
  createScan,
  listScans,
  getScanById,
  updateScanImagePath,
  getScanSummary,
  buildImageRelativePath,
  getAbsoluteUploadPath,
  ensureUploadDir,
};
