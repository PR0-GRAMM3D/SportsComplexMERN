const express = require('express');
const router = express.Router();
const { protect, staffOnly } = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/event.controller');

// Public reads
router.get('/', ctrl.getAllEvents);
router.get('/:id', ctrl.getEventById);

// Staff-only mutations
router.post('/', protect, staffOnly, ctrl.createEvent);
router.put('/:id', protect, staffOnly, ctrl.updateEvent);
router.delete('/:id', protect, staffOnly, ctrl.deleteEvent);

module.exports = router;
