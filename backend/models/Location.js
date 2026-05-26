const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  sosAlert: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SosAlert',
    default: null,
  },
  latitude: {
    type: Number,
    required: true,
  },
  longitude: {
    type: Number,
    required: true,
  },
  accuracy: {
    type: Number,
    default: null, // GPS accuracy in meters
  },
  speed: {
    type: Number,
    default: null, // Speed in m/s
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Auto delete location data older than 7 days
locationSchema.index({ timestamp: 1 }, { expireAfterSeconds: 604800 });

module.exports = mongoose.model('Location', locationSchema);