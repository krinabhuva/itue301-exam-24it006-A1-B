const { createError } = require('../utils/errorHandler');

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(createError(403, 'You are not allowed to perform this action.'));
    }

    return next();
  };
}

module.exports = authorize;
