# AI Usage Log

**SuDu AI — Production Order Management System**

| Project detail | Description |
| --- | --- |
| Project | Production Order Management System |
| Role | Full Stack Developer Intern — Pre-Interview Assignment |
| AI tools used | ChatGPT and GitHub Copilot |
| Development approach | Developer-led, AI-assisted software engineering |

## 1. Introduction

This document describes how artificial intelligence tools were used during
planning, development, debugging, testing, and refinement of the Production
Order Management System for the SuDu AI internship assignment.

The work followed a developer-led, AI-assisted approach. AI tools helped
accelerate technical research, implementation, debugging, and documentation.
Project direction, development priorities, repository management, and final
implementation decisions remained under the developer’s supervision.

Two AI tools were primarily used:

1. **ChatGPT:** Technical discussions, requirement analysis, architecture
   planning, technology evaluation, prompt engineering, and implementation
   reviews.
2. **GitHub Copilot:** Code generation, repository-level implementation,
   debugging assistance, automated test development, and code refinement.

No other AI tools were used during development. Free usage limits informed a
workflow that reduced unnecessary interactions and reserved coding-focused AI
usage for substantial implementation tasks.

## 2. Initial Requirement Analysis and Planning

### 2.1 Assignment review

The developer first read the assignment document from SuDu AI to understand the
application objectives, required and optional features, frontend and backend
expectations, database requirements, testing expectations, and submission
requirements. The assignment was then shared with ChatGPT.

### 2.2 Requirement breakdown

ChatGPT organized the assignment into mandatory and optional requirements. The
developer cross-checked that breakdown against the original assignment.
ChatGPT also helped explain production order lifecycle, status transitions,
manufacturing information management, operational dashboards, production
analytics, and the relationship between frontend workflows, backend rules, and
persistent data.

### 2.3 Development phases

Under the developer’s direction, the work was divided into manageable phases.
ChatGPT helped structure the phases, identify dependencies, and establish
priorities. Core application requirements were prioritized before optional
improvements.

## 3. AI Tools and Responsibilities

### 3.1 ChatGPT — technical discussion and architecture planning

ChatGPT served as a technical reasoning and planning assistant.

- **Technology evaluation:** Discussed frontend, backend, database, ORM, state
  management, API communication, and testing alternatives and trade-offs.
- **Architecture discussions:** Reviewed component organization, backend
  service/controller boundaries, database access, API boundaries, centralized
  state, error handling, and business-rule enforcement.
- **Technical explanations:** Helped the developer understand Vue 3, Pinia, REST
  APIs, Express.js, Prisma, migrations and constraints, asynchronous JavaScript,
  testing, and accessibility.
- **Implementation review:** Reviewed reports, terminal output, snippets, and
  observed issues to identify missing functionality, edge cases, and potential
  architectural concerns, and to prepare targeted instructions for Copilot.

ChatGPT acted as a reasoning layer between implementation results and follow-up
development tasks.

### 3.2 GitHub Copilot — implementation and debugging

GitHub Copilot was primarily used in Agent mode for coding-intensive work.

| Area | AI-assisted activities |
| --- | --- |
| Frontend | Vue components, views, routing, and UI interactions |
| Backend | API services, validation, and business logic |
| Database | Seed-data implementation and database-related changes |
| State management | Pinia stores and action handling |
| Analytics | Data-processing utilities and dashboard calculations |
| Notifications | Centralized notification store and event handling |
| Testing | Frontend and backend test cases |
| UI/UX | CSS refinement, animations, and glassmorphism |
| Documentation | README and technical documentation updates |

Copilot was asked to inspect the repository before substantial changes,
including its structure, existing components, API, database configuration, and
working functionality. Detailed instructions generally included requirements,
constraints, affected files, expected behavior, preservation requirements,
testing, and expected reports. Issues were first investigated through terminal
or browser observations before being passed to AI tools.

## 4. Prompt Engineering and Resource Optimization

### 4.1 Structured implementation prompts

ChatGPT helped prepare Markdown prompts containing project context, objectives,
functional requirements, technical constraints, affected components, expected
behavior, testing requirements, preservation instructions, and reporting
expectations. This reduced ambiguity and unnecessary clarification cycles.

### 4.2 AI usage workflow

The general workflow was:

1. Discuss the problem and architecture with ChatGPT.
2. Prepare a comprehensive Markdown implementation prompt.
3. Submit it to GitHub Copilot Agent mode.
4. Have Copilot inspect and implement the requested changes.
5. Execute commands and inspect results independently.
6. Share reports or observed issues with ChatGPT.
7. Prepare targeted follow-up instructions when needed.

Routine Bash commands, terminal repository inspection, and Git operations were
generally handled independently to reserve Copilot usage for coding-intensive
work.

## 5. AI-Assisted Implementation Activities

### 5.1 Frontend development

AI assistance contributed to the Vue 3 component-based frontend, routed
dashboard views, production-order workspace, search and filtering, order forms,
details dialogs, status updates, loading/empty/error states, responsive
navigation, settings, and application preferences. The developer directed
requirements and evaluated the resulting interface.

### 5.2 Backend development

Copilot assisted with Express.js implementation while ChatGPT helped evaluate
architecture and business logic. Work included request validation, service
organization, controllers, routes, HTTP responses, error handling, and status
updates.

Backend status transitions are enforced as:

```text
PENDING → IN_PROGRESS → COMPLETED
```

Invalid transitions return HTTP 409 Conflict, so the rule is enforced by the
backend as well as reflected in the UI.

### 5.3 Database implementation

AI assistance contributed to Prisma and SQLite architecture discussions,
migration planning, constraints, seed implementation, and integrity
verification. The seed was expanded to 100 deterministic demo orders. The
developer reviewed repeated seed behavior and preservation of existing records.

### 5.4 Analytics

Analytics were planned and implemented to derive metrics from production order
records. They include status distribution, monthly order-creation trends,
workload, product distribution, and overdue orders. Metrics unavailable in the
schema are not claimed: there is no completion timestamp, so the app does not
calculate actual completion time or on-time completion performance.

### 5.5 Notifications

AI assistance contributed to a centralized in-app notification system with
success, error, warning, and informational messages; notification preferences;
configurable duration; duplicate-event prevention; partial-success handling;
accessible announcements; and focus-aware automatic dismissal. These messages
are in-app notifications, not browser push notifications.

### 5.6 UI and visual refinement

CSS and UI refinement followed the dark visual theme and restrained green
accent. Work included selective glass surfaces, modal and notification styling,
hover feedback, page transitions, sidebar motion, responsive refinements, and
reduced-motion support.

## 6. Debugging and Problem-Solving Workflow

When an issue occurred, the developer first investigated it using available
tools, including browser Developer Tools, the console and Network panels,
terminal output, and manual interaction. Network inspection helped identify API
requests, response codes, and communication failures.

Relevant errors and observations were then shared with ChatGPT to organize the
findings and investigate possible causes. When code changes were needed,
targeted instructions were prepared for Copilot.

The iterative cycle was:

1. Observe unexpected behavior.
2. Inspect browser or terminal output.
3. Record relevant evidence.
4. Discuss the issue with ChatGPT.
5. Prepare a targeted Copilot prompt.
6. Implement the correction.
7. Run tests and inspect behavior.
8. Repeat if needed.

## 7. Testing and Quality Assurance

AI assistance helped identify edge cases, prepare tests, and review code.
Command execution and examination of actual results remained part of the
developer’s responsibilities.

### 7.1 Recorded automated verification

| Verification | Result |
| --- | --- |
| Frontend automated tests | 18 passed |
| Frontend production build | Passed |
| Backend Jest/Supertest tests | 15 passed |
| Database migration verification | No pending migrations |
| Git diff whitespace check | Passed |

### 7.2 Code reviews

Read-only Copilot reviews helped identify issues involving notification
behavior, state management, missing analytics periods, preference functionality,
accessibility, duplicate announcements, and focus management. ChatGPT helped
evaluate the findings and prepare implementation instructions.

### 7.3 Manual functional verification

The developer manually checked major application workflows, including
navigation, order creation, status changes, analytics, settings, UI controls,
and notification behavior. Browser-level verification of some accessibility
scenarios—particularly screen-reader announcements and notification placement
at short viewport heights—remained a limitation.

## 8. Developer Responsibilities and Independent Contributions

AI tools contributed to implementation, but project ownership remained with the
developer.

- **Project direction:** Reviewed the assignment, established direction,
  guided phases, prioritized features, and selected relevant enhancements.
- **Development environment:** Managed directories, executed commands, handled
  environment and dependency activities, and ran verification.
- **Repository management:** Reviewed changes, managed Git operations and
  commits, preserved existing work, and maintained repository history.
- **Testing:** Executed frontend and backend tests, examined outputs, used
  browser Developer Tools, checked workflows, and evaluated requirements.
- **Technical decisions:** Discussed alternatives and trade-offs with ChatGPT,
  then evaluated recommendations against project needs.

For example, the developer rejected an unnecessarily complicated testing
approach involving four overlapping technologies and chose a more focused
two-technology approach.

## 9. Technical Learning Through AI Assistance

Discussions helped the developer explore Vue 3 architecture, Pinia reactivity,
frontend/backend communication, REST API design, Express organization, Prisma,
relational data, constraints and migrations, asynchronous requests, error
handling, Jest and Supertest, accessibility, state consistency, and Git-based
workflows.

## 10. Responsible Use of AI

The workflow followed these principles:

1. Review the assignment before using AI.
2. Cross-check AI-assisted requirement breakdowns against the assignment.
3. Evaluate implementation plans before execution.
4. Inspect existing functionality before modifying it.
5. Avoid unnecessary dependencies and unrelated features.
6. Examine actual test results.
7. Evaluate recommendations against project requirements.
8. Keep engineering decisions, verification, and delivery under developer
   supervision.

This log summarizes categories of assistance; it is not a verbatim archive of
every prompt or interaction.

## 11. Conclusion

The Production Order Management System was developed through a developer-led,
AI-assisted engineering workflow. ChatGPT primarily supported technical
reasoning, requirement analysis, architecture discussions, prompt engineering,
and implementation reviews. GitHub Copilot primarily supported coding-intensive
implementation, debugging, test development, and UI refinement.

The developer directed the project, evaluated technical alternatives, managed
the repository, ran verification, and examined application functionality.
Structured prompts and differentiated AI responsibilities helped make use of
limited AI resources while maintaining developer control over technical
direction.
