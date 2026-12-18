---
version: 1
slug: "src-app-app-members-page-tsx"
primary_target: "src/app/app/members/page.tsx"
related_targets: []
---

# Surface brief — Members roster

- **Target:** `/app/members` (`src/app/app/members/page.tsx`)
- **Mode:** Operate
- **Audience:** Facility partners, front-desk consultants, and ULTIM admins working the member roster at a sports/fitness facility.
- **Job:** Find a member by name, phone or email; read who has an active pass, who has lapsed, what credits and dues sit on each record; filter by status, plan, activity and dues; sort; open the member profile; activate a new member.
- **Success:** Staff can spot who needs attention and open the right member file in one pass, every filter/sort/view/page combination stays shareable in the URL, and the screen reads as a working front-desk register rather than a generic glass table.
- **Must stay untouched:** Auth/session flow, Payload queries and tenant scoping, existing links to `/app/members/view?id=…` and `/app/activate`, static export, Arena color tokens and light/dark theme switch, app shell/nav, all existing URL params (`page`, `status`, `q`, `plan`, `activity`, `dues`).
- **Product truth (inferred):** See `PRODUCT.md`; no live interview was available in this delegated run.
- **Open decisions:** The user asked for two complete live variants with the same Arena color system and will choose one for production; both ship selectable from the page (`?view=desk` for Member desk, default Roster ledger).

## Direction contract

- **THESIS:** One Arena roster surface with two task-shaped structures: a ruled roster ledger with pass-state bands, and a split member desk where a compact directory feeds one full member file. Both refuse the incumbent glass table with four unlabeled select filters and reveal pass state, credits and dues at a glance.
- **OWN-WORLD:** Arena tokens only — warm paper or night ground, solid `bg-card` panels, hairline rules, 22px outer radius, orange reserved for current selection and primary action, success for active passes, gold for dues, muted ink for lapsed records. Barlow Condensed display numerals and uppercase column labels over Manrope body. Signature moves: (A) pass-state bands with an oversized credits column and gold dues marks; (B) a directory row selection that opens a sticky member file with hairline metric strip and per-pass ledger.
- **STORY:** Staff read the roster snapshot, narrow to the person or cohort, see pass state and balance without opening a profile, then open the member file or jump to a contextual action (payment, renewal, activation).
- **FIRST VIEWPORT:** Page title and a two-way layout switcher beside the primary Activate member button. A: a single 22px ledger card led by a five-cell roster snapshot, search/sort strip, segmented pass-state control and inline filters, then pass-state bands and the first rows. B: a 360–392px directory panel (search, segmented status, compact filters, selectable member rows) beside a sticky member file with large condensed name, metric strip, dues notice and passes.
- **FORM:** Two live variants built together for selection: A = "Roster ledger" ruled pass-state register; B = "Member desk" split directory + member file. seed: none (pinned) "show two variants of live mockups.. I will chose one for production."
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
