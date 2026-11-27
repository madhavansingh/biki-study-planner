# Technical Architecture

**Status:** Toolchain and folders `VERIFIED` (Prompt 1). UI component architecture `IMPLEMENTED` (Prompt 2, §3). Form state, validation and demo-date injection `IMPLEMENTED + TESTED` (Prompt 3, §15). Adapter, mock server, server state, concurrency and persistence (§5–§10) are still `PROPOSED` / `NOT IMPLEMENTED`. Requirement IDs refer to [ASSESSMENT_REQUIREMENTS.md](ASSESSMENT_REQUIREMENTS.md).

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
│ Domain (features/*/utils, lib/) — pure TypeScript, no React   │  form validation, plan validation,
│   validateForm · validatePlan · deriveProgress · retryPolicy  │  progress derivation, time utils
├───────────────────────────────────────────────────────────────┤
│ API adapter (services/api/)                                   │  typed contract, Zod parse,
│   PlannerApi interface · createHttpLikeAdapter · errors       │  error normalisation, timeouts
├───────────────────────────────────────────────────────────────┤
│ Mock server (services/mock/)                                  │  deterministic fixtures, delays,
│   mockServer · scenarios · fixtures · idempotencyStore        │  injected failures, localStorage
└───────────────────────────────────────────────────────────────┘
```

Dependencies point **downward only**. Components never import `services/mock/`. The scenario selector is the only UI that talks to the mock layer, and it is excluded from production builds.

## 3. Folder organisation — as implemented (Prompts 1–3)

```
src/
├── main.tsx                       Root render: StrictMode → AppProviders → App, global CSS
├── vite-env.d.ts                  Typed ImportMetaEnv (VITE_DEMO_DATE)
├── app/
│   ├── App.tsx                    Skip link, AppHeader; DEV → DevPreviewWorkspace, PROD → WorkspaceMain + PlannerWorkspace
│   ├── WorkspaceMain.tsx          The single <main> landmark
│   ├── demoDate.ts                Resolves VITE_DEMO_DATE once (warns + falls back on invalid)       [P3]
│   ├── demoLearner.ts, initialViews.ts   Synthetic header learner; first-visit view models
│   └── providers/                 AppProviders → DemoDateProvider [P3] (QueryClient arrives P4)
├── components/
│   ├── ui/                        Button, Card, Badge, IconTile, Field/FieldError, fieldDescribedBy,
│   │                              Switch, Spinner, Skeleton, StatePanel                               [P2]
│   └── layout/                    AppHeader, BikiWordmark, WorkspaceLayout                             [P2]
├── features/
│   ├── planner/
│   │   ├── constants.ts           Subjects, minute bounds, plan limits, demo date, TZ, switch label + descriptions
│   │   ├── fieldIds.ts, subjects.ts   DOM ids; subject icon/tint/accent map
│   │   ├── types/planner.ts       Domain: Subject, PlannerInput, StudySession, StudyPlan, …
│   │   ├── types/view.ts          View models: ConfigurationDraft, ConfigurationErrors/Field, PlanAreaView, …
│   │   ├── utils/validation.ts    Pure validators + validatePlannerDraft → PlannerInput                [P3]
│   │   ├── utils/formState.ts     Canonical form reducer, visible-error selector, Generate blockers    [P3]
│   │   ├── utils/dailyMinutes.ts  Stepper snapping to the 15-minute grid                               [P3]
│   │   ├── hooks/usePlannerForm.ts  Form state + validation + submit boundary                          [P3]
│   │   ├── components/            ConfigurationPanel, ExamDateField, DailyTimeSelector, SubjectSelector,
│   │   │                          ReplanningToggle, SelectionSummary [P3], ValidatedSubmissionNotice [P3],
│   │   │                          StudyPlanSection, DayGroup, StudySessionCard, SessionCompletionControl,
│   │   │                          SubjectLabel, PlanContextBar, Plan{Empty,Loading,Error,EmptyResult}State,
│   │   │                          DesignPreviewNotice, WorkspaceIntro, PlannerWorkspace
│   │   └── services/              [plan validation, retry policy — P4–P7]
│   └── progress/
│       ├── types/progress.ts      ProgressView union (noPlan / unavailable / empty / ready)             [P2]
│       ├── components/            ProgressSummary, ProgressStat, ProgressBar                           [P2]
│       └── hooks/, utils/         [deriveProgress — P5]
├── services/api/types.ts          PlannerApi contract, OperationId, ApiError, ApiResponse, RequestStatus
├── services/mock/types.ts         ScenarioId, ScenarioConfig [server, fixtures, selector — P4]
├── dev/                           DEV ONLY: DevPreviewWorkspace, DevPreviewPanel, designPreview fixtures [P2]
├── hooks/useDemoDate.ts           Reads DemoDateContext                                               [P3]
├── lib/                           cn, format (IST formatting), calendarDate [P3], demoDateContext [P3]
├── types/common.ts                Brand, IsoDate, IsoDateTime, DisplayTimeZone
├── styles/index.css               Inter import, Tailwind, @theme tokens, focus ring, reduced motion
└── test/setup.ts                  jest-dom matchers, RTL cleanup
```

**Component architecture (Prompt 2):** `PlannerWorkspace` is the only stateful container. It composes `WorkspaceLayout` (intro + three areas) and passes plain props to presentational components. Plan and progress areas render discriminated-union view models (`PlanAreaView`, `ProgressView`) with one `switch` each, so every state is explicit and testable. Components never import `services/mock/` or `dev/`.

**Deviations from the suggested layout (with reasons):**

| Suggested | Actual | Reason |
|---|---|---|
| `src/app/routes/` | Not created | The assessment asks for **one** workspace (R-FEAT-02); a router would be an unused dependency. Add only if a second view appears. |
| Top-level `domain/` (earlier proposal) | `features/*/utils` + `features/*/services` + `lib/` | Feature-oriented grouping keeps planner logic next to its components; pure modules stay React-free. |
| `mocks/` at `src/mocks` | `src/services/mock/` | Groups the fake backend with the API contract it implements; ESLint import restriction to be added in P4 so components cannot import it. |
| `test/` at repo root | `src/test/` (setup) + co-located `*.test.ts(x)` | Tests sit beside the code they cover; E2E specs will live in `e2e/` at repo root (P9). |
| `features/planner/utils/date.ts` | `src/lib/calendarDate.ts` | Calendar-date logic is not planner-specific (also used by formatting and the demo-date resolver). |

## 4. Data models (`PROPOSED`)

```ts
// Implemented as types in Prompt 1: src/features/planner/types/planner.ts, src/services/api/types.ts
type Subject = 'Mathematics' | 'Science' | 'English' | 'History';

interface PlannerInput {   // renamed from PlanInput in Prompt 1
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

**Prompt 1 change (`VERIFIED` as types only):** the implemented `PlannerApi` in `src/services/api/types.ts` returns `Promise<ApiResponse<T>>` — a `{ ok: true, data } | { ok: false, error: ApiError }` envelope — instead of throwing, so every caller must handle the failure branch explicitly (CLAUDE.md rule 9). It also adds an `aborted` error kind.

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

## 14. Toolchain — `VERIFIED` (Prompt 1, 27 Nov 2026)

Installed with npm 11.17.0 on Node 22.14.0. Exact resolved versions are in `package-lock.json`.

| Purpose | Package | Version |
|---|---|---|
| UI runtime | react, react-dom | 19.3.1 |
| Language | typescript | 6.0.3 (`~6.0.3`) |
| Build / dev server | vite | 8.4.0 |
| React plugin | @vitejs/plugin-react | 6.3.0 |
| Styling | tailwindcss, @tailwindcss/vite | 4.3.5 |
| Lint | eslint, @eslint/js | 10.15.0, 10.0.1 |
| Lint (TS) | typescript-eslint | 8.74.0 |
| Lint (React) | eslint-plugin-react-hooks, eslint-plugin-react-refresh | 7.1.1, 0.5.8 |
| Lint globals | globals | 17.14.0 |
| Format | prettier, eslint-config-prettier | 3.10.1, 10.1.9 |
| Unit/component tests | vitest | 5.1.2 |
| DOM for tests | jsdom | 29.1.1 |
| Testing utilities | @testing-library/react, @testing-library/dom, @testing-library/jest-dom | 16.3.3, 10.4.2, 8.0.0 |
| Types | @types/react, @types/react-dom, @types/node | 19.3.3, 19.3.0, 22.20.7 |

**Not installed yet (added in the stage that first uses them):** @tanstack/react-query and zod (P4), @testing-library/user-event (P3), @vitest/coverage-v8, @playwright/test and axe tooling (P8–P9). See DECISIONS D-19..D-22.

**TypeScript strictness:** `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noPropertyAccessFromIndexSignature`, `noUnusedLocals/Parameters`, `erasableSyntaxOnly`.

**ESLint:** `typescript-eslint` `strictTypeChecked` + `stylisticTypeChecked`, React Hooks, React Refresh, Prettier compatibility; `no-explicit-any` and consistent type imports are errors; `dangerouslySetInnerHTML` is banned by rule (R-ARCH-05). Lint runs with `--max-warnings=0`.

**Path alias:** `@/*` → `src/*` (tsconfig `paths` + Vite `resolve.alias`; Vitest inherits it).

**Environment variables:** only `VITE_*` variables reach client code and are public. `.env.example` documents `VITE_DEMO_DATE`; `.env` and `.env.*` are git-ignored except the example. No secrets exist or are needed.

## 15. Form state and validation — `IMPLEMENTED + TESTED` (Prompt 3, 27 Nov 2026)

```
ConfigurationPanel (presentational)
   ▲ props: draft, visibleErrors, allErrors, canGenerate, generateBlocker, handlers
PlannerWorkspace ── usePlannerForm({ demoDate: useDemoDate(), onValidSubmit })
                        │  useReducer(plannerFormReducer)      ← single canonical state
                        │  validatePlannerDraft(draft, demoDate) ← pure, unknown-typed inputs
                        │  selectVisibleErrors(state, errors)   ← touched / submitAttempted policy
                        └─ submit(): re-validate → in-flight ref guard → onValidSubmit(PlannerInput)
```

| Concern | Implementation |
|---|---|
| Canonical state | `PlannerFormState { draft: ConfigurationDraft; touched; submitAttempted; lastSubmittedInput }`. The draft keeps raw strings so invalid input is preserved, never reset (R-VAL-07). Every reducer branch returns a new object. |
| Validation | `validateExamDate`, `validateDailyMinutes`, `validateSubjects`, `validateAdjustWhenBehind` return a message or `null`. `validatePlannerDraft` aggregates them and, only when all pass, returns a normalised `PlannerInput` (number minutes, subjects in canonical order). Messages say what, why and how to fix. |
| Typed output | `PlannerInput` from `types/planner.ts` is the only thing `onValidSubmit` receives. There is no separate "validated config" type. |
| Error visibility | Errors are computed every render; shown for touched fields, or for all after a submit attempt (D-30). |
| Generate gate | `canGenerate = isValid && !isSubmitting`. `describeGenerateBlockers` explains what is missing (D-31). |
| Bypass / duplicates | `submit()` validates the current draft itself and ignores calls while `inFlight.current` is true (tested with a deferred promise). |
| Demo date | `resolveDemoDate(import.meta.env.VITE_DEMO_DATE)` → `DemoDateProvider` → `useDemoDate()`; default context value is 2026-12-07; the OS date is never read (D-29). |
| Prompt 4 hook-in | Replace `handleValidSubmit` in `PlannerWorkspace` with the `generatePlan` mutation; `lastSubmittedInput` and `ValidatedSubmissionNotice` are removed when real request states exist. |

Tests: `lib/calendarDate.test.ts`, `features/planner/utils/{validation,formState,dailyMinutes}.test.ts`, `features/planner/hooks/usePlannerForm.test.ts`, `features/planner/components/{ConfigurationPanel,PlannerWorkspace}.test.tsx`.
