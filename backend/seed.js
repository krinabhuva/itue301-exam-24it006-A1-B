const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const seedDoctors = [
  {
    name: 'Dr. Amit Shah',
    specialization: 'Cardiologist',
    qualification: 'MD, Cardiology',
    experience: 12,
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Patel',
    specialization: 'Dermatologist',
    qualification: 'MD, Dermatology',
    experience: 8,
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rahul Mehta',
    specialization: 'Neurologist',
    qualification: 'MD, Neurology',
    experience: 10,
    consultationFee: 1000,
    isAvailable: false,
  },
];

const seedAccounts = {
  patient: {
    name: 'MediSlot Sample Patient',
    email: 'patient@medislot.test',
    phone: '2025550101',
    role: 'patient',
  },
  doctor: {
    name: seedDoctors[0].name,
    email: 'doctor@medislot.test',
    phone: '2025550102',
    role: 'doctor',
  },
};

function getSeedPassword(environmentName) {
  const password = process.env[environmentName];

  if (!password || password.startsWith('replace_with_') || password.length < 8) {
    throw new Error(
      `${environmentName} must be set in backend/.env to a unique password of at least 8 characters.`,
    );
  }

  return password;
}

async function upsertAccount(account, password) {
  const existingAccount = await User.findOne({ email: account.email }).select('role');

  if (existingAccount && existingAccount.role !== account.role) {
    throw new Error(`${account.email} already exists with a different role.`);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  return User.findOneAndUpdate(
    { email: account.email },
    {
      $set: {
        ...account,
        password: hashedPassword,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );
}

async function upsertDoctor(doctorInfo, doctorUserId) {
  const doctorData = {
    name: doctorInfo.name,
    specialization: doctorInfo.specialization,
    qualification: doctorInfo.qualification,
    experience: doctorInfo.experience,
    consultationFee: doctorInfo.consultationFee,
    isAvailable: doctorInfo.isAvailable,
  };

  if (doctorUserId) {
    let existingDoctor = await Doctor.findOne({ user: doctorUserId }).select('_id user');

    if (!existingDoctor) {
      existingDoctor = await Doctor.findOne({
        name: doctorInfo.name,
        specialization: doctorInfo.specialization,
      }).select('_id user');
    }

    if (existingDoctor && existingDoctor.user && !existingDoctor.user.equals(doctorUserId)) {
      throw new Error(`${doctorInfo.name} is already linked to a different login account.`);
    }

    if (existingDoctor) {
      return Doctor.findByIdAndUpdate(
        existingDoctor._id,
        { $set: { ...doctorData, user: doctorUserId } },
        { new: true, runValidators: true },
      );
    }

    return Doctor.findOneAndUpdate(
      { name: doctorInfo.name, specialization: doctorInfo.specialization },
      { $set: { ...doctorData, user: doctorUserId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
  }

  return Doctor.findOneAndUpdate(
    { name: doctorInfo.name, specialization: doctorInfo.specialization },
    { $set: doctorData },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
}

async function seedDatabase() {
  const patientPassword = getSeedPassword('SEED_PATIENT_PASSWORD');
  const doctorPassword = getSeedPassword('SEED_DOCTOR_PASSWORD');

  await connectDB();
  await Promise.all([User.init(), Doctor.init()]);

  const [patientUser, doctorUser] = await Promise.all([
    upsertAccount(seedAccounts.patient, patientPassword),
    upsertAccount(seedAccounts.doctor, doctorPassword),
  ]);

  for (const [index, doctorInfo] of seedDoctors.entries()) {
    await upsertDoctor(doctorInfo, index === 0 ? doctorUser._id : undefined);
  }

  console.log('Seed data is ready.');
  console.log('Seeded doctors:');
  seedDoctors.forEach((doctor) => console.log(`- ${doctor.name}`));
  console.log('Sample login credentials:');
  console.log(`Patient: ${seedAccounts.patient.email} / ${patientPassword}`);
  console.log(`Doctor: ${seedAccounts.doctor.email} / ${doctorPassword}`);

  return { patientUser, doctorUser };
}

if (require.main === module) {
  seedDatabase()
    .catch((error) => {
      console.error(`Seeding failed: ${error.message}`);
      process.exitCode = 1;
    })
    .finally(async () => {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    });
}

module.exports = seedDatabase;
