const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    // Memberships only make sense for swimming/gym. Validation enforced both
    // in the controller (for friendlier errors) and again here as a safety net.
    facilities: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    ],
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: { type: Date, required: [true, 'End date is required'] },
    status: {
      type: String,
      enum: ['active', 'inactive', 'terminated'],
      default: 'active',
    },
    // Snapshot of the price at the time of purchase — keeps history accurate
    // even if UserTypeRate rows change later.
    fixedAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

// Defensive validator: ensure facilities[] only contains swimming/gym at save time.
membershipSchema.pre('validate', async function (next) {
  try {
    if (!this.facilities || this.facilities.length === 0) {
      return next(new Error('At least one facility is required for a membership'));
    }
    const Facility = mongoose.model('Facility');
    const facilities = await Facility.find({ _id: { $in: this.facilities } });
    const invalid = facilities.find((f) => !['swimming', 'gym'].includes(f.name));
    if (invalid) {
      return next(new Error(`Membership not allowed for facility: ${invalid.name}`));
    }
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model('Membership', membershipSchema);
