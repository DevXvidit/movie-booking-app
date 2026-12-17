# Booking Platform — Claude Instructions

Read these before writing any code. They are the source of truth for every session.

- @docs/requirements.md: what the app does and its screens
- @docs/tech-stack.md: the libraries we use and the ones we don't
- @docs/standards.md: folder structure, naming, and coding rules
- @docs/plan.md: the approved product flow, the 5-day schedule and what is out of scope
- @docs/database.md: tables, roles, time zones and the rules the database enforces
- @docs/design.md: look and feel, based on the reference screenshots in `ui-ref/`
- @docs/district-reference.md: the app we use as a model, screen by screen
- @docs/progress.md: roadmap, decisions log, and where we are

## What this project is

A **movie ticket booking app** for a portfolio, set up the same way as `../habit-tracker-app` (docs first, feature by feature, typed and linted). **Status: building.** See the roadmap in `progress.md`.

Unlike the habit tracker, it has a backend: a monorepo with `apps/mobile` (Expo), `apps/api` (Node + Express, Postgres hosted on Supabase via Drizzle) and `packages/shared` (zod schemas used by both).

## Working rules

1. **Docs before code.** If a change goes against `tech-stack.md` or `standards.md`, update the doc first (ask the user) and then write the code.
2. **Plan first.** A new feature starts by checking `requirements.md` and the roadmap; anything they don't cover is discussed and written down before it is built.
3. **Work feature by feature.** Follow the roadmap in `docs/progress.md`. Build features with a plain UI first; the reference-style UI pass comes at the end, and the user picks which reference ideas we build.
4. **Ask before adding a dependency** that isn't listed in `tech-stack.md`.
5. **Track progress** by updating `docs/progress.md` at the end of each task.
6. Before you say a task is done, run `npm run typecheck`, `npm run lint` and `npm test` from the root.
7. Expo changes every SDK. Check the `expo` version in `apps/mobile/package.json` and read the matching docs (or the installed `.d.ts` files) before using any Expo API. Add mobile packages with `npx expo install <pkg>` inside `apps/mobile`, never plain `npm install`. Run `npx expo-doctor` there after adding one.
8. **The user runs builds.** Give the user the build and run commands (`npx expo run:android`, `npx expo run:ios`, prebuild) instead of running long builds in the background.
9. Never put secrets (API keys, service keys) in the repo. Use `.env` files that are git-ignored, and only public keys in the app.

## Commands (from the repo root)

```bash
npm run api             # API dev server (needs apps/api/.env)
npm run mobile          # Expo dev server
npm run typecheck       # all workspaces
npm run lint            # all workspaces
npm test                # API tests
npx expo install <pkg>  # inside apps/mobile
npm install <pkg> -w apps/api
```
