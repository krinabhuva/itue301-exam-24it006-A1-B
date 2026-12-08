function createError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function notFoundHandler(req, res, next) {
  return next(createError(404, 'Route not found.'));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Request body must contain valid JSON.',
    });
  }

  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors || {}).map((validationError) => (
      validationError.path === 'password'
        ? 'Password does not meet the requirements.'
        : validationError.message
    ));

    return res.status(400).json({
      success: false,
      message: 'Request validation failed.',
      errors,
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'A supplied identifier is invalid.',
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with the supplied unique value already exists.',
    });
  }

  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  const message = statusCode < 500 ? error.message : 'An unexpected server error occurred.';

  if (statusCode >= 500) {
    console.error(`Request failed: ${error.message}`);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = { createError, notFoundHandler, errorHandler };
