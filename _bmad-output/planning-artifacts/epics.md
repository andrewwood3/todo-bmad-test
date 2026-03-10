---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - prd.md
  - architecture.md
status: 'complete'
completedAt: '2026-03-10'
---

# Todo - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Todo, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

- FR1: User can create a new todo by entering a text description
- FR2: User can view all todos in a single list
- FR3: User can mark a todo as complete
- FR4: User can mark a completed todo as incomplete (toggle)
- FR5: User can delete a todo
- FR6: System assigns a creation timestamp to each new todo
- FR7: System persists all todos to durable storage via backend API
- FR8: System retrieves and displays all persisted todos on page load
- FR9: System confirms successful persistence before reflecting changes in the UI
- FR10: System maintains data consistency across browser refreshes and sessions
- FR11: User can distinguish completed todos from active todos visually
- FR12: System displays an empty state message when no todos exist
- FR13: System displays a loading indicator while fetching todos
- FR14: System displays error messages when operations fail
- FR15: User can interact with the app on mobile devices (320px+) and desktop (up to 1920px)
- FR16: Backend exposes a REST API supporting create, read, update, and delete operations for todos
- FR17: API returns appropriate HTTP status codes for success and error conditions
- FR18: API accepts and returns data in JSON format

### Non-Functional Requirements

- NFR1: API responds to all CRUD requests in under 200ms under normal load
- NFR2: Frontend renders the initial todo list within 1 second of page load
- NFR3: UI updates reflect visually within 100ms of user action
- NFR4: Zero data loss — all successful write operations are durably persisted
- NFR5: Application recovers gracefully from network interruptions without data corruption
- NFR6: Application functions correctly after browser refresh at any point in the user flow
- NFR7: Codebase follows consistent conventions and is understandable by a new developer
- NFR8: Frontend and backend are logically separated with a clean API boundary
- NFR9: Data model supports addition of a user identifier without schema redesign
- NFR10: All interactive elements are keyboard-navigable
- NFR11: Color contrast ratios meet WCAG 2.1 Level A minimums
- NFR12: Form inputs and buttons have accessible labels for screen readers

### Additional Requirements

- Architecture specifies a Vite React + Express monorepo with TypeScript
- SQLite via better-sqlite3 for data persistence
- UUID-based todo IDs
- Server-side input validation (non-empty, trimmed, max 500 chars)
- CORS configuration for frontend origin
- camelCase JSON responses mapped from snake_case DB columns
- Plain CSS styling (no framework)
- Vitest for testing
- Project scaffolding should be Epic 1, Story 1

### FR Coverage Map

- FR1: Epic 1 - Story 1.2 (Create a todo)
- FR2: Epic 1 - Story 1.2 (Display todo list)
- FR3: Epic 2 - Story 2.1 (Toggle completion)
- FR4: Epic 2 - Story 2.1 (Toggle completion)
- FR5: Epic 2 - Story 2.2 (Delete a todo)
- FR6: Epic 1 - Story 1.2 (Timestamp assigned on creation)
- FR7: Epic 1 - Story 1.2 (Backend persistence)
- FR8: Epic 1 - Story 1.2 (Fetch and display on load)
- FR9: Epic 2 - Story 2.1, 2.2 (Confirm persistence before UI update)
- FR10: Epic 1 - Story 1.2 (Data consistency across refreshes)
- FR11: Epic 2 - Story 2.1 (Visual distinction for completed todos)
- FR12: Epic 3 - Story 3.1 (Empty state)
- FR13: Epic 3 - Story 3.1 (Loading indicator)
- FR14: Epic 3 - Story 3.2 (Error messages)
- FR15: Epic 3 - Story 3.3 (Responsive design)
- FR16: Epic 1 - Story 1.1, 1.2; Epic 2 - Story 2.1, 2.2 (REST API endpoints)
- FR17: Epic 1 - Story 1.2; Epic 2 - Story 2.1, 2.2 (HTTP status codes)
- FR18: Epic 1 - Story 1.2; Epic 2 - Story 2.1, 2.2 (JSON format)

## Epic List

### Epic 1: Create & View Todos
Users can create new todos and see them in a persistent list. This establishes the full-stack foundation — working API, database, and frontend — delivering the core "add and view" loop.
**FRs covered:** FR1, FR2, FR6, FR7, FR8, FR10, FR16, FR17, FR18

### Epic 2: Complete & Delete Todos
Users can manage their todos by marking them complete/incomplete and deleting them. This completes the full CRUD lifecycle with visual feedback for task status.
**FRs covered:** FR3, FR4, FR5, FR9, FR11, FR16, FR17, FR18

### Epic 3: Polished & Resilient Experience
Users get clear feedback in all application states — loading, empty, and error — plus a fully responsive, accessible interface across all devices.
**FRs covered:** FR12, FR13, FR14, FR15

## Epic 1: Create & View Todos

Users can create new todos and see them in a persistent list. This establishes the full-stack foundation — working API, database, and frontend — delivering the core "add and view" loop.

### Story 1.1: Set Up Project Foundation

As a developer,
I want the project scaffolded with the full monorepo structure from the architecture spec,
So that all subsequent stories have a working development environment to build on.

**Acceptance Criteria:**

**Given** the architecture document specifies a Vite React + Express monorepo
**When** the project is initialized
**Then** the following structure exists:
- `client/` with a Vite React TypeScript app (via `npm create vite@latest`)
- `server/` with an Express TypeScript app
- Both have their own `package.json` and `tsconfig.json`
**And** the Vite dev server runs on port 5173 and proxies `/api` to port 3001
**And** the Express server runs on port 3001 and responds to `GET /api/health` with `200 OK`
**And** TypeScript strict mode is enabled in both projects
**And** the SQLite database is initialized at `server/data/todos.db` with the todos table schema:
```sql
CREATE TABLE todos (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```
**And** a `.env.example` file documents all configuration variables
**And** a `.gitignore` excludes `node_modules/`, `dist/`, `*.db`, and `.env`
**And** running `npm run dev` in both `client/` and `server/` starts development servers without errors

### Story 1.2: Create and View Todos

As a user,
I want to type a todo description and see it appear in a list,
So that I can capture tasks and review everything I need to do.

**Acceptance Criteria:**

**Given** the app is open in a browser
**When** the user types a description in the input field and presses Enter
**Then** a `POST /api/todos` request is sent with `{ "text": "the description" }`
**And** the server validates the text is non-empty, trims whitespace, and rejects text over 500 characters with a `400` response
**And** the server generates a UUID for the todo `id` and stores it in the database
**And** the server responds with `201` and the created todo as JSON: `{ "id", "text", "completed": false, "createdAt" }`
**And** the new todo appears in the list immediately after the server confirms creation
**And** the input field is cleared after successful creation

**Given** the app is loaded or refreshed
**When** the page loads
**Then** a `GET /api/todos` request fetches all todos from the database
**And** the server responds with `200` and a JSON array of all todos
**And** all todos are displayed in a list showing the text and creation timestamp
**And** the list order is consistent (newest first or oldest first — pick one and be consistent)

**Given** a todo has a `createdAt` timestamp
**When** it is displayed in the list
**Then** the timestamp is shown in a human-readable format

## Epic 2: Complete & Delete Todos

Users can manage their todos by marking them complete/incomplete and deleting them. This completes the full CRUD lifecycle with visual feedback for task status.

### Story 2.1: Toggle Todo Completion

As a user,
I want to mark a todo as complete or incomplete,
So that I can track which tasks are done and which still need attention.

**Acceptance Criteria:**

**Given** a todo exists in the list with `completed: false`
**When** the user clicks the checkbox or completion toggle
**Then** a `PATCH /api/todos/:id` request is sent (no body required — server toggles current state)
**And** the server updates the todo in the database and responds with `200` and the updated todo
**And** the UI updates ONLY after the server confirms the change (FR9)
**And** the todo is visually styled as completed (strikethrough text, muted color, or similar)

**Given** a todo exists in the list with `completed: true`
**When** the user clicks the checkbox or completion toggle
**Then** a `PATCH /api/todos/:id` request is sent (server toggles back to incomplete)
**And** the server updates the todo and responds with `200`
**And** the todo returns to its active visual style

**Given** the server returns a `404` for a non-existent todo ID
**When** the toggle request fails
**Then** the UI does not change the todo's visual state
**And** an error is communicated to the user

**Given** multiple todos exist
**When** viewing the list
**Then** completed and active todos are visually distinct from each other (FR11)

### Story 2.2: Delete a Todo

As a user,
I want to delete a todo I no longer need,
So that my list stays clean and relevant.

**Acceptance Criteria:**

**Given** a todo exists in the list
**When** the user clicks the delete button
**Then** a `DELETE /api/todos/:id` request is sent
**And** the server deletes the todo from the database and responds with `204 No Content`
**And** the UI removes the todo from the list ONLY after the server confirms deletion (FR9)

**Given** the server returns a `404` for a non-existent todo ID
**When** the delete request fails
**Then** the todo remains in the list
**And** an error is communicated to the user

**Given** a todo is displayed
**When** the user views it
**Then** a delete button or action is clearly visible and accessible via keyboard

## Epic 3: Polished & Resilient Experience

Users get clear feedback in all application states — loading, empty, and error — plus a fully responsive, accessible interface across all devices.

### Story 3.1: Loading and Empty States

As a user,
I want to see clear indicators when the app is loading or when I have no todos,
So that I always understand what's happening and am never confused by a blank screen.

**Acceptance Criteria:**

**Given** the app is fetching todos on initial page load
**When** the `GET /api/todos` request is in progress
**Then** a loading indicator (spinner or skeleton) is displayed in place of the todo list (FR13)
**And** the loading indicator is accessible (has appropriate ARIA attributes)

**Given** the app has finished loading and there are no todos
**When** the empty list is rendered
**Then** a friendly empty state message is displayed (e.g., "No todos yet. Add one above!") (FR12)
**And** the input field is still visible and functional

**Given** all todos are deleted
**When** the last todo is removed
**Then** the empty state message appears

### Story 3.2: Error Handling and Recovery

As a user,
I want clear error messages when something goes wrong,
So that I understand what happened and know the app hasn't silently lost my data.

**Acceptance Criteria:**

**Given** a network request fails (create, toggle, or delete)
**When** the error is caught
**Then** a visible, non-intrusive error message is displayed to the user (FR14)
**And** the error message describes what went wrong in plain language
**And** the error message is dismissible or auto-clears after a reasonable time
**And** the app remains functional — the user can retry the action

**Given** the initial `GET /api/todos` request fails
**When** the app cannot load todos
**Then** an error state is shown instead of the todo list
**And** the error message suggests the user try refreshing

**Given** the server returns a `400` validation error on todo creation
**When** the error is received
**Then** the input field retains the user's text (so they can fix and retry)
**And** the validation error message is displayed

**Given** the Express server encounters an unexpected error
**When** the error middleware catches it
**Then** the server responds with `500` and `{ "error": "Internal server error" }`
**And** no stack traces or internal details are exposed to the client

### Story 3.3: Responsive Design and Accessibility

As a user,
I want to use the app on any device with full keyboard support and screen reader compatibility,
So that the experience is great regardless of how I access it.

**Acceptance Criteria:**

**Given** the app is viewed on a viewport of 320px wide
**When** the layout renders
**Then** all content is visible without horizontal scrolling (FR15)
**And** touch targets are at least 44x44px for mobile usability
**And** the input field and buttons are usable on mobile

**Given** the app is viewed on a viewport of 1920px wide
**When** the layout renders
**Then** the content is centered with a reasonable max-width (not stretched edge-to-edge)
**And** the layout is visually balanced

**Given** a user navigates with keyboard only
**When** they tab through the interface
**Then** all interactive elements (input, checkboxes, delete buttons) are reachable via Tab (NFR10)
**And** focus indicators are clearly visible
**And** Enter submits the todo form
**And** Space toggles checkboxes

**Given** a screen reader is active
**When** the user navigates the app
**Then** all form inputs have associated labels (NFR12)
**And** the todo list uses semantic HTML (`<ul>`, `<li>`)
**And** completion status is communicated (e.g., via `aria-label` or `aria-checked`)
**And** error messages are announced to screen readers (via `aria-live` region)

**Given** the app uses color to indicate status
**When** completed and active todos are displayed
**Then** color contrast meets WCAG 2.1 Level A minimums (NFR11)
**And** status is not conveyed by color alone (strikethrough text provides a non-color indicator)
