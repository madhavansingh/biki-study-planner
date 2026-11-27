# Project Brief — BIKI Study Planner

| | |
|---|---|
| Assessment | AIRMAN AI — Frontend Engineering Assessment (BIKI · Recruitment) |
| Source | [`AIRMAN_AI_Frontend_Assessment.pdf`](../AIRMAN_AI_Frontend_Assessment.pdf), 7 pages |
| Phase | Documentation foundation (Prompt 0). No application code exists. |
| Last updated | 27 Nov 2026 |

## 1. Overview and purpose

Build **one BIKI Study Planner workspace** in React, TypeScript and Tailwind CSS that looks like BIKI's public website and reliably handles valid, invalid, successful and failed outcomes (p.1). The work is graded on implementation quality, state correctness, failure recovery, visual fidelity, accessibility and the candidate's ability to explain decisions (p.6 §07).

## 2. Assessment background

- Issued by AIRMAN Aeronautics Private Limited for the BIKI product (p.1 header).
- **48 elapsed hours** from the invitation's start time (p.1).
- Synthetic data only; no production access or paid service required (p.1).
- Scoring (p.6): structure 20, state/validation/summaries 25, API failures/concurrency/recovery 20, BIKI fidelity/responsive 20, accessibility/verification 10, decisions/AI verification/live explanation 5.
- A live review will ask the candidate to explain a state transition, reproduce one failure and make one small change (p.7).

## 3. Primary user and journey

**User:** a learner (K–12 student, consistent with BIKI's audience) preparing for an upcoming exam.

**Journey** (p.1 §01):

1. Opens the workspace; sees a helpful empty state with a clear next action (SM-01).
2. Chooses an exam date (after 7 Dec 2026 demo date), daily available minutes (30–240, step 15) and at least one subject.
3. Chooses whether to "Adjust future sessions when I fall behind".
4. Presses **Generate plan**; sees loading, then a plan of ≤7 days / ≤12 sessions with times shown in Asia/Kolkata.
5. Marks sessions complete/incomplete; the progress summary updates from canonical state.
6. When a request fails (timeout, offline, 503, 429, malformed, over-capacity, save failure), sees a useful error, keeps their inputs and last confirmed plan, and recovers with a bounded **Retry**.
7. Reloads the page and gets inputs and last confirmed plan back, with unsynced changes labelled.

A **reviewer** is a secondary user: they drive the dev-only scenario selector to reproduce every state (p.1, p.5).

## 4. Objectives

| # | Objective | Measured by |
|---|---|---|
| O1 | Correct, typed, well-structured React feature | Evaluation area 1 (20 pts) |
| O2 | Truthful state, validation and summaries | Area 2 (25 pts) |
| O3 | Robust failure, concurrency and recovery handling | Area 3 (20 pts) |
| O4 | Recognisably BIKI visual language at 1440/768/390 | Area 4 (20 pts) |
| O5 | Accessible and verified | Area 5 (10 pts) |
| O6 | Documented, explainable decisions and honest AI disclosure | Area 6 (5 pts) |

## 5. Scope

**In scope** (`REQUIRED`):

- Configuration area, plan area and compact progress summary in one workspace (p.1).
- All required controls (p.1) and validation rules (p.2–3).
- Typed async mock API (`generatePlan`, `getPlan`, `setSessionCompletion`) with deterministic delays, injectable failures, runtime validation and operation-ID idempotency (p.5).
- Dev-only scenario selector covering all 15 state-matrix rows (p.1, p.4–5).
- Local persistence of form input and last confirmed plan (p.4 SM-15, p.5).
- Responsive layouts and accessibility (p.5–6).
- Build, typecheck, lint, focused unit/component tests and two E2E paths (p.5).
- Submission documents, screenshots, three annotated comparisons, demo video (p.6–7).

**Optional** (`REQUIRED` only if used): responsive drawer/modal for secondary actions (p.1); hosting (p.7); Figma file (p.6).

**Out of scope** (p.1): real backend, real AI model or optimisation algorithm, authentication, external calendar integration, paid services, production data. Also out: features beyond the single workspace (p.6 "core behaviour priority").

## 6. Technology stack

| Layer | Choice | Status |
|---|---|---|
| UI | React | `REQUIRED` (p.1) |
| Language | TypeScript (strict) | `REQUIRED` (p.1) |
| Styling | Tailwind CSS | `REQUIRED` (p.1) |
| Server state | TanStack React Query | `REQUIRED` "React Query or equivalent" (p.5); choice `PROPOSED` |
| Mock API | Typed in-process adapter (MSW optional) | `REQUIRED` "MSW or equivalent typed adapter" (p.1); choice `PROPOSED` |
| Runtime validation | Zod | `PROPOSED` |
| Build tool | Vite | `PROPOSED` |
| Unit/component tests | Vitest + React Testing Library | `PROPOSED` |
| E2E tests | Playwright | `PROPOSED` |
| Package manager | npm (`package-lock.json`) | `PROPOSED` |

Rationale for each proposal: [DECISIONS.md](DECISIONS.md), [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md).

## 7. Constraints

- 48-hour window (p.1); prioritise core behaviour (p.6).
- Injectable demo date **7 Dec 2026**; session times displayed in **Asia/Kolkata** (p.2).
- ≤7 study days, ≤12 sessions (p.1).
- No unsanitised generated HTML (p.5).
- No AIRMAN private code, credentials or student data sent to external services (p.7).
- Use own synthetic content and assets with permission to reuse; disclose fonts/asset licences (p.2, p.7).
- **Git is managed manually by the project owner.** The assistant never stages, commits or pushes (see [CLAUDE.md](../CLAUDE.md)).

## 8. Deliverables (p.7)

Runnable source repo · final commit SHA · setup commands · lockfile · small `README.md` · `STATE_MATRIX.md` · `REPORT.md` · `AI_USAGE.md` · responsive screenshots (1440/768/390) · three annotated reference-to-implementation comparisons · demo video < 3 min and ≤ 100 MB · submission via the invitation's form. Tracked in [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md).

## 9. Definition of completion

The project is complete only when **all** of the following are true and evidenced:

1. Every requirement in [ASSESSMENT_REQUIREMENTS.md](ASSESSMENT_REQUIREMENTS.md) is `VERIFIED` or explicitly listed as a known gap in `REPORT.md`.
2. Every row of [STATE_MATRIX.md](STATE_MATRIX.md) has a reproducible scenario, test or screenshot evidence, and an **actual result** recorded from a real run.
3. `npm run build`, `npm run typecheck`, `npm run lint`, `npm test` and the two E2E specs have been **executed** and their outcomes recorded.
4. Screenshots at 1440/768/390 and three annotated comparisons exist and were captured from the running app.
5. `README.md`, `REPORT.md`, `AI_USAGE.md` are complete and truthful.
6. Demo video recorded and within limits.
7. The owner has made the final commit and recorded the SHA.
