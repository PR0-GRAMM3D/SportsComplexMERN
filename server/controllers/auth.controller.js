const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const Staff = require('../models/Staff.model');

// Only NUST organisational email domains are accepted at registration.
const ALLOWED_DOMAINS = [
  'nust.edu.pk',
  'seecs.edu.pk',
  'sns.edu.pk',
  'scme.edu.pk',
  'nbs.edu.pk',
  's3h.edu.pk',
  'nls.edu.pk',
  'smme.edu.pk',
  'nshs.edu.pk',
  'igis.edu.pk',
];

const isNustEmail = (email) => {
  const domain = email.split('@')[1]?.toLowerCase();
  return domain && ALLOWED_DOMAINS.some((d) => domain === d || domain.endsWith('.' + d));
};

// Sign a JWT for a given user id. Centralised so we use one secret + expiry everywhere.
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Strip sensitive fields before returning the user object to the client.
const toPublicUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  phoneNumber: user.phoneNumber,
  type: user.type,
  createdAt: user.createdAt,
});

// POST /api/auth/register
// Creates a new end-user account. Staff accounts are NOT created here — they're
// provisioned separately (via seed.js or admin tooling) so we explicitly reject type === 'staff'.
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, firstName, lastName, phoneNumber, type } = req.body;

    // Surface missing-field errors with a clear `field` so the UI can highlight it.
    const missing = ['username', 'email', 'password', 'firstName', 'lastName', 'phoneNumber', 'type']
      .find((k) => !req.body[k]);
    if (missing) {
      return res.status(400).json({ message: `${missing} is required`, field: missing });
    }

    if (type === 'staff') {
      return res.status(403).json({
        message: 'Staff accounts cannot be created via public registration',
        field: 'type',
      });
    }

    if (!isNustEmail(email)) {
      return res.status(400).json({
        message: 'Only NUST organisational email addresses are accepted (e.g. yourname@nust.edu.pk)',
        field: 'email',
      });
    }

    // Pre-flight duplicate check so we return a friendly 409 instead of a Mongo E11000.
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      const field = existing.email === email ? 'email' : 'username';
      return res.status(409).json({ message: `An account with this ${field} already exists`, field });
    }

    const user = await User.create({
      username,
      email,
      password, // hashed in pre-save hook
      firstName,
      lastName,
      phoneNumber,
      type,
    });

    console.log(`[AUTH] register success: ${user.username} (${user.type})`);
    const token = generateToken(user._id);
    res.status(201).json({ token, user: toPublicUser(user) });
  } catch (error) {
    console.error('[AUTH] register error:', error.message);
    next(error);
  }
};

// POST /api/auth/login
// Username + password login (mirrors Django). Returns JWT + sanitised user.
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Need to explicitly select +password since the schema hides it by default.
    const user = await User.findOne({ username }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      // Generic message to avoid leaking which field is wrong (security best-practice).
      console.log(`[AUTH] failed login attempt for username=${username}`);
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    // Staff and admins must use the staff login portal — they cannot sign in here.
    const staffRecord = await Staff.findOne({ user: user._id });
    if (staffRecord) {
      return res.status(403).json({
        message: 'Staff accounts must sign in via the Staff Login page.',
      });
    }

    console.log(`[AUTH] login success: ${user.username}`);
    const token = generateToken(user._id);
    res.json({ token, user: toPublicUser(user) });
  } catch (error) {
    console.error('[AUTH] login error:', error.message);
    next(error);
  }
};

// GET /api/auth/me — returns the currently authenticated user's profile.
exports.getMe = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    res.json({ user: toPublicUser(req.user) });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout — server is stateless, so this is just a no-op handshake.
// The client must drop the token from its storage to "log out".
exports.logout = async (req, res, next) => {
  try {
    res.json({ message: 'Logged out. Please discard your token client-side.' });
  } catch (error) {
    next(error);
  }
};

exports.generateToken = generateToken;
exports.toPublicUser = toPublicUser;
