# Project memory

## Product intent & audience

- **JobTrack** – job application tracker (existing project imported from GitHub).
- Single-user-per-account SaaS-style app: users register/login and manage job applications (company, role, status, location, job URL, applied date, notes, follow-up date) with stats and filtering.
- Audience: job seekers tracking their pipeline; owner wants a professional/commercial SaaS look.

## Brand personality & voice

- Professional SaaS feel: clean, polished, trustworthy. JobTrack logo/branding in sidebar + auth screen; English UI copy; friendly validation messages mirrored client/server.

## Visual design & UX direction

- **Phase 1 (implemented):** design-token stylesheet — Inter font, indigo/slate palette with full color ramp, 8px spacing scale, consistent radii, soft shadows, hover/focus states, responsive breakpoints.
- **Phase 2 (implemented):** dark collapsible sidebar shell (`Shell.jsx`) with logo, Dashboard/Applications nav, avatar with initials + name/email, logout; collapse state persisted. Dashboard view (stats + 5 recent) and full Applications view. Stat cards with status-colored accents, clickable to filter by status (click again clears). Inline SVG icons (`icons.jsx`, no icon dependency). Rebranded auth screen.
- Remaining planned polish (Phases 3–8): add/edit form into modal/drawer (Phase 3, next), richer list cards with skeletons/empty state/custom confirm, toasts and micro-interactions, optional kanban view, mobile bottom sheets, status funnel chart, dark mode.

## Decisions, constraints & rationale

- **Backend preserved as-is:** Node.js/Express + MongoDB/Mongoose; no Supabase, Firebase, or Bolt Database. JWT auth flow untouched (stored token, `/auth/me` restore, auto-logout on 401).
- **No features removed**; existing endpoints and frontend functionality intact; no mock data.
- React 18 + Vite structure; thin fetch client, `useApplications` hook with debounced reloads.
- Backend strengths preserved: per-user ownership scoping, mass-assignment whitelist, bcrypt hashing, unified auth errors, `{ data, meta }` pagination, status filter + search + whitelisted sorts. Supertest suite must keep passing.
- **Preview/hosting environment constraint:** preview installs only production dependencies, so build tools (`vite`, `@vitejs/plugin-react`) were moved from devDependencies to regular dependencies. Root `package.json` provides the preview start command chaining into the client. Vite bound to `0.0.0.0` on port 5173 with allowed preview hosts; `/api` proxied to Express on port 5000. Earlier "build passes" checks were misleading because dev dependencies were present in the sandbox but not in preview.
- Phases 1–2 complete; preview startup error diagnosed and fixed; awaiting user confirmation that the login page renders before starting Phase 3.

## Open questions & assumptions

- Awaiting user confirmation that Preview now renders the login/register page before starting Phase 3 (add/edit modal).
- Live data in preview requires the Express API and MongoDB running separately; preview serves only the frontend.
- Scope of optional Phase 8 items (kanban, funnel chart, mobile bottom sheets) undecided.
- Dark mode desired but default theme (light vs. dark) unconfirmed; not yet implemented.
- Assumed JWT secret and Mongo URI come from environment; no credentials stored in memory.