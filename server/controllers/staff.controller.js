const User = require('../models/User.model');
const Staff = require('../models/Staff.model');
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
      staff: { _id: staff._id, facilities: staff.facilities },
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
