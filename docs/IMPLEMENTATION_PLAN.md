# Implementation Plan — 10-Prompt Roadmap

**Prompts 1–6 are complete and verified; Prompts 7–10 have not started.** Stages run strictly in order; each begins by re-reading the PDF sections it covers and inspecting existing code. Requirement and state IDs refer to [ASSESSMENT_REQUIREMENTS.md](ASSESSMENT_REQUIREMENTS.md) and [STATE_MATRIX.md](STATE_MATRIX.md).

Git is handled manually by the owner after each stage. The assistant never stages, commits or pushes.

| # | Stage | Main requirements | Status |
|---|---|---|---|
| 0 | Documentation foundation | — | Done (this set of docs) |
| 1 | Project architecture and application setup | R-FRAME-01, R-ARCH-01, R-TEST-01, R-SUB-02 | COMPLETED 27 Nov 2026 (verified) |
| 2 | BIKI design research and interface implementation | R-VIS-*, R-RESP-02..05 | COMPLETED 27 Nov 2026 (verified) |
| 3 | Core functionality and validation | R-CTRL-*, R-VAL-*, SM-01..04 | COMPLETED 27 Nov 2026 (verified) |
| 4 | Typed mock API and plan generation | R-API-*, R-PLAN-*, R-SCOPE-*, SM-05..07 | COMPLETED 27 Nov 2026 (verified) |
| 5 | Session management and progress | R-COMP-*, R-PROG-*, SM-08 | COMPLETED 27 Nov 2026 (verified) |
| 6 | Error handling and retry/recovery | SM-09..12, R-SM-02 | COMPLETED 27 Nov 2026 (verified) |
| 7 | Concurrency, response validation, persistence | SM-13..15, R-API-06..07 | NOT STARTED |
| 8 | Responsive design and accessibility | R-RESP-01, R-A11Y-* | NOT STARTED |
| 9 | Automated testing and verification | R-TEST-* | NOT STARTED |
| 10 | Final audit and submission preparation | R-SUB-*, R-AI-*, R-DES-01 | NOT STARTED |

---

## Prompt 1 — Project architecture and application setup

- **Objective:** a runnable, strictly typed React + TypeScript + Tailwind skeleton with the agreed folder structure and quality scripts.
- **Scope:** Vite React-TS scaffold; Tailwind; ESLint; Vitest + RTL; `tsconfig` strict; scripts `dev`, `build`, `typecheck`, `lint`, `test`; folder skeleton from TECHNICAL_ARCHITECTURE §3; root `README.md` setup section. *(Changed during Prompt 1: Playwright and `test:e2e` moved to Prompt 9 and `ClockProvider` to Prompt 3, so no unused dependencies or stubs are added early — DECISIONS D-22.)*
- **Expected output:** app renders a placeholder workspace shell; lockfile committed by owner.
- **Dependencies:** Prompt 0 docs; approval of DECISIONS D-05..D-08 (tooling).
- **Requirements covered:** R-FRAME-01, R-ARCH-01 (structure), R-TEST-01 (scripts exist), R-SUB-02 (lockfile, README).
- **Acceptance criteria:** `npm install`, `npm run dev`, `typecheck`, `lint`, `test` (one smoke test), `build` all succeed; no unnecessary dependencies.
- **Verification:** run each command and paste outcomes into the stage summary; open the dev server in a browser.
- **Result (27 Nov 2026):** `npm install` OK (0 vulnerabilities); `npm run typecheck`, `lint`, `test` (1 file, 2 tests), `build` all exit 0; `format:check` clean; dev server on http://localhost:5173 rendered the shell (cream background, ink text, Inter stack) with no console errors. Outstanding: npm blocked the optional `fsevents` install script (harmless; see stage summary).

## Prompt 2 — BIKI design research and interface implementation

- **Objective:** BIKI-faithful tokens, primitives and a static workspace layout.
- **Scope:** visual re-inspection of https://mybiki.in/ and `#teachers` (screenshots kept out of repo or under `design/reference/` if licence-appropriate); Tailwind theme tokens; self-hosted Inter; UI primitives (Button, Card, Field, chips, Switch, Badge, Alert); static ConfigPanel / PlanBoard / ProgressSummary with synthetic placeholder data; dev-only area styling.
- **Expected output:** static workspace at 1440/768/390 matching DESIGN_SYSTEM.md.
- **Dependencies:** Prompt 1.
- **Requirements:** R-VIS-01..09, R-RESP-02..05, R-A11Y-06/07 (baseline).
- **Acceptance:** tokens only (no ad-hoc hex in components); control heights aligned at 44px; contrast rules respected; adaptations logged.
- **Verification:** browser check at three widths; contrast spot checks; update DESIGN_SYSTEM.md with confirmed values.
- **Result (27 Nov 2026):** Live research of mybiki.in, `#teachers` and `#planner` (screenshots and computed styles), recorded in [DESIGN_REFERENCE.md](DESIGN_REFERENCE.md). The PDF has no embedded reference screenshots, only the AIRMAN logo. Implemented tokens, Inter Variable (self-hosted), UI primitives, header, three-area workspace, plan and progress state components, and a dev-only UI-state preview (`?preview=<id>`). Browser-checked at 1440/768/390: no horizontal overflow, smallest text 12px (eyebrows only), keyboard pass OK, no console errors. The production build excludes the dev preview. `typecheck`, `lint`, `test` (6 files / 28 tests), `build` and `format:check` exited 0. Dependencies added: `lucide-react`, `@fontsource-variable/inter` (D-25, D-12). *Docs note:* this result and the Prompt 2 rows in DECISIONS/AI_USAGE/TECHNICAL_ARCHITECTURE were written during Prompt 3, because the Prompt 2 session ended before its doc pass.

## Prompt 3 — Study Planner core functionality and validation

- **Objective:** working form with validation and the replanning switch.
- **Scope:** `features/planner/utils/validation.ts`, `formState.ts`, `usePlannerForm`, date/minutes/subjects/switch controls, inline errors, Generate enablement, selection summary, injectable demo date (`VITE_DEMO_DATE`) and calendar-date utilities.
- **Expected output:** SM-01, SM-02, SM-03a–d demonstrable; switch has visible explanation.
- **Dependencies:** Prompt 2.
- **Requirements:** R-CTRL-01..08, R-VAL-01..07, R-COMP-01 (validity part), SM-01..03.
- **Acceptance:** invalid states explain field + correction; editing one field never clears another; Generate disabled when invalid.
- **Verification:** unit tests U-FORM-*; manual keyboard pass of form.
- **Result (27 Nov 2026):** Implemented the canonical form reducer, `usePlannerForm` (validation, visible-error policy, re-validating submit boundary, in-flight duplicate guard), pure validators with what/why/how messages, calendar-date utilities with no time-zone conversion, a `DemoDateProvider` fed by `VITE_DEMO_DATE` (fallback 2026-12-07), a selection summary and a dev-stage "settings validated" notice. No API call and no plan is created. `typecheck`, `lint`, `test` (12 files / 116 tests), `build` and `format:check` exited 0. Browser (dev server, 1440 and 390): rejected 7 Dec 2026 ("can't be today"); "50" gave no error while typing and the step error after blur; "+" snapped 50→60; subjects selected with Space; Generate enabled only when valid; the notice appeared and the plan area stayed "No study plan yet"; no console errors; no overflow at 390. A build with `VITE_DEMO_DATE=2027-01-10` showed "Sun, 10 Jan 2027" and `min=2027-01-11`. Added dev dependency `@testing-library/user-event`.

## Prompt 4 — Typed mock API and study plan generation

- **Objective:** typed adapter, mock server, fixtures, scenario selector, generation flow.
- **Scope:** `api/contract.ts`, Zod schemas, adapter with timeout/abort, mock server with deterministic delays, fixtures (≤7 days, ≤12 sessions, switch variants), `useGeneratePlan`, `getPlan`, dev-only ScenarioSelector, plan rendering.
- **Expected output:** SM-04 (observable switch effect), SM-05, SM-06, SM-07.
- **Dependencies:** Prompt 3; decision D-10 (switch behaviour), D-15 (empty plan).
- **Requirements:** R-API-01..05, R-SCOPE-01..06, R-PLAN-07, R-ARCH-02, R-ARCH-05.
- **Acceptance:** components never import `mocks/`; selector absent from prod build; times shown in IST.
- **Verification:** A-API-01/02, C-GEN-01..03; build + bundle grep for selector.

- **Result (27 Nov 2026):** Built the typed adapter (timeout, abort, status mapping, Zod + integrity validation), the in-process mock backend (server with idempotent operation records and per-session versions, deterministic generator with adjustable/fixed fixtures, validated localStorage persistence) and 11 dev scenarios with a dev-only selector. Added React Query (`useStudyPlan`) and connected Generate → API → confirmed plan → plan/progress UI. `typecheck`, `lint`, `test` (22 files / 214 tests), `build` and `format:check` exited 0. Browser (dev, 1440/390): slow → loading → 12-session plan (Mathematics + English only, 2 h of 2 h per day, 3 catch-up slots); switch off → fixed, 0 catch-up; timeout/offline/503/429/malformed/over-capacity → alert with the previous plan identical; empty → status panel; duplicate delivery → plans +1, replays +1; reused id with changed payload → 409; reload restored the plan; no console errors; no overflow at 390. Production preview: no dev panel, and a stored 503 scenario was ignored (generation succeeded). Dependencies: `zod`, `@tanstack/react-query`.

## Prompt 5 — Session management and progress calculations

- **Objective:** reversible completion and truthful summary.
- **Scope:** `setSessionCompletion` with `expectedVersion` + `operationId`, `useSetSessionCompletion`, optimistic overlay, `deriveProgress`, ProgressSummary states (unavailable / empty / ready).
- **Expected output:** SM-08a–c, PS-01..04.
- **Dependencies:** Prompt 4.
- **Requirements:** R-COMP-02..03, R-PROG-01..04, R-ARCH-04.
- **Acceptance:** no stored counters; true/false contribute exactly once; zero vs unavailable distinguishable.
- **Verification:** U-PROG-*, C-COMP-01..03, C-COMP-05.

- **Result (27 Nov 2026):** Added `useSessionCompletion` (confirmed-state-first: the cache updates only from the authoritative response; per-session in-flight guard; session-scoped `expectedVersion`; operation-id intents; 409 → refetch), `applyCompletion`, progress with `percentComplete` and `loading` state, action-named completion buttons with Saving/Saved/failure feedback and live announcements, and a `completionFails` dev scenario. `typecheck`, `lint`, `build` and `format:check` exit 0; `npm test` 24 files / **237 passed** (run three times in a row). Browser (dev, 1440/390): complete → "Saving…" with no optimistic change → Completed, 0→45 min, 1 of 6; reverse → back to 0; under `completionFails`, both a completion and a reversal showed "Not saved…" with totals unchanged (45 min / 1 of 6); Enter on a focused button completed a session; an empty result kept the previous plan's progress; 44px buttons and no overflow at 390; no console errors. Fixed a test-only leak: a generation still in flight after a test ended wrote the confirmed id into the next test's storage (late-response handling is Prompt 7).

## Prompt 6 — Error handling and retry/recovery

- **Objective:** every failure has a useful message, preserved state and bounded recovery.
- **Scope:** `ApiError` normalisation, ErrorBanner, retry policy (documented bound), 429 countdown, offline detection, completion rollback, ErrorBoundary.
- **Expected output:** SM-09, SM-10a–d, SM-11, SM-12a–e (UI side).
- **Dependencies:** Prompts 4–5.
- **Requirements:** R-COMP-04..05, R-PLAN-06, R-SM-02, R-CTRL-06.
- **Acceptance:** previous confirmed plan always retained on failure; Retry bounded and documented; no rapid requests on 429.
- **Verification:** C-GEN-04..06, C-GEN-09, C-COMP-04, U-RETRY-*.

- **Result (27 Nov 2026):**
  - **Recovery:** pure retry policy (classification, ≤3 retries per logical operation, Retry-After deadline, offline wait). Generation `retry`/`startFresh`/`blockReasonFor`; per-session completion retry; restore retry. `PlanRecoveryPanel` + `RecoveryActions` + `RetryCountdown`; rewritten error copy. New `unavailableOnce` scenario.
  - **UI refinement** (DESIGN_SYSTEM §8): session rows instead of cards, compact header/intro/progress, lighter configuration panel and states, restrained transitions.
  - **Checks:** `typecheck`, `lint`, `build` and `format:check` exit 0; `npm test` 26 files / **267 passed**.
  - **Browser (dev):** 503 → 3/2/1 retries left → stop with Generate blocked and the plan unchanged; 429 countdown sampled 10 → 1 s with Retry and Generate disabled, then enabled; timeout after 8 s with Retry; offline (with `navigator.onLine` overridden) → "Waiting for connection…" → Retry after `online`; `unavailableOnce` → "Retrying (retry 1 of 3)…" → plan; failed completion → totals unchanged → "Try again" → 1 of 9.
  - **Layout:** 1440/768/390 with no overflow and 44 px mobile targets. The reduced-motion rule is present in the served CSS.
  - **Console:** a clean reload through all flows gave no errors; earlier hook-order errors came from hot-reload during editing.
  - **Production preview:** no dev tools, no console errors.
  - **Not done:** late responses, reconciliation and draft persistence are Prompt 7.

## Prompt 7 — Advanced concurrency, response validation and persistence

- **Objective:** late responses, duplicates, idempotency and reload restoration.
- **Scope:** `validatePlan` semantic checks; request sequencing + abort; payload-hash intent dedupe and operation-ID reuse; mock idempotency log + 409 conflicts; persistence keys (form, confirmed plan, pending ops) separate from mock-server state; unsynced labelling; unmount cleanup.
- **Expected output:** SM-12 (validation logic), SM-13, SM-14a–c, SM-15a–c.
- **Dependencies:** Prompt 6.
- **Requirements:** R-PLAN-01..06, R-API-06..07, R-ARCH-03.
- **Acceptance:** late response can never overwrite newer intent; lost-response retry yields exactly one plan; reload restores input + confirmed plan.
- **Verification:** U-PLAN-*, M-SRV-*, C-GEN-07/08/10, C-PERSIST-*, U-PERSIST-01.

## Prompt 8 — Responsive design and accessibility — `DONE` (2026-11-28)

- **Objective:** polished 1440/768/390 layouts and WCAG-minded interaction.
- **Scope:** layout refinement, mobile summary, focus styles, ARIA live regions, dialog/drawer (if used) with focus trap/return, reduced motion, text sizing.
- **Expected output:** responsive, keyboard-complete workspace.
- **Dependencies:** Prompts 2–7.
- **Requirements:** R-RESP-01..05, R-A11Y-01..07, R-FEAT-03.
- **Acceptance:** no horizontal scroll at 390; info text ≥ 14px; axe 0 serious/critical; full keyboard path.
- **Verification:** browser checks at three widths; axe; manual keyboard run recorded.

## Prompt 9 — Automated testing and verification — `DONE` (2026-11-28)

- **Objective:** complete the mandated test suite and quality gates.
- **Scope:** install Playwright + coverage (moved here from Prompt 1); add `test:e2e` and coverage scripts; fill gaps in TEST_PLAN.md; E2E-POS and E2E-FAIL; coverage report; build/typecheck/lint.
- **Expected output:** all TEST_PLAN results recorded from real runs.
- **Dependencies:** Prompts 1–8.
- **Requirements:** R-TEST-01..08.
- **Acceptance:** every p.5 mandatory test exists and passes; coverage ≥ 80%; static checks clean.
- **Verification:** command outputs captured; TEST_PLAN and STATE_MATRIX updated with actual results.

## Prompt 10 — Final assessment audit and submission preparation — `DONE` (2026-11-28)

- **Objective:** requirement-by-requirement audit and submission package.
- **Scope:** audit against ASSESSMENT_REQUIREMENTS; finalise submission `STATE_MATRIX.md` (actual results), `REPORT.md` (decisions, effort, gaps, next steps), `AI_USAGE.md`, root `README.md`; capture screenshots at 1440/768/390; three annotated comparisons; demo-video script and checklist; licence disclosures.
- **Expected output:** repository ready for the owner's final commit; [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md) complete except owner-only items (commit SHA, video upload, form submission).
- **Dependencies:** Prompt 9.
- **Requirements:** R-SUB-01..10, R-AI-01..04, R-DES-01..02, R-VIS-07, R-LIVE-01.
- **Acceptance:** no unverified claims; every SM row has evidence and actual result.
- **Verification:** fresh-clone install + run; checklist walk-through.
