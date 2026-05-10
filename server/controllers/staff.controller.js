const User = require('../models/User.model');
const Staff = require('../models/Staff.model');
const Facility = require('../models/Facility.model');
const StaffAssignment = require('../models/StaffAssignment.model');
const { generateToken, toPublicUser } = require('./auth.controller');

// POST /api/staff/login
// Same shape as user login but additionally requires a Staff record for the user.
exports.staffLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    const user = await User.findOne({ username }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      console.log(`[STAFF] failed staff login for username=${username}`);
      return res.status(401).json({ message: 'Invalid username or password' });
    }
    const staff = await Staff.findOne({ user: user._id }).populate('facilities');
    if (!staff) {
      return res.status(403).json({ message: 'This account is not registered as staff' });
    }
    console.log(`[STAFF] login success: ${user.username}`);
    res.json({
      token: generateToken(user._id),
      user: toPublicUser(user),
      staff: { _id: staff._id, facilities: staff.facilities, isAdmin: staff.isAdmin },
    });
  } catch (error) {
    console.error('[STAFF] staffLogin error:', error.message);
    next(error);
  }
};

// GET /api/staff/dashboard — requires protect + staffOnly.
// Returns the staff profile, today's date, and their upcoming assignments.
exports.getStaffDashboard = async (req, res, next) => {
  try {
    // Use a date floored to midnight so "today" assignments still show up.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = await StaffAssignment.find({
      staff: req.staff._id,
      assignmentDate: { $gte: today },
    })
      .sort({ assignmentDate: 1 })
      .populate('facility');

    res.json({
      staff: {
        _id: req.staff._id,
        user: toPublicUser(req.user),
        facilities: req.staff.facilities,
      },
      upcomingAssignments: upcoming,
      today,
    });
  } catch (error) {
    console.error('[STAFF] getStaffDashboard error:', error.message);
    next(error);
  }
};

// ── ADMIN-ONLY ENDPOINTS ─────────────────────────────────────────────────────
// All require protect + staffOnly + staffAdminOnly.

// GET /api/staff/admin/staff — list every staff member with their user info.
exports.adminListStaff = async (req, res, next) => {
  try {
    const allStaff = await Staff.find({}).populate('user facilities');
    res.json({ staff: allStaff });
  } catch (error) {
    console.error('[STAFF ADMIN] adminListStaff error:', error.message);
    next(error);
  }
};

// GET /api/staff/admin/assignments — all assignments, newest first.
exports.adminListAssignments = async (req, res, next) => {
  try {
    const assignments = await StaffAssignment.find({})
      .sort({ assignmentDate: -1 })
      .populate({ path: 'staff', populate: { path: 'user', select: 'firstName lastName username' } })
      .populate('facility', 'name');
    res.json({ assignments });
  } catch (error) {
    console.error('[STAFF ADMIN] adminListAssignments error:', error.message);
    next(error);
  }
};

// POST /api/staff/admin/assignments — create a new assignment for any staff member.
exports.adminCreateAssignment = async (req, res, next) => {
  try {
    const { staffId, facilityId, assignmentDate, shift } = req.body;
    if (!staffId || !facilityId || !assignmentDate || !shift) {
      return res.status(400).json({ message: 'staffId, facilityId, assignmentDate, and shift are all required' });
    }
    const [staffDoc, facilityDoc] = await Promise.all([
      Staff.findById(staffId),
      Facility.findById(facilityId),
    ]);
    if (!staffDoc) return res.status(404).json({ message: 'Staff member not found' });
    if (!facilityDoc) return res.status(404).json({ message: 'Facility not found' });

    const assignment = await StaffAssignment.create({ staff: staffId, facility: facilityId, assignmentDate, shift });
    await assignment.populate([
      { path: 'staff', populate: { path: 'user', select: 'firstName lastName username' } },
      { path: 'facility', select: 'name' },
    ]);
    console.log(`[STAFF ADMIN] assignment created by ${req.user.username}: staff=${staffId} facility=${facilityId}`);
    res.status(201).json({ assignment });
  } catch (error) {
    console.error('[STAFF ADMIN] adminCreateAssignment error:', error.message);
    next(error);
  }
};

// DELETE /api/staff/admin/assignments/:id — remove an assignment.
exports.adminDeleteAssignment = async (req, res, next) => {
  try {
    const assignment = await StaffAssignment.findByIdAndDelete(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    console.log(`[STAFF ADMIN] assignment ${req.params.id} deleted by ${req.user.username}`);
    res.json({ message: 'Assignment deleted' });
  } catch (error) {
    console.error('[STAFF ADMIN] adminDeleteAssignment error:', error.message);
    next(error);
  }
};

// POST /api/staff/admin/staff — admin creates a new staff account.
// Body: { username, email, password, firstName, lastName, phoneNumber, facilityIds[] }
// Always creates a non-admin staff (only one admin in the system, seeded).
exports.adminCreateStaff = async (req, res, next) => {
  try {
    const { username, email, password, firstName, lastName, phoneNumber, facilityIds } = req.body;

    const missing = ['username', 'email', 'password', 'firstName', 'lastName', 'phoneNumber']
      .find((k) => !req.body[k]);
    if (missing) {
      return res.status(400).json({ message: `${missing} is required`, field: missing });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      const field = existing.email === email ? 'email' : 'username';
      return res.status(409).json({ message: `An account with this ${field} already exists`, field });
    }

    const user = await User.create({
      username,
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      type: 'staff',
    });

    const facilities = Array.isArray(facilityIds) ? facilityIds : [];
    const staff = await Staff.create({
      user: user._id,
      facilities,
      isAdmin: false,
    });

    await staff.populate('user facilities');
    console.log(`[STAFF ADMIN] new staff created by ${req.user.username}: ${user.username}`);
    res.status(201).json({ staff });
  } catch (error) {
    console.error('[STAFF ADMIN] adminCreateStaff error:', error.message);
    next(error);
  }
};

// GET /api/staff/admin/facilities — list facilities for the assignment form.
exports.adminListFacilities = async (req, res, next) => {
  try {
    const facilities = await Facility.find({}, 'name');
    res.json({ facilities });
  } catch (error) {
    next(error);
  }
};

// PUT /api/staff/assignments/:id/toggle
// Only the staff member who owns the assignment can flip its completed flag.
exports.toggleAssignmentStatus = async (req, res, next) => {
  try {
    const assignment = await StaffAssignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (assignment.staff.toString() !== req.staff._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own assignments' });
    }
    assignment.isCompleted = !assignment.isCompleted;
    await assignment.save();
    console.log(
      `[STAFF] assignment ${assignment._id} toggled to isCompleted=${assignment.isCompleted}`
    );
    res.json({ assignment });
  } catch (error) {
    console.error('[STAFF] toggleAssignmentStatus error:', error.message);
    next(error);
  }
};
