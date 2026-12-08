const Doctor = require('../models/Doctor');
const doctorCache = require('../config/cache');
const { createError } = require('../utils/errorHandler');

const DOCTORS_CACHE_KEY = 'doctors:all';

async function getDoctors(req, res, next) {
  try {
    if (doctorCache.has(DOCTORS_CACHE_KEY)) {
      const cachedDoctors = doctorCache.get(DOCTORS_CACHE_KEY);
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cachedDoctors });
    }

    const doctors = await Doctor.find()
      .select('-__v')
      .populate('user', 'name email')
      .lean();

    doctorCache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    return next(error);
  }
}

async function updateAvailability(req, res, next) {
  try {
    if (
      !req.body
      || typeof req.body !== 'object'
      || Array.isArray(req.body)
      || typeof req.body.isAvailable !== 'boolean'
    ) {
      throw createError(400, 'isAvailable must be true or false.');
    }

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      throw createError(404, 'Doctor not found.');
    }

    if (!doctor.user || doctor.user.toString() !== req.user.id) {
      throw createError(403, 'You can only update your own availability.');
    }

    doctor.isAvailable = req.body.isAvailable;
    await doctor.save();
    doctorCache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getDoctors, updateAvailability };
