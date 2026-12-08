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

Copy `backend/.env.example` to `backend/.env` and update the values for your local environment, including the JWT secret and patient/doctor seed passwords. Keep real secrets in `.env`; do not commit that file.

Start the backend in development mode:

```bash
cd backend
npm run dev
```

Seed the sample doctors, patient account, and doctor login account:

```bash
cd backend
npm run seed
```

The sample patient and doctor credentials are printed by the seed script in the local terminal. Passwords are configured with `SEED_PATIENT_PASSWORD` and `SEED_DOCTOR_PASSWORD` in `backend/.env`.

## Doctor list cache

`GET /api/v1/doctors` uses the shared `node-cache` instance in `backend/config/cache.js` with a 60-second TTL and the `doctors:all` key. A cache miss queries MongoDB and returns `X-Cache: MISS`; a cached result returns `X-Cache: HIT`. A successful doctor availability update removes the cached list.

Verified against the local API: consecutive doctor-list requests returned `MISS`, then `HIT`. After an availability update, the next request returned `MISS` and the following request returned `HIT`.

## DoctorPanel lazy-loading performance

Measured with `npm run build` using Vite 8.4.1. The eager baseline temporarily imported `DoctorPanel` directly; the final build uses `React.lazy` and `Suspense`.

| Build | Main JavaScript | Main JavaScript gzip | DoctorPanel chunk |
| --- | ---: | ---: | ---: |
| Eager baseline | 344.50 kB | 110.44 kB | Included in main bundle |
| Lazy-loaded | 342.80 kB | 110.41 kB | 3.75 kB (1.34 kB gzip) |

The main bundle decreased by 1.70 kB raw and 0.03 kB gzip. A browser request capture while visiting authenticated `/book` and `/my-appointments` pages on `http://localhost:5173` observed no request containing `DoctorPanel`.

Start the Vite development server in another terminal:

```bash
cd frontend
npm run dev
```
