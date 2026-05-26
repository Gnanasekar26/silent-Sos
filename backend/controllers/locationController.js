const Location = require('../models/Location');
const SosAlert = require('../models/SosAlert');
const User = require('../models/User');

// @route   POST /api/location/update
const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude, accuracy, speed, sosAlertId } = req.body;
    const io = req.app.get('io');

    // Save location to history
    const location = await Location.create({
      user: req.user.id,
      sosAlert: sosAlertId || null,
      latitude,
      longitude,
      accuracy,
      speed,
    });

    // Update user's last known location
    await User.findByIdAndUpdate(req.user.id, {
      lastLocation: {
        latitude,
        longitude,
        updatedAt: new Date(),
      },
    });

    // Broadcast to admin & police dashboards via Socket.IO
    io.emit('victim_location_update', {
      userId: req.user.id,
      sosAlertId: sosAlertId || null,
      latitude,
      longitude,
      accuracy,
      speed,
      timestamp: location.timestamp,
    });

    res.status(200).json({
      success: true,
      message: 'Location updated',
      data: location,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/location/history/:sosAlertId
const getLocationHistory = async (req, res) => {
  try {
    const { sosAlertId } = req.params;

    const locations = await Location.find({ sosAlert: sosAlertId })
      .sort({ timestamp: 1 });

    res.status(200).json({
      success: true,
      count: locations.length,
      data: locations,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/location/live/:userId  (Police/Admin)
const getLiveLocation = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('name phone lastLocation');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      data: {
        user: { name: user.name, phone: user.phone },
        lastLocation: user.lastLocation,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  updateLocation,
  getLocationHistory,
  getLiveLocation,
};
