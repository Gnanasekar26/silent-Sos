const Contact = require('../models/Contact');

// @route   POST /api/contacts/add
const addContact = async (req, res) => {
  try {
    const { name, phone, relation, isPrimary } = req.body;

    // Check max 5 contacts
    const existingCount = await Contact.countDocuments({ user: req.user.id });
    if (existingCount >= 5) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 5 emergency contacts allowed',
      });
    }

    // Check duplicate phone
    const duplicate = await Contact.findOne({ user: req.user.id, phone });
    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: 'This phone number is already added',
      });
    }

    // If isPrimary true, unset others
    if (isPrimary) {
      await Contact.updateMany({ user: req.user.id }, { isPrimary: false });
    }

    const contact = await Contact.create({
      user: req.user.id,
      name,
      phone,
      relation,
      isPrimary: isPrimary || false,
    });

    res.status(201).json({
      success: true,
      message: 'Emergency contact added successfully',
      data: contact,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/contacts/my-contacts
const getMyContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ user: req.user.id }).sort({
      isPrimary: -1,
      createdAt: 1,
    });

    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/contacts/:id
const updateContact = async (req, res) => {
  try {
    const { name, phone, relation, isPrimary } = req.body;

    const contact = await Contact.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    // If setting as primary, unset others first
    if (isPrimary) {
      await Contact.updateMany({ user: req.user.id }, { isPrimary: false });
    }

    contact.name = name || contact.name;
    contact.phone = phone || contact.phone;
    contact.relation = relation || contact.relation;
    contact.isPrimary = isPrimary !== undefined ? isPrimary : contact.isPrimary;

    await contact.save();

    res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      data: contact,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/contacts/:id
const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    await contact.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Contact deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addContact,
  getMyContacts,
  updateContact,
  deleteContact,
};