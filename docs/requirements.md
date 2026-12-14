# Requirements

**Status: approved 2026-12-14 for building.** The proposed answers below are what we build. Questions 5 (Stripe or Razorpay), 7 (languages), 8 (app name) and 9 (references) are still open; the roadmap says when each one is needed.

## Goal
A movie ticket booking app for a portfolio, polished enough to show employers and clients. Customers browse movies, pick a cinema and showtime, choose seats on a live seat map, pay, and get a ticket with a QR code. Cinema staff manage showtimes and prices, and scan tickets at the door.

## Questions
1. **What is booked?** **Decided: movie tickets** (seats for a showtime).
2. **Who uses it?** Proposed: one cinema brand with several cinemas (a chain). Not a marketplace.
3. **Platforms.** Proposed: a mobile app (iOS and Android) only. The admin side is inside the same app, behind an admin role.
4. **Login.** Proposed: browse without logging in; log in at checkout with an email one-time code, Google or Apple.
5. **Payments.** Proposed: full payment in the app, in test mode. Stripe or Razorpay is still open (see `tech-stack.md`).
6. **Notifications.** Proposed: a push notification when the booking is confirmed, and a local reminder 2 hours before the show.
7. **Languages.** Open: English only, or English + Hindi (or others)? Are movie titles and descriptions translated, or kept as TMDB gives them?
8. **App name.** Open. Candidates are in the session notes; the chosen one goes in `design.md`.
9. **Reference screenshots** for `ref/`, like the habit tracker's.

## Likely scope (to confirm)
| In | Out (for now) |
|---|---|
| Movies: now showing, coming soon, details, cast, trailer link | Reviews and ratings written by users |
| Pick a city/cinema, date and showtime | Food and drinks orders |
| Live seat map with seat types (e.g. regular, premium) and prices | Offers, coupons, gift cards |
| Hold seats for a limited time, pay, get a QR ticket | Splitting the payment with friends |
| My tickets: upcoming, past, cancel before a cutoff (refund in test mode) | Real money |
| Admin: cinemas, screens and seat layouts, showtimes, prices, scan tickets, the day's sales | A separate web admin panel |
| | Virtual waiting room for huge traffic ("You are #4,312 in line"); maybe a showcase add-on at the end |
| Later: waitlist for sold-out shows (notify in order when a seat frees up) | |
| Booking confirmation and reminder notifications | Email and SMS tickets |
| Light and dark theme | |

## Data (first sketch)
- **Cinema:** name, city, address, time zone.
- **Screen:** cinema, name, seat layout (rows, seats, gaps, seat types).
- **Movie:** copied from TMDB: title, poster, backdrop, runtime, genres, language, certificate, release date, trailer.
- **Showtime:** movie, screen, start time (UTC), language/format (2D, 3D, IMAX), price for each seat type.
- **Showtime seat:** showtime, seat, status (available / held / booked), held by, held until.
- **Booking:** customer, showtime, seats, total, payment ID, status (pending / confirmed / cancelled / refunded), created time.
- **Ticket:** booking, ticket code (shown as a QR), checked-in time.
- **Profile:** user, name, role (customer / admin), push token.

## Rules (first sketch)
- A seat is booked at most once per showtime. The server enforces this in one transaction, not just the app.
- Picking seats holds them for **8 minutes**. If payment is not finished in time, the hold expires and the seats are free again.
- At most 10 seats per booking.
- First come, first served: when several people try to hold the same seat at once, the database's row lock lets the first request win and the others get "seat just taken" immediately. No separate queue is needed.
- Seats held or booked by others update live on the seat map.
- A booking is confirmed only after the payment provider's webhook says so, never because the app says it.
- Cancelling is allowed until a cutoff (proposed: 2 hours before the show).
- Times are stored in UTC and shown in the cinema's time zone.
- A ticket can be checked in only once, and only by an admin.
