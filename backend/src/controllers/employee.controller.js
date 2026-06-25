const employeeService = require('../services/employee.service');

async function search(req, res, next) {
  try {
    const data = await employeeService.searchEmployees(req.query.search);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { search };
