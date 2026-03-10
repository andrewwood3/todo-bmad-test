---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - prd.md
workflowType: 'architecture'
project_name: 'todo'
user_name: 'Andrew'
date: '2026-03-10'
lastStep: 8
status: 'complete'
completedAt: '2026-03-10'
---

# Architecture Decision Document - Todo

_Full-stack todo application architecture — decisions made collaboratively to ensure consistent AI agent implementation._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
The PRD defines 18 functional requirements across three categories:

- **Todo Management (FR1-FR6):** Standard CRUD operations — create, read, toggle completion, delete — plus automatic creation timestamps. Architecturally straightforward; a single resource with simple state transitions.
- **Data Persistence (FR7-FR10):** All mutations must be durably persisted before confirming to the UI. This rules out optimistic-only updates without server confirmation. The backend is the source of truth.
- **User Interface (FR11-FR15):** Empty, loading, and error states are first-class citizens. Responsive from 320px to 1920px. Visual distinction for completed items.
- **API (FR16-FR18):** RESTful, JSON-only, proper HTTP status codes. Small surface area — 4-5 endpoints.

**Non-Functional Requirements:**
12 NFRs that shape architecture:

- **Performance (NFR1-3):** API < 200ms, initial render < 1s, UI feedback < 100ms. These are easily achievable with the chosen stack and don't require caching layers or CDN.
- **Reliability (NFR4-6):** Zero data loss, graceful network recovery, correct state after refresh. The backend must confirm writes before the frontend reflects changes.
- **Maintainability (NFR7-9):** Clean separation, consistent conventions, extensible data model (future user_id). This drives the decision for a structured project layout with clear API boundaries.
- **Accessibility (NFR10-12):** Keyboard navigation, WCAG 2.1 Level A contrast, screen reader labels. Semantic HTML and ARIA attributes are sufficient.

**Scale & Complexity:**

- Primary domain: Full-stack web application
- Complexity level: Low — single-resource CRUD, no auth, no third-party integrations
- Estimated architectural components: ~8 (API server, router, controller, model/DB, React app, components, API client, styles)

### Technical Constraints & Dependencies

- Single developer / AI agent workflow
- No authentication in v1 (but data model must support future user_id)
- No real-time features needed
- JSON as sole data exchange format
- Modern evergreen browsers only
- No SEO requirements

### Cross-Cutting Concerns Identified

- Error handling (both client and server must handle failures gracefully)
- Loading state management (UI must always communicate current state)
- Data validation (server-side validation is authoritative)
- Responsive design (all components must work 320px-1920px)

## Starter Template Evaluation

### Primary Technology Domain

Full-stack web application (SPA frontend + REST API backend) based on project requirements.

### Starter Options Considered

Given the low complexity and the need for a simple, well-understood stack, three approaches were evaluated:

1. **Vite + React + TypeScript** (frontend) + **Express** (backend) — Two separate projects in a monorepo. Maximum simplicity, proven ecosystem, easy to understand.
2. **Next.js** — Full-stack framework. Overkill for this use case — SSR/SSG not needed, API routes add unnecessary abstraction for a simple REST API.
3. **T3 Stack** — Includes tRPC, Prisma, NextAuth. Far too heavy for a simple todo app with no auth.

### Selected Starter: Vite React + Express Monorepo

**Rationale:** The PRD emphasizes simplicity and deliberate minimalism. A Vite React frontend paired with a standalone Express API server is the simplest architecture that meets all requirements. Both are the most widely understood tools in their categories, aligning with NFR7 (new developer can understand the codebase quickly).

**Initialization Commands:**

```bash
# Create project root
mkdir todo && cd todo

# Frontend
npm create vite@latest client -- --template react-ts
cd client && npm install && cd ..

# Backend
mkdir server && cd server
npm init -y
npm install express cors better-sqlite3
npm install -D typescript @types/express @types/cors @types/better-sqlite3 tsx
cd ..
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
- TypeScript for both frontend and backend
- Node.js 22 LTS runtime
- Vite 7.x for frontend build tooling

**Styling Solution:**
- Plain CSS with a single stylesheet — no CSS framework needed for this scope
- CSS custom properties for theming consistency

**Build Tooling:**
- Vite 7.x (frontend) — fast HMR, optimized production builds
- tsx for backend development (TypeScript execution without compile step)
- tsc for backend production build

**Testing Framework:**
- Vitest 4.x for both frontend and backend unit tests
- React Testing Library for component tests

**Code Organization:**
- Monorepo with `client/` and `server/` directories
- Each has its own `package.json` and `tsconfig.json`

**Development Experience:**
- Vite dev server with HMR for frontend
- tsx watch mode for backend
- Concurrent dev script to run both

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Database: SQLite via better-sqlite3
- API framework: Express 5.x
- Frontend framework: React 19 with Vite 7
- Language: TypeScript (strict mode) for both client and server

**Important Decisions (Shape Architecture):**
- Monorepo structure with separate client/server
- REST API with JSON responses
- Plain CSS for styling
- Vitest for testing

**Deferred Decisions (Post-MVP):**
- Authentication strategy (JWT vs session — not needed in v1)
- Deployment platform (Vercel, Railway, etc.)
- CI/CD pipeline configuration
- Caching strategy

### Data Architecture

**Database: SQLite via better-sqlite3 v12.x**
- Rationale: Zero infrastructure setup, file-based, synchronous API is simpler for a single-user app. Perfectly adequate for the performance requirements (< 200ms responses). The PRD explicitly targets single-user usage.
- The database file lives at `server/data/todos.db`
- Schema supports future `user_id` column addition without redesign (NFR9)

**Data Model:**

```sql
CREATE TABLE todos (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

- `id`: UUID string — avoids integer sequence issues and supports future distributed scenarios
- `completed`: INTEGER (0/1) — SQLite has no native boolean
- `created_at`: ISO 8601 datetime string

**Data Validation:**
- Server-side validation is authoritative
- `text` must be non-empty string, trimmed, max 500 characters
- Client performs basic validation for UX (non-empty) but server is the gatekeeper

### Authentication & Security

**No authentication in v1** — per PRD scope. The data model supports adding a `user_id` foreign key later.

**Security measures still applied:**
- Input validation and sanitization on all API inputs
- CORS configured to allow only the frontend origin
- Parameterized SQL queries (better-sqlite3 uses prepared statements by default)
- Content-Type validation on API requests
- Rate limiting deferred to post-MVP

### API & Communication Patterns

**REST API Design:**

| Method | Endpoint | Description | Success | Error |
|--------|----------|-------------|---------|-------|
| GET | /api/todos | List all todos | 200 | 500 |
| POST | /api/todos | Create a todo | 201 | 400, 500 |
| PATCH | /api/todos/:id | Toggle completion (no body required) | 200 | 404, 500 |
| DELETE | /api/todos/:id | Delete a todo | 204 | 404, 500 |

**Response Format:**

Success responses return the resource directly:
```json
{ "id": "uuid", "text": "Buy milk", "completed": false, "createdAt": "2026-03-10T12:00:00.000Z" }
```

List responses return an array:
```json
[{ "id": "uuid", "text": "Buy milk", "completed": false, "createdAt": "2026-03-10T12:00:00.000Z" }]
```

Error responses:
```json
{ "error": "Todo not found" }
```

**Key API rules:**
- camelCase in JSON responses (converted from snake_case in DB)
- ISO 8601 datetime strings
- 204 No Content for successful deletes (no body)
- 400 for validation errors with descriptive message
- 404 for missing resources
- 500 for unexpected server errors

### Frontend Architecture

**State Management: React useState + useEffect**
- No state management library needed — the app has one resource (todos) with simple CRUD operations
- A single `useTodos` custom hook encapsulates all todo state and API calls
- Loading, error, and data states managed within the hook

**Component Architecture:**
- Functional components only
- Props for data flow, callbacks for events
- No context providers needed for v1 (single page, single resource)

**API Client:**
- Simple fetch wrapper in `src/api/todos.ts`
- Handles JSON parsing, error extraction, and response typing
- No axios or other HTTP library needed

**Error Handling:**
- API errors are caught and surfaced as user-facing messages
- Network failures show a clear error state
- No silent failures — every error is communicated (FR14)

### Infrastructure & Deployment

**Development:**
- Frontend: `npm run dev` (Vite dev server on port 5173)
- Backend: `npx tsx watch server/src/index.ts` (on port 3001)
- Vite proxy config routes `/api` requests to backend during development

**Production Build:**
- Frontend: `npm run build` outputs to `client/dist/`
- Backend: `tsc` compiles to `server/dist/`
- Express serves the static `client/dist/` files in production
- Single process deployment — Express serves both API and static files

**Environment Configuration:**
- `.env` files for configuration (port, database path, CORS origin)
- `.env.example` committed to repo as documentation
- No secrets in v1 (no auth, no third-party APIs)

### Decision Impact Analysis

**Implementation Sequence:**
1. Project scaffolding (Vite + Express setup)
2. Database schema and model layer
3. API endpoints
4. Frontend components and API client
5. Error handling and loading states
6. Responsive styling
7. Testing

**Cross-Component Dependencies:**
- Frontend API client depends on API response format
- API response format depends on data model field naming
- Component styling depends on component structure decisions

## Implementation Patterns & Consistency Rules

### Naming Patterns

**Database Naming Conventions:**
- Table names: lowercase plural (`todos`)
- Column names: snake_case (`created_at`)
- No table prefixes

**API Naming Conventions:**
- Endpoints: lowercase plural nouns (`/api/todos`)
- URL parameters: `:id` format
- JSON fields: camelCase (`createdAt`, `completed`)

**Code Naming Conventions:**
- Files: kebab-case (`todo-list.tsx`, `todo-model.ts`)
- React components: PascalCase (`TodoList`, `TodoItem`)
- Functions/variables: camelCase (`getTodos`, `isLoading`)
- Types/interfaces: PascalCase (`Todo`, `CreateTodoRequest`)
- Constants: UPPER_SNAKE_CASE (`DEFAULT_PORT`, `MAX_TEXT_LENGTH`)
- CSS classes: kebab-case (`todo-item`, `todo-list--empty`)

### Structure Patterns

**Project Organization:** Feature-light (organized by type, not feature) — appropriate for the small scope.

**Test Location:** Co-located test files (`todo-list.test.tsx` next to `todo-list.tsx` for frontend; `server/src/__tests__/` for backend)

### Format Patterns

**API Response Format:**
- Success: return resource directly (no wrapper object)
- Error: `{ "error": "message" }`
- Lists: plain JSON array
- Dates: ISO 8601 strings in JSON, converted from SQLite datetime

**Data Transformation:**
- DB → API: snake_case columns mapped to camelCase JSON fields in the model layer
- API → DB: camelCase request fields mapped to snake_case columns

### Process Patterns

**Error Handling:**
- Server: try/catch in route handlers, centralized error middleware returns `{ "error": "message" }` with appropriate status codes
- Client: try/catch around fetch calls, errors stored in state, displayed to user via error UI component
- Never expose stack traces or internal details to the client

**Loading States:**
- `isLoading` boolean in the `useTodos` hook
- Loading spinner/indicator shown while fetching
- Individual operations don't show global loading — they complete fast enough (< 200ms target)

**Data Flow:**
1. User action triggers handler in component
2. Handler calls function from `useTodos` hook
3. Hook calls API client function
4. API client makes fetch request
5. Server processes request, returns response
6. Hook updates state with response
7. React re-renders with new state

### Enforcement Guidelines

**All AI Agents MUST:**
- Use the exact naming conventions defined above — no variations
- Follow the API response format exactly — no wrapper objects on success
- Place files in the correct directories per the project structure
- Use TypeScript strict mode — no `any` types unless absolutely necessary
- Write semantic HTML with accessibility attributes

## Project Structure & Boundaries

### Complete Project Directory Structure

```
todo/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── App.css
│       ├── index.css
│       ├── api/
│       │   └── todos.ts
│       ├── components/
│       │   ├── todo-input.tsx
│       │   ├── todo-input.css
│       │   ├── todo-item.tsx
│       │   ├── todo-item.css
│       │   ├── todo-list.tsx
│       │   ├── todo-list.css
│       │   ├── error-message.tsx
│       │   ├── error-message.css
│       │   ├── loading-spinner.tsx
│       │   └── loading-spinner.css
│       ├── hooks/
│       │   └── use-todos.ts
│       └── types/
│           └── todo.ts
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── app.ts
│       ├── config.ts
│       ├── db/
│       │   ├── database.ts
│       │   └── schema.sql
│       ├── models/
│       │   └── todo-model.ts
│       ├── routes/
│       │   └── todo-routes.ts
│       ├── middleware/
│       │   └── error-handler.ts
│       └── __tests__/
│           ├── todo-routes.test.ts
│           └── todo-model.test.ts
├── .env.example
├── .gitignore
└── README.md
```

### Architectural Boundaries

**API Boundary:**
- The REST API (`/api/*`) is the sole communication channel between frontend and backend
- Frontend never accesses the database directly
- All data transformation (snake_case ↔ camelCase) happens in the model layer

**Component Boundaries:**
- `App` owns layout and renders `TodoInput`, `TodoList`, `ErrorMessage`, `LoadingSpinner`
- `TodoList` renders `TodoItem` instances
- `useTodos` hook is the single source of state — components receive data and callbacks via props

**Data Boundaries:**
- `database.ts` initializes the SQLite connection and runs the schema
- `todo-model.ts` is the only file that executes SQL queries
- Routes call model functions, never raw SQL

### Requirements to Structure Mapping

**Todo Management (FR1-FR6):**
- Components: `client/src/components/todo-input.tsx`, `todo-item.tsx`, `todo-list.tsx`
- Hook: `client/src/hooks/use-todos.ts`
- API Client: `client/src/api/todos.ts`
- Routes: `server/src/routes/todo-routes.ts`
- Model: `server/src/models/todo-model.ts`

**Data Persistence (FR7-FR10):**
- Database: `server/src/db/database.ts`, `server/src/db/schema.sql`
- Model: `server/src/models/todo-model.ts`

**User Interface (FR11-FR15):**
- Components: all files in `client/src/components/`
- Styles: CSS files co-located with components
- Global styles: `client/src/index.css`, `client/src/App.css`

**API (FR16-FR18):**
- Routes: `server/src/routes/todo-routes.ts`
- Error handling: `server/src/middleware/error-handler.ts`
- App setup: `server/src/app.ts`

### Data Flow

```
User Action → Component Handler → useTodos Hook → API Client (fetch)
    → Express Route → Todo Model → SQLite DB
    → Response → API Client → Hook State Update → React Re-render
```

## Architecture Validation Results

### Coherence Validation

**Decision Compatibility:**
All technology choices are compatible and well-tested together: React 19 + Vite 7, Express 5 + better-sqlite3 12, TypeScript throughout. No version conflicts.

**Pattern Consistency:**
Naming conventions are consistent — kebab-case files, camelCase JS/TS, snake_case DB, camelCase API JSON. Data transformation happens in one place (model layer).

**Structure Alignment:**
Project structure directly supports all patterns. Clear separation between client and server. Each architectural layer has a dedicated directory.

### Requirements Coverage Validation

**Functional Requirements Coverage:**
- FR1-FR6 (Todo CRUD): Covered by components + hook + API + model + DB
- FR7-FR10 (Persistence): Covered by SQLite + model layer + server-confirms-before-UI pattern
- FR11-FR15 (UI states): Covered by dedicated components for empty, loading, error states + responsive CSS
- FR16-FR18 (API): Covered by Express routes with proper HTTP methods and status codes

**Non-Functional Requirements Coverage:**
- NFR1-3 (Performance): SQLite is sub-millisecond for this scale; Vite produces optimized bundles
- NFR4-6 (Reliability): Server confirms writes; graceful error handling on both sides
- NFR7-9 (Maintainability): Clean separation, consistent conventions, user_id-ready schema
- NFR10-12 (Accessibility): Semantic HTML, keyboard navigation, ARIA labels planned in components

### Implementation Readiness Validation

**Decision Completeness:** All critical and important decisions documented with specific versions.
**Structure Completeness:** Every file in the project tree has a clear purpose mapped to requirements.
**Pattern Completeness:** Naming, structure, format, and process patterns cover all potential AI agent conflict points.

### Architecture Completeness Checklist

**Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed (low)
- [x] Technical constraints identified (no auth, single user, modern browsers)
- [x] Cross-cutting concerns mapped (error handling, loading states, validation, responsive design)

**Architectural Decisions**
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined (REST API boundary)
- [x] Performance considerations addressed

**Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified (data flow)
- [x] Process patterns documented (error handling, loading states)

**Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High — low complexity project with well-understood patterns and proven technology choices.

**Key Strengths:**
- Deliberately simple stack matching the product's minimalist philosophy
- Clear boundaries prevent scope creep
- Every file has a purpose mapped to a requirement
- Extensible for post-MVP features (auth, multi-user)

**Areas for Future Enhancement:**
- CI/CD pipeline configuration
- Production deployment strategy
- Authentication architecture (when v2 begins)
- Caching layer (if performance requires it at scale)

### Implementation Handoff

**AI Agent Guidelines:**
- Follow all architectural decisions exactly as documented
- Use implementation patterns consistently across all components
- Respect project structure and boundaries
- Refer to this document for all architectural questions

**First Implementation Priority:**
Project scaffolding — create the monorepo structure, initialize Vite React app and Express server, set up the database schema.
