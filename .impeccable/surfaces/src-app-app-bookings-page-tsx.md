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
- **Job:** Read the day's arrivals, who is inside, who has left and who cancelled; narrow the list by day, plan, activity, status, court, **time slot (multi-select, directly on the board)** and search; sort it; check members in/out; cancel upcoming sessions; open member profiles.
- **Success:** A staff member can identify the next desk action in one pass, narrow by status, activity, court or plan from the Filters menu, isolate one or more slots of the day without opening a menu, see at a glance which of today's slots have already finished, and share any URL filter/sort combination. The page reads as a working front-desk tool rather than a pile of generic cards.
- **Must stay untouched:** Auth/session flow, Payload queries and tenant scoping, check-in/out role gating, cancel/refund behavior, static export, Arena color tokens and light/dark theme switch, app shell/nav, all existing URL params (`date`, `plan`, `activity`, `status`, `court`) plus the new multi-select `slot` param.
- **Product truth (inferred):** See `PRODUCT.md`; no live interview was available in this delegated run.
- **Resolved decisions:** The **Status board** is the only Bookings layout — the Match sheet and Desk console variants and the header layout switcher were removed at the user's request. A time-slot strip lives directly in the board's control deck: chips toggle multi-select (`?slot=06:00,07:00`, OR within slots, AND with every other filter). Today's slots whose hour has finished (`start + 60 min <= now IST`) are greyed out with a strike-through and `aria-disabled`; past days stay fully filterable so history can be reviewed by slot. Status, activity, court and plan stay in the Filters popover (with active count); selections repeat as removable chips below the slot strip.

## Direction contract

- **THESIS:** One Arena operations surface built as a four-lane status board. The redesign refuses the incumbent soup of glass pills, twin KPI cards, and repeated rounded rows with no point of view.
- **OWN-WORLD:** Arena tokens only — warm paper/night ground, `bg-card` surfaces, primary orange for current selections and primary actions, success for in-facility, destructive for cancellations, gold held in reserve for credits/all-day. Barlow Condensed numerals and uppercase column/section labels, Manrope body, hairline rules, 16–22px radii. The signature move is four open status lanes whose headers carry live counts and share meters.
- **STORY:** The visitor sees the day's shape and volume immediately (lanes + live counts), narrows status, activity, court or plan from the Filters menu, filters by slot right in the control deck with per-slot session counts, trusts the state because selected chips are solid orange and repeated as removable chips, then works down the lanes checking people in or out and opening profiles.
- **FIRST VIEWPORT:** Page title and description sit above the board. The control deck opens with the date stepper (plus Jump to today when needed), search, Filters and Sort; a hairline separates the "Time slots" chip strip (all-day first, then chronological; count pill per slot; finished slots dimmed), then active-filter chips when present, then the four status lanes starting immediately below.
- **FORM:** Status board, four lanes (Upcoming · In facility · Completed · Cancelled). Slot strip uses flat Arena chips (32px, 8px radius) — solid primary with a check when selected, outlined with muted strike-through when a slot has finished today, border-only when open.
- **FINISH:** Reviewed in dark + light at 1440 / 1024 / 768 / 390; railings captured under `.impeccable/review/bookings-board-*.png`; build and typecheck pass.
