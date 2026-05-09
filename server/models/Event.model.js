const mongoose = require('mongoose');

/**
 * Event model: announcements, tournaments, classes posted by staff for the
 * NUST community. Public-readable; only staff can create/update/delete.
 */
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    venue: { type: String, default: 'NUST Sports Complex' },
    category: {
      type: String,
      enum: ['tournament', 'class', 'announcement', 'maintenance'],
      default: 'announcement',
    },
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
