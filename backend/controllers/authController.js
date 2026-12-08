const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createError } = require('../utils/errorHandler');

function createToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing from the environment.');
  }

  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );
}

function safeUser(user) {
  const userData = user.toObject();
  delete userData.password;
  delete userData.__v;
  return userData;
}

async function register(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const { name, email, password, phone } = body;

    if (
      typeof name !== 'string'
      || typeof email !== 'string'
      || typeof password !== 'string'
      || !name.trim()
      || !email.trim()
      || !password
    ) {
      throw createError(400, 'Name, email, and password are required.');
    }

    if (password.length < 8) {
      throw createError(400, 'Password must be at least 8 characters long.');
    }

    if (phone !== undefined && phone !== '' && (
      typeof phone !== 'string' || !/^\d{10}$/.test(phone.trim())
    )) {
      throw createError(400, 'Phone number must contain exactly 10 digits.');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

    if (existingUser) {
      throw createError(409, 'An account with this email already exists.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone: phone?.trim() || undefined,
      role: 'patient',
    });
    const token = createToken(user);

    res.status(201).json({
      success: true,
      token,
      user: safeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(createError(409, 'An account with this email already exists.'));
    }
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const { email, password } = body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      throw createError(400, 'Email and password are required.');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    const passwordMatches = user && await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      throw createError(401, 'Invalid email or password.');
    }

    res.status(200).json({
      success: true,
      token: createToken(user),
      user: safeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login };
