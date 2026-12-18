# Project Design Phase — Proposed Solution Template

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 2 Marks |

---

## Proposed Solution Matrix

| S.No. | Parameter | Description |
|---|---|---|
| **1** | **Problem Statement (Problem to be solved)** | Hospitals and clinics face severe outpatient waiting-room congestion, opaque wait times, manual paper-token errors, and uncoordinated handling of scheduled appointments versus walk-in and urgent patients. Patients lack real-time visibility into their queue position, while hospital staff lack a streamlined digital console to orchestrate department queues and notify waiting patients automatically. |
| **2** | **Idea / Solution description** | **SmartQ** is a full-stack MERN (MongoDB, Express.js, React, Node.js) healthcare queue and appointment management web application powered by **Socket.IO** and **QR code check-in**. Patients can search approved hospitals, view departments, doctors, and live wait times, book appointments (receiving a unique QR check-in ticket), or join a live department queue directly. Front-desk staff use the Staff Portal to scan/enter QR check-in codes, issue walk-in tokens (with `normal` or `urgent` priority), call the next patient, skip/recall/complete tokens, and pause/resume queues. Hospital Admins manage departments, doctors, services, staff, and reports, while Super Admins govern hospital approvals and monitor platform-wide activity logs. |
| **3** | **Novelty / Uniqueness** | - **Unified Hybrid Queue:** Seamlessly merges pre-booked QR check-in appointments and desk walk-in tokens into one priority-aware sequential department queue (`urgent` priority jumps ahead while preserving token order).<br>- **Zero-Refresh Real-Time Sync:** Room-scoped Socket.IO broadcasts (`queue:<hospitalId>:<departmentId>`, `hospital:<hospitalId>`, `user:<userId>`) update live boards and trigger automated *"You are next in line!"* / *"Your turn is approaching"* alerts for the top 2 waiting patients.<br>- **Multi-Hospital Governance Built-In:** Includes an end-to-end hospital onboarding approval workflow (`pending` -> `approved` / `rejected`) and immutable `ActivityLog` auditing. |
| **4** | **Social Impact / Customer Satisfaction** | - Reduces physical overcrowding in hospital lobbies, lowering stress and cross-infection risk.<br>- Saves patients hours of idle waiting through accurate estimated wait times (`estimatedWaitMinutes`) and live position tracking.<br>- Improves hospital staff productivity, fairness, and transparency for elderly, pediatric, and urgent patients. |
| **5** | **Business Model (Revenue Model)** | **B2B SaaS Multi-Hospital Subscription + Freemium Patient Access:**<br>- **Patients:** Free to discover hospitals, book appointments, and track live queues.<br>- **Clinics & Hospitals:** Tiered monthly/annual SaaS subscription based on active departments, staff seats, and monthly token volume (e.g., Basic Clinic Plan, Multi-Specialty Hospital Plan, Enterprise Network Plan with custom analytics and SMS/WhatsApp add-ons). |
| **6** | **Scalability of the Solution** | - **Multi-Tenant Architecture:** Every `Department`, `Doctor`, `Service`, `Appointment`, and `QueueToken` is strictly partitioned by `hospitalId`, enabling thousands of independent hospitals on a single platform.<br>- **Stateless API & Indexed MongoDB:** JWT authentication and compound unique indexes (`{ hospitalId, departmentId, queueDate, tokenNumber }`) support horizontal scaling behind a load balancer and cloud MongoDB clusters (with Socket.IO Redis adapter for multi-node scaling). |
