# Ideation Phase — Brainstorm & Idea Prioritization

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 4 Marks |

---

## Overview

Brainstorming provides a free and open environment that encourages everyone within a team to participate in the creative thinking process that leads to problem solving. Prioritizing volume over value, out-of-the-box ideas are welcome and built upon, and all participants collaborate to develop practical, high-impact solutions for outpatient hospital congestion and appointment delays.

---

## Step 1: Team Gathering, Collaboration & Select the Problem Statement

**Problem Statement ("How Might We...?"):**
> **How might we** eliminate physical waiting-room overcrowding, unpredictable wait times, and manual check-in bottlenecks in multi-department hospitals for both scheduled appointments and walk-in patients?

**Brainstorming Ground Rules:**
- Stay on topic (outpatient hospital flow, appointments, and live queue visibility).
- Defer judgment during ideation and go for volume.
- Build on each other's ideas across all four personas: **Patient**, **Hospital Staff**, **Hospital Admin**, and **Super Admin**.
- Keep flows visual and measurable.

---

## Step 2: Brainstorm, Idea Listing and Grouping

### Cluster A: Patient Booking & Pre-Visit Experience
1. Online multi-hospital discovery filtered by city, hospital type, and search keyword.
2. Live department wait-time preview before choosing a hospital or slot.
3. Appointment booking with option to join the live queue immediately (`joinQueueNow`) for same-day visits.
4. One-click appointment rescheduling and cancellation with automatic token cleanup.
5. Role-specific personal dashboard showing upcoming appointments and active digital tokens.

### Cluster B: Contactless Check-In & Digital Tokenization
6. Unique check-in code (`SQ-<DEPT>-<HEX><NUM>`) and scannable QR code ticket for every appointment.
7. Self-service or staff-assisted QR check-in that converts scheduled bookings into live `QueueToken` records.
8. Automatic sequential department-prefixed token generation (`CARD-001`, `GEN-002`, `ORTH-001`).
9. Walk-in desk token issuance with `normal` and `urgent` priority tagging.

### Cluster C: Real-Time Queue Orchestration & Notifications
10. Real-time Socket.IO room updates per queue (`queue:<hospitalId>:<departmentId>`) and per hospital (`hospital:<hospitalId>`).
11. Staff desk controls: Call Next Patient, Mark Serving/Completed, Skip, Recall (`recallCount`), Cancel, and Pause/Resume department queue.
12. Automated approaching-turn notifications for top 2 waiting patients (`You are next in line!` / `Your turn is approaching`) and `It is Your Turn Now!` alerts.

### Cluster D: Multi-Hospital Governance & Operations Analytics
13. Hospital onboarding registration workflow with `pending` -> `approved` / `rejected` Super Admin moderation.
14. Hospital Admin management of departments, doctors, services, staff accounts, and hospital open/closed settings.
15. Weekly appointment/token trend charts, department breakdown reports, and immutable `ActivityLog` audit trails.

---

## Step 3: Idea Prioritization (Importance vs. Feasibility Matrix)

| Priority Tier | Idea / Feature | Importance (Impact) | Feasibility | Target Phase / Release |
|---|---|---|---|---|
| **P0 — Must Have (High Importance, High Feasibility)** | Role-based JWT authentication (`patient`, `staff`, `hospital_admin`, `super_admin`) | High | High | Sprint 1 |
| **P0 — Must Have (High Importance, High Feasibility)** | Hospital discovery, department/doctor selection, and appointment booking | High | High | Sprint 1 |
| **P0 — Must Have (High Importance, High Feasibility)** | QR code check-in ticket & digital queue token generation (`QueueToken`) | High | High | Sprint 2 |
| **P0 — Must Have (High Importance, High Feasibility)** | Live queue board & real-time updates via Socket.IO (`queue_updated`) | High | High | Sprint 2 |
| **P0 — Must Have (High Importance, High Feasibility)** | Staff queue desk (`Call Next`, `Skip`, `Recall`, `Walk-in`, `Urgent`, `Pause`) | High | High | Sprint 2 |
| **P1 — High Value (High Importance, Medium Feasibility)** | Real-time approaching-turn & turn-called in-app notifications (`Notification`) | High | Medium | Sprint 3 |
| **P1 — High Value (High Importance, Medium Feasibility)** | Hospital Admin operations, reports & team/service CRUD | High | High | Sprint 3 |
| **P1 — High Value (High Importance, Medium Feasibility)** | Super Admin hospital approval workflow & platform `ActivityLog` audit | High | High | Sprint 3 |
| **P2 — Future Enhancement (Medium Importance, Lower Feasibility)** | SMS / WhatsApp / Email external alerts for patients offline | Medium | Low | Post-MVP |
| **P2 — Future Enhancement (Medium Importance, Lower Feasibility)** | AI wait-time prediction using historical consultation durations | Medium | Low | Post-MVP |
