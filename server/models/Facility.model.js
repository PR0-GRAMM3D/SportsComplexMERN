const mongoose = require('mongoose');

const FACILITY_NAMES = ['swimming', 'gym', 'bowling', 'badminton', 'snooker', 'table tennis'];
const AVAILABILITY_TYPES = ['booking_only', 'membership_only', 'both'];

const facilitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: { values: FACILITY_NAMES, message: 'Invalid facility name: {VALUE}' },
      required: [true, 'Facility name is required'],
      unique: true,
    },
    // Mirrors Django's Facility.availability_type. Drives whether a facility can be
    // booked, joined as a membership, or both.
    availabilityType: {
      type: String,
      enum: { values: AVAILABILITY_TYPES, message: 'Invalid availability type: {VALUE}' },
      default: 'both',
    },
    // Total bookable units. Null for swimming/gym (those are membership-only).
    // Bowling=4 alleys, Pool=3 tables, Table Tennis=2 tables, Badminton=2 courts.
    capacity: { type: Number, default: null },
    // Cooldown window (minutes) used to find overlapping bookings.
    // Bowling=60, Pool=60, Table Tennis=30. Null for swimming/gym.
    cooldownMinutes: { type: Number, default: null },
  },
  { timestamps: true }
);

// Mirrors Django's is_bookable() — drives whether this facility shows up
// in booking flows.
facilitySchema.methods.isBookable = function () {
  return this.availabilityType === 'booking_only' || this.availabilityType === 'both';
};

// Mirrors Django's allows_membership().
facilitySchema.methods.allowsMembership = function () {
  return this.availabilityType === 'membership_only' || this.availabilityType === 'both';
};

// Compute available units for a facility at a given timing.
//
// Business rule (ported from Django Facility.get_available_units):
//   A booking "occupies" a unit during [timing - cooldown, timing + cooldown].
//   We sum alleysBooked for bowling (multi-unit bookings), and count rows for everything else.
//   Only confirmed/pending bookings hold a unit; cancelled/completed do not.
//
// Returns: { availableUnits, totalUnits, message }
facilitySchema.statics.getAvailableUnits = async function (facilityId, timing) {
  // Lazy require to avoid circular-import issues (Booking imports Facility).
  const Booking = mongoose.model('Booking');
  const facility = await this.findById(facilityId);
  if (!facility) {
    return { availableUnits: 0, totalUnits: 0, message: 'Facility not found' };
  }

  const totalUnits = facility.capacity;
  // Swimming/gym have no capacity — they're membership-only and don't gate on slots.
  if (totalUnits == null) {
    return {
      availableUnits: null,
      totalUnits: null,
      message: 'This facility does not use slot-based availability',
    };
  }

  const cooldown = facility.cooldownMinutes || 0;
  const t = new Date(timing);
  if (Number.isNaN(t.getTime())) {
    return { availableUnits: 0, totalUnits, message: 'Invalid timing' };
  }
  const windowStart = new Date(t.getTime() - cooldown * 60 * 1000);
  const windowEnd = new Date(t.getTime() + cooldown * 60 * 1000);

  // Pull all overlapping bookings that still occupy a unit
  const overlapping = await Booking.find({
    facility: facility._id,
    status: { $in: ['confirmed', 'pending'] },
    timing: { $gte: windowStart, $lte: windowEnd },
  });

  let bookedUnits = 0;
  if (facility.name === 'bowling') {
    // Bowling lets one booking reserve multiple alleys at once
    bookedUnits = overlapping.reduce((sum, b) => sum + (b.alleysBooked || 1), 0);
  } else {
    bookedUnits = overlapping.length;
  }

  const availableUnits = Math.max(totalUnits - bookedUnits, 0);
  return {
    availableUnits,
    totalUnits,
    message:
      availableUnits > 0
        ? `${availableUnits} of ${totalUnits} unit(s) available`
        : 'No units available in this time window',
  };
};

facilitySchema.statics.FACILITY_NAMES = FACILITY_NAMES;
facilitySchema.statics.AVAILABILITY_TYPES = AVAILABILITY_TYPES;

module.exports = mongoose.model('Facility', facilitySchema);
