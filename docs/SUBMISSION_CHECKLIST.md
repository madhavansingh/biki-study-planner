# Submission Checklist

Source: PDF p.1, p.6–7 (§07–§09). Nothing below is complete yet. Tick an item only with evidence (file path, command output, or the owner's confirmation).

**Owner-only items** (the assistant must not perform them): final commit, push, recording the commit SHA, uploading the video, submitting the form.

## 1. Repository and code (p.7)

- [x] Runnable source repository (private acceptable; reviewer account named in the invitation)
- [ ] **Final commit SHA:** `________________` — *to be supplied by the owner after their manual commit*
- [x] Lockfile present (`package-lock.json`)
- [x] Setup commands documented and verified:
  - [x] install (`npm install`)
  - [x] dev server (`npm run dev`)
  - [x] build (`npm run build`)
  - [x] typecheck (`npm run typecheck`)
  - [x] lint (`npm run lint`)
  - [x] unit/component tests (`npm test`)
  - [x] E2E tests (`npm run test:e2e`, `npm run test:e2e:prod`)
- [x] Local execution works without hosting (p.7)
- [x] No AIRMAN private code, credentials or real student data (p.7)
- [x] No unsanitised generated HTML (p.5)
- [x] Dev scenario selector cannot be mistaken for learner functionality (p.5)

## 2. Required documents (p.7)

| File | Content required | Done |
|---|---|---|
| `README.md` (root) | Setup commands, scripts, scenario selector usage, links to docs | [x] |
| `docs/STATE_MATRIX.md` | State/condition · expected UI · recovery action · test or screenshot evidence · actual result | [x] |
| `docs/REPORT.md` | Key decisions · effort · known gaps · next improvements; primary-action hierarchy; BIKI reference URL/date + adaptations | [x] |
| `docs/AI_USAGE.md` | Tools · assisted areas · two representative prompts · independent check note; licences | [x] |

## 3. Verification evidence (p.5–6)

- [x] Production build succeeds (`npm run build` exit `0`)
- [x] Typecheck clean (`npm run typecheck` exit `0`)
- [x] Lint clean (`npm run lint` exit `0`, 0 warnings)
- [x] Focused tests pass (`npm test`: 32 files, 289/289 passed)
- [x] E2E positive & failure/retry paths pass (`npm run test:e2e`: 15/15 passed; `npm run test:e2e:prod`: 1/1 passed)
- [x] Every state-matrix row has demonstrable evidence

## 4. Design material (p.5–6)

- [x] Screenshot — desktop **1440px** (`docs/evidence/final/responsive/03-generated-plan-1440.png`)
- [x] Screenshot — tablet **768px** (`docs/evidence/final/responsive/05-tablet-768.png`)
- [x] Screenshot — mobile **390px** (`docs/evidence/final/responsive/06-mobile-plan-390.png`)
- [x] Annotated comparison 1 (`docs/evidence/final/design-comparisons/comparison-1-visual-identity.png`)
- [x] Annotated comparison 2 (`docs/evidence/final/design-comparisons/comparison-2-configuration-experience.png`)
- [x] Annotated comparison 3 (`docs/evidence/final/design-comparisons/comparison-3-workspace-responsive.png`)
- [x] Reference URLs and dates recorded (`https://mybiki.in/`, `https://mybiki.in/#teachers`, `https://mybiki.in/#planner`)

## 5. Demo video (p.1, p.7) — *Owner to record using `docs/evidence/final/DEMO_VIDEO_SCRIPT.md`*

- [ ] Duration **under 3 minutes** (owner recording)
- [ ] File size **≤ 100 MB** (owner recording)
- [ ] Not posted publicly (p.7)

## 6. Live review readiness (p.7)

- [x] Preparation guide written (`docs/evidence/final/LIVE_REVIEW_PREPARATION.md`)

## 7. Final submission (p.7)

- [ ] Submitted through the **existing assessment submission form specified in the invitation** — owner action
