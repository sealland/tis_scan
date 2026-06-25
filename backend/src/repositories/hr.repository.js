const { getHrPool, sql } = require('../config/database');

async function findEmployeeByCode(empCode) {
  const pool = await getHrPool();
  const result = await pool
    .request()
    .input('empCode', sql.VarChar(30), empCode)
    .query(`
      SELECT TOP 1
        emp_code,
        thai_name,
        emp_name,
        position,
        DEP,
        SEC
      FROM dbo.tbl_hr_org
      WHERE emp_code = @empCode
    `);

  return result.recordset[0] || null;
}

function mapEmployee(row) {
  if (!row) return null;
  return {
    empCode: row.emp_code,
    displayName: row.thai_name || row.emp_name || row.emp_code,
    position: row.position,
    department: row.DEP,
    section: row.SEC,
  };
}

async function searchEmployees(search, limit = 20) {
  const pool = await getHrPool();
  const term = String(search || '').trim();
  if (!term) return [];

  const result = await pool
    .request()
    .input('search', sql.NVarChar(100), `%${term}%`)
    .input('exact', sql.VarChar(30), term)
    .input('limit', sql.Int, limit)
    .query(`
      SELECT TOP (@limit)
        emp_code,
        thai_name,
        emp_name,
        position,
        DEP,
        SEC
      FROM dbo.tbl_hr_org
      WHERE emp_code LIKE @search
         OR thai_name LIKE @search
         OR emp_name LIKE @search
         OR emp_code = @exact
      ORDER BY
        CASE WHEN emp_code = @exact THEN 0 ELSE 1 END,
        thai_name,
        emp_name
    `);

  return result.recordset.map(mapEmployee);
}

async function findEmployeesByCodes(empCodes) {
  const codes = [...new Set((empCodes || []).filter(Boolean))];
  if (!codes.length) return [];

  const pool = await getHrPool();
  const placeholders = codes.map((_, i) => `@code${i}`).join(', ');
  const request = pool.request();
  codes.forEach((code, i) => {
    request.input(`code${i}`, sql.VarChar(30), code);
  });

  const result = await request.query(`
    SELECT
      emp_code,
      thai_name,
      emp_name,
      position,
      DEP,
      SEC
    FROM dbo.tbl_hr_org
    WHERE emp_code IN (${placeholders})
  `);

  return result.recordset.map(mapEmployee);
}

module.exports = {
  findEmployeeByCode,
  searchEmployees,
  findEmployeesByCodes,
  mapEmployee,
};
