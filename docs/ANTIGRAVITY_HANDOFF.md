# ANTIGRAVITY Handover Document

**Written:** 28 Nov 2026 (Antigravity audit, pre-Prompt 7)
**Purpose:** Complete technical handover to a successor AI coding agent. All details are
verified against the actual source code as of commit `1662397`.

> [!IMPORTANT]
> The source of truth for all requirements is `AIRMAN_AI_Frontend_Assessment.pdf` at the
> repo root. Never delete or move it. Never begin a stage without re-reading the relevant
> PDF section and cross-checking `docs/ASSESSMENT_REQUIREMENTS.md`.

---

## 1. Project Identity

| Field | Value |
|---|---|
| **Product** | BIKI Study Planner |
| **Company** | AIRMAN Aeronautics Private Limited |
| **Assessment** | AIRMAN AI Frontend Engineering Assessment |
| **Demo date** | 7 December 2026 (injectable via `VITE_DEMO_DATE`) |
| **Timezone** | All session times displayed in Asia/Kolkata (`+05:30`) |
| **Local time now** | 28 Nov 2026, 02:58 IST |

---

## 2. Original Assessment Overview (PDF — 7 Pages)

Located at: `AIRMAN_AI_Frontend_Assessment.pdf` (repo root, 218 KB).

| PDF Page | Content |
|---|---|
| p.1 | Scope, deliverables, prohibitions (no backend, no real auth, no paid AI, no external calendar) |
| p.2 | BIKI visual identity reference — warm cream palette, Inter typography, blue primary actions |
| p.3 | Functional requirements: form controls, session completion, progress rules, data integrity |
| p.4 | State matrix: SM-01–SM-15 (mandatory UI states + conditions to demonstrate) |
| p.5 | API requirements: 3 operations, operation IDs, idempotency, failure scenarios, retry bound |
| p.6 | Test plan: mandatory unit, integration and E2E tests with their expected evidence |
| p.7 | Submission checklist: files, screenshots, demo video, final commit SHA |

Key fixed facts from the PDF (do not alter):

- Subjects: Mathematics, Science, English, History
- Daily time: 30–240 min in 15-minute steps
- Max study days: 7 — Max sessions: 12
- Replanning switch label: "Adjust future sessions when I fall behind"
- Viewports required: 1440 px, 768 px, 390 px
- Demo video: under 3 minutes and 100 MB

---

## 3. Verified Completed Stages (Prompts 0–6)

| Prompt | Stage | Status (Actual) |
|---|---|---|
| 0 | Documentation foundation | **VERIFIED** — docs/ fully populated |
| 1 | Project architecture and setup | **VERIFIED** — toolchain, tsconfig, scripts, folder structure |
| 2 | BIKI design and interface | **VERIFIED** — tokens, Inter, UI primitives, workspace layout |
| 3 | Configuration and validation | **VERIFIED** — form reducer, validators, demo date provider |
| 4 | Mock API and plan generation | **VERIFIED** — adapter, server, generator, scenarios, idempotency |
| 5 | Session completion and progress | **VERIFIED** — reversible completion, `deriveProgress`, progress states |
| 6 | Error recovery and UI refinement | **VERIFIED** — retry policy, recovery panels, Retry-After countdown |

**All checks passed on 28 Nov 2026 (this audit):**

| Check | Result |
|---|---|
| `npm run typecheck` | ✅ Exit 0, no errors |
| `npm run lint` | ✅ Exit 0, zero warnings (`--max-warnings=0`) |
| `npm test` | ✅ 267 / 267 tests pass, 26 test files |
| `npm run build` | ✅ Exit 0, 427 kB JS gzip 131 kB |
| `npm run format:check` | ✅ All files match Prettier style |

---

## 4. Actual Technology Stack

| Package | Version | Purpose |
|---|---|---|
| React | 19.3.1 | UI runtime |
| TypeScript | ~6.0.3 (actual 6.0.3) | Language, strict mode |
| Vite | 8.4.0 | Build / dev server |
| `@vitejs/plugin-react` | 6.3.0 | React HMR + JSX |
| Tailwind CSS | 4.3.5 | Styling (`@tailwindcss/vite`) |
| `@tanstack/react-query` | 5.108.4 | Server state, mutation lifecycle |
| Zod | 4.6.7 | Runtime validation at API boundary |
| `lucide-react` | 1.82.0 | Icons |
| `@fontsource-variable/inter` | 5.3.0 | Self-hosted Inter Variable |
| Vitest | 5.1.2 | Unit/integration tests |
| jsdom | 29.1.1 | DOM environment for tests |
| `@testing-library/react` | 16.3.3 | Component/integration tests |
| `@testing-library/user-event` | 14.6.13 | Realistic user interactions in tests |
| `@testing-library/jest-dom` | 8.0.0 | Custom matchers |
| ESLint | 10.15.0 | Linting (flat config, type-checked) |
| `typescript-eslint` | 8.74.0 | TS-aware lint rules |
| Prettier | 3.10.1 | Formatting |

**Node requirement:** ≥ 22.12.0 (from `package.json` engines field)

**Not yet installed (Prompt 9):** `@playwright/test`, `@axe-core/playwright`, `@vitest/coverage-v8`

---

## 5. Actual Folder Architecture

```
biki-study-planner/
├── AIRMAN_AI_Frontend_Assessment.pdf   ← NEVER move/delete
├── CLAUDE.md                           ← Operating instructions for every session
├── README.md                           ← User-facing setup guide (minimal, needs Prompt 10 expansion)
├── .env.example                        ← VITE_DEMO_DATE=YYYY-MM-DD
├── package.json                        ← scripts, dependencies
├── vite.config.ts                      ← @tailwindcss/vite plugin, @/ alias
├── vitest.config.ts                    ← jsdom, @/ alias, setup file
├── tsconfig.app.json                   ← strict + noUncheckedIndexedAccess + exactOptionalPropertyTypes etc.
├── eslint.config.js                    ← flat config, strictTypeChecked, dangerouslySetInnerHTML banned
├── docs/
│   ├── README.md                       ← Doc index + status label glossary
│   ├── ASSESSMENT_REQUIREMENTS.md      ← Requirements with IDs (R-*, SM-*) cross-referenced to PDF pages
│   ├── IMPLEMENTATION_PLAN.md          ← 10-prompt roadmap with per-prompt results
│   ├── TECHNICAL_ARCHITECTURE.md       ← Layered design, all major decisions with §16-18 as-built
│   ├── DESIGN_SYSTEM.md                ← Tokens, contrast ratios, palette derivation
│   ├── DESIGN_REFERENCE.md             ← BIKI live-site observation notes
│   ├── STATE_MATRIX.md                 ← SM-01–SM-15 with statuses (working draft; submission version: Prompt 10)
│   ├── DECISIONS.md                    ← D-01–D-46 engineering decisions
│   ├── TEST_PLAN.md                    ← Test IDs with descriptions
│   ├── AI_USAGE.md                     ← AI tool disclosure (required for submission)
│   ├── SUBMISSION_CHECKLIST.md         ← Submission tasks (mostly incomplete until Prompt 10)
│   └── ANTIGRAVITY_HANDOFF.md          ← This file
├── public/                             ← .gitkeep only (no assets needed)
└── src/
    ├── main.tsx                        ← StrictMode → AppProviders → App
    ├── vite-env.d.ts                   ← Typed VITE_DEMO_DATE
    ├── app/
    │   ├── App.tsx                     ← Skip link + header; DEV: DevPreviewWorkspace; PROD: WorkspaceMain
    │   ├── WorkspaceMain.tsx           ← <main> landmark wrapping PlannerWorkspace
    │   ├── demoDate.ts                 ← Resolves VITE_DEMO_DATE once; warns + falls back on invalid
    │   ├── demoLearner.ts              ← Synthetic learner name/avatar for the header
    │   ├── plannerBackend.ts           ← Assembles the single backend instance (storage probe → MockBackend)
    │   ├── queryClient.ts              ← createQueryClient (retry: false, staleTime: Infinity)
    │   └── providers/
    │       ├── AppProviders.tsx        ← QueryClientProvider + PlannerApiContext + DemoDateProvider
    │       └── DemoDateProvider.tsx    ← Injects IsoDate into DemoDateContext
    ├── components/
    │   ├── layout/
    │   │   ├── AppHeader.tsx           ← Logo + learner greeting (presentational)
    │   │   ├── BikiWordmark.tsx        ← Typographic wordmark
    │   │   └── WorkspaceLayout.tsx     ← Responsive 3-panel grid (intro / config+summary / plan)
    │   └── ui/
    │       ├── Button.tsx              ← Variants: primary/secondary/ghost/danger; fullWidth; icon slot
    │       ├── Card.tsx                ← Polymorphic (as= prop); shadow-card; rounded-card
    │       ├── Badge.tsx               ← Chip for subject/status labels
    │       ├── Field.tsx               ← Label + input + error; fieldDescribedBy helper
    │       ├── Switch.tsx              ← Accessible custom toggle
    │       ├── Spinner.tsx             ← Animated loading indicator
    │       ├── Skeleton.tsx            ← Shimmer placeholder
    │       ├── RetryCountdown.tsx      ← role="timer"; polite live region at start/end only
    │       └── fieldDescribedBy.ts     ← Utility to build aria-describedby strings
    ├── features/
    │   ├── planner/
    │   │   ├── constants.ts            ← PLAN_LIMITS, SUBJECTS, DAILY_MINUTES bounds, TZ
    │   │   ├── fieldIds.ts             ← DOM IDs for all form fields
    │   │   ├── subjects.ts             ← SUBJECT_APPEARANCE (icon, surface class, accent)
    │   │   ├── types/
    │   │   │   ├── planner.ts          ← Domain: Subject, PlannerInput, StudySession, StudyPlan, etc.
    │   │   │   └── view.ts             ← View models: PlanAreaView, PlanActivity, CompletionRequestState, etc.
    │   │   ├── utils/
    │   │   │   ├── validation.ts       ← Pure: validateExamDate, validateDailyMinutes, validateSubjects, validatePlannerDraft
    │   │   │   ├── formState.ts        ← Reducer: plannerFormReducer, selectVisibleErrors, INITIAL_PLANNER_FORM_STATE
    │   │   │   ├── dailyMinutes.ts     ← Stepper snapping to 15-min grid
    │   │   │   ├── planView.ts         ← toPlanDisplay: groups sessions by IST day into DayPlanView[]
    │   │   │   ├── applyCompletion.ts  ← Applies confirmed completion result to the plan cache
    │   │   │   ├── apiErrorCopy.ts     ← Learner-facing error copy for generation failures
    │   │   │   └── completionErrorCopy.ts ← Learner-facing error copy for completion failures
    │   │   ├── hooks/
    │   │   │   ├── usePlannerForm.ts   ← Form state + validation + submit boundary (useReducer)
    │   │   │   ├── useStudyPlan.ts     ← React Query: generatePlan, getPlan, retry, startFresh
    │   │   │   └── useSessionCompletion.ts ← Confirmed-state-first completion; per-session retry
    │   │   ├── services/
    │   │   │   ├── confirmedPlanStorage.ts ← localStorage key `biki.planner.confirmedPlanId.v1`
    │   │   │   ├── operationIntent.ts  ← resolveIntent / settleIntent (payload-keyed operation IDs)
    │   │   │   └── retryPolicy.ts      ← recordFailure, retryAvailability, recoveryFor; MAX_RETRIES = 3
    │   │   └── components/
    │   │       ├── PlannerWorkspace.tsx        ← THE container: wires form + plan + completion + progress
    │   │       ├── ConfigurationPanel.tsx      ← Presentational form (props from usePlannerForm)
    │   │       ├── ExamDateField.tsx           ← Date input with min constraint
    │   │       ├── DailyTimeSelector.tsx       ← Stepper + presets for 30–240 in 15-min steps
    │   │       ├── SubjectSelector.tsx         ← Chip checkboxes (Math/Science/English/History)
    │   │       ├── ReplanningToggle.tsx        ← Switch with label + description
    │   │       ├── SelectionSummary.tsx        ← "Your selections" card below the form
    │   │       ├── StudyPlanSection.tsx        ← Plan area: activity overlay + ConfirmedPlan
    │   │       ├── DayGroup.tsx                ← One study day's sessions list
    │   │       ├── StudySessionCard.tsx        ← One session row: time / content / status + action
    │   │       ├── SessionCompletionControl.tsx← Action button: "Mark complete/incomplete/Try again"
    │   │       ├── PlanContextBar.tsx          ← "Exam: X · Daily: Y min · Subjects: Z" banner
    │   │       ├── PlanRecoveryPanel.tsx       ← Error recovery card (title, copy, safety line)
    │   │       ├── RecoveryActions.tsx         ← Retry/countdown/offline/exhausted/not-retryable/new-request buttons
    │   │       ├── PlanEmptyState.tsx          ← Initial "No plan yet" call-to-action
    │   │       ├── PlanLoadingState.tsx        ← Loading skeleton / compact label
    │   │       ├── PlanEmptyResultState.tsx    ← "No sessions could be scheduled" status panel
    │   │       └── WorkspaceIntro.tsx          ← Hero intro text (shown when no plan)
    │   └── progress/
    │       ├── types/progress.ts       ← ProgressView union: noPlan | loading | unavailable | empty | ready
    │       ├── utils/deriveProgress.ts ← Pure: sums from confirmed sessions; deduplicates by id
    │       └── components/
    │           ├── ProgressSummary.tsx ← Renders all 5 ProgressView states
    │           ├── ProgressStat.tsx    ← Individual stat tile
    │           └── ProgressBar.tsx     ← % bar
    ├── services/
    │   ├── api/
    │   │   ├── types.ts                ← PlannerApi interface, ApiError union, ApiResponse<T>, OperationId
    │   │   ├── adapter.ts              ← createPlannerApi: timeout/abort, Zod parse, integrity check, error map
    │   │   ├── schemas.ts              ← studyPlanSchema, sessionCompletionResultSchema, plannerInputSchema (Zod)
    │   │   ├── planIntegrity.ts        ← checkPlanIntegrity + checkPlanMatchesRequest (7 semantic rule groups)
    │   │   ├── errors.ts               ← ApiRequestError class; toApiError / unwrap helpers
    │   │   ├── ids.ts                  ← createOperationId (crypto.randomUUID), asPlanId, isValidId
    │   │   └── transport.ts            ← Transport interface, HttpRequest/Response, NetworkError
    │   └── mock/
    │       ├── backend.ts              ← createMockBackend: assembles storage+server+transport+api
    │       ├── server.ts               ← createMockServer: routing, idempotency log, plan CRUD
    │       ├── generator.ts            ← generateStudyPlan: deterministic, no OS clock
    │       ├── scenarioTransport.ts    ← createMockTransport: delays, NetworkError, duplicate delivery, op conflict
    │       ├── scenarioStore.ts        ← createScenarioStore: localStorage key `biki.mock.scenario.v1`
    │       ├── scenarios.ts            ← scenarioConfig (delayMs, target) for all 11+ scenario IDs
    │       ├── store.ts                ← loadServerState / saveServerState; `biki.mock.server.v1`; createMemoryStorage
    │       └── types.ts                ← MockServerState, OperationRecord, ScenarioId, ScenarioTarget
    │       └── fixtures/
    │           ├── studyContent.ts     ← Synthetic study titles and objectives
    │           └── scheduleFixtures.ts ← ADJUSTABLE_SCHEDULE / FIXED_SCHEDULE time-slot patterns
    ├── dev/
    │   └── DevToolsPanel.tsx           ← DEV ONLY: scenario selector + server stats + reset
    ├── hooks/
    │   ├── useDemoDate.ts              ← Reads DemoDateContext
    │   ├── useNow.ts                   ← Re-renders every 250 ms while a deadline is pending
    │   ├── useOnlineStatus.ts          ← navigator.onLine + 'online'/'offline' event listener
    │   └── usePlannerApi.ts            ← Reads PlannerApiContext (throws if not in a provider)
    ├── lib/
    │   ├── calendarDate.ts             ← ISO date helpers (no timezone conversion, string comparison)
    │   ├── istTime.ts                  ← IST-aware timestamp helpers (istDateOf, istDateTime, addMinutes, minutesBetween)
    │   ├── format.ts                   ← formatTime/formatTimeRange/formatDuration/formatLongDate (IST locale)
    │   ├── stableStringify.ts          ← Deterministic JSON for payload hashing / operation keys
    │   ├── brands.ts                   ← Brand<T, K> helper for nominal types
    │   ├── cn.ts                       ← Tiny className join utility
    │   ├── demoDateContext.ts          ← React.createContext<IsoDate>('2026-12-07')
    │   └── plannerApiContext.ts        ← React.createContext<PlannerApi> (must be provided)
    ├── types/
    │   └── common.ts                   ← Brand, IsoDate (YYYY-MM-DD), IsoDateTime (offset required), DisplayTimeZone
    ├── styles/
    │   └── index.css                   ← @fontsource-variable/inter, @import tailwindcss, @theme tokens, focus ring, reduced-motion
    └── test/
        ├── setup.ts                    ← jest-dom matchers + RTL cleanup
        ├── renderWithProviders.tsx     ← Real providers + fresh backend per test (memory storage, 0-delay)
        └── fixtures/
            └── plans.ts               ← Ready-made StudyPlan objects for unit tests
```

---

## 6. Main User Workflow (Verified)

```
1. App loads  → plannerBackend assembled (storage probe → mock backend)
               → readConfirmedPlanId() checks localStorage
               → if found: useQuery(['plan', id]) → GET /plans/:id → Zod parse + integrity → show plan

2. User fills  → ConfigurationPanel (presentational)
   the form    → usePlannerForm: draft in useReducer; validation on every render
               → visibleErrors: shown after field touch or submit attempt
               → canGenerate: form.isValid && !isSubmitting && blockReasonFor(validInput) === null

3. Generate    → form.submit() → validatePlannerDraft() → onValidSubmit(PlannerInput)
   clicked     → useStudyPlan.generate(input)
               → resolveIntent(intent, input, createId) → operationId (new or reused)
               → useMutation → api.generatePlan(input, operationId)
               → adapter: 8 s timeout, POST /plans, Zod parse, checkPlanIntegrity + checkPlanMatchesRequest
               → SUCCESS (sessions > 0): setQueryData(['plan', planId]) + writeConfirmedPlanId
               → EMPTY (sessions === 0): setEmptyResult, activity = 'emptyResult', plan unchanged
               → FAILURE: setFailure, confirmed plan UNTOUCHED, activity = 'failed' + recovery UI

4. Session     → StudySessionCard: "Mark complete" button
   completion  → useSessionCompletion.setCompletion(sessionId, true)
               → reads confirmed session version from cache
               → resolveIntent → operationId
               → api.setSessionCompletion(id, true, version, opId)
               → SUCCESS: applyCompletion → setQueryData (single source of truth)
               → FAILURE: cache untouched, request state → 'failed', retry up to 3 times
               → 409 versionMismatch: invalidateQueries → refetch plan

5. Retry       → RecoveryActions: Retry button (or countdown)
               → useStudyPlan.retry() re-sends failure.input with same operationId
               → Bounded: MAX_RETRIES = 3 (1 first send + 3 retries = 4 total sends)

6. Progress    → deriveProgress(plan.sessions): pure function, no stored counters
               → ProgressView: noPlan | loading | unavailable | empty | ready
```

---

## 7. Form State Architecture

**Hook:** `usePlannerForm` (`features/planner/hooks/usePlannerForm.ts`)  
**State:** `useReducer(plannerFormReducer, INITIAL_PLANNER_FORM_STATE)`

```ts
interface PlannerFormState {
  draft: ConfigurationDraft;    // raw strings (never cleared on invalid input)
  touched: Set<ConfigurationField>;
  submitAttempted: boolean;
  lastSubmittedInput: PlannerInput | null;
}

interface ConfigurationDraft {
  examDate: string;             // raw string from date input
  dailyMinutes: string;         // raw string (preserves "50" for step error)
  subjects: readonly Subject[];
  adjustWhenBehind: boolean;
}
```

**Validation:** `validatePlannerDraft(draft, demoDate)` → `{ ok: true, value: PlannerInput } | { ok: false, errors: ConfigurationErrors }` (pure, no React).

**Error visibility:** shown for touched fields only, OR all fields after a submit attempt (D-30).

**Demo date injection:** `VITE_DEMO_DATE` env → `resolveDemoDate()` in `app/demoDate.ts` → `DemoDateProvider` → `useDemoDate()`. Default: `2026-12-07`. Never reads `Date.now()`.

**NOT YET IMPLEMENTED (Prompt 7):** form draft persistence to `biki.planner.form.v1` localStorage key.

---

## 8. API Architecture

### Contract (`services/api/types.ts`)

```ts
interface PlannerApi {
  generatePlan(input: PlannerInput, operationId: OperationId, opts?: { signal? }): Promise<ApiResponse<StudyPlan>>;
  getPlan(planId: PlanId, opts?: { signal? }): Promise<ApiResponse<StudyPlan>>;
  setSessionCompletion(sessionId, completed, expectedVersion, operationId, opts?): Promise<ApiResponse<SessionCompletionResult>>;
}

type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: ApiError };
// Never throws; callers must handle the failure branch.

type ApiError =
  | { kind: 'timeout' }
  | { kind: 'offline' }
  | { kind: 'aborted' }
  | { kind: 'notFound'; status: 404 }
  | { kind: 'unavailable'; status: 503 }
  | { kind: 'rateLimited'; status: 429; retryAfterSeconds: number }
  | { kind: 'conflict'; status: 409; reason: 'operationPayloadMismatch' | 'versionMismatch' }
  | { kind: 'invalidResponse'; issues: readonly string[] }
  | { kind: 'infeasiblePlan'; issues: readonly PlanIssue[] }
  | { kind: 'unknown'; message: string };
```

### Adapter (`services/api/adapter.ts`)

- Client timeout: `DEFAULT_TIMEOUT_MS = 8_000`
- Fallback Retry-After: `FALLBACK_RETRY_AFTER_SECONDS = 30`
- Pipeline: `transport.send` → HTTP error mapping → Zod parse (`studyPlanSchema`) → semantic integrity check (`checkPlanIntegrity`) → returns valid domain object or typed error
- **Nothing is filtered or repaired.** One violation rejects the whole response.

### Mock Transport / Server

- **In-process** (no MSW, no service worker)
- Transport (`scenarioTransport.ts`): adds delays, NetworkError for `offline`, duplicate delivery for `duplicateReplay`, operation-id reuse for `operationConflict`
- Server (`server.ts`): routes POST/GET/PATCH, checks idempotency log, runs generator
- Scenarios stored under `biki.mock.scenario.v1`; dev-only; production forces `normal`
- Round-trips through `JSON.parse(JSON.stringify(...))` so client sees no shared references

---

## 9. Study Plan Generation

**Generator:** `services/mock/generator.ts` — `generateStudyPlan({ input, planId, today, generatedAt })`

| Rule | Implementation |
|---|---|
| Study-day window | From day after `today` through day before `examDate`, capped at 7 |
| Session count | 12 sessions distributed across days (at most 3 per day, at least 1) |
| Durations | Daily minutes split into 15-min blocks summing to `dailyMinutes` |
| Start times | 17:00 IST; 15-min break between sessions |
| IDs | `plan_NNNN`; sessions `<planId>-d<day>s<slot>` — stable, deterministic |
| Timestamps | `+05:30` explicit offset; no `Date.now()` read |
| Adjustable mode | Last study day reserved as `catchUp` sessions (requires ≥ 2 days) |
| Fixed mode | All days: `study` sessions with new material |

---

## 10. Runtime Validation (Two-Stage)

**Stage 1 — Zod schema** (`services/api/schemas.ts`): checks types, enums, offset timestamps, positive durations, ≤7 `studyDays`, ≤12 sessions. Failure → `invalidResponse`.

**Stage 2 — Semantic integrity** (`services/api/planIntegrity.ts`):
- `checkLimits`: > 7 days or > 12 sessions
- `checkUniqueIds`: duplicate session IDs
- `checkTimes`: endsAt > startsAt; declared duration = timestamp span
- `checkWindow`: days ascending and before exam date; sessions inside a listed day; no session on/after exam date
- `checkSubjects`: no unselected subjects
- `checkOverlapAndCapacity`: overlapping sessions per day; per-day total > dailyMinutes
- `checkSchedule`: replanning mode matches switch; no catchUp sessions in fixed plans
- `checkPlanMatchesRequest` (generatePlan only): echoed input must match submitted input

Failure → `infeasiblePlan`. Previous confirmed plan is **always preserved** on any failure.

---

## 11. Operation ID and Idempotency Design

**Client** (`features/planner/services/operationIntent.ts`):

```ts
interface OperationIntent {
  operationId: OperationId;   // crypto.randomUUID-based
  payloadKey: string;         // stableStringify(payload)
  settled: boolean;           // true after a success
}

resolveIntent(previous, payload, createId):
  // If previous is not settled and payloadKey matches → reuse operationId
  // Otherwise → new operationId (changed payload or previous succeeded)

settleIntent(intent): { ...intent, settled: true }
```

Used by both `useStudyPlan` and `useSessionCompletion`. Guarantees:
- Duplicate clicks → same operationId → server replays
- Retry after failure → same operationId (payload unchanged) → replay if server committed
- Changed settings → new operationId → fresh operation

**Server** (`services/mock/server.ts`):
- `operationLog: { [key: string]: OperationRecord }` persisted in `biki.mock.server.v1`
- Key = `generate:<operationId>` or `completion:<operationId>`
- Same ID + same payloadHash → replay stored response (replayCount++)
- Same ID + different payloadHash → 409 `operationPayloadMismatch` (nothing executed)
- Failure scenarios (503/429/malformed) are NOT recorded (nothing was committed)

---

## 12. Session Completion Workflow

**Hook:** `useSessionCompletion` (`features/planner/hooks/useSessionCompletion.ts`)

```
click "Mark complete"
  → guard: ignore if inFlight.has(sessionId) OR session.completed === requested
  → read confirmed session + version from queryClient cache (not stale closure)
  → resolveIntent → operationId
  → setRecord(sessionId, { status: 'saving' })   ← UI feedback only; confirmed state unchanged
  → api.setSessionCompletion(id, completed, version, operationId)
      SUCCESS → applyCompletion(plan, result) → setQueryData  ← ONLY write to cache on confirmed result
               setRecord(sessionId, { status: 'saved' })
               polite announcement
      FAILURE → cache untouched
               recordFailure → FailureRecord
               setRecord(sessionId, { status: 'failed', message, failure })
               409 versionMismatch → invalidateQueries(['plan', planId]) to refetch
```

**Key invariants:**
- Plan query cache is the single source of confirmed session state
- `CompletionRequestState` is UI-only; never contributes to progress totals
- `expectedVersion` read from cache at click time (not held in component state)
- Independent sessions: separate guards; one pending session never blocks another
- Completion disabled while `activity.kind === 'loading'` (new plan generating)

---

## 13. Progress Calculation

**Function:** `deriveProgress(sessions: readonly StudySession[]): ProgressView`  
**Location:** `features/progress/utils/deriveProgress.ts`

- De-duplicates sessions by id defensively
- Returns `{ status: 'empty' }` if no sessions
- Otherwise computes: plannedMinutes, completedMinutes, remainingMinutes, completedSessions, totalSessions, percentComplete (0–100, by minutes)
- **No stored counters anywhere** — pure function called on every render from confirmed sessions

**ProgressView states** (all distinct in UI):
- `noPlan` — no confirmed plan, no generation
- `loading` — plan restore in progress (no numbers shown)
- `unavailable` — plan restore failed
- `empty` — confirmed plan with 0 sessions
- `ready` — sessions exist (may show 0 completed)

---

## 14. Error Classification and Recovery

**Policy:** `features/planner/services/retryPolicy.ts`

| ApiError kind | Recovery action | UI |
|---|---|---|
| `timeout`, `unavailable` (503), `unknown` | `retry` | Retry button |
| `offline` | `retryWhenOnline` | Retry (disabled while offline), re-enables on `online` event |
| `rateLimited` (429) | `retryAfter` | Countdown timer; retry disabled until `Retry-After` expires |
| `conflict` (409) | `reconcile` | "Send as new request" (new operationId via `startFresh`) |
| `invalidResponse`, `infeasiblePlan`, `notFound`, `aborted` | `none` | Explanation only; no Retry button |

**`retryAvailability(failure, now, online)` → `available | waiting | offline | exhausted | notRetryable`**

---

## 15. Retry Policy

```
MAX_RETRIES = 3   (from retryPolicy.ts)

Sends per logical operation:
  - 1st send (attempt 1) → may fail
  - Retry 1 (attempt 2) → user-initiated
  - Retry 2 (attempt 3) → user-initiated
  - Retry 3 (attempt 4) → user-initiated
  After 4 total sends: exhausted; no more retries

retriesLeft shown to user = MAX_RETRIES - (attempts - 1) = 3, 2, 1, 0
```

**Key rule:** `retriesUsed = failure.attempts - 1`. Exhausted when `retriesUsed >= MAX_RETRIES`.

**Rate-limited (429):** `notBefore = now + retryAfterSeconds * 1000`. Retry disabled until `now >= notBefore`. The same 3-retry bound still applies.

**Generate block:** `blockReasonFor(validInput)` also gates the Generate button — same settings cannot be retried after exhaustion even via a fresh form submit.

**All retries are learner-initiated.** No automatic background loops. `useNow(deadline)` polls every 250 ms only while a deadline is active; all timers cleared on unmount.

---

## 16. Persistence Strategy

| localStorage Key | Owner | Content | Current Status |
|---|---|---|---|
| `biki.planner.confirmedPlanId.v1` | client | Last confirmed planId (string only) | **IMPLEMENTED** (`confirmedPlanStorage.ts`) |
| `biki.mock.server.v1` | mock server | Plans, operation log, planSeq, replayCount | **IMPLEMENTED** (`store.ts`; Zod validated on load) |
| `biki.mock.scenario.v1` | dev tools | Selected scenario ID | **IMPLEMENTED** (`scenarioStore.ts`; dev-only) |
| `biki.planner.form.v1` | client | Form draft + updatedAt | **NOT IMPLEMENTED** (Prompt 7) |
| `biki.planner.pendingOps.v1` | client | Unsynced completion intents | **NOT IMPLEMENTED** (Prompt 7) |

**Reload flow (current):** `readConfirmedPlanId()` → if found, `useQuery(['plan', id])` → `GET /plans/:id` → validated → plan restored. Form draft is NOT restored (Prompt 7).

**Corrupt data:** `loadServerState` discards the entire store with a console warning; never crashes. Missing confirmed plan shows a restore-failure UI. Invalid plan from storage is rejected by the same two-stage validation.

---

## 17. Design System

**Reference:** `docs/DESIGN_SYSTEM.md` + `src/styles/index.css`

**Core palette** (from PDF p.2 + live mybiki.in audit):

| Token | Value | Use |
|---|---|---|
| `cream` | `#fffaf1` | Page background |
| `off-white` | `#fbf7ee` | Card surface |
| `ink` | `#171a1e` | Primary text |
| `muted` | `#5f6874` | Secondary text |
| `border` | `#dfe2dc` | Dividers |
| `blue` | `#075aba` | Primary actions |
| `blue-strong` | `#054a99` | Hover / pressed |
| `danger` | `#b3261e` | Error text (6.54:1 on white) |
| `danger-soft` | `#fdecea` | Error surface |
| `warning-soft` | `#fff8e6` | Warning surface |
| `warning-ink` | `#8a5a00` | Warning text (5.59:1) |
| `mint` | `#e9f9f3` | Completed session surface |
| `sky` | `#e8f4ff` | Selected option surface |
| `green` | `#127b63` | Completion text/icons |

**Typography:** Inter Variable (self-hosted, SIL OFL 1.1). `--text-eyebrow` 12 px (uppercase labels only); body/UI minimum 14 px.

**Radius:** `--radius-control` 10 px, `--radius-card` 22 px.

**Focus:** `2px solid var(--color-blue)` on `:focus-visible`; custom `focus-ring-peer` utility for visually-hidden inputs.

**Reduced motion:** blanket `transition-duration: 0.01ms` in `prefers-reduced-motion: reduce`.

---

## 18. Current Test Infrastructure

**Test runner:** Vitest 5.1.2, jsdom 29, `@testing-library/react` + `user-event`

**Test files (26 total):**

| Layer | File | Tests |
|---|---|---|
| App shell | `src/app/App.test.tsx` | 3 |
| Form/validation | `src/features/planner/hooks/usePlannerForm.test.ts` | 8 |
| Configuration panel | `src/features/planner/components/ConfigurationPanel.test.tsx` | 7 |
| Plan generation | `src/features/planner/components/PlannerWorkspace.generation.test.tsx` | 11 |
| Session completion | `src/features/planner/components/PlannerWorkspace.completion.test.tsx` | 11 |
| Error recovery | `src/features/planner/components/PlannerWorkspace.recovery.test.tsx` | 14 |
| PlannerWorkspace misc | `src/features/planner/components/PlannerWorkspace.test.tsx` | 11 |
| Session card | `src/features/planner/components/StudySessionCard.test.tsx` | (counted in total) |
| Progress summary | `src/features/progress/components/ProgressSummary.test.tsx` | 6 |
| Progress utils | `src/features/progress/utils/deriveProgress.test.ts` | 10 |
| API adapter | `src/services/api/adapter.test.ts` | (counted) |
| Plan integrity | `src/services/api/planIntegrity.test.ts` | (counted) |
| Mock backend | `src/services/mock/backend.test.ts` | (counted) |
| Generator | `src/services/mock/generator.test.ts` | (counted) |
| Retry policy | `src/features/planner/services/retryPolicy.test.ts` | 5 groups |
| Operation intent | `src/features/planner/services/operationIntent.test.ts` | 3 |
| formState | `src/features/planner/utils/formState.test.ts` | 9 |
| validation | `src/features/planner/utils/validation.test.ts` | (counted) |
| dailyMinutes | `src/features/planner/utils/dailyMinutes.test.ts` | 4 |
| applyCompletion | `src/features/planner/utils/applyCompletion.test.ts` | 3 |
| planView | `src/features/planner/utils/planView.test.ts` | 1 |
| calendarDate | `src/lib/calendarDate.test.ts` | 18 |
| format | `src/lib/format.test.ts` | 6 |
| istTime | `src/lib/istTime.test.ts` | 5 |
| stableStringify | `src/lib/stableStringify.test.ts` | 4 |
| brands | `src/lib/brands.test.ts` | (counted) |

**Total verified on this audit: 267 / 267 tests pass.**

**Test helper:** `src/test/renderWithProviders.tsx` — real providers + real mock backend (memory storage, 0 delay, full Zod+integrity validation). Inject backend via `options.scenario`, `options.storage`, `options.timeoutMs`, `options.retryAfterSeconds`.

**NOT yet implemented (Prompt 9):** Playwright E2E, `@axe-core/playwright`, coverage reporting.

---

## 19. Current Git Status

```
Branch:         main
Remote:         origin/main
Working tree:   clean (nothing to commit)
Latest commit:  1662397  feat: implement advanced error recovery and premium UI refinement
Previous:       c7c980c  feat: implement reversible session completion and progress tracking
                b3b8415  feat: implement typed mock API and study plan generation
                c6c2f50  feat: implement study planner configuration and validation
                480b2c4  feat: implement BIKI Study Planner responsive UI
                d61050a  feat: initialize BIKI Study Planner frontend architecture
                0b22d09  docs: add project foundation and assessment documentation
```

**Git policy (NON-NEGOTIABLE):** The owner manages all Git operations manually. Never run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, `git amend`, or any variant. Only `git status`, `git log`, `git diff`, `git show`, `git branch --list` are permitted. Confirm which files changed at stage end so the owner can review and commit.

---

## 20. Existing Implementation Gaps

The following are **verified gaps** between current code and assessment requirements:

### SM-13 — Inputs change while request in-flight
**Status: NOT IMPLEMENTED**  
Current code: form remains editable during generation (correct), but there is no abort + sequence check for late responses. A response that arrives after the user edits settings will still update the confirmed plan.  
**Required:** abort previous request on input change; sequence counter to ignore stale responses; show "Settings changed — generate again" message.

### SM-14b — Lost-response scenario
**Status: PARTIAL**  
Operation-ID reuse and retry are implemented and tested. But the `lostResponse` scenario (server commits; client times out; retry with same ID replays) has no dedicated dev scenario or test demonstrating the reconciliation.

### SM-15a — Reload after editing (form draft)
**Status: PARTIAL**  
Confirmed plan restore: **IMPLEMENTED**. Form draft restore from `biki.planner.form.v1`: **NOT IMPLEMENTED**. After reload, the form resets to defaults even if the user had unsaved changes.

### SM-15b — Reload with pending completion
**Status: NOT IMPLEMENTED**  
`biki.planner.pendingOps.v1` key is documented but not implemented. Pending completion intents are lost on reload.

### SM-15c — Corrupt persisted data (learner-visible notice)
**Status: PARTIAL**  
Mock-server store corruption: handled silently (console warning). Missing confirmed plan ID: shows "We could not load your saved plan" in the UI. Learner-visible reset notice for a discarded corrupt store: not yet implemented.

### Form draft persistence
**Status: NOT IMPLEMENTED**  
`biki.planner.form.v1` localStorage key is designed (§16.8 of TECHNICAL_ARCHITECTURE.md) but `usePlannerForm` does not read or write it.

### "Unsynced changes" labelling
**Status: NOT IMPLEMENTED**  
After reload, if the form draft differs from the confirmed plan's input, the UI should label this as "unsynced changes." Not implemented.

---

## 21. Unresolved Risks and Inconsistencies

1. **Late response can overwrite the plan.** `useStudyPlan.send` has an `inFlight` guard but no sequence counter. If the user edits inputs while generating, the AbortController is not wired to abort on input change. The architectural plan (TECHNICAL_ARCHITECTURE.md §8) describes abort + sequence check but it is not in the code.

2. **`lostResponse` scenario missing.** The scenarioTransport has `operationConflict` and `duplicateReplay` but no `lostResponse` scenario (server commits, client times out). Documentation lists it as planned.

3. **`restoreAttempts` counter quirk.** `useStudyPlan` increments `restoreAttempts` on every `retryRestore` call but the `restoreFailure` FailureRecord's `operationKey` is `restore:<planId>`, not tied to `restoreAttempts`. The retry bound applies correctly, but the counter is separated from the record in a way that could diverge if planId changes.

4. **No form-draft persistence.** The assessment explicitly mentions reload-after-editing (SM-15) and recovering form input. This is a gap for Prompt 7.

5. **StudySessionCard `syncStatus: 'unsynced'`** is typed and rendered (shows "Not saved" badge in yellow) but `useSessionCompletion` never sets this state — it always sets `saving` or `failed` or `saved`. The `SessionSyncStatus` type has `'unsynced'` but `useSessionCompletion` does not use it. This badge will only appear after Prompt 7 adds persistence for pending ops.

6. **`DevPreviewWorkspace` removed.** The architecture doc mentions a `DevPreviewWorkspace` for `App.tsx` in DEV mode, but `App.tsx` only conditionally renders `DevToolsPanel`; there is no `DevPreviewWorkspace` component in the codebase. The dev tools panel is correctly rendered outside `<main>`.

---

## 22. Remaining Roadmap: Prompts 7–10

### Prompt 7 — Advanced concurrency and persistence
**Status: NOT STARTED**

Required scope (from IMPLEMENTATION_PLAN.md, TECHNICAL_ARCHITECTURE.md §8):

1. **Abort + sequence check for input changes during in-flight generation (SM-13):**
   - Abort the AbortController when the user edits inputs while generating
   - Increment a sequence ref; ignore responses with a stale sequence number
   - Show "Settings changed — generate again to use them" message
   - Files: `useStudyPlan.ts`, `PlannerWorkspace.tsx`

2. **Form draft persistence (SM-15a):**
   - Read draft from `biki.planner.form.v1` on mount; write on change (debounced)
   - On reload: restore draft into `usePlannerForm` initial state
   - Files: new `features/planner/services/formStorage.ts`, `usePlannerForm.ts`

3. **Pending completion ops persistence (SM-15b):**
   - Write pending intents to `biki.planner.pendingOps.v1` on change
   - On reload: restore pending ops; label affected sessions as "Not saved"
   - Files: new `features/planner/services/pendingOpsStorage.ts`, `useSessionCompletion.ts`

4. **Unsynced changes labelling:**
   - After reload, compare restored form draft against confirmed plan's input
   - If they differ, show "unsynced changes" indicator
   - Files: `PlannerWorkspace.tsx`, `SelectionSummary.tsx`

5. **`lostResponse` dev scenario:**
   - Server commits; transport times out; retry with same operationId → server replays
   - Files: `scenarioTransport.ts`, `scenarios.ts`, test

6. **Corrupt-data learner notice (SM-15c full):**
   - When `loadServerState` discards a corrupt store, surface a visible notice
   - Files: `backend.ts`, `DevToolsPanel.tsx` or new notice component

7. **New tests:** C-GEN-07 (late response), C-PERSIST-01/02, U-PERSIST-01

### Prompt 8 — Responsive design and accessibility
**Status: NOT STARTED**

- Comprehensive keyboard navigation audit
- Focus management (especially DevToolsPanel, error panels)
- Screen-reader feedback (ARIA live regions audit)
- Contrast verification at all viewport widths
- Responsive refinement at 1440/768/390
- Screenshots captured

### Prompt 9 — Testing and verification
**Status: NOT STARTED**

- Install `@playwright/test`, `@axe-core/playwright`, `@vitest/coverage-v8`
- Add `test:e2e` and `test:coverage` scripts
- E2E positive path: form → generate → complete → progress
- E2E failure path: timeout → retry → success
- Coverage report (target ≥ 80%)
- Final `typecheck`, `lint`, `build`, `format:check` all clean

### Prompt 10 — Final audit and submission
**Status: NOT STARTED**

- Requirement-by-requirement audit against the PDF
- Complete `docs/STATE_MATRIX.md` (actual results column)
- Write `docs/REPORT.md`
- Complete `docs/AI_USAGE.md`
- Expand `README.md` for submission
- Responsive screenshots (1440/768/390)
- Three annotated design comparisons
- Demo video planning (< 3 min, < 100 MB)
- Submission checklist walk-through
- Prepare final commit SHA (owner commits)

---

## 23. Critical Instructions for Future Development

1. **Always read the PDF section before implementing anything.** CLAUDE.md Rule 1. Cross-check `docs/ASSESSMENT_REQUIREMENTS.md` for requirement IDs.

2. **Follow the layered boundary.** UI components → feature hooks → pure domain → API adapter → mock server. `src/features` and `src/components` must never import from `src/services/mock/` or `src/dev/`. ESLint `no-restricted-imports` enforces this.

3. **Never silently ignore API failures.** Every failure must produce a typed `ApiError` and a truthful UI state. The last confirmed plan is always preserved.

4. **Confirmed state from the cache only.** `deriveProgress` and progress rendering read only from confirmed sessions in the React Query cache. UI-only `CompletionRequestState` is never used for totals.

5. **Operation IDs are payload-keyed.** Use `resolveIntent` from `operationIntent.ts` for all operations. Never create a new UUID inside a mutation function. A retry must reuse the same operationId.

6. **No OS clock in the domain or mock.** `demoDate.ts` resolves once from env; the generator uses the injected `today`. Use `istDateTime`, `istDateOf`, `addMinutes` from `lib/istTime.ts`. Never call `new Date()` or `Date.now()` in domain code.

7. **TypeScript strict mode is non-negotiable.** No `any` without written justification in `DECISIONS.md`. Every API input/output has types. `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess` are on.

8. **Tests must actually run.** Never claim tests pass without executing them. Paste the actual output. Add co-located test files for every new domain function or hook.

9. **Status labels:** `REQUIRED · PROPOSED · PENDING VERIFICATION · NOT IMPLEMENTED · VERIFIED` — keep state matrix and architecture doc in sync after each stage.

10. **Git is entirely manual.** List changed files at the end of each stage so the owner can review and commit. Never stage, commit, push, or modify history.

---

## 24. Explicit Git Policy Confirmation

**The owner (Maddy) manages all Git and GitHub operations manually.**

The AI agent must NEVER execute:
- `git add`
- `git commit`
- `git push`
- `git reset`
- `git rebase`
- `git stash`
- `git amend`
- Any command that modifies the index, history, or remote
- Any GitHub CLI or API operation that publishes changes

Permitted read-only commands: `git status`, `git log`, `git diff`, `git show`, `git branch --list`.

At the end of each stage, list the files created or modified so the owner can review them before committing.

---

*This document was created by Antigravity during the project takeover audit on 28 Nov 2026 and reflects the verified state of commit `1662397`. Update it in the same stage as any significant architectural change.*
