const mongoose = require('mongoose');

// One row per facility. Stores the per-booking rate (e.g. bowling 800/alley) and
// the membership rate baseline. Either may be null if the facility doesn't support
// that mode (e.g. gym has no per-booking rate).
const paymentRateSchema = new mongoose.Schema(
  {
    facility: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Facility',
      required: [true, 'Facility is required'],
      unique: true,
    },
    perBookingRate: { type: Number, default: null },
    membershipRate: { type: Number, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PaymentRate', paymentRateSchema);
