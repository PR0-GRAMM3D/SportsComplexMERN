const Facility = require('../models/Facility.model');
const PaymentRate = require('../models/PaymentRate.model');
const Booking = require('../models/Booking.model');
const Payment = require('../models/Payment.model');

// Bowling business hours, indexed by JS Date.getDay() (0=Sunday ... 6=Saturday).
// Mirrors Django's hard-coded schedule. Sunday is closed.
const BOWLING_HOURS = {
  0: null,
  1: { open: '13:00', close: '21:00' },
  2: { open: '13:00', close: '21:00' },
  3: { open: '13:00', close: '21:00' },
  4: { open: '13:00', close: '21:00' },
  5: { open: '14:30', close: '21:00' }, // Friday: late open for prayer
  6: { open: '13:00', close: '21:00' },
};

// "HH:MM" -> minutes since midnight, for cheap window comparisons.
const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// Check whether `timing` falls inside bowling business hours.
// Returns { ok: bool, message }.
const validateBowlingHours = (timing) => {
  const day = timing.getDay();
  const window = BOWLING_HOURS[day];
  if (!window) {
    return { ok: false, message: 'Bowling is closed on Sundays' };
  }
  const minutes = timing.getHours() * 60 + timing.getMinutes();
  if (minutes < toMinutes(window.open) || minutes > toMinutes(window.close)) {
    return {
      ok: false,
      message: `Bowling is open ${window.open}-${window.close} on this day`,
    };
  }
  return { ok: true };
};

// POST /api/bookings
// Body: { facilityId, timing (ISO), paymentMethod ('online'|'cash'), numberOfPlayers?, isMixedGender? }
exports.createBooking = async (req, res, next) => {
  try {
    const { facilityId, timing, paymentMethod, numberOfPlayers, isMixedGender } = req.body;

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
      // Validate the schedule before doing any pricing math.
      const hoursCheck = validateBowlingHours(parsedTiming);
      if (!hoursCheck.ok) {
        return res.status(400).json({ message: hoursCheck.message, field: 'timing' });
      }

      // Alley allocation rule:
      //   - Mixed-gender groups always get 2 alleys (one per gender, per facility policy).
      //   - >4 players also need 2 alleys (one alley fits up to 4 players).
      //   - Otherwise a single alley is enough.
      if (mixed) {
        alleysBooked = 2;
      } else if (players && players > 4) {
        alleysBooked = 2;
      } else {
        alleysBooked = 1;
      }

      // Bowling: hard-coded 800/alley. This intentionally overrides any PaymentRate row.
      totalAmount = 800 * alleysBooked;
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
        return res.status(400).json({
          message: `Not enough units available at this time. Need ${alleysBooked}, have ${avail.availableUnits ?? 0}.`,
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
exports.getMyBookings = async (req, res, next) => {
  try {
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

exports.BOWLING_HOURS = BOWLING_HOURS;
exports.validateBowlingHours = validateBowlingHours;
