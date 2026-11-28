# BIKI Study Planner

A single-workspace study planner built with React, TypeScript, and Tailwind CSS for the AIRMAN AI Frontend Engineering Assessment. It uses synthetic data and a typed, idempotent in-browser mock API.

## Overview

Learners configure an exam date (validated against an injectable demo date of `7 December 2026`), daily available study time (`30–240` minutes in `15`-minute steps), subjects (`Mathematics`, `Science`, `English`, `History`), and an adjustable replanning switch. The workspace generates a bounded weekly study schedule in `Asia/Kolkata` (IST), tracks reversible session completion with confirmed-state-first progress, and handles network/server failures, late responses, lost responses, and reload recovery.

## Screenshots

| Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
|---|---|---|
| ![Desktop generated plan](docs/evidence/final/responsive/03-generated-plan-1440.png) | ![Tablet layout](docs/evidence/final/responsive/05-tablet-768.png) | ![Mobile generated plan](docs/evidence/final/responsive/06-mobile-plan-390.png) |

## Features

- **Validated configuration:** Exam date strictly after demo date (`2026-12-07`), `30–240` min in `15`-min increments, `>= 1` subject, and `adjustWhenBehind` boolean toggle.
- **Deterministic scheduling:** Max 7 study days, max 12 sessions, no overlaps, daily capacity respected, IST (`+05:30`) timestamps, and observable fixed vs. adjustable (`Catch-up slot`) plans.
- **Confirmed-state-first completion & progress:** Per-session `expectedVersion`, reversible completion updates, and derived planned/completed/remaining minutes.
- **Resilient API handling:** `8s` timeout, offline detection, HTTP `503` bounded retries (`max 3`), HTTP `429` `Retry-After` countdown, `409` conflict recovery, and Zod + integrity validation.
- **Concurrency & persistence:** `AbortController` + `requestSeq` late-response protection (`SM-13`), `lostResponse` idempotent replay (`SM-14b`), and `localStorage` recovery for form drafts, confirmed plan ID, and pending completion ops (`SM-15a/b/c`).
- **Accessible & responsive:** Zero `axe-core` WCAG 2.2 AA violations and zero horizontal overflow across `320px–1440px`.

## Tech Stack

- **UI:** React 19, TypeScript (strict), Vite 8, Tailwind CSS v4, Lucide React, Inter Variable
- **State & Validation:** TanStack React Query v5, Zod v4
- **Testing & Quality:** Vitest, React Testing Library, `@vitest/coverage-v8`, `@playwright/test`, `axe-core`, ESLint, Prettier

## Architecture & Folder Structure

```text
src/
  app/                # App shell, providers, React Query client
  components/         # Reusable layout & UI primitives (Button, Card, Field, Switch)
  dev/                # Development-only DevToolsPanel (excluded from prod builds)
  features/planner/   # Configuration form, hooks, storage services, plan & session views
  features/progress/  # Canonical progress derivation & ProgressSummary
  hooks/              # Shared hooks (demoDate, now, onlineStatus, plannerApi)
  lib/                # Pure utilities (IST time, calendarDate, stableStringify, format)
  services/api/       # Typed PlannerApi adapter, Zod schemas, planIntegrity checks
  services/mock/      # In-browser MockServer, generator, scenarioTransport
tests/e2e/            # Playwright E2E suite (dev + production preview)
docs/                 # Architecture, state matrix, report, checklists & visual evidence
```

## Prerequisites & Setup

- **Node.js:** `>= 22.12.0`
- **npm** (lockfile: `package-lock.json`)

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite development server (`:5173`) |
| `npm run build` | Typecheck and build production bundle (`dist/`) |
| `npm run preview` | Serve production build locally (`:4173`) |
| `npm run typecheck` | Run TypeScript strict compiler check |
| `npm run lint` | Run ESLint (`--max-warnings=0`) |
| `npm run format:check` | Check Prettier formatting |
| `npm test` | Run Vitest unit & integration tests |
| `npm run test:coverage` | Run Vitest with V8 coverage report |
| `npm run test:e2e` | Run Playwright E2E suite against dev server |
| `npm run test:e2e:prod` | Run Playwright production E2E against `vite preview` |

## Environment Variables

- `VITE_DEMO_DATE` — Optional ISO date (`YYYY-MM-DD`) overriding the default `2026-12-07` demo date (see `.env.example`).

## Mock API & Development Scenario Selector

In development mode (`import.meta.env.DEV`), a clearly labelled **DEV ONLY · Mock API scenario** panel renders below the workspace. Reviewers can trigger deterministic scenarios (`normal`, `slow`, `emptyPlan`, `timeout`, `offline`, `unavailable503`, `unavailableOnce`, `rateLimited429`, `malformed200`, `overCapacity`, `duplicateReplay`, `lostResponse`, `operationConflict`, `completionFails`, `lostResponseCompletion`) and inspect `plans`, `operations`, and `replays` counters. In production builds (`npm run build`), `DevToolsPanel` is completely excluded and stored dev scenario keys are ignored.

## Documentation

- [Assessment Report](docs/REPORT.md)
- [State Matrix](docs/STATE_MATRIX.md)
- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Design System](docs/DESIGN_SYSTEM.md)
- [Design Comparisons](docs/evidence/final/design-comparisons/README.md)
- [Test Plan](docs/TEST_PLAN.md) & [Prompt 9 Test Report](docs/evidence/prompt-9/TEST_REPORT.md)
- [Accessibility Audit](docs/evidence/prompt-8/ACCESSIBILITY_AUDIT.md)
- [AI Usage Disclosure](docs/AI_USAGE.md)
- [Submission Checklist](docs/SUBMISSION_CHECKLIST.md)

## Known Limitations

- Automated `axe-core` and DOM live-region tests were run, but no physical VoiceOver/NVDA screen-reader session was executed.
- Mock server persistence uses browser `localStorage` rather than a remote backend.
