# Sprint 4 Report Additions (Items 1–5)

Copy-pasteable sections to drop directly into your working Sprint 4 document without reorganizing what you already have. Places requiring your actual user-session or previous-site notes are marked `[TODO: ...]`.

---

## 1. Keystroke-Level Model (KLM) & KLM-Based Adjustments

### Operator Constants (Standard Card, Moran, & Newell KLM)
- **K** (Keystroke / button press): `0.20s` (mouse click press+release **BB** = `0.20s`)
- **P** (Pointing with mouse to target): `1.10s`
- **H** (Homing hands between keyboard and mouse): `0.40s`
- **M** (Mental preparation / locating UI element): `1.20s`
- **R(t)** (System response time, local API/render ≈ `0.10s–0.30s`; hosted network call marked `R`)

### KLM Estimates for Core Prototype Tasks

#### Task A: Search & Filter an Event, Then Export to Google Calendar
*(Example: searching a 6-character keyword like `"Market"`, picking `"This weekend"` from `When?`, scrolling to `#events`, opening an event, and clicking `Add to Google Calendar` in `src/App.tsx`)*

1. Locate & click search box (`M + P + BB`): `1.20 + 1.10 + 0.20 = 2.50s`
2. Home to keyboard & type 6-char query (`H + 6K`): `0.40 + 1.20 = 1.60s`
3. Home to mouse, decide date filter, click `When?` (`H + M + P + BB`): `0.40 + 1.20 + 1.10 + 0.20 = 2.90s`
4. Select `"This weekend"` (`P + BB`): `1.10 + 0.20 = 1.30s`
5. Click `Search` button to scroll past 755px hero (`P + BB`): `1.10 + 0.20 = 1.30s`
6. Scan calendar grid & click event tile (`M + P + BB`): `1.20 + 1.10 + 0.20 = 2.50s`
7. Read event details & click `Add to Google Calendar` (`M + P + BB`): `1.20 + 1.10 + 0.20 = 2.50s`
- **Predicted Total (excluding page scroll animation):** **`14.60s`** (with ~`7` point-and-clicks and `2` hand transitions).

#### Task B: Submit a New Event (Required Fields Only)
*(Filling Title `15 chars`, Category, Location `10 chars`, Date, Start Time, Description `30 chars` in `src/App.tsx:905-995`)*

1. Click `Submit an event` in navbar (`M + P + BB`): `2.50s`
2. Click Title, home, type 15 chars (`M + P + BB + H + 15K`): `1.20 + 1.10 + 0.20 + 0.40 + 3.00 = 5.90s`
3. Home to mouse, open Category `<select>`, pick option (`H + M + P + BB + P + BB`): `0.40 + 1.20 + 1.30 + 1.30 = 4.20s`
4. Click Venue, home, type 10 chars (`P + BB + H + 10K`): `1.30 + 0.40 + 2.00 = 3.70s`
5. Click Date & enter `MMDDYYYY` (`H + P + BB + H + 8K`): `0.40 + 1.30 + 0.40 + 1.60 = 3.70s`
6. Tab to Start Time & enter `HHMM` + `A/P` (`K + 5K`): `1.20s`
7. Tab to Description & type 30 chars (`K + M + 30K`): `0.20 + 1.20 + 6.00 = 7.40s`
8. Home to mouse & click `Submit event` (`H + M + P + BB`): `0.40 + 1.20 + 1.30 = 2.90s`
- **Predicted Total (excluding typing speed variance & server `R`):** **`31.50s + R`** (drops by ~`2.5s` if users `Tab` between fields instead of pointing/clicking).

#### Task C: Staff PIN Unlock & Approve / Reject One Submission
*(Opening `Staff review`, entering a 4-digit PIN, and approving or rejecting in `StaffReviewModal.tsx` & `PendingEventCard.tsx`)*

1. Click `Staff review` in navbar (`M + P + BB`): `2.50s` *(PIN input is auto-focused on open)*
2. Home to keyboard, type 4-digit PIN, press `Enter` (`H + 4K + K`): `0.40 + 0.80 + 0.20 = 1.40s`
3. Wait for `/events/pending` (`R`), scan card, click `Approve` (`M + P + BB + R`): `2.50s + R`
   - *(Or click `Reject`, which auto-focuses the reason box, home, type 20-char reason, click `Confirm rejection`: `P + BB + H + 20K + H + P + BB` = `+6.50s`)*
- **Predicted Total (Approve):** **`6.40s + 2R`** (subsequent reviews in the same tab skip step 2 because `sessionStorage` caches the PIN, dropping follow-up approvals to **`2.50s + R`**).

### KLM-Based Site Adjustments (Made / Planned)
- **Already helping in Sprint 3 code:** Auto-focusing `#staff-pin` (`StaffReviewModal.tsx:59`) and the rejection reason `textarea` (`PendingEventCard.tsx:35`) plus caching the PIN in `sessionStorage` removes extra `P + BB` clicks (~`1.3s–3.9s` saved per moderation session). Live filtering on `query` / `dateFilter` removes a mandatory submit step.
- **Planned adjustments to lower action time:**
  1. **Reduce hero height (`755px` → compact header) or move category chips into the search panel:** Eliminates the `Search` scroll click (`-1.30s`) and lets users combine keyword, `"When?"`, and category without scrolling between sections.
  2. **Add a direct quick-export icon or hover action on calendar tiles** (or keep `"Add to Google Calendar"` reachable in 1 click from details): Cuts calendar export from 2 modals/clicks down where possible.
  3. **Remove the preview-only image picker from the submission form (or make it a clear secondary option):** Saves unnecessary `P + BB + M` inspection (`~2.5s+`) on a control that does not currently persist uploads.

---

## 2. Other HCI Frameworks, Design Principles & Design Guidelines

### Norman's Gulfs of Execution & Evaluation
- **Gulf of Execution (How easy is it to act?):** Strong for browsing and submission—affordances like the search bar, category chips, `"Submit an event"` button, and `"Add to Google Calendar"` clearly map to user intent. Weakened by **false affordances** on UI-only controls: the navbar `"Connect calendar"` modal (`src/App.tsx:1010-1074`) looks like real account sync, the navbar profile icon (`src/App.tsx:593`) has no click handler, and the submission image upload (`src/App.tsx:965-981`) appears to attach an image that isn't saved.
- **Gulf of Evaluation (Can users tell what happened?):** Strong on valid submission (`"Awaiting review"` screen + preserved form data on error) and staff review (`"approved"` / `"rejected"` confirmation banner + instant calendar update). Weakened during filtering because **no result count** is shown when narrowing by search/category (only `"When?"` shows a date-range summary banner), and the `"Search"` button only scrolls without confirming filter state.

### Shneiderman's Eight Golden Rules & Design Guidelines
- **Prevent errors & permit easy reversal:** Client + server validation (`validateRequiredText`, `parseEventSubmission`) prevent blank/whitespace/invalid-date submissions, and staff rejection requires a non-empty reason with a `"Cancel rejection"` option (`PendingEventCard.tsx:128`). However, closing the submission modal with `X` discards typed fields without confirmation, and organizers cannot edit or withdraw once submitted.
- **Keep users in control / reduce short-term memory load:** Keyboard accessibility (`Escape` close, `Tab` focus trapping, focus restoration) works in both the event details modal and `StaffReviewModal`, and `useStaffAccess` remembers the PIN per tab. However, category pill horizontal scrollbars are hidden on smaller screens (`src/index.css:180-181`), reducing visibility of off-screen categories like `"Sports & Recreation"`.
- **Accessibility & visual guidelines (WCAG):** Coral accent text (`#d97855`) on cream/paper backgrounds (`#fffaf3`) and `9px–11px` event metadata inside calendar cells risk falling below WCAG AA `4.5:1` contrast and comfortable mobile legibility.

---

## 3. Usability Evaluation Method, Standardized Script & Results

### Participants & Recruitment
- **Participants:** **[TODO: Insert number of participants and breakdown, e.g., X Lafayette students, Y faculty/staff, Z Easton residents or organizers, and client/GEDP reviewer(s).]**
- **Recruitment:** **[TODO: Explain how participants were recruited (e.g., classmates, campus outreach, GEDP contact) and whether any incentives/remote vs. in-person setups were used.]**

### Standardized Usability Test Script
To keep sessions consistent across evaluators, every participant received the same brief intro and task prompts (think-aloud protocol, no hints unless blocked for >60 seconds):

> **Intro:** "We're testing **Gather Easton**, a prototype community calendar for Easton, PA. We're testing the website, not you—please talk out loud about what you expect to happen and anything that feels confusing."
> - **Task 1 (Discovery & Filtering):** "Find an event happening this weekend (or a market event in November), check how you'd narrow down the calendar, and then return to all events."
> - **Task 2 (Details & Calendar Export):** "Open an event to check its time, location, and organizer link, and try adding it to your calendar."
> - **Task 3 (Event Submission):** "Imagine you're hosting a local community event next month. Submit it through the site and tell us what you expect to happen next."
> - **Task 4 (Staff Review — for staff/client/admin role):** "Open Staff review, unlock the queue with the PIN (`[test PIN]`), inspect a pending event, approve one submission, and reject another with a reason."
> - **Wrap-up:** "What worked well, what felt confusing or missing, and what would you change first?"

### Usability Test & Walkthrough Results
- **Baseline Automated / QA Verification (Nov 7, 2026):** `tsc --noEmit`, `vite build`, 12/12 unit tests, and Playwright checks (desktop `1440×1000`, tablet `900×1000`, mobile `390×844`) passed against the current code with isolated storage. Live hosted `POST /events` and `GET /events/pending` returned `404` and live `GET /events` returned 51 status-less records (triggering the 34-event November fallback).
- **Task 1 Results (Browse & Filter):** **[TODO: Insert completion count, observed hesitations/errors, and 1–2 participant quotes.]**
- **Task 2 Results (Details & Calendar Export / Connect Calendar):** **[TODO: Insert completion count, reaction to Google Calendar export vs. UI-only Connect Calendar, and quotes.]**
- **Task 3 Results (Event Submission):** **[TODO: Insert completion count, feedback on validation/image preview/start-time-only, and quotes.]**
- **Task 4 Results (Staff PIN Review):** **[TODO: Insert completion count, feedback from staff/client on PIN flow, card layout, and rejection reason.]**

---

## 4. Previous Website 10 Heuristics (Completion of #4–10)

*(Note: Fill in or adjust the `[TODO]` lines below from your team's inspection of the previous City of Easton / GEDP site so it matches heuristics #1–3 you already wrote.)*

4. **Consistency and standards (Severity [TODO: 1–3]):**
   - **[TODO: Note layout/navigation/button inconsistencies across the previous Easton site or between the main site and third-party event pages.]**
5. **Error prevention (Severity [TODO: 1–3]):**
   - **[TODO: Note whether the previous site had search/filter/submission forms and any ways users could hit dead ends or bad inputs.]**
6. **Recognition rather than recall (Severity [TODO: 1–3]):**
   - **[TODO: Note whether users had to remember category/department names or navigate across multiple pages/tabs to compare event dates.]**
7. **Flexibility and efficiency of use (Severity [TODO: 1–3]):**
   - **[TODO: Note presence or absence of quick filters like "This weekend", category shortcuts, or calendar export on the old site.]**
8. **Aesthetic and minimalist design (Severity [TODO: 1–3]):**
   - **[TODO: Note visual clutter, competing banners/alerts, or dense government menu blocks vs. event focus.]**
9. **Help users recognize, diagnose, and recover from errors (Severity [TODO: 1–3]):**
   - **[TODO: Note how empty searches, broken links, or missing dates were communicated (e.g., stray "Loading" text).]**
10. **Help and documentation (Severity [TODO: 1–3]):**
   - **[TODO: Note what contact/how-to help existed ("How Do I...") vs. missing guidance on submitting or tracking community events.]**

---

## 5. Key Takeaways, Limitations & Next Steps

### Summary Sentence Replacement (for the `[NEED TO SUMMARIZE...]` bracket)
> Human usability walkthroughs **[TODO: insert main takeaway, e.g., confirmed users could browse the monthly calendar and submit events quickly, while highlighting confusion around UI-only controls ("Connect calendar", profile icon, preview-only image upload) and missing filter counts]**.

### Key Takeaways
- **Single-page calendar & moderation architecture works:** Consolidating events into one monthly grid with search, category chips, `"When?"` date ranges, Google Calendar export, and a PIN-gated pending queue directly addresses Sprint 1's fragmentation problem and Sprint 2's moderation requirement.
- **Deployment & "unfinished affordance" gaps are the biggest risks:** The hosted Edge Function still returns `404` on submit/pending routes until redeployed with `STAFF_PIN`, and UI-only controls (`Connect calendar`, profile icon, preview-only image picker) set expectations the prototype does not yet fulfill.
- **KLM & usability takeaways:** **[TODO: Insert 2–3 takeaways from your actual participant sessions and note which KLM optimizations (e.g., compact hero / unified filter bar / removing dead controls) you prioritized.]**

### Limitations
- **Evaluation sample:** **[TODO: Note sample size, participant mix, and any gaps vs. real downtown Easton visitors/organizers.]**
- **Test environment:** Sprint 3 Playwright write/moderation tests used an isolated JSON KV adapter with a pinned Nov 7, 2026 clock because hosted `/events` (post) and `/events/pending` returned `404`.
- **Prototype gaps (`README.md`):** Image uploads are preview-only; `"Connect calendar"` is UI-only; the navbar profile button has no action; `STAFF_PIN` deployment is pending; submissions only record a start time (`"<time> onward"`); and there are no organizer accounts, email notifications, external scrapers, or duplicate detection.

### Next Steps (Presentation 12/1 & 12/3; Final Report 12/6)
1. **Redeploy hosted Supabase Edge Function (`make-server-1f1ed1f9`)** with `STAFF_PIN` configured and re-verify live `GET /events`, `POST /events`, and staff approve/reject end-to-end.
2. **Apply KLM & usability fixes before `12/1`:** Compact the hero or align filters above the fold, remove/relabel UI-only `"Connect calendar"` and profile buttons (or implement `.ics` export), add an optional event end time, and clarify/wire image uploads.
3. **Prepare `12/1`–`12/3` presentation & `12/6` final report:** Consolidate Sprint 1–4 artifacts, final screenshots, and before/after KLM & evaluation improvements.
