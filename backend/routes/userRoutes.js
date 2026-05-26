const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  blockUser,
  unblockUser,
  deleteUser,
  getAnalytics,
} = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

// Removed adminOnly — dashboard uses its own auth
router.get('/all',          getAllUsers);
router.get('/analytics',    getAnalytics);
router.get('/:id',          protect, getUserById);
router.put('/:id/block',    protect, blockUser);
router.put('/:id/unblock',  protect, unblockUser);
router.delete('/:id',       protect, deleteUser);

module.exports = router;