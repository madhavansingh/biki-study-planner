# Live Review Preparation Guide

## A. Architecture Explanation (2-Minute Summary)

The app is a layered React 19 + TypeScript SPA:
1. **UI & Presentational Components** (`src/components/`, `src/features/*/components/`) render view models and never import `services/mock/` or `dev/`.
2. **Feature Hooks** (`usePlannerForm`, `useStudyPlan`, `useSessionCompletion`) manage draft validation, React Query server state, `localStorage` persistence, and concurrency guards.
3. **API Adapter** (`src/services/api/adapter.ts`) enforces an `8s` timeout, maps HTTP errors to typed `ApiError`s, parses responses with Zod (`schemas.ts`), and enforces domain invariants (`planIntegrity.ts`).
4. **Mock Backend** (`src/services/mock/scenarioTransport.ts` + `server.ts`) simulates deterministic network delays/faults and maintains an idempotent operation log in `localStorage`.

---

## B. Important Technical Decisions

- **Typed Mock API + Adapter:** Isolates UI from transport; swapping to a real REST backend only requires replacing `Transport`.
- **React Query (`retry: false`, `staleTime: Infinity`):** Holds canonical confirmed `StudyPlan`; retries are explicit learner clicks governed by `retryPolicy.ts` (`MAX_RETRIES = 3`).
- **Zod + `checkPlanIntegrity`:** Rejects malformed or over-capacity `200` responses before they reach UI state.
- **Operation IDs (`operationIntent.ts`):** Same payload reuses `OperationId` until settled; changed payload generates a new ID (`409` if mismatched).
- **Confirmed-State Progress (`deriveProgress.ts`):** Progress is computed purely from `plan.sessions` in the React Query cache—never from optimistic UI state.
- **Late-Response Protection (`SM-13`):** `useStudyPlan` pairs `AbortController` with a monotonic `requestSeq` ref; `cancelStaleGeneration()` aborts and increments `requestSeq` on form edits.
- **Lost-Response & Pending Ops (`SM-14b`, `SM-15b`):** `pendingOpsStorage.ts` writes ops to `biki.planner.pendingOps.v1` *before* the API call, marks them `unsynced` (`Not saved`), and reconciles on reload.

---

## C. Key State Transitions

1. **Generate → Edit mid-flight (`SM-13`):** `inFlight` true → user toggles subject → `cancelStaleGeneration()` increments `requestSeq`, aborts `AbortController`, clears loading, shows notice → late response arrives with old `seq` → discarded.
2. **Completion → Reload while failing (`SM-15b`):** User clicks `Mark complete` → `writePendingOp` persists op → API returns `503` → card shows `Not saved` + `Not done yet` (Progress unchanged) → reload restores plan + pending op → reconciles automatically when healthy.

---

## D. Failure Demonstration Instructions (via `DEV ONLY` Scenario Selector)

*(Click **Configure** on the collapsed `DEV ONLY · Mock API scenario` bar below the workspace to reveal the scenario dropdown and server counters.)*

- **HTTP 503:** Select `HTTP 503 once, then success` → Generate → observe error + preserved previous plan → click `Retry` → succeeds.
- **HTTP 429:** Select `HTTP 429 + Retry-After: 10` → Generate → observe `role="timer"` countdown and disabled Generate/Retry buttons until 10s elapses.
- **Lost Response:** Select `Lost response (timeout after commit)` → Generate → wait 8s for timeout (`plans: 1, replays: 0`) → click `Retry` → replays committed plan (`plans: 1, replays: 1`).
- **Failed Completion:** Generate a plan → select `Completion save fails (503)` → click `Mark complete` → observe `Not saved`, `Not done yet`, unchanged Progress.
- **Late Generation Response:** Select `Slow response (3.5 s)` → click `Generate plan` → immediately toggle a subject → observe cancellation notice and enabled Generate button.

---

## E. Small Change Exercise (Example)

*"Change the retry bound from 3 to 5."*
- File: `src/features/planner/services/retryPolicy.ts` (`export const MAX_RETRIES = 5;`).
- Affected tests: `src/features/planner/services/retryPolicy.test.ts` and `src/features/planner/components/PlannerWorkspace.recovery.test.tsx`.

---

## F. 15 Likely Technical Q&As

1. **Why not use React Query's built-in `retry`?** Assessment requires learner-initiated, visible, bounded retries (`MAX_RETRIES = 3`) and `Retry-After` enforcement.
2. **Why `AbortController` AND `requestSeq`?** `AbortController` cancels transport when supported, while `requestSeq` guarantees late-settling promises can never mutate state even if abort races with resolution.
3. **Why not optimistic updates for session completion?** Assessment requires confirmed-state-first updates: failed saves must never inflate progress.
4. **How do you prevent duplicate plans on `lostResponse`?** `resolveIntent` keeps the same `OperationId` across retries of the same payload; `MockServer` replays the stored `OperationRecord`.
5. **What if the same `OperationId` is sent with a different payload?** `MockServer.checkOperation` detects `record.payloadKey !== payloadKey` and returns HTTP `409 operationPayloadMismatch`.
6. **How is `Asia/Kolkata` guaranteed without OS clock drift?** `VITE_DEMO_DATE` injects today's date (`2026-12-07`), and `lib/istTime.ts` formats all session instants in `+05:30` (`Asia/Kolkata`).
7. **How is `formStorage` separated from `confirmedPlanStorage`?** `biki.planner.form.v1` stores raw editable drafts; `biki.planner.confirmedPlanId.v1` stores only the confirmed plan ID, which is re-fetched and re-validated via `getPlan`.
8. **What happens if `localStorage` has corrupt JSON?** Zod readers (`readFormDraftWithStatus`, `readConfirmedPlanIdWithStatus`, `readPendingOpsWithStatus`) clear the corrupt entry and surface calm recovery notices.
9. **How is dev tooling excluded from production?** `App.tsx` gates `DevToolsPanel` behind `import.meta.env.DEV`, and `vite build` tree-shakes it out (verified by `test:e2e:prod` and `grep` on `dist/`).
10. **How do you enforce layer boundaries?** ESLint `no-restricted-imports` forbids `@/services/mock/*` and `@/dev/*` inside `features/`, `components/`, and `hooks/`.
11. **Why `role="alert"` only on the error block in `PlanRecoveryPanel`?** Scoping/separating `role="alert"` from `RecoveryActions`'s `aria-live="polite"` prevents nested live regions.
12. **Why `aria-live="off"` on `RetryCountdown`?** Prevents screen readers from announcing every second tick; only `waiting` and `available` transitions are announced politely.
13. **How are `320px` viewports protected from overflow?** `WorkspaceLayout` uses `min-w-0` on both grid columns, `Button` wraps on `< sm`, and `DevToolsPanel` wraps stats.
14. **How is `adjustWhenBehind` tested?** `PlannerWorkspace.generation.test.tsx` and `tests/e2e/planner-flow.spec.ts` (E2E 4) verify `Catch-up slot` presence vs absence.
15. **What is the single source of truth for Progress?** `deriveProgress(plan.sessions)` over the React Query `['plan', planId]` cache.
