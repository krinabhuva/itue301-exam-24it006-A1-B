const mongoose = require('mongoose');
const { createError } = require('../utils/errorHandler');

const allowedTimeSlots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function validateAppointment(req, res, next) {
  const doctorId = req.body.doctorId || req.body.doctor;
  const { date, timeSlot, appointmentType = 'normal', notes } = req.body;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return next(createError(400, 'A valid doctorId is required.'));
  }

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return next(createError(400, 'date must use the YYYY-MM-DD format.'));
  }

  const appointmentDate = new Date(`${date}T00:00:00.000Z`);

  if (Number.isNaN(appointmentDate.getTime()) || appointmentDate.toISOString().slice(0, 10) !== date) {
    return next(createError(400, 'date is not a valid calendar date.'));
  }

  if (!allowedTimeSlots.includes(timeSlot)) {
    return next(createError(400, 'timeSlot is not an allowed appointment slot.'));
  }

  if (!['normal', 'video'].includes(appointmentType)) {
    return next(createError(400, 'appointmentType must be normal or video.'));
  }

  if (notes !== undefined && (typeof notes !== 'string' || notes.length > 500)) {
    return next(createError(400, 'notes must be text no longer than 500 characters.'));
  }

  req.body.doctorId = doctorId;
  req.body.date = appointmentDate;
  req.body.appointmentType = appointmentType;
  return next();
}

module.exports = validateAppointment;
