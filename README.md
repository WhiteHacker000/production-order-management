# Production Order Management System

A production order management dashboard developed as part of
the SuDu AI Full Stack Developer pre-interview assignment.

## Technology Stack

### Frontend
- Vue 3
- Vite
- Pinia
- Axios

### Backend
- Node.js
- Express.js
- Prisma ORM

### Database
- SQLite

### Testing
- Jest
- Supertest

## Project Structure

- frontend/ - Vue.js application
- backend/ - Express.js REST API
- docs/ - Architecture and technical documentation

## Development Status

- [x] Repository Setup
- [ ] Frontend Development
- [ ] Database Integration
- [ ] Backend Development
- [ ] Backend Testing
- [ ] Frontend-Backend Integration
- [ ] Documentation

## Frontend development

```bash
cd frontend
npm install
npm run dev
```

The frontend is in mock mode by default, so it runs without a backend. Mock data is
implemented separately in `frontend/src/services/mockOrderService.js`.

To connect the real API:

1. Copy `frontend/.env.example` to `frontend/.env`.
2. Set `VITE_API_BASE_URL` to the backend API base URL.
3. Set `VITE_USE_MOCK_DATA=false`.

The real backend must implement `GET /api/orders`, `POST /api/orders`, and
`PATCH /api/orders/:id`. No mock fallback occurs when real API mode is selected.

## Database setup

The Phase 2 database layer uses SQLite with Prisma ORM 7 and the
`@prisma/adapter-better-sqlite3` driver adapter.

From the repository root:

```bash
cd backend
cp .env.example .env  # create this file if it does not already exist
npm install
export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run db:studio
```

The development database URL is:

```dotenv
DATABASE_URL="file:./dev.db"
```

Database commands:

- `npx prisma migrate status` - inspect migration state.
- `npx prisma migrate deploy` - apply pending migrations.
- `npm run db:seed` - idempotently seed six production orders.
- `npm run db:studio` - open Prisma Studio.

Backend REST API routes are not implemented yet. This section covers the database
foundation only.