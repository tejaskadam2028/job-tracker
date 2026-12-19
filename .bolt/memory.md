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
- **Phase 3 (implemented):** add/edit form in a modal dialog ("Add application" button with plus icon in both views; Edit opens same modal pre-filled). Modal closes via X, overlay click, or Escape. Form component no longer renders its own card/heading.
- Phases 4–8 polish planned but **paused**: richer list cards, skeletons/empty state/custom confirm, toasts, optional kanban view, mobile bottom sheets, status funnel chart, dark mode. **No further UI changes** per user instruction (see Decisions).

## Decisions, constraints & rationale

- **UI FROZEN:** user explicitly ordered no more UI changes until Preview actually renders. All work must target runtime/infra only.
- **Backend preserved as-is:** Node.js/Express + MongoDB/Mongoose; no Supabase/Firebase/Bolt Database. JWT auth flow untouched. **Do not modify backend, MongoDB, Express APIs, or auth** per user instruction.
- No features removed; existing endpoints/functionality intact; no mock data. Supertest suite must keep passing.
- React 18 + Vite; thin fetch client, `useApplications` hook with debounced reloads.
- Backend strengths preserved: per-user ownership scoping, mass-assignment whitelist, bcrypt hashing, unified auth errors, `{ data, meta }` pagination, status filter + search + whitelisted sorts.
- **Preview runtime root cause (diagnosed):** Bolt preview installs from the project root, then runs the root dev script. The root `package-lock.json` was empty (zero packages) and nothing in the startup chain installed client dependencies, so Vite was missing on disk ("Cannot find module vite.js") — server never started, preview stuck on "Working on it...". Earlier "build passes" checks were misleading (sandbox had manual installs the preview lacks).
- **Fix applied:** root `package.json` declares client as an npm **workspace** so a root install fetches all frontend packages; root start command launches Vite directly from root-installed packages pointing at the client folder; client dev script reverted to plain `vite`. Verified the preview's build command and root-level Vite binary execute from a wiped clean state. Vite bound to `0.0.0.0:5173`, `/api` proxied to Express on port 5000.
- Not yet verified end-to-end by user: whether the Preview URL now actually renders the login page. If still failing, remaining suspects are the port Bolt expects (vs 5173) or forwarding/firewall — outside the agent's inspectable scope.
- Earlier moved `vite`/`@vitejs/plugin-react` to regular dependencies; superseded by workspace approach.
- Sandbox occasionally clears installed packages between checks (environment quirk) — reinstall/rebuild to verify.

## Open questions & assumptions

- **Critical:** user must confirm the Preview now loads the React login page — the sole priority until confirmed. No UI changes until then.
- If preview still fails: does Bolt forward a port other than 5173? Is there a forwarding/firewall issue? (Not inspectable from agent side.)
- Live data in preview requires Express API and MongoDB running separately; preview serves only the frontend.
- Scope of optional Phase 8 items (kanban, funnel chart, mobile bottom sheets) undecided.
- Dark mode desired but default theme (light vs. dark) unconfirmed; not yet implemented.
- Assumed JWT secret and Mongo URI come from environment; no credentials stored in memory.