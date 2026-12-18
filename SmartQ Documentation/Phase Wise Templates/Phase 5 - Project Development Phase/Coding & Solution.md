# Phase 5 — Coding & Solution

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 5 Marks |

---

## Overview

This document summarizes the implemented **SmartQ** codebase in `StarterPack/smartq`, detailing its technology stack, implemented features, pending items, setup instructions, and code quality verification.

---

## Solution Summary

| Field | Details |
|---|---|
| **Repository Link / URL** | [Paste your GitHub / GitLab or hosted link here] |
| **Programming Language(s)** | JavaScript (ES Modules across Node.js backend and React frontend), HTML5, CSS3 |
| **Framework(s) Used** | React 18.2, Vite 5.2, Tailwind CSS 3.4, React Router DOM 6.22, Node.js, Express.js 4.19, Mongoose 8.3.1, Socket.IO 4.8.4 |
| **Key Features Implemented** | - Multi-role JWT authentication & RBAC (`patient`, `staff`, `hospital_admin`, `super_admin`)<br>- Hospital onboarding with logo upload & Super Admin approval/rejection workflow<br>- Public hospital discovery with city/type/search filters & live wait summaries<br>- Appointment booking, reschedule, cancel & unique `checkInCode` QR tickets (`QRCodeTicket.jsx`)<br>- Patient & Staff QR check-in converting appointments to sequential `QueueToken` records<br>- Live department queue board with Socket.IO real-time sync (`queue_updated`, `hospital_queue_updated`)<br>- Staff desk console: Walk-in tokens (`normal`/`urgent`), Call Next, Skip, Recall, Complete, Cancel, Pause/Resume queue<br>- Automated approaching-turn & turn-called in-app notifications (`Notification`)<br>- Hospital Admin CRUD for Departments, Doctors, Services, Staff, Operations, Reports & Settings<br>- Super Admin dashboard, 7-day trend chart, user activation toggle & `ActivityLog` audit viewer<br>- Automatic initial demo database seeding (`seedDatabase()`) |
| **Pending / Incomplete Features** | - External SMS / WhatsApp / Email notification gateway integration (currently in-app real-time notifications)<br>- Automated unit/integration test suite (Jest / Supertest / Vitest) in `package.json`<br>- Unused boilerplate file `server/models/Example.js` cleanup |
| **Setup / Run Instructions** | 1. Ensure MongoDB is running locally (`mongodb://localhost:27017/smartq`) or set `MONGO_URI` in `StarterPack/smartq/server/.env`.<br>2. Backend: `cd StarterPack/smartq/server` -> `npm install` -> `npm run dev` (runs on port `5000` and auto-seeds demo data if `Users` collection is empty).<br>3. Frontend: `cd StarterPack/smartq/client` -> `npm install` -> `npm run dev` (runs Vite dev server pointing to `VITE_API_URL=http://localhost:5000/api`).<br>4. Production client build: `npm run build` in `client/` generates `client/dist/`. |

---

## Code Quality Checklist

| S.No | Criteria | Status (Yes / No) |
|---|---|---|
| 1 | Code is modular and organized into functions / classes | Yes |
| 2 | Meaningful variable and function names are used | Yes |
| 3 | Code includes comments / documentation where necessary | Yes |
| 4 | Error handling is implemented for critical operations | Yes |
| 5 | The application runs without critical errors | [Verify locally with MongoDB running] |
| 6 | Code is committed to a version control repository | [Confirm after git push] |

---

## Additional Notes / Comments

- Demo accounts seeded automatically by `server/utils/seedData.js` (also pre-filled on `Login.jsx` via quick-fill buttons):
  - **Patient:** `patient@smartq.com` / `Password@123`
  - **Hospital Staff:** `staff@sunrise.com` / `Password@123`
  - **Hospital Admin:** `admin@sunrise.com` / `Password@123`
  - **Super Admin:** `superadmin@smartq.com` / `Password@123`
