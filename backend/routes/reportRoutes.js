const express = require('express');
const router  = express.Router();
const { generateReport, getAllReports } = require('../controllers/reportController');

// No auth middleware — open access for police dashboard
router.get('/all',                  getAllReports);
router.get('/generate/:sosAlertId', generateReport);

module.exports = router;