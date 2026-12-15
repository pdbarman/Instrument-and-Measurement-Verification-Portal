# e-MapTul — Digital Legal Metrology Verification Portal

**Live Prototype:** [https://instrument-and-measurement-verification.onrender.com](https://instrument-and-measurement-verification.onrender.com/)

## Overview
**e-MapTul** is a full-stack web application built for **Smart India Hackathon (Problem Statement SIH26036)** to digitize and streamline the inspection, verification, and certification process of weighing and measuring instruments under Legal Metrology.

It replaces manual, paper-heavy compliance workflows with a unified, role-based digital platform connecting **Instrument Manufacturers**, **Factory / Commercial Owners**, and **Legal Metrology Inspectors**.

---

## Key Features

### 1. Role-Based Authentication & Profile Management
* **Automated ID Generation:** Generates unique role-specific credentials upon registration (e.g., Inspector IDs, Manufacturer License IDs, Factory Registration IDs).
* **Unified Profile View:** Displays verified user registration details alongside real-time application and inspection metrics fetched from the backend.

### 2. Manufacturer & Factory Owner Portals
* **Digital Verification Application:** Submit instruments (Digital Weighing Scales, Platform Scales, Flow Meters, etc.) with serial numbers, max capacity, model approval numbers, and preferred inspection dates.
* **Duplicate & Status Verification:** Automatically queries existing instrument serial numbers in the database before routing new requests.
* **Real-Time Tracking:** Monitor pending, scheduled, approved, and rejected applications with instant search filtering.

### 3. Legal Metrology Inspector Portal
* **Assigned Inspection Queue:** View incoming verification requests routed from Manufacturers and Factory Owners with live search filtering.
* **Auto-Filled Field Verification Form:** Automatically populates instrument and premise data from the dashboard queue and captures standard test weights, observed readings, physical seal integrity, and field remarks.
* **Instant Approval & History Logging:** Approve or reject instruments in real time, updating database records, dashboard statistics, and permanent inspection history.

---

## Technical Approach & Architecture

### Frontend Architecture
* **Modular & Shared UI System:** Engineered a unified stylesheet (`dashboard.css`) to maintain consistent navigation, responsive grids, tables, and status badges across all three user roles, while isolating form-specific styles (`applyform.css`, `inspectorform.css`) to prevent CSS bloat.
* **Decoupled Client-Side Workflows:** Structured clean JSON payloads (`applicationPayload` and `verificationPayload`) to separate client-side validation and DOM manipulation from REST API calls.
* **Zero-Framework Efficiency:** Built with semantic HTML5, modern CSS3 (Flexbox & Grid), and Vanilla JavaScript (ES6+) for fast initial load times and direct DOM control.

### Backend Architecture
* **RESTful API & Role-Based Routing:** Built a Node.js and Express.js backend (`backend/`) handling user authentication, automated ID assignment, and role-specific dashboard data retrieval.
* **Smart Serial Number Verification:** Implemented server-side validation logic for Factory Owner submissions to check whether an instrument serial number already exists in approved/rejected records before assigning it to an Inspector's pending queue.
* **State & Count Synchronization:** Real-time calculation and synchronization of dashboard metrics (Pending, Verified, Rejected, and Total Filed/Inspected counts) across connected portals, deployed seamlessly on Render.

---

## Tech Stack
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
* **Backend:** Node.js, Express.js
* **Deployment & Hosting:** Render

---

## Project Structure
```text
├── backend/                    # Express.js Server, REST APIs & Database Logic
├── dashboard-applyform/        # Shared Dashboard Styles & Verification Application Form
├── factory-owner-module/       # Factory Owner Dashboard & Client Logic
├── inspector-module/           # Inspector Dashboard, Field Verification Form & Logic
├── login-signup/               # Role-based Authentication Pages & Styles
├── manufacturer-module/        # Manufacturer Dashboard & Client Logic
├── index.html                  # Landing / Home Page
└── package.json                # Project Dependencies & Start Scripts
```

---

## How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/pdbarman/Instrument-and-Measurement-Verification-Portal.git
   ```
2. **Navigate to the project directory:**
   ```bash
   cd Instrument-and-Measurement-Verification-Portal
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Start the server:**
   ```bash
   npm start
   ```
5. **Open in browser:**
   Visit `http://localhost:(port specified in the backend configuration)`

---

## Team
* **Priyadarshan Barman** — Frontend Architecture, Responsive UI/UX Design & Client-Side Workflows
* **Ayesha Yulika Tiga** — Backend Architecture, Node.js/Express REST APIs, Database Integration & Render Deployment
