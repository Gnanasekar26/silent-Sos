const express = require('express');
const router = express.Router();
const {
  updateLocation,
  getLocationHistory,
  getLiveLocation,
} = require('../controllers/locationController');
const { protect, policeOnly } = require('../middlewares/authMiddleware');

// User routes
router.post('/update',                    protect, updateLocation);

// Police + Admin routes
router.get('/history/:sosAlertId',        protect, policeOnly, getLocationHistory);
router.get('/live/:userId',               protect, policeOnly, getLiveLocation);

module.exports = router;
