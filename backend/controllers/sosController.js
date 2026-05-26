const SosAlert  = require('../models/SosAlert');
const Contact   = require('../models/Contact');
const SmsLog    = require('../models/SmsLog');
const User      = require('../models/User');
const smsService= require('../services/smsService');
const twilio    = require('twilio');

// ── Twilio config ─────────────────────────────────────────────────────────────
const TWILIO_SID   = 'ACb0f053cf7ce84032c004c08d31ebd92a';
const TWILIO_TOKEN = 'cb3ad4de162acd6d54e546fd034c7637';
const TWILIO_FROM  = '+12138450458';
const twilioClient = twilio(TWILIO_SID, TWILIO_TOKEN);

// ── Helper: format Indian number for Twilio ──────────────────────────────────
const formatPhone = (phone) => {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
};

// ── Helper: make a voice call with TTS message ───────────────────────────────
const makeEmergencyCall = async (toPhone, victimName, latitude, longitude) => {
  const formattedPhone = formatPhone(toPhone);
  const mapsLink       = `https://maps.google.com/?q=${latitude},${longitude}`;

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="en-IN">
    Emergency Alert! Emergency Alert!
    ${victimName} is in danger and needs immediate help.
    Their current location is latitude ${latitude} and longitude ${longitude}.
    Please go to the location immediately and call the police.
    Repeating. ${victimName} is in danger. Please help immediately!
  </Say>
  <Pause length="1"/>
  <Say voice="alice" language="en-IN">
    This is an automated SOS alert from SilentSOS emergency system.
    Please respond immediately.
  </Say>
</Response>`;

  try {
    const call = await twilioClient.calls.create({
      to:    formattedPhone,
      from:  TWILIO_FROM,
      twiml: twiml,
    });
    console.log(`✅ Call initiated to ${formattedPhone} — SID: ${call.sid}`);
    return { success: true, callSid: call.sid };
  } catch (err) {
    console.log(`❌ Call failed to ${formattedPhone}: ${err.message}`);
    return { success: false, error: err.message };
  }
};

// ── @route POST /api/sos/trigger ─────────────────────────────────────────────
const triggerSOS = async (req, res) => {
  try {
    const { latitude, longitude, triggerMethod } = req.body;
    const io = req.app.get('io');

    // 1. Create SOS alert in DB
    const alert = await SosAlert.create({
      user: req.user.id,
      triggerMethod: triggerMethod || 'button',
      status: 'active',
      location: {
        latitude,
        longitude,
        address: `${latitude}, ${longitude}`,
      },
    });

    const populatedAlert = await alert.populate('user', 'name phone');
    const user           = await User.findById(req.user.id);

    // 2. Get emergency contacts
    const contacts = await Contact.find({ user: req.user.id });
    console.log(`📋 Found ${contacts.length} contacts for ${user.name}`);

    const smsMessage = `🚨 EMERGENCY ALERT! ${user.name} needs help! Location: https://maps.google.com/?q=${latitude},${longitude} - SilentSOS`;

    const smsResults  = [];
    const callResults = [];

    // 3. Send SMS + make call to each contact
    for (const contact of contacts) {
      // ── SMS ──
      try {
        await smsService.sendSMS(contact.phone, smsMessage);
        await SmsLog.create({
          sosAlert:       alert._id,
          sender:         req.user.id,
          recipientPhone: contact.phone,
          message:        smsMessage,
          status:         'sent',
          provider:       'fast2sms',
        });
        smsResults.push({ phone: contact.phone, status: 'sent' });
        console.log(`📱 SMS sent to ${contact.name} (${contact.phone})`);
      } catch (smsErr) {
        await SmsLog.create({
          sosAlert:       alert._id,
          sender:         req.user.id,
          recipientPhone: contact.phone,
          message:        smsMessage,
          status:         'failed',
          errorMessage:   smsErr.message,
        });
        smsResults.push({ phone: contact.phone, status: 'failed' });
        console.log(`❌ SMS failed to ${contact.name}: ${smsErr.message}`);
      }

      // ── Voice Call via Twilio ──
      // Small delay between calls so they don't all ring at the same time
      await new Promise(r => setTimeout(r, 2000));

      const callResult = await makeEmergencyCall(
        contact.phone,
        user.name,
        latitude,
        longitude
      );
      callResults.push({ phone: contact.phone, ...callResult });
    }

    // 4. Also call the test number (Appa - verified)
    // Remove this after full testing
    const testCallResult = await makeEmergencyCall(
      '9042420296',
      user.name,
      latitude,
      longitude
    );
    console.log(`📞 Test call to 9042420296:`, testCallResult);

    // 5. Emit real-time event to dashboards
    io.emit('new_sos_alert', {
      alertId:  alert._id,
      user:     { name: user.name, phone: user.phone },
      location: { latitude, longitude },
      status:   'active',
      time:     alert.createdAt,
    });

    res.status(201).json({
      success: true,
      message: 'SOS Alert triggered — SMS sent and calls initiated',
      data:    populatedAlert,
      sms:     smsResults,
      calls:   callResults,
    });

  } catch (error) {
    console.error('SOS trigger error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route GET /api/sos/my-alerts ────────────────────────────────────────────
const getMyAlerts = async (req, res) => {
  try {
    const alerts = await SosAlert.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate('assignedAuthority', 'name phone');
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route GET /api/sos/all-alerts ───────────────────────────────────────────
const getAllAlerts = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const alerts = await SosAlert.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name phone age gender')
      .populate('assignedAuthority', 'name phone');
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route PUT /api/sos/:id/status ───────────────────────────────────────────
const updateAlertStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const io = req.app.get('io');
    const alert = await SosAlert.findById(req.params.id);
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });

    alert.status = status;
    if (status === 'on_the_way') alert.assignedAuthority = req.user.id;
    if (status === 'resolved')   alert.resolvedAt = new Date();
    await alert.save();

    io.to(alert.user.toString()).emit('alert_status_update', {
      alertId: alert._id,
      status:  alert.status,
    });

    res.status(200).json({ success: true, message: `Alert marked as ${status}`, data: alert });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route GET /api/sos/nearby ───────────────────────────────────────────────
const getNearbyAlerts = async (req, res) => {
  try {
    const { latitude, longitude, radius = 10 } = req.query;
    const alerts = await SosAlert.find({ status: 'active' })
      .populate('user', 'name phone age gender');

    const nearby = alerts.filter(a => {
      const R  = 6371;
      const dL = ((a.location.latitude - latitude) * Math.PI) / 180;
      const dN = ((a.location.longitude - longitude) * Math.PI) / 180;
      const x  = Math.sin(dL/2)**2 + Math.cos(latitude*Math.PI/180)*Math.cos(a.location.latitude*Math.PI/180)*Math.sin(dN/2)**2;
      return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x)) <= parseFloat(radius);
    });

    res.status(200).json({ success: true, count: nearby.length, data: nearby });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { triggerSOS, getMyAlerts, getAllAlerts, updateAlertStatus, getNearbyAlerts };