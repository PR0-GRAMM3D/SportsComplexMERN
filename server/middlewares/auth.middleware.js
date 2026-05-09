const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const Staff = require('../models/Staff.model');

// Pull a Bearer token off the Authorization header. Returns null if missing/malformed.
const extractToken = (req) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
};

// `protect` requires a valid JWT. On success, attaches the user document
// (without the password hash, since `select: false` is set on the field) to req.user.
const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required: missing Bearer token' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      console.log(`[AUTH] token verify failed: ${err.message}`);
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    // Re-fetch the user every request so a deactivated/deleted user can't keep using a stale token
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('[AUTH] protect middleware error:', error);
    next(error);
  }
};

// `optionalAuth` tries to attach req.user but never fails the request.
// Used on endpoints like /facilities/:id/rate that return user-specific rates
// when logged in but should still work for anonymous visitors.
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user) req.user = user;
    } catch (_) {
      // Silently swallow — this auth is optional
    }
    next();
  } catch (error) {
    next(error);
  }
};

// `staffOnly` must run AFTER `protect`. Looks up the Staff record tied to req.user.
// 403 if no Staff record exists. Attaches req.staff for controllers downstream.
const staffOnly = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const staff = await Staff.findOne({ user: req.user._id }).populate('facilities');
    if (!staff) {
      return res.status(403).json({ message: 'Forbidden: staff access only' });
    }
    req.staff = staff;
    next();
  } catch (error) {
    console.error('[AUTH] staffOnly middleware error:', error);
    next(error);
  }
};

// `staffAdminOnly` must run AFTER `staffOnly`. Restricts to staff with isAdmin flag.
const staffAdminOnly = (req, res, next) => {
  if (!req.staff || !req.staff.isAdmin) {
    return res.status(403).json({ message: 'Forbidden: admin access only' });
  }
  next();
};

module.exports = { protect, optionalAuth, staffOnly, staffAdminOnly };
