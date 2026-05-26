const express = require('express');
const router = express.Router();
const {
  triggerSOS,
  getMyAlerts,
  getAllAlerts,
  updateAlertStatus,
  getNearbyAlerts,
} = require('../controllers/sosController');
const { protect } = require('../middlewares/authMiddleware');

// User routes
router.post('/trigger',      protect, triggerSOS);
router.get('/my-alerts',     protect, getMyAlerts);

// Admin routes — no adminOnly, dashboard reads freely
router.get('/all-alerts',    getAllAlerts);
router.get('/nearby',        protect, getNearbyAlerts);
router.put('/:id/status',    protect, updateAlertStatus);

module.exports = router;