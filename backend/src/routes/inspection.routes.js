const express = require('express');
const inspectionController = require('../controllers/inspection.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/meta', inspectionController.getMeta);
router.post('/', inspectionController.create);
router.get('/', inspectionController.list);
router.get('/:inspectionId', inspectionController.getById);
router.post('/:inspectionId/complete', inspectionController.complete);
router.post('/:inspectionId/cancel', inspectionController.cancel);

router.post('/:inspectionId/scans/validate', inspectionController.validateScan);
router.post('/:inspectionId/scans', inspectionController.createScan);
router.get('/:inspectionId/scans', inspectionController.listScans);
router.get('/:inspectionId/scans/:detailId', inspectionController.getScan);
router.post(
  '/:inspectionId/scans/:detailId/image',
  upload.single('image'),
  inspectionController.uploadImage,
);

module.exports = router;
