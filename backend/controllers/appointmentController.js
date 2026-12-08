const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const { ACTIVE_APPOINTMENT_STATUSES } = require('../utils/appointmentStatuses');
const { createError } = require('../utils/errorHandler');

function makeAppointmentNo() {
  const randomPart = crypto.randomBytes(8).toString('hex').toUpperCase();
  return `MS-${Date.now()}-${randomPart}`;
}

function isDuplicateKeyFor(error, fieldName) {
  return error.code === 11000
    && error.keyPattern
    && error.keyPattern[fieldName] === 1;
}

async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType, notes } = req.body;
    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      throw createError(404, 'Doctor not found.');
    }

    if (!doctor.isAvailable) {
      throw createError(409, 'This doctor is not currently available.');
    }

    const existingAppointment = await Appointment.exists({
      doctorId: doctor._id,
      date,
      timeSlot,
      status: { $in: ACTIVE_APPOINTMENT_STATUSES },
    });

    if (existingAppointment) {
      throw createError(409, 'This appointment slot has already been booked.');
    }

    const fee = visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

    let appointment;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        appointment = await Appointment.create({
          appointmentNo: makeAppointmentNo(),
          patientId: req.user.id,
          doctorId: doctor._id,
          date,
          timeSlot,
          visitType,
          fee,
          notes,
        });
        break;
      } catch (error) {
        if (isDuplicateKeyFor(error, 'appointmentNo')) {
          if (attempt < 2) {
            continue;
          }
          throw createError(500, 'An appointment number could not be generated. Please try again.');
        }

        if (error.code === 11000) {
          const message = isDuplicateKeyFor(error, 'doctorId')
            ? 'This appointment slot has already been booked.'
            : 'An appointment conflicts with an existing record.';
          throw createError(409, message);
        }

        throw error;
      }
    }

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: 1, timeSlot: 1 })
      .populate('doctorId', 'name specialization qualification consultationFee')
      .lean();

    return res.status(200).json({
      success: true,
      data: appointments.map((appointment) => ({
        ...appointment,
        doctor: appointment.doctorId,
        appointmentType: appointment.visitType === 'video' ? 'video' : 'normal',
      })),
    });
  } catch (error) {
    return next(error);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      throw createError(404, 'Appointment not found.');
    }

    if (appointment.patientId.toString() !== req.user.id) {
      throw createError(403, 'You can only cancel your own appointments.');
    }

    if (appointment.status !== 'booked') {
      throw createError(400, 'Only booked appointments can be cancelled.');
    }

    const cancelledAppointment = await Appointment.findOneAndUpdate(
      { _id: appointment._id, status: 'booked' },
      { $set: { status: 'cancelled' } },
      { new: true, runValidators: true },
    );

    if (!cancelledAppointment) {
      throw createError(409, 'This appointment can no longer be cancelled.');
    }

    return res.status(200).json({
      success: true,
      data: cancelledAppointment,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      throw createError(400, 'Request body must be a JSON object.');
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      throw createError(404, 'Appointment not found.');
    }

    const doctor = await Doctor.findById(appointment.doctorId);

    if (!doctor || !doctor.user || doctor.user.toString() !== req.user.id) {
      throw createError(403, 'You can only update appointments assigned to you.');
    }

    const nextStatus = {
      booked: 'checked-in',
      'checked-in': 'in-consultation',
      'in-consultation': 'completed',
    }[appointment.status];

    if (!nextStatus || req.body.status !== nextStatus) {
      throw createError(400, 'Appointment status must follow the required progression.');
    }

    const updatedAppointment = await Appointment.findOneAndUpdate(
      { _id: appointment._id, status: appointment.status },
      {
        $set: {
          status: nextStatus,
        },
      },
      { new: true, runValidators: true },
    );

    if (!updatedAppointment) {
      throw createError(409, 'Appointment status changed. Please try again.');
    }

    return res.status(200).json({
      success: true,
      data: updatedAppointment,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
