const mongoose = require('mongoose');

const sosAlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  triggerMethod: {
    type: String,
    enum: ['button', 'volume', 'shake', 'manual'],
    default: 'button',
  },
  status: {
    type: String,
    enum: ['active', 'on_the_way', 'resolved', 'false_alarm'],
    default: 'active',
  },
  location: {
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    address: {
      type: String,
      default: 'Address not available',
    },
  },
  assignedAuthority: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  smsSentTo: [
    {
      phone: { type: String },
      status: {
        type: String,
        enum: ['sent', 'failed', 'pending'],
        default: 'pending',
      },
      sentAt: { type: Date },
    },
  ],
  audioRecording: {
    type: String,
    default: null,
  },
  notes: {
    type: String,
    default: '',
  },
  resolvedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SosAlert', sosAlertSchema);