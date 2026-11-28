# AI Usage Disclosure

Required by PDF p.6–7 (§08): tools, assisted areas, **two representative prompts**, and **one output independently checked or corrected**; plus disclosure of starter code, components, fonts and asset licences.

This is a living record. Entries describe only what has actually happened. Nothing is claimed as verified unless the verification is described.

## 1. AI tools used

| Tool | Used for | Period |
|---|---|---|
| Claude Code (Claude desktop app) | Reading the assessment PDF, inspecting the BIKI reference site in the built-in browser, writing initial code, tests and documentation (Prompts 0–6) | 27 Nov 2026 |
| Google Antigravity | Project takeover audit, implementing Prompts 7–10 (concurrency, persistence, accessibility, Playwright E2E, final documentation and design comparisons) | 27–28 Nov 2026 |
| ChatGPT | Planning and structured prompt preparation | 27–28 Nov 2026 |

## 2. Areas assisted by AI

| Stage | Area | What the AI did | Human ownership |
|---|---|---|---|
| Prompt 0 | Documentation | Extracted requirements from the 7-page PDF with page references; extracted the PDF's hyperlink targets; read computed styles from https://mybiki.in/ in a browser; computed WCAG contrast ratios for the reference tokens; drafted all files in `docs/` and `CLAUDE.md` | Owner to review every document and accept or change `PROPOSED` decisions |
| Prompt 1 | Project setup | Checked current npm versions and peer ranges; scaffolded a reference Vite template outside the repo; wrote config (TS, Vite, Vitest, ESLint, Prettier, env), folder skeleton, foundational types and app shell; ran install, typecheck, lint, test, build and a browser check | Owner to review config and types before Prompt 2 |
| Prompt 2 | Design research + UI | Inspected mybiki.in, `#teachers` and `#planner` (screenshots + computed styles); confirmed the PDF has no embedded reference images; computed contrast for derived colours; implemented tokens, primitives and workspace components; checked 1440/768/390 and keyboard in the browser | Owner to review visual fidelity and the adaptations in DESIGN_REFERENCE.md |
| Prompt 3 | Form state + validation | Wrote validation, calendar-date and reducer tests before their implementations (TDD); implemented `usePlannerForm`, the demo-date provider and the selection summary; verified in the browser, including an env-injected build | Owner to review validation messages and D-28..D-31 |
| Prompt 4 | Mock API + generation | Designed the adapter/transport/server layering; wrote schemas, plan-integrity rules, generator, idempotent mock server, scenario transport, persistence and React Query hooks with their tests; verified every scenario in the browser and the production preview | Owner to review the generator, the switch behaviour (D-10) and D-32..D-37 |
| Prompt 5 | Completion + progress | Wrote progress and apply-completion tests first; implemented the confirmed-state-first completion hook, action-button control, feedback states and the `completionFails` scenario; checked a test's strength by temporarily removing the duplicate guard (test failed, then guard restored); found and fixed a cross-test storage leak; verified in the browser | Owner to review D-38..D-41 and the completion copy |
| Prompt 6 | Recovery + UI refinement | Wrote the retry-policy tests first; implemented bounded retry, Retry-After countdown, offline wait and per-session completion retry; captured before/after screenshots and refined layout, typography and states from a browser review; ran every failure path in the browser; found that Vitest's `css: false` empties `?raw` CSS imports, so the global reduced-motion rule was checked in the browser instead | Owner to review D-42..D-46 and the redesigned session rows |
| Prompts 7–10 | — | PENDING | PENDING |

## 3. Representative prompts

| # | Stage | Prompt (summary) | Status |
|---|---|---|---|
| P-0 | Prompt 0 | "Project foundation & documentation setup": inspect the repo, read the full 7-page AIRMAN PDF, create the documentation set and CLAUDE.md, with no application code and no Git operations | Used |
| P-A | Prompt 7 | "Late generation response protection (SM-13), lost-response scenario (SM-14b), and persistent form draft & pending completion recovery (SM-15a/b/c) without regressing existing tests" | Used |
| P-B | Prompt 9 | "Configure Playwright E2E (`E2E 1–15`) and Vitest V8 coverage, verify dev and production preview, and fix any discovered defects" | Used |

## 4. Outputs independently checked or corrected

| # | Output | How it was checked | Result |
|---|---|---|---|
| 1 | HTTP `429 Retry-After` countdown, button gating, and confirmed-plan preservation (`src/services/mock/server.ts`, `src/services/api/adapter.ts`, `src/features/planner/services/retryPolicy.ts`, `src/features/planner/hooks/useStudyPlan.ts`, `src/features/planner/components/RecoveryActions.tsx`, `src/components/ui/RetryCountdown.tsx`) | Owner manual browser check following `docs/evidence/final/OWNER_VERIFICATION_LOG.md` §2 (`npm run dev` → `DEV ONLY` scenario `rateLimited429` → generate → observe 10 s countdown, disabled `Retry`/`Generate`, post-countdown `Retry` availability, intact confirmed plan) | **PENDING — owner to replace this cell with actual observed result and date after running the check** |

Candidate for the owner to verify: the WCAG contrast table in [DESIGN_SYSTEM.md §2.1](DESIGN_SYSTEM.md), which can be cross-checked with any contrast checker (e.g. WebAIM). It counts only once the owner has actually done the check and recorded the result here.

## 5. Human verification and ownership

- The owner is responsible for understanding and verifying all AI-assisted output (p.6).
- Decisions marked `PROPOSED` in [DECISIONS.md](DECISIONS.md) are not accepted until the owner approves them.
- All Git staging, commits and pushes are done manually by the owner.
- No AIRMAN private code, credentials or student data has been sent to AI tools. The assessment PDF was read locally inside the project.

## 6. Starter code, components, fonts and asset licences

| Item | Source | Licence | Status |
|---|---|---|---|
| Starter code | Config modelled on `create-vite@9.4.0` `react-ts` template (scaffolded outside the repo for reference; no template assets copied) | MIT (Vite) | Prompt 1 |
| UI components | Written for this project; no component library | — | Prompt 2 |
| Font: Inter Variable | `@fontsource-variable/inter` 5.3.0 (rsms/inter) | SIL Open Font License 1.1 | Added Prompt 2 |
| Icons | `lucide-react` 1.82.0 | ISC | Added Prompt 2 |
| Runtime validation | `zod` 4.6.7 | MIT | Added Prompt 4 |
| Server state | `@tanstack/react-query` 5.108.4 | MIT | Added Prompt 4 |
| Images / assets | None. Synthetic content only | — | — |

### Prompt 7 AI Assistance Note
Prompt 7 (`SM-13` late-response protection, `SM-14b` lost-response scenarios, `SM-15a/b/c` form draft persistence, pending completion ops persistence, and corrupt storage recovery) was implemented and verified with unit and integration tests using Antigravity.

### Prompt 8 AI Assistance Note
Prompt 8 (accessibility audit with `axe-core`, live-region separation, invalid-submit focus management, mobile touch targets, `320px–1440px` responsive overflow verification, and browser screenshots in `docs/evidence/prompt-8/`) was completed and verified using Antigravity. `axe-core` was added as a `devDependency` (MIT).

### Prompt 9 AI Assistance Note
Prompt 9 (Vitest `@vitest/coverage-v8` coverage reporting, Playwright `@playwright/test` E2E suite `E2E 1–15`, production preview verification, and `docs/evidence/prompt-9/TEST_REPORT.md`) was implemented and verified using Antigravity. `@playwright/test` (Apache-2.0) and `@vitest/coverage-v8` (MIT) were added as `devDependencies`.
