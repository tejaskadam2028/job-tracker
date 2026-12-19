# Project memory

## Product intent & audience

- **JobTrack** – job application tracker (existing project imported from GitHub).
- Single-user-per-account SaaS-style app: users register/login and manage their job applications (company, role, status, location, job URL, applied date, notes, follow-up date) with stats and filtering.
- Audience: job seekers tracking their pipeline; owner wants a professional/commercial SaaS look.

## Brand personality & voice

- Professional SaaS feel: clean, polished, trustworthy. JobTrack logo/branding added in the shell (sidebar + auth screen); UI copy in English, friendly validation messages mirrored client/server.

## Visual design & UX direction

- **Phase 1 (implemented):** full design-token stylesheet — Inter font (loaded in index.html), indigo/slate palette with full color ramp, 8px spacing scale, consistent radii and soft shadows, hover/focus states, responsive breakpoints. Page title updated.
- **Phase 2 (implemented):** dark collapsible sidebar shell (`Shell.jsx`) with JobTrack logo, Dashboard/Applications nav, avatar with initials + name/email, logout button; collapse state persisted between visits. Signed-in app split into a Dashboard view (stats + 5 most recent) and a full Applications view. Stat cards have status-colored accents and are clickable to filter by status (click again to clear). New `icons.jsx` with inline SVG icons (no icon dependency). Auth screen rebranded with subtle background, logo, updated wording.
- Remaining planned polish (Phases 3–8): move add/edit form into modal/drawer (Phase 3, next), richer list cards with skeletons/empty state/custom confirm, toasts and micro-interactions, optional kanban view, mobile bottom sheets, status funnel chart, dark mode.
- Still missing from earlier gap list: dark mode implementation, empty states, skeletons, toasts, custom confirm dialog, mobile row actions.

## Decisions, constraints & rationale

- **Backend preserved as-is:** Node.js/Express + MongoDB/Mongoose; no Supabase, Firebase, or Bolt Database. JWT auth flow untouched (stored token, `/auth/me` restore, auto-logout on 401).
- **No features removed**; existing endpoints and frontend functionality intact; no mock data added.
- Keep existing React 18 + Vite structure; reuse components; thin fetch client, `useApplications` hook with debounced reloads.
- Backend strengths preserved: per-user ownership scoping, mass-assignment whitelist, bcrypt hashing, unified auth errors, `{ data, meta }` pagination, status filter + search + whitelisted sorts. Supertest suite must keep passing.
- Phases 1–2 are complete; build verified passing (dependencies had to be installed mid-work). Awaiting user Preview review before starting Phase 3.
- Earlier rule (analysis-first, no edits without a plan) has been satisfied and superseded by user approval to implement.

## Open questions & assumptions

- Awaiting user review of Phases 1–2 in Preview before proceeding to Phase 3 (add/edit modal).
- Scope of optional Phase 8 items (kanban, funnel chart, mobile bottom sheets) undecided.
- Exact palette/logo details beyond the implemented indigo/slate + Inter are proposals; no objections raised yet.
- Dark mode desired but default theme (light vs. dark) unconfirmed; not yet implemented.
- Assumed JWT secret and Mongo URI come from environment; no credentials stored in memory.