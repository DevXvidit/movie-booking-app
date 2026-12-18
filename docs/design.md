# Design

**Status: in progress.** The look comes from the three screenshots in `ui-ref/`, and the way screens follow each other from the District app (movies only, no dining or events). What each District screen looks like is in `district-reference.md`. We take the ideas, with our own name, colours and artwork. We redesign **one screen at a time**, starting with Movies, and every screen uses the same shared pieces below.

## The look
- **Dark only.** Posters are the colour; everything around them is a warm near-black. (Changed 2026-12-16: there is no light theme.)
- **One accent: crimson.** It marks the main action and what is selected, nothing else.
- **Big artwork**, with a soft crimson glow behind the main poster.
- **Round shapes:** pill buttons, round icon buttons, large corners on cards.
- **Few borders and no header bars.** The tab bar floats above the content.

## Shared values (`constants/theme.ts`)
| What | Rule |
|---|---|
| Accent | `primary` fills buttons and selected items. `accent` is the lighter version for text and icons |
| Surfaces | `background` → `surface` (cards, inputs) → `surfaceMuted` (chips, secondary buttons) |
| Font | Plus Jakarta Sans (free, OFL) in 4 weights, files in `assets/fonts`. Set through `Typography`, never with `fontWeight` |
| Corners | Posters and cards `lg`, inputs `md`, buttons and chips `pill` |
| Page margin | `Spacing.lg` on both sides; `Spacing.xl` between sections |
| Touch size | At least 44 points |

## Shared pieces (`components/ui/`)
`Screen`, `ScreenHeader` (round back button, centred title), `IconButton`, `Button`, `Chip`, `SectionHeader`, `FilterChips`, `Card`, `TextField`, `CodeField` (login code), `Menu` and `MenuRow`, `Sheet`, `MonthGrid` (calendar), `Wheel`, `PickerField`, `Skeleton`, `BottomLight`, `FloatingTabBar`. A screen never draws its own version of these.

## How shared pieces behave
- **Tab bar:** a pill slides to the open tab. Scrolling down makes the bar smaller and hides the names; scrolling up brings them back. A second tab tap within 250 ms is ignored.
- **Login code:** six boxes over one hidden input, so pasting, code autofill and backspace work. The sixth digit logs in. A wrong code shakes, turns the boxes red and clears them.
- **Dates and times:** a date is picked from a strip of days, or from a calendar in a sheet for days further away. A time is picked on a wheel (hour, minute in steps of 5, AM or PM), never typed. `Sheet` and `MonthGrid` come from the habit tracker.
- **Loading:** a soft light moves across the skeletons. With reduced motion they stay still.
- **Choose city:** one row with up to 4 popular cities, then all cities with the open ones first, so it stays short with any number of cities.
- **Decoration never takes taps:** glows and fades have `pointerEvents: 'none'`.
- **Bottom light:** every screen has a soft crimson light at the bottom edge.

## Screens
| Screen | State |
|---|---|
| Welcome and login (with Skip), choose city | ✅ |
| Movies: poster fan, language filters, grid of what is bookable in the city | ✅ |
| Upcoming (by month), Search | ✅ |
| Profile, Help, About | ✅ |
| Movie details, choose a show, seats, checkout, ticket, My Tickets | Next, one at a time |
| Theatres: each cinema in the city with what it shows (as in District) | Later |
| Cinema side: company, cinema, add screen, add show, team, scan, admin | After the customer screens |

## Name and icon (decided 2026-12-18)
- The app is called **FilmiSeat**. The name is set once in `app.json` (`expo.name`); the welcome and About screens read it from there, and the login email uses `APP_NAME` in the API.
- The icon is a crimson cinema seat under a thin light arc (the screen), with a crimson glow on the near-black background, like the seat map. Android uses an adaptive icon (seat, background with the glow, and a white seat for themed icons); iOS uses `icon.png`. The splash shows the seat on the background colour.
