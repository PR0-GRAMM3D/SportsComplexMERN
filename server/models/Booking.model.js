const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    timing: { type: Date, required: [true, 'Booking timing is required'] },
    status: {
      type: String,
      // 'cancelled' added beyond the Django enum so users can cancel client-side.
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    // Walk-ins = customer paid cash at the counter; everything else is online checkout.
    isWalkIn: { type: Boolean, default: false },
    // Bowling-specific fields. numberOfPlayers drives alleysBooked (see booking controller).
    numberOfPlayers: { type: Number, default: null },
    isMixedGender: { type: Boolean, default: false },
    alleysBooked: { type: Number, default: 1 },
  },
  { timestamps: true }
);

// Quick lookup index: finding overlapping bookings during availability checks
// is the hot path of the booking flow.
bookingSchema.index({ facility: 1, timing: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
