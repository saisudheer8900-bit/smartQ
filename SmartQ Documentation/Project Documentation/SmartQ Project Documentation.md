# SmartQ – Healthcare Queue & Appointment Management System
## Project Documentation

---

## 1. INTRODUCTION

- **Project Title:** **SmartQ – Healthcare Queue & Appointment Management System**
- **Team Members:**

| S.No | Team Member Name | Roll No / Team ID | Designated Project Role |
|---|---|---|---|
| 1 | [Member 1 Name] | [ID] | Full-Stack Developer / Team Lead |
| 2 | [Member 2 Name] | [ID] | Backend & Database Developer |
| 3 | [Member 3 Name] | [ID] | Frontend & UI/UX Developer |
| 4 | [Member 4 Name] | [ID] | QA Testing & Documentation |

---

## 2. SYSTEM REQUIREMENTS

### Hardware Requirements
- **Processor:** Dual-Core 2.0 GHz or higher (Intel Core i3 / AMD Ryzen 3 or equivalent)
- **RAM:** Minimum 4 GB (8 GB recommended for concurrent MongoDB, Node.js, and Vite dev servers)
- **Storage:** Minimum 2 GB free disk space (dependencies, local MongoDB data, and uploaded assets)
- **Display:** 1280 × 720 resolution or higher

### Software Requirements
- **Operating System:** Windows 10/11, macOS 12+, or Ubuntu 20.04+ Linux
- **Runtime & Package Manager:** Node.js v18+ (tested with Node.js `v26.15.0` / npm `11.21.3`)
- **Database:** MongoDB Community Server 6.0+ or MongoDB Atlas
- **Browser Compatibility:** Google Chrome 100+, Microsoft Edge 100+, Mozilla Firefox 100+, Safari 15+ (WebSocket & ES2022 support)
- **Development Tools:** VS Code, Git, Postman / Thunder Client

---

## 3. PROJECT ARCHITECTURE

### 3.1 Technical Architecture

SmartQ follows a decoupled **3-Tier Client–Server–Database Architecture** built on the MERN stack with **Socket.IO** for real-time queue synchronization:

1. **Presentation Layer (React 18 + Vite + Tailwind CSS):** Role-specific portals (`Patient`, `Staff`, `Hospital Admin`, `Super Admin`) backed by `AuthContext` (JWT session management) and `SocketContext` (WebSocket notifications and live queue listeners).
2. **Application Layer (Node.js + Express.js + Socket.IO):** RESTful APIs (`/api/*`) secured by `protect` and `authorize` middleware, Multer image upload handling (`/uploads`), sequential queue token engine (`queueHelper.js`), audit logging (`activityLogger.js`), and room-scoped Socket.IO broadcasts.
3. **Persistence Layer (MongoDB + Mongoose ODM):** Nine core domain collections (`User`, `Hospital`, `Department`, `Doctor`, `Service`, `Appointment`, `QueueToken`, `Notification`, `ActivityLog`) enforcing relational references and compound unique indexes.

```mermaid
flowchart TB
    Client["React 18 SPA (Vite + Tailwind CSS)<br/>Axios + Socket.IO Client"]
    API["Express.js REST API (/api/*)<br/>JWT Auth + RBAC + Multer"]
    WS["Socket.IO Server<br/>Rooms: user, hospital, queue, super_admin"]
    Logic["Queue & Appointment Engine<br/>queueHelper.js + activityLogger.js"]
    DB[("MongoDB (smartq)<br/>9 Mongoose Collections")]
    Uploads["Local Uploads (/server/uploads)"]

    Client <-->|"HTTP/JSON + Bearer JWT"| API
    Client <-->|"WebSocket / Polling"| WS
    API --> Logic
    API --> Uploads
    Logic --> WS
    Logic <--> DB
    API <--> DB
```

### 3.2 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    HOSPITAL ||--o{ USER : "employs (hospitalId)"
    HOSPITAL ||--o{ DEPARTMENT : "contains"
    HOSPITAL ||--o{ DOCTOR : "has"
    HOSPITAL ||--o{ SERVICE : "offers"
    HOSPITAL ||--o{ APPOINTMENT : "receives"
    HOSPITAL ||--o{ QUEUETOKEN : "issues"

    DEPARTMENT ||--o{ DOCTOR : "assigns"
    DEPARTMENT ||--o{ SERVICE : "categorizes"
    DEPARTMENT ||--o{ APPOINTMENT : "schedules"
    DEPARTMENT ||--o{ QUEUETOKEN : "manages"

    DOCTOR ||--o{ APPOINTMENT : "consults"
    DOCTOR ||--o{ QUEUETOKEN : "serves"

    USER ||--o{ APPOINTMENT : "books (patientId)"
    USER ||--o{ QUEUETOKEN : "holds (patientId)"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ ACTIVITYLOG : "performs (actorId)"

    APPOINTMENT ||--o| QUEUETOKEN : "links (tokenId)"
```

### 3.3 Key Features

- **Multi-Role Authentication & Onboarding:** Patient self-registration, Hospital + Admin onboarding with logo upload, and JWT-authenticated portals.
- **Hospital Discovery & Booking:** Filter approved hospitals by city, type, or search query; inspect departments, doctors, fees, and live wait times; book, reschedule, or cancel appointments.
- **QR Code Ticketing & Check-In:** Every appointment receives a unique `checkInCode` (`SQ-<DEPT>-<HEX><NUM>`) rendered as a scannable QR ticket (`QRCodeTicket.jsx`) for self or staff check-in.
- **Real-Time Live Queue Engine:** Department-prefixed sequential tokens (`CARD-001`, `GEN-002`), urgent-first priority ordering, estimated wait times, and instant Socket.IO live boards.
- **Staff Queue Desk:** Issue walk-in tokens (`normal`/`urgent`), Call Next Patient, Mark Serving/Completed, Skip, Recall (`recallCount`), Cancel, and Pause/Resume department queues.
- **Automated Patient Alerts:** Real-time Socket.IO + persisted notifications for confirmations, digital token issuance, turn-called (`queue_turn`), and top-2 approaching-turn alerts (`queue_approaching`).
- **Hospital Admin & Super Admin Governance:** Full CRUD for departments, doctors, services, and staff; operational reports; Super Admin hospital approval/rejection; user active-status toggles; and `ActivityLog` auditing.

### 3.4 Roles & Responsibilities

| Role (`User.role`) | Access Level & Portal | Allowed Actions |
|---|---|---|
| **Patient** (`patient`) | `/patient/*`, `/profile` | Search approved hospitals, book/reschedule/cancel appointments, generate QR ticket, self QR check-in, join live queue, track position/ETA, view notifications. |
| **Hospital Staff** (`staff`) | `/staff/*`, `/profile` | View hospital appointments & department queues, scan/enter QR check-in codes, issue walk-in tokens (`normal`/`urgent`), Call Next, Skip/Recall/Complete/Cancel tokens, Pause/Resume queues. |
| **Hospital Admin** (`hospital_admin`) | `/hospital-admin/*`, `/profile` | All Staff capabilities within their hospital, plus hospital profile/settings update (with logo), CRUD for Departments, Doctors, Services, Staff management (create/toggle/delete), and Hospital Reports. |
| **Super Admin** (`super_admin`) | `/super-admin/*`, `/profile` | View platform-wide KPIs & 7-day trends, approve/reject pending hospitals, activate/deactivate platform users, inspect live `ActivityLog` audit records. |

### 3.5 User Flow Diagram

```mermaid
flowchart LR
    A["Landing / Login / Register"] --> B{"User Role?"}
    B -->|"patient"| P1["Find Approved Hospitals"]
    P1 --> P2["Select Dept, Doctor & Slot<br/>Book Appointment"]
    P2 --> P3["Get QR Ticket (checkInCode)"]
    P3 --> P4["QR Check-In or Join Live Queue"]
    P4 --> P5["Live Queue Tracker &<br/>Approaching Alerts"]

    B -->|"staff"| S1["Staff Dashboard<br/>Live Dept Queues"]
    S1 --> S2["QR Check-In / Issue Walk-In"]
    S2 --> S3["Call Next / Urgent / Skip / Recall"]

    B -->|"hospital_admin"| H1["Hospital Admin Dashboard"]
    H1 --> H2["Manage Depts, Doctors,<br/>Services, Staff & Reports"]

    B -->|"super_admin"| SA1["Super Admin Dashboard"]
    SA1 --> SA2["Approve/Reject Hospitals,<br/>Manage Users & Audit Logs"]
```

---

## 4. MVC PATTERN

### Frontend (React 18 View & State Architecture)
- **Views (Pages & Components):** Role-organized pages under `client/src/pages/{patient,staff,hospitalAdmin,superAdmin}` wrapped in `DashboardLayout.jsx` (`Navbar`, `Sidebar`, `ToastContainer`), backed by 20 reusable UI primitives in `client/src/components/`.
- **State & Real-Time Contexts:** `AuthContext.jsx` manages `user`, JWT persistence, login/register/profile refresh; `SocketContext.jsx` manages Socket.IO connection, unread notifications, and toast alerts.
- **Service Layer:** `client/src/services/api.js` configures Axios with automatic `Authorization: Bearer <token>` injection and `401` cleanup.

### Backend (Node.js + Express.js MVC)
- **Routes (`server/routes/`):** Map HTTP paths to controller handlers and enforce `protect` / `authorize(...roles)` RBAC guards.
- **Controllers (`server/controllers/`):** Encapsulate request validation, business rules, database updates, notifications, Socket.IO emissions, and activity logging.
- **Utilities & Middleware (`server/utils/`, `server/middleware/`):** Shared queue calculations (`queueHelper.js`), JWT auth (`authMiddleware.js`), upload filtering (`uploadMiddleware.js`), and centralized error normalization (`errorMiddleware.js`).

### Database (MongoDB + Mongoose Models)
- **Models (`server/models/`):** Schema definitions, enum constraints, regex/length validations, `bcrypt` pre-save password hashing (`User.js`), instance methods (`comparePassword`), and unique compound indexes (`Department.js`, `QueueToken.js`).

---

## 5. PROJECT SETUP AND CONFIGURATION

### Prerequisites
- Node.js (v18+ recommended) and npm
- MongoDB running locally on `mongodb://localhost:27017` (or a MongoDB Atlas URI)

### Installation & Environment Setup

1. **Navigate to the project directory:**
   ```bash
   cd StarterPack/smartq
   ```

2. **Configure Backend Environment Variables (`server/.env`):**
   Create `server/.env` based on `server/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/smartq
   JWT_SECRET=your_secure_jwt_secret_key
   ```

3. **Install & Run Backend Server:**
   ```bash
   cd server
   npm install
   npm run dev
   ```
   > On startup against an empty database, `seedDatabase()` automatically seeds demo hospitals, departments, doctors, services, appointments, queue tokens, and role accounts.

4. **Configure Frontend Environment Variables (`client/.env`):**
   Create `client/.env` based on `client/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

5. **Install & Run Frontend Client:**
   ```bash
   cd ../client
   npm install
   npm run dev
   ```
   Open the Vite URL (typically `http://localhost:5173`) in your browser. To build for production, run `npm run build` inside `client/`.

---

## 6. FOLDER STRUCTURE

### Client (`StarterPack/smartq/client/`)
```text
client/
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── src/
    ├── App.jsx                   # Role-protected routes & layout routing
    ├── main.jsx                  # React root entry
    ├── index.css / App.css       # Tailwind & global styles
    ├── components/               # 20 reusable components (Badge, Button, Card, ConfirmDialog, EmptyState,
    │                             # Input, Loader, Modal, Navbar, Pagination, ProtectedRoute, QRCodeTicket,
    │                             # SearchBar, Select, Sidebar, SimpleChart, StatCard, Table, Textarea, ToastContainer)
    ├── context/
    │   ├── AuthContext.jsx       # Auth state, login, register, registerHospital, logout
    │   └── SocketContext.jsx     # Socket.IO client, notifications & toast alerts
    ├── layouts/
    │   └── DashboardLayout.jsx   # Responsive Navbar + Sidebar + Main container
    ├── pages/
    │   ├── Landing.jsx, Login.jsx, Register.jsx, Profile.jsx, Dashboard.jsx, NotFound.jsx
    │   ├── patient/              # PatientDashboard, FindHospitals, HospitalBooking, PatientAppointments, LiveQueueTracker
    │   ├── staff/                # StaffDashboard, StaffAppointments, StaffQRCheckIn
    │   ├── hospitalAdmin/        # HospitalAdminDashboard, DepartmentsServices, DoctorsStaffManagement,
    │   │                         # HospitalOperations, HospitalReports, HospitalSettings
    │   └── superAdmin/           # SuperAdminDashboard, ManageHospitals, ManageUsers, PlatformActivity
    └── services/
        └── api.js                # Axios instance, Bearer interceptor & asset/role helpers
```

### Server (`StarterPack/smartq/server/`)
```text
server/
├── .env.example
├── app.js                        # Express app, CORS, static /uploads, route mounting & error handlers
├── server.js                     # HTTP server, Socket.IO init, MongoDB connect & auto-seeding
├── package.json
├── config/
│   └── db.js                     # Mongoose MongoDB connection helper
├── controllers/                  # authController, hospitalController, appointmentController,
│                                 # queueController, superAdminController
├── middleware/
│   ├── authMiddleware.js         # protect (JWT verify + isActive check) & authorize(...roles)
│   ├── errorMiddleware.js        # notFound & global errorHandler
│   └── uploadMiddleware.js       # Multer disk storage (5 MB max, jpg/jpeg/png/webp/svg)
├── models/                       # User, Hospital, Department, Doctor, Service, Appointment,
│                                 # QueueToken, Notification, ActivityLog (plus unused Example.js)
├── routes/                       # authRoutes, hospitalRoutes, appointmentRoutes, queueRoutes, superAdminRoutes
├── uploads/                      # Uploaded hospital logos and profile/doctor avatars
└── utils/
    ├── activityLogger.js         # Persists ActivityLog & emits 'platform_activity' to super_admin
    ├── generateToken.js          # Signs 30-day JWT tokens
    ├── queueHelper.js            # Queue snapshots, token generation, approaching alerts & Socket broadcasts
    ├── seedData.js               # Seeds sample hospitals, staff, patients, appointments & tokens
    └── socket.js                 # Socket.IO server & room join/leave handlers
```

---

## 7. BACKEND DEVELOPMENT

### 7.1 API Endpoints

Base URL: `http://localhost:5000` (Health Check: `GET /` -> `{ success: true, message: "SmartQ Healthcare Queue & Appointment API is running" }`)

#### A. Authentication & Notifications (`/api/auth`)

| Method | Endpoint | Access | Request Body / Query | Response Summary |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Public | `{ name, email, password, phone?, gender?, bloodGroup?, dateOfBirth?, address? }` | `201` Created user object + `token` |
| `POST` | `/api/auth/register-hospital` | Public (multipart) | `{ hospitalName, hospitalEmail, phone, address, city, state?, type?, description?, registrationNumber?, operatingHours?, adminName, adminEmail, password }` + file `logo` | `201` Pending hospital + `hospital_admin` user + `token` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200` User object + `token` |
| `GET` | `/api/auth/me` | Protected | — | `200` Current authenticated user profile |
| `PUT` | `/api/auth/profile` | Protected (multipart) | `{ name?, phone?, dateOfBirth?, gender?, bloodGroup?, address?, emergencyContact?, password? }` + file `avatar` | `200` Updated user profile |
| `GET` | `/api/auth/notifications` | Protected | — | `200` `{ notifications, unreadCount }` (latest 30) |
| `PUT` | `/api/auth/notifications/read` | Protected | — | `200` Marks user's unread notifications as read |

#### B. Hospitals & Hospital Administration (`/api/hospitals`)

| Method | Endpoint | Access | Request Body / Query | Response Summary |
|---|---|---|---|---|
| `GET` | `/api/hospitals` | Public | Query: `search?, city?, type?` | `200` Approved hospitals enriched with `departments`, `doctorCount`, `waitingCount`, `servingCount` |
| `GET` | `/api/hospitals/:id` | Public | Param: `id` | `200` `{ hospital, departments, doctors, services }` with live queue summaries |
| `GET` | `/api/hospitals/admin/dashboard` | `hospital_admin` | — | `200` Hospital overview stats, recent appointments & metrics |
| `PUT` | `/api/hospitals/admin/profile` | `hospital_admin` (multipart) | Hospital profile fields + optional `logo` | `200` Updated hospital profile |
| `GET` | `/api/hospitals/admin/reports` | `hospital_admin` | — | `200` Operational analytics & department performance reports |
| `GET` | `/api/hospitals/admin/departments` | `hospital_admin`, `staff` | — | `200` List of hospital departments |
| `POST` | `/api/hospitals/admin/departments` | `hospital_admin` | `{ name, code?, description?, floor?, avgWaitMinutes? }` | `201` Created department |
| `PUT` | `/api/hospitals/admin/departments/:id` | `hospital_admin` | Department update payload | `200` Updated department |
| `DELETE` | `/api/hospitals/admin/departments/:id` | `hospital_admin` | Param: `id` | `200` Deleted department confirmation |
| `GET` | `/api/hospitals/admin/doctors` | `hospital_admin`, `staff` | — | `200` List of hospital doctors |
| `POST` | `/api/hospitals/admin/doctors` | `hospital_admin` (multipart) | Doctor details + optional `avatar` | `201` Created doctor |
| `PUT` | `/api/hospitals/admin/doctors/:id` | `hospital_admin` (multipart) | Doctor update payload + optional `avatar` | `200` Updated doctor |
| `DELETE` | `/api/hospitals/admin/doctors/:id` | `hospital_admin` | Param: `id` | `200` Deleted doctor confirmation |
| `GET` | `/api/hospitals/admin/services` | `hospital_admin`, `staff` | — | `200` List of hospital services |
| `POST` | `/api/hospitals/admin/services` | `hospital_admin` | `{ name, departmentId?, description?, fee?, durationMinutes? }` | `201` Created service |
| `PUT` | `/api/hospitals/admin/services/:id` | `hospital_admin` | Service update payload | `200` Updated service |
| `DELETE` | `/api/hospitals/admin/services/:id` | `hospital_admin` | Param: `id` | `200` Deleted service confirmation |
| `GET` | `/api/hospitals/admin/staff` | `hospital_admin` | — | `200` List of hospital staff users |
| `POST` | `/api/hospitals/admin/staff` | `hospital_admin` | Staff user details (`name`, `email`, `password`, `departmentId`, etc.) | `201` Created staff account |
| `PATCH` | `/api/hospitals/admin/staff/:id/toggle` | `hospital_admin` | Param: `id` | `200` Toggled staff `isActive` status |
| `DELETE` | `/api/hospitals/admin/staff/:id` | `hospital_admin` | Param: `id` | `200` Deleted staff account confirmation |

#### C. Appointments & QR Check-In (`/api/appointments`)

| Method | Endpoint | Access | Request Body / Query | Response Summary |
|---|---|---|---|---|
| `POST` | `/api/appointments` | `patient` | `{ hospitalId, departmentId, doctorId, serviceId?, appointmentDate, timeSlot, reason?, joinQueueNow? }` | `201` Appointment with `checkInCode` (and optional `QueueToken`) |
| `GET` | `/api/appointments/my` | `patient` | — | `200` Patient appointments enriched with `liveQueue` position & ETA |
| `POST` | `/api/appointments/qr-checkin` | `patient`, `staff`, `hospital_admin` | `{ checkInCode }` | `200/201` Checked-in appointment + issued `QueueToken` |
| `GET` | `/api/appointments/hospital` | `staff`, `hospital_admin` | — | `200` Hospital appointments list |
| `PATCH` | `/api/appointments/:id/cancel` | Protected (Owner / Hospital / Super Admin) | Param: `id` | `200` Cancelled appointment (+ cancels linked waiting/skipped token) |
| `PATCH` | `/api/appointments/:id/reschedule` | `patient` | `{ appointmentDate, timeSlot }` | `200` Rescheduled appointment + notification |
| `PATCH` | `/api/appointments/:id/status` | `staff`, `hospital_admin` | `{ status }` | `200` Updated appointment status |

#### D. Live Queues (`/api/queues`)

| Method | Endpoint | Access | Request Body / Query | Response Summary |
|---|---|---|---|---|
| `GET` | `/api/queues/:hospitalId/:departmentId` | Public | Query: `date?` (YYYY-MM-DD) | `200` Department live queue snapshot (`currentToken`, `waiting`, `skipped`, `completedCount`, `queuePaused`) |
| `GET` | `/api/queues/hospital` | `staff`, `hospital_admin` | Query: `date?` | `200` Array of queue snapshots for all active hospital departments |
| `GET` | `/api/queues/my` | `patient` | — | `200` Patient's today tokens enriched with `queuePosition`, `estimatedWaitMinutes`, `waitingAhead` |
| `POST` | `/api/queues/join` | `patient` | `{ hospitalId, departmentId, doctorId?, appointmentId? }` | `201` (or `200` if active token exists) `{ token, snapshot }` |
| `POST` | `/api/queues/walk-in` | `staff`, `hospital_admin` | `{ patientName, patientPhone?, departmentId, doctorId?, priority? ('normal'|'urgent') }` | `201` Walk-in `{ token, snapshot }` |
| `POST` | `/api/queues/call-next` | `staff`, `hospital_admin` | `{ departmentId }` | `200` Completes current serving token, calls next waiting token, notifies top-2, returns `snapshot` |
| `PATCH` | `/api/queues/tokens/:id/status` | `staff`, `hospital_admin` | `{ action }` (`serving` \| `completed` \| `skipped` \| `recall` \| `cancelled`) | `200` Updated token + broadcasted `snapshot` |
| `PATCH` | `/api/queues/departments/:departmentId/pause` | `staff`, `hospital_admin` | Param: `departmentId` | `200` Toggles `queuePaused` & broadcasts snapshot |

#### E. Super Admin (`/api/super-admin`) — All routes require `protect` + `authorize('super_admin')`

| Method | Endpoint | Request Body / Query | Response Summary |
|---|---|---|---|
| `GET` | `/api/super-admin/overview` | — | `200` `{ stats, weeklyTrend, recentLogs }` |
| `GET` | `/api/super-admin/hospitals` | Query: `status?, search?` | `200` Hospitals with `departmentsCount`, `doctorsCount`, `appointmentsCount` |
| `PATCH` | `/api/super-admin/hospitals/:id/status` | `{ status ('approved'|'rejected'|'pending'), rejectionReason? }` | `200` Updated hospital + admin notification + `ActivityLog` |
| `GET` | `/api/super-admin/users` | Query filters | `200` List of platform users |
| `PATCH` | `/api/super-admin/users/:id/toggle` | Param: `id` | `200` Toggled user `isActive` flag |
| `GET` | `/api/super-admin/activity` | — | `200` Platform `ActivityLog` entries |

### 7.2 Authentication & Authorization
- **JWT Generation:** `generateToken(id)` signs tokens with `JWT_SECRET` and `expiresIn: '30d'`.
- **`protect` Middleware:** Extracts `Authorization: Bearer <token>`, verifies JWT, loads the `User` without `password` (populating `hospitalId`), and rejects deactivated accounts (`isActive === false`) with HTTP `403`.
- **`authorize(...roles)` Middleware:** Enforces role membership (`patient`, `staff`, `hospital_admin`, `super_admin`), returning HTTP `403` if unauthorized.
- **Socket.IO Auth (`utils/socket.js`):** Verifies optional `socket.handshake.auth.token` to auto-join `user:<id>`, `hospital:<hospitalId>`, and `super_admin` rooms while permitting anonymous listeners on public queue boards (`join_queue`).

---

## 8. DATABASE DEVELOPMENT

### 8.1 Database Setup
- **Connection:** Configured in `server/config/db.js` using `mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hackathon')` (default `.env.example` points to `mongodb://localhost:27017/smartq`).
- **Indexing Policies:**
  - `User.email`: `unique: true`
  - `Hospital.email`: `unique: true`
  - `Appointment.checkInCode`: `unique: true`
  - `Department`: Compound unique index `{ hospitalId: 1, name: 1 }`
  - `QueueToken`: Compound unique index `{ hospitalId: 1, departmentId: 1, queueDate: 1, tokenNumber: 1 }`

### 8.2 Schemas & Models (`server/models/`)

1. **`User`:** `name` (String, req), `email` (String, req, unique, lowercase, regex), `password` (String, req, min 6, bcrypt pre-save hook), `role` (`patient|staff|hospital_admin|super_admin`), `phone`, `avatar`, `hospitalId` (Ref `Hospital`), `departmentId` (Ref `Department`), `dateOfBirth`, `gender` (`''|Male|Female|Other`), `bloodGroup`, `address`, `emergencyContact`, `isActive` (Boolean, default `true`), `timestamps`.
2. **`Hospital`:** `name`, `email` (unique), `phone`, `address`, `city`, `state`, `type`, `description`, `registrationNumber`, `logo`, `adminId` (Ref `User`), `status` (`pending|approved|rejected`), `rejectionReason`, `operatingHours`, `avgConsultationMinutes` (Number, default `15`), `isOpen` (Boolean), `timestamps`.
3. **`Department`:** `hospitalId` (Ref `Hospital`, req), `name` (req), `code` (uppercase, default `'GEN'`), `description`, `floor`, `avgWaitMinutes` (default `15`), `isActive` (Boolean), `queuePaused` (Boolean, default `false`), `timestamps`.
4. **`Service`:** `hospitalId` (Ref `Hospital`, req), `departmentId` (Ref `Department`), `name` (req), `description`, `fee` (Number), `durationMinutes` (default `20`), `isActive` (Boolean), `timestamps`.
5. **`Doctor`:** `hospitalId`, `departmentId`, `name`, `email`, `phone`, `specialization`, `qualification`, `experienceYears`, `consultationFee`, `avgConsultationMinutes`, `availableDays` (`[String]`), `startTime`, `endTime`, `roomNumber`, `avatar`, `isAvailable` (Boolean), `timestamps`.
6. **`Appointment`:** `patientId` (Ref `User`), `hospitalId`, `departmentId`, `doctorId`, `serviceId` (Ref `Service`), `appointmentDate`, `timeSlot`, `reason`, `notes`, `status` (`scheduled|checked_in|in_queue|serving|completed|cancelled|no_show`), `checkInCode` (unique, req), `checkedInAt`, `tokenId` (Ref `QueueToken`), `timestamps`.
7. **`QueueToken`:** `tokenNumber`, `tokenCode`, `patientId`, `patientName`, `patientPhone`, `hospitalId`, `departmentId`, `doctorId`, `appointmentId`, `queueDate`, `status` (`waiting|serving|completed|skipped|cancelled`), `priority` (`normal|urgent`), `checkedInViaQR` (Boolean), `calledAt`, `completedAt`, `skippedAt`, `recallCount`, `timestamps`.
8. **`Notification`:** `userId` (Ref `User`, req), `title`, `message`, `type` (`queue_turn|queue_approaching|appointment|system`), `isRead` (Boolean), `metadata` (Mixed), `timestamps`.
9. **`ActivityLog`:** `actorId` (Ref `User`), `actorName`, `actorRole`, `action` (req), `entityType`, `entityId`, `details`, `timestamps`.

---

## 9. FRONT-END DEVELOPMENT

### 9.1 Component Hierarchy

```mermaid
flowchart TD
    App["App.jsx (AuthProvider -> SocketProvider -> BrowserRouter)"]
    App --> Pub["Public Pages: Landing, Login, Register, NotFound"]
    App --> Prot["ProtectedRoute (Role Guard)"]
    Prot --> DL["DashboardLayout (Navbar + Sidebar + ToastContainer)"]
    DL --> Shared["Profile.jsx"]
    DL --> Pat["Patient Pages: PatientDashboard, FindHospitals,<br/>HospitalBooking, PatientAppointments, LiveQueueTracker"]
    DL --> Stf["Staff Pages: StaffDashboard, StaffAppointments, StaffQRCheckIn"]
    DL --> HA["Hospital Admin Pages: HospitalAdminDashboard, DepartmentsServices,<br/>DoctorsStaffManagement, HospitalOperations, HospitalReports, HospitalSettings"]
    DL --> SA["Super Admin Pages: SuperAdminDashboard, ManageHospitals,<br/>ManageUsers, PlatformActivity"]

    Pat & Stf & HA & SA --> Prims["Shared UI Primitives:<br/>Card, Table, Modal, Button, Input, Select, Textarea,<br/>Badge, StatCard, SearchBar, Pagination, ConfirmDialog,<br/>EmptyState, Loader, QRCodeTicket, SimpleChart"]
```

- **State Management:** Global authentication state in `AuthContext` (`user`, `loading`, `login`, `register`, `registerHospital`, `refreshProfile`, `logout`); global real-time socket & notifications state in `SocketContext` (`socket`, `connected`, `notifications`, `unreadCount`, `toasts`, `addToast`, `markAllRead`). Local component state (`useState`/`useEffect`) handles form inputs, filters, pagination, and real-time queue snapshots.

### 9.2 API Integration & Client-Side Routes
- **Axios (`client/src/services/api.js`):** Automatically attaches `Bearer <token>` from `localStorage` on every request; clears stored auth credentials on non-login `401` responses; exports `getRoleHomePath(role)` and `formatAssetUrl(path)`.
- **Client Routes (`client/src/App.jsx`):**
  - Public: `/`, `/login`, `/register`
  - Shared Authenticated: `/dashboard` (role redirect), `/profile`
  - Patient (`allowedRoles={['patient']}`): `/patient/dashboard`, `/patient/hospitals`, `/patient/hospitals/:id`, `/patient/appointments`, `/patient/queue`
  - Staff (`allowedRoles={['staff']}`): `/staff/dashboard`, `/staff/appointments`, `/staff/checkin`
  - Hospital Admin (`allowedRoles={['hospital_admin']}`): `/hospital-admin/dashboard`, `/hospital-admin/departments`, `/hospital-admin/team`, `/hospital-admin/operations`, `/hospital-admin/reports`, `/hospital-admin/settings`
  - Super Admin (`allowedRoles={['super_admin']}`): `/super-admin/dashboard`, `/super-admin/hospitals`, `/super-admin/users`, `/super-admin/activity`

---

## 10. SCREENSHOTS & DEMO

### Application Screenshots
> *Capture and insert screenshots from the running SmartQ application (`http://localhost:5173`) before final submission:*

1. **Landing & Login Portal** (`/` and `/login`) — *[Insert screenshot showing role demo quick-fill & SmartQ branding]*
2. **Patient Hospital Discovery & Booking** (`/patient/hospitals` & `/patient/hospitals/:id`) — *[Insert screenshot]*
3. **Patient QR Code Ticket & Live Queue Tracker** (`/patient/appointments` & `/patient/queue`) — *[Insert screenshot]*
4. **Staff Queue Desk & QR Check-In** (`/staff/dashboard` & `/staff/checkin`) — *[Insert screenshot]*
5. **Hospital Admin Operations & Reports** (`/hospital-admin/dashboard` & `/hospital-admin/reports`) — *[Insert screenshot]*
6. **Super Admin Approval & Platform Activity** (`/super-admin/dashboard` & `/super-admin/hospitals`) — *[Insert screenshot]*

### Demo Link
- **Live Application / Video Walkthrough URL:** `[Insert Deployed App URL or Demo Video Link here]`

---

## 11. FUTURE ENHANCEMENTS

1. **SMS, WhatsApp & Email Alerts:** Integrate Twilio / SendGrid so patients receive queue-approaching alerts even without keeping the web app open.
2. **ML-Based Dynamic Wait-Time Prediction:** Train a regression model on historical `calledAt` / `completedAt` timestamps per doctor and time-of-day instead of static `avgWaitMinutes`.
3. **Hardware Camera QR Scanner & Kiosk Mode:** Add browser WebRTC camera QR scanning (`html5-qrcode`) for reception desks and a fullscreen TV lobby display mode (`/display/:hospitalId`).
4. **Telemedicine & Online Payments:** Integrate consultation fee checkout (Razorpay/Stripe) and video consultation links for remote follow-ups.
5. **Multi-Node Real-Time Scaling & Automated Tests:** Add `@socket.io/redis-adapter` for horizontal backend scaling and automated Jest/Supertest + Vitest test suites.
