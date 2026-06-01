# TaskFlow — Team Task Manager

A full-stack collaborative task management application built with React, Node.js, Express, and PostgreSQL.

## Features

- **Secure Authentication** — Register/login with bcrypt-hashed passwords and HTTP-only session cookies
- **Team Management** — Create teams, add/remove members, assign roles (owner, admin, member)
- **Task Management** — Full CRUD for tasks with status, priority, due dates, and assignees
- **Filtering & Search** — Filter tasks by team, assignee, status, priority, and free-text search
- **Role-Based Access Control** — Only team owners can delete teams; only owners/admins can manage members
- **Due Date Reminders** — Dashboard banner showing tasks due within 48 hours
- **Email Invitations** — Stubbed email invite system for team member invitations
- **Responsive Design** — Mobile-first glassmorphic dark theme with smooth animations

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, Tailwind CSS v4 |
| Backend | Node.js, Express 4 |
| Database | PostgreSQL (GCP Cloud SQL compatible) |
| Auth | Passport.js (Local Strategy), express-session, bcrypt |
| Validation | Joi |
| Session Store | connect-pg-simple (production), MemoryStore (development) |

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ (local or Cloud SQL)

## Getting Started

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd team-task-manager

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
# From the project root
cp .env.example server/.env
```

Edit `server/.env` with your PostgreSQL credentials:

```env
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=your-password
PGDATABASE=team_task_manager
SESSION_SECRET=your-random-secret
```

### 3. Create the Database

```sql
CREATE DATABASE team_task_manager;
```

The schema tables are automatically created on server startup.

### 4. Start Development Servers

```bash
# Terminal 1: Start the backend
cd server
npm run dev
# → API running at http://localhost:3000

# Terminal 2: Start the frontend
cd client
npm run dev
# → App running at http://localhost:5173
```

### 5. Open the App

Visit [http://localhost:5173](http://localhost:5173) in your browser.

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |

### Teams
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/teams` | List user's teams |
| POST | `/api/teams` | Create team |
| GET | `/api/teams/:id` | Get team details |
| PUT | `/api/teams/:id` | Update team (owner/admin) |
| DELETE | `/api/teams/:id` | Delete team (owner only) |
| POST | `/api/teams/:id/members` | Add member |
| DELETE | `/api/teams/:id/members/:userId` | Remove member |
| POST | `/api/teams/:id/invite` | Send email invite (stubbed) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (with filters) |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/reminders` | Get upcoming due tasks |

## Security

- Passwords hashed with bcrypt (12 salt rounds)
- HTTP-only, SameSite cookies for session management
- All non-auth routes protected by authentication middleware
- Input validation and sanitization via Joi
- Parameterized SQL queries (no SQL injection)
- CORS restricted to frontend origin
- Helmet.js for HTTP security headers
- Role-based access control for team operations

## Project Structure

```
team-task-manager/
├── client/                    # React frontend
│   ├── src/
│   │   ├── api/               # API client wrapper
│   │   ├── components/        # React components
│   │   │   ├── auth/          # Login, Register
│   │   │   ├── dashboard/     # Dashboard, Reminders
│   │   │   ├── layout/        # Navbar, Sidebar, ProtectedRoute
│   │   │   ├── tasks/         # TaskCard, TaskForm, Filters
│   │   │   └── teams/         # TeamDetail, CreateTeam, Invite
│   │   ├── context/           # AuthContext
│   │   ├── index.css          # Design system
│   │   ├── App.jsx            # Root with routing
│   │   └── main.jsx           # Entry point
│   └── vite.config.js
│
├── server/                    # Express backend
│   ├── src/
│   │   ├── config/            # DB, Passport, Session
│   │   ├── middleware/        # Auth, RBAC, Validation
│   │   ├── routes/            # Auth, Teams, Tasks
│   │   ├── validators/        # Joi schemas
│   │   └── db/                # SQL schema
│   └── server.js              # Entry point
│
├── .env.example
├── .gitignore
└── README.md
```

## License

MIT
