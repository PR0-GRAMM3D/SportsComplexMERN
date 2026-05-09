const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// User types mirror Django's UserType choices EXACTLY (lowercase strings, including spaces).
// Keeping the value identical to Django avoids subtle bugs when matching against UserTypeRate rows.
const USER_TYPES = [
  'staff',
  'faculty',
  'student',
  'alumni',
  'resident',
  'nstp resident pakistani',
  'nstp resident foreign',
];

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    // `select: false` means password is NOT returned by default queries —
    // controllers that need to verify a password must explicitly `.select('+password')`.
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    firstName: { type: String, required: [true, 'First name is required'], trim: true },
    lastName: { type: String, required: [true, 'Last name is required'], trim: true },
    // Django capped phone_number at 11 chars
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      maxlength: [11, 'Phone number cannot exceed 11 characters'],
      trim: true,
    },
    type: {
      type: String,
      enum: { values: USER_TYPES, message: 'Invalid user type: {VALUE}' },
      required: [true, 'User type is required'],
    },
  },
  { timestamps: true }
);

// Hash password before save, but only if it was modified — otherwise we'd
// double-hash on every update.
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Instance method used during login: compares plaintext to the stored hash.
userSchema.methods.matchPassword = async function (plain) {
  if (!this.password) return false; // safety check
  return bcrypt.compare(plain, this.password);
};

userSchema.statics.USER_TYPES = USER_TYPES;

module.exports = mongoose.model('User', userSchema);
