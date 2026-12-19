# Project memory

## Product intent & audience

- **JobTrack** – job application tracker (existing project imported from GitHub).
- Single-user-per-account SaaS-style app: users register/login and manage their job applications (company, role, status, location, job URL, applied date, notes, follow-up date) with stats and filtering.
- Audience: job seekers tracking their pipeline; owner wants it to look like a professional/commercial SaaS product.

## Brand personality & voice

- No brand assets/logo exist yet; owner aspires to a professional SaaS feel (clean, polished, trustworthy).
- UI copy in English; friendly validation messages already mirrored between client and server.

## Visual design & UX direction

- Current state (limitations to address): everything stacked on one screen; always-open add/edit form competes with stats/filters/list; plain `system-ui` font with a single indigo accent; no icons, empty states, or skeleton loaders; silent status/save/delete feedback; browser `confirm()` for deletes; plain number stats (not clickable); no kanban view, dark mode, mobile-friendly row actions, or branding; auth page is a bare centered form.
- Agreed improvement direction (frontend-only, backend untouched):
  - Design tokens: Inter (or similar), blue/slate neutral palette with 6-color ramp, 8px spacing, consistent radii/shadows, dark mode.
  - Fixed top nav with logo + user avatar/menu; wider responsive container.
  - Split dashboard vs. form: move add/edit behind an "Add application" modal/drawer (progressive disclosure).
  - Stat cards with trend hints, status-colored accents, clickable to filter list by status.
  - Richer cards (company monogram, status pill, due-follow-up badge), skeletons, hover states, styled empty state, custom confirm dialog.
  - Micro-interactions: modal/list/status transitions, toast notifications.
  - Split-screen branded auth page with product pitch panel.
  - Optional later: kanban pipeline view, mobile bottom-sheet actions, status funnel chart.

## Decisions, constraints & rationale

- **Do not modify files yet; analysis-first approach.** User explicitly required inspecting the project and presenting an architecture understanding + step-by-step plan before any changes.
- **Backend must be preserved as-is:** Node.js/Express + MongoDB/Mongoose. Do **not** replace MongoDB with Supabase, Firebase, or Bolt Database.
- **No features may be removed**; existing API endpoints and frontend functionality stay intact.
- Existing stack (keep, don't regenerate): React 18 + Vite frontend (no router/UI library), `AuthContext` + JWT in stored token with `/auth/me` restore and auto-logout on 401, thin fetch API client, `useApplications` hook with debounced reloads.
- Backend strengths to preserve: per-user ownership scoping (404 for others' records), mass-assignment whitelist, bcrypt (cost 12) pre-save hashing, unified auth error messages, central error handler, `{ data, meta }` pagination, status filter + escaped-regex search + whitelisted sorts.
- Supertest suite over in-memory Mongo covers auth, ownership, filters, status patching, follow-ups, stats — must keep passing.
- Improvement work phased: 1) design tokens, 2) app shell, 3) landing/dashboard split, 4) stats upgrade, 5) list polish, 6) micro-interactions, 7) auth page, 8) optional extras. Phases 1–5 deemed sufficient for a commercial look.
- `.bolt/prompt` does not exist for this project; no additional global instructions.

## Open questions & assumptions

- Which improvement phases the user wants to proceed with (awaiting go-ahead; proposed starting with Phase 1).
- Whether optional Phase 8 items (kanban view, funnel chart, mobile bottom sheets) are in scope.
- Branding details (product name styling, logo, exact palette) not yet specified — tokens like Inter + blue/slate are proposals, not confirmed.
- Dark mode confirmed as desired but no preference on default theme (light vs. dark).
- Assumed JWT secret and Mongo URI are provided via environment (server refuses to boot without them); no credentials stored in memory.