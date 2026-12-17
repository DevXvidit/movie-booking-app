# Database Design

**Status: approved 2026-12-14.** Step 1 turns this into Drizzle tables and migrations. The product flow it supports is in `plan.md`.

Postgres on Supabase, through Drizzle. Table and column names are snake_case (see `standards.md`).

## 1. The model in one picture

The app is a **marketplace**, like BookMyShow. A platform admin adds cinema companies (**partners**), and customers see them until the admin suspends them.

```mermaid
erDiagram
    users ||--o{ partner_members : "works for"
    partners ||--o{ partner_members : has
    partners ||--o{ cinemas : owns
    cities ||--o{ cinemas : in
    cinemas ||--o{ screens : has
    screens ||--o{ seats : has
    movies ||--o{ showtimes : "shown in"
    screens ||--o{ showtimes : hosts
    showtimes ||--o{ showtime_prices : "priced by"
    showtimes ||--o{ showtime_seats : has
    seats ||--o{ showtime_seats : "is"
    users ||--o{ seat_holds : makes
    seat_holds ||--o{ showtime_seats : holds
    users ||--o{ bookings : makes
    showtimes ||--o{ bookings : for
    bookings ||--o{ booking_seats : contains
    bookings ||--|| tickets : gets
    bookings ||--o{ payments : "paid by"
```

## 2. Who is who (roles)

| Role | Where it is stored | Can do |
|---|---|---|
| **Customer** | `users.platform_role = 'customer'` (everyone by default) | Browse, book, cancel, see their tickets |
| **Partner owner** | `partner_members.role = 'owner'` | Everything for their own partner: screens, showtimes, prices, staff, sales. Can't add cinemas and doesn't scan tickets |
| **Partner manager** | `partner_members.role = 'manager'` | Screens, showtimes, prices, sales, and scanning tickets. Can't add cinemas or change the team |
| **Partner staff** | `partner_members.role = 'staff'` | Scan tickets at the door |
| **Platform admin** | `users.platform_role = 'platform_admin'` | Add partners and cinemas, suspend partners; see everything |

One user can be a customer and a partner member at the same time: someone who works at a cinema can still book tickets.

## 3. Cinema registration (onboarding flow)

1. Only a platform admin can add a company (changed 2026-12-16). They enter the company details, the owner's email and the first cinema. This creates the `partners` row (`approved`), a `cinemas` row (`active`), the owner in `partner_members`, and the owner's account if the email is new.
2. A normal user sees nothing about cinemas in the app, and the API refuses them.
3. The owner logs in with that email and adds screens, seat layouts and showtimes. Only the platform admin can add another cinema to a company, and it opens right away (changed 2026-12-17: there is no approval step and owners can't add cinemas).
4. **Customers see a cinema only when** its partner is `approved` **and** the cinema is `active`. A platform admin can `suspend` a partner: their shows disappear from customers, but tickets already sold stay valid.

Details of the rules:
- A person can own only one company.
- Suspending a company needs a reason, which the owner can read. The suspension can be lifted.
- A cinema's time zone and currency come from its city's country (India: `Asia/Kolkata`, `INR`).
- While a company is suspended, its team can't change anything. Staff of a suspended company can still check in tickets.
- The owner adds people by email. Someone without an account gets one, and logs in with that email.
- Only the owner can change a person's role (manager or staff) or remove them. The owner can't be changed or removed. It takes effect on that person's next request, and tickets they checked in stay checked in.
- A company can't have two cinemas with the same name in one city.
- Shows can be added up to 60 days ahead. A show lasts the movie's runtime (150 minutes if unknown) plus 20 minutes of cleaning.
- The owner and managers can manage screens and shows (added 2026-12-17):
  - The name and formats of a screen can change any time, but a format that upcoming shows use can't be turned off.
  - The seats can change only while the screen has no upcoming shows. The old screen is switched off and a new one with the same name takes its place, so old tickets keep their seats.
  - Removing a show sets it to `cancelled`. Removing a screen sets `is_active` to false and removes its upcoming shows. Both are refused once someone has booked or is holding a seat. There is no refund flow for a cinema cancelling a sold show yet.
- Check-in opens 3 hours before the show and closes when it ends. The booking must be `confirmed`.
- A day's sales count confirmed bookings only, without the convenience fee.

## 4. Time zones

| What | Stored as | Shown in |
|---|---|---|
| Show start and end, hold expiry, booking and payment times | `timestamptz` (an exact moment, kept in UTC) | — |
| A cinema's time zone | `cinemas.time_zone`, an IANA name like `Asia/Kolkata` | — |
| **Showtimes** | UTC | **The cinema's time zone** |
| "Booked on", "cancelled on", "refunded on" | UTC | **The customer's phone time zone** |
| Movie release date | `date` (no time) | As is |

**Why showtimes use the cinema's time zone, not the customer's:** a show is at 7:00 PM in Mumbai for everyone. Someone in Dubai booking for their family in Mumbai must see "7:00 PM", not "5:30 PM". When the phone's time zone differs from the cinema's, the app adds the zone ("7:00 PM IST") so nobody is confused.

How it works:
- **Partners enter local times.** A manager types "14 Dec, 7:00 PM" for a cinema in `Asia/Kolkata`. The server converts that to UTC with `@date-fns/tz`, never with the server's own clock zone.
- **Day tabs** (Today, Tomorrow, …) are days in the cinema's time zone. "Shows on 14 Dec" means `starts_at` from local midnight to the next local midnight, converted to UTC for the query.
- **Rules use UTC instants.** "Cancel up to 2 hours before the show" compares `now()` with `starts_at`, so time zones can't make it wrong.
- The database session stays in UTC. Nothing depends on Supabase's or the server's time zone.

## 5. Tables

Shared conventions:
- Primary keys are `uuid` (`gen_random_uuid()`), so IDs in URLs can't be guessed.
- Every table has `created_at timestamptz not null default now()`. Tables that change have `updated_at`.
- **Money is an integer in minor units** (paise or cents) plus a currency code, never a float. ₹250.00 is stored as `25000`.
- Nothing is hard-deleted when other data points to it. A `status` column turns it off instead.

### 5.1 People

**`users`**: created by the login library (Better Auth, step 4). It holds email, name, image and email verified. We add:
| Column | Type | Notes |
|---|---|---|
| `platform_role` | enum `customer`, `platform_admin` | Default `customer` |
| `phone` | text, null | Optional |

Better Auth also needs `sessions` (one row per logged-in phone, 30 days), `accounts` (for Google sign-in later) and `verifications` (hashed login codes, 5 minutes). Their columns are fixed by the library; they are in `schema/auth.ts`.

**`push_tokens`**: one row per phone, since a user can have more than one.
| Column | Type | Notes |
|---|---|---|
| `user_id` | → users | |
| `token` | text, **unique** | The Expo push token |
| `platform` | enum `ios`, `android` | |
| `last_seen_at` | timestamptz | Old tokens can be cleaned up |

### 5.2 Partners and cinemas

**`partners`**: a cinema company that registered.
| Column | Type | Notes |
|---|---|---|
| `legal_name` | text | As on their papers |
| `display_name` | text | Shown in the app |
| `contact_email`, `contact_phone` | text | |
| `tax_id` | text, null | e.g. GSTIN. Optional for the demo |
| `status` | enum `approved`, `suspended` | |
| `reviewed_by` | → users, null | The platform admin who last changed the status |
| `reviewed_at` | timestamptz, null | |
| `review_note` | text, null | The reason for a suspension |
| `commission_bps` | integer | The platform's cut in basis points (1000 = 10%). Recorded only; there are no real payouts in test mode |

**`partner_members`**
| Column | Type | Notes |
|---|---|---|
| `partner_id` | → partners | |
| `user_id` | → users | |
| `role` | enum `owner`, `manager`, `staff` | |
| | | **unique (partner_id, user_id)** |

**`cities`**: the cities a cinema can be in. The list is in `apps/api/src/db/cities.ts` and `npm run db:migrate` copies it into the table, so adding a city is one line there plus that command. Customers can pick any of them; the app marks the ones with an open cinema.
| Column | Type | Notes |
|---|---|---|
| `name`, `state` | text | |
| `country_code` | char(2) | `IN` |
| `slug` | text, **unique** | `mumbai` |

**`cinemas`**
| Column | Type | Notes |
|---|---|---|
| `partner_id` | → partners | |
| `city_id` | → cities | |
| `name` | text | "PVR Phoenix Mall" style |
| `address` | text | |
| `latitude`, `longitude` | double, null | For "nearest first" later |
| `time_zone` | text | IANA name, checked against the list of valid zones in zod |
| `currency` | char(3) | `INR`. Every price at this cinema uses it |
| `status` | enum `active`, `inactive` | |
| | | Index on `(city_id)` for active cinemas |

### 5.3 Screens and seats

**`screens`**
| Column | Type | Notes |
|---|---|---|
| `cinema_id` | → cinemas | |
| `name` | text | "Audi 1" |
| `grid_rows`, `grid_cols` | smallint | The size of the seat map grid |
| `formats` | enum array (`2d`, `3d`, `imax`, `4dx`) | What this screen can play |
| `is_active` | boolean | False once the cinema removes the screen or changes its seats. The row stays for old tickets |
| | | **unique (cinema_id, name)** among active screens, so a removed screen's name can be used again. Also **unique (id, cinema_id)**, used by the showtimes check below |

**`seats`**: one row per physical seat. This is the single source of truth for the layout; gaps and aisles are simply grid cells without a seat.
| Column | Type | Notes |
|---|---|---|
| `screen_id` | → screens | |
| `row_label` | text | `A`, `B`, … |
| `number` | smallint | The number printed on the seat |
| `grid_row`, `grid_col` | smallint | Where it is drawn |
| `seat_type` | enum `regular`, `premium`, `recliner` | Platform-wide list, so the legend looks the same everywhere |
| `is_accessible` | boolean | Wheelchair space |
| `is_active` | boolean | A broken seat is switched off, never deleted |
| | | **unique (screen_id, row_label, number)**, **unique (screen_id, grid_row, grid_col)** |

The layout of a screen that has future showtimes can't be changed. That keeps sold seats pointing at real seats.

### 5.4 Movies

**`movies`**: copied from TMDB by a job (step 2).
| Column | Type | Notes |
|---|---|---|
| `tmdb_id` | integer, **unique** | |
| `title`, `original_title` | text | |
| `overview` | text | |
| `poster_path`, `backdrop_path` | text, null | TMDB image paths; the app builds the full URL |
| `runtime_minutes` | smallint, null | |
| `release_date` | date, null | |
| `original_language` | text | `hi`, `en` |
| `certificate` | text, null | `U`, `UA`, `A` |
| `trailer_youtube_key` | text, null | |
| `cast` | jsonb | The top 10 actors: name, character, photo path. Only displayed, so it doesn't need its own table |
| `popularity` | real | TMDB's popularity score, used to sort the lists |
| `synced_at` | timestamptz | |

**`genres`** (`tmdb_id` unique, `name`) and **`movie_genres`** (movie_id, genre_id, primary key on both) make genre filters possible.

"Now showing" and "coming soon" are **not stored**. They are worked out from the showtimes and the release date, so they can't go stale:
- **Now showing:** the movie has a scheduled show that hasn't started yet, at an active cinema of an approved partner.
- **Coming soon:** the Indian release date is after today and the movie isn't now showing.

**The TMDB sync** (`npm run movies:sync`, daily at 04:00 India time, and when the API starts if the last sync is over 12 hours old) asks TMDB for the most popular movies released in India in the last 6 weeks (2 pages) and in the next 90 days (1 page), in Indian languages and English, at least 60 minutes long. It stores the Indian release date and certificate (`U/A` is written `UA`), the best YouTube trailer (an official trailer first, then a teaser) and the top 10 cast. Movies are updated by `tmdb_id`, so nothing is duplicated.

### 5.5 Showtimes and seat holds

**`showtimes`**
| Column | Type | Notes |
|---|---|---|
| `movie_id` | → movies | |
| `screen_id`, `cinema_id` | → screens (id, cinema_id) | `cinema_id` is copied in for fast "shows at this cinema" queries. A two-column foreign key makes sure it matches the screen's cinema |
| `starts_at` | timestamptz | |
| `ends_at` | timestamptz | Start + runtime + cleaning time, worked out by the server |
| `language` | text | The language it plays in (`hi`, `en`, `ta`, …) |
| `format` | enum `2d`, `3d`, `imax`, `4dx` | Must be one of the screen's `formats` |
| `status` | enum `scheduled`, `cancelled` | |
| | | **No overlap on a screen:** a Postgres exclusion constraint makes two scheduled shows on the same screen at the same time impossible. It is written as raw SQL in the migration (`btree_gist`), because Drizzle can't express it |
| | | Indexes: `(cinema_id, starts_at)`, `(movie_id, starts_at)` |

**`showtime_prices`**: one price per seat type for each show.
| Column | Type | Notes |
|---|---|---|
| `showtime_id` | → showtimes | |
| `seat_type` | seat type enum | |
| `price_minor` | integer | > 0 |
| | | **primary key (showtime_id, seat_type)** |

**`showtime_seats`**: the live state of every seat for every show. These rows are created together with the showtime, so holding a seat only locks rows that already exist.
| Column | Type | Notes |
|---|---|---|
| `showtime_id` | → showtimes | |
| `seat_id` | → seats | |
| `status` | enum `available`, `held`, `booked`, `blocked` | `blocked` = kept back by the cinema (house seats, broken) |
| `hold_id` | → seat_holds, null | Set while held |
| `booking_id` | → bookings, null | Set once booked |
| | | **primary key (showtime_id, seat_id)**, so a seat can't appear twice in one show |
| | | Check: `held` ⇔ `hold_id` is set; `booked` ⇔ `booking_id` is set |

**`seat_holds`**: one group of seats held by one customer while they pay.
| Column | Type | Notes |
|---|---|---|
| `user_id` | → users | |
| `showtime_id` | → showtimes | |
| `status` | enum `active`, `converted`, `released`, `expired` | |
| `expires_at` | timestamptz | `created_at + 8 minutes` |
| | | **One active hold per user per show** (partial unique index) |
| | | Index on `expires_at` for active holds, used by the expiry job |

How a hold works (all in one transaction): `SELECT … FOR UPDATE` on the wanted `showtime_seats`. If any of them isn't `available`, stop with "seat just taken". Otherwise create the hold and mark the seats `held`. The first request gets the row lock and wins; the others wait a moment and then see `held`. Whether the show is still on sale is checked after the seats are locked, so a show can't be removed while someone takes a seat in it. Seats are always locked in `seat_id` order so two requests can't deadlock, and an advisory lock per user and show puts one person's double taps in line. Holding again for the same show replaces the old hold; if the new seats aren't free, the old hold stays. A job frees expired holds every 5 seconds.

### 5.6 Bookings, tickets and payments

**`bookings`**
| Column | Type | Notes |
|---|---|---|
| `reference` | text, **unique** | A short code people can read out, like `BK7Q2XMA` |
| `user_id` | → users | |
| `showtime_id` | → showtimes | |
| `partner_id` | → partners | Copied in for sales reports |
| `hold_id` | → seat_holds, **unique** | The hold it came from. One hold can make at most one booking |
| `status` | enum `pending_payment`, `confirmed`, `cancelled`, `refunded`, `expired` | |
| `seat_count` | smallint | 1–10 |
| `subtotal_minor` | integer | The seats |
| `convenience_fee_minor` | integer | What the customer pays the platform (as on BookMyShow) |
| `total_minor` | integer | subtotal + fee |
| `platform_commission_minor` | integer | The platform's cut from the partner, worked out from `commission_bps` |
| `currency` | char(3) | |
| `confirmed_at`, `cancelled_at` | timestamptz, null | |
| | | Index `(user_id, created_at desc)` for "My tickets" |

**`booking_seats`**: what was bought, at the price paid. A later price change doesn't touch it.
| Column | Type | Notes |
|---|---|---|
| `booking_id` | → bookings | |
| `seat_id` | → seats | |
| `seat_type` | seat type enum | Copied in |
| `price_minor` | integer | Copied in |
| `seat_label` | text | `F12`, copied in for the ticket |
| | | **primary key (booking_id, seat_id)** |

`showtime_seats` is what stops double booking. `booking_seats` is the history, so a cancelled seat can be sold again.

**`tickets`**: one per booking, one QR code for the whole group (like BookMyShow).
| Column | Type | Notes |
|---|---|---|
| `booking_id` | → bookings, **unique** | |
| `code` | text, **unique** | Long and random. The QR holds only this |
| `checked_in_at` | timestamptz, null | Set once; a second scan is refused |
| `checked_in_by` | → users, null | The staff member who scanned it |

**`payments`**: charges and refunds.
| Column | Type | Notes |
|---|---|---|
| `booking_id` | → bookings | |
| `kind` | enum `charge`, `refund` | |
| `provider` | enum `stripe`, `razorpay` | |
| `provider_ref` | text, **unique** | For a charge: the order ID while it is pending, then the payment ID. For a refund: the refund ID |
| `amount_minor`, `currency` | | |
| `status` | enum `pending`, `succeeded`, `failed` | |

**`payment_events`**: every webhook we receive.
| Column | Type | Notes |
|---|---|---|
| `provider_event_id` | text, **unique** | If the provider sends the same event twice, the second one does nothing |
| `type` | text | |
| `payload` | jsonb | |
| `processed_at` | timestamptz, null | |

## 6. Enforced by the database, not only by code

| Rule | How |
|---|---|
| A seat is sold at most once per show | Primary key on `showtime_seats` + row lock while holding |
| Two shows can't overlap on a screen | Exclusion constraint on `showtimes` |
| A show's cinema matches its screen's cinema | Two-column foreign key |
| One active hold per user per show | Partial unique index |
| A ticket is checked in once | `UPDATE … WHERE checked_in_at IS NULL`; 0 rows updated means "already used" |
| A webhook is handled once | Unique `provider_event_id` |
| Money can't be negative | `CHECK (… >= 0)` |

Rules checked in the service code, inside the same transaction: at most 10 seats, the hold hasn't expired, the cancellation cutoff, and that only approved partners and active cinemas are listed.

## 7. Seed data (step 1)
`npm run db:seed` wipes every table and loads:
- All the cities in `db/cities.ts`. The demo cinemas are in Mumbai and Ahmedabad.
- 7 users: a platform admin, the owners of the 3 partners, a manager and a staff member of Silverline, and a demo customer. With `DEMO_EMAIL` set, the admin is that address and the others add a tag to it (`+owner`, `+manager`, `+staff`, `+lakeview`, `+starlight`, `+customer`), so every login code reaches one inbox. Without it they are `@example.com` addresses, whose codes are only logged.
- 3 partners: Silverline Cinemas, Lakeview Pictures and Starlight Screens.
- 3 cinemas with 7 screens (104–220 seats each): regular rows at the front, premium at the back, a recliner row on the "Luxe" screens, aisles and row gaps. Plus 1 cinema without screens (Starlight), to try adding one.
- Movies: the seed keeps the synced TMDB movies and schedules the 8 most popular ones already released. Only when no movie has been synced does it add 6 placeholder movies (negative `tmdb_id`).
- About 180 showtimes over the next 7 days at 10:00, 13:30, 17:00 and 20:30 cinema time (2D, 3D and IMAX), with prices for each seat type and about 24,000 `showtime_seats` rows. A slot is skipped when a long movie would still be playing.

## 8. Decisions (approved 2026-12-14)
1. **Approval:** none (changed 2026-12-17). Only a platform admin adds partners and cinemas, so nothing has to be approved.
2. **Seat types:** one fixed list for the whole platform: regular, premium, recliner.
3. **Staff:** belong to the whole partner.
4. **Fees:** customers pay a convenience fee and partners pay a commission. Both are recorded only (test mode).
5. **Tickets:** one QR code per booking.
6. **Day tabs:** calendar days in the cinema's time zone.
7. **Not in this design yet:** the waitlist, an audit log of admin actions, partner payouts, taxes (GST) on tickets.

## 9. Notes for building
- `users` is defined in our schema with a `uuid` id. In step 4 Better Auth is set up to use this table and to make uuid ids, and its own `sessions`, `accounts` and `verifications` tables are added then.
- Seats are made from a **layout template** (rows with a label, a seat count and a seat type; aisle positions; gaps between rows). The same pure function builds the seats for the seed data and for partners on day 5.
- Until the TMDB sync (step 2), the seed data uses placeholder movies with negative `tmdb_id` values, so they can never clash with a real one.
