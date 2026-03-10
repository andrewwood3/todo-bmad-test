# Project Context - Todo

## Project Overview

A full-stack todo application built with React + Express + SQLite. Prioritizes simplicity and clean architecture over feature breadth.

## Technical Rules for AI Agents

### Languages & Frameworks
- TypeScript strict mode for all code (client and server)
- React 19 with functional components and hooks only
- Express 5 for the REST API
- SQLite via better-sqlite3 for persistence

### Code Conventions
- File naming: kebab-case (`todo-item.tsx`, `todo-model.ts`)
- Component naming: PascalCase (`TodoItem`, `TodoList`)
- Functions/variables: camelCase
- Database columns: snake_case
- API JSON fields: camelCase (transformed from snake_case in model layer)
- CSS classes: kebab-case with BEM-like structure (`todo-item__text`)

### Architecture Rules
- Frontend and backend are separate projects in a monorepo (`client/`, `server/`)
- The REST API (`/api/*`) is the sole communication channel between frontend and backend
- `todo-model.ts` is the only file that executes SQL queries
- Server confirms all mutations before the UI reflects changes
- No optimistic updates — wait for server response

### Testing
- Vitest for all tests
- Frontend: co-located test files (`component.test.tsx`)
- Backend: tests in `server/src/__tests__/`

### Styling
- Plain CSS with CSS custom properties for theming
- Dark mode via `prefers-color-scheme` media query
- Mobile-first responsive design
- Minimum 44x44px touch targets
- WCAG 2.1 Level A compliance required
