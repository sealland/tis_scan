const authService = require('../services/auth.service');

async function login(req, res, next) {
  try {
    const { empCode } = req.body;
    const data = await authService.login(empCode);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const data = await authService.getProfile(req.user.empCode);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  res.json({ success: true, message: 'ออกจากระบบแล้ว' });
}

module.exports = { login, me, logout };
