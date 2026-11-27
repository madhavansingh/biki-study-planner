# Technical Architecture

**Status:** Toolchain and folders `VERIFIED` (Prompt 1). UI components `IMPLEMENTED` (Prompt 2, §3). Form state and validation `IMPLEMENTED + TESTED` (Prompt 3, §15). **Typed mock API, runtime validation, generator, scenarios, idempotency, persistence and server state `IMPLEMENTED + TESTED` (Prompt 4, §16). Session completion and derived progress `IMPLEMENTED + TESTED` (Prompt 5, §17). Error classification, bounded retry and Retry-After `IMPLEMENTED + TESTED` (Prompt 6, §18).** §4–§10 below are the original proposals: where they differ from §16, §16 is what was built. Late-response protection, reconciliation and draft persistence (P7) are `NOT IMPLEMENTED`.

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
├── services/api/                  types (contract), transport, adapter, schemas (Zod), planIntegrity,
│                                  errors (ApiRequestError/unwrap), ids                               [P4]
├── services/mock/                 backend, server, generator, store, scenarios, scenarioStore,
│                                  scenarioTransport, fixtures/{studyContent,scheduleFixtures}         [P4]
├── dev/DevToolsPanel.tsx          DEV ONLY: mock-API scenario selector, server stats, reset          [P4]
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

## 16. Typed mock API and server state — `IMPLEMENTED + TESTED` (Prompt 4, 27 Nov 2026)

### 16.1 Layers

```
PlannerWorkspace ── useStudyPlan (React Query) ── usePlannerApi() ── PlannerApi (adapter.ts)
                                                                          │  timeout 8 s, abort,
                                                                          │  status → ApiError,
                                                                          │  Zod parse, integrity
                                                                     Transport (transport.ts)
                                                                          │
                     createMockTransport (delays, offline, duplicate delivery, id reuse) ── DEV scenario
                                                                          │
                     createMockServer (routes, idempotency, versions) ── generator ── fixtures
                                                                          │
                     loadServerState / saveServerState (localStorage `biki.mock.server.v1`)
```

* `src/app/plannerBackend.ts` assembles the single backend instance. `AppProviders` injects `plannerBackend.api` through `PlannerApiContext`, and tests inject their own backend (`src/test/renderWithProviders.tsx`).
* ESLint `no-restricted-imports` stops `src/features`, `src/components` and `src/hooks` from importing `@/services/mock/*` or `@/dev/*`. Only `src/app` (composition) and `src/dev` (dev tools) may.

### 16.2 API contract (`services/api/types.ts`, `adapter.ts`)

| Operation | HTTP shape | Success | Typed failures |
|---|---|---|---|
| `generatePlan(input, operationId)` | `POST /plans {input, operationId}` | 201 `StudyPlan` (must echo `input`) | timeout, offline, aborted, unavailable (503), rateLimited (429 + Retry-After), conflict (409), invalidResponse, infeasiblePlan, unknown |
| `getPlan(planId)` | `GET /plans/:id` | 200 `StudyPlan` | notFound (404) + the above |
| `setSessionCompletion(sessionId, completed, expectedVersion, operationId)` | `PATCH /sessions/:id/completion` | 200 `{planId, session, planVersion}` | conflict `versionMismatch` (stale version) / `operationPayloadMismatch`, notFound, invalidResponse |

All methods resolve to `ApiResponse<T>` (`ok`/`error`) and never throw. React Query hooks convert a failure into `ApiRequestError` and back with `toApiError` (`services/api/errors.ts`).

### 16.3 Domain model changes

`StudySession` gained `kind` (`study`/`catchUp`), `title`, `objective`, `endsAt` and a per-session `version` (`expectedVersion` is session-scoped, D-32). `StudyPlan` gained `studyDays` and `replanning.mode`. Every timestamp is ISO 8601 **with an explicit offset**: the generator emits `+05:30`, and timezone-free values are rejected.

### 16.4 Runtime validation (`schemas.ts`, `planIntegrity.ts`)

1. **Zod schema** (`studyPlanSchema`): ids, version ≥ 1, `examDate` real date, `generatedAt` offset timestamp, input (30–240 step 15, unique known subjects, boolean), sessions (subject enum, kind, non-empty title/objective, offset timestamps, positive integer duration, boolean `completed`, version ≥ 1), ≤ 7 `studyDays`, ≤ 12 sessions. Failure → `invalidResponse` with up to 5 issue paths.
2. **Integrity rules** (`checkPlanIntegrity`): unique session ids; `endsAt > startsAt`; declared duration equals the timestamp span; study days unique, ascending and before the exam date; each session inside one listed study day and ending before exam-day midnight (IST); subjects ⊆ selected; no overlaps per day; per-day total ≤ `dailyMinutes`; schedule mode matches the switch; no catch-up sessions in a fixed plan. Plus `checkPlanMatchesRequest` for `generatePlan`. Failure → `infeasiblePlan` with coded issues.
3. Nothing is filtered or repaired. One violation rejects the whole response, and the confirmed plan is kept.

The same schema and rules validate plans restored from mock-server storage and plans fetched by `getPlan`.

### 16.5 Generator (`services/mock/generator.ts`)

Deterministic and not an optimiser (R-PLAN-07):

* **Study days:** from the day after the demo date up to the day before the exam, capped at 7 (D-17).
* **Sessions per day:** 12 sessions spread over the days. Each day gets at most 3, each at least 30 min, `min(3, ⌊minutes/30⌋)`, at least 1.
* **Durations:** the daily minutes are split into 15-minute blocks that sum exactly to the capacity.
* **Times:** start at 17:00 IST with a 15-minute break between sessions.
* **Content:** subjects rotate in canonical order. Titles and objectives come from generic synthetic activities (`fixtures/studyContent.ts`).
* **Switch:** `ADJUSTABLE_SCHEDULE` reserves the final study day for `catchUp` sessions when there are at least 2 days. `FIXED_SCHEDULE` fills every day with new material (`fixtures/scheduleFixtures.ts`). The note text differs too.
* Ids are `plan_NNNN` and `<planId>-d<day>s<slot>`. `generatedAt` is the demo date at 09:00 IST plus the plan sequence in minutes. No OS clock is read.

### 16.6 Scenarios (dev only)

Selected in `DevToolsPanel` (outside `<main>`, `DEV ONLY` label) and stored under `biki.mock.scenario.v1`. Production builds force `normal` (`scenariosEnabled: import.meta.env.DEV`) and drop the panel. Scenarios affect `POST /plans` only (D-36).

| Scenario | Mechanism | Client sees |
|---|---|---|
| `normal` (0.6 s) | real generation | plan |
| `slow` (3.5 s) | delay | loading, then plan |
| `emptyPlan` | stored valid plan with 0 sessions | empty-result status |
| `timeout` | server never answers | `timeout` after 8 s |
| `offline` | transport throws `NetworkError` | `offline` |
| `unavailable503` | HTTP 503 | `unavailable` |
| `rateLimited429` | HTTP 429, `Retry-After: 10` | `rateLimited` (10 s) |
| `malformed200` | 200 with missing field, timezone-free time, string duration | `invalidResponse` |
| `overCapacity` | 200, schema-valid, first day +60 min | `infeasiblePlan` |
| `duplicateReplay` | transport delivers the request twice | one plan, `replays` +1 |
| `operationConflict` | transport reuses the previous operation id | 409 `conflict` when the payload differs |

Adjustable vs fixed scheduling is selected by the learner's switch, not by a scenario (a dev override would make the switch decorative).

### 16.7 Idempotency

* **Server:** keeps operation records keyed by `generate:<id>` / `completion:<id>`, each storing `payloadKey = stableStringify(payload)` and the exact response. The same id + payload replays the stored response (no new plan, `replayCount` +1). The same id + a different payload returns 409 `operationPayloadMismatch` and nothing executes. Failure scenarios (503/429/malformed/over-capacity) are not recorded, because nothing was processed.
* **Client (`features/planner/services/operationIntent.ts`, D-34):** one operation id per logical operation, `op_<uuid>` from `crypto.randomUUID`. It is reused while the same payload is re-sent and the operation has not succeeded. A changed payload, or a new request after success, gets a new id.

### 16.8 Persistence

| Key | Owner | Content | Validation on load |
|---|---|---|---|
| `biki.mock.server.v1` | mock server | plans, operation records, plan sequence, replay count | Zod shape + integrity of every plan; anything invalid discards the whole store with a console warning |
| `biki.mock.scenario.v1` | dev tools | selected scenario | must be a known id; ignored in production |
| `biki.planner.confirmedPlanId.v1` | client | id of the last confirmed plan only | id pattern; the plan is re-fetched with `getPlan` and re-validated |

The unsynced form draft is not persisted yet (Prompt 7). It is never treated as a plan.

### 16.9 Server state on the client (`features/planner/hooks/useStudyPlan.ts`)

* React Query defaults (`app/queryClient.ts`): no automatic retries, no window-focus or reconnect refetch, `staleTime: Infinity`.
* `useQuery(['plan', id])` restores the confirmed plan. `useMutation` runs generation, and only a validated plan with ≥ 1 session is written to the cache and becomes confirmed.
* An empty result or failure is shown as `activity` above the unchanged plan.
* `PlannerWorkspace` maps state → `PlanAreaView { activity, plan }` (`toPlanDisplay` groups sessions by IST day) and `ProgressView` (`deriveProgress`).

## 17. Session completion and progress — `IMPLEMENTED + TESTED` (Prompt 5, 27 Nov 2026)

### 17.1 Confirmed-state-first workflow (`features/planner/hooks/useSessionCompletion.ts`)

```
click "Mark complete"
  → guard: ignore if this session is already in flight (ref) or already in the requested state
  → read the latest confirmed session from the plan query cache (current version)
  → resolveIntent({sessionId, completed, expectedVersion}) → operation id (reused only for a retry of the same change)
  → request state: { status: 'saving' }   (button disabled + "Saving…"; confirmed status unchanged)
  → api.setSessionCompletion(id, completed, version, operationId)   (adapter validates the reply)
      success → queryClient.setQueryData(plan, applyCompletion(plan, result))  ← authoritative session + planVersion
                request: 'saved', polite announcement
      failure → cache untouched; request: 'failed' + reason (card alert); intent kept for retry
                409 versionMismatch → invalidate + refetch the plan, intent discarded
```

* **One store:** the React Query plan cache (`['plan', planId]`) is the only confirmed session state. The hook keeps a per-session `CompletionRequestState` map (`idle`/`saving`/`saved`/`failed`) for UI feedback only. It is never used for totals or status.
* **No optimistic updates:** status badges, the card colour and progress read only the confirmed session (`session.completed`).
* **Versions (D-32):** `expectedVersion` is the confirmed session's `version` at click time, read from the cache, so a second change after a confirmation uses the server-returned version (1 → 2 → 3 in tests). Nothing is incremented locally. `applyCompletion` ignores results for another plan or with an older session version.
* **Independent sessions:** the guard and request state are per session, so a pending session never blocks another.
* **While a new plan is generating** completion controls are disabled; there is nothing to complete in a plan that is about to be replaced.

### 17.2 Progress (`features/progress/utils/deriveProgress.ts`)

All figures come from the confirmed plan's `sessions` (de-duplicated by id):

| Figure | Definition |
|---|---|
| Planned minutes | Σ `durationMinutes` of all sessions |
| Completed minutes | Σ `durationMinutes` where `completed === true` |
| Remaining minutes | `max(0, planned − completed)` |
| Sessions completed / total | count with `completed === true` / count of sessions |
| Percent | `round(completed / planned × 100)`, capped at 100; 0 when planned is 0 |

`ProgressView` states: `noPlan`, `loading` (restoring a saved plan), `unavailable` (restore failed), `empty` (valid plan with zero sessions and no previous plan), `ready` (with the figures). None of the non-ready states shows numbers.

### 17.3 UI

* `SessionCompletionControl` is a `<button>` whose label names its action ("Mark complete: <title, subject, day, time>" / "Mark incomplete: …"). It is 44px tall on mobile and 36px from 640px, disabled + `aria-busy` while saving.
* `StudySessionCard` shows the confirmed status as a badge ("Completed" / "Not done yet"), "Saved" after confirmation, and a `role=alert` reason after a failure.
* `StudyPlanSection` has a visually hidden `aria-live="polite"` region for the latest result. `ProgressSummary` is also `aria-live="polite"`.

### 17.4 Dev scenario

`completionFails` (target `completion`) makes every `PATCH /sessions/:id/completion` return 503 while generation stays normal (`ScenarioConfig.target`, D-36 updated).

## 18. Error handling and bounded recovery — `IMPLEMENTED + TESTED` (Prompt 6, 27 Nov 2026)

### 18.1 Classification (`features/planner/services/retryPolicy.ts`)

| `ApiError.kind` | Recovery | UI |
|---|---|---|
| `timeout`, `unavailable` (503), `unknown` | `retry` | Retry + "N of 3 retries left" |
| `offline` | `retryWhenOnline` | Retry, or disabled "Waiting for connection…" while `navigator.onLine` is false |
| `rateLimited` (429) | `retryAfter` | Disabled "Retry in N s" countdown until `Retry-After` passes |
| `conflict` (409) | `reconcile` | Generation: "Send as a new request" (new operation id). Completion `versionMismatch`: plan refetched (§17) |
| `invalidResponse`, `infeasiblePlan`, `notFound`, `aborted` | `none` | Explanation and next step; no Retry button |

`recordFailure(previous, operationKey, error, now)` counts sends per logical operation (key = `stableStringify(payload)`) and sets `notBefore` for 429. `retryAvailability(failure, now, online)` → `available {retriesLeft}` / `waiting {until}` / `offline` / `exhausted` / `notRetryable`. Pure and unit-tested.

### 18.2 Generation (`useStudyPlan`)

* `generate(input)` (Generate plan) and `retry()` share one `send`: an in-flight ref guard; a refusal while a 429 deadline is active or when the same payload has used its retries (even from a direct form submit); operation-id reuse through `resolveIntent`; confirmed plan untouched on failure.
* `retry()` re-sends `failure.input`, the original validated request, not the current form.
* `startFresh()` (409 only) clears the intent so the re-send gets a new operation id.
* `blockReasonFor(validInput)` feeds the Generate button's disabled reason ("…generate again in N s" / "…stopped retrying").
* Restore failures (`getPlan` on load) use the same policy through `planQuery.refetch()`.
* `useNow(deadline)` re-renders every 250 ms only while a deadline is pending. Timers are cleared on unmount.

### 18.3 Completion (`useSessionCompletion`)

The same policy per session: the failed record keeps a `FailureRecord`, and `setCompletion` refuses the same change when exhausted or waiting. The row's button becomes "Try again" (aria-label "Try again: mark complete: …") or "Try again in N s". Other sessions are unaffected.

### 18.4 Presentation

* `PlanRecoveryPanel` (one panel per failure: title, cause, safety line) + `RecoveryActions` (retry/countdown/offline/exhausted/not-retryable/new request).
* `RetryCountdown` uses `role="timer"` (not announced every second). A polite live region announces only "Retry will be available after a short wait" and "Retry is available."
* Error copy (`apiErrorCopy.ts`, `completionErrorCopy.ts`) has no codes or internals.

### 18.5 Dev scenarios added

`unavailableOnce` (first send of each operation id → 503, the retry succeeds). `RETRY_AFTER_SECONDS` and the client timeout are injectable (tests use 1 s and 40 ms).

---

## 19. Prompt 7 additions (Concurrency, lost-response reconciliation & persistent recovery)

### 19.1 Late-response protection (`SM-13`)

* `useStudyPlan` maintains a monotonic `requestSeq` ref, an `activeKeyRef` (`stableStringify(input)`), and an `AbortController` ref per active generation request.
* Editing any configuration input while a generation request is in flight triggers `cancelStaleGeneration()` in `PlannerWorkspace`, which increments `requestSeq`, aborts the active `AbortController`, clears the generating state, preserves the last confirmed plan and current form draft, and surfaces a learner-facing notice.
* Calling `generate(input)` with different settings while another request is in flight supersedes and aborts the older request; same-input double-clicks remain ignored.
* Even if an aborted/superseded request settles later, `seq !== requestSeq.current` discards its response before any state, cache, or storage mutation. Unmount aborts any active request.

### 19.2 Lost-response scenarios (`SM-14b`)

* `lostResponse` (target `generate`) and `lostResponseCompletion` (target `completion`) in `scenarioTransport.ts` commit the operation on the mock server first via `server.handle(outgoing, 'normal')`, then drop the first response for that `operationId` (`await wait(null, signal)`) so the client times out.
* Retrying with the same `operationId` hits the server's idempotency log and replays the committed response without creating a duplicate plan (`replayCount` increments, `planCount` stays 1).

### 19.3 Form draft & pending completion persistence (`SM-15a`, `SM-15b`, `SM-15c`)

* `formStorage.ts` persists the raw `ConfigurationDraft` under `biki.planner.form.v1` with schema versioning (`version: 1`) and Zod validation on read (`readFormDraftWithStatus`).
* `pendingOpsStorage.ts` persists each completion operation under `biki.planner.pendingOps.v1` **before** the API call, removes it on confirmation (or on `409 versionMismatch`), and validates each entry independently on read (`readPendingOpsWithStatus`) so one corrupt entry does not wipe others.
* `useSessionCompletion` restores persisted pending ops for the active plan on load, marks unconfirmed sessions `'unsynced'` (`"Not saved"` badge in `StudySessionCard`, never counted in `deriveProgress`), and reconciles them via `setSessionCompletion` using the original `operationId` and `expectedVersion`.
* Corrupt storage entries in `biki.planner.form.v1`, `biki.planner.confirmedPlanId.v1`, or `biki.planner.pendingOps.v1` are cleared on read and surfaced as calm learner-facing recovery notices (`SM-15c`).

---

## 20. Prompt 8 additions (Accessibility, focus management & responsive polish)

* **Live-region separation:** `PlanRecoveryPanel` places `role="alert"` strictly around the error-copy container rather than wrapping `RecoveryActions`, preventing nested live regions (`aria-live="polite"` and `role="timer"`).
* **Invalid-submit focus management:** Submitting an invalid form in `PlannerWorkspace` focuses the first invalid control (`examDate`, `dailyMinutes`, or first subject checkbox) without stealing focus during typing.
* **Sticky-header scroll clearance:** `html { scroll-padding-top: 4.5rem; }` ensures keyboard focus scrolling and `#main` skip navigation clear the sticky `AppHeader`.
* **Touch targets & narrow-viewport containment:** `Button` (`size="sm"`), `DailyTimeSelector` presets, and `Switch` (`before:-inset-y-2`) meet `>= 44px` touch targets below `640px`; `WorkspaceLayout` applies `min-w-0` to both grid columns so `320px–1440px` viewports have zero horizontal overflow.
