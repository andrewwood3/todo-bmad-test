# Todo

A full-stack web application for personal task management. Create, view, complete, and delete todo items through a clean, responsive interface.

## Tech Stack

- **Frontend:** React 19 + TypeScript + Vite 7
- **Backend:** Express 5 + TypeScript
- **Database:** SQLite via better-sqlite3
- **Testing:** Vitest

## Getting Started

```bash
# Install dependencies
cd client && npm install && cd ..
cd server && npm install && cd ..

# Start development servers
# Terminal 1 - Backend (port 3001)
cd server && npm run dev

# Terminal 2 - Frontend (port 5173)
cd client && npm run dev
```

Open http://localhost:5173

## Project Structure

```
todo/
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── api/            # API client functions
│       ├── components/     # React components + CSS
│       ├── hooks/          # Custom hooks (useTodos)
│       └── types/          # TypeScript interfaces
├── server/                 # Express backend
│   └── src/
│       ├── db/             # Database init + schema
│       ├── models/         # Data access layer
│       ├── routes/         # API route handlers
│       └── middleware/     # Error handling
└── _bmad-output/           # BMAD planning artifacts
    ├── planning-artifacts/ # PRD, Architecture, Epics
    └── implementation-artifacts/ # Sprint status
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| GET | /api/todos | List all todos |
| POST | /api/todos | Create a todo |
| PATCH | /api/todos/:id | Toggle completion |
| DELETE | /api/todos/:id | Delete a todo |

## Production Build

```bash
cd client && npm run build   # Outputs to client/dist/
cd server && npm run build   # Compiles to server/dist/
```
