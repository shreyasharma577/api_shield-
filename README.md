# APIShield

**A simple dashboard to monitor your APIs, track uptime & latency, and catch security issues in one place.**

APIShield lets developers organize API endpoints into workspaces, run health checks, review security findings, and inspect alerts and check history—all behind secure session-based authentication.

---

## Live Demo

- **Frontend (Vercel):** [https://api-shield-zeta.vercel.app](https://api-shield-zeta.vercel.app)
- **Backend (Render):** [https://apishield-backend-unbq.onrender.com/api/health](https://apishield-backend-unbq.onrender.com/api/health)

---

## What It Does

- **Accounts & Auth:** Sign up, log in, and stay signed in with secure sessions.
- **Workspaces:** Group your APIs into separate workspaces and switch between them easily.
- **Endpoint Monitoring:** Add, view, and delete API endpoints with custom HTTP methods, expected status codes, and latency/timeout thresholds.
- **Health Checks:** Trigger manual checks to see real-time HTTP status codes and response latency.
- **Security Findings:** Review automated rule checks, severity levels, and suggested fixes for each endpoint.
- **Alerts & History:** Track active or resolved alerts and browse past health check results.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, React Router, Lucide React, CSS |
| **Backend** | Node.js, Express.js, bcryptjs, express-session, Helmet, Express Rate Limit |
| **Database** | MySQL 8 (`mysql2`) |
| **Hosting** | Vercel (Frontend), Render (Backend) |

---

## Database Schema

![APIShield Database Schema](./API-Shield-DB-Script.png)

### Tables Overview

| Table | Purpose |
| :--- | :--- |
| **`shield_users`** | Stores user accounts (`username`, `password_hash`, `google_id`, `name`). |
| **`sessions`** | Stores active login sessions (`session_id`, `expires`, `data`). |
| **`workspaces`** | Groups endpoints under a user (`user_id` → `shield_users`). |
| **`endpoints`** | Stores registered APIs, thresholds, and latest check status (`workspace_id` → `workspaces`). |
| **`health_checks`** | Logs every check run with status, HTTP code, latency, and any errors (`endpoint_id` → `endpoints`). |
| **`findings`** | Stores security check results, severity, and fix tips (`endpoint_id` → `endpoints`). |
| **`alerts`** | Tracks endpoint outage/threshold alerts and when they start or resolve (`endpoint_id` → `endpoints`). |

---

## Project Structure

```text
api_shield-/
├── apishield-backend/     # Express API & MySQL setup
│   ├── src/
│   ├── schema.sql
│   ├── setup.js
│   ├── .env.example
│   └── package.json
├── frontend/              # React + Vite dashboard
│   ├── src/
│   ├── vercel.json        # SPA routing config for Vercel
│   └── package.json
├── API-Shield-DB-Script.png
└── README.md
```

---

## How to Use

1. Create an account and log in.
2. Open or create a **Workspace**.
3. Add an **API Endpoint** (URL, method, expected status, timeout/latency limits).
4. Click **Run Check** to test availability and latency.
5. Check **Security** for rule findings and suggested fixes.
6. Monitor **Alerts** and **History** to track reliability over time.

---

## Security Highlights

- Password hashing with **bcrypt**
- **Session-based authentication** protecting all dashboard & API routes
- Security headers via **Helmet** and **rate limiting** to prevent abuse
- **URL validation** and private-network protections
- Explicit endpoint authorization confirmation before monitoring

---

## Current Limitations & Roadmap

**Current Limitations**
- Health checks are triggered manually (no cron/scheduled runner yet).
- Google OAuth login requires extra configuration.

**Planned Improvements**
- Automated scheduled monitoring & background workers
- Real-time notifications (email/webhook alerts)
- Performance trend charts & analytics
- Expanded security checks and API key management

---

## Contributors

- **Shreya Sharma** — [@shreyasharma577](https://github.com/shreyasharma577)
- **Raghav Sharma** — [@RAGHAV4056](https://github.com/RAGHAV4056)
- **Pranav Arora** — [@PranavArora08](https://github.com/PranavArora08)

---

<p align="center">
  Built to make API monitoring and security management simpler.
</p>
