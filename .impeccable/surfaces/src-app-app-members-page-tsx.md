---
version: 2
slug: "src-app-app-members-page-tsx"
primary_target: "src/app/app/members/page.tsx"
related_targets: []
---

# Surface brief — Members roster ledger

- **Target:** `/app/members` (`src/app/app/members/page.tsx`)
- **Mode:** Operate
- **Audience:** Facility partners, front-desk consultants, and ULTIM admins working the member roster at a sports/fitness facility.
- **Job:** Find a member by name, phone or email; read who has an active pass, who has lapsed, what credits and dues sit on each record; filter by status, plan, activity, dues or "Expiring this week"; sort; open the member profile; activate a new member.
- **Success:** Staff can spot who needs attention and open the right member file in one pass, every filter/sort/page combination stays shareable in the URL, and the screen reads as a working front-desk register rather than a generic glass table.
- **Must stay untouched:** Auth/session flow, Payload queries and tenant scoping, existing links to `/app/members/view?id=…` and `/app/activate`, static export, Arena color tokens and light/dark theme switch, app shell/nav, all existing URL params (`page`, `status`, `q`, `plan`, `activity`, `dues`) plus `expiring`.
- **Product truth (inferred):** See `PRODUCT.md`; no live interview was available in this delegated run.
- **Resolved decisions:** The **Roster ledger** is the only Members layout — the Member desk variant, its `?view=desk` switch and the header layout switcher were retired at the user's request; legacy `?view=` links render the ledger and the param is stripped on the next navigation. The summary strip carries three cells only (Members · Active pass · No active); the Active credits and Outstanding totals were removed. An "Expiring this week" toggle sits beside the pass-state segments with a live count and filters through `?expiring=1` (active passes ending within the next 7 days).

## Direction contract

- **THESIS:** One Arena roster ledger grouped by pass state. It refuses the incumbent glass table with unlabeled select filters and reveals pass state, credits and dues at a glance.
- **OWN-WORLD:** Arena tokens only — warm paper or night ground, solid `bg-card` panels, hairline rules, 22px outer radius, orange reserved for current selection and primary action, success for active passes, gold for dues, muted ink for lapsed records. Barlow Condensed display numerals and uppercase column labels over Manrope body. Signature moves: pass-state bands with an oversized credits column, gold dues marks, and large wrapping member names as the profile link.
- **STORY:** Staff read the three-cell roster snapshot, narrow to the person or cohort (including the one-click expiring-this-week view), see pass state and balance without opening a profile, then open the member file by clicking the member name.
- **FIRST VIEWPORT:** Page title with the primary Activate member button. A single 22px ledger card led by a three-cell roster snapshot, search/sort strip, segmented pass-state control with the Expiring this week toggle and inline plan/activity/dues filters, removable filter chips, then pass-state bands (Active pass / No active pass / No pass yet) and rows.
- **FORM:** Roster ledger with pass-state bands and a five-column row (Member · Pass · Credits left · Paid · Dues); no Action column — the member name is the profile link.
- **FINISH:** Reviewed in dark + light at 1440 / 1280 / 1024 / 768 / 390; screenshots under `.impeccable/review/members-*.png`; build and typecheck pass.
