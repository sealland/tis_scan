const inspectionService = require('../services/inspection.service');

async function create(req, res, next) {
  try {
    const { inspectionDate, zone, remark, coInspectorCodes } = req.body;
    const data = await inspectionService.createInspection({
      inspectionDate,
      zone,
      remark,
      inspectorCode: req.user.empCode,
      coInspectorCodes,
    });
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const data = await inspectionService.listInspections({
      inspectorCode: req.user.empCode,
      status: req.query.status,
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const data = await inspectionService.getInspection(
      req.params.inspectionId,
      req.user.empCode,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function complete(req, res, next) {
  try {
    const data = await inspectionService.completeInspection(
      req.params.inspectionId,
      req.user.empCode,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function cancel(req, res, next) {
  try {
    const data = await inspectionService.cancelInspection(
      req.params.inspectionId,
      req.user.empCode,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function validateScan(req, res, next) {
  try {
    const data = await inspectionService.validateScan(
      req.params.inspectionId,
      req.body.qrRawValue,
      req.user.empCode,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function createScan(req, res, next) {
  try {
    const data = await inspectionService.saveScan({
      inspectionId: req.params.inspectionId,
      qrRawValue: req.body.qrRawValue,
      failureReasonCode: req.body.failureReasonCode,
      failureReasonText: req.body.failureReasonText,
      remark: req.body.remark,
      scanDurationMs: req.body.scanDurationMs,
      deviceInfo: req.body.deviceInfo,
      isManualFail: req.body.isManualFail,
      createdBy: req.user.empCode,
    });
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function listScans(req, res, next) {
  try {
    const data = await inspectionService.listScans(
      req.params.inspectionId,
      req.user.empCode,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getScan(req, res, next) {
  try {
    const data = await inspectionService.getScan(
      req.params.inspectionId,
      req.params.detailId,
      req.user.empCode,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      const err = new Error('กรุณาแนบไฟล์รูปภาพ');
      err.status = 400;
      throw err;
    }

    const data = await inspectionService.saveScanImage(
      req.params.inspectionId,
      req.params.detailId,
      req.file.path,
      req.user.empCode,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getMeta(req, res) {
  res.json({
    success: true,
    data: {
      zones: inspectionService.getZones(),
      failureReasons: inspectionService.getFailureReasons(),
    },
  });
}

module.exports = {
  create,
  list,
  getById,
  complete,
  cancel,
  validateScan,
  createScan,
  listScans,
  getScan,
  uploadImage,
  getMeta,
};
