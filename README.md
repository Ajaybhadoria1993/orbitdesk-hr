# OrbitDesk HR

**People Operations, Perfectly Aligned**

OrbitDesk HR is a production-oriented Human Resource Management System built as a
portfolio project. Development is intentionally split into approval-based
phases. This repository currently contains **Phase 1 through Phase 3**.

## Phase 1 includes

- Independent `frontend` and `backend` applications in an npm workspace
- Next.js App Router frontend with TypeScript and Tailwind CSS
- Express API with strict TypeScript, security middleware, logging, and CORS
- Validated environment variables on both applications
- Consistent success and error response envelopes
- Central API error and 404 handling
- Prisma PostgreSQL schema for authentication, roles, and permissions
- Idempotent seed for the four OrbitDesk roles and modular permissions
- API root and health endpoints

Authentication, demo users, protected routes, and login screens belong to
Phase 2 and are now available.

## Phase 2 authentication

- JWT sessions stored in secure HTTP-only cookies
- PostgreSQL-backed users with bcrypt password hashing
- Development-only demo authentication mode for testing without PostgreSQL
- Login, logout, current-session, role middleware, and protected routes
- Responsive login, forgot-password, unauthorized, and authenticated dashboard pages

Demo accounts all use password `demo123`:

| Role        | Email                     |
| ----------- | ------------------------- |
| Super Admin | `admin@orbitdesk.test`    |
| HR Admin    | `hr@orbitdesk.test`       |
| Manager     | `manager@orbitdesk.test`  |
| Employee    | `employee@orbitdesk.test` |

## Phase 3 application shell

- Responsive, collapsible desktop sidebar and mobile navigation drawer
- Role-aware navigation for Super Admin, HR Admin, Manager, and Employee
- Sticky top navigation with breadcrumbs and global-search affordance
- Persistent light and dark themes
- Notification dropdown with read-state UI
- User profile dropdown and logout
- Dashboard overview with responsive metrics and activity widgets
- Connected placeholder routes for the module phases still to be delivered

## Architecture

```text
orbitdesk-hr/
├── frontend/                # Next.js web application
│   ├── app/                 # App Router pages and styles
│   ├── components/          # Shared React components
│   ├── features/            # Domain feature boundaries
│   ├── hooks/               # Shared hooks
│   ├── lib/                 # Configuration and utilities
│   ├── services/            # API clients
│   ├── store/               # Client state
│   ├── types/               # Shared frontend types
│   └── data/                # Static/demo data
└── backend/
    ├── prisma/              # Database schema, migrations, and seeds
    └── src/
        ├── config/          # Environment and infrastructure
        ├── controllers/     # HTTP request handlers
        ├── middlewares/     # Express middleware
        ├── modules/         # Future domain modules
        ├── routes/          # API route registration
        ├── services/        # Application services
        ├── types/           # Type augmentations
        └── utils/           # Errors and response helpers
```

## Prerequisites

- Node.js 20.9 or newer
- npm 10 or newer
- PostgreSQL 15+ locally, or a Supabase PostgreSQL project

## Local setup

```bash
npm install
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env.local
```

Update `backend/.env` with a valid PostgreSQL connection string, then run:

```bash
npm run db:generate -w backend
npm run db:migrate -w backend -- --name init_auth_rbac
npm run db:seed -w backend
npm run dev
```

The frontend runs at `http://localhost:3000` and the backend at
`http://localhost:4000`.

## Environment variables

Backend (`backend/.env`):

| Variable         | Purpose                                                |
| ---------------- | ------------------------------------------------------ |
| `NODE_ENV`       | `development`, `test`, or `production`                 |
| `PORT`           | Express port; defaults to `4000`                       |
| `DATABASE_URL`   | Pooled PostgreSQL URL used by the application          |
| `DIRECT_URL`     | Direct PostgreSQL URL used by Prisma migrations        |
| `FRONTEND_URL`   | Allowed browser origin                                 |
| `LOG_LEVEL`      | Pino logging level                                     |
| `JWT_SECRET`     | Secret of at least 32 characters used to sign sessions |
| `JWT_EXPIRES_IN` | JWT validity duration                                  |
| `COOKIE_NAME`    | HTTP-only session cookie name                          |
| `DEMO_AUTH_MODE` | Enables database-free demo login in development only   |

Frontend (`frontend/.env.local`):

| Variable              | Purpose                                  |
| --------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_API_URL` | Public API base URL, including `/api/v1` |

For Supabase, use its transaction-pooler connection for `DATABASE_URL` and
direct database connection for `DIRECT_URL`. Never commit either value.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```

With the API running:

```bash
curl http://localhost:4000/api/v1
curl http://localhost:4000/api/v1/health
```

Both endpoints return the standard `{ success, message, data }` envelope.

## Phase 4 employee management

- Supabase-backed employee, department, and designation records
- Employee search, filters, sorting, pagination, profile view, add and edit
- Activate/deactivate and recoverable soft deletion
- Role-protected create, edit, status, and delete operations
- 12 built-in avatars, initials avatars, color selection, and square-cropped uploads

Employee endpoints are available under `/api/v1/employees`. To prepare a fresh
database, run:

```bash
npm run db:deploy -w backend
npm run db:seed -w backend
```

## Phase 5 departments and designations

- Live organization structure with department and designation employee counts
- Add, edit, search, and soft-delete departments
- Add, edit, move, level, and soft-delete designations
- Safe-delete rules prevent removal while employees or active child records exist
- HR Admin and Super Admin protected write operations

The management screen is available at `/dashboard/departments`, backed by the
`/api/v1/organization` endpoints.

## Phase 6 attendance management

- Current-month daily attendance records and monthly pulse calendar
- Employee check-in/check-out with working-time, late, early-leave, and overtime metrics
- HR manual attendance updates with status and notes
- Date range, department, employee, and status filters
- Attendance correction requests with Manager/HR approval or rejection
- Summary cards and client-side CSV report export

The attendance workspace is available at `/dashboard/attendance`, backed by
the `/api/v1/attendance` endpoints. The Phase 6 migration adds the `attendance`
and `attendance_corrections` tables.

## Phase 7 leave management

- Seven configurable leave types with annual employee balances
- Employee leave applications, half-day requests, reasons, and small attachments
- Available, used, and pending balance tracking
- Leave history with pending, approved, rejected, and cancelled states
- Manager/HR approval and rejection comments
- Department/status filters and approved team leave calendar
- Overlap, working-day, and insufficient-balance validation

The leave workspace is available at `/dashboard/leaves`, backed by the
`/api/v1/leaves` endpoints. The Phase 7 migration adds `leave_types`,
`leave_balances`, and `leave_requests`.

## Deployment targets

- Frontend: Vercel or Netlify, with `frontend` as the root directory
- Backend: Render, with `backend` as the root directory
- Database: Supabase PostgreSQL

Live demo links, screenshots, complete modules, and future improvements will be
added as their phases are approved and delivered.
