# Smart Travel Planner and Expense Management System

[![IEEE 830 Standard](https://img.shields.io/badge/SRS-IEEE%20830--1998-sky)](file:///C:/Users/Madhura/.gemini/antigravity/brain/ef904307-9a61-4c13-85ae-91177a4ab57c/walkthrough.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js Engine](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-emerald)](file:///e:/7%20sem/SEQA%20lab/Trip%20Planner/server/server.js)
[![React Vite](https://img.shields.io/badge/Frontend-React%20%7C%20Vite%20%7C%20Tailwind-purple)](file:///e:/7%20sem/SEQA%20lab/Trip%20Planner/src/App.jsx)
[![GitHub Pages](https://img.shields.io/badge/Deployment-GitHub%20Pages%20Ready-success)](file:///e:/7%20sem/SEQA%20lab/Trip%20Planner/.github/workflows/deploy.yml)

A production-ready full-stack web application built according to the **IEEE Std 830-1998 Software Requirements Specification (SRS)** for **Software Engineering & Quality Assurance (SEQA)**. 

Prepared by: **Madhura Karangale** (Roll No: CS23006, 4th Year / 7th Sem / Section A)  
Department of Computer Science & Engineering, **S. B. Jain Institute of Technology, Management & Research, Nagpur**.

---

## 🌟 Key Application Features

### 🔐 1. Authentication & Role-Based Access (SRS 5.3 & 5.5)
- Token-based JWT authentication with encrypted password verification.
- **Traveler Role**: Manage personal trips, record expenses, book travel services, and receive personalized recommendations.
- **Administrator Role**: System metrics, user account administration (CRUD), and destination catalog management (CRUD).

### 🧭 2. Traveler Dashboard & Trip Management (FR-7 & FR-8)
- **Complete Trip CRUD**: Create, view, edit, and delete trip itineraries.
- Real-time expense progress indicators against budget goals.
- Interactive Leaflet destination map integration.

### 💰 3. Expense Tracker & Visual Analytics (FR-13 & FR-14)
- **Complete Expense CRUD**: Log expenses under *Transport*, *Stay*, *Food*, *Activities*, and *Misc*.
- Interactive Recharts Category Expense Breakdown charts.
- Trip and category filter matrix.

### 🎟️ 4. Travel Service Bookings & Confirmation Vouchers (FR-11 & FR-12)
- Book Hotels, Flights, Trains, and Guided Tours.
- Instant digital voucher generation with unique confirmation codes (e.g. `HO-8821`, `FL-9921`).
- Automatic synchronization with trip expenses.

### 📍 5. Destination Discovery & AI Recommendations (FR-1 to FR-6)
- Keyword destination search and place detail inspection.
- Recommendation filters by travel vibe (*Romantic*, *Relaxation*, *Adventure*, *Cultural*) and daily cost budget.
- Quick "Plan Trip Here" action pre-filling new itineraries.

### 🛡️ 6. Admin Control Panel (SRS 2.3 & 5.5)
- View system overview analytics (Users, Trips, Expenses, Bookings).
- User management table with role assignment and deletion capabilities.
- Public destination catalog CRUD.

---

## 🚀 Deployment Options

### Option A: Deploy to GitHub Pages (Static Hosting)

The application features a **hybrid dual-engine storage system**. When deployed statically on GitHub Pages, it seamlessly uses a client-side Local JSON Storage engine initialized with seed data so **all features and CRUD operations work 100% online directly on GitHub Pages!**

1. Push code to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Production release for GitHub"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/travel-planner-system.git
   git push -u origin main
   ```
2. Deploy directly via `gh-pages` CLI script:
   ```bash
   npm run deploy
   ```
3. Or let **GitHub Actions** deploy automatically on every push (pre-configured in `.github/workflows/deploy.yml`).

---

### Option B: Deploy Full-Stack to Cloud (Render / Railway / Vercel)

1. **Render / Railway Setup**:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start` (Runs `node server/server.js`)
   - Environment Variable: `PORT=5000`, `NODE_ENV=production`

The Express server in `server/server.js` serves both the REST API endpoints (`/api/*`) and the compiled production React frontend (`dist/index.html`).

---

## 💻 Running Locally

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Backend REST Server & Frontend Concurrent Dev Servers**:
   ```bash
   npm run dev
   ```
   - **Backend API**: `http://localhost:5000`
   - **Frontend App**: `http://localhost:5173`

3. **Production Build Verification**:
   ```bash
   npm run build
   ```

---

## 🔑 Quick Demo Login Accounts

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Traveler** | `madhura@traveler.com` | `password123` | Trips, Expense Tracking, Bookings |
| **Admin** | `admin@traveler.com` | `admin123` | User & Content Administration |

---

## 📊 SRS Functional Requirements Traceability Matrix

| Requirement ID | Description | Feature Location |
| :--- | :--- | :--- |
| **FR-1 & FR-2** | Search destinations & display details | `src/pages/Destinations.jsx` |
| **FR-3 & FR-4** | Place & attraction recommendations | `src/pages/Destinations.jsx` |
| **FR-5 & FR-6** | Dynamic personalized travel suggestions | `src/pages/Destinations.jsx` |
| **FR-7 & FR-8** | Create, edit, and delete travel trips | `src/pages/Dashboard.jsx` |
| **FR-11 & FR-12** | Book travel services & generate confirmations | `src/pages/Bookings.jsx` |
| **FR-13 & FR-14** | Record expenses & display summary charts | `src/pages/ExpenseTracker.jsx` |
| **SRS 5.3 & 5.5** | User authentication & Admin role access | `src/pages/AdminDashboard.jsx` |

---

## 📄 License & Academic Submission

Prepared for **SEQA Laboratory (7th Semester)** at **S. B. Jain Institute of Technology, Management & Research, Nagpur**. Released under the MIT License.
