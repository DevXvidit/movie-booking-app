# Tech Stack

**Status: approved 2026-12-14.** Backend: **our own Node + Express API** with a **Postgres database hosted on Supabase** (we use only Supabase's database and dashboard, not its Auth, Realtime or functions). The app side is carried over from the habit tracker. Rows marked **(decide)** are still open; they don't block the work before them in the roadmap. To add or swap something, update this file first.

## Cost rule (decided 2026-12-15)
This is a test and portfolio app with no real users, so **everything must be free**: open-source libraries, free tiers and test modes only. Never pick something that needs a paid plan or a paid account; if a free option has a limit, write the limit down here.

## Product choices this stack assumes
These are the proposed answers in `requirements.md`. If one changes, the matching rows here change too.
- A mobile app for iOS and Android. The partner side (cinema staff) and the platform admin side are inside the same app, behind roles.
- A marketplace: cinema companies are added by a platform admin (changed 2026-12-16).
- Users can browse without logging in. Login is needed at checkout.
- Payment happens in the app, in **test mode** (no real money).
- A push notification confirms the booking, and a local reminder goes off before the show.

## Repo layout
One repo with **npm workspaces**: `apps/mobile` (Expo app), `apps/api` (Express server), `packages/shared` (zod schemas and types used by both). See `standards.md`.

## 1. App (`apps/mobile`, Expo, iOS + Android)
| Concern | Choice | Notes |
|---|---|---|
| Framework | **Expo** (SDK 58, as in the habit tracker) + React Native | Uses dev builds (`npx expo run:ios` / `run:android`), not Expo Go, because Razorpay and Google sign-in need native code |
| Language | **TypeScript**, `strict: true` | Request and response types come from `packages/shared` |
| Navigation | **Expo Router** | Customer tabs (Movies, Upcoming, Tickets, Search); Profile, partner and admin screens open on top |
| Server data | **TanStack Query** + a small `fetch` client | Caching, refetching, retrying, optimistic seat selection |
| Live seat map | **socket.io-client** | Joins the showtime's room; seats held or booked by others update live |
| App state | **Zustand** | UI state only: selected city/cinema, date, the seats picked before they are held, theme |
| Forms | **react-hook-form** + **zod** | Login, checkout details, admin forms (showtimes, prices). Schemas come from `packages/shared` |
| Dates | **date-fns** v4 + **@date-fns/tz** | Showtimes are stored in UTC and shown in the cinema's time zone |
| Images | **expo-image** | Posters and backdrops with caching and blur placeholders |
| Seat map | Plain Views in a sideways scroll view | Tap to select. Pinch to zoom (**react-native-gesture-handler** + **Reanimated**) is left for the UI pass |
| Animations | **react-native-reanimated** | Seat selection, the ticket reveal, screen transitions |
| Haptics | **expo-haptics** | Seat tap, booking success |
| Ticket QR | **react-native-qrcode-svg** | The QR holds the ticket code; the server checks it at the door |
| Ticket scanner (admin) | **expo-camera** | Built-in barcode scanning to check in tickets |
| Trailers | **expo-web-browser** | Opens the YouTube trailer; no embedded player |
| Login tokens | **expo-secure-store** | Stores the session token on the device |
| Notifications | **expo-notifications** | Push token for "booking confirmed", local reminder 2 hours before the show |
| Icons | **@expo/vector-icons** | |
| Fonts | **expo-font** | Plus Jakarta Sans (OFL), files in `apps/mobile/assets/fonts` |
| Translations | **i18next** + **react-i18next** + **expo-localization** | Same setup as the habit tracker. English first; other languages decided in `requirements.md` |

## 2. API (`apps/api`, Node + Express)
| Concern | Choice | Notes |
|---|---|---|
| Runtime | **Node.js** 24+ + **TypeScript** | `tsx watch` in development and plain `tsx` on the host, so there is no build step |
| Framework | **Express 5** | Routes, then services, then the database |
| Database | **PostgreSQL hosted on Supabase** + **Drizzle ORM** + **postgres** (postgres.js driver) | Row locks and transactions make "no double booking" simple. At most 5 connections per server, because the free pooler allows 15 in total. Connect with Supabase's **session pooler** string (the direct one is IPv6 only). Free projects pause after 7 days without use: restore from the dashboard before a demo |
| Validation | **zod** (schemas from `packages/shared`) | Every request body, query and param is validated in middleware |
| Login | **Better Auth** (MIT) | Email one-time code and sessions; Google sign-in can be added later. Called from our own `/auth` routes, so its HTTP handler isn't exposed and the app needs no auth library |
| Live seat map | **Socket.IO** | One room per showtime; the server broadcasts held, released and booked seats |
| Booking logic | Database transactions in `services/` | Hold seats, release, confirm after payment, cancel, check in. Two people can never get the same seat |
| Background jobs | **node-cron** | Release expired holds, mark past bookings as done, send reminders, sync movies from TMDB. Move to BullMQ + Redis only if needed |
| Payments | **Razorpay** REST API through `fetch` | Creates the order, asks Razorpay whether it was paid, refunds. Also has a webhook route. Only `rzp_test_` keys are accepted |
| Push | **expo-server-sdk** | Later, not in the 5 days. Sends "booking confirmed" through the Expo push service |
| Emails | **Brevo** REST API through `fetch` (decided 2026-12-17, instead of Resend) | Sends the login codes. Free plan: about 300 emails a day. It can send to anyone from one verified address, while Resend only sends to the account owner until we own a domain. Without our own domain, Brevo replaces the sender address with one of its own, and emails can land in spam. Render's free plan blocks SMTP, so we use the HTTP API. Without a key, codes are printed in the API log; addresses at `example.com` (the seeded accounts) are always only logged |
| Security | **helmet**, **express-rate-limit** | Stricter rate limits on login and seat holds. No `cors`: the only client is the mobile app, and CORS applies to browsers only |
| Logs | **pino** + **pino-http** | Turned off in tests |
| Config | **zod**-checked environment variables | The server refuses to start if one is missing |
| Hosting | **Render**, free plan (decided 2026-12-17) | Set up by `render.yaml`. Frankfurt, the region closest to the database in London. Secrets are typed into Render, never into the file. It sleeps when unused, so open the API a minute before a demo; jobs (expired holds, payment checks) also pause then |

## 3. Outside services
| Concern | Choice | Notes |
|---|---|---|
| Movie data | **TMDB API** | Free for non-commercial use with credit to TMDB (shown in the About screen). A job on the API copies movies into our database, so the app never holds the TMDB key |
| Payments | **Razorpay** test mode + **react-native-razorpay** | Decided 2026-12-15: UPI and cards, works for an Indian account. Free in test mode |
| Push | **Expo push service** | iOS push and Apple sign-in need a paid Apple Developer account; Android push needs free Firebase (FCM) credentials |

## 4. Secrets and environment
- `apps/mobile/.env` (git-ignored) holds **public** values only: `EXPO_PUBLIC_API_URL`. The Razorpay key ID comes from the API.
- `apps/api/.env` (git-ignored) holds the server secrets: database URL, auth secret, Google/Apple credentials, Razorpay key ID, key secret and webhook secret, TMDB key, Brevo API key and sender address. On the host they are set as environment variables.
- Each app has a `.env.example` that lists the names with empty values.

## 5. Quality and tooling
| Concern | Choice | Notes |
|---|---|---|
| Typecheck | `npx tsc --noEmit` in each workspace | |
| Lint | `npx expo lint` in the app, ESLint in the API | Same rules as the habit tracker where possible |
| API tests | **Vitest** + **Supertest** | Seat holds under concurrency, payment webhook, auth and role checks |
| App tests | **jest-expo** (decide) | New compared with the habit tracker. Only for pure functions: seat pricing, hold timer, showtime grouping |
| Migrations | **Drizzle Kit** | Added with the first table. Every schema change is a migration in the repo |
| Local database | The Supabase dev project (no Docker needed) | |
| Versions | Root `package.json` `overrides` pins `react` to the version the Expo SDK expects | Without it npm installs a second React and native builds break (`npx expo-doctor` catches this) |

## Not used
- Supabase Auth, Realtime, Storage and Edge Functions (only its Postgres database is used), Firebase, MongoDB
- UI kits (NativeBase, Tamagui, Paper): we build our own components, like in the habit tracker
- Redux, axios, `cors`, an embedded video player
- Chart libraries (the few admin charts are drawn with SVG)
- Secrets in the app or the repo
