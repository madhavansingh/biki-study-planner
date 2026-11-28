# BIKI Study Planner — Engineering Assessment Report

**Company:** AIRMAN Aeronautics Private Limited  
**Assessment:** Frontend Engineering Assessment (React, TypeScript, Tailwind CSS)  
**Demo Date:** 7 December 2026 (`VITE_DEMO_DATE=2026-12-07`)  
**Display Timezone:** `Asia/Kolkata` (IST, `+05:30`)

---

## 1. Executive Summary

BIKI Study Planner is a single-workspace frontend application enabling learners to configure exam preparation parameters, generate deterministic weekly study schedules, track reversible session completion, and recover gracefully from network or server failures. Built with React 19, TypeScript (strict mode), Vite, Tailwind CSS v4, TanStack React Query v5, Zod, and Lucide React, the application operates purely in-browser against a typed, idempotent mock API without requiring external hosting, authentication, or real student data.

---

## 2. Project Overview

The learner interacts with a single cohesive workspace comprising:
1. **Configuration Panel** — exam date, daily available time (30–240 min in 15-minute increments), subject selection (Mathematics, Science, English, History), and an explicit `Adjust future sessions when I fall behind` toggle (`true`/`false`).
2. **Compact Progress Summary** — planned, completed, and remaining minutes, completed session count, and percentage completion derived solely from confirmed session state.
3. **Study Week Plan** — day-grouped study sessions in `Asia/Kolkata` time, each with a reversible completion control (`Mark complete` / `Mark incomplete`) and per-session sync feedback.

---

## 3. Features Implemented

- **Configuration & Validation:** Strict calendar-day validation against an injectable demo date (`2026-12-07`), 15-minute step validation (`30–240`), non-empty subject enforcement, field-level inline errors that preserve other inputs, and Generate button gating.
- **Deterministic Generation & Replanning:** Bounded schedules (≤ 7 study days, ≤ 12 sessions, no overlaps, daily capacity enforced, selected subjects only, all sessions strictly before exam date). Enabling `adjustWhenBehind` reserves a final catch-up day (`Catch-up slot`); disabling it produces a fixed schedule.
- **Reversible Session Completion & Progress:** Confirmed-state-first updates with per-session `expectedVersion`, optimistic-free status badges (`Completed`, `Not done yet`, `Saving…`, `Not saved`), and canonical progress derivation.
- **Failure Recovery & Bounded Retries:** Timeout (`8s`), offline detection, HTTP `503`, HTTP `429` (`Retry-After` countdown with `role="timer"`), HTTP `409` conflict handling, malformed/infeasible response rejection, and a hard bound of `3` retries per logical operation.
- **Concurrency & Persistence:** `AbortController` + monotonic `requestSeq` late-response protection (`SM-13`), `lostResponse` idempotent replay (`SM-14b`), `localStorage` persistence for form drafts (`biki.planner.form.v1`), confirmed plan pointer (`biki.planner.confirmedPlanId.v1`), and pending completion ops (`biki.planner.pendingOps.v1`) with corrupt-data recovery notices (`SM-15a/b/c`).
- **Responsive & Accessible UI:** Tested across `320px–1440px` with zero horizontal overflow, `>= 44px` mobile touch targets, keyboard-complete navigation, and 0 `axe-core` WCAG 2.2 AA violations.

---

## 4. Technical Architecture

```mermaid
flowchart LR
  UI["PlannerWorkspace & Presentational Components"] --> Hooks["usePlannerForm / useStudyPlan / useSessionCompletion"]
  Hooks --> Storage["localStorage (form.v1, confirmedPlanId.v1, pendingOps.v1)"]
  Hooks --> RQ["React Query Cache (StudyPlan)"]
  Hooks --> Adapter["createPlannerApi (Timeout + Zod + PlanIntegrity)"]
  Adapter --> Transport["scenarioTransport (Delays + Fault Injection)"]
  Transport --> Server["MockServer (Idempotency Log + Generator)"]
```

- **Strict Layering:** Enforced by ESLint `no-restricted-imports` — `features/`, `components/`, and `hooks/` never import from `services/mock/` or `dev/`.
- **Runtime Validation:** Every API response is parsed by Zod (`studyPlanSchema`, `sessionCompletionResultSchema`) and checked by `checkPlanIntegrity` / `checkPlanMatchesRequest` before entering React Query state.
- **Idempotency:** `operationIntent.ts` reuses one `OperationId` per logical payload until settled; `MockServer` stores `(method, path, payloadKey, response)` and replays identical retries (`409` on payload mismatch).
- **Concurrency:** `useStudyPlan` pairs `AbortController` with a monotonic `requestSeq` ref; editing settings mid-flight aborts and supersedes the in-flight request so late responses never overwrite newer intent.

---

## 5. Design and User Experience

- **BIKI Reference:** Inspected `https://mybiki.in/`, `https://mybiki.in/#teachers`, and `https://mybiki.in/#planner` (27–28 Nov 2026).
- **Visual Tokens:** Warm cream `#FFFAF1` canvas, `#FBF7EE` nested surfaces, `#171A1E` ink, `#5F6874` muted text, `#DFE2DC` hairline borders, `#075ABA` primary blue action, `#127B63` green completion, and subject surface tints.
- **Primary Action Hierarchy:** `Generate plan` is the sole solid blue primary CTA; session completion uses a secondary outline button so 9–12 rows never visually compete with the primary workflow.
- **Deliberate Inline-Workspace Decision (Optional Modal/Drawer):** The assessment notes *"A responsive drawer/modal can handle secondary actions"* (p.1) and *"Dialogs need names, focus management and focus return"* (p.6). All learner configuration, plan review, completion, and error recovery actions fit clearly inside the single workspace without hiding state behind modals; therefore no modal/drawer was introduced, and conditional dialog focus rules are not applicable.
- **Deliberate Adaptations:** Replaced marketing hero scale and fake user avatar with a compact 56px sticky header (`AppHeader`), compact product heading (`WorkspaceIntro`), and scannable day-grouped session rows. See [design-comparisons/](evidence/final/design-comparisons/README.md).

---

## 6. Reliability and Error Handling

- **Timeout (`8s`) & Offline:** Preserves the last confirmed plan and offers bounded learner-initiated Retry (disabled while offline until `navigator.onLine` recovers).
- **HTTP 503 & 429:** `503` allows up to 3 retries reusing the same `OperationId`; `429` parses `Retry-After`, enforces a live countdown (`role="timer"`, `aria-live="off"`), and blocks premature Generate/Retry submissions.
- **Malformed / Over-Capacity 200:** Rejected at the adapter boundary (`invalidResponse` / `infeasiblePlan`); never mutates confirmed state; no automatic retry offered.
- **Lost Response & Pending Ops:** Server commits before transport drops the response (`lostResponse`); retrying replays the committed plan (`replayCount +1`). Pending completion ops persist in `biki.planner.pendingOps.v1` before sending, show `Not saved` if unconfirmed, and reconcile automatically on reload.

---

## 7. Testing and Verification

| Test category | Actual result |
|---|---|
| TypeScript (`npm run typecheck`) | Exit `0` (0 errors) |
| ESLint (`npm run lint`) | Exit `0` (0 errors, 0 warnings) |
| Unit & integration (`npm test`) | **32 files, 289 passed, 0 failed** |
| E2E development (`npm run test:e2e`) | **15 passed, 0 failed** (`E2E 1–14`, responsive, `axe-core`) |
| E2E production (`npm run test:e2e:prod`) | **1 passed, 0 failed** (`E2E 15` on `vite preview :4173`) |
| Statement coverage (`npm run test:coverage`) | **93.2%** |
| Branch coverage (`npm run test:coverage`) | **88.46%** |
| Function coverage (`npm run test:coverage`) | **95.73%** |
| Line coverage (`npm run test:coverage`) | **93.9%** |
| Production build (`npm run build`) | Exit `0` (built in ~313ms; zero dev tools in `dist/`) |
| Formatting (`npm run format:check`) | Exit `0` |
| Accessibility (`axe-core` WCAG 2.2 AA) | **0 violations** in Vitest & headless Chrome across 5 states |
| Responsive (`scrollWidth <= innerWidth`) | **0 overflow** across `320px, 375px, 390px, 768px, 1024px, 1280px, 1440px` |

---

## 8. Assessment Requirement Coverage

All mandatory state-matrix rows (`SM-01` through `SM-15c`) and progress distinctions (`PS-01` through `PS-04`) are implemented and verified with automated tests and browser evidence in [STATE_MATRIX.md](STATE_MATRIX.md).

---

## 9. Known Limitations

- **Physical screen-reader testing:** No physical VoiceOver or NVDA session was run in this automated environment; live-region and ARIA semantics were verified via `axe-core` and DOM tests.
- **Error-copy branch coverage:** Rare error-copy branches in `completionErrorCopy.ts` (`33.33%`) and `apiErrorCopy.ts` (`61.11%`) (such as `404` on completion) are not individually exercised in unit tests.
- **In-browser mock persistence:** Server state lives in `localStorage` (`biki.mock.server.v1`) rather than a remote database, scoped to a single browser profile.

---

## 10. Installation and Execution

```bash
npm install
npm run dev          # Development server at http://localhost:5173
npm test             # Vitest unit & integration suite
npm run test:e2e     # Playwright E2E suite (dev)
npm run build        # Production build to dist/
npm run test:e2e:prod # Playwright E2E against production preview (:4173)
```

---

## 11. AI Usage and Ownership

Development was assisted by Claude Code (Prompts 0–6), Google Antigravity (takeover audit and Prompts 7–10), and ChatGPT (planning/prompt preparation). All AI-generated code, tests, and documentation were executed and verified in the local environment. Full details, two representative prompts, independent verification records, and dependency licences are in [AI_USAGE.md](AI_USAGE.md).

---

## 12. Conclusion

BIKI Study Planner satisfies the functional, reliability, concurrency, persistence, accessibility, and responsive requirements of the AIRMAN AI Frontend Engineering Assessment and is ready for final manual review, Git commit, and submission.
