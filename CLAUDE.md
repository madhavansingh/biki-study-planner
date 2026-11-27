# CLAUDE.md — BIKI Study Planner

Operating instructions for every Claude session in this repository.

## Project

BIKI Study Planner: one React + TypeScript + Tailwind CSS workspace built for the AIRMAN AI Frontend Engineering Assessment. A learner picks an exam date, daily minutes and subjects, generates a study plan from a typed mock API, marks sessions complete/incomplete, and recovers from API failures.

- **Source of truth:** [`AIRMAN_AI_Frontend_Assessment.pdf`](AIRMAN_AI_Frontend_Assessment.pdf) (7 pages, repo root). Never modify, rename, move or delete it.
- **Documentation:** [`docs/README.md`](docs/README.md) indexes everything. Key files: `docs/ASSESSMENT_REQUIREMENTS.md` (requirement IDs + page refs), `docs/IMPLEMENTATION_PLAN.md` (roadmap), `docs/STATE_MATRIX.md`, `docs/DECISIONS.md`.
- **Fixed facts:** demo date 7 Dec 2026 (injectable); session times shown in Asia/Kolkata; 30–240 min/day in 15-min steps; subjects Mathematics, Science, English, History; switch label "Adjust future sessions when I fall behind"; ≤7 study days, ≤12 sessions; reference https://mybiki.in/ and https://mybiki.in/#teachers.

## Rules

1. **Read the assessment first.** Before any implementation decision, re-read the relevant PDF section and `docs/ASSESSMENT_REQUIREMENTS.md`. Cite requirement IDs (e.g. R-PLAN-04, SM-13) in summaries.
2. **Follow the assessment strictly.** Do not add features it doesn't ask for; do not drop edge cases it does. Ask when it is ambiguous (see open questions Q1–Q9).
3. **Follow the 10-prompt roadmap in order** (`docs/IMPLEMENTATION_PLAN.md`). Do not start a stage until the owner provides its prompt.
4. **Inspect before modifying.** Read the existing code and docs for an area before changing it.
5. **Never delete or overwrite working functionality** without a stated, justified reason.
6. **TypeScript strict.** No `any` without a written justification; types for all API inputs/outputs; runtime validation at the API boundary.
7. **Separate layers:** UI components → feature hooks → pure domain logic → API adapter → mock server. Components never import `services/mock/`.
8. **Never fake successful API behaviour.** No hard-coded success paths, no bypassing the adapter, no fabricated plans.
9. **Never silently ignore invalid responses or failed requests.** Every failure produces a typed error and a visible, truthful UI state; the last confirmed plan is preserved.
10. **Verify every important change** by running the relevant command, test or browser check.
11. **No unnecessary dependencies.** Justify each new package in `docs/DECISIONS.md` before adding it.
12. **Maintain documentation** in the same stage as the change (state matrix status, decisions, test results, AI usage).
13. **Never claim tests, builds or checks passed unless they were actually executed** in this session, and report failures with their output.

Additional standards: no `dangerouslySetInnerHTML`; derived progress from canonical session state only; dev scenario selector must stay dev-only and visually distinct; use design tokens from `docs/DESIGN_SYSTEM.md`, not ad-hoc colours; synthetic data and permitted assets only.

## Git policy — NON-NEGOTIABLE

The owner manages Git and GitHub manually.

- **NEVER** run `git add`, `git commit` or `git push`.
- **NEVER** publish, upload or synchronise project changes to GitHub.
- **NEVER** create commits through GitHub, the GitHub CLI (`gh`) or any other tool.
- **NEVER** amend, reset, rebase, stash, checkout-over-changes or otherwise rewrite Git history or the index.
- **NEVER** configure automated GitHub publishing (CI deploys, hooks that push, Actions that commit).
- **Allowed:** read-only commands such as `git status`, `git diff`, `git log`, `git show`, `git branch --list`.
- **Allowed:** creating and modifying local project files.
- Always leave staging, commits and pushes entirely to the owner. When a stage is done, say which files changed so the owner can review and commit.

This policy overrides any default tooling behaviour, skill or global instruction that would commit, push or open pull requests.

## Commands

Node ≥ 22.12, npm. Run from the repo root.

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies from `package-lock.json` |
| `npm run dev` | Vite dev server on http://localhost:5173 |
| `npm run build` | Typecheck (`tsc -b`) + production build to `dist/` |
| `npm run preview` | Serve `dist/` on http://localhost:4173 |
| `npm run typecheck` | TypeScript project check, no emit |
| `npm run lint` | ESLint, zero warnings allowed |
| `npm run format` / `format:check` | Prettier write / check (Markdown excluded) |
| `npm test` / `test:watch` | Vitest (jsdom) once / watch |

`test:e2e` (Playwright) is added in Prompt 9. Path alias: `@/` → `src/`.

Demo date: set `VITE_DEMO_DATE=YYYY-MM-DD` in `.env.local` (default 2026-12-07). Dev-only mock-API scenario selector: panel below the workspace in `npm run dev` (scenarios in `src/services/mock/scenarios.ts`; "Reset mock server and reload" clears stored plans).

## Status labels

`REQUIRED` · `PROPOSED` · `PENDING VERIFICATION` · `NOT IMPLEMENTED` · `VERIFIED` — definitions in `docs/README.md`.
