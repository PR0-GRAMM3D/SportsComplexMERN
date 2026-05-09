const express = require('express');
const router = express.Router();

const {
  getAllFacilities,
  getFacilityById,
  getFacilityRate,
  checkAvailability,
} = require('../controllers/facility.controller');
const { protect, optionalAuth } = require('../middlewares/auth.middleware');

router.get('/', getAllFacilities);
router.get('/:id', getFacilityById);
// optionalAuth: anonymous callers get base rates; logged-in users get their type-specific rate.
router.get('/:id/rate', optionalAuth, getFacilityRate);
router.get('/:id/availability', protect, checkAvailability);

module.exports = router;
