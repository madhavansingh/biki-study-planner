# Engineering Decision Log

Statuses: `APPROVED` (fixed by the assessment or the owner), `PROPOSED` (needs validation in the named stage), `SUPERSEDED`. Add new entries at the bottom; never rewrite history — supersede instead.

| ID | Date | Decision | Status |
|---|---|---|---|
| D-01 | 2026-11-27 | Frontend-only scope | APPROVED (PDF p.1) |
| D-02 | 2026-11-27 | Synthetic data only | APPROVED (PDF p.1–2) |
| D-03 | 2026-11-27 | No paid external services | APPROVED (PDF p.1) |
| D-04 | 2026-11-27 | Typed mock API behind an adapter | APPROVED (requirement); implementation PROPOSED |
| D-05 | 2026-11-27 | Vite + React + TypeScript strict + Tailwind | APPROVED (verified Prompt 1) |
| D-06 | 2026-11-27 | TanStack React Query for server state; Zod for runtime validation | PROPOSED (install in Prompt 4) |
| D-07 | 2026-11-27 | Vitest + RTL + Playwright; npm lockfile | Vitest + RTL + npm APPROVED (Prompt 1); Playwright PROPOSED (Prompt 9) |
| D-08 | 2026-11-27 | Separation of UI, domain logic and API | APPROVED (PDF p.5) |
| D-09 | 2026-11-27 | Duration as number input with ±15 steppers | APPROVED (implemented Prompts 2–3) |
| D-10 | 2026-11-27 | Replanning switch behaviour | PROPOSED (Prompt 4) |
| D-11 | 2026-11-27 | Scenario selector visibility | PROPOSED (Prompt 4) |
| D-12 | 2026-11-27 | Self-host Inter | APPROVED (Prompt 2) |
| D-13 | 2026-11-27 | Primary action colour | APPROVED (Prompt 2): blue |
| D-14 | 2026-11-27 | Canonical session state; derived summaries | APPROVED (PDF p.3) |
| D-15 | 2026-11-27 | Empty successful plan handling | PROPOSED (Prompt 4) |
| D-16 | 2026-11-27 | Failure recovery and data integrity | APPROVED principle; mechanics PROPOSED (Prompt 6–7) |
| D-17 | 2026-11-27 | Study-day window | PROPOSED (Prompt 3/4) |
| D-18 | 2026-11-27 | Manual Git workflow | APPROVED (owner) |
| D-19 | 2026-11-27 | TypeScript 6.0.x, not 7.x | APPROVED (Prompt 1) |
| D-20 | 2026-11-27 | ESLint (flat, type-checked) instead of the template's oxlint | APPROVED (Prompt 1) |
| D-21 | 2026-11-27 | jsdom 29.x for tests | APPROVED (Prompt 1) |
| D-22 | 2026-11-27 | Add dependencies only in the stage that uses them | APPROVED (Prompt 1) |
| D-23 | 2026-11-27 | No router; feature-oriented folders | APPROVED (Prompt 1) |
| D-24 | 2026-11-27 | API methods return a result envelope, not exceptions | APPROVED as types (Prompt 1); behaviour PROPOSED (Prompt 4) |
| D-25 | 2026-11-27 | lucide-react for icons | APPROVED (Prompt 2) |
| D-26 | 2026-11-27 | Dev-only UI-state preview | APPROVED (Prompt 2); superseded by the scenario selector in Prompt 4 |
| D-27 | 2026-11-27 | Typographic wordmark instead of the official logo image | APPROVED (Prompt 2) |
| D-28 | 2026-11-27 | Form state: useReducer + custom hook, no form library | APPROVED (Prompt 3) |
| D-29 | 2026-11-27 | Calendar dates as `YYYY-MM-DD` strings; demo date via context | APPROVED (Prompt 3) |
| D-30 | 2026-11-27 | Error visibility: after interaction, all after submit attempt | APPROVED (Prompt 3) |
| D-31 | 2026-11-27 | Generate disabled until valid, with a written reason | APPROVED (Prompt 3) |

---

### D-01 Frontend-only scope — APPROVED
PDF p.1: "No backend, real AI model, authentication system or external calendar integration is required." All behaviour runs in the browser; the mock server is in-process. Hosting optional; local run must work (p.7).

### D-02 Synthetic data — APPROVED
PDF p.1, p.2: synthetic data and own assets. Fixtures use invented learner context; no real student data, no AIRMAN data.

### D-03 No paid external services — APPROVED
PDF p.1. No analytics, hosted APIs, paid fonts or SaaS. All dependencies are open-source; licences disclosed in AI_USAGE/README (p.7).

### D-04 Typed mock API — APPROVED / PROPOSED
Requirement (p.1, p.5): async mock via MSW or typed adapter, with `generatePlan`, `getPlan`, `setSessionCompletion`, deterministic delays, injectable failures, runtime validation, idempotent operation IDs.
**Proposed implementation:** in-process typed transport + adapter (no MSW). *Why:* fewer moving parts, no service worker in tests or preview, still HTTP-shaped (status, `Retry-After`). *Revisit if* header/status modelling becomes awkward.

### D-05 Build stack — APPROVED
Vite 8.4 + React 19.3 + TypeScript (strict plus extra flags) + Tailwind 4.3 via `@tailwindcss/vite`. Tailwind is required (p.1). *Verified 27 Nov 2026:* `npm run build`, `typecheck`, `lint`, `test` all exit 0; dev server served the shell on :5173 with tokens applied and no console errors.

### D-06 React Query + Zod — PROPOSED
React Query satisfies "React Query or equivalent" (p.5) and gives mutation state, cache and cancellation. Zod provides runtime validation + inferred types from one schema. Mutation auto-retry disabled; retry policy owned by `domain/retryPolicy.ts` so the bound is explicit and testable.

### D-07 Test tooling — Vitest/RTL/npm APPROVED; Playwright PROPOSED
Vitest shares Vite config; RTL tests behaviour not implementation; Playwright for the two E2E paths and viewport screenshots. npm + `package-lock.json` for the required lockfile.

### D-08 Separation of UI, business logic and API — APPROVED
PDF p.5. Layers: UI → hooks → domain (pure) → adapter → mock. Components never import mocks. See TECHNICAL_ARCHITECTURE §2.

### D-09 Duration control — APPROVED
A slider or select cannot produce an invalid value, but SM-03 needs a demonstrable invalid-duration state and p.3 requires explaining the correction. Use `<input type="number" min=30 max=240 step=15>` with −/+ buttons. *Alternative:* select + test-only invalid injection (rejected: hides a real validation path).

### D-10 Replanning switch behaviour — PROPOSED (open question Q3)
Must change "a visible mock response or scheduling outcome" (p.1) and show "visible explanation and an observable change in simulated behaviour" (p.4). Proposal: `adjustWhenBehind` is sent to `generatePlan`; fixtures return two variants:
- **true** — plan reserves a catch-up slot on the last study day and, when a session is left incomplete past its day in the simulated timeline, the response note shows it moved forward.
- **false** — no catch-up slot; incomplete past sessions remain in place, flagged "Missed".
Both variants show `replanning.note` text in the plan header. Final behaviour chosen in Prompt 4 and tested by C-TOGGLE-01/02.

### D-11 Scenario selector visibility — PROPOSED
Render only in development (`import.meta.env.DEV`). Open question: the reviewer may run `npm run build && npm run preview`; if so, a `?devtools=1` URL flag could enable it. Must be visually and structurally separate from learner UI (p.5).

### D-12 Self-host Inter — APPROVED
Implemented with `@fontsource-variable/inter` (SIL OFL 1.1), imported in `src/styles/index.css`; font files are bundled, no CDN.
Live check (27 Nov 2026) found mybiki.in does not load Inter as a web font. To render Inter consistently, bundle Inter (SIL OFL 1.1) locally — no external font CDN. Licence disclosed.

### D-13 Primary action colour — APPROVED (blue)
Resolved by live research (27 Nov 2026): in the reference *teacher workspace*, the product action "Generate with AI" is blue-filled; ink fill is used for marketing CTAs. Generate plan is the only blue-filled button.
PDF p.2 names Blue `#075ABA` "Primary action/accent"; the live site's hero CTAs use Ink fill. Proposal: blue fill for Generate (follows PDF token semantics), ink for secondary emphasis. Confirm against reference in Prompt 2 and explain in REPORT.md (R-RESP-05).

### D-14 Canonical session state — APPROVED
PDF p.3: totals derived from the same canonical session state. `deriveProgress(sessions)` is the only source of summary numbers; summary distinguishes unavailable / empty / zero-completed.

### D-15 Empty successful plan — PROPOSED
p.4: explain the empty outcome; no false success or fabricated plan. Open: should a valid empty plan replace a previous non-empty confirmed plan? Proposal: **do not** replace — show the empty outcome as a result message and keep the prior confirmed plan visible, labelled as previous. Validate with owner.

### D-16 Failure recovery and data integrity — APPROVED principle
- Never write unvalidated data to cache or persistence.
- Failed completion saves roll back to confirmed state (R-COMP-04/05).
- Retry is bounded (proposed 3 attempts per intent, 1/2/4 s backoff; `Retry-After` overrides).
- One intent ↔ one `operationId`; server replays or returns 409.
- Late responses are aborted and ignored by sequence check.

### D-17 Study-day window — PROPOSED (open question Q1/Q2)
Proposal: study days start the day **after** the demo date (8 Dec 2026) and end the day **before** the exam date, capped at 7 days. Exam date has no upper bound in validation; the plan simply covers the next ≤7 days. Exam on 8 Dec would give zero study days → empty-plan outcome (SM-07). Confirm in Prompt 3.

### D-18 Manual Git workflow — APPROVED
The owner performs all `git add`, `commit`, `push` and GitHub operations. The assistant may only run read-only Git commands. See [CLAUDE.md](../CLAUDE.md).

### D-19 TypeScript 6.0.x — APPROVED
`create-vite@9.4.0` now defaults to TypeScript 7.0. `typescript-eslint@8.74.0` (latest) declares `typescript >=4.8.4 <6.1.0`, so TS 7 would break type-aware linting. Pinned `typescript@~6.0.3`. *Revisit* when typescript-eslint supports 7.x.

### D-20 ESLint instead of oxlint — APPROVED
The current Vite template ships oxlint. The assessment requires lint (p.5) and the owner asked for ESLint; ESLint with `typescript-eslint` `strictTypeChecked` gives type-aware rules (floating promises, unsafe `any` flow) that matter for the async API work. A `no-restricted-syntax` rule bans `dangerouslySetInnerHTML` (R-ARCH-05). Prettier owns formatting; `eslint-config-prettier` disables conflicting rules. Markdown is excluded from Prettier so hand-written docs keep their layout.

### D-21 jsdom 29.x — APPROVED
jsdom 30–31 require Node ≥ 22.22.2; this machine runs Node 22.14.0. jsdom 29.1.1 supports `^22.13.0`, installs with no engine warnings and runs the tests. `package.json` declares `engines.node >= 22.12.0` to match Vite 8.

### D-22 Stage-by-stage dependencies — APPROVED
Only packages used now are installed. React Query + Zod arrive with the API in Prompt 4, user-event with form tests in Prompt 3, coverage/Playwright/axe in Prompts 8–9. Each is justified in this log when added (CLAUDE.md rule 11).

### D-23 No router; feature-oriented folders — APPROVED
One workspace (R-FEAT-02) → no `react-router` and no `routes/` folder. Folders are grouped by feature (`features/planner`, `features/progress`) with shared `components/ui`, `services/api` and `services/mock`. See TECHNICAL_ARCHITECTURE §3.

### D-24 Result envelope — APPROVED (types)
`PlannerApi` methods resolve to `ApiResponse<T>` (`ok`/`error`) instead of rejecting, so the type system forces every caller to handle failures (CLAUDE.md rule 9). React Query hooks in Prompt 4 will unwrap the envelope into query/mutation errors in one place.

### D-25 lucide-react — APPROVED
One consistent, tree-shaken stroke icon set (ISC licence). Only imported icons are bundled. The alternative, hand-drawn SVGs, would be less consistent and more code.

### D-26 Dev-only UI-state preview — APPROVED (Prompt 2)
`src/dev/` renders the workspace with illustrative view models (`?preview=<id>`) so every presentation state can be reviewed before the API exists. It is outside `<main>`, visually marked "DEV ONLY", and excluded from production builds (verified by bundle grep). Preview data is always labelled "Design preview" / "Preview data". The Prompt 2 "form errors (illustrative)" preview was **removed in Prompt 3**, because real validation now produces those states.

### D-27 Typographic wordmark — APPROVED
The official B.I.K.I. logo is an image asset we have no permission to reuse. `BikiWordmark` renders the name in Inter 900 with coloured full stops. Replace it with the official file if AIRMAN supplies one.

### D-28 Form state without a form library — APPROVED
Four fields do not justify react-hook-form or Formik. A pure reducer (`features/planner/utils/formState.ts`) is the single canonical state. `usePlannerForm` adds validation, error visibility and the submit boundary, and both are unit-tested without the DOM.

### D-29 Calendar dates and demo date — APPROVED
Exam and demo dates stay `YYYY-MM-DD` strings (branded `IsoDate`). They are compared lexicographically and shifted with UTC arithmetic (`src/lib/calendarDate.ts`), so the machine's time zone can never move a date. `VITE_DEMO_DATE` is resolved once (`src/app/demoDate.ts`): an invalid value logs a warning and falls back to 2026-12-07. The OS clock is never consulted. Components read the date from `DemoDateContext` (`useDemoDate`), and tests inject any date with `DemoDateProvider`.

### D-30 When errors appear — APPROVED
Errors are always computed, but shown only for fields the learner has interacted with: changed (date, subjects, switch, stepper/preset) or blurred (typed minutes). After a submit attempt every error is shown. A typed duration is not judged mid-keystroke. Correcting a field removes its error immediately. This satisfies "avoid messages before interaction" without hiding errors.

### D-31 Disabled Generate with a reason — APPROVED
Per p.3, Generate is enabled only when every input is valid and nothing is submitting. Because a disabled button can't be clicked to discover problems, a sentence under it lists what is missing ("To generate your plan, choose a valid exam date and select at least one subject."), linked with `aria-describedby`. `submit()` still re-validates the current draft, so a direct handler call cannot bypass validation, and a synchronous in-flight ref blocks duplicate submits.
