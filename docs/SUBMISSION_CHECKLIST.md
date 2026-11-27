# Submission Checklist

Source: PDF p.1, p.6–7 (§07–§09). Nothing below is complete yet. Tick an item only with evidence (file path, command output, or the owner's confirmation).

**Owner-only items** (the assistant must not perform them): final commit, push, recording the commit SHA, uploading the video, submitting the form.

## 1. Repository and code (p.7)

- [ ] Runnable source repository (private acceptable; reviewer account named in the invitation)
- [ ] **Final commit SHA:** `________________` — *to be supplied by the owner after their manual commit*
- [ ] Lockfile present (`package-lock.json`, `PROPOSED`)
- [ ] Setup commands documented and verified from a fresh clone:
  - [ ] install
  - [ ] dev server
  - [ ] build
  - [ ] typecheck
  - [ ] lint
  - [ ] unit/component tests
  - [ ] E2E tests
- [ ] Local execution works without hosting (p.7)
- [ ] No AIRMAN private code, credentials or real student data (p.7)
- [ ] No unsanitised generated HTML (p.5)
- [ ] Dev scenario selector cannot be mistaken for learner functionality (p.5)

## 2. Required documents (p.7)

| File | Content required | Done |
|---|---|---|
| `README.md` (small) | Setup commands, scripts, scenario selector usage, links to docs | [ ] |
| `STATE_MATRIX.md` (concise) | State/condition · expected UI · recovery action · test or screenshot evidence · **actual result** — every SM row | [ ] |
| `REPORT.md` | Key decisions · effort · known gaps · next improvements; primary-action hierarchy explanation (p.5); BIKI reference URL/date + deliberate adaptations (p.2) | [ ] |
| `AI_USAGE.md` | Tools · assisted areas · **two representative prompts** · **one output independently checked or corrected**; starter code/components/fonts/asset licences | [ ] |

Location of these files at submission (root vs `docs/`) — open question Q7; decide in Prompt 10.

## 3. Verification evidence (p.5–6)

- [ ] Production build succeeds (output recorded)
- [ ] Typecheck clean (output recorded)
- [ ] Lint clean (output recorded)
- [ ] Focused tests pass, covering: invalid form input · true/false completion totals · failed completion rollback · late generation response · invalid response payload · recovery from generation failure
- [ ] E2E positive path passes
- [ ] E2E failure/retry path passes
- [ ] Every state-matrix row has demonstrable evidence — not just a success screenshot (p.6)

## 4. Design material (p.5–6)

- [ ] Screenshot — desktop **1440px**
- [ ] Screenshot — tablet **768px**
- [ ] Screenshot — mobile **390px**
- [ ] Annotated comparison 1 (reference → implementation)
- [ ] Annotated comparison 2
- [ ] Annotated comparison 3
- [ ] Reference URLs and dates recorded (https://mybiki.in/, https://mybiki.in/#teachers)
- [ ] Figma file — optional (p.6)

All screenshots must be captured from the running app. No mock-ups or fabricated images.

## 5. Demo video (p.1, p.7)

- [ ] Duration **under 3 minutes**
- [ ] File size **≤ 100 MB**
- [ ] ~30 s design (BIKI reference vs workspace)
- [ ] ~60 s positive path
- [ ] ~60 s negative / failure recovery (e.g. 503 → Retry, malformed plan, completion rollback, 429 countdown)
- [ ] Remainder: responsive behaviour (1440 / 768 / 390)
- [ ] Not posted publicly (p.7)

## 6. Live review readiness (p.7)

- [ ] Can explain one state transition end-to-end (e.g. generate → late response ignored)
- [ ] Can reproduce one failure via the scenario selector
- [ ] Can make one small change live (e.g. adjust retry bound or a validation message)

## 7. Final submission (p.7)

- [ ] Within 48 elapsed hours of invitation start (p.1)
- [ ] Submitted through the **existing assessment submission form specified in the invitation** — owner action
