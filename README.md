# SuDu AI Production Order Management

A production order management application developed as part of the SuDu AI
Full Stack Developer pre-interview assignment. It provides operational
monitoring, production-order management, data-derived analytics, and browser-
persistent application preferences.

## Technology Stack

### Frontend
- Vue 3
- Vite
- Vue Router
- Pinia
- Axios
- Lucide Vue Next
- Plain CSS

### Backend
- Node.js
- Express.js
- Prisma ORM

### Database
- SQLite
- Prisma Better SQLite3 adapter

### Testing
- Jest
- Supertest

## Features

- **Overview** (`/overview`): order KPIs, overdue count, recent order activity,
  upcoming deadlines, and production status distribution.
- **Production Orders** (`/orders`): search, status filtering, due-date sorting,
  pagination, order details, creation, and backend-enforced forward status
  transitions (`PENDING` → `IN_PROGRESS` → `COMPLETED`).
- **Analytics** (`/analytics`): order status, creation-month trends, active
  workload, product distribution, and overdue analysis based on API records.
- **Settings** (`/settings`): browser-persisted landing-page, table-density,
  and in-app notification enable/duration preferences. Notifications cover
  order creation, status changes, validation, request failures, and partial
  success; they are in-app messages, not browser push notifications.
- Responsive navigation and shared Pinia-backed order data.
- A deterministic demo seed with 100 known order IDs (the six original orders
  and 94 additional records); existing non-seed orders are not deleted.

Seed dates use a fixed UTC anchor of December 28, 2026, including explicit
creation timestamps for all 100 demo orders. The data stays deterministic when
reseeded; overdue status is calculated against the current local date, so the
demo's overdue and upcoming counts change as calendar time advances.

The application does not implement authentication. Completion timing and
on-time completion metrics are not reported because the database does not
record a completion timestamp.

## Project Structure

- `frontend/` - Vue application, views, components, router, store, and API client.
- `backend/` - Express REST API, Prisma schema, migrations, seed, and tests.
- `docs/` - Architecture, technology rationale, and historical implementation
  documentation, including the [AI usage log](docs/AI_USAGE_LOG.md).

## Development Status

The frontend, Express API, Prisma/SQLite persistence, API integration tests,
deterministic seed dataset, and four routed application pages are implemented.

## Run Locally

Use Node.js 24.24.0 for backend commands because the SQLite native adapter must
match the active Node ABI.

### Backend

```bash
cd backend
cp .env.example .env  # only if backend/.env does not already exist
```

Set `PORT=5001` in `backend/.env` to match the Vite development proxy. Preserve
the database URL:

```dotenv
DATABASE_URL="file:./dev.db"
PORT=5001
```

Then run:

```bash
export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"
npm install
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

The seed upserts its 100 known demo orders by `orderId`. It does not reset the
database or delete additional records; existing records using a demo ID are
updated to the values defined by the seed.

### Frontend

In another terminal:

```bash
cd frontend
cp .env.example .env  # only if frontend/.env does not already exist
```

Set `VITE_USE_MOCK_DATA=false` in `frontend/.env`, then run:

```bash
npm install
npm run dev
```

The frontend runs on port 5173 and proxies `/api` requests to
`http://localhost:5001`. Mock mode is available by setting
`VITE_USE_MOCK_DATA=true`.

### Tests and Database Tools

```bash
cd backend
npm test
npx prisma migrate status
npm run db:studio
```

The API integration tests use the isolated `backend/test.db`; they do not use
the development database.

Frontend logic tests use Node's built-in test runner and require no additional
test dependency:

```bash
cd frontend
npm test
npm run build
```

## Architecture Documentation

- [Database architecture](docs/DATABASE_ARCHITECTURE.md)
- [Technology and design rationale](docs/TECH_STACK_AND_DESIGN_RATIONALE.md)
- [Phase 2 database implementation report](docs/PHASE_2_IMPLEMENTATION_REPORT.md)
- [AI usage log](docs/AI_USAGE_LOG.md)
