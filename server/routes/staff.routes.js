const express = require('express');
const router = express.Router();

const {
  staffLogin,
  getStaffDashboard,
  toggleAssignmentStatus,
  adminListStaff,
  adminListAssignments,
  adminCreateAssignment,
  adminDeleteAssignment,
  adminListFacilities,
} = require('../controllers/staff.controller');
const { protect, staffOnly, staffAdminOnly } = require('../middlewares/auth.middleware');

router.post('/login', staffLogin);
router.get('/dashboard', protect, staffOnly, getStaffDashboard);
router.put('/assignments/:id/toggle', protect, staffOnly, toggleAssignmentStatus);

// Admin-only: manage staff assignments
const adminGuard = [protect, staffOnly, staffAdminOnly];
router.get('/admin/staff', adminGuard, adminListStaff);
router.get('/admin/assignments', adminGuard, adminListAssignments);
router.post('/admin/assignments', adminGuard, adminCreateAssignment);
router.delete('/admin/assignments/:id', adminGuard, adminDeleteAssignment);
router.get('/admin/facilities', adminGuard, adminListFacilities);

module.exports = router;
