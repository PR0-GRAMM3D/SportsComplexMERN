const Facility = require('../models/Facility.model');
const PaymentRate = require('../models/PaymentRate.model');
const Booking = require('../models/Booking.model');
const Payment = require('../models/Payment.model');
const Staff = require('../models/Staff.model');

// Sports Complex operating hours apply to every facility: 09:00 – 23:00 daily.
const COMPLEX_OPEN_HOUR = 9;
const COMPLEX_CLOSE_HOUR = 23;

// A booking starts at `timing` and runs for one hour. The booking's
// finish time (timing + 60 min) must not exceed the closing hour.
const validateComplexHours = (timing) => {
  const startMinutes = timing.getHours() * 60 + timing.getMinutes();
  const openMinutes = COMPLEX_OPEN_HOUR * 60;
  const closeMinutes = COMPLEX_CLOSE_HOUR * 60;
  if (startMinutes < openMinutes || startMinutes + 60 > closeMinutes) {
    return {
      ok: false,
      message: `Bookings must start between ${COMPLEX_OPEN_HOUR}:00 and ${COMPLEX_CLOSE_HOUR - 1}:00. The complex closes at ${COMPLEX_CLOSE_HOUR}:00.`,
    };
  }
  return { ok: true };
};

// POST /api/bookings
// Body: { facilityId, timing (ISO), paymentMethod ('online'|'cash'), numberOfPlayers?, isMixedGender? }
exports.createBooking = async (req, res, next) => {
  try {
    const { facilityId, timing, paymentMethod, numberOfPlayers, isMixedGender } = req.body;

    // Staff cannot book facilities — those are for members/students only.
    const staffRecord = await Staff.findOne({ user: req.user._id });
    if (staffRecord) {
      return res.status(403).json({
        message: 'Staff accounts cannot create bookings. Bookings are for members only.',
      });
    }

    // --- Basic validation ---
    if (!facilityId) return res.status(400).json({ message: 'facilityId is required', field: 'facilityId' });
    if (!timing) return res.status(400).json({ message: 'timing is required', field: 'timing' });
    if (!paymentMethod || !['online', 'cash'].includes(paymentMethod)) {
      return res.status(400).json({ message: "paymentMethod must be 'online' or 'cash'", field: 'paymentMethod' });
    }

    const parsedTiming = new Date(timing);
    if (Number.isNaN(parsedTiming.getTime())) {
      return res.status(400).json({ message: 'Invalid timing format. Use ISO 8601.', field: 'timing' });
    }

    // Reject past bookings.
    if (parsedTiming.getTime() < Date.now()) {
      return res.status(400).json({
        message: 'Booking time cannot be in the past.',
        field: 'timing',
      });
    }

    // Enforce complex hours (09:00 – 23:00) for every facility.
    const hoursCheck = validateComplexHours(parsedTiming);
    if (!hoursCheck.ok) {
      return res.status(400).json({ message: hoursCheck.message, field: 'timing' });
    }

    const facility = await Facility.findById(facilityId);
    if (!facility) return res.status(404).json({ message: 'Facility not found' });

    if (!facility.isBookable()) {
      return res.status(400).json({
        message: `${facility.name} cannot be booked individually. Membership only.`,
        field: 'facilityId',
      });
    }

    // --- Bowling-specific business rules ---
    let alleysBooked = 1;
    let totalAmount = 0;
    let mixed = !!isMixedGender;
    let players = numberOfPlayers ?? null;

    if (facility.name === 'bowling') {
      if (!players || players < 1) {
        return res.status(400).json({
          message: 'numberOfPlayers is required for bowling',
          field: 'numberOfPlayers',
        });
      }

      // Alley allocation:
      //   - Mixed-gender: 2 alleys (one per gender, per facility policy).
      //   - >4 players: 2 alleys (one alley fits up to 4).
      //   - Otherwise: 1 alley.
      if (mixed) {
        alleysBooked = 2;
      } else if (players > 4) {
        alleysBooked = 2;
      } else {
        alleysBooked = 1;
      }

      // Pricing is per person, regardless of mixed/alley count.
      totalAmount = 200 * players;
      console.log(
        `[BOOKING] bowling: players=${players}, mixed=${mixed}, alleys=${alleysBooked}, total=${totalAmount}`
      );
    } else {
      // Other booking-only facilities (pool, table tennis, badminton): pull rate from PaymentRate.
      const paymentRate = await PaymentRate.findOne({ facility: facility._id });
      totalAmount = paymentRate?.perBookingRate ?? 0;
      console.log(`[BOOKING] ${facility.name}: total=${totalAmount}`);
    }

    // --- Availability check ---
    // Skip for facilities without slot capacity (e.g. swimming/gym), though those
    // shouldn't reach here since they're not bookable.
    if (facility.capacity != null) {
      const avail = await Facility.getAvailableUnits(facility._id, parsedTiming);
      if (avail.availableUnits == null || avail.availableUnits < alleysBooked) {
        const noun = facility.name === 'bowling' ? 'alley' : 'unit';
        const message = avail.availableUnits === 0
          ? `All ${noun}s are booked at this time. Please choose a different time.`
          : `Only ${avail.availableUnits} ${noun}(s) free at this time but ${alleysBooked} needed. Please choose a different time.`;
        return res.status(400).json({
          message,
          field: 'timing',
          details: avail,
        });
      }
    }

    // --- Persist payment, then booking ---
    const payment = await Payment.create({
      totalAmount,
      method: paymentMethod,
      user: req.user._id,
    });

    const booking = await Booking.create({
      user: req.user._id,
      facility: facility._id,
      payment: payment._id,
      timing: parsedTiming,
      // Django sets confirmed for both online and cash for now — we mirror that.
      status: 'confirmed',
      isWalkIn: paymentMethod === 'cash',
      numberOfPlayers: facility.name === 'bowling' ? players : null,
      isMixedGender: facility.name === 'bowling' ? mixed : false,
      alleysBooked,
    });

    const populated = await Booking.findById(booking._id)
      .populate('facility')
      .populate('payment')
      .populate('user', '-password');

    console.log(`[BOOKING] created id=${booking._id} for user=${req.user.username}`);
    res.status(201).json({ booking: populated });
  } catch (error) {
    console.error('[BOOKING] createBooking error:', error.message);
    next(error);
  }
};

// GET /api/bookings/my — current user's bookings, newest first.
// Before returning, sweeps any 'confirmed' bookings whose 1-hour slot has fully
// elapsed and marks them 'completed' so the dashboard's "upcoming" view stays accurate.
exports.getMyBookings = async (req, res, next) => {
  try {
    const cutoff = new Date(Date.now() - 60 * 60 * 1000); // 1 hour ago — slot has ended
    await Booking.updateMany(
      { user: req.user._id, status: { $in: ['pending', 'confirmed'] }, timing: { $lt: cutoff } },
      { $set: { status: 'completed' } }
    );

    const bookings = await Booking.find({ user: req.user._id })
      .sort({ timing: -1 })
      .populate('facility')
      .populate('payment');
    res.json({ bookings });
  } catch (error) {
    console.error('[BOOKING] getMyBookings error:', error.message);
    next(error);
  }
};

// PUT /api/bookings/:id/cancel — only the owner can cancel.
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only cancel your own bookings' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }
    if (booking.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel a completed booking' });
    }
    booking.status = 'cancelled';
    await booking.save();
    console.log(`[BOOKING] cancelled id=${booking._id} by user=${req.user.username}`);
    res.json({ booking });
  } catch (error) {
    console.error('[BOOKING] cancelBooking error:', error.message);
    next(error);
  }
};

exports.COMPLEX_OPEN_HOUR = COMPLEX_OPEN_HOUR;
exports.COMPLEX_CLOSE_HOUR = COMPLEX_CLOSE_HOUR;
exports.validateComplexHours = validateComplexHours;
