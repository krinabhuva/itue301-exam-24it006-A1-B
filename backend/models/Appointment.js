const mongoose = require('mongoose');
const {
  ACTIVE_APPOINTMENT_STATUSES,
  APPOINTMENT_STATUSES,
} = require('../utils/appointmentStatuses');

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

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      enum: allowedTimeSlots,
      required: true,
    },
    visitType: {
      type: String,
      enum: ['in-person', 'video'],
      default: 'in-person',
    },
    fee: {
      type: Number,
      min: 0,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: 'booked',
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  { name: 'doctor_date_slot' },
);
appointmentSchema.index({ patientId: 1, date: -1 }, { name: 'patient_date' });
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ACTIVE_APPOINTMENT_STATUSES },
    },
    name: 'active_doctor_slot_unique',
  },
);

module.exports = mongoose.model('Appointment', appointmentSchema);
