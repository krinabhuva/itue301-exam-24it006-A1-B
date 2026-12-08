const appointmentEvents = require('../events/appointmentEvents');

let listenerLoaded = false;

function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

async function handleReminder(appointment) {
  try {
    const appointmentDate = new Date(appointment.date).toISOString().slice(0, 10);
    console.log(
      `[REMINDER] started timestamp=${new Date().toISOString()} appointmentNo=${appointment.appointmentNo} doctorName=${appointment.doctorName} date=${appointmentDate} timeSlot=${appointment.timeSlot}`,
    );

    await wait(2000);

    console.log(
      `[REMINDER] done timestamp=${new Date().toISOString()} appointmentNo=${appointment.appointmentNo}`,
    );
  } catch (error) {
    console.error(`[REMINDER] error timestamp=${new Date().toISOString()} ${error.message}`);
  }
}

function loadReminderListener() {
  if (listenerLoaded) {
    return;
  }

  listenerLoaded = true;

  appointmentEvents.on('appointment-booked', (appointment) => {
    void handleReminder(appointment);
  });
}

module.exports = loadReminderListener;
