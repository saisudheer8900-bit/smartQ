# Phase 5 — No. of Functional Features Included in the Solution

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 5 Marks |

---

## Functional Features Overview

This document lists all functional features implemented in **SmartQ** (`StarterPack/smartq`), their responsible modules/components, current implementation status, and contribution to the complete solution.

| S.No | Feature Name | Feature Description | Module / Component | Status (Done / In Progress / Pending) | Marks Contribution |
|---|---|---|---|---|---|
| **1** | **Role-Based Authentication & Profile** | Patient registration, JWT login, session persistence (`/api/auth/me`), avatar upload, profile edit, and role portal redirects | `authController.js`, `authMiddleware.js`, `AuthContext.jsx`, `Login.jsx`, `Register.jsx`, `Profile.jsx` | Done | 0.5 |
| **2** | **Hospital Onboarding & Logo Upload** | Hospitals register with admin credentials and logo image (`Multer`) entering `pending` approval queue | `authController.js` (`registerHospital`), `uploadMiddleware.js`, `Register.jsx` | Done | 0.5 |
| **3** | **Approved Hospital Discovery** | Patients search/filter approved hospitals by city, type, or keyword and inspect departments, doctors, fees, and live wait times | `hospitalController.js`, `FindHospitals.jsx`, `HospitalBooking.jsx` | Done | 0.5 |
| **4** | **Appointment Booking & Lifecycle** | Book appointments with slot/doctor selection, optional immediate queue join, reschedule, and cancel with linked token cancellation | `appointmentController.js`, `Appointment.js`, `HospitalBooking.jsx`, `PatientAppointments.jsx` | Done | 0.75 |
| **5** | **QR Code Ticket & Check-In** | Unique `checkInCode` (`SQ-<DEPT>-...`), scannable QR display, and Patient/Staff QR check-in converting bookings to `QueueToken` | `QRCodeTicket.jsx`, `StaffQRCheckIn.jsx`, `appointmentController.js` (`qrCheckIn`) | Done | 0.75 |
| **6** | **Real-Time Live Queue Engine** | Sequential department tokens (`CARD-001`), urgent-first sorting, ETA calculation, and room-scoped Socket.IO live sync | `queueController.js`, `queueHelper.js`, `socket.js`, `SocketContext.jsx`, `LiveQueueTracker.jsx` | Done | 0.75 |
| **7** | **Staff Queue Desk Controls** | Issue walk-in tokens (`normal`/`urgent`), Call Next Patient, Skip, Recall, Complete, Cancel, and Pause/Resume department queues | `queueController.js`, `StaffDashboard.jsx`, `StaffAppointments.jsx` | Done | 0.5 |
| **8** | **Real-Time Notifications & Audit Logs** | Top-2 approaching-turn & turn-called notifications, navbar bell/toast alerts, plus Hospital Admin CRUD/Reports & Super Admin governance | `Notification.js`, `ActivityLog.js`, `HospitalAdmin*`, `SuperAdmin*` | Done | 0.75 |

---

## Feature Summary

| Metric | Count / Value |
|---|---|
| **Total Features Planned** | 8 Core Feature Groups (across 35+ API endpoints & 18 role pages) |
| **Total Features Implemented** | 8 Core Feature Groups |
| **Core / Must-Have Features** | 7 (Auth, Discovery, Booking, QR Check-In, Live Queue, Staff Desk, Hospital Admin CRUD) |
| **Additional / Nice-to-Have Features** | 1 (Real-Time Top-2 Approaching Alerts, Weekly Trend Charts & Platform Activity Audit) |
| **Features Tested & Verified** | Pending formal UAT execution in Phase 6 (`User Acceptance Testing FSD`) |

---

## Feature Category Breakdown

| S.No | Category | Features in Category | Example Features |
|---|---|---|---|
| **1** | **User Interface (UI)** | 5 | Landing page, role-specific dashboards (`DashboardLayout`), `QRCodeTicket`, `SimpleChart`, `ToastContainer` |
| **2** | **Backend / Logic** | 5 | Urgent-first queue sorting, sequential token generator, ETA formula, QR check-in validator, role authorization |
| **3** | **Database / Storage** | 3 | 9 Mongoose schemas (`User`, `Hospital`, `Department`, `Doctor`, `Service`, `Appointment`, `QueueToken`, `Notification`, `ActivityLog`), compound unique indexes, Multer `/uploads` storage |
| **4** | **API / Integration** | 3 | 35+ REST endpoints across 5 route modules, Axios Bearer interceptor, Socket.IO room events (`queue_updated`, `hospital_queue_updated`, `notification`, `platform_activity`) |
| **5** | **Security / Authentication** | 4 | `bcryptjs` password hashing, 30-day JWT signing/verification, `protect` & `authorize(...)` RBAC middleware, `isActive` account enforcement |
