# State Matrix — Working Draft

Derived from the mandatory state matrix on **PDF p.4** (rows SM-01…SM-15) plus the p.3 and p.5 rules. Rows with a true/false pair are split so each condition has its own evidence (p.4: "true/false means the actual validity, selection, toggle or completion condition. A request succeeding is separate from its data being valid.").

- Every row needs a reproducible scenario fixture (p.5) and **demonstrable evidence; a successful screenshot alone is insufficient** (p.6).
- The submitted `STATE_MATRIX.md` (p.7) must be concise with: state/condition, expected UI, recovery action, test or screenshot evidence, **actual result**. This working draft carries extra planning columns; the submission version is produced in Prompt 10.
- Scenario names are `PROPOSED` (see [TECHNICAL_ARCHITECTURE.md §6](TECHNICAL_ARCHITECTURE.md)). Test IDs reference [TEST_PLAN.md](TEST_PLAN.md).
- **Implementation status for every row: `NOT IMPLEMENTED`.** "Actual result" is blank until observed in a real run.

## A. Input and configuration

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-01 | First visit / no plan | Empty localStorage; scenario `happy` | Helpful empty state in plan area explaining the three steps; clear next action pointing to the form; summary shows "No plan yet" (unavailable, not zeros) | No API call on load; no confirmed plan | Fill form → Generate | C-EMPTY-01 test; 1440/390 screenshot | NOT IMPLEMENTED |
| SM-02 | Valid inputs = true | Exam date 2026-12-14, 120 min, Mathematics + Science | No field errors; Generate enabled; context summary reflects date, minutes, subjects, switch | `validateForm` returns `ok` | — | U-FORM-01, C-FORM-02 | NOT IMPLEMENTED |
| SM-03a | Invalid: no subject | All subjects unchecked | Fieldset error "Choose at least one subject"; Generate unavailable; other fields keep values | `validateForm` → `subjects.required` | Select a subject | U-FORM-02, C-FORM-03 | NOT IMPLEMENTED |
| SM-03b | Invalid: exam date today/past | 2026-12-07 or 2026-12-01 | "Exam date must be after 7 Dec 2026. Choose 8 Dec 2026 or later." | Demo clock comparison in Asia/Kolkata | Choose a later date | U-FORM-03/04 | NOT IMPLEMENTED |
| SM-03c | Invalid: duration out of range / not step | 25, 245, 50, empty | "Enter 30–240 minutes in steps of 15 (e.g. 45, 60)." | Range + step check; empty ≠ 0 | Correct value | U-FORM-05..08 | NOT IMPLEMENTED |
| SM-03d | Invalid: missing exam date | Date cleared | "Choose your exam date." | Required check | Pick a date | U-FORM-09 | NOT IMPLEMENTED |
| SM-04a | Replanning toggle = true | Valid input, switch on | Helper text explains: missed sessions are moved to later days; plan shows replanning note and the observable result (e.g. catch-up slot / redistributed session) | `generatePlan` receives `adjustWhenBehind: true`; fixture returns the "adjusted" variant | Toggle off to compare | C-TOGGLE-01; side-by-side screenshot | NOT IMPLEMENTED |
| SM-04b | Replanning toggle = false | Same input, switch off | Helper text explains missed sessions stay where they are and are flagged; plan shows the non-adjusted variant | Fixture returns "fixed" variant | Toggle on to compare | C-TOGGLE-02 | NOT IMPLEMENTED |

Exact observable difference for SM-04 is an open question (ASSESSMENT_REQUIREMENTS Q3, DECISIONS D-10).

## B. Generation

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-05 | Generating / slow response | Scenario `slow` (e.g. 4 s) | Loading state in plan area + button "Generating…" with spinner; Generate disabled; inputs keep values; previous plan (if any) still visible, marked "Updating" | Single in-flight request; second click ignored (same `operationId`) | Wait; or edit input (→ SM-13) | C-GEN-01 (fake timers), E2E-POS | NOT IMPLEMENTED |
| SM-06 | Generation succeeds with valid data | Scenario `happy` | Plan grouped by day (≤7 days, ≤12 sessions), times in Asia/Kolkata, selected context shown, summary updated | Zod + semantic validation pass; plan becomes confirmed and persisted | — | C-GEN-02, E2E-POS | NOT IMPLEMENTED |
| SM-07 | Successful response, zero sessions | Scenario `emptyPlan` (200, `sessions: []`) | Explicit "No sessions could be scheduled for these settings" + why + suggested changes; **no** success toast, **no** fabricated plan; summary shows "0 sessions planned" (distinct from unavailable) | Response valid; stored as confirmed empty plan **or** treated as non-confirming (DECISIONS D-15) | Adjust inputs, regenerate | C-GEN-03 | NOT IMPLEMENTED |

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
| SM-10a | Timeout | Scenario `timeout` (exceeds client timeout) | Error banner: "The planner took too long to respond." Current plan and inputs preserved; Retry button | Request aborted at timeout; no state change | Retry (same `operationId`), max 3, backoff | A-API-03, C-GEN-05 | NOT IMPLEMENTED |
| SM-10b | Offline | Scenario `offline` (and/or `navigator.onLine=false`) | "You appear to be offline." Retry enabled when back online | No request sent / fails fast | Reconnect → Retry | A-API-04 | NOT IMPLEMENTED |
| SM-10c | 503 Service unavailable | Scenario `unavailable503` (optionally fail-once) | "The planner is temporarily unavailable." + Retry + attempts remaining | Normalised `unavailable` error | Retry; after bound: "Try again later" | C-GEN-05, E2E-FAIL | NOT IMPLEMENTED |
| SM-10d | Retry bound reached | 3 failed attempts | Retry disabled; explains limit and next step; inputs/plan preserved | No further requests | Reload / change inputs (new intent resets count) | U-RETRY-03 | NOT IMPLEMENTED |
| SM-11 | 429 with Retry-After | Scenario `rateLimited429` (`Retry-After: 10`) | "Too many requests. You can retry in 10 s" with live countdown; Retry disabled until 0 | No request before deadline; countdown timer cleaned up on unmount | Retry after countdown | U-RETRY-02, C-GEN-06 | NOT IMPLEMENTED |

## E. Response validity

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-12a | Malformed 200 | Scenario `malformed200` (missing fields / wrong types / bad timestamp) | "We received an invalid plan and didn't apply it." Last confirmed plan retained | Zod parse fails → `invalidResponse`; nothing written to cache/persistence | Retry / regenerate | A-API-05, C-GEN-04 | NOT IMPLEMENTED |
| SM-12b | Over-capacity plan | Scenario `overCapacity` (a day's total > `dailyMinutes`) | "The returned plan exceeds your 60 min/day limit on Tue 9 Dec." Last plan retained | `validatePlan` → `infeasiblePlan` | Retry / adjust | U-PLAN-04 | NOT IMPLEMENTED |
| SM-12c | Duplicate session IDs | Scenario `duplicateIds` | Explicit invalid-plan error | `infeasiblePlan` | Retry | U-PLAN-02 | NOT IMPLEMENTED |
| SM-12d | Overlapping sessions | Scenario `overlap` | Explicit invalid-plan error | `infeasiblePlan` | Retry | U-PLAN-03 | NOT IMPLEMENTED |
| SM-12e | Out-of-window / >7 days / >12 sessions | Scenario `outOfWindow` | Explicit invalid-plan error | `infeasiblePlan` | Retry | U-PLAN-05..07 | NOT IMPLEMENTED |

## F. Concurrency and persistence

| ID | State | Initial condition | Expected UI | Expected system behaviour | Recovery action | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| SM-13 | Inputs change while request in flight | Scenario `lateResponse`; edit minutes during request | Loading cleared or marked stale; message "Settings changed — generate again to use them"; late response never displayed | AbortController aborts; sequence check ignores any late settle | Generate with new inputs | C-GEN-07 (late response test) | NOT IMPLEMENTED |
| SM-14a | Duplicate click | Double-click Generate | One request, one plan | Button disabled + intent dedupe by payload hash | — | C-GEN-08, M-SRV-01 | NOT IMPLEMENTED |
| SM-14b | Retry after lost response | Scenario `lostResponse` (server commits, client times out) | Timeout error → Retry → the one committed plan appears | Same `operationId` replays stored result | Retry | M-SRV-02, A-API-06 | NOT IMPLEMENTED |
| SM-14c | Operation ID reused with changed payload | Unit-level | Not user-reachable normally; if surfaced: "Request conflict; please generate again." | Mock returns 409 `operationPayloadMismatch` | New intent | M-SRV-03 | NOT IMPLEMENTED |
| SM-15a | Reload after editing (no pending ops) | Confirmed plan; edit form; reload | Form restored with edited values; confirmed plan restored; banner "Unsaved settings — plan reflects your previous settings" | Draft and plan loaded from separate keys; `getPlan(planId)` | Generate to apply | C-PERSIST-01, E2E optional | NOT IMPLEMENTED |
| SM-15b | Reload with pending/unsynced completion | Toggle with slow save; reload before confirmation | Session labelled "Not saved"; totals reflect confirmed state only | Pending ops restored from storage; reconcile via `getPlan` | Retry sync or discard | C-PERSIST-02 | NOT IMPLEMENTED |
| SM-15c | Corrupt persisted data | Invalid JSON in storage | Notice "Saved data couldn't be read and was reset"; app works | Schema-validated read; discard bad key | — | U-PERSIST-01 | NOT IMPLEMENTED |

## G. Progress summary distinctions (p.3)

| ID | Condition | Expected summary | Status |
|---|---|---|---|
| PS-01 | Unavailable (no plan / load failed) | "No plan yet" / "Progress unavailable" — no numeric zeros | NOT IMPLEMENTED |
| PS-02 | Zero sessions (confirmed empty plan) | "0 sessions planned · 0 min" with explanation | NOT IMPLEMENTED |
| PS-03 | Sessions exist, zero completed | "0 of N sessions done", planned N min, remaining = planned | NOT IMPLEMENTED |
| PS-04 | Partial / all completed | Derived values; remaining = planned − completed ≥ 0 | NOT IMPLEMENTED |

## Retry bound (p.5 "documented bound") — `PROPOSED`

Max **3** attempts per request intent (initial + 2 retries, or 3 retries after the first failure — to be fixed in Prompt 6 and stated here), backoff 1 s/2 s/4 s, `Retry-After` always wins for 429. Changing inputs starts a new intent and resets the count.
