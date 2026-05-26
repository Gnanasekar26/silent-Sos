const mongoose = require('mongoose');

const smsLogSchema = new mongoose.Schema({
  sosAlert: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SosAlert',
    default: null,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  recipientPhone: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'failed', 'pending'],
    default: 'pending',
  },
  provider: {
    type: String,
    enum: ['twilio', 'fast2sms', 'local'],
    default: 'fast2sms',
  },
  providerMessageId: {
    type: String,
    default: null,
  },
  errorMessage: {
    type: String,
    default: null,
  },
  sentAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SmsLog', smsLogSchema);
