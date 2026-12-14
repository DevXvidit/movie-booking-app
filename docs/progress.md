# Progress

## Approach
Same as the habit tracker: plan in the docs first, then build every feature with a plain, working UI, and do the reference-style UI at the end. Before the UI step starts, the user decides which reference ideas we build.

## Start here (handoff for the next session)
**Where we are:** step 0 (setup) is done. The repo is a monorepo: `apps/mobile` (Expo SDK 58, tabs Movies / Tickets / Profile with placeholders, Profile shows the server status), `apps/api` (Express 5 with `GET /health`, which checks the database) and `packages/shared` (zod schemas). Typecheck, lint and tests pass. The Supabase project is not created yet.

**Next:** the user creates the Supabase project and puts its **session pooler** connection string in `apps/api/.env` (see `README.md`). Then step 1: database schema and seed data.

## Roadmap
| # | Step | Needs decided first |
|---|---|---|
| 0 | ✅ Setup: monorepo, Expo app shell, Express API, shared package, health check | |
| 1 | Database: Drizzle Kit, tables for cinemas, screens, seat layouts, movies, showtimes, showtime seats; seed data for 2–3 cinemas | Supabase project |
| 2 | Movies: TMDB sync job, `GET /movies`, now showing / coming soon list, movie details | TMDB key |
| 3 | Showtimes: pick city/cinema, date and time | |
| 4 | Login: Better Auth (email code, Google, Apple), profile, admin role | |
| 5 | Seat map and seat holds: hold/release in one transaction, 8-minute expiry job, live updates over Socket.IO | |
| 6 | Checkout: payment in test mode, webhook confirms the booking | Stripe or Razorpay |
| 7 | Tickets: my tickets, QR code, cancel before the cutoff with a test refund | |
| 8 | Notifications: push on confirmation, local reminder before the show | |
| 9 | Admin: showtimes and prices, scan tickets, the day's sales | |
| 10 | Waitlist for sold-out shows | |
| 11 | Deploy: API production build and hosting (Render or Railway), app builds | Hosting |
| 12 | UI pass from the references, app name, icon and splash | App name, references |

## Log
- 2026-12-11: Project folder created. Copied the working setup from the habit tracker (skills, `.gitignore`, VS Code settings) and drafted `CLAUDE.md`, requirements (open questions), tech stack (app side carried over, backend open), standards and design.
- 2026-12-14: Decided to build a movie ticket booking app. Rewrote `requirements.md` for movies (scope, data, seat hold rules) with proposed answers. Drafted the full `tech-stack.md`.
- 2026-12-14: Backend changed to our own Node + Express API with Postgres hosted on Supabase (only its database is used). MongoDB was considered and turned down: bookings need transactions, row locks and linked data. Queue decision: the row lock gives first come, first served per seat; a waitlist is "later" and a virtual waiting room is out. Requirements, tech stack and standards approved.
- 2026-12-14: Step 0 done. Monorepo with npm workspaces. `apps/mobile` from the SDK 58 default template, stripped of examples and web; theme, `AppText`, `Screen`, `Card`, `Skeleton`, state views, i18n (English), TanStack Query, tab bar. `apps/api`: Express 5, helmet, rate limit, pino, zod-checked env, Drizzle + postgres.js client, error handler with a shared error body, `GET /health` (200 ok / 503 degraded), 3 Vitest + Supertest tests. Root `overrides` pins `react` to 19.3.0 because npm installed a second copy (19.3.1) and `expo-doctor` failed; after a clean install all 20 doctor checks pass. npm 11 blocked the install scripts of `esbuild` and `fsevents`; both work without them.
