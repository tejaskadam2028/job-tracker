# Project memory

## Product intent & audience

- **JobTrack** – job application tracker (existing project imported from GitHub).
- Single-user-per-account SaaS-style app: users register/login and manage job applications (company, role, status, location, job URL, applied date, notes, follow-up date) with stats and filtering.
- Audience: job seekers tracking their pipeline; owner wants a professional/commercial SaaS look.

## Brand personality & voice

- Professional SaaS feel: clean, polished, trustworthy. JobTrack logo/branding in sidebar + auth screen; English UI copy; friendly validation messages mirrored client/server.

## Visual design & UX direction

- **Implemented:** design-token stylesheet — Inter font, indigo/slate palette, 8px spacing scale, consistent radii, soft shadows, hover/focus states, responsive breakpoints.
- Dark collapsible sidebar shell (`Shell.jsx`): logo, Dashboard/Applications nav, avatar with initials + name/email, logout; collapse state persisted. Dashboard (stats + 5 recent) and full Applications view; status-colored stat cards clickable to filter (click again clears). Inline SVG icons (`icons.jsx`). Rebranded auth screen.
- Add/edit application form lives in a modal dialog (opens from both views; closes via X, overlay click, or Escape).
- **Paused polish phases** (richer cards, skeletons/empty states/custom confirm, toasts, kanban, mobile bottom sheets, funnel chart, dark mode): on hold — **no UI changes until preview renders** (see Decisions).

## Decisions, constraints & rationale

- **UI FROZEN:** no UI changes until the Preview actually renders. Work targets runtime/infra only.
- **Backend preserved as-is:** Node.js/Express + MongoDB/Mongoose; JWT auth flow untouched. Do not modify backend, MongoDB, Express APIs, or auth. No new features, no feature removals, no mock data; Supertest suite must keep passing.
- React 18 + Vite; thin fetch client, `useApplications` hook with debounced reloads. Backend strengths preserved: per-user ownership scoping, mass-assignment whitelist, bcrypt hashing, unified auth errors, `{ data, meta }` pagination, status filter + search + whitelisted sorts.
- **Root cause of preview failure (diagnosed):** the preview shell (`jsh`) can't resolve `vite` via npm script PATH injection; npm workspaces also hoist packages to root, leaving `client/node_modules` empty. `vite: command not found` occurred even via `npm --prefix client run dev`.
- **Fix in place:** dependencies installed directly into the `client` folder (workspaces hoisting removed/overcome); root start script ensures client deps exist (self-healing) then launches Vite **directly via Node by file path** (`node node_modules/vite/bin/vite.js --host 0.0.0.0 --port 5173`) — bypasses shell PATH lookup entirely. `/api` proxied to Express on 5000.
- **Verification standard (user-mandated):** only claim success after confirming the running dev server listens on 5173 — a production build alone is not proof. Last round: server confirmed started ("VITE ready", bound to all interfaces); user has not yet confirmed the Preview renders.
- Sandbox may clear installed packages between checks — the self-healing start script mitigates this; reinstall/rebuild to verify if needed.
- If preview still fails with server confirmed listening, remaining cause is Bolt's port forwarding — outside agent's inspectable scope; suggest restarting preview from the Bolt UI.

## Open questions & assumptions

- **Critical:** user must confirm the Preview now loads the React login page — sole priority until confirmed; no UI changes before that.
- If preview still fails despite confirmed listening server: does Bolt forward a port other than 5173? Forwarding/firewall issue? (Not inspectable from agent side.)
- Live data in preview requires Express API and MongoDB running separately; preview serves only the frontend.
- Scope of optional polish items (kanban, funnel chart, mobile bottom sheets) undecided; dark mode desired but default theme (light vs. dark) unconfirmed.
- Assumed JWT secret and Mongo URI come from environment; no credentials stored in memory.