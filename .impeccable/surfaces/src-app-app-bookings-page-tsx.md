---
version: 1
slug: "src-app-app-bookings-page-tsx"
primary_target: "src/app/app/bookings/page.tsx"
related_targets: []
---

# Surface brief — Bookings day board

- **Target:** `/app/bookings` (`src/app/app/bookings/page.tsx`)
- **Mode:** Operate
- **Audience:** Facility partners, front-desk consultants, and ULTIM admins running one day of sessions at a sports/fitness facility.
- **Job:** Read the day's arrivals, who is inside, who has left and who cancelled; narrow the list by day, plan, activity, status, court and search; sort it; check members in/out; cancel upcoming sessions; open member profiles.
- **Success:** A staff member can identify the next desk action in one pass, every URL filter/sort combination is shareable, and the page reads as a working front-desk tool rather than a pile of generic cards.
- **Must stay untouched:** Auth/session flow, Payload queries and tenant scoping, check-in/out role gating, cancel/refund behavior, static export, Arena color tokens and light/dark theme switch, app shell/nav, all existing URL params (`date`, `plan`, `activity`, `status`, `court`).
- **Product truth (inferred):** See `PRODUCT.md`; no live interview was available in this delegated run.
- **Open decisions:** None blocking. The user asked for three variants with the same color scheme; all three ship selectable from the page.

## Direction contract

- **THESIS:** One Arena operations surface, three task-shaped structures: a ruled match sheet, a split desk console, and a four-lane status board. The redesign refuses the incumbent soup of glass pills, five twin KPI cards, and repeated rounded rows with no point of view.
- **OWN-WORLD:** Arena tokens only — warm paper/night ground, `bg-card` surfaces, primary orange for current selections and primary actions, success for in-facility, destructive for cancellations, gold held in reserve for credits/all-day. Barlow Condensed numerals and uppercase column/section labels, Manrope body, hairline rules, 16–22px radii. Each variant gets one signature move: (A) ruled schedule with large display time gutter and period bands, (B) orange date plate plus sticky filter rail feeding a stack of session passes, (C) four open status lanes whose headers carry live counts and share meters.
- **STORY:** The visitor sees the day's shape and volume immediately, trusts the filters because they are labeled and show active state, then works down the list checking people in or out and opening profiles.
- **FIRST VIEWPORT:** Page title and a compact three-way layout switcher sit above the chosen variant. A: full-width single board with a five-cell scoreboard strip, one filter/sort tool rail, then the first sessions. B: 300px left rail led by a solid orange date plate and visible filter groups, right queue of session passes with the first actions. C: date/search/filter/sort control deck over four status lanes, with counts in the lane headers and cards starting immediately below.
- **FORM:** A = slot 1 (roll lead), "Match sheet" ruled schedule; B = slot 2, "Desk console" split rail + queue; C = slot 3, "Status board" four lanes. `seed:7baf019cce9d2d28`.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
