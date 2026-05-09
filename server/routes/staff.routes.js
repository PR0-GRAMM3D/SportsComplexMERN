const express = require('express');
const router = express.Router();

const {
  staffLogin,
  getStaffDashboard,
  toggleAssignmentStatus,
} = require('../controllers/staff.controller');
const { protect, staffOnly } = require('../middlewares/auth.middleware');

router.post('/login', staffLogin);
router.get('/dashboard', protect, staffOnly, getStaffDashboard);
router.put('/assignments/:id/toggle', protect, staffOnly, toggleAssignmentStatus);

module.exports = router;
