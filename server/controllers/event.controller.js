const Event = require('../models/Event.model');

/**
 * Event controller. Public list/get, staff-protected mutation.
 * Mirrors the Django view pattern: try/catch, log errors, forward to
 * the global error middleware via next(err).
 */

/**
 * GET /api/events
 * Returns active events sorted by date (soonest first). Optional ?category= filter.
 */
exports.getAllEvents = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) filter.category = req.query.category;

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    console.error('[event.getAllEvents]', err);
    next(err);
  }
};

/** GET /api/events/:id */
exports.getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    console.error('[event.getEventById]', err);
    next(err);
  }
};

/** POST /api/events — staff only */
exports.createEvent = async (req, res, next) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  } catch (err) {
    console.error('[event.createEvent]', err);
    next(err);
  }
};

/** PUT /api/events/:id — staff only */
exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    console.error('[event.updateEvent]', err);
    next(err);
  }
};

/** DELETE /api/events/:id — staff only */
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event deleted' });
  } catch (err) {
    console.error('[event.deleteEvent]', err);
    next(err);
  }
};
