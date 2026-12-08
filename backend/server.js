const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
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

app.use(requestLogger);
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
}));
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  const databaseStatus = mongoose.connection.readyState === 1
    ? 'Connected'
    : 'Disconnected';

  return res.status(200).json({
    success: true,
    message: 'MediSlot API is running',
    database: databaseStatus,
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
