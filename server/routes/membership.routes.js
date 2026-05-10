const express = require('express');
const router = express.Router();

const {
  getMyMembership,
  getMyRates,
  calculateRate,
  createMembership,
  cancelMembership,
} = require('../controllers/membership.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/active', protect, getMyMembership);
router.get('/rates', protect, getMyRates);
router.get('/calculate-rate', protect, calculateRate);
router.post('/', protect, createMembership);
router.put('/:id/cancel', protect, cancelMembership);

module.exports = router;
