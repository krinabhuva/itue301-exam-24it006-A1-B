const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createError } = require('../utils/errorHandler');

async function authGuard(req, res, next) {
  try {
    const authorization = req.get('authorization') || '';
    const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);

    if (scheme?.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
      throw createError(401, 'Authentication is required.');
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing from the environment.');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (
      !decoded
      || typeof decoded !== 'object'
      || typeof decoded.userId !== 'string'
      || !mongoose.Types.ObjectId.isValid(decoded.userId)
    ) {
      throw createError(401, 'Authentication token is invalid or expired.');
    }

    const user = await User.findById(decoded.userId).select('_id role').lean();

    if (!user) {
      throw createError(401, 'The account for this token no longer exists.');
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };
    return next();
  } catch (error) {
    if (
      error.name === 'JsonWebTokenError'
      || error.name === 'TokenExpiredError'
      || error.name === 'NotBeforeError'
    ) {
      return next(createError(401, 'Authentication token is invalid or expired.'));
    }
    return next(error);
  }
}

module.exports = authGuard;
