# MediSlot Clinic Appointment Booking — SET B

MediSlot is a full-stack clinic appointment booking system. Patients can register, view doctors, book in-person or video appointments, see their appointment history, and cancel eligible bookings. Doctors can manage their availability and advance appointments through the defined care workflow.

The React application calls the Express API with Axios. Express and Mongoose perform all database operations using a local MongoDB Community Server; the frontend never connects directly to MongoDB.

## Features

- Patient registration and login with bcryptjs password hashes and one-hour JWTs.
- Doctor directory backed by MongoDB, with seeded specialties, fees, and availability.
- Appointment booking with the allowed time slots, server-calculated fees, unique appointment numbers, and conflict handling.
- Ownership-protected cancellation and doctor-authorized appointment status progression.
- MongoDB indexes, including a partial unique index that allows a cancelled slot to be booked again.
- A 60-second in-memory doctor-list cache with `X-Cache: MISS` and `X-Cache: HIT` response headers.
- Non-blocking appointment reminder logging using Node.js `EventEmitter`.
- Responsive React pages, protected routes, local authentication persistence, and a lazy-loaded doctor panel.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Axios, Context API, plain CSS |
| Backend | Node.js, Express, CommonJS modules |
| Database | Local MongoDB Community Server, Mongoose |
| Authentication | bcryptjs, jsonwebtoken |
| Supporting backend packages | dotenv, cors, node-cache |
| Events | Node.js `EventEmitter` |

## Project structure

```text
.
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/
│   │   ├── appointmentStatuses.js
│   │   └── errorHandler.js
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── Loading.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── authContext.js
        │   └── useAuth.js
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        ├── services/
        │   └── api.js
        ├── styles/
        │   └── global.css
        ├── App.jsx
        └── main.jsx
```

`backend/src/` is a retained empty scaffold. The active backend files and npm entry point are at the `backend/` root.

## Local MongoDB on Windows

The application uses this local database URI:

```text
mongodb://127.0.0.1:27017/MediSlotDB
```

### Install or verify the local server

1. If MongoDB Community Server is already installed, check its Windows service first; do not reinstall it.
2. If it is not installed, download the [official MongoDB Community Server Windows MSI](https://www.mongodb.com/try/download/community), run the installer, and select the option to install MongoDB as a Windows service. MongoDB Compass can be installed from its [official Windows installer](https://www.mongodb.com/try/download/compass) as a GUI client. See the [Windows installation guide](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/).
3. In PowerShell, check and start the service if needed. Starting a service may require an elevated PowerShell window:

```powershell
$mongoService = Get-Service -Name MongoDB
if ($mongoService.Status -ne 'Running') { Start-Service -Name MongoDB }
Test-NetConnection -ComputerName 127.0.0.1 -Port 27017
```

`TcpTestSucceeded` should be `True` before starting MediSlot. If `mongosh` is installed, connect and inspect the database:

```powershell
mongosh "mongodb://127.0.0.1:27017/MediSlotDB"
```

```javascript
db.getName()
show collections
db.users.countDocuments()
db.doctors.countDocuments()
db.appointments.countDocuments()
db.appointments.getIndexes()
```

MongoDB creates the database and collections when the application or seed script first writes data. In MongoDB Compass, use the same connection URI.

### Database and collections

| Database | Mongoose model | MongoDB collection |
| --- | --- | --- |
| `MediSlotDB` | `User` | `users` |
| `MediSlotDB` | `Doctor` | `doctors` |
| `MediSlotDB` | `Appointment` | `appointments` |

All three schemas use timestamps. The appointment model has doctor/date/slot and patient/date indexes, plus a unique partial index over `{ doctorId, date, timeSlot }` for non-cancelled statuses. This index prevents concurrent active bookings for a slot while allowing a cancelled slot to be reused.

## Environment configuration

Copy the example files only when the corresponding `.env` file does not already exist. Replace the secret/password placeholders locally; do not commit real `.env` files.

Backend settings in `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/MediSlotDB
JWT_SECRET=replace_with_a_unique_secret
CLIENT_URL=http://localhost:5173
SEED_PATIENT_PASSWORD=replace_with_a_unique_patient_password
SEED_DOCTOR_PASSWORD=replace_with_a_unique_doctor_password
```

Frontend setting in `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

The root `.gitignore` ignores `.env` and `.env.*` while allowing `.env.example`. The backend loads `MONGO_URI`, JWT and seed credentials with dotenv. `CLIENT_URL` controls the frontend origin allowed by CORS.

## Install, seed, and run

Start MongoDB before these commands. In PowerShell, open two terminals from the project root.

### Terminal 1 — backend

```powershell
Set-Location .\backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
npm install
npm run seed
npm run dev
```

Set a unique JWT secret and seed passwords in `backend/.env` before running the seed command. Seed passwords must be at least eight characters. The seed script upserts records, hashes passwords with bcryptjs, prints the sample credentials in the local terminal, and closes its database connection. Rerunning the seed resets sample doctor values to the seeded fees and availability.

`npm start` runs the backend without nodemon. The server connects to MongoDB and initializes the Mongoose models before listening on `PORT` (default `5000`).

### Terminal 2 — frontend

```powershell
Set-Location .\frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```

The frontend is served at `http://localhost:5173`; the API base URL is `http://localhost:5000/api/v1`. Check the backend health endpoint at `GET http://localhost:5000/api/v1/health`. For frontend checks, `npm run lint` and `npm run build` are available in `frontend/`.

### Seeded testing accounts and sample doctors

These are the seeded account labels from the local database. Passwords are configured using `SEED_PATIENT_PASSWORD` and `SEED_DOCTOR_PASSWORD`, and printed locally by `npm run seed`; they are intentionally not included in this README.

| Account | Email | Role |
| --- | --- | --- |
| MediSlot Sample Patient | `patient@medislot.test` | Patient |
| Dr. Amit Shah | `doctor@medislot.test` | Doctor |

| Seeded doctor | Specialization | Consultation fee | Initial availability |
| --- | --- | ---: | --- |
| Dr. Amit Shah | Cardiologist | 800 | Available |
| Dr. Priya Patel | Dermatologist | 500 | Available |
| Dr. Rahul Mehta | Neurologist | 1000 | Unavailable |

## REST API

All feature endpoints use the `/api/v1` prefix. Protected requests use:

```http
Authorization: Bearer <JWT>
Content-Type: application/json
```

The JWT expires after one hour. Registration always creates a patient, regardless of a role value sent by the client.

| # | Method and endpoint | Access | Purpose and successful status |
| ---: | --- | --- | --- |
| 1 | `POST /api/v1/auth/register` | Public | Register a patient; `201 Created` |
| 2 | `POST /api/v1/auth/login` | Public | Verify credentials and issue a JWT; `200 OK` |
| 3 | `GET /api/v1/doctors` | Public | List doctors; `200 OK`, with `X-Cache` |
| 4 | `PATCH /api/v1/doctors/:id` | Doctor | Toggle own `isAvailable`; `200 OK` |
| 5 | `POST /api/v1/appointments` | Patient | Book an appointment; `201 Created` |
| 6 | `GET /api/v1/appointments/my` | Patient | List the signed-in patient's appointments; `200 OK` |
| 7 | `PATCH /api/v1/appointments/:id/cancel` | Patient owner | Cancel an appointment that is still booked; `200 OK` |
| 8 | `PATCH /api/v1/appointments/:id/status` | Assigned doctor | Advance an appointment status; `200 OK` |

Booking accepts `doctorId`, `date` (`YYYY-MM-DD`), `timeSlot`, and `visitType` (`in-person` or `video`). Allowed slots are `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, and `12:30`. Fees are calculated on the server: in-person uses the consultation fee; video uses `Math.round(consultationFee * 0.8)`. An unavailable doctor or occupied active slot returns `409 Conflict`.

Cancellation is owner-only and only applies to `booked` appointments. Status updates must progress `booked` → `checked-in` → `in-consultation` → `completed`; skipped or backward transitions are rejected. Password hashes and stack traces are not returned in API responses. The health endpoint is an operational check and is separate from the eight feature endpoints listed above. It returns `status`, `message`, and database connection status (including Mongoose's `readyState`), for example:

```json
{
  "success": true,
  "message": "MediSlot API is running",
  "database": "Connected"
}
```

## Richardson Maturity Model

MediSlot's API is at **Richardson Maturity Model Level 2**:

1. Resources have distinct URIs, including `/doctors` and `/appointments`.
2. HTTP methods express actions (`GET`, `POST`, `PATCH`) and responses use HTTP status codes.
3. The API does not include hypermedia links that guide clients to next actions, so it does not reach Level 3 (HATEOAS).

## Doctor list cache measurements

`GET /api/v1/doctors` uses the shared `node-cache` instance with a 60-second TTL and key `doctors:all`. A cache miss reads the list from MongoDB and returns `X-Cache: MISS`; a cached response returns `X-Cache: HIT`. A successful doctor availability update invalidates that key.

Three local request pairs were timed with Node.js `performance.now()` through JSON response-body parsing. The `X-Cache` header was checked on every request.

| Sample | MISS response | Header | HIT response | Header |
| --- | ---: | --- | ---: | --- |
| 1 | 11.942 ms | `MISS` | 3.820 ms | `HIT` |
| 2 | 9.580 ms | `MISS` | 3.562 ms | `HIT` |
| 3 | 11.868 ms | `MISS` | 4.435 ms | `HIT` |
| Average | 11.130 ms | `MISS` | 3.939 ms | `HIT` |

An authenticated availability PATCH preceded each MISS sample; its next GET returned `MISS`, followed by `HIT`. After restoring Dr. Amit Shah to available, the first GET returned `MISS` (9.330 ms) and the next returned `HIT` (2.805 ms). In this local three-sample run, cache hits averaged 3.939 ms versus 11.130 ms for misses, so the hit path responded faster.

## Lazy-loading performance

`DoctorPanel` is imported with `React.lazy` and rendered inside `Suspense`. Production bundle sizes below are the observed Vite 8.4.1 `npm run build` output. The eager baseline was measured by temporarily using a direct import; the application was restored to lazy loading before the second build.

| Build | Main JavaScript | Main JavaScript gzip | DoctorPanel chunk |
| --- | ---: | ---: | ---: |
| Eager baseline | 344.50 kB | 110.44 kB | Included in main bundle |
| Lazy-loaded | 342.80 kB | 110.41 kB | 3.75 kB (1.34 kB gzip) |

The main bundle decreased by 1.70 kB raw and 0.03 kB gzip. A browser request capture while visiting authenticated `/book` and `/my-appointments` pages on `http://localhost:5173` observed no request containing `DoctorPanel`.

## EventEmitter reminder flow

The backend exports one shared custom `AppointmentEvents` instance. After a booking is saved, the controller emits `appointment-booked` with the appointment number, doctor name, date, and time slot. The server registers the reminder listener once. It logs `[REMINDER] start`, waits two seconds asynchronously, then logs `[REMINDER] done`; the HTTP booking response does not wait for that delay. Listener errors are logged. This implementation demonstrates asynchronous event handling and writes logs only; it does not send email or SMS reminders.

## Scaling analysis

- **Current cache is single-process:** `node-cache` is local to one Node.js process. Multiple API replicas would have independent values and may serve stale doctor data. Use a shared cache such as Redis with cross-instance invalidation when scaling horizontally.
- **Current events are not durable:** Node's `EventEmitter` runs in the process handling the request. A process crash can lose in-flight reminder work. Use a durable queue and worker, with retries and idempotency, for reliable production notifications.
- **Booking integrity is database-enforced:** the partial unique appointment index protects active doctor/date/slot combinations even when concurrent requests reach different API instances.
- **API instances can remain stateless:** JWT authentication supports multiple instances when they share securely managed signing configuration. Add secret rotation, rate limiting, structured monitoring, and health checks for a production deployment.
- **Database growth needs operational care:** retain query indexes, monitor slow queries and index use, and plan backups and capacity based on real workload measurements.

## Screenshot checklist

Capture these screenshots for a viva or project submission; this is a checklist, not a claim that screenshots are included in the repository.

- [ ] Login and patient registration pages.
- [ ] Doctor list showing seeded specialties, consultation fees, and availability.
- [ ] Booking form showing in-person and video fee calculations.
- [ ] Successful booking confirmation and My Appointments list.
- [ ] Cancellation reflected in appointment history.
- [ ] Doctor dashboard showing availability and the status workflow.
- [ ] Thunder Client requests for authentication, booking, conflict handling, cancellation, and status progression.
- [ ] MongoDB Compass showing `users`, `doctors`, and `appointments` collections and appointment indexes.
- [ ] Backend terminal showing reminder start/done logs and request status.
- [ ] Chrome DevTools Network panel under Slow 3G showing no DoctorPanel request on patient pages and the lazy-loaded chunk on the doctor route.
