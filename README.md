# TeamSync — Multi-Tenant Team Collaboration & Kanban SaaS

A full-stack **MERN** SaaS application built to demonstrate multi-tenant backend architecture, API-enforced role-based access control (RBAC), real-time WebSocket synchronization, and MongoDB aggregation pipelines—running completely locally with Dockerized MongoDB.

---

## Key Engineering Highlights

- **Strict Multi-Tenant Isolation:** Multiple organizations share a single MongoDB database. Every protected REST query extracts `workspaceId` strictly from the verified JWT (`req.user.workspaceId`)—never from client-supplied `req.body` or `req.params`—preventing cross-tenant data leaks.
- **API-Enforced RBAC:** Roles (`admin` vs. `member`) are validated in Express middleware (`requireRole('admin')`) for destructive actions like task deletion, not merely hidden in the React UI.
- **Real-Time Workspace Sync (Socket.IO):** WebSocket handshakes are authenticated via JWT in `io.use(...)`. Each client joins a room scoped exclusively to its `workspaceId`, broadcasting `task:created`, `task:updated`, and `task:deleted` only to teammates within that workspace.
- **MongoDB Aggregation Analytics:** `/api/tasks/analytics` executes `$match` and `$group` aggregation pipelines scoped to the active tenant, powering the 4 live KPI cards on the dashboard.
- **Indexed Queries:** Compound index `{ workspaceId: 1, status: 1, updatedAt: -1 }` on the `Task` collection keeps tenant-scoped Kanban board queries and sorting fast.
- **Dockerized Local Database:** Runs MongoDB `8.0` inside Docker Compose with a named volume (`mongo_data:/data/db`) and healthcheck—no native MongoDB installation required.

---

## Tech Stack

- **Frontend:** React 18 (Vite) · Tailwind CSS · Axios (JWT Interceptor) · Socket.IO Client
- **Backend:** Node.js · Express.js · Socket.IO · JSON Web Tokens (`jsonwebtoken`) · `bcryptjs`
- **Database:** MongoDB `8.0` (Docker Compose) · Mongoose

---

## Demo Credentials (Seeded Data)

Running `npm run seed` creates the **Acme Engineering** workspace with **12 sample tasks** (4 To Do, 4 In Progress, 4 Done):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@teamsync.demo` | `Password123!` |
| **Member** | `member@teamsync.demo` | `Password123!` |

> You can also click **"Try Live Demo (Admin)"** on the login page to enter immediately without typing credentials.

---

## REST API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Creates a new `Workspace` and registers the first `User` as `admin` |
| `POST` | `/api/auth/login` | Public | Verifies credentials and returns a signed JWT |
| `POST` | `/api/auth/demo` | Public | 1-click login into the seeded `Acme Engineering` demo workspace |
| `GET` | `/api/tasks` | Auth | Lists all tasks scoped to `req.user.workspaceId` |
| `POST` | `/api/tasks` | Auth | Creates a task in `req.user.workspaceId`, emits `task:created` |
| `PATCH` | `/api/tasks/:id` | Auth | Updates a task in `req.user.workspaceId`, emits `task:updated` |
| `DELETE` | `/api/tasks/:id` | Admin only | Deletes a task in `req.user.workspaceId`, emits `task:deleted` |
| `GET` | `/api/tasks/analytics` | Auth | Returns status & priority counts via MongoDB aggregation |
| `GET` | `/api/health` | Public | Server health check endpoint |

---

## Local Setup (Docker + Node.js)

### 1. Start MongoDB with Docker Compose
From the project root (`TeamSync/`):
```bash
docker compose up -d