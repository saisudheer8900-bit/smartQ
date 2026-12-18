# Ideation Phase — Empathize & Discover (Empathy Map Canvas)

| Field | Details |
|---|---|
| **Date** | 17 December 2026 |
| **Team ID** | [Enter Team ID] |
| **Project Name** | SmartQ – Healthcare Queue & Appointment Management System |
| **Maximum Marks** | 4 Marks |

---

## Empathy Map Canvas: Primary Persona — Outpatient (`Patient`)

An empathy map captures knowledge about a user's behaviours, attitudes, pains, and gains to guide user-centered design for SmartQ.

| Quadrant | Patient Insights |
|---|---|
| **Think & Feel** | - *"How many patients are ahead of me right now?"*<br>- *"Will I lose my spot if I step out for water or tests?"*<br>- *"I booked a 10:00 AM slot—why am I still waiting at 11:15 AM?"*<br>- Worried about missing their call while standing outside a noisy OPD room.<br>- Wants transparency, fairness (no arbitrary line-cutting), and predictability. |
| **Hear** | - Reception staff shouting token numbers or names repeatedly.<br>- Other patients complaining about long queues and unclear delays.<br>- Family members asking *"Has the doctor called you yet?"*<br>- Announcements about doctor breaks or emergency cases delaying the line. |
| **See** | - Crowded waiting rooms with standing patients and long registration counters.<br>- Paper tokens or handwritten registers on clipboards.<br>- Receptionists juggling walk-ins, phone inquiries, and scheduled appointments simultaneously.<br>- Confusing floor directions for departments like Cardiology, Orthopedics, or Pediatrics. |
| **Say & Do** | - Repeatedly walks up to the reception desk to ask *"How much longer?"*<br>- Arrives 45 minutes early just in case the line moves fast.<br>- Searches nearby hospitals by city and specialty before deciding where to book.<br>- Scans QR code or shows booking code at check-in if a digital flow is available.<br>- Cancels or reschedules if work or travel plans change. |
| **Pain** | - Zero visibility into live queue position and estimated wait time.<br>- Long physical check-in queues even after booking an appointment online.<br>- Risk of missing one's turn or being marked `no_show` without timely alerts.<br>- No single place to view hospital departments, doctor fees, room numbers, and queue status. |
| **Gain** | - Live token tracker showing current serving token, waiting count, and estimated wait minutes.<br>- Instant QR code ticket (`SQ-<DEPT>-...`) for rapid check-in.<br>- Real-time notifications when 1–2 patients are ahead (`You are next in line!`).<br>- Ability to browse approved hospitals, book/reschedule/cancel online, or join a live queue digitally. |

---

## Secondary Persona Summary — Hospital Front-Desk Staff (`Staff`)

| Quadrant | Staff Insights |
|---|---|
| **Think & Feel** | Pressured to keep OPD moving fairly while handling urgent walk-ins and skipped/returning patients. |
| **Hear** | Constant status questions from waiting patients and doctors asking who is next. |
| **See** | Mixed queue of pre-booked QR patients, walk-ins, and urgent cases. |
| **Say & Do** | Scans QR check-in codes, issues walk-in tokens, clicks **Call Next**, marks skipped/recalled tokens, and pauses queues during breaks. |
| **Pain** | Manual token numbering collisions, missed notifications, and difficulty prioritizing urgent cases transparently. |
| **Gain** | One-click **Call Next**, automatic `CARD-001` token sequencing, instant Socket.IO board sync, and QR verification scoped to their hospital. |
