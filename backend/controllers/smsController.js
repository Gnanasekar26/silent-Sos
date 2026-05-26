const SmsLog = require('../models/SmsLog');

// @route   GET /api/sms/logs  (Admin)
const getAllSmsLogs = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    let filter = {};
    if (status) filter.status = status;

    const logs = await SmsLog.find(filter)
      .sort({ sentAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('sender', 'name phone')
      .populate('sosAlert', 'status createdAt');

    const total = await SmsLog.countDocuments(filter);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/sms/logs/:sosAlertId  (Admin)
const getSmsByAlert = async (req, res) => {
  try {
    const logs = await SmsLog.find({ sosAlert: req.params.sosAlertId })
      .populate('sender', 'name phone');

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/sms/stats  (Admin)
const getSmsStats = async (req, res) => {
  try {
    const totalSent = await SmsLog.countDocuments({ status: 'sent' });
    const totalDelivered = await SmsLog.countDocuments({ status: 'delivered' });
    const totalFailed = await SmsLog.countDocuments({ status: 'failed' });
    const totalPending = await SmsLog.countDocuments({ status: 'pending' });

    res.status(200).json({
      success: true,
      data: {
        totalSent,
        totalDelivered,
        totalFailed,
        totalPending,
        total: totalSent + totalFailed + totalPending,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllSmsLogs,
  getSmsByAlert,
  getSmsStats,
};