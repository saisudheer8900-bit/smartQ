# Project Design Phase — Problem – Solution Fit Template

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 2 Marks |

---

## Purpose

The Problem–Solution Fit Canvas validates that **SmartQ** directly addresses real-world outpatient healthcare bottlenecks across Patients, Hospital Staff, Hospital Administrators, and Platform Super Administrators—aligning with their behaviors, constraints, and channels.

---

## Problem–Solution Fit Canvas (10-Block Matrix)

| Block # | Canvas Section | SmartQ Analysis |
|---|---|---|
| **1 [CS]** | **Customer Segment(s)** | - **Primary End Users:** Outpatients visiting multi-specialty and super-specialty hospitals.<br>- **Operational Users:** Hospital front-desk / OPD reception staff (`staff`).<br>- **Organization Buyers:** Hospital Administrators (`hospital_admin`) managing departments, doctors, and services.<br>- **Platform Operators:** Healthcare network Super Admins (`super_admin`). |
| **2 [J&P]** | **Jobs-To-Be-Done / Problems** | - **Patients:** Find an approved hospital, book a specialist appointment or join a live OPD queue, check in quickly via QR code, and know their live token & ETA without waiting blindly.<br>- **Staff:** Check in booked patients, issue walk-in/urgent tokens, call the next patient, handle skipped/recalled patients, and pause queues during breaks.<br>- **Hospital Admins:** Configure departments/doctors/services and track OPD reports. |
| **3 [TR]** | **Triggers** | - Needing an urgent or scheduled doctor consultation.<br>- Arriving at a crowded OPD reception desk and seeing long lines.<br>- Missing a turn or being unsure whether a doctor has started consultations. |
| **4 [EM]** | **Emotions: Before / After** | - **Before SmartQ:** Anxious, frustrated, uncertain about wait time, stressed by crowded waiting areas.<br>- **After SmartQ:** Informed, confident, in control with live token position, QR check-in ticket, and proactive approaching-turn alerts. |
| **5 [AS]** | **Available Solutions** | - Paper token slips and handwritten OPD registers (prone to loss, manual errors, no live tracking).<br>- Phone-call bookings (busy lines, no queue visibility).<br>- Expensive enterprise hospital ERP systems (complex, slow to onboard, lacking lightweight patient live queue trackers). |
| **6 [CC]** | **Customer Constraints** | - Patients need instant access via standard mobile/desktop browsers without installing heavy native apps.<br>- Front-desk staff have minimal time during rush hours—actions must take 1–2 clicks.<br>- Hospitals vary in size, departments, and consultation durations and need independent tenant configuration. |
| **7 [BE]** | **Behaviour** | - Patients search hospitals by city/specialty online before visiting.<br>- Walk-in patients arrive at reception desks; pre-booked patients expect priority check-in.<br>- Patients frequently check their phones while waiting and respond immediately to real-time alerts. |
| **8 [CH]** | **Channels of Behaviour** | **8.1 Online:** SmartQ Web Portal (Hospital Discovery, Appointment Booking, QR Ticket View, Live Queue Tracker, In-App Notification Bell & Toasts).<br>**8.2 Offline:** Hospital OPD Reception Desk (Staff QR Check-In verification, Walk-In Desk Token issuance, Room-number consultation signage). |
| **9 [RC]** | **Problem Root Cause** | Disconnected appointment booking and physical walk-in management, zero real-time communication between OPD counters and waiting patients, and lack of standardized digital tokenization across hospital departments. |
| **10 [SL]** | **Your Solution (SmartQ)** | A unified **MERN + Socket.IO** multi-hospital queue and appointment platform featuring:<br>- Verified hospital directory (`approved` status gating)<br>- Appointment booking + unique QR check-in tickets (`SQ-<DEPT>-...`)<br>- Real-time department-prefixed digital tokens (`CARD-001`) with urgent priority handling<br>- Live Socket.IO queue boards, ETA calculations, and automated top-2 approaching-turn notifications<br>- Dedicated portals for Patient, Staff, Hospital Admin, and Super Admin. |
