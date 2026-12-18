# Project Design Phase — Solution Architecture

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 4 Marks |

---

## Overview

SmartQ's Solution Architecture bridges outpatient healthcare operational challenges with a modular, real-time **3-Tier MERN + WebSocket** software system. It defines clear boundaries between presentation, API routing, role-based security, business/queue orchestration logic, real-time event broadcasting, and persistent MongoDB storage.

---

## Solution Architecture & Data Flow Diagram

```mermaid
flowchart TB
    subgraph Users ["User Personas & Portals (React 18 + Tailwind CSS)"]
        U1["Patient Portal<br/>FindHospitals, HospitalBooking,<br/>PatientAppointments, LiveQueueTracker"]
        U2["Staff Portal<br/>StaffDashboard, StaffAppointments,<br/>StaffQRCheckIn"]
        U3["Hospital Admin Portal<br/>Departments, Doctors/Staff,<br/>Operations, Reports, Settings"]
        U4["Super Admin Portal<br/>ManageHospitals, ManageUsers,<br/>PlatformActivity"]
    end

    subgraph ClientCore ["Frontend Infrastructure (Vite SPA)"]
        Router["React Router v6 + ProtectedRoute"]
        AuthCtx["AuthContext (JWT + /auth/me)"]
        SockCtx["SocketContext (Socket.IO + Toasts)"]
        Axios["Axios Instance (Bearer Header Interceptor)"]
    end

    subgraph Backend ["Express.js REST & Socket.IO Server (Node.js)"]
        CorsJson["CORS + JSON/URL-Encoded Middleware"]
        Multer["Multer Upload Middleware (/uploads)"]
        AuthMW["JWT protect & authorize(roles)"]

        subgraph RoutesControllers ["Routes & MVC Controllers"]
            R1["authRoutes -> authController"]
            R2["hospitalRoutes -> hospitalController"]
            R3["appointmentRoutes -> appointmentController"]
            R4["queueRoutes -> queueController"]
            R5["superAdminRoutes -> superAdminController"]
        end

        subgraph Helpers ["Core Services & Helpers"]
            QH["queueHelper.js<br/>(Snapshot, Priority Sort, Token Gen,<br/>Approaching Alerts, Broadcasts)"]
            SIO["socket.js<br/>(Socket.IO Rooms: user, hospital, queue)"]
            ACT["activityLogger.js<br/>(Audit Trail Writer)"]
            TOK["generateToken.js (JWT Signer)"]
        end
    end

    subgraph Storage ["Persistence & Static Assets"]
        Mongo[("MongoDB (Mongoose ODM)<br/>User, Hospital, Department, Doctor,<br/>Service, Appointment, QueueToken,<br/>Notification, ActivityLog")]
        Disk["Local Disk (/server/uploads)<br/>Hospital Logos & Avatars"]
    end

    Users --> Router
    Router --> AuthCtx
    Router --> SockCtx
    AuthCtx --> Axios
    Axios <-->|"REST API (/api/*)"| CorsJson
    SockCtx <-->|"WebSocket / Polling"| SIO
    CorsJson --> AuthMW --> RoutesControllers
    CorsJson --> Multer --> Disk
    RoutesControllers --> Helpers
    Helpers --> Mongo
    RoutesControllers --> Mongo
    QH --> SIO
```

---

## Key Architectural Workflows

### 1. Appointment Booking & QR Check-In Flow
1. Patient browses approved hospitals (`GET /api/hospitals`) and selects a department, doctor, date, and time slot (`POST /api/appointments`).
2. `appointmentController` generates a unique `checkInCode` (`SQ-<DEPT>-<HEX><NUM>`) and optionally creates a `QueueToken` immediately if `joinQueueNow` is true for today.
3. On arrival, either the patient or hospital staff submits the `checkInCode` to `POST /api/appointments/qr-checkin`.
4. Backend validates hospital/patient ownership, issues the next sequential department `QueueToken` (e.g., `CARD-001`), transitions appointment status to `in_queue`, logs activity, and emits `queue_updated` and `hospital_queue_updated`.

### 2. Real-Time Queue & Priority Dispatch Flow
1. `getDepartmentQueueSnapshot` sorts `waiting` tokens with `urgent` priority first, then ascending `tokenNumber`, computing `queuePosition` and `estimatedWaitMinutes = (idx + (serving ? 1 : 0)) * avgWaitMinutes`.
2. When staff clicks **Call Next** (`POST /api/queues/call-next`), any currently `serving` token is completed, the top waiting token becomes `serving`, a `queue_turn` notification is pushed to `user:<patientId>`, and `notifyApproachingPatients` alerts the next 2 waiting patients.
3. All connected clients in `queue:<hospitalId>:<departmentId>` and `hospital:<hospitalId>` receive the updated snapshot instantly via Socket.IO.
