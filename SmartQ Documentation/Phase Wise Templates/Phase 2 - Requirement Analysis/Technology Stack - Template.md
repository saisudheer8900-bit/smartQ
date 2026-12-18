# Project Design Phase-II — Technology Stack (Architecture & Stack)

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 4 Marks |

---

## Technical Architecture Overview

SmartQ is built on the **MERN Stack (MongoDB, Express.js, React.js, Node.js)** augmented with **Socket.IO** for bi-directional real-time queue synchronization and **QRCode** generation for contactless patient check-in.

```mermaid
flowchart TB
    subgraph Client ["Client Tier (Browser / Vite + React 18)"]
        UI["React Pages & Reusable UI Components<br/>(Tailwind CSS, Lucide Icons, QRCode)"]
        CTX["AuthContext & SocketContext"]
        AX["Axios API Client (api.js)<br/>JWT Bearer Interceptor"]
        SIO_C["Socket.IO Client"]
        UI --> CTX
        CTX --> AX
        CTX --> SIO_C
    end

    subgraph Server ["Application Tier (Local / Cloud Node.js + Express)"]
        MW["Middleware Layer<br/>(CORS, JSON Parser, Multer, JWT protect/authorize, Error Handler)"]
        RT["REST API Routes<br/>(/api/auth, /api/hospitals, /api/appointments, /api/queues, /api/super-admin)"]
        CTRL["MVC Controllers & Queue Engine<br/>(queueHelper.js, activityLogger.js, generateToken.js)"]
        SIO_S["Socket.IO Server<br/>(Rooms: user, hospital, queue, super_admin)"]
        FS["Local File Storage (/uploads)"]
        MW --> RT --> CTRL
        CTRL --> SIO_S
        MW --> FS
    end

    subgraph Data ["Data Tier (MongoDB + Mongoose ODM)"]
        DB[("MongoDB Database (smartq)<br/>Users, Hospitals, Departments, Doctors,<br/>Services, Appointments, QueueTokens,<br/>Notifications, ActivityLogs")]
    end

    AX <-->|"HTTPS / REST JSON"| MW
    SIO_C <-->|"WebSocket / Polling"| SIO_S
    CTRL <-->|"Mongoose Queries & Indexes"| DB
```

---

## Table 1: Components & Technologies

| S.No | Component | Description | Technology |
|---|---|---|---|
| 1 | **User Interface** | Responsive single-page web application with role-specific portals (Landing, Auth, Patient, Staff, Hospital Admin, Super Admin) | React 18.2, React Router DOM 6.22, Tailwind CSS 3.4, Lucide React, Vite 5.2 |
| 2 | **Application Logic-1 (Core REST API)** | Authentication, RBAC, hospital onboarding, appointment scheduling, QR check-in, and platform governance | Node.js (v26.x / ES Modules), Express.js 4.19 |
| 3 | **Application Logic-2 (Real-Time Queue & Notifications)** | Live queue snapshot computation, urgent-first priority sorting, sequential token numbering, and instant push updates | Socket.IO 4.8.4 (Server & Client), `queueHelper.js` |
| 4 | **Application Logic-3 (QR Ticket Generation)** | Client-side QR code rendering for `checkInCode` tickets and staff check-in verification | `qrcode` 1.5.4, `crypto` (Node built-in) |
| 5 | **Database** | Document-oriented NoSQL database storing multi-tenant hospital, user, appointment, token, notification, and audit log data | MongoDB with Mongoose ODM 8.3.1 |
| 6 | **Cloud Database (Optional Deployment)** | Managed cloud MongoDB cluster configurable via `MONGO_URI` environment variable | MongoDB Atlas (via `MONGO_URI`) |
| 7 | **File Storage** | Storage for uploaded hospital logos and user/doctor profile avatars (`5 MB` limit, image MIME validation) | Local Filesystem (`server/uploads`) via Multer 1.4.5-lts.1 |
| 8 | **External API-1 / HTTP Client** | Frontend HTTP client with request/response interceptors for automatic JWT attachment and 401 cleanup | Axios 1.6.8 |
| 9 | **Machine Learning Model** | Not applicable in current MVP (Wait-time estimation uses deterministic department `avgWaitMinutes` multiplier) | Deterministic Formula (`(idx + servingOffset) * avgWaitMinutes`) |
| 10 | **Infrastructure (Server / Cloud)** | Local development & production-ready Node/Vite setup (`PORT=5000`, Vite dev/build `dist/`) | Local Node.js Server / Vite Dev Server (Deployable to Render, Railway, AWS, or Vercel) |

---

## Table 2: Application Characteristics

| S.No | Characteristics | Description | Technology |
|---|---|---|---|
| 1 | **Open-Source Frameworks** | Full-stack open-source JavaScript ecosystem across frontend, backend, database ODM, and real-time messaging | React 18, Express.js 4, Mongoose 8, Tailwind CSS 3, Socket.IO 4, Vite 5 |
| 2 | **Security Implementations** | Password hashing, stateless token authentication, role-based access control, active account enforcement, CORS, and strict upload filtering | `bcryptjs` (10-round salt), `jsonwebtoken` (JWT Bearer), `protect` & `authorize` middleware, Multer file filter |
| 3 | **Scalable Architecture** | 3-tier decoupled client-server-database architecture with modular MVC backend and hospital-scoped multi-tenant schemas | React SPA + Express REST/Socket.IO API + MongoDB (`hospitalId` tenant scoping & compound indexes) |
| 4 | **Availability** | Persistent HTTP + WebSocket server with automatic polling fallback and automated database seeding (`seedDatabase()`) on startup | Socket.IO (`websocket`, `polling`), Mongoose connection lifecycle & startup seeding |
| 5 | **Performance** | Parallelized DB aggregations (`Promise.all`), `.lean()` read queries, targeted Socket.IO rooms (no global broadcasts), and Vite asset bundling | `Promise.all`, Mongoose `.lean()`, Socket.IO room scoping, Vite build minification |
