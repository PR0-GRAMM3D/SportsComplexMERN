const mongoose = require('mongoose');

// Per-user-type pricing for memberships. Numbers come straight from
// Django's populate_rates.py to keep parity:
//   student:                   1000 / 1000 / 1500 / 2000
//   faculty:                   2000 / 2000 / 2500 / 3000
//   alumni:                    3000 / 3000 / 4000 / 5000
//   nstp resident pakistani:   5000 / 5000 / 8000 / 10000
//   nstp resident foreign:    10000 / 10000/15000 / 20000
const userTypeRateSchema = new mongoose.Schema(
  {
    userType: {
      type: String,
      required: [true, 'User type is required'],
      unique: true,
    },
    swimmingRate: { type: Number, default: 0 },
    gymRate: { type: Number, default: 0 },
    // "Master Card" = combined swimming+gym membership; usually cheaper than the sum.
    masterCardRate: { type: Number, default: 0 },
    // One-time fee added to every new membership.
    registrationFee: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserTypeRate', userTypeRateSchema);
