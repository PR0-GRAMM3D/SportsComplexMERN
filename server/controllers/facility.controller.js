const Facility = require('../models/Facility.model');
const PaymentRate = require('../models/PaymentRate.model');
const UserTypeRate = require('../models/UserTypeRate.model');

// GET /api/facilities — supports ?availabilityType=booking_only|membership_only|both
exports.getAllFacilities = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.availabilityType) {
      filter.availabilityType = req.query.availabilityType;
    }
    const facilities = await Facility.find(filter).sort({ name: 1 });
    res.json({ facilities });
  } catch (error) {
    console.error('[FACILITY] getAllFacilities error:', error.message);
    next(error);
  }
};

// GET /api/facilities/:id
exports.getFacilityById = async (req, res, next) => {
  try {
    const facility = await Facility.findById(req.params.id);
    if (!facility) {
      return res.status(404).json({ message: 'Facility not found' });
    }
    res.json({ facility });
  } catch (error) {
    console.error('[FACILITY] getFacilityById error:', error.message);
    next(error);
  }
};

// GET /api/facilities/:id/rate
// Returns booking + membership rates for a facility.
// If a logged-in user is present, the membership rate is calculated from
// their UserTypeRate (e.g. swimming_rate for 'student'), matching Django's get_facility_rate.
exports.getFacilityRate = async (req, res, next) => {
  try {
    const facility = await Facility.findById(req.params.id);
    if (!facility) {
      return res.status(404).json({ message: 'Facility not found' });
    }

    const paymentRate = await PaymentRate.findOne({ facility: facility._id });
    let bookingRate = paymentRate?.perBookingRate ?? 0;
    let membershipRate = paymentRate?.membershipRate ?? 0;

    // Bowling has a fixed 800/alley rate enforced in Django views (overrides PaymentRate).
    // Documenting here: actual bowling cost is computed in createBooking with alley logic.
    console.log(`[FACILITY] rate lookup for ${facility.name}, user=${req.user?.username || 'anon'}`);

    // User-specific membership rate for swimming/gym
    if (req.user && (facility.name === 'swimming' || facility.name === 'gym')) {
      const userRate = await UserTypeRate.findOne({ userType: req.user.type });
      if (userRate) {
        membershipRate = facility.name === 'swimming' ? userRate.swimmingRate : userRate.gymRate;
      }
    }

    res.json({
      facilityId: facility._id,
      facilityName: facility.name,
      bookingRate,
      membershipRate,
      isBookable: facility.isBookable(),
      allowsMembership: facility.allowsMembership(),
    });
  } catch (error) {
    console.error('[FACILITY] getFacilityRate error:', error.message);
    next(error);
  }
};

// GET /api/facilities/:id/availability?timing=ISO
exports.checkAvailability = async (req, res, next) => {
  try {
    const { timing } = req.query;
    if (!timing) {
      return res.status(400).json({ message: 'timing query parameter is required', field: 'timing' });
    }
    const parsed = new Date(timing);
    if (Number.isNaN(parsed.getTime())) {
      return res.status(400).json({ message: 'Invalid timing format. Use ISO 8601.', field: 'timing' });
    }

    const facility = await Facility.findById(req.params.id);
    if (!facility) return res.status(404).json({ message: 'Facility not found' });

    const result = await Facility.getAvailableUnits(facility._id, parsed);
    res.json({
      facilityId: facility._id,
      facilityName: facility.name,
      timing: parsed,
      available: (result.availableUnits || 0) > 0,
      availableUnits: result.availableUnits,
      totalUnits: result.totalUnits,
      message: result.message,
    });
  } catch (error) {
    console.error('[FACILITY] checkAvailability error:', error.message);
    next(error);
  }
};
