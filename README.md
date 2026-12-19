# Job Application Tracker (MERN)

A full-stack app for tracking job/internship applications through a pipeline
(Wishlist → Applied → Online Assessment → Interview → Offer / Rejected).

## Problem it solves
During placement season, applications are scattered across emails, portals and notes.
This app keeps every application, its status, date, link and notes in one searchable place,
with live counts per stage.

## Features
- Register / login with JWT; passwords hashed with bcrypt; each user sees only their own data
- Add, edit, delete applications (validated on client **and** server)
- Quick status change straight from the list (PATCH endpoint)
- Search by company/role, filter by status, sort by date/company
- Dashboard counts per status (MongoDB aggregation)
- Consistent JSON error responses with per-field messages
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · JWT + bcryptjs · Jest/Supertest

## Architecture
```
client (React, Vite)  ──/api──▶  server (Express)  ──Mongoose──▶  MongoDB
  hooks/useApplications            routes → controllers → model
  components/*                     middleware/errorHandler (central error handling)
  api/client.js (fetch wrapper)    utils/AppError, asyncHandler
```
```
server/src
  config/db.js              Mongo connection
  models/User.js            user schema, password hashing hook
  models/Application.js     schema + validation rules (each doc has an owner)
  controllers/              business logic (whitelisted fields, filtering, stats)
  routes/                   URL → controller mapping
  middleware/auth.js        verifies JWT, attaches req.user
  middleware/errorHandler   maps Validation/Cast/duplicate/parse errors → 4xx JSON
client/src
  api/ hooks/ components/   data layer, state, UI
```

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
Prerequisites: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url> && cd job-tracker

# 1. API
cd server
cp .env.example .env        # set MONGODB_URI and a long random JWT_SECRET
npm install

# 2. Client
cd ../client
npm install
```

## Run
Two terminals:
```bash
cd server && npm run dev     # http://localhost:5000
cd client && npm run dev     # http://localhost:5173  (proxies /api to :5000)
```

## Tests
```bash
cd server && npm test
```
Uses `mongodb-memory-server` (downloads a MongoDB binary on first run; needs internet once).
Covers: registration/login, token rejection, ownership isolation between users, create/validation errors, field whitelisting, malformed JSON, list/filter/search,
regex-injection safety, update, status patch, delete, 400/404 handling, stats.

**Manual checks done:** add/edit/delete flows, status change, filters, empty state,
server-down message, invalid input messages.

## Screenshots
_Add screenshots/GIF here (e.g. `docs/home.png`, `docs/edit.png`)._

## Known limitations
- JWT is stored in localStorage (simple, but exposed to XSS; httpOnly cookies would be stricter)
- No refresh tokens, password reset or email verification
- No frontend automated tests (backend is covered; UI verified manually)
- Pagination is supported by the API, but the UI loads the first 50 results
- Search uses a case-insensitive regex (fine for small data; use a text index at scale)

## AI development experience (Code0)
> ✏️ **Fill this in honestly with what you actually did.** Describe how you used the Code0 VS Code
> extension overall (e.g. understanding the codebase, generating, debugging, refactoring).

### Code0 usage log (3–5 activities)
| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|------|------------------|------------------------|---------|
| 1 | _e.g. Designed Mongoose schema_ | _…_ | _…_ | _…_ |
| 2 | _e.g. Built filter/search endpoint_ | _…_ | _…_ | _…_ |
| 3 | _e.g. Debugged a bug_ | _…_ | _…_ | _…_ |
| 4 | _e.g. Wrote API tests_ | _…_ | _…_ | _…_ |
