// 404 handler for unknown API routes.
export const notFound = (req, res, _next) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Central error handler. Turns Mongoose errors into readable 4xx responses.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let status = err.statusCode || 500;
  let message = err.message || "Something went wrong";
  let errors;

  if (err.name === "CastError") {
    status = 400;
    message = `Invalid id: ${err.value}`;
  }

  if (err.name === "ValidationError") {
    status = 400;
    errors = {};
    Object.values(err.errors).forEach((e) => {
      errors[e.path] = e.message;
    });
    message = "Validation failed";
  }

  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `That ${field} is already taken`;
    errors = { [field]: message };
  }

  if (status === 500) console.error(err);

  res.status(status).json({ message, ...(errors && { errors }) });
};

// Small helper so controllers can throw errors with a status code.
export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Wraps async route handlers so rejected promises reach errorHandler.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
