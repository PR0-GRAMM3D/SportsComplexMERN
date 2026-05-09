const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    totalAmount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [0, 'Payment amount cannot be negative'],
    },
    method: {
      type: String,
      enum: { values: ['online', 'cash'], message: 'Payment method must be online or cash' },
      required: [true, 'Payment method is required'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
