require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./utils/errorHandler');
const loadReminderListener = require('./listeners/reminderListener');

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MediSlot API is healthy',
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  loadReminderListener();

  const port = Number(process.env.PORT) || 5000;

  app.listen(port, () => {
    console.log(`MediSlot API is running on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Failed to start MediSlot API: ${error.message}`);
    process.exit(1);
  });
}

module.exports = { app, startServer };
