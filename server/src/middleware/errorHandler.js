const AppError = require('../utils/AppError');

const notFound = (req, res, next) => next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON in request body' });
  }
  // Mongoose schema validation -> { field: message }
  if (err.name === 'ValidationError') {
    const errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  // Bad value type, e.g. appliedDate: "abc"
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid value for "${err.path}"`, errors: { [err.path]: 'Invalid value' } });
  }
  // Unique index violation (duplicate email)
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Email is already registered', errors: { email: 'Email is already registered' } });
  }
  if (err.isOperational) {
    return res.status(err.statusCode).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
};

module.exports = { notFound, errorHandler };
