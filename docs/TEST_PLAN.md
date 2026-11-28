# Test Plan

**Status:** the planned IDs below remain the target list. Executed results are recorded in [§8 Results log](#8-results-log); a planned case counts as done only when it appears there.

Requirements: R-TEST-01..08 (PDF p.5), plus evidence for every state-matrix row (p.6). Tooling is `PROPOSED` (DECISIONS D-07).

## 1. Strategy

| Level | Tool (`PROPOSED`) | Purpose | Target |
|---|---|---|---|
| Unit | Vitest | Pure domain logic | ≥ 90% lines in `domain/` |
| Adapter / mock server | Vitest | Contract, parsing, errors, idempotency | All error kinds |
| Component / hook | Vitest + React Testing Library + user-event | User-visible behaviour per state | Every SM row |
| E2E | Playwright (Chromium) | One positive path, one failure → retry path (p.5) | 2 specs |
| Accessibility | axe (component + E2E) + manual keyboard pass | R-A11Y-01..07 | 0 serious/critical violations |
| Visual / responsive | Playwright screenshots at 1440 / 768 / 390 | R-RESP-01 | 3 viewports × key states |
| Static | `tsc --noEmit`, ESLint, `vite build` | R-TEST-01 | Clean |

Overall coverage target: **≥ 80%** (project standard). Determinism: fake timers, injected clock (`2026-12-07`, Asia/Kolkata), fixed fixtures, no real network.

## 2. Mandatory coverage from PDF p.5

| PDF item | Test IDs |
|---|---|
| Invalid form input | U-FORM-02..09, C-FORM-03 |
| True/false completion totals | U-PROG-02..03, C-COMP-01..02 |
| Failed completion rollback | C-COMP-04 |
| Late generation response | C-GEN-07 |
| Invalid response payload | A-API-05, C-GEN-04, U-PLAN-01..07 |
| Recovery from a generation failure | C-GEN-05, E2E-FAIL |
| E2E positive path | E2E-POS |
| E2E failure/retry path | E2E-FAIL |

## 3. Test cases

### 3.1 Form validation (unit `U-FORM`, component `C-FORM`)

| ID | Input | Expected | Result |
|---|---|---|---|
| U-FORM-01 | 2026-12-14, 120, [Mathematics, Science] | valid | NOT RUN |
| U-FORM-02 | subjects `[]` | `subjects` error "Choose at least one subject" | NOT RUN |
| U-FORM-03 | exam 2026-12-07 (today) | `examDate` error, must be after 7 Dec 2026 | NOT RUN |
| U-FORM-04 | exam 2026-12-01 (past) | `examDate` error | NOT RUN |
| U-FORM-05 | minutes 25 | below-min error | NOT RUN |
| U-FORM-06 | minutes 245 | above-max error | NOT RUN |
| U-FORM-07 | minutes 50 | step error (15-min increments) | NOT RUN |
| U-FORM-08 | minutes empty / NaN | required error (not treated as 0) | NOT RUN |
| U-FORM-09 | exam date empty | required error | NOT RUN |
| U-FORM-10 | boundaries 30, 240, 2026-12-08 | valid | NOT RUN |
| U-FORM-11 | clock injected as other date | validation follows injected date | NOT RUN |
| C-FORM-02 | Fill valid form | Generate enabled; context summary shows values | NOT RUN |
| C-FORM-03 | Make one field invalid | Inline error linked via `aria-describedby`; other fields unchanged; Generate disabled | NOT RUN |

### 3.2 Plan validation (unit `U-PLAN`)

| ID | Fixture | Expected | Result |
|---|---|---|---|
| U-PLAN-01 | Missing/invalid fields, bad ISO timestamp, duration ≤ 0 | schema/semantic error listing issue | NOT RUN |
| U-PLAN-02 | Duplicate session IDs | `duplicateSessionId` | NOT RUN |
| U-PLAN-03 | Two sessions overlap on same day | `overlap` | NOT RUN |
| U-PLAN-04 | Day total > `dailyMinutes` | `overCapacity` with day | NOT RUN |
| U-PLAN-05 | > 7 distinct study days | `tooManyDays` | NOT RUN |
| U-PLAN-06 | > 12 sessions | `tooManySessions` | NOT RUN |
| U-PLAN-07 | Session before demo date or on/after exam date | `outOfWindow` | NOT RUN |
| U-PLAN-08 | Valid fixture; adjacent (touching) sessions | valid (touching ≠ overlap) | NOT RUN |
| U-PLAN-09 | Day boundary computed in Asia/Kolkata, not UTC | session at 23:30 IST grouped to correct day | NOT RUN |

### 3.3 Progress derivation (unit `U-PROG`)

| ID | Case | Expected | Result |
|---|---|---|---|
| U-PROG-01 | No plan | `status: 'unavailable'` | NOT RUN |
| U-PROG-02 | Mark S1 (45 min) complete | completed +45, sessions +1 | NOT RUN |
| U-PROG-03 | Unmark S1 | back to prior totals exactly | NOT RUN |
| U-PROG-04 | Mark true twice | counted once | NOT RUN |
| U-PROG-05 | Empty plan | `status: 'empty'`, zeros | NOT RUN |
| U-PROG-06 | Plan, none complete | `ready`, completed 0, remaining = planned | NOT RUN |

### 3.4 API adapter and mock server (`A-API`, `M-SRV`)

| ID | Case | Expected | Result |
|---|---|---|---|
| A-API-01 | Happy `generatePlan` | typed, validated plan | NOT RUN |
| A-API-02 | Deterministic delay | resolves at configured ms with fake timers | NOT RUN |
| A-API-03 | Timeout | rejects `timeout`; signal aborted | NOT RUN |
| A-API-04 | Offline | rejects `offline` | NOT RUN |
| A-API-05 | Malformed 200 | rejects `invalidResponse`, no partial data | NOT RUN |
| A-API-06 | 429 with `Retry-After: 10` | `rateLimited`, `retryAfterSeconds = 10` | NOT RUN |
| A-API-07 | Stale `expectedVersion` | `conflict / versionMismatch` | NOT RUN |
| A-API-08 | Abort via signal | rejects abort; caller ignores | NOT RUN |
| M-SRV-01 | Same opId + same payload twice | identical result, one plan stored | NOT RUN |
| M-SRV-02 | Lost response then retry same opId | committed plan replayed | NOT RUN |
| M-SRV-03 | Same opId + different payload | 409 `operationPayloadMismatch` | NOT RUN |
| M-SRV-04 | Mock state survives reload (localStorage) and is separate from form key | true | NOT RUN |

### 3.5 Generation flow (component `C-GEN`)

| ID | Case | Expected | Result |
|---|---|---|---|
| C-GEN-01 | Slow response | loading UI, Generate disabled, inputs kept | NOT RUN |
| C-GEN-02 | Success | plan, context, summary render | NOT RUN |
| C-GEN-03 | Empty sessions | explicit empty outcome, no success message | NOT RUN |
| C-GEN-04 | Invalid payload after a confirmed plan | error shown; previous plan still rendered | NOT RUN |
| C-GEN-05 | 503 then success on Retry | error → Retry → plan; attempt count shown | NOT RUN |
| C-GEN-06 | 429 | countdown; Retry disabled until elapsed; no request sent early | NOT RUN |
| C-GEN-07 | **Late response**: edit input while pending, old response resolves | old plan not shown; stale notice | NOT RUN |
| C-GEN-08 | Double click Generate | one API call | NOT RUN |
| C-GEN-09 | Retry bound | after 3 failures Retry disabled with explanation | NOT RUN |
| C-GEN-10 | Unmount during request | no state update warnings; timers cleared | NOT RUN |

### 3.6 Completion flow (component `C-COMP`)

| ID | Case | Expected | Result |
|---|---|---|---|
| C-COMP-01 | Complete = true | card + summary update once | NOT RUN |
| C-COMP-02 | Complete = false | contribution removed once | NOT RUN |
| C-COMP-03 | Rapid toggles | final state = last intent, totals consistent | NOT RUN |
| C-COMP-04 | **Save fails** | rollback to confirmed state, error + Retry, totals unchanged | NOT RUN |
| C-COMP-05 | Keyboard toggle (Space) | works and announces | NOT RUN |

### 3.7 Replanning switch, persistence, empty state

| ID | Case | Expected | Result |
|---|---|---|---|
| C-TOGGLE-01/02 | Switch true vs false with same input | Different, visible outcome + explanation | NOT RUN |
| C-EMPTY-01 | First visit | empty state + next action; summary "unavailable" | NOT RUN |
| C-PERSIST-01 | Reload after edit | draft + confirmed plan restored; unsynced label | NOT RUN |
| C-PERSIST-02 | Reload with pending completion | "Not saved" label; confirmed totals | NOT RUN |
| U-PERSIST-01 | Corrupt storage | discarded safely with notice | NOT RUN |
| U-RETRY-01..03 | Retry policy: backoff, 429 precedence, bound | per policy table | NOT RUN |

## 4. End-to-end (Playwright)

**E2E-POS** — scenario `happy`: open app → empty state visible → fill valid inputs → Generate → plan with ≤12 sessions in IST → mark one session complete → summary values change → unmark → summary restored → reload → plan and inputs restored. Expected: all assertions pass. Result: NOT RUN.

**E2E-FAIL** — scenario `unavailable503` (fail-once): fill inputs → Generate → 503 banner, inputs preserved → Retry → plan renders; same `operationId` observed. Expected: pass. Result: NOT RUN.

## 5. Responsive and accessibility verification

| Check | Method | Expected | Result |
|---|---|---|---|
| 1440 / 768 / 390 layouts | Playwright screenshots of SM-01, SM-06, SM-10, SM-12 | No overflow, readable text ≥ 14px, aligned controls | NOT RUN |
| Horizontal scroll at 390px | `document.documentElement.scrollWidth <= 390` | true | NOT RUN |
| axe scan | Each key state | 0 serious/critical | NOT RUN |
| Keyboard-only run | Manual: Tab through form, toggle switch, complete session, Retry, dialog (if any) | All operable, visible focus, focus returns | NOT RUN |
| Contrast | Token table in DESIGN_SYSTEM.md + spot check | AA | Token ratios computed; UI check NOT RUN |

## 6. Static checks (R-TEST-01)

| Command (`PROPOSED`) | Expected | Result |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | 0 errors | NOT RUN |
| `npm run lint` | 0 errors | NOT RUN |
| `npm test -- --coverage` | all pass, ≥ 80% | NOT RUN |
| `npm run test:e2e` | 2 specs pass | NOT RUN |
| `npm run build` | succeeds; dev scenario selector absent from prod bundle | NOT RUN |

## 7. Recording results

When a check is run, replace `NOT RUN` with `PASS`/`FAIL`, the date, and the command. Copy failing output into `REPORT.md` known gaps if not fixed. Never mark a result from expectation alone.

## 8. Results log

### Run 2026-11-27, after Prompt 4: `npm test` → 22 files, **214 passed, 0 failed**

Also run, all exit 0: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check`.

| File | Tests | Covers (planned IDs) |
|---|---|---|
| `src/features/planner/utils/validation.test.ts` | 36 | U-FORM-01..11 (validation) |
| `src/lib/calendarDate.test.ts` | 18 | calendar dates, demo-date resolution |
| `src/features/planner/components/PlannerWorkspace.test.tsx` | 11 | C-FORM-02/03, C-TOGGLE (keyboard), invalid form input |
| `src/features/planner/components/PlannerWorkspace.generation.test.tsx` | 11 | C-GEN-01/02/03/04, C-TOGGLE-01/02, C-PERSIST (plan restore), invalid response payload, recovery-preserves-plan |
| `src/services/mock/backend.test.ts` | 24 | A-API-01..07, M-SRV-01..04, every generation scenario, persistence + corruption |
| `src/services/api/adapter.test.ts` | 17 | A-API-01..08, Retry-After parsing |
| `src/services/mock/generator.test.ts` | 15 | generation rules for all 15 durations × switch, determinism, replanning fixtures |
| `src/services/api/planIntegrity.test.ts` | 12 | U-PLAN-01..08 |
| `src/lib/brands.test.ts` | 9 | offset-required ISO timestamps |
| `src/features/planner/utils/formState.test.ts` | 9 | reducer immutability, error visibility, blockers |
| `src/features/planner/components/ConfigurationPanel.test.tsx` | 7 | control labels, Generate gate, steppers |
| `src/features/planner/hooks/usePlannerForm.test.ts` | 6 | submit gate, duplicate submit, bypass guard |
| `src/features/planner/components/StudySessionCard.test.tsx` | 6 | session display, completion text, catch-up badge |
| `src/lib/format.test.ts` | 6 | IST formatting |
| `src/lib/istTime.test.ts` | 5 | IST timestamps |
| `src/features/progress/components/ProgressSummary.test.tsx` | 5 | PS-01..04 presentation |
| `src/lib/stableStringify.test.ts` | 4 | idempotency payload keys |
| `src/features/planner/utils/dailyMinutes.test.ts` | 4 | stepper snapping |
| `src/features/planner/services/operationIntent.test.ts` | 3 | operation-id reuse rules |
| `src/app/App.test.tsx` | 3 | shell landmarks, first visit, dev tools outside `main` |
| `src/features/progress/utils/deriveProgress.test.ts` | 2 | U-PROG-01/05/06 |
| `src/features/planner/utils/planView.test.ts` | 1 | grouping by IST day |

**Still NOT RUN / not written:** completion totals and rollback (C-COMP-*, Prompt 5); late response, unmount cleanup, retry bound, 429 countdown (C-GEN-05..10, U-RETRY-*, Prompts 6–7); draft persistence (Prompt 7); E2E (Prompt 9); axe (Prompt 8–9). Coverage has not been measured yet (Prompt 9).

### Run 2026-11-27, after Prompt 5: `npm test` → 24 files, **237 passed, 0 failed** (three consecutive runs)

Also run, all exit 0: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check`.

New or changed in Prompt 5:

| File | Tests | Covers |
|---|---|---|
| `src/features/planner/components/PlannerWorkspace.completion.test.tsx` | 11 | Complete/reverse with exact totals; `expectedVersion` 1→2; operation id format; two sessions independent; fully completed; failed complete/reversal keep totals and allow retry; stale version → refetch; duplicate clicks → 1 request; independent pending; disabled during generation; Loading while restoring |
| `src/features/progress/utils/deriveProgress.test.ts` | 10 | The 10 progress cases (empty, one incomplete/complete, multiple, durations, all/some/none complete, zero minutes, non-negative remaining) + de-duplication |
| `src/features/progress/components/ProgressSummary.test.tsx` | 6 | States A–F |
| `src/features/planner/components/StudySessionCard.test.tsx` | 6 | Status text vs action, saving (disabled, busy, unchanged status), failure alert + retry enabled |
| `src/features/planner/utils/applyCompletion.test.ts` | 3 | Authoritative merge, foreign plan ignored, older version ignored |

**Strength check:** with the per-session in-flight guard removed, "ignores repeated clicks on a pending session" fails (2 requests). The guard was restored and the suite re-run.

**Still NOT RUN / not written:** bounded retry and 429 countdown (Prompt 6); late responses, lost-response reconciliation, draft persistence (Prompt 7); E2E (Prompt 9); axe (Prompts 8–9); coverage (Prompt 9).

### Run 2026-11-27, after Prompt 6: `npm test` → 26 files, **267 passed, 0 failed**

Also run, all exit 0: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check`.

| File | Tests | Covers |
|---|---|---|
| `src/features/planner/services/retryPolicy.test.ts` | 16 | Classification of every error kind; attempt counting per operation; Retry-After deadline; bound of 3 (also while rate limited); offline wait; not-retryable |
| `src/features/planner/components/PlannerWorkspace.recovery.test.tsx` | 14 | Retry: timeout offers retry; offline waits for `online`; 503 retry keeps the original payload and operation id; stop after 3 retries (4 calls; Generate and direct submit blocked; new settings allowed); duplicate retry click → 1 request; successful retry → one new plan, previous plan safe; malformed → no retry; conflict → new operation id; Retry by keyboard. 429: countdown (`role=timer`) visible, Retry and Generate disabled, no early request, enabled after, same id. Completion: retry reuses id and counts once; only the failed session; stop after 3 retries. Motion: looping animations carry `motion-reduce:animate-none` |
| Updated | — | Completion, generation and card tests for the new copy and "Try again" labels |

**Not testable in jsdom:** the global `prefers-reduced-motion` stylesheet rule (Vitest `css: false` empties CSS imports). Verified in the browser through the CSSOM instead (rule present).

### Run 2026-11-28, after Prompt 7: `npm test` → 31 files, **285 passed, 0 failed**

Also run, all exit 0: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check`.

| File | Tests | Covers |
|---|---|---|
| `src/features/planner/services/formStorage.test.ts` | 5 | `biki.planner.form.v1` write/read, empty/missing storage, malformed JSON, version mismatch, explicit clear |
| `src/features/planner/services/pendingOpsStorage.test.ts` | 4 | `biki.planner.pendingOps.v1` write/read/remove, per-entry corruption isolation, malformed JSON, clear all |
| `src/services/mock/scenarioTransport.lostResponse.test.ts` | 2 | `lostResponse` and `lostResponseCompletion`: server commits, first delivery times out, retry replays with `replayCount: 1` |
| `src/features/planner/hooks/useStudyPlan.lateResponse.test.tsx` | 2 | `SM-13` late-response guard with `AbortController` + monotonic `requestSeq` and unmount abort cleanup |
| `src/features/planner/components/PlannerWorkspace.persistence.test.tsx` | 5 | End-to-end `SM-13` cancel-on-edit, `SM-14b` lost-response retry, `SM-15a` draft restore, `SM-15b` pending op `"Not saved"` + reload reconciliation, `SM-15c` corrupt storage recovery notices |

### Run 2026-11-28, after Prompt 8: `npm test` → 32 files, **289 passed, 0 failed**

Also run, all exit 0: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check`.

| File | Tests | Covers |
|---|---|---|
| `src/features/planner/components/PlannerWorkspace.a11y.test.tsx` | 4 | `axe-core` across 5 states; empty-state CTA focus & invalid-submit focus management; keyboard operation for switch, subjects, completion; non-nested live regions in `PlanRecoveryPanel` |

Plus headless Chrome verification (`axe-core` WCAG 2.2 AA 0 violations across 5 states, zero horizontal overflow at `320px–1440px`, 8 screenshots in `docs/evidence/prompt-8/`).

### Run 2026-11-28, after Prompt 9: `npm test` → 32 files, **289 passed, 0 failed**; `npm run test:e2e` → **15 passed, 0 failed**; `npm run test:e2e:prod` → **1 passed, 0 failed**

Also run, all exit 0: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check`, `npm run test:coverage`.

- **Coverage (`@vitest/coverage-v8`):** Statements `93.2%`, Branches `88.46%`, Functions `95.73%`, Lines `93.9%`.
- **Playwright E2E (`tests/e2e/`):** 15 dev E2E tests (`E2E 1–14` + responsive `320px–1440px` + `axe-core` WCAG 2.2 AA) and 1 production preview E2E test (`E2E 15` on `vite preview --port 4173`).
- **Evidence:** [TEST_REPORT.md](evidence/prompt-9/TEST_REPORT.md).
