# StudyFlow — Student Productivity & Study Planner

A modern, full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application built for managing college assignments, tracking academic deadlines, scheduling daily and weekly study sessions, organizing subjects, and visualizing productivity analytics.

---

## Key Features

### Authentication & Security
- User registration, login, and logout with persistent JWT sessions.
- Secure password hashing with `bcryptjs`.
- Protected REST endpoints scoping every query strictly to the authenticated user.
- Profile management (course, semester, daily study goal) and password change.
- Helmet security headers, rate-limited auth routes, strict CORS origin allowlist, and centralized error handling.

### Productivity Dashboard
- Time-aware welcome banner with quick actions (`Add Task`, `Plan Session`).
- Real-time KPI cards: **Total Tasks**, **Completed**, **Pending**, and **Overdue**.
- Interactive 7-day activity bar chart (toggle between **Tasks Completed** and **Study Time**).
- Task completion donut chart, daily study goal progress bar, upcoming deadlines, today's study schedule, and subject-wise progress breakdown.

### Task Management
- Full CRUD (create, edit, delete with confirmation modal, one-click complete/reopen).
- Assign subjects (with autocomplete), priority levels (`high` / `medium` / `low`), deadlines, and estimated durations.
- Live debounced search, status tabs (`All`, `Pending`, `Completed`, `Overdue`, `Due Today`), priority filter, subject filter, and sorting.
- Switch between **Card Grid** and **Table** views.

### Study Planner & Subjects
- **Daily Timeline** view with date navigation and quick session completion.
- **Weekly Schedule** 7-day Mon–Sun grid showing color-coded study blocks and daily totals.
- Full CRUD study session management with automatic duration calculation and end-after-start validation.
- Dedicated **Subjects** hub with course codes, instructors, credits, weekly study goals, and live aggregated task/session statistics.

### Analytics & UX Polish
- Productivity score index (0–100) combining completion rate, weekly study goal progress, and overdue management.
- Streak tracker, on-time completion rate, priority distribution, and subject time allocation charts.
- Polished SaaS UI with **light and dark theme toggle**, responsive collapsible sidebar, toast notifications, loading spinners, empty states, and retryable error banners.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, React Router v6, Axios, Lucide Icons, Modular CSS (Custom Properties) |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, Helmet, CORS, Morgan, `express-rate-limit` |
| **Database** | MongoDB (Local or MongoDB Atlas) |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Project Architecture

```text
Student Productivity/
├── backend/
│   ├── config/          # Environment loader & MongoDB connection manager
│   ├── controllers/     # Auth, Task, StudySession, Subject & Dashboard logic
│   ├── middleware/      # JWT guard, validator & centralized error handlers
│   ├── models/          # Mongoose schemas (User, Task, StudySession, Subject)
│   ├── routes/          # Express REST API routers
│   ├── utils/           # JWT helper & demo dataset seed script
│   ├── .env.example     # Backend environment template
│   ├── package.json
│   └── server.js        # Express application entry point
├── frontend/
│   ├── public/          # Static favicon
│   ├── src/
│   │   ├── assets/      # SVG brand logo
│   │   ├── components/  # Layout, Sidebar, Topbar, Modals, Charts, Cards
│   │   ├── context/     # AuthContext, ThemeContext, ToastContext
│   │   ├── pages/       # Dashboard, Tasks, Planner, Subjects, Analytics, Profile, Auth
│   │   ├── services/    # Axios instance & REST API modules
│   │   ├── styles/      # Modular CSS design system (light & dark tokens)
│   │   ├── utils/       # Date/week helpers & constants
│   │   ├── App.jsx      # Route configuration
│   │   └── main.jsx     # React entry point
│   ├── .env.example     # Frontend environment template
│   ├── index.html
│   ├── package.json
│   ├── vercel.json      # Vercel SPA rewrite & security headers
│   └── vite.config.js
├── DEPLOYMENT.md        # Step-by-step Atlas + Render + Vercel deployment guide
├── render.yaml          # Render Blueprint configuration
├── package.json         # Root convenience scripts
└── .gitignore
```

---

## REST API Overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB connection health check |
| `POST` | `/api/auth/register` | Public | Register a new student account |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `POST` | `/api/auth/logout` | Private | Log out current session |
| `GET` | `/api/auth/me` | Private | Fetch authenticated user profile |
| `PUT` | `/api/auth/profile` | Private | Update profile & daily study goal |
| `PUT` | `/api/auth/change-password` | Private | Change account password |
| `GET` | `/api/dashboard/stats` | Private | KPI totals, trends, streaks & productivity score |
| `GET` | `/api/tasks` | Private | List tasks (search, status, priority, subject, sort) |
| `POST` | `/api/tasks` | Private | Create a new task |
| `GET` | `/api/tasks/:id` | Private | Get a single task |
| `PUT` | `/api/tasks/:id` | Private | Update a task |
| `PATCH` | `/api/tasks/:id/toggle` | Private | Toggle task completed / pending |
| `DELETE` | `/api/tasks/:id` | Private | Delete a task |
| `GET` | `/api/sessions` | Private | List study sessions (date / range / subject) |
| `POST` | `/api/sessions` | Private | Schedule a study session |
| `PUT` | `/api/sessions/:id` | Private | Update a study session |
| `PATCH` | `/api/sessions/:id/toggle` | Private | Toggle session completed state |
| `DELETE` | `/api/sessions/:id` | Private | Delete a study session |
| `GET` | `/api/subjects` | Private | List subjects with live task/session stats |
| `POST` | `/api/subjects` | Private | Create a subject |
| `PUT` | `/api/subjects/:id` | Private | Update a subject (cascades rename/color) |
| `DELETE` | `/api/subjects/:id` | Private | Delete a subject |

---

## Local Setup Instructions

### Prerequisites
- Node.js `v18+`
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables

**Backend** — copy `backend/.env.example` to `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/studyflow
JWT_SECRET=your_super_secret_key_change_me
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. (Optional) Seed Demo Data
Populate realistic subjects, tasks, and weekly study sessions for demonstration:
```bash
npm run seed
```
Demo account credentials:
- **Email**: `demo@studyflow.edu`
- **Password**: `Password@123`

### 4. Run the Application
In two separate terminals:
```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — React Frontend (http://localhost:5173)
npm run dev:frontend
```

---

## Production Deployment

This project is pre-configured for **MongoDB Atlas + Render + Vercel**:
- `render.yaml` configures the Express backend service and health check.
- `frontend/vercel.json` configures SPA routing rewrites and security headers.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete step-by-step guide.

---

## License

MIT — built for college Full Stack Development practical assessment.
