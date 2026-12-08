require('dotenv').config();

const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const seedDoctors = [
  {
    name: 'Dr. Priya Shah',
    specialization: 'Cardiology',
    qualification: 'MD, Cardiology',
    experience: 12,
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Arjun Mehta',
    specialization: 'Dermatology',
    qualification: 'MD, Dermatology',
    experience: 8,
    consultationFee: 900,
    isAvailable: false,
  },
  {
    name: 'Dr. Neha Kapoor',
    specialization: 'Pediatrics',
    qualification: 'MD, Pediatrics',
    experience: 10,
    consultationFee: 1000,
    isAvailable: true,
  },
];

async function seedDatabase() {
  if (!process.env.SEED_DOCTOR_PASSWORD) {
    throw new Error('Set SEED_DOCTOR_PASSWORD in backend/.env before running the seed script.');
  }

  await connectDB();
  await Promise.all([User.init(), Doctor.init()]);

  const doctorEmail = 'doctor@medislot.test';
  let doctorUser = await User.findOne({ email: doctorEmail });

  if (doctorUser && doctorUser.role !== 'doctor') {
    throw new Error(`${doctorEmail} already exists and does not have the doctor role.`);
  }

  if (!doctorUser) {
    const hashedPassword = await bcrypt.hash(process.env.SEED_DOCTOR_PASSWORD, 10);
    doctorUser = await User.create({
      name: seedDoctors[0].name,
      email: doctorEmail,
      password: hashedPassword,
      role: 'doctor',
    });
  }

  for (const [index, doctorInfo] of seedDoctors.entries()) {
    const doctorData = {
      name: doctorInfo.name,
      specialization: doctorInfo.specialization,
      qualification: doctorInfo.qualification,
      experience: doctorInfo.experience,
      consultationFee: doctorInfo.consultationFee,
      isAvailable: doctorInfo.isAvailable,
    };

    if (index === 0) {
      doctorData.user = doctorUser._id;
    }

    const update = { $setOnInsert: doctorData };

    if (index === 0) {
      delete update.$setOnInsert.user;
      update.$set = { user: doctorUser._id };
    }

    await Doctor.findOneAndUpdate(
      {
        name: doctorInfo.name,
        specialization: doctorInfo.specialization,
      },
      update,
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  console.log('Seed data is ready.');
}

if (require.main === module) {
  seedDatabase()
    .catch((error) => {
      console.error(`Seeding failed: ${error.message}`);
      process.exitCode = 1;
    })
    .finally(async () => {
      const mongoose = require('mongoose');
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
      }
    });
}

module.exports = seedDatabase;
