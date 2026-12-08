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
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(createError(400, 'Request body must be a JSON object.'));
  }

  const doctorId = req.body.doctorId ?? req.body.doctor;
  const { date, timeSlot, notes } = req.body;
  const requestedVisitType = req.body.visitType ?? req.body.appointmentType;
  const visitType = requestedVisitType === undefined || requestedVisitType === 'normal'
    ? 'in-person'
    : requestedVisitType;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return next(createError(400, 'A valid doctorId is required.'));
  }

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return next(createError(400, 'date must use the YYYY-MM-DD format.'));
  }

  const [year, month, day] = date.split('-').map(Number);
  const appointmentDate = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(appointmentDate.getTime())
    || appointmentDate.getUTCFullYear() !== year
    || appointmentDate.getUTCMonth() !== month - 1
    || appointmentDate.getUTCDate() !== day
  ) {
    return next(createError(400, 'date is not a valid calendar date.'));
  }

  if (!allowedTimeSlots.includes(timeSlot)) {
    return next(createError(400, 'timeSlot is not an allowed appointment slot.'));
  }

  if (!['in-person', 'video'].includes(visitType)) {
    return next(createError(400, 'visitType must be in-person or video.'));
  }

  if (notes !== undefined && (typeof notes !== 'string' || notes.length > 500)) {
    return next(createError(400, 'notes must be text no longer than 500 characters.'));
  }

  req.body.doctorId = doctorId;
  req.body.date = appointmentDate;
  req.body.visitType = visitType;
  return next();
}

module.exports = validateAppointment;
