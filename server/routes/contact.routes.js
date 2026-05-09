const express = require('express');
const router = express.Router();
const { protect, staffOnly } = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/contact.controller');

// Public — anyone can send a contact message
router.post('/', ctrl.submitMessage);

// Staff-only — list and manage messages
router.get('/', protect, staffOnly, ctrl.getAllMessages);
router.put('/:id/status', protect, staffOnly, ctrl.updateMessageStatus);

module.exports = router;
