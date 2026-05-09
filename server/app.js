require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./database/mongodb');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

// Kick off the Mongo connection. connectDB exits the process on failure.
connectDB();

// CORS: lock down to the configured client origin (Vite dev server by default).
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(morgan('dev'));
app.use(express.json());

// --- Routes ---
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/facilities', require('./routes/facility.routes'));
app.use('/api/bookings', require('./routes/booking.routes'));
app.use('/api/memberships', require('./routes/membership.routes'));
app.use('/api/staff', require('./routes/staff.routes'));
app.use('/api/events', require('./routes/event.routes'));
app.use('/api/contact', require('./routes/contact.routes'));

// Health check — handy for uptime monitors and the frontend's "is the API up?" probe.
app.get('/api/health', (req, res) => res.json({ status: 'OK' }));

// 404 handler for anything we didn't match.
app.use((req, res) =>
  res.status(404).json({ message: `Route not found: ${req.method} ${req.url}` })
);

// Global error handler — must be the last middleware mounted.
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
