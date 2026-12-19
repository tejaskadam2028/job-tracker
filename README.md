# JobTrack – Job Application Tracker (MERN)

A full-stack app for tracking job/internship applications through a pipeline
(Wishlist → Applied → Online Assessment → Interview → Offer / Rejected).

## Problem it solves
During placement season, applications are scattered across emails, portals and notes.
This app keeps every application, its status, date, link and notes in one searchable place,
with live counts per stage.

## Features
- Register / login with JWT; passwords hashed with bcrypt; each user sees only their own data
- Dashboard / Applications views with a dark collapsible sidebar shell
- Add and edit applications in a modal dialog (validated on client **and** server)
- Quick status change straight from the list (PATCH endpoint)
- Clickable stat cards that filter the list by status
- Search by company/role, filter by status, sort by date/company
- Follow-up dates with a "Due" badge for overdue reminders
- Skeleton loaders, styled empty states, toast notifications and a custom delete confirmation
- Responsive layout (desktop, tablet, mobile)
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · JWT + bcryptjs · Jest/Supertest

## Architecture
```
client (React, Vite)  ──/api──▶  server (Express)  ──Mongoose──▶  MongoDB
  hooks/useApplications            routes → controllers → model
  components/* (Shell, Modal,      middleware/errorHandler (central error handling)
  ToastProvider, ConfirmDialog)    utils/AppError, asyncHandler
  api/client.js (fetch wrapper)
```
```
server/src
  config/db.js              Mongo connection (falls back to in-memory MongoDB in dev)
  models/User.js            user schema, password hashing hook
  models/Application.js     schema + validation rules (each doc has an owner)
  controllers/              business logic (whitelisted fields, filtering, stats)
  routes/                   URL → controller mapping
  middleware/auth.js        verifies JWT, attaches req.user
  middleware/errorHandler   maps Validation/Cast/duplicate/parse errors → 4xx JSON
client/src
  api/ hooks/ components/   data layer, state, UI
```

### Frontend structure
- `components/Shell.jsx` — dark sidebar (Dashboard / Applications), user chip, logout; collapsible, drawer on mobile
- `components/Modal.jsx` — add/edit dialog (closes via X, overlay click, Escape)
- `components/ToastProvider.jsx` — success/error toasts for every mutation
- `components/ConfirmDialog.jsx` — in-app delete confirmation (replaces browser `confirm()`)
- `components/ApplicationList.jsx` — cards with company monogram, status pill, follow-up badge, skeleton loading, empty state
- `components/StatsBar.jsx` — status-colored stat cards, clickable to filter

### API
All `/api/applications` routes require `Authorization: Bearer <token>`; records are scoped to the logged-in user (another user's record returns 404).

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | health check |
| POST | `/api/auth/register` | create account, returns JWT |
| POST | `/api/auth/login` | log in, returns JWT |
| GET | `/api/auth/me` | current user (requires token) |
| GET | `/api/applications?status=&search=&sort=&page=&limit=` | list (filter/search/sort/paginate) |
| GET | `/api/applications/stats` | counts per status |
| GET | `/api/applications/:id` | single application |
| POST | `/api/applications` | create |
| PUT | `/api/applications/:id` | update |
| PATCH | `/api/applications/:id/status` | change status |
| DELETE | `/api/applications/:id` | delete (204) |

Errors: `{ "message": "Validation failed", "errors": { "company": "Company is required" } }`

## Setup
Prerequisites: Node 18+.

```bash
npm install --prefix client
npm install --prefix server
```

No MongoDB needed to try it out: when `MONGODB_URI` is not set, the backend boots a real
in-memory MongoDB automatically (data resets on restart). For persistent data, set `MONGODB_URI`
(e.g. a free MongoDB Atlas cluster) in `server/.env`.

## Run
Two terminals:
```bash
cd server && npm run dev     # http://localhost:5000
cd client && npm run dev     # http://localhost:5173  (proxies /api to :5000)
```
Or from the project root: `npm run dev` starts both.

## Tests
```bash
cd server && npm test
```
Uses `mongodb-memory-server` (downloads a MongoDB binary on first run; needs internet once).
Covers: registration/login, token rejection, ownership isolation between users, create/validation errors, field whitelisting, malformed JSON, list/filter/search,
regex-injection safety, update, status patch, delete, 400/404 handling, stats.

## Known limitations
- JWT is stored in localStorage (simple, but exposed to XSS; httpOnly cookies would be stricter)
- No refresh tokens, password reset or email verification
- No frontend automated tests (backend is covered; UI verified manually)
- Pagination is supported by the API, but the UI loads the first 50 results
- Search uses a case-insensitive regex (fine for small data; use a text index at scale)
- Without `MONGODB_URI`, the in-memory database resets on every backend restart
