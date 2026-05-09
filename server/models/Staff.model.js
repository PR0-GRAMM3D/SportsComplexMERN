const mongoose = require('mongoose');

// A Staff document attaches "staff role" privileges to a User. The presence of a
// Staff row for a user is what `staffOnly` middleware checks.
const staffSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    facilities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Facility' }],
    // Admin staff can access the assignment management panel.
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Staff', staffSchema);
