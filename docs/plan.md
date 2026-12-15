# Build Plan

**Status: approved 2026-12-14.** This is what we build in the next 5 days, and how the app works from start to finish. Tables are in `database.md`; daily progress is in `progress.md`.

## 1. Who uses the app
| Person | What they do |
|---|---|
| **Customer** | Browses movies, picks a show and seats, pays, gets a QR ticket, cancels |
| **Partner owner** | Registers their cinema company, sets up screens and shows, invites staff, sees sales |
| **Partner manager** | Manages screens, shows and prices |
| **Partner staff** | Scans tickets at the door |
| **Platform admin** (us) | Approves or rejects cinema companies and cinemas, can suspend them |

Everyone uses the same mobile app. Partner and admin screens appear only for people with that role.

## 2. The whole flow

**Cinema registers → admin approves → cinema adds screens and shows → customer picks a show → holds seats (8 min) → pays → webhook confirms → QR ticket → staff scan it at the door.**

### Part 1: A cinema joins
1. **Register.** The owner logs in with their email and taps **Register your cinema**. They enter the company (name, contact, GST number optional) and their first cinema (name, city, address). Both are saved as **pending**. The owner sees "Your request is under review". Customers see nothing yet.
2. **Approval.** The platform admin opens **Pending requests** and approves the request (partner → `approved`, cinema → `active`) or rejects it with a reason the owner can read. A cinema added later is also `pending` until approved.
3. **Screens.** The owner adds a screen ("Audi 1") from a **layout template**: rows, seats per row, a seat type for each row (regular, premium, recliner) and aisle positions. The server creates every seat.
4. **Staff.** The owner invites people by email as **manager** or **staff**.
5. **Showtimes.** A manager picks a **movie** (from the TMDB catalog, never typed in), a **screen**, a **date and time in the cinema's local time**, a **language** and a **format** (2D, 3D, IMAX, 4DX), and a **price for each seat type**. The server refuses a show that overlaps another on the same screen. Saving the show creates every seat for it as `available`. Customers can now see it.

### Part 2: A customer books
6. **Browse (no login).** The Movies tab shows "Now showing" and "Coming soon". A movie's page has its poster, story, cast and trailer. **Book tickets** → pick a city and a date → see cinemas with their showtimes ("7:00 PM · Hindi · 2D").
7. **Seats.** A live seat map: available, taken and selected seats, with prices by type. Up to **10 seats**. Seats others take turn grey right away.
8. **Hold.** **Proceed** asks the customer to log in if needed, then holds the seats in **one transaction**. If two people tap the same seat at once, the first wins and the second sees "Seat just taken". An **8-minute timer** starts; when it runs out, the seats are free again.
9. **Pay.** A summary shows seats, ticket price, convenience fee and total. The Razorpay sheet opens in test mode. The booking is **confirmed only when our server hears from Razorpay that the payment arrived**, never because the app says so. If the payment arrives after the hold ran out, the customer still gets the seats if they are free; otherwise the payment is refunded automatically.
10. **Ticket.** The ticket shows the movie, cinema, screen, seats, time and **one QR code** for the whole booking. It's listed in **My Tickets** under Upcoming. A local reminder goes off 2 hours before the show.
11. **Cancel.** Up to **2 hours before the show**, the customer can cancel. They get a refund (test mode), and the seats become available again.

### Part 3: At the door
12. **Check-in.** Staff open **Scan tickets** and scan the QR. The server checks that the ticket is real, belongs to a cinema of **this partner**, and hasn't been used. ✅ "Valid: 3 seats, F10–F12" or ❌ "Already used at 6:52 PM".
13. **Sales.** The owner sees today's bookings, seats sold per show, and money earned after the platform's commission.

## 3. Decisions behind this plan
| Topic | Decision |
|---|---|
| Business model | A marketplace: partners register and are approved |
| Approval | Both the partner and every new cinema need a platform admin's approval |
| Seat types | One fixed list for the whole platform: regular, premium, recliner |
| Staff | Belong to the whole partner, not to single cinemas |
| Fees | Customers pay a convenience fee; partners pay a commission. Both are recorded only (test mode, no payouts) |
| Tickets | One QR code per booking |
| Day tabs | Calendar days in the cinema's time zone (a 12:30 AM show is on the next day) |
| Time zones | Showtimes are shown in the cinema's time zone (the zone is added when the phone's is different). The customer's own times (booked, cancelled) are shown in the phone's time zone |
| Movies | Only from TMDB; cinemas pick from the catalog |
| Payments | Razorpay test mode (decided 2026-12-15) |
| Demo platform | Android first. iOS runs in the simulator |

## 4. The 5 days
| Day | Build | Done when |
|---|---|---|
| **1** | Database: tables, migrations, seed data. TMDB sync, movie list and details | Real movies show in the app |
| **2** | City → cinema → date → showtimes. Login with an email code. Roles | A user can pick a show and log in |
| **3** | Seat map, 8-minute holds, live updates over Socket.IO, expiry job | Two phones see each other's seats change live |
| **4** | Razorpay test payment, webhook, My Tickets with QR, cancel and refund | A full booking works from start to finish |
| **5** | Cinema registration, approval, screens from templates, showtimes and prices, ticket scanning. Deploy the API, build an Android APK, test the whole flow | Both sides of the marketplace can be demoed |

What I need from you, by day:
- **Day 1:** the Supabase connection string in `apps/api/.env`, and a TMDB API key.
- **Day 2:** a Resend API key for login emails. Until then, codes are printed in the API log.
- **Day 4:** Razorpay test keys (key ID and key secret).
- **Day 5:** a Render or Railway account for hosting.

## 5. Out of scope for these 5 days
These stay in the design so nothing has to be rebuilt; they are only not built now.
- Google and Apple sign-in (Apple needs a paid developer account)
- A drag-and-drop seat layout editor (templates are used instead)
- Staff management screens beyond inviting, and sales charts
- Push notifications for "booking confirmed" (the local reminder is built)
- The full redesign from reference screenshots (a clean theme with light and dark is built)
- Waitlist, Hindi, audit log, payouts, taxes
