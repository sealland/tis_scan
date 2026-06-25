const { findEmployeeByCode } = require('../repositories/hr.repository');
const { signToken } = require('../utils/jwt');

async function login(empCode) {
  const code = String(empCode || '').trim();
  if (!code) {
    const err = new Error('กรุณากรอกรหัสพนักงาน');
    err.status = 400;
    throw err;
  }

  const employee = await findEmployeeByCode(code);
  if (!employee) {
    const err = new Error('ไม่พบรหัสพนักงานในระบบ');
    err.status = 404;
    throw err;
  }

  const displayName = employee.thai_name || employee.emp_name || code;
  const token = signToken({
    empCode: employee.emp_code,
    displayName,
  });

  return {
    token,
    user: {
      empCode: employee.emp_code,
      displayName,
      position: employee.position,
      department: employee.DEP,
      section: employee.SEC,
    },
  };
}

async function getProfile(empCode) {
  const employee = await findEmployeeByCode(empCode);
  if (!employee) {
    const err = new Error('ไม่พบรหัสพนักงานในระบบ');
    err.status = 404;
    throw err;
  }

  return {
    empCode: employee.emp_code,
    displayName: employee.thai_name || employee.emp_name || employee.emp_code,
    position: employee.position,
    department: employee.DEP,
    section: employee.SEC,
  };
}

module.exports = { login, getProfile };
