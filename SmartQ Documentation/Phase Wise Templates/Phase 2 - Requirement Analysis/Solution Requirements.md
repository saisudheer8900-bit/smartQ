# Project Design Phase-II — Solution Requirements (Functional & Non-Functional)

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 4 Marks |

---

## 1. Functional Requirements

Following are the functional requirements of the proposed **SmartQ** solution:

| FR No. | Functional Requirement (Epic) | Sub Requirement (Story / Sub-Task) |
|---|---|---|
| **FR-1** | **User & Hospital Registration** | Patient registration via form (`/api/auth/register`) / Hospital & Admin registration with logo upload (`/api/auth/register-hospital`) |
| **FR-2** | **Authentication & Profile Management** | Email/password JWT login (`/api/auth/login`) / Session verification (`/api/auth/me`) / Profile & avatar update (`/api/auth/profile`) / Role-based portal redirection |
| **FR-3** | **Hospital Discovery & Details** | Search and filter approved hospitals by name, city, and type (`/api/hospitals`) / View hospital departments, doctors, services, and live queue wait times (`/api/hospitals/:id`) |
| **FR-4** | **Appointment Lifecycle & QR Check-In** | Book appointment with optional immediate queue join / Generate unique `checkInCode` & QR ticket / View patient & hospital appointments / Reschedule or cancel / QR code check-in (`/api/appointments/qr-checkin`) |
| **FR-5** | **Real-Time Queue & Token Engine** | Join live department queue (`/api/queues/join`) / Issue walk-in tokens with `normal` or `urgent` priority (`/api/queues/walk-in`) / Call Next Patient (`/api/queues/call-next`) / Skip, Recall, Complete, or Cancel tokens / Pause & resume department queues / Real-time Socket.IO broadcasts |
| **FR-6** | **Real-Time Notifications** | Persist `Notification` records on booking, token generation, turn-called (`queue_turn`), approaching-turn top-2 alert (`queue_approaching`), and hospital approval / Fetch & mark notifications read |
| **FR-7** | **Hospital Admin Management & Reports** | Hospital dashboard KPIs / Department CRUD / Doctor CRUD with optional avatar upload / Service CRUD / Staff creation, status toggle & deletion / Operational reports & settings |
| **FR-8** | **Super Admin Platform Governance** | Platform overview & 7-day trend metrics / Approve or reject pending hospitals / Manage platform users & active status toggles / View system-wide `ActivityLog` audit history |

---

## 2. Non-Functional Requirements

Following are the non-functional requirements of the proposed **SmartQ** solution:

| NFR No. | Non-Functional Requirement | Description |
|---|---|---|
| **NFR-1** | **Usability** | Responsive Tailwind CSS dashboard layout (`DashboardLayout`) with mobile drawer sidebar, clear status badges, toast alerts, confirmation dialogs, and role-tailored navigation. |
| **NFR-2** | **Security** | Passwords hashed with `bcryptjs` (salt rounds = 10); stateless JWT authentication (`Bearer` token); role-based `authorize(...)` middleware; active-user check (`isActive`); file upload type/size validation (`5 MB`, image formats only); Mongoose validation and centralized error sanitization. |
| **NFR-3** | **Reliability** | Compound unique index on `QueueToken` (`hospitalId`, `departmentId`, `queueDate`, `tokenNumber`) and `Department` (`hospitalId`, `name`) to prevent duplicate token numbers or departments; centralized Express error middleware handling `CastError`, `ValidationError`, duplicate keys (`11000`), and JWT errors. |
| **NFR-4** | **Performance** | Parallel database queries via `Promise.all(...)`, lean MongoDB reads (`.lean()`), Socket.IO room-scoped broadcasts (`queue:<hospitalId>:<departmentId>`, `hospital:<hospitalId>`, `user:<userId>`) to avoid unnecessary polling, and Vite production bundling. |
| **NFR-5** | **Availability** | Express + HTTP server with Socket.IO WebSocket and polling fallback transport (`transports: ['websocket', 'polling']`), plus automatic initial database seeding (`seedDatabase()`) on fresh deployments. |
| **NFR-6** | **Scalability** | Stateless REST API with JWT tokens, multi-tenant `hospitalId` scoping across models (`Department`, `Doctor`, `Service`, `Appointment`, `QueueToken`), and modular MVC separation (Models, Controllers, Routes, Middleware, React Context/Pages). |
