const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

// Public routes
router.post('/register', registerUser);
router.post('/login',    loginUser);

// Protected routes
router.get('/me',                protect, getMe);
router.put('/update-profile',    protect, updateProfile);
router.put('/change-password',   protect, changePassword);

module.exports = router;