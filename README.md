# MediSlot Clinic Appointment Booking

MediSlot is scaffolded as a full-stack clinic appointment booking project. The frontend uses React, Vite, React Router, Axios, Context API, and plain CSS. The backend is organized for Node.js, Express, MongoDB, and Mongoose, using CommonJS modules.

The backend includes patient registration and login, doctor listing and availability updates, appointment booking and cancellation, and a doctor-controlled appointment status flow. Appointment bookings emit a non-blocking reminder event.

## Project structure

```text
frontend/
  src/
    components/
    context/
    pages/
    services/
backend/
  src/
    config/
    controllers/
    events/
    listeners/
    middleware/
    models/
    routes/
    utils/
```

## Requirements

- Node.js and npm
- MongoDB running locally, or a MongoDB connection URI

## Getting started

Install dependencies in each application folder:

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

Copy `backend/.env.example` to `backend/.env` and update the values for your local environment. Change the sample JWT secret and doctor seed password. Keep real secrets in `.env`; do not commit that file.

Start the backend in development mode:

```bash
cd backend
npm run dev
```

Seed the sample doctors and doctor login account:

```bash
cd backend
npm run seed
```

The seed doctor account uses `doctor@medislot.test` and the password configured as `SEED_DOCTOR_PASSWORD` in `backend/.env`.

Start the Vite development server in another terminal:

```bash
cd frontend
npm run dev
```
