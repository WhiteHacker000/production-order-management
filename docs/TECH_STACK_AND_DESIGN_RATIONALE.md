# Technical Stack and Design Rationale

This document records the key design and technology decisions made for the SuDu AI Production Order Management application, including the reasoning behind each choice.

## 1. UI/UX Design

We chose a jet-black interface with restrained green accents to align the application with SuDu AI's existing visual identity and create a consistent experience across its ecosystem.

The dashboard is designed around operational efficiency. Production users should be able to reach common tasks—such as viewing orders, checking status, creating an order, and tracking progress—with minimal clicks and unnecessary navigation. Clear visual hierarchy, recognizable actions, and consistent button styles help users identify the next step quickly.

## 2. Frontend Stack

**Vue 3** was selected for its component-based architecture and reactive system. It allows the dashboard to update when production-order data changes while keeping the interface divided into maintainable components.

**Vite** provides a fast development server, Hot Module Replacement, and optimized production builds. It offers an efficient development workflow for our Vue application.

**Pinia** manages shared application state. Order data is used by multiple components, so a centralized store keeps those components synchronized and avoids excessive prop passing.

**Vue Router 4** separates the operational overview, production-order workspace, analytics, and settings into independent destinations. A shared application shell retains navigation and Pinia state across route changes, while browser history and direct URLs remain available.

**Axios** provides a reusable HTTP client with centralized base URL and JSON request configuration. The service layer keeps endpoint calls out of Vue components and passes API errors to the Pinia store for consistent user-facing handling. The current client does not add interceptors or a custom timeout.

The custom visualizations use SVG and CSS rather than a charting package. The current analytics operate on a modest order dataset, so native shapes keep the bundle and dependency surface small while supporting the required status, trend, workload, product, and overdue views.

Application preferences are stored in browser `localStorage` because the prototype has no user-preference API or authentication. The settings page persists display preferences, the in-app notification enable switch, and notification duration. A Pinia notification store centralizes success, error, warning, and informational messages raised by order actions; production-order records continue to flow through the backend service.

## 3. Backend Stack

**Node.js** was chosen because the backend mainly handles I/O-bound work such as HTTP requests and database operations. Its asynchronous, non-blocking I/O model is suitable for this type of application, and using JavaScript across the frontend and backend reduces language fragmentation.

**Express.js** provides the routing and middleware needed to build the REST API. It gives us control over the backend structure without imposing a heavier framework than the current application requires. NestJS would be a valid option for a larger system needing more built-in architectural conventions, but that additional structure is not currently necessary.

## 4. Database and Data Access

**SQLite** was selected because the current application has structured relational data and does not require a separately managed database server. It supports SQL, transactions, and constraints while keeping local setup and deployment simple.

**Prisma 7** provides schema management, migrations, and a consistent client for database operations. It reduces repetitive data-access code while still allowing raw SQL where required.

We also enforce important rules at the database level—for example, unique order IDs and positive quantities—so data integrity does not depend only on frontend validation.

SQLite is appropriate for the current scope. If the application grows into a multi-user production deployment with heavier concurrent writes or distributed infrastructure, PostgreSQL should be evaluated.

## 5. Testing Stack

**Jest** provides the test runner, assertions, and mocking capabilities needed to verify application logic in a repeatable way.

**Supertest** allows us to exercise Express endpoints through HTTP-style requests and verify response codes and payloads. Together, they help test both backend behaviour and API contracts without relying solely on manual testing.

## 6. Application Architecture

We separated the frontend, backend, service layer, and database responsibilities to reduce coupling and make each part easier to maintain.

- **Frontend:** Handles presentation, user interaction, and client-side state.
- **Router and views:** Keep each application destination focused while sharing the persistent shell.
- **Service layer:** Keeps API communication separate from UI components.
- **Backend routes and controllers:** Receive HTTP requests and return responses.
- **Business logic:** Applies application rules and coordinates operations.
- **Prisma and database:** Handle persistence and data integrity.

This separation means that changes to one layer are less likely to require changes throughout the application. It also gives us clearer boundaries for testing and leaves room to evolve individual parts as requirements change.

## 7. Demo Data and Analytics

The seed adds 94 deterministic synthetic orders to the six original demo
identifiers. The records use the existing Prisma schema and are upserted by
`orderId`; the seed does not reset the database or delete user-created records.
Overview and analytics values are computed from API records rather than
hardcoded. Overdue means a due date before the local current date while status
is not `COMPLETED`. The API exposes the existing `createdAt` timestamp for
creation trends; because the schema has no completion timestamp, the application
does not claim to measure completion duration or on-time completion.

---

## Decision Principle

We selected technologies based on the application's current requirements, maintainability, and operational complexity—not simply because they are popular. The choices are appropriate for the present project scope, while alternatives such as PostgreSQL or a more structured backend framework remain valid options if future requirements justify them.
