# Technical Architecture

**Status:** `PROPOSED` — nothing here is implemented. Validate during Prompt 1 and update this file when decisions change. Requirement IDs refer to [ASSESSMENT_REQUIREMENTS.md](ASSESSMENT_REQUIREMENTS.md).

## 1. Architectural goals

| Goal | Drives | Requirements |
|---|---|---|
| UI never lies about server state | Canonical session state, derived summaries, explicit unsynced state | R-COMP-03..05, R-PROG-02..03 |
| A 200 is not proof of valid data | Runtime schema + semantic plan validation at the adapter boundary | R-API-05, R-PLAN-01..06, R-PLAN-08 |
| One intent → one effect | Operation IDs, request sequencing, idempotent mock server | R-API-06, SM-13, SM-14 |
| Every state reproducible | Scenario registry injected into the mock server, dev-only selector | R-SCOPE-04..06 |
| Business logic testable without React | Pure domain functions; thin hooks; presentational components | R-ARCH-01 |

## 2. Layered structure

```
┌───────────────────────────────────────────────────────────────┐
│ UI (components/, features/planner/components)                 │  presentational, Tailwind, a11y
├───────────────────────────────────────────────────────────────┤
│ Feature hooks (features/planner/hooks)                        │  React Query mutations/queries,
│   useGeneratePlan · usePlan · useSetSessionCompletion         │  request sequencing, retry policy
│   usePlannerForm · usePersistedState                          │
├───────────────────────────────────────────────────────────────┤
│ Domain (domain/)  — pure TypeScript, no React                 │  form validation, plan validation,
│   validateForm · validatePlan · deriveProgress · retryPolicy  │  progress derivation, time utils
├───────────────────────────────────────────────────────────────┤
│ API adapter (api/)                                            │  typed contract, Zod parse,
│   PlannerApi interface · createHttpLikeAdapter · errors       │  error normalisation, timeouts
├───────────────────────────────────────────────────────────────┤
│ Mock server (mocks/)                                          │  deterministic fixtures, delays,
│   mockServer · scenarios · fixtures · idempotencyStore        │  injected failures, localStorage
└───────────────────────────────────────────────────────────────┘
```

Dependencies point **downward only**. Components never import `mocks/`. The scenario selector is the only UI that talks to the mock layer, and it is excluded from production builds.

## 3. Proposed folder organisation

```
src/
  app/                 App shell, providers (QueryClient, Clock), ErrorBoundary
  components/ui/       Reusable primitives: Button, Card, Field, DateInput, NumberStepper,
                       CheckboxChip, Switch, Badge, Alert, Spinner, Dialog/Drawer
  features/planner/
    components/        ConfigPanel, PlanBoard, DayColumn, SessionCard,
                       ProgressSummary, EmptyState, ErrorBanner, RetryButton
    hooks/             usePlannerForm, useGeneratePlan, usePlan,
                       useSetSessionCompletion, usePersistence
    PlannerWorkspace.tsx
  domain/
    types.ts           Domain types (inferred from schemas where possible)
    formValidation.ts
    planValidation.ts
    progress.ts
    retryPolicy.ts
    time.ts            Demo clock, Asia/Kolkata formatting
  api/
    contract.ts        PlannerApi interface
    schemas.ts         Zod schemas for requests/responses
    errors.ts          ApiError discriminated union
    adapter.ts         Wraps transport: timeout, abort, parse, normalise
  mocks/
    server.ts          Mock implementation of the transport
    scenarios.ts       Scenario registry (one per state-matrix row)
    fixtures/          Deterministic plan fixtures
    store.ts           localStorage-backed mock-server state + idempotency log
  dev/
    ScenarioSelector.tsx   Dev-only; tree-shaken from prod
  persistence/
    formStorage.ts     Unsynced form state (separate key from mock-server state)
tests/
  unit/  component/  e2e/
```

Files target 200–400 lines; none over 800.

## 4. Data models (`PROPOSED`)

```ts
type Subject = 'Mathematics' | 'Science' | 'English' | 'History';

interface PlanInput {
  examDate: string;            // ISO date 'YYYY-MM-DD', > demo date
  dailyMinutes: number;        // 30..240, multiple of 15
  subjects: Subject[];         // length >= 1, unique
  adjustWhenBehind: boolean;   // replanning switch
}

interface StudySession {
  id: string;                  // stable, unique within plan
  subject: Subject;
  startsAt: string;            // ISO 8601 UTC instant
  durationMinutes: number;     // > 0, multiple of 15 (PROPOSED)
  completed: boolean;
}

interface StudyPlan {
  planId: string;
  version: number;             // optimistic concurrency (expectedVersion)
  input: PlanInput;            // echo of the input that produced it
  generatedAt: string;
  sessions: StudySession[];    // 0..12, across <= 7 distinct study days
  replanning: { enabled: boolean; note: string }; // visible switch outcome
}

type ApiError =
  | { kind: 'timeout' }
  | { kind: 'offline' }
  | { kind: 'unavailable'; status: 503 }
  | { kind: 'rateLimited'; status: 429; retryAfterSeconds: number }
  | { kind: 'conflict'; status: 409; reason: 'operationPayloadMismatch' | 'versionMismatch' }
  | { kind: 'invalidResponse'; issues: string[] }   // schema failure on 200
  | { kind: 'infeasiblePlan'; issues: PlanIssue[] } // semantic failure on 200
  | { kind: 'unknown'; message: string };
```

`PlanIssue` covers: duplicate session ID, overlapping sessions, daily total > `dailyMinutes`, invalid timestamp/duration, >7 days, >12 sessions, session outside the window (before demo date or on/after exam date).

## 5. API adapter boundary

```ts
interface PlannerApi {
  generatePlan(input: PlanInput, operationId: string, opts?: { signal?: AbortSignal }): Promise<StudyPlan>;
  getPlan(planId: string, opts?: { signal?: AbortSignal }): Promise<StudyPlan>;
  setSessionCompletion(sessionId: string, completed: boolean,
                       expectedVersion: number, operationId: string,
                       opts?: { signal?: AbortSignal }): Promise<{ session: StudySession; version: number }>;
}
```

The adapter is the **only** place that:

1. Applies the client timeout (`PROPOSED`: 8 s) and wires `AbortSignal`.
2. Parses responses with Zod (`unknown` in, typed out). A parse failure throws `invalidResponse` — never returns partial data.
3. Runs `validatePlan(plan, input)` for semantic checks; failure throws `infeasiblePlan`.
4. Normalises transport failures into `ApiError`.

Hooks and components therefore only ever see a **valid** `StudyPlan` or a typed `ApiError`.

## 6. Mock server and scenario fixtures

- **Transport:** a typed in-process async function set (no network) that the adapter calls. `PROPOSED` over MSW to avoid a service worker and an extra dependency; MSW remains an option if HTTP-level realism (headers like `Retry-After`) becomes awkward. The mock still models status codes and headers as data so the adapter logic is HTTP-shaped.
- **Deterministic delays:** fixed per scenario (e.g. normal 600 ms, slow 4 s, timeout = never resolves within client timeout). Tests use fake timers.
- **Scenario registry:** one scenario per state-matrix row (see [STATE_MATRIX.md](STATE_MATRIX.md)), e.g. `happy`, `slow`, `emptyPlan`, `timeout`, `offline`, `unavailable503`, `rateLimited429`, `malformed200`, `overCapacity`, `duplicateIds`, `overlap`, `completionFails`, `lostResponse`, `lateResponse`. Scenarios can be one-shot (fail once, then succeed) to demonstrate recovery.
- **Selected scenario** is stored under its own localStorage key and read by the mock server only.
- **Scenario selector UI:** rendered only when `import.meta.env.DEV` (or an explicit `?devtools=1` flag in preview builds — `PROPOSED`, see DECISIONS D-11), visually distinct (dashed border, "Developer tools — not part of the learner experience" heading), placed outside the learner's workspace landmark.

## 7. State management

| State | Owner | Notes |
|---|---|---|
| Form draft (unsynced) | `usePlannerForm` (React state) + `formStorage` | Persisted on change; never cleared by validation |
| Confirmed plan | React Query cache key `['plan', planId]` | Only written after adapter validation succeeds |
| Pending completion ops | React Query mutation state + per-session `syncStatus` | Optimistic overlay on top of confirmed plan |
| Request lifecycle | React Query mutation status + request sequence ref | See §8 |
| Scenario | `mocks/` localStorage key | Dev only |
| Demo clock | React context `ClockProvider` (default 2026-12-07, Asia/Kolkata) | Injectable in tests |

**Canonical session state:** the progress summary is a pure function `deriveProgress(sessions)` → `{ status: 'unavailable' | 'empty' | 'ready', plannedMinutes, completedMinutes, remainingMinutes, completedSessions, totalSessions }`. There are no stored counters (R-PROG-02). `'unavailable'` (no confirmed plan / load failed), `'empty'` (confirmed plan with zero sessions) and `'ready'` with `completedSessions === 0` are distinct values rendered differently (R-PROG-03).

**Truthful totals during sync:** summaries count a session as completed only when its **confirmed** state is completed. An optimistic toggle is shown on the session card with a "Saving…" badge; if the save fails, the card reverts (rollback) and a dismissible error explains it (R-COMP-04/05). `PROPOSED` choice: rollback rather than persistent "unsynced", because it keeps one source of truth; unsynced labelling is still used for the reload case (SM-15).

## 8. Request lifecycle and cancellation

**Generation**

1. On submit, compute `payloadHash = stableHash(input)`. If an operation for the same hash is pending or lost, **reuse its `operationId`**; otherwise create a new UUID (`crypto.randomUUID`).
2. Increment `requestSeq`; attach an `AbortController`.
3. Disable Generate while pending (R-COMP-01). Inputs remain editable and preserved (SM-05).
4. If the user edits inputs while in flight (SM-13): abort the controller and mark the request stale. On any settle, the handler compares its `seq` to the latest; stale results are **ignored** even if they arrive.
5. On success, write the validated plan to the cache and persistence as the new confirmed plan. On failure, keep the previous confirmed plan untouched (R-PLAN-06).
6. On unmount, abort all in-flight controllers and clear retry timers (R-ARCH-03).

**Retry policy** (`PROPOSED`, documented bound per R-SM-02)

| Error | Auto retry | Manual Retry | Bound |
|---|---|---|---|
| timeout / offline / 503 | No automatic loop; Retry button | Yes, same `operationId` | Max **3** attempts per intent (exact counting fixed in Prompt 6), backoff 1 s / 2 s / 4 s enforced by disabling Retry; then "Try again later" + guidance |
| 429 | No | Disabled until `Retry-After` elapses; countdown shown | Same 3-attempt bound |
| invalidResponse / infeasiblePlan | No | Yes (scenario may succeed on retry) | 3 |
| conflict (409) | No | Reconcile via `getPlan` or start a new intent | n/a |
| offline | Also listen for `online` event to re-enable Retry | — | 3 |

React Query's own `retry` is set to `false` for mutations so the policy lives in one tested place (`domain/retryPolicy.ts`).

## 9. Idempotency and operation IDs

- **Client:** one `operationId` per *intent* (payload hash), reused for duplicate clicks and retries after a lost response (SM-14).
- **Mock server:** keeps `operationLog: Map<operationId, { payloadHash, result }>` in localStorage. Same ID + same hash → replay stored result (no second plan). Same ID + different hash → `409 conflict` (R-API-06).
- **Lost response:** scenario `lostResponse` commits on the server but times out on the client. Retry with the same ID replays the committed plan, producing exactly one plan.
- **Completion:** `setSessionCompletion` uses its own `operationId` per toggle intent and `expectedVersion`; a stale version returns `409 versionMismatch`, after which the client refetches via `getPlan` and reconciles.

## 10. Persistence strategy

| Key (`PROPOSED`) | Content | Writer |
|---|---|---|
| `biki.planner.form.v1` | Draft `PlanInput` + `updatedAt` | Form hook (debounced) |
| `biki.planner.confirmedPlanId.v1` | Last confirmed `planId` | Generate success |
| `biki.planner.pendingOps.v1` | Unsynced completion intents | Completion hook |
| `biki.mock.server.v1` | Mock-server plans, versions, operation log | Mock server only |
| `biki.mock.scenario.v1` | Selected scenario | Scenario selector only |

All reads are schema-validated; corrupt data is discarded with a logged warning and a visible notice, never crashes the app. On reload (SM-15): restore draft input, `getPlan(confirmedPlanId)` to restore the confirmed plan, and label any pending ops / draft that differs from the plan's input as "unsynced changes". Versioned keys allow migration.

## 11. Error boundaries and recovery

- Top-level `ErrorBoundary` around the workspace with a recover action (reset query cache, keep persisted input).
- Expected API errors are **not** thrown to the boundary; they render inline `ErrorBanner` with `role="alert"`, cause-specific copy and the appropriate recovery action.
- No `dangerouslySetInnerHTML`; all generated text is rendered as React text nodes (R-ARCH-05).

## 12. Testing architecture

| Layer | Tool | Target |
|---|---|---|
| Domain unit | Vitest | `formValidation`, `planValidation`, `deriveProgress`, `retryPolicy`, `time` |
| Adapter | Vitest + mock transport | Zod rejection, timeout, abort, error normalisation, idempotency |
| Mock server | Vitest | Replay, conflict, version checks, scenario determinism |
| Components / hooks | Vitest + React Testing Library + user-event | Form errors, completion totals, rollback, late response, retry |
| E2E | Playwright | Positive path; failure → retry path; viewport screenshots |
| A11y | `@axe-core/playwright` or `vitest-axe` (`PROPOSED`) + manual keyboard pass | Labels, focus, dialogs |

Fake timers + injected clock make every test deterministic. Details in [TEST_PLAN.md](TEST_PLAN.md).

## 13. Key trade-offs

| Decision | Benefit | Cost |
|---|---|---|
| Typed in-process mock vs MSW | No service worker, simpler tests, fewer deps | Less HTTP realism; must model status/headers manually |
| Zod for runtime validation | Single schema → types + parsing, clear issue messages | ~13 kB dependency |
| Rollback over persistent unsynced for completion | Simple, truthful totals | Learner must re-toggle after a failure |
| Abort + sequence check for late responses | Belt-and-braces against SM-13 | Slightly more hook code |
| No global state library | React Query + local state suffice | Must discipline cross-component state via context |
