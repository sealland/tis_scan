const express = require('express');
const employeeController = require('../controllers/employee.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);
router.get('/', employeeController.search);

module.exports = router;
