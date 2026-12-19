# Project memory

## Product intent & audience

- **JobTrack** – job application tracker (existing project imported from GitHub).
- Single-user-per-account SaaS-style app: users register/login and manage job applications (company, role, status, location, job URL, applied date, notes, follow-up date) with stats and filtering.
- Audience: job seekers tracking their pipeline; owner wants a professional/commercial SaaS look.

## Brand personality & voice

- Professional SaaS feel: clean, polished, trustworthy. JobTrack logo/branding in sidebar + auth screen; English UI copy; friendly validation messages mirrored client/server.

## Visual design & UX direction

- Design-token stylesheet — Inter font, indigo/slate palette, 8px spacing scale, consistent radii, soft shadows, hover/focus states, responsive breakpoints.
- Dark collapsible sidebar shell (`Shell.jsx`): logo, Dashboard/Applications nav, avatar with initials + name/email, logout; collapse state persisted. Dashboard (stats + 5 recent) and full Applications view; status-colored stat cards clickable to filter (click again clears). Inline SVG icons (`icons.jsx`). Rebranded auth screen.
- Add/edit application form lives in a modal dialog (opens from both views; closes via X, overlay click, or Escape).
- Optional polish backlog (richer cards, skeletons/empty states/custom confirm, toasts, kanban, mobile bottom sheets, funnel chart, dark mode) not started.

## Decisions, constraints & rationale

- **Backend preserved as-is:** Node.js/Express + MongoDB/Mongoose; JWT auth flow untouched. Do not modify auth logic or Express APIs, no mock data, no Supabase/Firebase/Bolt Database. Supertest suite (15 tests) verified green.
- React 18 + Vite; thin fetch client, `useApplications` hook with debounced reloads. Backend strengths preserved: per-user ownership scoping, mass-assignment whitelist, bcrypt hashing, unified auth errors, `{ data, meta }` pagination, status filter + search + whitelisted sorts.
- **Runtime:** preview starts **both** API and frontend; Vite launched directly via Node file path (`node node_modules/vite/bin/vite.js --host 0.0.0.0 --port 5173`) — immune to shell PATH issues; client deps self-heal at start. `/api` proxied to Express on 5000. Root `dev` script starts backend then frontend.
- **DB fallback:** when `MONGODB_URI` is unset, DB layer boots an in-memory MongoDB (OS-compatible pinned version); data resets on backend restart.
- **Atlas migration (user-driven):** user has completed Atlas M0 setup and pasted the connection string (password + `jobtrack` db name embedded) into `server/.env` `MONGODB_URI`. Success check: backend log shows connected host/`jobtrack` instead of in-memory message. Users must re-register on the new DB (in-memory accounts don't carry over).
- Backend `.env` holds a securely generated JWT secret (never exposed); file is gitignored. Sandbox may wipe `.env`, so re-creation may recur.
- Verification standard: health endpoint (200) + end-to-end register/login against the running dev server before claiming success; production build alone is not proof.
- **Preview hang diagnosis (final):** the stuck "Loading from where you left off" screen is Bolt's own workspace-restoration iframe (staticblitz.com), not a project failure. Full audit confirmed: scripts correct, Vite binary/deps installed, no stale processes on ports 5173/5000, server binds `0.0.0.0:5173` with `strictPort` + preview host allowlist, live runtime verified (`VITE ready`, registration through proxy succeeded), Bolt diagnostics report no errors. Resolution is user-side: hard refresh, relaunch preview, reopen project from dashboard, or incognito tab. Do not keep editing project files for this failure mode.

## Open questions & assumptions

- Confirm Atlas connection works after preview is accessible again (password URL-encoding and network-access steps are the likely failure points).
- Which optional polish item to tackle first (kanban, funnel chart, toasts, dark mode) undecided; default theme (light vs. dark) unconfirmed.
- Assumed env vars come from environment/`.env`; no credentials, secrets, or tokens stored in memory.
- Optional `PORT` (default 5000), `CLIENT_ORIGIN`, `JWT_EXPIRES_IN` (default 7d) not yet configured by user.
- If the user reports an actual app error after workspace restore completes (vs. the loading screen), it still needs diagnosis.