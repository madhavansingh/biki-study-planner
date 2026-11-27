# Engineering Decision Log

Statuses: `APPROVED` (fixed by the assessment or the owner), `PROPOSED` (needs validation in the named stage), `SUPERSEDED`. Add new entries at the bottom; never rewrite history — supersede instead.

| ID | Date | Decision | Status |
|---|---|---|---|
| D-01 | 2026-11-27 | Frontend-only scope | APPROVED (PDF p.1) |
| D-02 | 2026-11-27 | Synthetic data only | APPROVED (PDF p.1–2) |
| D-03 | 2026-11-27 | No paid external services | APPROVED (PDF p.1) |
| D-04 | 2026-11-27 | Typed mock API behind an adapter | APPROVED (implemented Prompt 4: in-process transport, no MSW) |
| D-05 | 2026-11-27 | Vite + React + TypeScript strict + Tailwind | APPROVED (verified Prompt 1) |
| D-06 | 2026-11-27 | TanStack React Query for server state; Zod for runtime validation | APPROVED (Prompt 4) |
| D-07 | 2026-11-27 | Vitest + RTL + Playwright; npm lockfile | Vitest + RTL + npm APPROVED (Prompt 1); Playwright PROPOSED (Prompt 9) |
| D-08 | 2026-11-27 | Separation of UI, domain logic and API | APPROVED (PDF p.5) |
| D-09 | 2026-11-27 | Duration as number input with ±15 steppers | APPROVED (implemented Prompts 2–3) |
| D-10 | 2026-11-27 | Replanning switch behaviour | APPROVED (Prompt 4): catch-up day |
| D-11 | 2026-11-27 | Scenario selector visibility | APPROVED (Prompt 4): DEV builds only |
| D-12 | 2026-11-27 | Self-host Inter | APPROVED (Prompt 2) |
| D-13 | 2026-11-27 | Primary action colour | APPROVED (Prompt 2): blue |
| D-14 | 2026-11-27 | Canonical session state; derived summaries | APPROVED (PDF p.3) |
| D-15 | 2026-11-27 | Empty successful plan handling | APPROVED (Prompt 4) |
| D-16 | 2026-11-27 | Failure recovery and data integrity | APPROVED principle; mechanics PROPOSED (Prompt 6–7) |
| D-17 | 2026-11-27 | Study-day window | APPROVED (Prompt 4) |
| D-18 | 2026-11-27 | Manual Git workflow | APPROVED (owner) |
| D-19 | 2026-11-27 | TypeScript 6.0.x, not 7.x | APPROVED (Prompt 1) |
| D-20 | 2026-11-27 | ESLint (flat, type-checked) instead of the template's oxlint | APPROVED (Prompt 1) |
| D-21 | 2026-11-27 | jsdom 29.x for tests | APPROVED (Prompt 1) |
| D-22 | 2026-11-27 | Add dependencies only in the stage that uses them | APPROVED (Prompt 1) |
| D-23 | 2026-11-27 | No router; feature-oriented folders | APPROVED (Prompt 1) |
| D-24 | 2026-11-27 | API methods return a result envelope, not exceptions | APPROVED as types (Prompt 1); behaviour PROPOSED (Prompt 4) |
| D-25 | 2026-11-27 | lucide-react for icons | APPROVED (Prompt 2) |
| D-26 | 2026-11-27 | Dev-only UI-state preview | SUPERSEDED (Prompt 4) by the scenario selector |
| D-27 | 2026-11-27 | Typographic wordmark instead of the official logo image | APPROVED (Prompt 2) |
| D-28 | 2026-11-27 | Form state: useReducer + custom hook, no form library | APPROVED (Prompt 3) |
| D-29 | 2026-11-27 | Calendar dates as `YYYY-MM-DD` strings; demo date via context | APPROVED (Prompt 3) |
| D-30 | 2026-11-27 | Error visibility: after interaction, all after submit attempt | APPROVED (Prompt 3) |
| D-31 | 2026-11-27 | Generate disabled until valid, with a written reason | APPROVED (Prompt 3) |
| D-32 | 2026-11-27 | `expectedVersion` is per session; plan has its own version | APPROVED (Prompt 4) |
| D-33 | 2026-11-27 | Two-stage response validation: Zod schema, then plan rules | APPROVED (Prompt 4) |
| D-34 | 2026-11-27 | Operation-ID strategy: one id per logical operation | APPROVED (Prompt 4) |
| D-35 | 2026-11-27 | Timeout 8 s; Retry-After fallback 30 s | APPROVED (Prompt 4) |
| D-36 | 2026-11-27 | Scenarios target one request type; no scenarios for SM-12c–e | APPROVED (Prompt 4; amended Prompt 5) |
| D-37 | 2026-11-27 | Client persists only the confirmed plan id | APPROVED (Prompt 4) |
| D-38 | 2026-11-27 | Completion is confirmed-state-first (no optimistic updates) | APPROVED (Prompt 5) |
| D-39 | 2026-11-27 | Completion control is an action button, not a checkbox | APPROVED (Prompt 5) |
| D-40 | 2026-11-27 | Stale-version conflict refetches the plan | APPROVED (Prompt 5) |
| D-41 | 2026-11-27 | Completion disabled while a new plan is generating | APPROVED (Prompt 5) |
| D-42 | 2026-11-27 | Learner-initiated retries, max 3 per logical operation, no backoff timer | APPROVED (Prompt 6) |
| D-43 | 2026-11-27 | The retry bound also blocks Generate for the same settings | APPROVED (Prompt 6) |
| D-44 | 2026-11-27 | Malformed/infeasible responses are not offered a retry | APPROVED (Prompt 6) |
| D-45 | 2026-11-27 | Sessions as rows in a day list; completion is a secondary action | APPROVED (Prompt 6) |
| D-46 | 2026-11-27 | No avatar; soft shadows; compact heading | APPROVED (Prompt 6) |

---

### D-01 Frontend-only scope — APPROVED
PDF p.1: "No backend, real AI model, authentication system or external calendar integration is required." All behaviour runs in the browser; the mock server is in-process. Hosting optional; local run must work (p.7).

### D-02 Synthetic data — APPROVED
PDF p.1, p.2: synthetic data and own assets. Fixtures use invented learner context; no real student data, no AIRMAN data.

### D-03 No paid external services — APPROVED
PDF p.1. No analytics, hosted APIs, paid fonts or SaaS. All dependencies are open-source; licences disclosed in AI_USAGE/README (p.7).

### D-04 Typed mock API — APPROVED
**Implemented (Prompt 4):** `createPlannerApi` over an HTTP-shaped `Transport`; the mock transport and server run in-process with JSON round-trips, status codes and headers. MSW was not needed. *Original text:*
Requirement (p.1, p.5): async mock via MSW or typed adapter, with `generatePlan`, `getPlan`, `setSessionCompletion`, deterministic delays, injectable failures, runtime validation, idempotent operation IDs.
**Proposed implementation:** in-process typed transport + adapter (no MSW). *Why:* fewer moving parts, no service worker in tests or preview, still HTTP-shaped (status, `Retry-After`). *Revisit if* header/status modelling becomes awkward.

### D-05 Build stack — APPROVED
Vite 8.4 + React 19.3 + TypeScript (strict plus extra flags) + Tailwind 4.3 via `@tailwindcss/vite`. Tailwind is required (p.1). *Verified 27 Nov 2026:* `npm run build`, `typecheck`, `lint`, `test` all exit 0; dev server served the shell on :5173 with tokens applied and no console errors.

### D-06 React Query + Zod — APPROVED
Added `@tanstack/react-query` 5.108 and `zod` 4.6 (both MIT) in Prompt 4. *Original text:*
React Query satisfies "React Query or equivalent" (p.5) and gives mutation state, cache and cancellation. Zod provides runtime validation + inferred types from one schema. Mutation auto-retry disabled; retry policy owned by `domain/retryPolicy.ts` so the bound is explicit and testable.

### D-07 Test tooling — Vitest/RTL/npm APPROVED; Playwright PROPOSED
Vitest shares Vite config; RTL tests behaviour not implementation; Playwright for the two E2E paths and viewport screenshots. npm + `package-lock.json` for the required lockfile.

### D-08 Separation of UI, business logic and API — APPROVED
PDF p.5. Layers: UI → hooks → domain (pure) → adapter → mock. Components never import mocks. See TECHNICAL_ARCHITECTURE §2.

### D-09 Duration control — APPROVED
A slider or select cannot produce an invalid value, but SM-03 needs a demonstrable invalid-duration state and p.3 requires explaining the correction. Use `<input type="number" min=30 max=240 step=15>` with −/+ buttons. *Alternative:* select + test-only invalid injection (rejected: hides a real validation path).

### D-10 Replanning switch behaviour — APPROVED (Prompt 4)
**Implemented:** with the switch on and at least 2 study days, the final study day is reserved for `catchUp` sessions ("Catch-up slot"), so fewer new-material sessions are scheduled. Off, every day has new material. Both record `replanning {enabled, mode, note}`, and integrity rejects catch-up sessions in a fixed plan. *Original proposal below.*
Must change "a visible mock response or scheduling outcome" (p.1) and show "visible explanation and an observable change in simulated behaviour" (p.4). Proposal: `adjustWhenBehind` is sent to `generatePlan`; fixtures return two variants:
- **true** — plan reserves a catch-up slot on the last study day and, when a session is left incomplete past its day in the simulated timeline, the response note shows it moved forward.
- **false** — no catch-up slot; incomplete past sessions remain in place, flagged "Missed".
Both variants show `replanning.note` text in the plan header. Final behaviour chosen in Prompt 4 and tested by C-TOGGLE-01/02.

### D-11 Scenario selector visibility — APPROVED
**Implemented:** `DevToolsPanel` renders only when `import.meta.env.DEV`; the backend forces `normal` in production. There is no `?devtools=1` flag; reviewers use `npm run dev`. *Original text:*
Render only in development (`import.meta.env.DEV`). Open question: the reviewer may run `npm run build && npm run preview`; if so, a `?devtools=1` URL flag could enable it. Must be visually and structurally separate from learner UI (p.5).

### D-12 Self-host Inter — APPROVED
Implemented with `@fontsource-variable/inter` (SIL OFL 1.1), imported in `src/styles/index.css`; font files are bundled, no CDN.
Live check (27 Nov 2026) found mybiki.in does not load Inter as a web font. To render Inter consistently, bundle Inter (SIL OFL 1.1) locally — no external font CDN. Licence disclosed.

### D-13 Primary action colour — APPROVED (blue)
Resolved by live research (27 Nov 2026): in the reference *teacher workspace*, the product action "Generate with AI" is blue-filled; ink fill is used for marketing CTAs. Generate plan is the only blue-filled button.
PDF p.2 names Blue `#075ABA` "Primary action/accent"; the live site's hero CTAs use Ink fill. Proposal: blue fill for Generate (follows PDF token semantics), ink for secondary emphasis. Confirm against reference in Prompt 2 and explain in REPORT.md (R-RESP-05).

### D-14 Canonical session state — APPROVED
PDF p.3: totals derived from the same canonical session state. `deriveProgress(sessions)` is the only source of summary numbers; summary distinguishes unavailable / empty / zero-completed.

### D-15 Empty successful plan — APPROVED
**Implemented as proposed:** a valid zero-session plan is shown as a status (not success, not error) and is not adopted as the confirmed plan; any previous plan stays. *Original text:*
p.4: explain the empty outcome; no false success or fabricated plan. Open: should a valid empty plan replace a previous non-empty confirmed plan? Proposal: **do not** replace — show the empty outcome as a result message and keep the prior confirmed plan visible, labelled as previous. Validate with owner.

### D-16 Failure recovery and data integrity — APPROVED principle
- Never write unvalidated data to cache or persistence.
- Failed completion saves roll back to confirmed state (R-COMP-04/05).
- Retry is bounded (proposed 3 attempts per intent, 1/2/4 s backoff; `Retry-After` overrides).
- One intent ↔ one `operationId`; server replays or returns 409.
- Late responses are aborted and ignored by sequence check.

### D-17 Study-day window — APPROVED
**Implemented as proposed** in `selectStudyDays`. *Original text:*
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

### D-32 Session-scoped `expectedVersion` — APPROVED (resolves Q5)
Each session has its own `version`, and `setSessionCompletion` compares `expectedVersion` with it, so toggling two different sessions never conflicts. The plan's `version` increments on any change and is returned as `planVersion`. A stale version returns 409 `versionMismatch` with the current session in the body. Re-setting the same value is a confirmed no-op (no version bump), so completion counts once.

### D-33 Two-stage response validation — APPROVED
Stage 1 is the Zod shape check (`invalidResponse`). Stage 2 is the plan rules that a shape cannot express (`infeasiblePlan`, coded issues). Keeping them apart gives precise error messages and lets the same rules check stored plans. The whole response is rejected on any issue; nothing is filtered or repaired.

### D-34 Operation-ID strategy — APPROVED
Ids are `op_<crypto.randomUUID()>`. An intent `{operationId, payloadKey, settled}` is reused while the learner re-sends the same payload and the operation has not succeeded, so retries after a failure or lost response replay rather than duplicate. A new payload, or a request after success, is a new operation. The form's in-flight guard prevents concurrent sends.

### D-35 Timeouts — APPROVED (resolves Q6)
The client times out after 8 s (`DEFAULT_TIMEOUT_MS`); the `slow` scenario is 3.5 s, well inside it. A 429 without a delta-seconds `Retry-After` falls back to 30 s (`FALLBACK_RETRY_AFTER_SECONDS`).

### D-36 Scenario scope — APPROVED
Scenarios apply to `POST /plans` only, so a fault scenario never blocks restoring a plan or (later) completion. Completion-failure scenarios belong to Prompts 5–6. Duplicate ids, overlaps and out-of-window plans (SM-12c–e) are covered by unit fixtures against the same validator rather than separate dev scenarios.

### D-37 Client persists only the confirmed plan id — APPROVED
The client stores `biki.planner.confirmedPlanId.v1`. The plan itself lives in mock-server storage and is re-fetched and re-validated on load, so a tampered or stale local copy can never be shown as confirmed.

### D-36 amendment (Prompt 5)
Scenarios now declare a `target` (`generate` or `completion`). `completionFails` targets completion only, so reviewers can generate a plan and then watch saves fail.

### D-38 Confirmed-state-first completion — APPROVED
The assessment allows rollback or an unsynced label (p.3). We never change confirmed state before the server confirms, so nothing ever needs rolling back: the card shows "Saving…" beside the unchanged confirmed status, and on failure the confirmed status simply remains, with a reason. Progress cannot count a failed save (R-COMP-05). Cost: about 0.6 s before a click is reflected, which the Saving state makes visible.

### D-39 Action button instead of a checkbox — APPROVED
A checkbox's checked state would have to show either the confirmed or the requested value while saving, and both mislead. A button labelled with its action ("Mark complete" / "Mark incomplete") plus a separate status badge keeps "what is true" and "what you can do" apart, and Enter/Space work natively.

### D-40 Version conflicts refetch — APPROVED
A 409 `versionMismatch` means the confirmed plan in this tab is stale. The hook invalidates the plan query and shows the server's state with an explanation, rather than retrying blindly with a newer version (the learner may no longer want the change). Fuller reconciliation is Prompt 7.

### D-41 No completion during generation — APPROVED
While `generatePlan` is pending, the visible plan may be replaced, so completion buttons are disabled until the request settles.

### D-42 Bounded, learner-initiated retries — APPROVED (supersedes the backoff proposal in TECHNICAL_ARCHITECTURE §8)
Every retry is a deliberate click (or Enter); there are no background loops, so the learner always knows a request is happening. The bound is 3 retries per logical operation (same payload, same operation id), and the count resets for a new operation. No backoff timer is added for 503/timeout: the learner paces retries and the bound limits load. 429 is the exception, where the server's `Retry-After` is enforced with a countdown.

### D-43 The bound covers Generate too — APPROVED
Otherwise pressing Generate plan with the same settings would bypass the bound. After 4 failed sends of identical settings, Generate is disabled with a reason; changing any setting is a new operation. The block lasts for the page session (a reload resets it), which is the "try again later" path.

### D-44 No retry for malformed or infeasible responses — APPROVED
Re-sending an identical request to a backend that just returned an unusable plan is unlikely to help, so the panel explains that and points to Generate later or adjusting settings. The bound still applies if the learner re-sends the same settings.

### D-45 Session rows — APPROVED
A card per session produced 9–12 heavy cards each with a solid green button, competing with Generate plan. Rows in one list per day make the week scannable (when · what · done?) and halve mobile height. Completion became a secondary outline button; the confirmed status remains text plus icon (D-39).

### D-46 Visual restraint — APPROVED
Removed the initials avatar (fake identity) and swapped the large reference shadow for the soft one on workspace cards. The heading is now product-scale and the progress block compact. BIKI identity stays: cream surfaces, Inter heavy headings with a blue phrase, blue primary action, subject tints.

### D-47 Sequence counter + AbortController for SM-13 — APPROVED
`useStudyPlan` pairs an `AbortController` with a monotonic `requestSeq` ref and `activeKeyRef`. Same-input double-clicks are ignored, while editing settings mid-flight immediately aborts and supersedes the active request so a late-arriving response can never overwrite newer intent.

### D-48 Separate versioned localStorage keys for draft and pending ops — APPROVED
Form drafts (`biki.planner.form.v1`) and pending completion operations (`biki.planner.pendingOps.v1`) are stored separately from `biki.planner.confirmedPlanId.v1` and validated with Zod on read. Corrupt entries are cleared individually where possible and surfaced as calm learner-facing notices without crashing.

### D-49 Separate `role="alert"` from `RecoveryActions` live regions — APPROVED
`PlanRecoveryPanel` scopes `role="alert"` to the error-message block so `RecoveryActions`'s polite availability announcements and `RetryCountdown` (`role="timer"`) are never nested inside an alert live region.
