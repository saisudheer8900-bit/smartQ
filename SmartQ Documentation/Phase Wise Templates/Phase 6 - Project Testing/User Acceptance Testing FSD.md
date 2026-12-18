# Phase 6 — User Acceptance Testing (UAT) Template

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | [Enter Marks if applicable] |

---

## Project Overview

- **Project Name:** SmartQ – Healthcare Queue & Appointment Management System
- **Project Description:** Full-stack MERN + Socket.IO platform for multi-hospital outpatient discovery, appointment scheduling, QR code check-in, real-time digital queue tracking, staff queue orchestration, and Super Admin governance.
- **Project Version:** v1.0.0
- **Testing Period:** [Start Date] to [End Date]

---

## Testing Scope

### Features & Functionalities to be Tested
1. User Registration, Login, JWT Session Persistence, Profile Update, and Role-Based Access Control (RBAC).
2. Hospital Registration & Super Admin Approval/Rejection Workflow.
3. Approved Hospital Discovery, Department/Doctor Viewing, and Appointment Booking / Rescheduling / Cancellation.
4. QR Code Check-In (`checkInCode`) by Patient and Hospital Staff.
5. Real-Time Live Queue Joining, Walk-In Token Issuance (`normal` / `urgent`), Call Next, Skip, Recall, Complete, Cancel, and Pause/Resume.
6. Socket.IO Live Updates (`queue_updated`, `notification`) and Approaching-Turn Alerts.
7. Hospital Admin Management (Departments, Doctors, Services, Staff, Reports, Settings) & Super Admin User Toggles / Activity Logs.

### User Stories / Requirements Covered
- `USN-1` through `USN-12` (`FR-1` through `FR-8`)

---

## Testing Environment

- **URL / Location:** Frontend: `http://localhost:5173` (Vite dev) | Backend API: `http://localhost:5000/api`
- **Credentials (Seeded Demo Accounts from `server/utils/seedData.js`):**
  - **Patient:** `patient@smartq.com` / `Password@123`
  - **Hospital Staff:** `staff@sunrise.com` / `Password@123`
  - **Hospital Admin:** `admin@sunrise.com` / `Password@123`
  - **Super Admin:** `superadmin@smartq.com` / `Password@123`

---

## Test Cases

| Test Case ID | Test Scenario | Test Steps | Expected Result | Actual Result | Pass/Fail |
|---|---|---|---|---|---|
| **TC-001** | Patient Registration & Auto-Login (Positive) | 1. Navigate to `/register` / 2. Fill name, unique email, password (min 6 chars), phone / 3. Submit form | Account created (`201`), JWT stored in `localStorage`, redirected to `/patient/dashboard`. | [Pending Execution] | [Pending] |
| **TC-002** | Invalid Login Credentials (Negative) | 1. Navigate to `/login` / 2. Enter wrong password for `patient@smartq.com` / 3. Click Sign In | API returns `401 Invalid email or password`, error banner displayed on form. | [Pending Execution] | [Pending] |
| **TC-003** | Role-Based Route Protection (Negative) | 1. Log in as `patient@smartq.com` / 2. Attempt to visit `/staff/dashboard` or `/super-admin/dashboard` | `ProtectedRoute` blocks unauthorized access; backend `authorize` returns `403` on protected API calls. | [Pending Execution] | [Pending] |
| **TC-004** | Approved Hospital Search & Filtering (Positive) | 1. Open `/patient/hospitals` / 2. Filter by city `Hyderabad` or search `Sunrise` | Only `approved` hospitals (e.g., Sunrise Medical Center) appear with department count & live wait metrics; `pending`/`rejected` hospitals are excluded. | [Pending Execution] | [Pending] |
| **TC-005** | Appointment Booking & QR Ticket Generation (Positive) | 1. Open hospital booking page / 2. Select Department, Doctor, Date, Time Slot / 3. Submit booking | Appointment created (`201`) with unique `checkInCode` (`SQ-<DEPT>-...`), QR ticket renders in `PatientAppointments`, notification created. | [Pending Execution] | [Pending] |
| **TC-006** | QR Check-In Cross-Hospital Guard (Negative) | 1. Log in as `staff@apollocare.com` / 2. Submit a `checkInCode` belonging to Sunrise Medical Center on `/staff/checkin` | API rejects with `403 This QR ticket belongs to a different hospital`. | [Pending Execution] | [Pending] |
| **TC-007** | Staff QR Check-In & Token Creation (Positive) | 1. Log in as `staff@sunrise.com` / 2. Enter valid Sunrise `checkInCode` / 3. Submit check-in | `QueueToken` generated (e.g., `CARD-001`), appointment status becomes `in_queue`, live queue broadcasts via Socket.IO. | [Pending Execution] | [Pending] |
| **TC-008** | Walk-In Urgent Priority & Call Next (Positive) | 1. Issue a `normal` walk-in token and an `urgent` walk-in token / 2. Click **Call Next** | `urgent` token is placed ahead of `normal` waiting tokens, transitions to `serving`, and top-2 waiting patients receive approaching notifications. | [Pending Execution] | [Pending] |
| **TC-009** | Pause Queue Prevents Patient Join (Negative) | 1. Staff toggles pause on a department queue / 2. Patient attempts `Join Live Queue` for that department | API returns `400 Queue for <Dept> is currently paused by hospital staff`. | [Pending Execution] | [Pending] |
| **TC-010** | Super Admin Hospital Approval (Positive) | 1. Log in as `superadmin@smartq.com` / 2. Open `/super-admin/hospitals` / 3. Approve `City Care Hospital` (`pending` -> `approved`) | Hospital status updates to `approved`, appears in patient hospital search, and action is recorded in `ActivityLog`. | [Pending Execution] | [Pending] |

---

## Bug Tracking

| Bug ID | Bug Description | Steps to Reproduce | Severity | Status | Additional Feedback |
|---|---|---|---|---|---|
| **BG-001** | [Record any issue encountered during UAT] | [Step 1] / [Step 2] / [Step 3] | [Low/Medium/High] | [Open/In Progress/Closed] | [Optional reviewer notes] |
| **BG-002** | [Record any issue encountered during UAT] | [Step 1] / [Step 2] / [Step 3] | [Low/Medium/High] | [Open/In Progress/Closed] | [Optional reviewer notes] |

---

## Sign-off

- **Tester Name:** [Name of Tester]
- **Date:** [Date of Test Completion]
- **Signature:** [Tester's Signature]

---

## Notes
- Ensure all test cases cover both positive and negative scenarios.
- Encourage testers to provide detailed feedback, including UX or queue-edge-case suggestions.
- Bug tracking must include severity, status, and exact steps to reproduce.
- Obtain sign-off from both the project manager and product owner before deployment.
