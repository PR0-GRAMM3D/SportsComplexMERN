/**
 * Database seeder.
 *
 * Drops every collection we own, then re-creates:
 *   1. Facilities (swimming, gym, bowling, pool, table tennis, badminton)
 *   2. PaymentRates per facility (numbers from Django populate_rates.py)
 *   3. UserTypeRates for every Django user type
 *   4. An admin staff user (admin / admin123) with a Staff record covering all facilities
 *
 * Run with: `node seed.js`
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./database/mongodb');

const User = require('./models/User.model');
const Facility = require('./models/Facility.model');
const PaymentRate = require('./models/PaymentRate.model');
const UserTypeRate = require('./models/UserTypeRate.model');
const Booking = require('./models/Booking.model');
const Payment = require('./models/Payment.model');
const Membership = require('./models/Membership.model');
const Staff = require('./models/Staff.model');
const StaffAssignment = require('./models/StaffAssignment.model');
const Event = require('./models/Event.model');
const ContactMessage = require('./models/ContactMessage.model');

// Facility config drawn from Django seeders / models.py.
const FACILITY_SEED = [
  { name: 'swimming', availabilityType: 'membership_only', capacity: null, cooldownMinutes: null },
  { name: 'gym', availabilityType: 'membership_only', capacity: null, cooldownMinutes: null },
  { name: 'bowling', availabilityType: 'booking_only', capacity: 4, cooldownMinutes: 60 },
  { name: 'pool', availabilityType: 'booking_only', capacity: 3, cooldownMinutes: 60 },
  { name: 'table tennis', availabilityType: 'booking_only', capacity: 2, cooldownMinutes: 30 },
  { name: 'badminton', availabilityType: 'booking_only', capacity: 2, cooldownMinutes: 60 },
];

// Booking-mode rates per facility. Bowling uses 800/alley but the controller
// computes that dynamically — we leave perBookingRate=800 here for documentation.
const PAYMENT_RATE_SEED = {
  swimming: { perBookingRate: null, membershipRate: 1500 },
  gym: { perBookingRate: null, membershipRate: 1500 },
  bowling: { perBookingRate: 800, membershipRate: null },
  pool: { perBookingRate: 0, membershipRate: null },
  'table tennis': { perBookingRate: 0, membershipRate: null },
  badminton: { perBookingRate: 0, membershipRate: null },
};

// Numbers ported verbatim from Django populate_rates.py.
const USER_TYPE_RATE_SEED = [
  { userType: 'student', swimmingRate: 1000, gymRate: 1000, masterCardRate: 1500, registrationFee: 2000 },
  { userType: 'faculty', swimmingRate: 2000, gymRate: 2000, masterCardRate: 2500, registrationFee: 3000 },
  { userType: 'alumni', swimmingRate: 3000, gymRate: 3000, masterCardRate: 4000, registrationFee: 5000 },
  { userType: 'resident', swimmingRate: 3000, gymRate: 3000, masterCardRate: 4000, registrationFee: 5000 },
  { userType: 'nstp resident pakistani', swimmingRate: 5000, gymRate: 5000, masterCardRate: 8000, registrationFee: 10000 },
  { userType: 'nstp resident foreign', swimmingRate: 10000, gymRate: 10000, masterCardRate: 15000, registrationFee: 20000 },
  // 'staff' rates default to 0 (staff don't pay for memberships)
  { userType: 'staff', swimmingRate: 0, gymRate: 0, masterCardRate: 0, registrationFee: 0 },
];

const seed = async () => {
  try {
    await connectDB();
    console.log('Wiping existing collections...');
    // Drop everything we own so the seed is idempotent.
    await Promise.all([
      User.deleteMany({}),
      Facility.deleteMany({}),
      PaymentRate.deleteMany({}),
      UserTypeRate.deleteMany({}),
      Booking.deleteMany({}),
      Payment.deleteMany({}),
      Membership.deleteMany({}),
      Staff.deleteMany({}),
      StaffAssignment.deleteMany({}),
      Event.deleteMany({}),
      ContactMessage.deleteMany({}),
    ]);

    console.log('Seeding facilities...');
    const facilities = await Facility.insertMany(FACILITY_SEED);

    console.log('Seeding payment rates...');
    const paymentRateDocs = facilities.map((f) => ({
      facility: f._id,
      ...PAYMENT_RATE_SEED[f.name],
    }));
    await PaymentRate.insertMany(paymentRateDocs);

    console.log('Seeding user type rates...');
    await UserTypeRate.insertMany(USER_TYPE_RATE_SEED);

    console.log('Creating admin staff user...');
    // The model's pre-save hook hashes the password for us.
    const admin = await User.create({
      username: 'admin',
      email: 'admin@nust.edu.pk',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      phoneNumber: '03000000000',
      type: 'staff',
    });

    const staff = await Staff.create({
      user: admin._id,
      facilities: facilities.map((f) => f._id),
      isAdmin: true,
    });

    // Drop a sample assignment so the staff dashboard isn't empty out of the box.
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    await StaffAssignment.create({
      staff: staff._id,
      facility: facilities[0]._id,
      assignmentDate: tomorrow,
      shift: 'Morning',
      isCompleted: false,
    });

    console.log('Seeding events...');
    // Future-dated samples so they show up on the public events page right away.
    const inDays = (n) => {
      const d = new Date();
      d.setDate(d.getDate() + n);
      return d;
    };
    await Event.insertMany([
      {
        title: 'Annual Swimming Competition',
        description: 'Open to all NUST community members. Multiple categories — freestyle, backstroke, breaststroke, and relays.',
        date: inDays(14),
        venue: 'Olympic Pool',
        category: 'tournament',
        image: '/assets/announcement-swimming.jpg',
      },
      {
        title: 'Inter-Department Cricket Tournament',
        description: 'Form your team of 11 and compete for the championship. Registration closes one week before the start date.',
        date: inDays(30),
        venue: 'Cricket Ground',
        category: 'tournament',
        image: '/assets/announcement-cricket.jpg',
      },
      {
        title: 'Beginner Yoga Class',
        description: 'Weekly yoga sessions for beginners. Mats provided. Open to all members.',
        date: inDays(7),
        venue: 'Multi-purpose Hall',
        category: 'class',
        image: '/assets/event-yoga.jpg',
      },
      {
        title: 'Pool Maintenance — Closure Notice',
        description: 'The swimming pool will be closed for routine maintenance from May 20-22. We apologise for the inconvenience.',
        date: inDays(45),
        venue: 'Olympic Pool',
        category: 'maintenance',
        image: '/assets/announcement-maintenance.jpg',
      },
    ]);

    console.log('Seed complete.');
    console.log('  admin / admin123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    await mongoose.connection.close().catch(() => {});
    process.exit(1);
  }
};

seed();
