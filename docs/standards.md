# Coding Standards & Folder Structure

**Status: approved 2026-12-14.** Carried over from the habit tracker, plus the API and the monorepo.

## 1. Folder structure

### Repo (npm workspaces)
```
apps/mobile/        # Expo app
apps/api/           # Express API
packages/shared/    # zod schemas and types used by both (request/response shapes, error body)
docs/               # these docs
```
- Run scripts from the root: `npm run typecheck`, `npm run lint`, `npm test`, `npm run api`, `npm run mobile`.
- A request or response shape is defined **once** in `packages/shared` as a zod schema. The API validates with it and the app parses responses with it.
- Add mobile packages with `npx expo install <pkg>` inside `apps/mobile`. Add API packages with `npm install <pkg> -w apps/api`.

### App (`apps/mobile/src/`)
Organized **by feature**. Route files stay thin: they compose feature components and contain no business logic.

```
src/
├── app/            # ROUTES ONLY (Expo Router)
├── api/            # client.ts: fetch wrapper, base URL, ApiError
├── features/
│   └── <feature>/  { api.ts, hooks.ts, components/ }   # e.g. movies, showtimes, seats, booking, tickets, auth, admin
├── components/ui/  # shared UI: app-text, screen, card, skeleton, state-views…
├── lib/            # navigation.ts, dates.ts, haptics.ts
├── hooks/          # use-theme…
├── i18n/           # translations
├── store/          # zustand stores (UI state only)
└── constants/      # theme.ts, motion.ts, brand.ts
```

### API (`apps/api/src/`)
Also organized **by feature**.

```
src/
├── app.ts          # createApp(dependencies): middleware and routes, no listen (so tests can use it)
├── server.ts       # wires real dependencies, listens, shuts down cleanly
├── config/env.ts   # environment variables checked with zod
├── db/             # client.ts, schema/, migrations/
├── features/
│   └── <feature>/  { routes.ts, service.ts, routes.test.ts }
├── middleware/     # auth, roles, validation, error handler
├── jobs/           # node-cron jobs
├── sockets/        # Socket.IO rooms and events
└── lib/            # logger, AppError
```

API rules:
- `routes.ts` only reads the request, calls the service and sends the response. Business logic and database access live in `service.ts`.
- Anything that changes bookings or seats runs in **one database transaction**.
- Errors are thrown as `AppError(status, code, message)`; the error handler turns them into `{ error: { code, message } }`. Unknown errors become a 500 and are logged; their details are never sent to the client.
- Every request body, query and param is validated with a zod schema before the service runs.
- Things a route depends on from outside (database checks, payment client) are passed into `createApp`, so tests can swap them for fakes.
- Tests use Vitest + Supertest against `createApp`.
- The auth service sends login codes itself. Better Auth's own send function hides a failed send, so the app would say the code was sent.
- In a raw `sql` subquery, give the inner tables short aliases and name the outer column in full (`"movies"."id"`). Drizzle writes the columns of a single-table select without the table name, so `${movies.id}` inside a subquery can silently point at an inner table's `id`.

App rules:
- Only `features/*/api.ts` talks to the backend. Screens and components never call it directly.
- API functions return plain typed objects; hooks wrap them for screens and refresh after writes.
- Business rules that can be pure (seat prices, totals, hold timer, cancellation cutoff) are pure functions, so they are easy to test.
- The server is the source of truth for anything two people can change at once (bookings, seats). The app may show optimistic updates, but the server decides.
- Loading uses skeletons shaped like the content, not spinners. Every list handles its empty state and its error state.
- Screens are opened with `openScreen` and closed with `closeScreen` (`lib/navigation.ts`), which ignore a double tap.
- Anything that changes data on the server is a TanStack mutation. While one runs, `BusyGuard` (in the root layout) blocks every tap and the Android back button, and every `Button` is dimmed. A form that can be sent from the keyboard also returns early while its mutation is pending.
- A request that gets no answer in 30 seconds fails, so the app can't stay blocked.

## 2. UI rules
- Every screen is wrapped in `<Screen>`. Text uses `<AppText>`, never a raw `<Text>`.
- Colors only from `useTheme()`; sizes from `Spacing`, `Radius`, `Typography` in `constants/theme.ts`. No hard-coded hex values in screens.
- Confirmations use the app's own dialog, not the system `Alert`. Bottom sheets use the app's own `Sheet`.
- Never open a dialog while a sheet is closing (on iOS it freezes the screen); do that work in the sheet's `onClose`.
- Motion uses Reanimated, animates only `transform` and `opacity`, takes curves and durations from `constants/motion.ts`, and has a reduced-motion fallback. A custom curve in a Reanimated CSS transition or animation is written with `cubicBezier(…)` from Reanimated: the string `'cubic-bezier(…)'` type-checks but throws on the device.
- Code that no screen uses is deleted, not kept hidden.

## 3. Naming
| Thing | Convention | Example |
|---|---|---|
| Files & folders | kebab-case | `booking-card.tsx` |
| Components | PascalCase, named export | `export function BookingCard()` |
| Hooks | `use` prefix | `useShowtimeSeats` |
| Zod schemas | camelCase + `Schema` | `bookingFormSchema` |
| Types | PascalCase | `Booking`, `Showtime` |
| DB tables / columns | snake_case | `bookings.showtime_id` |
| API routes | kebab-case, plural nouns | `GET /showtimes/:id/seats` |

## 4. Code rules
- **No comments in code.** Use clear names; explanations go in `docs/`.
- TypeScript `strict`. No `any`.
- Absolute imports through the `@/` alias.
- Keep components under about 150 lines.
- Commit messages follow Conventional Commits.
- No secrets in the code or the repo.

## 5. Definition of done
- [ ] `npm run typecheck`, `npm run lint` and `npm test` pass from the root
- [ ] Empty, loading and error states are handled
- [ ] Works on iOS and Android
- [ ] `docs/progress.md` is updated
