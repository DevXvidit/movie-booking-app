# Movie Booking App

A movie ticket booking app: browse movies, pick a cinema and showtime, choose seats on a live seat map, pay (test mode) and get a QR ticket. Cinema staff manage showtimes and scan tickets in the same app.

> Work in progress. See [docs/progress.md](docs/progress.md) for the roadmap.

## Stack
- **App:** Expo (React Native), TypeScript, Expo Router, TanStack Query, Zustand, Reanimated
- **API:** Node + Express 5, TypeScript, Drizzle ORM, zod, Socket.IO (seat map)
- **Database:** PostgreSQL (hosted on Supabase)
- **Shared:** zod schemas used by both the app and the API

Details in [docs/tech-stack.md](docs/tech-stack.md).

## Repo layout
```
apps/mobile       Expo app
apps/api          Express API
packages/shared   zod schemas and types
docs/             plan, requirements, database, tech stack, standards, design, progress
```

## Getting started
Requires Node 24+.

```bash
npm install
```

### 1. Database (Supabase)
1. Create a free project at supabase.com.
2. Open **Connect** and copy the **Session pooler** connection string (the direct connection only works over IPv6).
3. Copy `apps/api/.env.example` to `apps/api/.env` and set `DATABASE_URL` to that string, with your database password filled in.
4. Create the tables and load the demo data:
   ```bash
   npm run db:migrate   # applies apps/api/src/db/migrations
   npm run db:seed      # wipes the data and loads the demo data (refuses in production)
   ```
   After changing a table in `apps/api/src/db/schema/`, run `npm run db:generate` to write a new migration.
5. Movies come from TMDB. Put the **API Read Access Token** in `apps/api/.env` as `TMDB_API_KEY`, then load them and re-seed so the shows use real movies:
   ```bash
   npm run movies:sync
   npm run db:seed
   ```
   The API also syncs every day at 04:00 India time, and on start-up when the last sync is more than 12 hours old (`MOVIE_SYNC_ON_START=false` turns that off).

### 2. API
```bash
npm run api
```
Check http://localhost:4000/health: `"database": "up"` means the connection works.

### 3. App
Copy `apps/mobile/.env.example` to `apps/mobile/.env`. Set `EXPO_PUBLIC_API_URL` to where the phone can reach the API:

| Running on | `EXPO_PUBLIC_API_URL` |
|---|---|
| iOS simulator | `http://localhost:4000` |
| Android emulator | `http://10.0.2.2:4000` |
| A real phone | `http://<your computer's LAN IP>:4000` |

Then build and run a development build:
```bash
cd apps/mobile
npx expo run:ios       # or: npx expo run:android
```
### 4. Login emails (optional)
Login codes are sent with Brevo's free plan. Create an account at brevo.com, verify a sender address, create an **API key** (not an SMTP key) and set both in `apps/api/.env`:
```bash
BREVO_API_KEY=xkeysib-…
MAIL_FROM_EMAIL=<the verified address>
```
Without them, codes are printed in the API log as `Login code for …`. Codes for addresses at `example.com`, such as the default demo accounts, are always only printed there. To get the demo accounts' codes by email, set `DEMO_EMAIL` to your Gmail address and run `npm run db:seed` again: it becomes the admin, and the others are `you+owner@…`, `you+manager@…`, `you+staff@…` and `you+customer@…`.

### 5. Hosting the API
`render.yaml` sets up the API on Render's free plan. In Render choose **New → Blueprint**, pick this repository and fill in the secrets it asks for. Then build the Android app with the live address:
```bash
cd apps/mobile
EXPO_PUBLIC_API_URL=https://<your-service>.onrender.com npx expo run:android --variant release
```

## Checks
```bash
npm run typecheck
npm run lint
```
