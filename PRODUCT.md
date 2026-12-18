# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Staff at ULTIM partner facilities — facility partners, front-desk consultants, and ULTIM admins acting across tenants. On the Bookings surface, they run a single facility day from a desk browser: scanning who is due, who is inside, who has left, and who cancelled, then checking members in or out at the gate. *(Inferred from the repository and the delegated brief; no live interview was available.)*

## Product Purpose

ULTIM Partner Portal is the staff-only workspace for running a sports and fitness facility: memberships, plans, payments, bookings, leads, staff, and gate entry. The Bookings day board is the operational heart of the desk: it turns the member app's reservations into an actionable schedule for one IST calendar day. *(Inferred.)*

## Positioning

One shared ULTIM pass across discovery, membership credits, bookings, and QR gate entry. The partner portal replaces the raw Payload admin with a task-shaped front-desk workspace tied to the same backend. *(Inferred from README and landing copy.)*

## Operating Context

- Used at reception desks and on tablets/laptops, in both the Arena dark theme and warm-paper light theme.
- Days are Asia/Kolkata calendar days; bookings arrive from the member app with session date, start time, duration, court, activity, credits, QR pass, and check-in/out timestamps.
- Staff switch days, plan, activity, status, and court; narrow the day by time slot with a multi-select slot strip right on the board (today's finished slots are greyed out); they search for a member, sort the list, check members in/out, cancel upcoming sessions, and open member profiles.
- The portal is a client-only static export that calls the Payload REST API directly with the signed-in user's JWT.

## Capabilities and Constraints

- Roles: `admin`, `partner`, `consultant`; members use the mobile app. Tenant scoping is mandatory for partner/consultant queries.
- Gate verification is limited to the facility partner account; consultants and admins see a disabled "Partner only" state.
- Cancelling an upcoming booking refunds its credits.
- Filter state is URL-synced under `/app/bookings` (`date`, `plan`, `activity`, `status`, `court`, and comma-separated `slot` values for multi-select), and new view preferences must remain linkable on the static host.
- No server runtime, route handlers, middleware, or server actions (`output: "export"`).
- **Decided:** the Status board is the single Bookings layout (the Match sheet and Desk console variants were retired at the user's request). An on-board time-slot strip filters the lanes with multi-select chips; today's slots whose hour has finished are greyed out and cannot be selected, while past days stay fully filterable. The existing color scheme stays unchanged.

## Brand Commitments

- Product name: ULTIM / ULTIM Partner Portal.
- Visual system: Arena (`Sports-Arena-Home-Screen/DESIGN-HANDOFF.md`). Display face Barlow Condensed (uppercase, tight), body face Manrope. Palette tokens live in `src/app/globals.css`: night `#0a0b0d`, paper `#f6f2ea`, primary orange `#ff6a1a` / `#ff5a1f`, success `#7bd99a` / `#1a7f4b`, gold `#e9b54c` / `#b98a1f`.
- **Pinned by the request:** keep the same color scheme and theme behavior (light and dark tokens).

## Evidence on Hand

- Existing implementation: `src/app/app/bookings/page.tsx`, `src/components/portal/bookings/*` (`board-variant.tsx`, `controls.tsx`, `use-bookings-url.ts`, `utils.ts`, `types.ts`, `booking-actions.tsx`, `bookings-skeleton.tsx`).
- Repository guide: `AGENTS.md`; public product copy in `src/app/page.tsx`; README and backend test plan describe booking rules.
- No production data or credentials are available to this delegated run; verification uses a local mock of the Payload responses with realistic synthetic data.

## Product Principles

1. **Desk speed over decoration.** A staff member should read the next action in one pass and act without hunting.
2. **One day, one truth.** Date, filters, sorting, and visible counts must agree and survive refresh or sharing via URL.
3. **State is explicit.** Upcoming, in facility, completed, and cancelled sessions are distinguishable without relying on color alone.
4. **Earned familiarity.** Controls are standard web affordances styled in the Arena language, not novelty widgets.
5. **Role safety.** Partner-only gate actions stay visibly disabled for other staff instead of disappearing silently.

## Accessibility & Inclusion

- Target WCAG 2.1 AA contrast for text and controls in both themes.
- All filters, menus, date navigation, and booking actions must be keyboard-reachable with visible Arena orange focus rings.
- Status is conveyed by label plus color; motion is limited to state feedback (loading, live dot) and respects reduced-motion preferences.
