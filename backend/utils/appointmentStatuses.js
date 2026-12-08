const ACTIVE_APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

const APPOINTMENT_STATUSES = [
  ...ACTIVE_APPOINTMENT_STATUSES,
  'cancelled',
];

module.exports = {
  ACTIVE_APPOINTMENT_STATUSES,
  APPOINTMENT_STATUSES,
};
