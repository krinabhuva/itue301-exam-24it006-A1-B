const appointmentEvents = require('../events/appointmentEvents');

let listenerLoaded = false;

function loadReminderListener() {
  if (listenerLoaded) {
    return;
  }

  listenerLoaded = true;

  appointmentEvents.on('appointment-booked', (appointment) => {
    Promise.resolve()
      .then(async () => {
        console.log(`Reminder started for ${appointment.appointmentNo}`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
        console.log(`Reminder done for ${appointment.appointmentNo}`);
      })
      .catch((error) => {
        console.error(`Reminder failed: ${error.message}`);
      });
  });
}

module.exports = loadReminderListener;
