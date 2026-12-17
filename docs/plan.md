# Build Plan

**Status: approved 2026-12-14.** This is what we build in the next 5 days, and how the app works from start to finish. Tables are in `database.md`; daily progress is in `progress.md`.

## 1. Who uses the app
| Person | What they do |
|---|---|
| **Customer** | Browses movies, picks a show and seats, pays, gets a QR ticket, cancels |
| **Partner owner** | Runs the cinema company the admin added for them: sets up screens and shows, invites staff, sees sales |
| **Partner manager** | Manages screens, shows and prices |
| **Partner staff** | Scans tickets at the door |
| **Platform admin** (us) | Adds cinema companies and their cinemas, can suspend a company |

Everyone uses the same mobile app. Partner and admin screens appear only for people with that role.

## 2. The whole flow

**Admin adds the cinema company → owner logs in → cinema adds screens and shows → customer picks a show → holds seats (8 min) → pays → webhook confirms → QR ticket → staff scan it at the door.**

### Part 1: A cinema joins
1. **Add the company.** A cinema contacts us outside the app. The platform admin opens **Manage cinemas → Add a cinema company** and enters the company, the owner's email and the first cinema (name, city, address). It opens at once. Normal users have no way to register a cinema, and more cinemas are added by the admin too.
2. **Owner logs in.** The owner logs in with that email and sees their company under Profile.
3. **Screens.** The owner adds a screen ("Audi 1") from a **layout template**: rows, seats per row, a seat type for each row (regular, premium, recliner) and aisle positions. The server creates every seat. A screen can be renamed, changed or removed later (added 2026-12-17; rules in `database.md`).
4. **Team.** The owner adds people by email as **manager** or **staff**, and can change their role or remove them later (added 2026-12-16).
5. **Showtimes.** A manager picks a **movie** (from the TMDB catalog, never typed in), a **screen**, a **date and time in the cinema's local time**, a **language** and a **format** (2D, 3D, IMAX, 4DX), and a **price for each seat type**. The server refuses a show that overlaps another on the same screen. Saving the show creates every seat for it as `available`. Customers can now see it.

### Part 2: A customer books
6. **First open** (changed 2026-12-16, modelled on the District app). A welcome screen offers login and **Skip**. Then everyone picks a **city**, logged in or not. The phone remembers both. The city can be changed any time from the top of every tab.
7. **Browse (no login).** The **Movies** tab shows only movies that can be booked in the chosen city. **Upcoming** lists later releases by month, **Search** looks through both, **Tickets** holds bookings, and Profile opens from the top right. A city without cinemas says so and offers another city. A movie's page has its poster, story, cast and trailer. **Book tickets** → pick a date → see cinemas in that city with their showtimes ("7:00 PM · Hindi · 2D").
8. **Seats.** A live seat map: available, taken and selected seats, with prices by type. Up to **10 seats**. Seats others take turn grey right away.
9. **Hold.** **Proceed** asks the customer to log in if needed, then holds the seats in **one transaction**. If two people tap the same seat at once, the first wins and the second sees "Seat just taken". An **8-minute timer** starts; when it runs out, the seats are free again.
10. **Pay.** A summary shows seats, ticket price, convenience fee and total. The Razorpay sheet opens in test mode. The booking is **confirmed only when our server hears from Razorpay that the payment arrived**, never because the app says so. If the payment arrives after the hold ran out, the customer still gets the seats if they are free; otherwise the payment is refunded automatically.
11. **Ticket.** The ticket shows the movie, cinema, screen, seats, time and **one QR code** for the whole booking. It's listed in **My Tickets** under Upcoming. A local reminder goes off 2 hours before the show.
12. **Cancel.** Up to **2 hours before the show**, the customer can cancel. They get a refund (test mode), and the seats become available again.

### Part 3: At the door
13. **Check-in.** Staff open **Scan tickets** and scan the QR. The server checks that the ticket is real, belongs to a cinema of **this partner**, and hasn't been used. ✅ "Valid: 3 seats, F10–F12" or ❌ "Already used at 6:52 PM".
14. **Sales.** The owner sees today's bookings, seats sold per show, and money earned after the platform's commission.

## 3. Decisions behind this plan
| Topic | Decision |
|---|---|
| Business model | A marketplace. Only the platform admin adds cinema companies; customers can't register one and don't see any cinema tools (changed 2026-12-16) |
| Approval | None. Only the platform admin adds companies and cinemas (changed 2026-12-17) |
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
- **Day 2:** a Brevo API key and a verified sender address for login emails (changed from Resend 2026-12-17). Until then, codes are printed in the API log.
- **Day 4:** Razorpay test keys (key ID and key secret).
- **Day 5:** a Render or Railway account for hosting.

## 5. Out of scope for these 5 days
These stay in the design so nothing has to be rebuilt; they are only not built now.
- Google and Apple sign-in (Apple needs a paid developer account)
- A drag-and-drop seat layout editor (templates are used instead)
- Sales charts
- Push notifications for "booking confirmed" (the local reminder is built)
- The full redesign from reference screenshots (a clean theme with light and dark is built)
- Waitlist, Hindi, audit log, payouts, taxes
