# User Management System

Full-stack User Management System with MVC architecture, REST APIs, JWT authentication, and role-based access control (RBAC).

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express 5, JavaScript |
| ORM | Prisma (SQLite) |
| Auth | JWT + BCrypt |
| Frontend | React 19, Vite, JavaScript |
| Architecture | MVC (Controllers → Services → Repositories) |

## Roles

- **ADMIN** — Full user management, dashboard metrics, export
- **STUDENT** — Register, view/edit own profile, change password

## Quick Start

### Prerequisites

- Node.js 18+

### Backend

From the **project root** (recommended):

```bash
npm run setup:backend   # first time only
npm run backend
```

Or from the `backend` folder:

```bash
cd backend
npm install
cp .env.example .env
npx prisma db push
npm run db:seed
npm run dev
```

Server runs at `http://localhost:3001`

> Use `npm run backend` from the project root (not `npm backend`).

### Frontend

From the **project root**:

```bash
npm run setup:frontend   # first time only
npm run frontend
```

Or from the `frontend` folder:

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

### Default Admin (seeded)

| Field | Value |
|-------|-------|
| Email | `admin@ums.local` |
| Password | `Admin@123` |

Students register at `/register` (default role: STUDENT).

## Project Structure

```
xebia/
├── backend/
│   ├── prisma/           # Schema & seed
│   └── src/
│       ├── config/
│       ├── controllers/  # MVC Controllers
│       ├── middleware/   # Auth, RBAC, upload, validation
│       ├── repositories/ # Data access
│       ├── routes/
│       ├── services/     # Business logic
│       ├── validators/
│       └── utils/
├── frontend/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── styles/
├── database/
│   └── schema.sql
└── docs/
    ├── SEQUENCE_DIAGRAM.md
    └── FLOW_DIAGRAM.md
```

## API Endpoints

### Authentication

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |

### Student

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/student/profile` | Student, Admin |
| PUT | `/api/student/profile` | Student, Admin |
| PUT | `/api/student/change-password` | Student, Admin |

### Admin

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/admin/metrics` | Admin |
| GET | `/api/admin/users` | Admin |
| GET | `/api/admin/users/export` | Admin |
| GET | `/api/admin/users/:id` | Admin |
| PUT | `/api/admin/users/:id` | Admin |
| PUT | `/api/admin/users/:id/status` | Admin |
| DELETE | `/api/admin/users/:id` | Admin |

## Security

- Passwords hashed with BCrypt (12 rounds)
- JWT includes `userId`, `email`, `role`
- `authenticate` middleware on all protected routes
- `authorize(ADMIN)` / `authorize(STUDENT, ADMIN)` on role-specific routes
- Frontend `ProtectedRoute` redirects unauthorized users to `/unauthorized`
- Deactivated users receive 403 on login
- Profile images: type/size validated, stored in `uploads/`

## Authorization Matrix

| Feature | Admin | Student |
|---------|-------|---------|
| Login | Yes | Yes |
| View Own Profile | Yes | Yes |
| Edit Own Profile | Yes | Yes |
| View All Users | Yes | No |
| Delete Users | Yes | No |
| Change User Status | Yes | No |
| Admin Dashboard | Yes | No |

## Audit Logging

Actions logged: `LOGIN`, `LOGOUT`, `PROFILE_UPDATE`, `PASSWORD_CHANGE`, `USER_CREATION`, `USER_UPDATE`, `USER_DELETION`, `ROLE_CHANGE`, `STATUS_CHANGE`, `ADMIN_CREATION`

## License

MIT
