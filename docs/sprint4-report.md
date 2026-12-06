# Gather Easton (GEDP) — Sprint 4 Evaluation Report

**Course:** CS425-HCI | **Team:** Sam, Ryan, Connor, Alex | **Due:** November 19, 2026

---

## 1. Summary

We evaluated the **Gather.Easton** (`Gather Easton`) prototype—a React, Vite, and Tailwind CSS community calendar backed by a Hono/Supabase Edge Function—against the discovery, sharing, submission, and moderation needs identified in Sprints 1–2. Technical and browser verification (12/12 unit tests; Playwright checks across desktop, tablet, and mobile) confirmed that local browsing, filtering, validation, Google Calendar export, event submission, and staff PIN moderation work as intended after three frontend fixes, while exposing a blocking deployment gap on the hosted backend (`404` on submit/pending routes and legacy status-less records on `GET /events`). **[TODO: Add 1–2 sentences summarizing key takeaways from Sprint 4 human usability tests and client/staff feedback.]** Overall, the core single-page calendar and review queue are solid, but redeploying the Edge Function and resolving or clarifying UI-only controls ("Connect calendar," image preview, and profile icon) remain essential before launch.

---

## 2. What We Evaluated

The Sprint 3 prototype (`src/App.tsx`, `src/components/`, `supabase/functions/server/`) implements five core workflows:

1. **Browse & filter events:** Monthly calendar grid (`#events`) with month navigation, 8 category pills (*All events*, *Markets*, *Music*, *Arts & Culture*, *Family*, *Food & Drink*, *Community*, *Sports & Recreation*), and case-insensitive search across title, venue, and category.
2. **Date filters ("When?"):** Relative dropdown (*Any date*, *This weekend*, *Next week*, *This month*) via `src/utils/eventDateFilter.ts`, showing an active date-range banner with reset and jumping to the first matching month.
3. **Event details & Google Calendar export:** Accessible dialog showing photo, category, full date, time, venue, description, optional organizer link, and an **Add to Google Calendar** button (`src/utils/googleCalendar.ts`, `America/New_York`).
4. **Event submission & validation:** Form modal collecting title, category, location, date, start time, description, optional `http`/`https` source URL, and a preview-only image picker. Client and server validation (`parseEventSubmission`) enforce required fields and save valid entries as `status: "pending"`, hidden from the public calendar.
5. **Staff PIN review:** "Staff review" modal (`StaffReviewModal.tsx`, `PendingEventQueue.tsx`, `PendingEventCard.tsx`, `useStaffAccess.ts`) protected by `STAFF_PIN` (`staff_auth.ts`), remembered per tab via `sessionStorage` until locked. Staff view pending items oldest-first and approve (publishing live) or reject (requiring a `rejectionReason`).

**Evaluation goals tied to Sprint 1 & Sprint 2:**

- **Consolidate scattered information (Sprint 1):** Verify residents, Lafayette students, and newcomers can find Easton events in one place instead of checking separate venue sites, Facebook pages, emails, and posters.
- **Support varied discovery habits (Sprints 1–2):** Verify whether users can combine visual monthly scanning with search, category, and "When?" filters (which replaced Sprint 2's initial event list).
- **Support attendance & sharing (Sprint 1):** Check whether event details and Google Calendar export give users enough information to plan and share events.
- **Balance low-friction submission with moderation trust (Sprint 2 stakeholder request):** Verify organizers understand validation and pending status, and GEDP staff can safely review submissions.

---

## 3. Method

### Participants & Recruitment

| Stakeholder Group | Count & Profiles | Recruitment |
| --- | --- | --- |
| Residents & visitors | **[TODO: Insert count and roles]** | **[TODO: Describe recruitment]** |
| Event organizers | **[TODO: Insert count and roles]** | **[TODO: Describe recruitment]** |
| GEDP staff & client | **[TODO: Insert count and roles]** | **[TODO: Describe client/staff scheduling]** |

### Protocol, Tasks & Measures

Before human sessions, we ran automated checks and Playwright verification on November 7, 2026 (fixed clock: 12:00 PM `America/New_York`) at desktop (`1440 × 1000`), tablet (`900 × 1000`), and touch mobile (`390 × 844`) against both the live hosted API and an isolated JSON-backed local Hono runner.

User evaluations covered five task scenarios:

1. **Browse & filter:** Find an event using search, category pills, month arrows, and "When?", then clear filters.
2. **Details & calendar export:** Open an event modal, review venue/time/source, click **Add to Google Calendar**, and inspect navbar **Connect calendar**.
3. **Submit an event:** Fill and submit the form (observing validation and image-preview behavior) and interpret **Awaiting review**.
4. **Staff review:** Unlock **Staff review** with the PIN, approve one pending submission, and reject another with a reason.
5. **Client walkthrough:** **[TODO: Note client review protocol and focus questions, if conducted.]**

**Measures:** Technical pass/fail assertions, HTTP statuses, and console errors; **[TODO: Add human measures actually collected: task completion, time on task, hesitation/error counts, think-aloud quotes, and survey scores.]**

---

## 4. Results

### Baseline Technical Verification (Nov 7, 2026)

- **Build & unit tests:** `tsc --noEmit`, `vite build`, and **12/12 unit tests** (`eventDateFilter.test.ts`, `event_submission.test.ts`) passed.
- **Browse & details (**`sprint3-browse.md`**):** Passed across desktop, mobile, and tablet with 0 runtime errors and no page overflow. Live `GET /make-server-1f1ed1f9/events` returned `200` with **51 legacy events missing** `status`, triggering the frontend's warning and rendering the **34 approved November fallback events**.
- **Submission & validation (**`sprint3-validation.md`**,** `sprint3-submission.md`**):** Isolated runs blocked empty, whitespace-only, and malformed URL inputs pre-request and persisted valid submissions (`201`, `pending`) while keeping them off the public calendar across reloads. Hosted `POST /events` returned **404**, preserving form inputs for retry.
- **Staff review (**`sprint3-approval.md`**,** `sprint3-rejection.md`**):** Isolated runs rejected bad PINs (`401`), unlocked the queue (`200`), published approvals with `0` page reloads, persisted rejections with reasons (`200`, returning `409` on re-approval), and excluded pending/rejected records from anonymous sessions. Hosted `GET /events/pending` returned **404**.

### Usability & Participant Findings

- **Task 1 (Browse & filter):** **[TODO: State what worked/didn't, completion rate/times, and quotes.]**
- **Task 2 (Details & calendar export / "Connect calendar"):** **[TODO: State what worked/didn't, completion rate/times, and quotes.]**
- **Task 3 (Submit an event & validation):** **[TODO: State what worked/didn't, completion rate/times, and quotes.]**
- **Task 4 (Staff PIN review):** **[TODO: State what worked/didn't, completion rate/times, and quotes.]**

---

## 5. Issues and Changes

| Priority | Severity     | Issue                                                                                                                                             | Fix (Made or Planned)                                                                                           |
| -------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1        | **Critical** | Hosted function (`make-server-1f1ed1f9`) is outdated: `POST /events` and `GET /events/pending` return `404`; `GET /events` omits `status`.        | **Planned:** Redeploy `supabase/functions/server` with `STAFF_PIN` secret and rerun live walkthrough.           |
| 2        | **High**     | **Connect calendar** (`src/App.tsx:1010-1074`) is UI-only and navbar **Profile** (`src/App.tsx:593`) has no handler, creating false expectations. | **Planned:** Remove/relabel preview controls or add `.ics` export for Apple Calendar alongside Google Calendar. |
| 3        | **Medium**   | Submission image picker (`src/App.tsx:965-981`) is preview-only; saved submissions fall back to `images.hero` (`src/App.tsx:537`).                | **Planned:** Wire Supabase Storage upload or replace with category artwork + clearer copy.                      |
| 4        | **Medium**   | Event modal trapped focus behind dialog / ignored `Escape`; status-less API payloads overwrote November fallback.                                 | **Fixed (Sprint 3 QA,** `src/App.tsx`**):** Added focus trap, `Escape` close, scroll lock, and status guard.    |
| 5        | **Medium**   | Whitespace-only title, venue, and description bypassed HTML `required`.                                                                           | **Fixed (Sprint 3 QA,** `src/App.tsx:502-507`**):** Added `validateRequiredText` via `setCustomValidity`.       |
| 6        | **Low**      | Submission form captures start time only (`"<time> onward"`), forcing 1-hour default in Google Calendar export.                                   | **Planned:** Add optional end-time input.                                                                       |
| 7        | **[TODO]**   | **[TODO: Add usability issues found in Sprint 4 testing + severity.]**                                                                            | **[TODO: Specify fix made or planned.]**                                                                        |

---

## 6. Limitations

- **Sample & realism:** **[TODO: Note participant sample size, demographics vs. Easton residents/organizers, and whether staff tested realistic queue volume.]**
- **Verification environment:** Write/moderation Playwright checks used an isolated JSON KV adapter and a pinned Nov 7, 2026 clock because the hosted endpoints returned `404`; live Supabase write persistence remains untested.
- **Prototype gaps (**`README.md`**):** Image uploads are preview-only; "Connect calendar" is UI-only; the profile icon is non-functional; `STAFF_PIN` deployment is pending; and there are no organizer accounts, email notifications, external event scrapers, or duplicate detection (hardcoded `initialEvents` and `novemberEvents` also merge client-side with API data).

---

## 7. Next Steps (Presentation 12/1 & 12/3; Final Report 12/6)

1. **Finalize Sprint 4 report (**`by 11/19`**):** Fill in all `[TODO]` participant data, quotes, and observations and link raw evaluation artifacts.
   1. **Redeploy hosted backend (**`Week of 11/23`**):** Deploy `supabase/functions/server` as `make-server-1f1ed1f9` with `STAFF_PIN` set and verify live submission, approval, and rejection.
2. **Polish top usability issues (**`Before 12/1`**):** Address UI-only navbar controls, top user-test issues, and optional end-time / `.ics` or image improvements.
3. **Final deliverables (**`12/1`**,** `12/3`**,** `12/6`**):** Rehearse live demo on the hosted deployment and compile Sprints 1–4 findings and final changes into the 12/6 report.

---

## Supporting Artifacts

- `sprints/Sprint One Report.pdf`, `sprints/Sprint Two Report.pdf`, `sprints/Sprint Three Report.pdf` — Earlier sprint research, sketches, and prototype reports
- `README.md` — Setup, verification commands, and known gaps
- `docs/verification/sprint3-browse.md` / `.json`, `docs/verification/sprint3-submission.md` / `.json`, `docs/verification/sprint3-validation.md` / `.json`, `docs/verification/sprint3-approval.md` / `.json`, `docs/verification/sprint3-rejection.md` / `.json` — Playwright desktop/mobile/tablet QA reports and raw results
- `src/utils/eventDateFilter.test.ts`, `supabase/functions/server/event_submission.test.ts` — Unit test suites (12 tests)
- **[TODO: Add paths to Sprint 4 test script, participant notes/quotes, survey data, client feedback notes, and screenshots.]**
