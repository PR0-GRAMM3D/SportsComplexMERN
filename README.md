# NUST Sports Complex

A web application for managing facility bookings, memberships, events, and staff at the NUST Sports Complex. Built with the MERN stack.

## Features

**Members / Students**
- Register and log in with a NUST user type (student, faculty, staff, alumni, resident, NSTP)
- Browse facilities and check availability
- Book facilities (bowling, snooker, table tennis, badminton) with real-time slot checking
- Purchase a gym or swimming membership (or both via Master Card)
- View and cancel bookings from a personal dashboard

**Staff**
- Separate staff login portal
- View assigned facilities and mark tasks as complete
- Cannot create bookings or memberships

**Admin**
- Create staff accounts and assign them to facilities
- Full view of all staff and assignments

**Booking rules**
- Bookings must be between 09:00 and 23:00 (each slot is 1 hour)
- No past-time bookings
- Bowling: 1 to 8 players per booking; mixed-gender groups require 2 alleys
- Bowling pricing: Rs 200 per person
- Maximum 4 alleys booked in any 1-hour window
- Payment is cash at the counter on arrival

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, React Router v7, Bootstrap 5, Axios |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Auth | JWT (separate flows for users and staff) |

## Project Structure

```
SportsComplexMERN/
  client/          # React + Vite frontend
    src/
      api/         # Axios instance
      components/  # Navbar, StaffNavbar, NustLogo, ProtectedRoute
      context/     # AuthContext
      pages/       # Home, Facilities, Booking, Membership, Dashboard, Events, Contact, AdminPanel, StaffDashboard, Login, Register
    public/
      assets/      # Static images (see below)
  server/          # Express backend
    controllers/   # auth, booking, facility, membership, staff, event, contact
    middlewares/   # JWT auth, error handler
    models/        # Mongoose schemas
    routes/        # Express routers
    seed.js        # Database seeder
```

## Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB)

### 1. Clone the repo

```bash
git clone <repo-url>
cd SportsComplexMERN
```

### 2. Set up the server

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/sportscomplex
JWT_SECRET=change_this_to_something_long_and_random
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Install dependencies and seed the database:

```bash
npm install
node seed.js
```

The seeder creates:
- All 6 facilities with correct capacity and booking rates
- Membership rates per user type (student, faculty, staff, alumni, resident, NSTP)
- A default admin account: **username** `admin` / **password** `admin123`

### 3. Set up the client

```bash
cd ../client
npm install
```

Create `client/.env` (for local dev this is optional since the default points to `localhost:5000`):

```
VITE_API_URL=http://localhost:5000/api
```

### 4. Run in development

Open two terminals:

```bash
# Terminal 1 - backend
cd server
npm run dev

# Terminal 2 - frontend
cd client
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:5000`.

## API Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | User login |
| POST | `/api/staff/login` | No | Staff login |
| GET | `/api/facilities` | No | List all facilities |
| GET | `/api/facilities/:id/rate` | Yes | Get facility rate |
| GET | `/api/facilities/:id/availability` | Yes | Check slot availability |
| POST | `/api/bookings` | Yes | Create a booking |
| GET | `/api/bookings/my` | Yes | Get own bookings |
| PUT | `/api/bookings/:id/cancel` | Yes | Cancel a booking |
| POST | `/api/memberships` | Yes | Purchase a membership |
| GET | `/api/memberships/my` | Yes | Get own memberships |
| GET | `/api/events` | No | List events |
| POST | `/api/contact` | No | Submit contact form |
| GET | `/api/staff/assignments` | Staff | View own assignments |
| POST | `/api/staff/admin/staff` | Admin | Create a staff account |
| GET | `/api/health` | No | Server health check |

## Image Assets

Place images in `client/public/assets/`. Required files:

| File | Used on |
|------|---------|
| `nust-logo.png` | Navbar, footer |
| `hero-bg.jpg` | Home hero section |
| `featured-pool.jpg` | Home featured grid |
| `featured-gym.jpg` | Home featured grid |
| `featured-bowling.jpg` | Home featured grid |
| `featured-courts.jpg` | Home featured grid |
| `featured-squash.jpg` | Home featured grid |
| `facility-badminton.jpg` | Facilities page |
| `facility-snooker.jpg` | Facilities page |
| `facility-tabletennis.jpg` | Facilities page |
| `facility-default.jpg` | Facilities page fallback |
| `event-archery.jpg` | Events page |
| `announcement-swimming.jpg` | Home announcements |
| `announcement-cricket.jpg` | Home announcements |
| `announcement-maintenance.jpg` | Home announcements |

After adding new images that are referenced in `seed.js`, re-run `node seed.js`.

## Deployment

**Backend (Render)**

1. Create a new Web Service pointing to your repo
2. Set Root Directory to `server`
3. Build Command: `npm install`
4. Start Command: `node app.js`
5. Add environment variables: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, `CLIENT_ORIGIN=<your-vercel-url>`

**Frontend (Vercel)**

1. Import the repo, set Root Directory to `client`
2. Framework Preset: Vite
3. Add environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`

## Default Admin Account

After running `node seed.js`:

- Username: `admin`
- Password: `admin123`

Change the password after first login.

## Notes

- MongoDB Atlas free tier can have ~30s cold start delays after a period of inactivity. The first request after idle may be slow.
- Staff accounts are created by the admin only. Staff cannot register through the public form.
- Cancellations are allowed up to 2 hours before the booking time.
