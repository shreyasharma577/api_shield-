
# 🛡️ APIShield

### An API Monitoring and Security Dashboard

APIShield is a web-based platform designed to help developers register, monitor, and manage their API endpoints while tracking availability, response performance, and potential security issues.

It provides a centralized dashboard for managing API workspaces, performing health checks, reviewing security findings, and monitoring endpoint history.

## ✨ Features

- **Authentication:** User registration, login, and session-based authentication.
- **Workspace Management:** Organize API endpoints into workspaces.
- **Endpoint Management:** Register, view, and delete monitored endpoints.
- **Health Monitoring:** Manually trigger API health checks.
- **Performance Tracking:** Track HTTP response status and latency.
- **Security Analysis:** Review security checks and findings.
- **Alert Management:** View and manage endpoint alerts.
- **Check History:** Access previous API monitoring results.
- **Protected Dashboard:** Authentication-protected frontend routes and backend APIs.

## 🧰 Tech Stack

### Frontend
- React 18
- TypeScript
- Vite
- CSS
- Lucide React
- React Router

### Backend
- Node.js
- Express.js
- MySQL
- mysql2
- bcryptjs
- Express Session
- Helmet
- Express Rate Limit

## 🏗️ Project Structure

```text
api_shield-/
├── backend/
│   ├── src/
│   ├── demo/
│   ├── schema.sql
│   ├── setup.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js 22 or later
- MySQL 8.0 or later
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/RAGHAV4056/api_shield-.git
cd api_shield-
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure your database credentials and session secret.

### 3. Initialize the Database

```bash
npm run setup
```

### 4. Start the Backend

```bash
npm run dev
```

Backend URL:

`http://localhost:3000`

### 5. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## 🔐 Security

- Password hashing using bcrypt.
- Session-based authentication.
- Protected backend routes.
- Security response headers using Helmet.
- Rate limiting.
- Endpoint authorization confirmation.
- URL validation and private-network protections.

## 📊 Monitoring Workflow

1. Create an account and log in.
2. Access the APIShield dashboard.
3. Create or access a workspace.
4. Register an API endpoint.
5. Trigger a manual health check.
6. Review response status and latency.
7. Inspect security findings and alerts.
8. Review historical check results.

## 🚧 Current Limitations

- Health checks are manually triggered.
- Automated scheduled monitoring is not implemented.
- Google authentication requires additional configuration.

## 🔮 Future Improvements

- Automated scheduled API monitoring.
- Real-time monitoring and notifications.
- Advanced analytics and performance trends.
- API key management.
- Expanded security testing.
- Improved monitoring reports.

## 👨‍💻 Contributors

- **Raghav Sharma** — [@RAGHAV4056](https://github.com/RAGHAV4056)
- **Shreya Sharma** — [@shreyasharma577](https://github.com/shreyasharma577)
- **Pranav Arora** -  [@PranavArora08](https://github.com/PranavArora08)
---

<p align="center">
  Built to make API monitoring and security management simpler.
</p>