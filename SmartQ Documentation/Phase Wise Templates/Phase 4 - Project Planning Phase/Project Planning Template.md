# Project Planning Phase — Project Planning Template (Product Backlog, Sprint Planning, Stories & Story Points)

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 5 Marks |

---

## 1. Product Backlog, Sprint Schedule, and Estimation (4 Marks)

| Sprint | Functional Requirement (Epic) | User Story Number | User Story / Task | Story Points | Priority | Team Members |
|---|---|---|---|---|---|---|
| **Sprint-1** | Foundation & Auth | USN-1 | Patient registration with profile fields, `bcryptjs` password hashing, and JWT issuance (`/api/auth/register`) | 3 | High | [Assign Member] |
| **Sprint-1** | Foundation & Auth | USN-2 | Login, session persistence (`/api/auth/me`), profile/avatar updates, and role-based redirects | 3 | High | [Assign Member] |
| **Sprint-1** | Hospital Onboarding | USN-3 | Hospital & Admin registration with Multer logo upload (`/api/auth/register-hospital`) | 3 | High | [Assign Member] |
| **Sprint-1** | Super Admin Governance | USN-4 | Super Admin hospital approval/rejection workflow and user active-status toggle | 3 | High | [Assign Member] |
| **Sprint-1** | DB & Seeding | USN-5 | Design 9 Mongoose schemas, compound indexes, and automatic `seedDatabase()` demo dataset | 3 | High | [Assign Member] |
| **Sprint-2** | Patient Discovery | USN-6 | Public hospital search by city/type/keyword and hospital details with live dept wait times | 3 | High | [Assign Member] |
| **Sprint-2** | Appointment Lifecycle | USN-7 | Book appointment with `checkInCode`, QR code ticket (`QRCodeTicket.jsx`), reschedule, and cancel | 5 | High | [Assign Member] |
| **Sprint-2** | QR Check-In | USN-8 | Patient & Staff QR check-in (`/api/appointments/qr-checkin`) converting bookings to `QueueToken` | 3 | High | [Assign Member] |
| **Sprint-2** | Live Queue Engine | USN-9 | Join live queue (`/api/queues/join`), live queue tracker UI, and Socket.IO room broadcasts | 5 | High | [Assign Member] |
| **Sprint-3** | Staff Queue Console | USN-10 | Walk-in tokens (`normal`/`urgent`), Call Next, Skip, Recall, Complete, Cancel, and Pause Queue | 5 | High | [Assign Member] |
| **Sprint-3** | Real-Time Alerts | USN-11 | Persisted `Notification` records, top-2 approaching-turn alerts, navbar bell, and toast notifications | 3 | Medium | [Assign Member] |
| **Sprint-3** | Hospital Admin Portal | USN-12 | Departments, Doctors, Services, Staff CRUD, Hospital Operations, Reports, and Settings pages | 5 | High | [Assign Member] |
| **Sprint-4** | Super Admin Analytics | USN-13 | Platform KPIs, 7-day trend chart (`SimpleChart.jsx`), and `ActivityLog` audit viewer | 3 | Medium | [Assign Member] |
| **Sprint-4** | UI Polish & Testing | USN-14 | Reusable UI component library (`Table`, `Modal`, `Pagination`, `ConfirmDialog`), production Vite build, and UAT execution | 3 | Medium | [Assign Member] |

**Total Estimated Story Points:** `50`

---

## 2. Project Tracker, Velocity & Burndown Chart (4 Marks)

| Sprint | Total Story Points | Duration | Sprint Start Date | Sprint End Date (Planned) | Story Points Completed (as on Planned End Date) | Sprint Release Date (Actual) |
|---|---|---|---|---|---|---|
| **Sprint-1** | 15 | 6 Days | [Start Date S1] | [End Date S1] | 15 | [Actual Date S1] |
| **Sprint-2** | 16 | 6 Days | [Start Date S2] | [End Date S2] | 16 | [Actual Date S2] |
| **Sprint-3** | 13 | 6 Days | [Start Date S3] | [End Date S3] | 13 | [Actual Date S3] |
| **Sprint-4** | 6 | 4 Days | [Start Date S4] | [End Date S4] | 6 | [Actual Date S4] |

---

## 3. Velocity Calculation

Using the project sprint tracking formula:
- **Total Story Points:** `50` across `4` sprints (`22` total planned days).
- **Average Velocity per Sprint:** $50 / 4 = 12.5\text{ story points/sprint}$.
- **Average Velocity per Day:** $50 / 22 \approx 2.27\text{ story points/day}$.
- **Sprint-1 Reference Velocity (6-day sprint, 15 points):** $15 / 6 = 2.50\text{ story points/day}$.

---

## 4. Sprint Release Burndown Chart

```mermaid
xychart-beta
    title "SmartQ Release Burndown (Remaining Story Points)"
    x-axis ["Start", "Sprint 1", "Sprint 2", "Sprint 3", "Sprint 4"]
    y-axis "Remaining Story Points" 0 --> 55
    line "Planned Remaining" [50, 35, 19, 6, 0]
    bar "Actual Remaining" [50, 35, 19, 6, 0]
```
