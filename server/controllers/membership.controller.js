const Facility = require('../models/Facility.model');
const Membership = require('../models/Membership.model');
const Payment = require('../models/Payment.model');
const UserTypeRate = require('../models/UserTypeRate.model');
const Staff = require('../models/Staff.model');

// Helper: compute the membership cost for a given user + selected facilities.
// Mirrors Django's combined-membership-rate logic exactly:
//   - Only swimming / gym are valid membership facilities.
//   - If BOTH selected: charge masterCardRate (cheaper combined plan).
//   - Else: sum individual rates (swimmingRate / gymRate).
//   - Always add registrationFee for new memberships.
const computeMembershipRate = async (user, facilities, includeRegistration = true) => {
  const rate = await UserTypeRate.findOne({ userType: user.type });
  // If we have no rate row for this user type, default to zero so the call never crashes —
  // the caller can decide whether that's acceptable.
  const swim = rate?.swimmingRate ?? 0;
  const gym = rate?.gymRate ?? 0;
  const master = rate?.masterCardRate ?? 0;
  const reg = rate?.registrationFee ?? 0;

  const names = facilities.map((f) => f.name);
  const hasSwim = names.includes('swimming');
  const hasGym = names.includes('gym');

  let baseRate = 0;
  let breakdown = {};

  if (hasSwim && hasGym) {
    baseRate = master;
    breakdown.masterCard = master;
  } else {
    if (hasSwim) {
      baseRate += swim;
      breakdown.swimming = swim;
    }
    if (hasGym) {
      baseRate += gym;
      breakdown.gym = gym;
    }
  }

  let total = baseRate;
  if (includeRegistration) {
    total += reg;
    breakdown.registrationFee = reg;
  }

  return { rate: total, baseRate, breakdown, userType: user.type };
};

// GET /api/memberships/active — return the user's active membership (if any).
exports.getMyMembership = async (req, res, next) => {
  try {
    const membership = await Membership.findOne({
      user: req.user._id,
      status: 'active',
    })
      .populate('facilities')
      .populate('payment');

    if (!membership) {
      return res.status(404).json({ message: 'No active membership found' });
    }
    res.json({ membership });
  } catch (error) {
    console.error('[MEMBERSHIP] getMyMembership error:', error.message);
    next(error);
  }
};

// GET /api/memberships/rates — current user's UserTypeRate row.
// Falls back to a zeroed object if no row exists, so the UI can still render.
exports.getMyRates = async (req, res, next) => {
  try {
    const rate = await UserTypeRate.findOne({ userType: req.user.type });
    if (!rate) {
      return res.json({
        userType: req.user.type,
        swimmingRate: 0,
        gymRate: 0,
        masterCardRate: 0,
        registrationFee: 0,
        message: 'No rate configured for this user type — using defaults',
      });
    }
    res.json({
      userType: rate.userType,
      swimmingRate: rate.swimmingRate,
      gymRate: rate.gymRate,
      masterCardRate: rate.masterCardRate,
      registrationFee: rate.registrationFee,
    });
  } catch (error) {
    console.error('[MEMBERSHIP] getMyRates error:', error.message);
    next(error);
  }
};

// GET /api/memberships/calculate-rate?facilityIds=id1,id2
exports.calculateRate = async (req, res, next) => {
  try {
    const { facilityIds } = req.query;
    if (!facilityIds) {
      return res.status(400).json({ message: 'facilityIds query is required', field: 'facilityIds' });
    }
    const ids = facilityIds.split(',').map((s) => s.trim()).filter(Boolean);
    const facilities = await Facility.find({ _id: { $in: ids } });
    // Drop anything that isn't swimming/gym — memberships only cover those.
    const valid = facilities.filter((f) => ['swimming', 'gym'].includes(f.name));
    if (valid.length === 0) {
      return res.status(400).json({
        message: 'Memberships only cover swimming and gym facilities',
        field: 'facilityIds',
      });
    }
    const result = await computeMembershipRate(req.user, valid, true);
    console.log(
      `[MEMBERSHIP] rate calc for ${req.user.username}: ${valid.map((f) => f.name).join('+')} = ${result.rate}`
    );
    res.json({
      ...result,
      facilities: valid.map((f) => ({ _id: f._id, name: f.name })),
    });
  } catch (error) {
    console.error('[MEMBERSHIP] calculateRate error:', error.message);
    next(error);
  }
};

// POST /api/memberships
// Body: { startDate, facilityIds: [..], paymentMethod }
exports.createMembership = async (req, res, next) => {
  try {
    const { startDate, facilityIds, paymentMethod } = req.body;

    // Staff cannot purchase memberships — they're for members only.
    const staffRecord = await Staff.findOne({ user: req.user._id });
    if (staffRecord) {
      return res.status(403).json({
        message: 'Staff accounts cannot purchase memberships.',
      });
    }

    // --- Validation ---
    if (!startDate) return res.status(400).json({ message: 'startDate is required', field: 'startDate' });
    if (!Array.isArray(facilityIds) || facilityIds.length === 0) {
      return res.status(400).json({ message: 'facilityIds must be a non-empty array', field: 'facilityIds' });
    }
    if (!paymentMethod || !['online', 'cash'].includes(paymentMethod)) {
      return res.status(400).json({ message: "paymentMethod must be 'online' or 'cash'", field: 'paymentMethod' });
    }

    const parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      return res.status(400).json({ message: 'Invalid startDate', field: 'startDate' });
    }

    // Don't allow stacking memberships — Django returns the existing one.
    const existing = await Membership.findOne({ user: req.user._id, status: 'active' });
    if (existing) {
      return res.status(400).json({
        message: 'You already have an active membership',
        field: 'user',
        details: { existingMembershipId: existing._id },
      });
    }

    const facilities = await Facility.find({ _id: { $in: facilityIds } });
    const invalid = facilities.find((f) => !['swimming', 'gym'].includes(f.name));
    if (invalid) {
      return res.status(400).json({
        message: `Memberships only cover swimming and gym (got ${invalid.name})`,
        field: 'facilityIds',
      });
    }
    if (facilities.length === 0) {
      return res.status(400).json({ message: 'No valid facilities found', field: 'facilityIds' });
    }

    const { rate } = await computeMembershipRate(req.user, facilities, true);
    console.log(`[MEMBERSHIP] creating for user=${req.user.username} amount=${rate}`);

    const payment = await Payment.create({
      totalAmount: rate,
      method: paymentMethod,
      user: req.user._id,
    });

    // Memberships last 30 days from startDate (Django convention).
    const endDate = new Date(parsedStart);
    endDate.setDate(endDate.getDate() + 30);

    const membership = await Membership.create({
      user: req.user._id,
      payment: payment._id,
      facilities: facilities.map((f) => f._id),
      startDate: parsedStart,
      endDate,
      status: 'active',
      fixedAmount: rate,
    });

    const populated = await Membership.findById(membership._id)
      .populate('facilities')
      .populate('payment');
    res.status(201).json({ membership: populated });
  } catch (error) {
    console.error('[MEMBERSHIP] createMembership error:', error.message);
    next(error);
  }
};

// PUT /api/memberships/:id/cancel — only the owner can cancel their own membership.
exports.cancelMembership = async (req, res, next) => {
  try {
    const membership = await Membership.findById(req.params.id);
    if (!membership) return res.status(404).json({ message: 'Membership not found' });
    if (membership.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only cancel your own membership' });
    }
    if (membership.status !== 'active') {
      return res.status(400).json({ message: `Membership is already ${membership.status}` });
    }
    membership.status = 'terminated';
    await membership.save();
    console.log(`[MEMBERSHIP] cancelled id=${membership._id} by user=${req.user.username}`);
    res.json({ membership });
  } catch (error) {
    console.error('[MEMBERSHIP] cancelMembership error:', error.message);
    next(error);
  }
};

exports.computeMembershipRate = computeMembershipRate;
