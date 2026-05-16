# Smart Leads Dashboard

A full-stack Lead Management Dashboard built with the MERN stack + TypeScript. Features JWT auth, RBAC, advanced filtering, debounced search, CSV export, dark mode, and Docker support.

---

## Tech Stack

**Frontend:** React 19 · TypeScript · TailwindCSS · Redux Toolkit · React Router v7 · Axios  
**Backend:** Node.js · Express · TypeScript · MongoDB · Mongoose · JWT · bcryptjs  
**DevOps:** Docker · Docker Compose · Nginx

---

## Features

- **JWT Authentication** — Register, login, protected routes, httpOnly cookies
- **Role-Based Access Control** — `admin` sees all leads; `sales` sees only their own
- **Leads CRUD** — Create, read, update, delete with full validation
- **Advanced Filtering** — Filter by status, source, search (name/email), sort by latest/oldest; all filters combine
- **Debounced Search** — 400ms debounce on the search input
- **Backend Pagination** — 10 records/page with full metadata (`total`, `totalPages`, `hasNextPage`, etc.)
- **CSV Export** — Export filtered leads as `.csv`
- **Stats Dashboard** — Lead counts by status and source with visual bar chart
- **Dark Mode** — Toggleable, persisted to localStorage, respects OS preference
- **Responsive UI** — Mobile-first, collapsible sidebar

---

## Project Structure

```
smart-leads-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── controllers/    # authController, leadController
│   │   ├── middleware/     # auth, errorHandler, validation
│   │   ├── models/         # User, Lead
│   │   ├── routes/         # authRoutes, leadRoutes
│   │   ├── types/          # TypeScript interfaces
│   │   ├── utils/          # jwt, response helpers
│   │   └── server.ts
│   ├── Dockerfile
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/       # ProtectedRoute, GuestRoute
│   │   │   ├── layout/     # Sidebar
│   │   │   ├── leads/      # LeadFormModal, LeadRow, LeadsFilterBar, StatsCards, LeadDetailDrawer
│   │   │   └── ui/         # Badge, Spinner, EmptyState, Pagination, ConfirmModal
│   │   ├── hooks/          # useDebounce, useDarkMode, useAppDispatch
│   │   ├── pages/          # LoginPage, RegisterPage, DashboardPage, LeadsPage
│   │   ├── services/       # api.ts, authService, leadService
│   │   ├── store/          # Redux store + slices (auth, leads)
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # colors, formatDate, downloadCSV
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## Quick Start (Local)

### Prerequisites

- Node.js 18+
- MongoDB running locally or a MongoDB Atlas URI
- npm or yarn

### 1. Clone & install

```bash
git clone <repo-url>
cd smart-leads-dashboard

# Backend
cd backend
cp .env.example .env        # fill in your values
npm install
npm run dev

# Frontend (new terminal)
cd ../frontend
cp .env.example .env
npm install
npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://localhost:5000

### 2. Environment variables

**backend/.env**

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/smart-leads
JWT_SECRET=your_strong_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**frontend/.env**

```
VITE_API_URL=http://localhost:5000/api
```

---

## Docker Setup

```bash
# From project root
cp backend/.env.example backend/.env   # set JWT_SECRET at minimum
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- MongoDB: localhost:27017

---

## API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

### Auth

| Method | Endpoint         | Auth | Description            |
| ------ | ---------------- | ---- | ---------------------- |
| POST   | `/auth/register` | No   | Register new user      |
| POST   | `/auth/login`    | No   | Login                  |
| POST   | `/auth/logout`   | No   | Logout (clears cookie) |
| GET    | `/auth/me`       | Yes  | Get current user       |

**Register / Login body:**

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123",
  "role": "sales"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt>",
    "user": {
      "id": "...",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "sales"
    }
  }
}
```

### Leads

| Method | Endpoint            | Auth | Role | Description                       |
| ------ | ------------------- | ---- | ---- | --------------------------------- |
| GET    | `/leads`            | Yes  | Any  | List leads (filters + pagination) |
| GET    | `/leads/:id`        | Yes  | Any  | Get single lead                   |
| POST   | `/leads`            | Yes  | Any  | Create lead                       |
| PUT    | `/leads/:id`        | Yes  | Any  | Update lead                       |
| DELETE | `/leads/:id`        | Yes  | Any  | Delete lead                       |
| GET    | `/leads/stats`      | Yes  | Any  | Status & source stats             |
| GET    | `/leads/export/csv` | Yes  | Any  | Export CSV                        |

**Query params for GET /leads:**

| Param    | Type                                          | Example             |
| -------- | --------------------------------------------- | ------------------- |
| `status` | `New` \| `Contacted` \| `Qualified` \| `Lost` | `?status=Qualified` |
| `source` | `Website` \| `Instagram` \| `Referral`        | `?source=Instagram` |
| `search` | string                                        | `?search=rahul`     |
| `sort`   | `latest` \| `oldest`                          | `?sort=latest`      |
| `page`   | number                                        | `?page=2`           |
| `limit`  | number (max 50)                               | `?limit=10`         |

**Paginated response:**

```json
{
  "success": true,
  "message": "Leads fetched successfully",
  "data": [...],
  "meta": {
    "total": 47,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

**Create/Update lead body:**

```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "status": "New",
  "source": "Instagram",
  "notes": "Interested in premium plan"
}
```

---

## RBAC — Role-Based Access Control

| Action             | Admin    | Sales         |
| ------------------ | -------- | ------------- |
| View all leads     | ✅       | ❌ (own only) |
| Create lead        | ✅       | ✅            |
| Edit own leads     | ✅       | ✅            |
| Edit others' leads | ✅       | ❌            |
| Delete lead        | ✅       | ✅ (own only) |
| View stats         | ✅ (all) | ✅ (own)      |
| Export CSV         | ✅ (all) | ✅ (own)      |

---

## TypeScript Notes

- All interfaces defined in `backend/src/types/index.ts` and `frontend/src/types/index.ts`
- `any` is not used anywhere — strict mode enabled on both sides
- Mongoose documents use typed `Document` interfaces
- Redux state fully typed via `RootState` and `AppDispatch`
- Axios responses typed with `ApiResponse<T>` generic

---
