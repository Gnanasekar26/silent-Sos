const express = require('express');
const router = express.Router();
const {
  getAllSmsLogs,
  getSmsByAlert,
  getSmsStats,
} = require('../controllers/smsController');
const { protect } = require('../middlewares/authMiddleware');

// Removed adminOnly — dashboard reads freely
router.get('/logs',             getAllSmsLogs);
router.get('/stats',            getSmsStats);
router.get('/logs/:sosAlertId', getSmsByAlert);

module.exports = router;