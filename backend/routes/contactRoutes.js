const express = require('express');
const router = express.Router();
const {
  addContact,
  getMyContacts,
  updateContact,
  deleteContact,
} = require('../controllers/contactController');
const { protect } = require('../middlewares/authMiddleware');

// All routes are protected (logged in users only)
router.post('/add',          protect, addContact);
router.get('/my-contacts',   protect, getMyContacts);
router.put('/:id',           protect, updateContact);
router.delete('/:id',        protect, deleteContact);

module.exports = router;