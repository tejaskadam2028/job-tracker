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
- Add/edit application form lives in a modal dialog ("Add application" button with plus icon in both views; Edit opens same modal pre-filled). Modal closes via X, overlay click, or Escape; form component renders no card/heading of its own.
- **Paused polish phases** (richer cards, skeletons/empty states/custom confirm, toasts, kanban, mobile bottom sheets, funnel chart, dark mode): on hold — **no UI changes until preview renders** (see Decisions).

## Decisions, constraints & rationale

- **UI FROZEN:** user explicitly ordered no more UI changes until the Preview actually renders. Work targets runtime/infra only.
- **Backend preserved as-is:** Node.js/Express + MongoDB/Mongoose; JWT auth flow untouched. **Do not modify backend, MongoDB, Express APIs, or auth.** No new features, no feature removals, no mock data; Supertest suite must keep passing.
- React 18 + Vite; thin fetch client, `useApplications` hook with debounced reloads.
- Backend strengths preserved: per-user ownership scoping, mass-assignment whitelist, bcrypt hashing, unified auth errors, `{ data, meta }` pagination, status filter + search + whitelisted sorts.
- **Preview failure history:** root install produced an empty/missing Vite install, so launching Vite directly from root broke with `MODULE_NOT_FOUND`.
- **Current fix (user-specified, in place):** root dev script delegates via `npm --prefix client run dev`; client dev script is the standard `vite --host 0.0.0.0 --port 5173`; client folder also declared as an npm workspace so root installs fetch frontend packages. Verified install → script → Vite binary → build chain works from clean state; `/api` proxied to Express on port 5000.
- Not yet confirmed by user that the Preview URL renders the login page. If it still fails, likely causes are Bolt's port expectations (vs 5173) or forwarding/firewall — outside the agent's inspectable scope; suggest a preview restart from the Bolt UI.
- Sandbox occasionally clears installed packages between checks — reinstall/rebuild to verify.

## Open questions & assumptions

- **Critical:** user must confirm the Preview now loads the React login page — sole priority until confirmed; no UI changes before that.
- If preview still fails: does Bolt forward a port other than 5173? Forwarding/firewall issue? (Not inspectable from agent side.)
- Live data in preview requires Express API and MongoDB running separately; preview serves only the frontend.
- Scope of optional polish items (kanban, funnel chart, mobile bottom sheets) undecided; dark mode desired but default theme (light vs. dark) unconfirmed.
- Assumed JWT secret and Mongo URI come from environment; no credentials stored in memory.