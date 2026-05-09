// Global Express error handler.
// Any controller that does `next(err)` ends up here; we log full context to console
// so failures are easy to debug, then return a clean JSON envelope to the client.
const errorMiddleware = (err, req, res, next) => {
  // Log with method/url so we can correlate logs to requests
  console.error(`[ERROR] ${req.method} ${req.originalUrl} -> ${err.message}`);
  if (err.stack) console.error(err.stack);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';
  let field = err.field;
  let details = err.details;

  // Mongoose validation error -> surface the first failing field with a helpful message
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    const firstKey = Object.keys(err.errors)[0];
    field = firstKey;
    message = err.errors[firstKey].message;
    details = Object.fromEntries(
      Object.entries(err.errors).map(([k, v]) => [k, v.message])
    );
  }

  // Duplicate key (e.g. unique email/username collision)
  if (err.code === 11000) {
    statusCode = 409;
    field = Object.keys(err.keyPattern || {})[0];
    message = `Duplicate value for ${field}`;
  }

  // Bad ObjectId (e.g. /facilities/notanid)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    field = err.path;
  }

  const payload = { message };
  if (field) payload.field = field;
  if (details) payload.details = details;
  // Only leak stack traces in development
  if (process.env.NODE_ENV !== 'production') payload.stack = err.stack;

  res.status(statusCode).json(payload);
};

module.exports = errorMiddleware;
