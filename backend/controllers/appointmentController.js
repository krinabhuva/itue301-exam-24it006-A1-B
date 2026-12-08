const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const { ACTIVE_APPOINTMENT_STATUSES } = require('../utils/appointmentStatuses');
const { createError } = require('../utils/errorHandler');

function makeAppointmentNo() {
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `MS-${Date.now()}-${randomPart}`;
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
    try {
      appointment = await Appointment.create({
        appointmentNo: makeAppointmentNo(),
        patientId: req.user._id,
        doctorId: doctor._id,
        date,
        timeSlot,
        visitType,
        fee,
        notes,
      });
    } catch (error) {
      if (error.code === 11000) {
        throw createError(409, 'This appointment slot has already been booked.');
      }
      throw error;
    }

    appointmentEvents.emit('appointment-booked', appointment);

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
    const appointments = await Appointment.find({ patientId: req.user._id })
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

    if (appointment.patientId.toString() !== req.user._id.toString()) {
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
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      throw createError(404, 'Appointment not found.');
    }

    const doctor = await Doctor.findById(appointment.doctorId);

    if (!doctor || !doctor.user || doctor.user.toString() !== req.user._id.toString()) {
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
