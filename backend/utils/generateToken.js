const jwt = require('jsonwebtoken');

const JWT_SECRET = 'silentsos_secret_2024_harish';

// @desc    Generate JWT token with user id and role
const generateToken = (id, role) => {
  return jwt.sign(
    {
      id,
      role,
    },
    JWT_SECRET,
    {
      expiresIn: '7d', // Token valid for 7 days
    }
  );
};

// @desc    Verify JWT token
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return {
      success: true,
      data: decoded,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
    };
  }
};

// @desc    Decode token without verifying (for debugging)
const decodeToken = (token) => {
  try {
    const decoded = jwt.decode(token);
    return {
      success: true,
      data: decoded,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
    };
  }
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
};
