# State Matrix — Working Draft

Derived from the mandatory state matrix on **PDF p.4** (rows SM-01…SM-15) plus the p.3 and p.5 rules. Rows with a true/false pair are split so each condition has its own evidence (p.4: "true/false means the actual validity, selection, toggle or completion condition. A request succeeding is separate from its data being valid.").

- Every row needs a reproducible scenario fixture (p.5) and **demonstrable evidence; a successful screenshot alone is insufficient** (p.6).
- The submitted `STATE_MATRIX.md` (p.7) must be concise with: state/condition, expected UI, recovery action, test or screenshot evidence, **actual result**. This working draft carries extra planning columns; the submission version is produced in Prompt 10.
- Scenario names are `PROPOSED` (see [TECHNICAL_ARCHITECTURE.md §6](TECHNICAL_ARCHITECTURE.md)). Test IDs reference [TEST_PLAN.md](TEST_PLAN.md).
- **Status (Prompt 4, 27 Nov 2026):** each row's last column states what is `IMPLEMENTED + TESTED`, `PARTIAL` (with the owning prompt for the rest) or `NOT IMPLEMENTED`. Dev scenarios are listed in [TECHNICAL_ARCHITECTURE.md §16](TECHNICAL_ARCHITECTURE.md). The "Actual result" column for submission is completed in Prompt 10.

## A. Input and configuration

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-01 | First visit / no plan | Fresh load | Empty state with three steps and "Start with your exam date" (moves focus to the date field); summary shows "No plan yet"; **no field errors shown before interaction** | No API call; no plan | Fill form → Generate | `App.test.tsx` (first-visit, next action); `PlannerWorkspace.test.tsx` (no errors before interaction); browser 1440/390 | IMPLEMENTED + TESTED (plan from API: Prompt 4) |
| SM-02 | Valid inputs = true | Exam 2026-12-14, 120 min, Mathematics + English | No field errors; Generate enabled; "Your selections" shows exam date, minutes, subjects and switch with "Ready to generate" | `validatePlannerDraft` → `ok` with normalised `PlannerInput`; submit shows the dev-stage "Settings validated" notice (no plan) | — | `validation.test.ts`, `usePlannerForm.test.ts`, `PlannerWorkspace.test.tsx` ("enables Generate only once…"); browser | IMPLEMENTED + TESTED |
| SM-03a | Invalid: no subject | Last subject unchecked (or submit attempted with none) | "Choose at least one subject so there is something to schedule…" on the fieldset; Generate disabled with guidance; other fields keep values | `validateSubjects` (also rejects duplicates and unsupported values) | Select a subject | `validation.test.ts`, `PlannerWorkspace.test.tsx` | IMPLEMENTED + TESTED |
| SM-03b | Invalid: exam date today/past | 2026-12-07 or 2026-11-30 | Today: "Your exam can't be today (Mon, 7 Dec 2026)… Choose Tue, 8 Dec 2026 or later." Past: "… is before today …" | String comparison of `YYYY-MM-DD` calendar dates against the injected demo date (no time-zone conversion) | Choose a later date | `calendarDate.test.ts`, `validation.test.ts`, `PlannerWorkspace.test.tsx`; browser (7 Dec rejected) | IMPLEMENTED + TESTED |
| SM-03c | Invalid: duration out of range / not step / not whole | 15, 255, 50, 60.5, empty | Specific message per case, e.g. "50 minutes doesn't fit the plan's 15-minute steps. Choose 45 or 60 minutes." Shown after blur or a stepper/preset change, not mid-typing | `validateDailyMinutes`; empty is "required", never 0 | Correct value; steppers snap to the 15-minute grid | `validation.test.ts`, `dailyMinutes.test.ts`, `PlannerWorkspace.test.tsx`; browser | IMPLEMENTED + TESTED |
| SM-03d | Invalid: missing exam date | Date empty, field blurred or submit attempted | "Exam date is required so the plan knows how many days you have. Choose Tue, 8 Dec 2026 or later." | Required check | Pick a date | `validation.test.ts`; browser | IMPLEMENTED + TESTED |
| SM-03e | Invalid: impossible calendar date | e.g. `2026-02-30` (programmatic) | "\"2026-02-30\" is not a real calendar date…" | `parseIsoDate` round-trips through UTC | Pick a date | `calendarDate.test.ts`, `validation.test.ts` | IMPLEMENTED + TESTED |
| SM-04a | Replanning toggle = true | Valid input, switch on (default) | Description changes with the switch; the plan shows the "Adjustable schedule" badge and note, and the **last study day is catch-up time** (sessions badged "Catch-up slot") | `adjustWhenBehind: true` → `ADJUSTABLE_SCHEDULE` fixture: final study day reserved as `catchUp` sessions; plan records `replanning {enabled: true, mode: 'adjustable'}` | Toggle off and regenerate to compare | `generator.test.ts` (replanning fixtures), `PlannerWorkspace.generation.test.tsx` (switch on vs off), `PlannerWorkspace.test.tsx` (switch); browser: 3 catch-up cards | IMPLEMENTED + TESTED (Prompt 4) |
| SM-04b | Replanning toggle = false | Same input, switch off | "Fixed schedule" badge and note; every study day has new-material sessions; no catch-up slots | `FIXED_SCHEDULE` fixture; `replanning {enabled: false, mode: 'fixed'}`; integrity check rejects catch-up sessions in a fixed plan | Toggle on and regenerate | as SM-04a; browser: 12 cards, 0 catch-up | IMPLEMENTED + TESTED (Prompt 4) |

Observable difference for SM-04 resolved by DECISIONS D-10: the adjustable plan reserves its last study day as catch-up time.

## B. Generation

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-05 | Generating / slow response | Scenario `slow` (3.5 s) | "Generating your plan…" status in the plan area (skeleton, or compact line above a previous plan, which is dimmed); Generate disabled with "Generating your plan…" reason; inputs editable and kept | One in-flight request (form in-flight guard + disabled button) | Wait | `PlannerWorkspace.generation.test.tsx` (loading + disabled), `usePlannerForm.test.ts` (duplicate submit ignored); browser (`slow`) | PARTIAL: loading + duplicate guard IMPLEMENTED + TESTED; edits during flight (SM-13) are Prompt 7 |
| SM-06 | Generation succeeds with valid data | Scenario `normal` | Plan grouped by IST study day; each card shows title, subject, objective, start–end (IST), duration, completion state; plan context bar shows the settings; progress summary updates | Response parsed by Zod, checked by `checkPlanIntegrity` + `checkPlanMatchesRequest`, stored as confirmed (React Query cache + confirmed id) | — | `adapter.test.ts`, `generator.test.ts`, `backend.test.ts`, `PlannerWorkspace.generation.test.tsx`; browser: 12 sessions / 4 days / 2 h of 2 h each | IMPLEMENTED + TESTED (Prompt 4) |
| SM-07 | Successful response, zero sessions | Scenario `emptyPlan`, or an exam date the day after today | "No sessions could be scheduled" status panel (`role=status`, not an alert, no success styling); no cards; progress shows "0 sessions" unless a previous plan exists, which stays in place (D-15) | Valid plan with `sessions: []`; not adopted as the confirmed plan | Choose a later exam date | `generator.test.ts` (empty plan valid), `backend.test.ts`, `PlannerWorkspace.generation.test.tsx` ("distinguishes a successful empty result from a failure"); browser | IMPLEMENTED + TESTED (Prompt 4) |

## C. Session completion

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-08a | Session completed = true | Confirmed plan, session S1 incomplete | Checkbox checked, "Completed" text + icon; Completed minutes +S1.duration once; sessions done +1 | `setSessionCompletion(S1, true, v, op)`; totals derived from canonical sessions | Uncheck to reverse | U-PROG-02, C-COMP-01 | NOT IMPLEMENTED |
| SM-08b | Session completed = false | S1 completed | Unchecked; totals reduce by S1 once | Same call with `false`; repeated `false` is a no-op | Re-check | U-PROG-03, C-COMP-02 | NOT IMPLEMENTED |
| SM-08c | Rapid double toggle | Click twice quickly | Final state equals last intent; totals never double-count | Per-session serialisation or last-intent-wins with version check | — | C-COMP-03 | NOT IMPLEMENTED |
| SM-09 | Completion save fails | Scenario `completionFails` | Card reverts to prior confirmed state with inline "Couldn't save. Your progress wasn't changed." + Retry; summary unchanged (never counts failed save) | Optimistic overlay discarded; confirmed state untouched | Retry save (bounded) | C-COMP-04 (rollback), E2E-FAIL optional | NOT IMPLEMENTED |
| SM-09b | Version conflict on completion | Scenario `versionConflict` (409) | "This plan changed elsewhere; refreshed." | `getPlan` refetch, reconcile, no double count | Re-apply if still intended | A-API-07 | NOT IMPLEMENTED |

## D. Transport failures

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-10a | Timeout | Scenario `timeout` (server never answers) | Alert: "The planner took too long to respond… No plan was created." Previous plan and inputs kept; "Press Generate plan to try again" | Adapter aborts the transport after 8 s → `timeout`; nothing stored | Generate again (same operation id reused) | `adapter.test.ts`, `backend.test.ts` (fake timers); browser (8 s) | PARTIAL: error + preservation IMPLEMENTED + TESTED; bounded Retry button is Prompt 6 |
| SM-10b | Offline | Scenario `offline` | Alert: "You appear to be offline…" | Transport throws `NetworkError` → `offline` | Generate again | `adapter.test.ts`, `backend.test.ts`, `PlannerWorkspace.generation.test.tsx`; browser | PARTIAL: as SM-10a (online/offline listener is Prompt 6) |
| SM-10c | 503 Service unavailable | Scenario `unavailable503` | Alert: "The planner is temporarily unavailable…"; previous plan unchanged | HTTP 503 → `unavailable`; nothing stored or recorded | Generate again | `adapter.test.ts`, `backend.test.ts`, `PlannerWorkspace.generation.test.tsx`; browser | PARTIAL: as SM-10a |
| SM-10d | Retry bound reached | 3 failed attempts | Retry disabled; explains limit and next step; inputs/plan preserved | No further requests | Reload / change inputs (new intent resets count) | U-RETRY-03 | NOT IMPLEMENTED |
| SM-11 | 429 with Retry-After | Scenario `rateLimited429` (`Retry-After: 10`) | Alert: "Too many requests. Please wait 10 seconds before generating again." | Adapter parses `Retry-After` (delta-seconds; fallback 30 s, D-35) → `rateLimited` | Wait, then Generate | `adapter.test.ts` (parseRetryAfter), `backend.test.ts`; browser | PARTIAL: timing shown; countdown and enforced wait are Prompt 6 |

## E. Response validity

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-12a | Malformed 200 | Scenario `malformed200` (missing `generatedAt`, timezone-free `startsAt`, string duration) | Alert: "We received an invalid plan and did not use it"; previous plan unchanged | Zod parse fails → `invalidResponse` with issue list; nothing written | Generate again | `adapter.test.ts`, `backend.test.ts`, `PlannerWorkspace.generation.test.tsx`; browser (plan identical before/after) | IMPLEMENTED + TESTED (Prompt 4) |
| SM-12b | Over-capacity plan | Scenario `overCapacity` (first day lengthened by 60 min) | Alert: "The returned plan broke the planning rules" + "<day> has N min planned, more than your M min daily limit." | `checkPlanIntegrity` → `infeasiblePlan` (`overCapacity`) | Generate again | `planIntegrity.test.ts`, `backend.test.ts`, `PlannerWorkspace.generation.test.tsx`; browser | IMPLEMENTED + TESTED (Prompt 4) |
| SM-12c | Duplicate session IDs | Fixture in unit tests (no dev scenario) | Same alert as SM-12b | `infeasiblePlan` (`duplicateSessionId`) | Generate again | `planIntegrity.test.ts` | VALIDATION IMPLEMENTED + TESTED; scenario fixture not added (D-36) |
| SM-12d | Overlapping sessions | Fixture in unit tests | Same alert as SM-12b | `infeasiblePlan` (`overlappingSessions`) | Generate again | `planIntegrity.test.ts` | VALIDATION IMPLEMENTED + TESTED; no dev scenario |
| SM-12e | Out of window / >7 days / >12 sessions / unselected subject / duration mismatch / input mismatch / schedule mismatch | Fixtures in unit tests | Same alert as SM-12b | `infeasiblePlan` with the matching code (schema also caps days and sessions) | Generate again | `planIntegrity.test.ts`, `adapter.test.ts` | VALIDATION IMPLEMENTED + TESTED; no dev scenarios |

## F. Concurrency and persistence

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-13 | Inputs change while request in flight | Scenario `lateResponse`; edit minutes during request | Loading cleared or marked stale; message "Settings changed — generate again to use them"; late response never displayed | AbortController aborts; sequence check ignores any late settle | Generate with new inputs | C-GEN-07 (late response test) | NOT IMPLEMENTED |
| SM-14a | Duplicate click / duplicate delivery | Double-click Generate; scenario `duplicateReplay` delivers the request twice | One plan | Form in-flight guard; server replays the stored response for the same operation id + payload (`replays` counter in dev tools) | — | `usePlannerForm.test.ts`, `backend.test.ts` (idempotency), `PlannerWorkspace.generation.test.tsx`; browser: plans +1, replays +1 | IMPLEMENTED + TESTED (Prompt 4) |
| SM-14b | Retry after lost response | Failure, then Generate with the same input | One plan | `resolveIntent` reuses the operation id until the operation succeeds; server replays the committed result | Generate again | `operationIntent.test.ts`, `backend.test.ts` | PARTIAL: id reuse implemented + tested; a lost-response scenario and the reconciliation UI are Prompt 7 |
| SM-14c | Operation ID reused with changed payload | Scenario `operationConflict` (transport reuses the previous id) | Alert: "This request conflicted with an earlier one… nothing was changed." | Server returns 409 `operationPayloadMismatch`; nothing executed | New request with a new id | `backend.test.ts`, `adapter.test.ts`; browser | IMPLEMENTED + TESTED (Prompt 4) |
| SM-15a | Reload after editing | Confirmed plan; reload | Confirmed plan restored (re-fetched with `getPlan` and re-validated). **Form draft is not yet restored** | Client stores the confirmed plan id; the mock server stores plans | Generate | `PlannerWorkspace.generation.test.tsx` (restore), `backend.test.ts` (persistence); browser | PARTIAL: plan restore done; draft restore + unsynced labels are Prompt 7 |
| SM-15b | Reload with pending/unsynced completion | Toggle with slow save; reload before confirmation | Session labelled "Not saved"; totals reflect confirmed state only | Pending ops restored from storage; reconcile via `getPlan` | Retry sync or discard | C-PERSIST-02 | NOT IMPLEMENTED |
| SM-15c | Corrupt persisted data | Invalid JSON, wrong shape, or a stored plan that breaks the rules | App works with an empty server; a console warning names the reason; a saved id with no plan shows "We could not load your saved plan" and progress "Unavailable" | `loadServerState` discards the whole store (never partially restores) | Generate a new plan | `backend.test.ts` (3 corruption cases), `PlannerWorkspace.generation.test.tsx` (missing plan) | PARTIAL: mock-server store + missing plan done; learner-visible reset notice is Prompt 7 |

## G. Progress summary distinctions (p.3)

| ID | Condition | Expected summary | Status |
|---|---|---|---|
| PS-01 | Unavailable (no plan / load failed) | "No plan yet", or "Unavailable" when a saved plan cannot be loaded; no numeric zeros | IMPLEMENTED + TESTED (Prompt 4) |
| PS-02 | Zero sessions (empty result, no previous plan) | "0 sessions" badge with zeros and an explanation | IMPLEMENTED + TESTED (Prompt 4) |
| PS-03 | Sessions exist, zero completed | "Not started", 0%, planned = remaining (from `deriveProgress`) | IMPLEMENTED + TESTED (Prompt 4) |
| PS-04 | Partial / all completed | Derived values; remaining = planned − completed ≥ 0 | NOT IMPLEMENTED |

## Retry bound (p.5 "documented bound") — `PROPOSED`

Max **3** attempts per request intent (initial + 2 retries, or 3 retries after the first failure — to be fixed in Prompt 6 and stated here), backoff 1 s/2 s/4 s, `Retry-After` always wins for 429. Changing inputs starts a new intent and resets the count.
