# Database Architecture

## Technology Selection

The backend uses SQLite as the database engine and Prisma ORM 7.10.1 as the
database access layer. JavaScript ES modules are used throughout the backend.

## Why SQLite

SQLite is suitable for this assignment because the prototype is local, low-volume,
and does not require a separate database server. It provides a real relational
database, transactions, indexes, unique constraints, and CHECK constraints with
minimal operational setup.

SQLite is not a drop-in solution for high-concurrency, horizontally scaled,
multi-process production workloads. It will be replaced or migrated when the
application requires concurrent multi-server writes or independent database
availability.

## Why Prisma

Prisma provides typed data access, migration tracking, a centralized client,
idempotent upsert operations, and tooling such as Prisma Studio. The existing
Prisma 7 configuration and generated client are preserved.

## Prisma 7 Driver Adapter Architecture

Prisma 7 uses the SQLite driver adapter:

Application / seed script
  -> Prisma Client
  -> `PrismaBetterSqlite3`
  -> `better-sqlite3`
  -> SQLite `dev.db`

The reusable client is configured in `backend/src/config/database.js`.
`DATABASE_URL` is loaded from `backend/.env` and must be present before the
adapter or client is created.

## ProductionOrder Schema

| Field | Type | Requirements |
| --- | --- | --- |
| `id` | Integer | Primary key; autoincrement |
| `orderId` | String | Unique manufacturing order identifier |
| `productName` | String | Required product description |
| `quantity` | Integer | Required and greater than zero |
| `status` | String | Defaults to `PENDING` |
| `dueDate` | DateTime | Required expected completion date |
| `createdAt` | DateTime | Defaults to the current timestamp |
| `updatedAt` | DateTime | Updated automatically by Prisma |

The primary key is `id`. `orderId` is a unique key and is the seed identifier.

## Indexes

- `ProductionOrder_status_idx`: supports filtering by production status.
- `ProductionOrder_dueDate_idx`: supports due-date sorting and range queries.
- `ProductionOrder_createdAt_idx`: supports chronological queries and auditing.
- `ProductionOrder_orderId_key`: enforces unique order IDs and supports lookup.

## Quantity Constraint

The new table recreation migration adds:

```sql
CHECK ("quantity" > 0)
```

This is database-level protection. Prisma, raw SQL, seed scripts, and API code
all pass through this constraint. API-level validation remains in the Express
request layer and should continue to be exercised independently of database
constraints.

## Migration Strategy

The original migration remains unchanged. A later migration recreates
`ProductionOrder` with a positive-quantity CHECK, copies existing records,
drops the old table, renames the new table, and recreates all indexes.

SQLite does not support `ALTER TABLE ADD CONSTRAINT`, so table recreation is
the appropriate migration mechanism. Foreign keys are temporarily disabled
during the operation.

Before applying migrations in a real environment, take a database backup.
Migrations should be reviewed and tested against a copy of production data.

## Seeding

`backend/prisma/seed.js` combines the six original production orders with 94
deterministic records from `backend/prisma/data/production-orders.js`. It uses
`productionOrder.upsert()` with `orderId` as the unique key, then disconnects
Prisma. Re-running the seed updates these 100 known demo records rather than
creating duplicates. It does not reset the database or delete orders outside
the seed; additional records already in the database remain untouched. Existing
demo IDs are upserted to the field values in the seed, so status changes made to
those demo records are restored when the seed is run.

All 100 seeded records have explicit `createdAt` timestamps. The 94 generated
records use a fixed UTC anchor of **December 28, 2026** so product names,
quantities, statuses, due dates, and creation timestamps are repeatable. The
six original order IDs also have fixed creation timestamps. This fixed demo
timeline does not move as calendar time advances: orders that are upcoming on
the anchor date may later be overdue. Overdue is not a stored status; it is
calculated at runtime from `dueDate` being before the current local date and
`status` not being `COMPLETED`.

Run:

```bash
cd backend
npm run db:seed
```

## Connection Management

`backend/src/config/database.js` creates one centralized Prisma client and
adapter. It throws a clear error when `DATABASE_URL` is missing. It also exports
`disconnectDatabase()` for explicit shutdown use.

Database.js owns database connectivity: environment loading, adapter creation,
Prisma client initialization, and database disconnection. The future Express
application entry point will own process lifecycle and graceful shutdown.
It should register `SIGINT` and `SIGTERM` handlers, stop accepting HTTP work,
and call `disconnectDatabase()` before exiting.

## Future PostgreSQL Migration

A later migration can change the Prisma datasource and introduce PostgreSQL
indexes and constraints. The table-recreation migration is SQLite-specific.
Application services should continue using Prisma methods so query semantics
can be preserved. The migration, connection string, and driver adapter must be
changed together, and a staged data migration and backup/rollback process should
be added.

## Prototype Limitations

- SQLite is a single-file local database.
- No authentication or authorization is implemented.
- Status values are database strings; the API validates supported status values.
- Database availability, replication, backups, and encryption at rest are not
  provisioned.
- The native `better-sqlite3` addon must be built for the active Node.js ABI.
