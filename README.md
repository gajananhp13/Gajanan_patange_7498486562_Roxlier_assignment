# Store Rating Platform — Full-Stack Coding Challenge

A full-stack web application built with **React**, **Express**, **TypeScript**, and **PostgreSQL**.

Users can browse and rate stores on the platform. A single login system serves all roles — System Administrator, Store Owner, and Normal User — each with a dedicated dashboard and feature set.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, React Router v6, TanStack Query, React Hook Form, Zod |
| Backend | Node.js, Express, TypeScript, Prisma ORM |
| Database | PostgreSQL 16 (Docker) |
| Auth | JWT in httpOnly cookies (7-day expiry) |
| Validation | Zod — runs on both frontend and backend |
| Testing | Vitest (frontend + backend) |

---

## Project Structure

```
/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # DB models: User, Store, Rating
│   │   ├── migrations/          # SQL migration files
│   │   └── seed.ts              # Demo data
│   ├── src/
│   │   ├── config/              # Prisma client, env validation
│   │   ├── controllers/         # Route handlers
│   │   ├── middleware/          # Auth, validation, error handler
│   │   ├── repositories/        # Prisma queries
│   │   ├── routes/              # Express routers
│   │   ├── schemas/             # Zod request schemas
│   │   ├── services/            # Business logic
│   │   └── utils/               # JWT, pagination, error class
│   └── tests/
├── frontend/
│   └── src/
│       ├── api/                 # Fetch wrapper + all API calls
│       ├── components/          # Layout, ProtectedRoute, UI primitives
│       ├── context/             # AuthContext (TanStack Query)
│       ├── pages/               # One page per route
│       ├── schemas/             # Zod form schemas
│       └── types/               # Shared TypeScript types
├── docker-compose.yml
└── package.json                 # npm workspaces root
```

---

## Prerequisites

Make sure these are installed before starting:

- **Node.js** v18 or higher — https://nodejs.org
- **Docker Desktop** — https://www.docker.com/products/docker-desktop (runs PostgreSQL locally)
- **npm** v9 or higher (ships with Node.js)

---

## Setup — Step by Step

### Step 1 — Clone and install dependencies

```bash
npm install
```

This installs packages for both `backend` and `frontend` workspaces from the project root.

---

### Step 2 — Create the environment file

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and update the values:

```env
# PostgreSQL connection — matches the Docker Compose defaults exactly, no changes needed for local dev
DATABASE_URL="postgresql://store_user:store_password@localhost:5432/store_rating_platform?schema=public"

# Secret used to sign JWT tokens — replace with any long random string (min 16 characters)
JWT_SECRET="replace-with-a-long-random-secret"

# Allowed frontend origin for CORS — keep as-is for local development
CLIENT_ORIGIN="http://localhost:5173"

# Port the API server listens on
PORT=4000
```

> **Using Supabase?** Replace `DATABASE_URL` with your Supabase connection string from  
> Supabase Dashboard → Settings → Database → Connection String → URI. Keep `?schema=public` at the end.

---

### Step 3 — Start the database

```bash
npm run db:up
```

Starts a PostgreSQL 16 container in the background via Docker Compose. Wait about 5 seconds before moving to the next step.

---

### Step 4 — Run database migrations

```bash
npm run db:migrate
```

Creates all tables, constraints, and indexes defined in `backend/prisma/schema.prisma`.  
When Prisma prompts for a migration name, type anything (e.g. `init`) or press Enter.

---

### Step 5 — Seed demo data

```bash
npm run db:seed
```

Populates the database with demo users, stores, and ratings.  
**All seed accounts use the same password: `Password@123`**

| Role | Email | What you can do |
|---|---|---|
| System Administrator | `admin@example.com` | Full dashboard, manage users and stores |
| Store Owner | `owner.harbor@example.com` | View own store's ratings dashboard |
| Normal User | `customer.one@example.com` | Browse stores, submit and update ratings |

---

### Step 6 — Start the application

```bash
npm run dev
```

Starts both servers at the same time:

| Service | URL |
|---|---|
| Frontend (React + Vite) | http://localhost:5173 |
| Backend API (Express) | http://localhost:4000/api |

Open http://localhost:5173 in your browser and log in with any of the seed accounts above.

---

## Features by Role

### System Administrator

- Dashboard showing **total users**, **total stores**, and **total submitted ratings**
- **Create users** — name, email, password, address, and role (Admin / Normal / Owner)
- **Create stores** — name, email, address, and optional owner assignment
- **User list** — filterable by name, email, address, role — all columns sortable asc/desc
- **Store list** — filterable by name, email, address — all columns sortable including rating
- **User detail view** — shows name, email, address, role; if the user is a Store Owner, their store's average rating is also displayed
- Logout

### Normal User

- **Sign up** via registration page (name, email, address, password)
- **Browse all stores** — name, address, overall rating, and personal submitted rating visible in the table
- **Search** stores by name or address
- **Submit or update a rating** (1 to 5) directly from the store list
- All store columns sortable asc/desc including overall rating and personal rating
- **Update password** from the sidebar
- Logout

### Store Owner

- **Dashboard** — shows store name, average rating, and total number of ratings received
- **Raters table** — lists every user who rated the store with their name, email, address, and submitted value
- All columns in the raters table sortable asc/desc
- **Update password** from the sidebar
- Logout

---

## Form Validation Rules

Enforced on both the **frontend** (Zod + React Hook Form) and the **backend** (Zod middleware) independently:

| Field | Rule |
|---|---|
| Name | Minimum 20 characters, maximum 60 characters |
| Address | Maximum 400 characters |
| Password | 8–16 characters, at least one uppercase letter, at least one special character |
| Email | Standard email format, stored in lowercase |
| Rating | Integer between 1 and 5 (inclusive) |

---

## Running Tests

```bash
# Run all tests
npm run test

# Backend only
npm --workspace backend run test

# Frontend only
npm --workspace frontend run test
```

Tests cover all Zod validation schemas on both sides — email normalisation, password rules, name length, address length, and rating bounds.

---

## All Available Commands

```bash
# Development
npm run dev               # start frontend + backend together
npm run dev:backend       # start backend only (tsx watch, auto-restarts)
npm run dev:frontend      # start frontend only (Vite HMR)

# Build
npm run build             # compile backend TS + build frontend bundle

# Database
npm run db:up             # start PostgreSQL container
npm run db:down           # stop the container (data volume is preserved)
npm run db:migrate        # run Prisma migrations
npm run db:seed           # seed demo data (wipes existing data first)

# Tests
npm run test              # run all tests
```

### Full database reset

```bash
npm run db:down && npm run db:up && npm run db:migrate && npm run db:seed
```

---

## API Reference

Base URL: `http://localhost:4000/api`

Auth is handled via a JWT stored in a `store_rating_token` httpOnly cookie set on login.

### Authentication

| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/auth/signup` | Public | Register a new normal user |
| `POST` | `/auth/login` | Public | Log in, sets auth cookie |
| `POST` | `/auth/logout` | Any logged-in | Clears auth cookie |
| `GET` | `/auth/me` | Any logged-in | Returns current user |
| `PATCH` | `/auth/password` | Any logged-in | Update own password |

### Stores

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/stores` | Normal user | List stores with search, sort, pagination; includes user's own rating |
| `PUT` | `/stores/:id/rating` | Normal user | Submit or update a rating (1–5) |

### Admin

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/admin/dashboard` | Admin | Total counts of users, stores, ratings |
| `POST` | `/admin/users` | Admin | Create a user with any role |
| `GET` | `/admin/users` | Admin | List users with filter, sort, pagination |
| `GET` | `/admin/users/:id` | Admin | User detail — includes store rating if owner |
| `POST` | `/admin/stores` | Admin | Create a store |
| `GET` | `/admin/stores` | Admin | List stores with filter, sort, pagination |

### Owner

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/owner/dashboard` | Owner | Store info, average rating, raters list |

---

## Troubleshooting

**`npm run db:migrate` fails with a connection error**  
PostgreSQL may still be starting up. Wait a few seconds after `npm run db:up` and retry.

**Port 5432 already in use**  
Another PostgreSQL instance is running locally. Stop it, or change the port in `docker-compose.yml` and update `DATABASE_URL` in `backend/.env` to match.

**Login succeeds but every page is blank or redirects in a loop**  
Verify that `CLIENT_ORIGIN` in `backend/.env` exactly matches the URL in your browser, including the port. A mismatch causes the browser to reject the auth cookie.

**`Error: @prisma/client did not initialize yet`**  
Run `npm --workspace backend run prisma:generate` to regenerate the Prisma client, then start the server again.
