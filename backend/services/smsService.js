const axios = require('axios');

// Fast2SMS API Key - Get from fast2sms.com (Free)
const FAST2SMS_API_KEY = 'your_fast2sms_api_key_here';

// @desc    Send SMS using Fast2SMS (India)
const sendSMS = async (phone, message) => {
  try {
    // Remove +91 or 91 prefix if present - Fast2SMS needs 10 digit number
    let cleanPhone = phone.toString().replace(/^\+91|^91/, '').trim();

    const response = await axios.post(
      'https://www.fast2sms.com/dev/bulkV2',
      {
        route: 'q',          // Transactional route
        message: message,
        language: 'english',
        flash: 0,
        numbers: cleanPhone,
      },
      {
        headers: {
          authorization: FAST2SMS_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.return === true) {
      console.log(`✅ SMS sent successfully to ${cleanPhone}`);
      return {
        success: true,
        messageId: response.data.request_id,
        phone: cleanPhone,
      };
    } else {
      throw new Error(response.data.message || 'SMS sending failed');
    }
  } catch (error) {
    console.error(`❌ SMS Error to ${phone}: ${error.message}`);
    throw new Error(`SMS failed: ${error.message}`);
  }
};

// @desc    Send SOS alert SMS to multiple contacts
const sendSOSToContacts = async (contacts, userName, latitude, longitude) => {
  const message = `🚨 EMERGENCY ALERT! ${userName} needs immediate help! Location: https://maps.google.com/?q=${latitude},${longitude} - Sent via SilentSOS App`;

  const results = [];

  for (const contact of contacts) {
    try {
      const result = await sendSMS(contact.phone, message);
      results.push({
        phone: contact.phone,
        name: contact.name,
        status: 'sent',
        messageId: result.messageId,
      });
    } catch (error) {
      results.push({
        phone: contact.phone,
        name: contact.name,
        status: 'failed',
        error: error.message,
      });
    }
  }

  return results;
};

// @desc    Send safe status SMS when alert resolved
const sendSafeStatusSMS = async (contacts, userName) => {
  const message = `✅ SAFE ALERT: ${userName} is now safe. Emergency has been resolved. - SilentSOS App`;

  for (const contact of contacts) {
    try {
      await sendSMS(contact.phone, message);
      console.log(`✅ Safe status SMS sent to ${contact.phone}`);
    } catch (error) {
      console.error(`❌ Failed to send safe SMS to ${contact.phone}: ${error.message}`);
    }
  }
};

module.exports = {
  sendSMS,
  sendSOSToContacts,
  sendSafeStatusSMS,
};