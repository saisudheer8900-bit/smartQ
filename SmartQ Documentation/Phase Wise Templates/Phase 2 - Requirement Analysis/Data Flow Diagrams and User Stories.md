# Project Design Phase-II — Data Flow Diagram & User Stories

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 4 Marks |

---

## 1. Data Flow Diagrams (DFD)

A Data Flow Diagram (DFD) visually represents how information enters, moves through, transforms within, and is stored by the **SmartQ** system.

### 1.1 DFD Level 0 (Context Diagram)

```mermaid
flowchart LR
    P["Patient"] -->|"Register/Login, Search Hospitals,<br/>Book/Reschedule/Cancel Appointment,<br/>Join Queue, QR Check-In"| SQ(("0.0<br/>SmartQ<br/>Healthcare Queue<br/>& Appointment<br/>System"))
    SQ -->|"JWT Auth, QR Ticket, Digital Token,<br/>Live Queue Position & ETA,<br/>Real-Time Notifications"| P

    S["Hospital Staff"] -->|"QR Check-In Scan, Walk-In Token,<br/>Call Next, Skip/Recall, Pause Queue"| SQ
    SQ -->|"Live Department Queue Snapshots,<br/>Appointment List, Check-In Status"| S

    HA["Hospital Admin"] -->|"Hospital Registration, Dept/Doctor/<br/>Service/Staff CRUD, Settings"| SQ
    SQ -->|"Hospital Dashboard Metrics,<br/>Operations Overview, Reports"| HA

    SA["Super Admin"] -->|"Approve/Reject Hospitals,<br/>Toggle User Active Status"| SQ
    SQ -->|"Platform Overview, Weekly Trends,<br/>Activity Audit Logs"| SA
```

### 1.2 DFD Level 1 (Simplified Core Processes)

```mermaid
flowchart TD
    P["Patient"] --> P1(("1.0<br/>Auth & Profile<br/>Management"))
    HA["Hospital Admin"] --> P1
    P1 <--> D1[("Users &<br/>Hospitals DB")]

    P --> P2(("2.0<br/>Hospital &<br/>Doctor Discovery"))
    P2 <--> D2[("Hospitals, Depts,<br/>Doctors, Services")]

    P --> P3(("3.0<br/>Appointment<br/>Booking & QR<br/>Check-In"))
    S["Hospital Staff"] --> P3
    P3 <--> D3[("Appointments DB")]

    P3 --> P4(("4.0<br/>Live Queue &<br/>Token Engine"))
    S --> P4
    P --> P4
    P4 <--> D4[("QueueTokens DB")]
    P4 -->|"Socket.IO Events<br/>(queue_updated)"| P
    P4 -->|"Socket.IO Events<br/>(hospital_queue_updated)"| S

    P4 --> P5(("5.0<br/>Notifications &<br/>Activity Logging"))
    SA["Super Admin"] --> P6(("6.0<br/>Governance &<br/>Analytics"))
    P6 <--> D1
    P6 <--> D5[("ActivityLogs &<br/>Notifications DB")]
    P5 <--> D5
```

---

## 2. User Stories

| User Type | Functional Requirement (Epic) | User Story Number | User Story / Task | Acceptance Criteria | Priority | Release |
|---|---|---|---|---|---|---|
| **Patient** | Registration & Login | USN-1 | As a patient, I can register with my name, email, password, phone, gender, blood group, DOB, and address. | Account is created with hashed password, JWT is returned, and I am redirected to `/patient/dashboard`. | High | Sprint-1 |
| **Patient** | Authentication | USN-2 | As a registered user, I can log in using email and password and stay signed in across reloads. | JWT token stored in `localStorage` is validated via `GET /api/auth/me` and routes me to my role dashboard. | High | Sprint-1 |
| **Hospital Admin** | Hospital Onboarding | USN-3 | As a hospital admin, I can register my hospital with details and upload a logo image. | Hospital is created in `pending` state, logo saved under `/uploads`, and awaits Super Admin approval. | High | Sprint-1 |
| **Super Admin** | Hospital Governance | USN-4 | As a super admin, I can view all hospitals and approve or reject pending hospital registrations. | Updating status to `approved` activates the hospital for public discovery and notifies the hospital admin. | High | Sprint-1 |
| **Patient** | Hospital Discovery | USN-5 | As a patient, I can search approved hospitals by name, city, or type and view departments, doctors, fees, and current queue wait. | Only `approved` hospitals appear in `/patient/hospitals`, showing live `waitingCount` and `avgWaitMinutes`. | High | Sprint-2 |
| **Patient** | Appointment Booking | USN-6 | As a patient, I can book an appointment by selecting department, doctor, optional service, date, and time slot (and optionally join today's queue immediately). | Appointment gets a unique `checkInCode` (`SQ-<DEPT>-...`), QR ticket is generated, and notification is sent. | High | Sprint-2 |
| **Patient** | Appointment Management | USN-7 | As a patient, I can view, reschedule, or cancel my appointments. | Cancelling updates status to `cancelled` and cancels any linked waiting/skipped `QueueToken`. | Medium | Sprint-2 |
| **Patient / Staff** | QR Check-In | USN-8 | As a patient or hospital staff member, I can check in using the appointment's `checkInCode` to receive a digital queue token. | System validates hospital/patient ownership, issues sequential token (`CARD-001`), and emits `queue_updated`. | High | Sprint-2 |
| **Patient** | Live Queue Tracking | USN-9 | As a patient, I can join a department's live queue and track the currently serving token, my queue position, and estimated wait time in real time. | Socket.IO room `queue:<hospitalId>:<departmentId>` pushes live snapshots without page refresh. | High | Sprint-2 |
| **Hospital Staff** | Queue Desk Operations | USN-10 | As hospital staff, I can issue walk-in tokens (normal/urgent), call the next patient, skip/recall/complete/cancel tokens, and pause/resume a department queue. | Urgent tokens move ahead of normal tokens; calling next completes current serving token and alerts top 2 waiting patients. | High | Sprint-3 |
| **Hospital Admin** | Hospital Configuration & Reports | USN-11 | As a hospital admin, I can manage departments, doctors, services, staff accounts, hospital settings, and view operational reports. | CRUD endpoints enforce `hospital_admin` role and scope all changes to the admin's `hospitalId`. | High | Sprint-3 |
| **Super Admin** | User & Audit Management | USN-12 | As a super admin, I can view platform KPIs, 7-day trends, activate/deactivate users, and inspect `ActivityLog` records. | Deactivated users receive HTTP 403 on login/protected requests; actions are logged in `ActivityLog`. | Medium | Sprint-3 |
