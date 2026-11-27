# Assessment Requirements

Source of truth: [`AIRMAN_AI_Frontend_Assessment.pdf`](../AIRMAN_AI_Frontend_Assessment.pdf) (7 pages, repository root). Every requirement below carries the page (`p.N`) and section where it appears. Wording is kept close to the original so edge cases are not lost. Where the PDF is ambiguous, the ambiguity is listed in [§17 Open interpretation questions](#17-open-interpretation-questions) instead of being silently resolved.

**Status legend** (used across all docs)

| Label | Meaning |
|---|---|
| `REQUIRED` | Stated by the assessment PDF |
| `PROPOSED` | Our engineering approach; not yet validated |
| `PENDING VERIFICATION` | Needs evidence (live check, test run, screenshot) |
| `NOT IMPLEMENTED` | No code exists yet |
| `VERIFIED` | Implemented and evidenced (command output, test, screenshot) |

Implementation progress is tracked in [STATE_MATRIX.md](STATE_MATRIX.md) and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). As of Prompt 4 (27 Nov 2026): R-CTRL-01..08, R-VAL-01..07, R-SCOPE-01..06, R-API-01..07, R-PLAN-01..08, R-ARCH-02/05 and the validity half of R-COMP-01 are implemented and tested. As of Prompt 5, R-COMP-01..05, R-PROG-01..04 and R-ARCH-04 are also implemented and tested. As of Prompt 6, R-SM-02 (documented retry bound), R-CTRL-06 (Retry) and SM-10/11 recovery are implemented and tested. Concurrency and draft persistence follow in Prompt 7.

---

## 1. Assessment frame

| ID | Requirement | Page |
|---|---|---|
| R-FRAME-01 | Build **one** BIKI Study Planner workspace using **React, TypeScript and Tailwind CSS**. | p.1 intro |
| R-FRAME-02 | Design it in BIKI's website style and deliver working code. | p.1 intro |
| R-FRAME-03 | Assessment measures frontend implementation, visual fidelity and reliable handling of valid, invalid, successful and failed outcomes. | p.1 intro |
| R-FRAME-04 | Assessment window: **48 elapsed hours** from the start time in the invitation. | p.1 table |
| R-FRAME-05 | Use synthetic data; no AIRMAN production access or paid service is required. | p.1 |
| R-FRAME-06 | Give core behaviour priority over optional features; the exercise is intentionally one feature. | p.6 §07 |
| R-FRAME-07 | Code volume, animation and number of prompts are **not** scoring criteria. | p.7 §08 |

## 2. Feature and workspace layout (§01)

| ID | Requirement | Page |
|---|---|---|
| R-FEAT-01 | A learner selects an exam date, daily available minutes and subjects, generates a study plan, marks sessions complete or incomplete, and recovers when an API call fails. | p.1 §01 |
| R-FEAT-02 | Keep the feature in **one workspace** with a **configuration area**, **plan area** and **compact progress summary**. | p.1 §01 |
| R-FEAT-03 | A responsive drawer/modal **can** handle secondary actions (optional, but if used it must meet dialog a11y rules R-A11Y-05). | p.1 §01, p.6 |

## 3. Required controls (§01 Controls and behaviour)

| ID | Control | Constraint | Page |
|---|---|---|---|
| R-CTRL-01 | Exam date | Must be after the demo date (see R-VAL-02) | p.1, p.2 |
| R-CTRL-02 | Available time | **30 to 240 minutes/day in 15-minute increments** | p.1 |
| R-CTRL-03 | Subjects | **At least one** from Mathematics, Science, English, History | p.1 |
| R-CTRL-04 | True/false switch | Label exactly: **"Adjust future sessions when I fall behind"** | p.1 |
| R-CTRL-05 | Generate plan | Button | p.1 |
| R-CTRL-06 | Retry | Button | p.1 |
| R-CTRL-07 | Completed/incomplete control | **On each session** | p.1 |
| R-CTRL-08 | Switch behaviour | Changes a **visible** mock response or scheduling outcome. **Must not be decorative.** | p.1 |

## 4. Scope and mock services (§01)

| ID | Requirement | Page |
|---|---|---|
| R-SCOPE-01 | Up to **seven study days** and **twelve synthetic sessions**. | p.1 |
| R-SCOPE-02 | No backend, real AI model, authentication system or external calendar integration is required. | p.1 |
| R-SCOPE-03 | Use an **asynchronous mock API** through MSW or an equivalent **typed adapter**. | p.1 |
| R-SCOPE-04 | Include a **development-only scenario selector** so the reviewer can reproduce **every specified state**. | p.1 |
| R-SCOPE-05 | Use scenario fixtures for **all** state-matrix rows. | p.5 |
| R-SCOPE-06 | The scenario selector must **not be mistaken for learner functionality**. | p.5 |

## 5. BIKI visual reference (§02)

| ID | Requirement | Page |
|---|---|---|
| R-VIS-01 | Use BIKI's public website (`https://mybiki.in/`) and its teacher section (`https://mybiki.in/#teachers`) as the visual reference. URLs extracted from the PDF's hyperlinks. | p.2 |
| R-VIS-02 | Continue its design language within a practical product workspace. | p.2 |
| R-VIS-03 | Reference (inspected by AIRMAN 26 Nov 2026): **Inter** with Arial/system fallback, warm cream surfaces, near-black text, blue actions, rounded white cards, restrained coloured accents. | p.2 |
| R-VIS-04 | Reference tokens: Cream `#FFFAF1`, Off-white `#FBF7EE`, Ink `#171A1E`, Muted `#5F6874`, Border `#DFE2DC`, Blue `#075ABA`, Yellow `#FFBE29`, Coral `#FF7661` (validate contrast), Teal `#19C6AE` (validate contrast), Green `#127B63`. Full table in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). | p.2 |
| R-VIS-05 | Use colour semantically and check text/background contrast. A brand accent is not automatically suitable for small text. | p.2 |
| R-VIS-06 | Consistent spacing scale, font hierarchy, icon sizing, border radius and aligned control heights. | p.2 |
| R-VIS-07 | **Record the reference URL/date** and explain any deliberate adaptation. | p.2 |
| R-VIS-08 | Do **not** replace the reference with a generic dashboard theme. | p.2 |
| R-VIS-09 | Use your own synthetic content and assets you have permission to reuse. | p.2 |

## 6. Input validation (§03)

| ID | Requirement | Page |
|---|---|---|
| R-VAL-01 | Use an **injectable demo date of 7 December 2026**. | p.2 |
| R-VAL-02 | An exam date must be **after** the demo date. A past **or today** exam date makes the form invalid. | p.2, p.3 |
| R-VAL-03 | Display **Asia/Kolkata** for session times. | p.2 |
| R-VAL-04 | Empty subjects make the form invalid. | p.3 |
| R-VAL-05 | An invalid daily duration (outside 30–240 or not a 15-minute increment) makes the form invalid. | p.1, p.3 |
| R-VAL-06 | Validation must **explain the field and the correction**. | p.3 |
| R-VAL-07 | Validation must **not clear other input**. | p.3 |

## 7. Completion updates (§03)

| ID | Requirement | Page |
|---|---|---|
| R-COMP-01 | Generate is enabled **only** when all required inputs are valid **and** a request is not already running. | p.3 |
| R-COMP-02 | Marking a session complete is **reversible**. | p.3 |
| R-COMP-03 | `completed=true` increases completed minutes/count **once**; `completed=false` removes that contribution **once** (idempotent per session, never double-counted). | p.3 |
| R-COMP-04 | Failed updates **restore the prior confirmed state** or **clearly show an unsynced state**. | p.3 |
| R-COMP-05 | Do **not** count a failed save as completed. | p.3 |

## 8. Returned plan validation (§03)

| ID | Requirement | Page |
|---|---|---|
| R-PLAN-01 | Validate the returned plan: **stable IDs**. | p.3 |
| R-PLAN-02 | **Valid timestamps/durations**. | p.3 |
| R-PLAN-03 | **No duplicate session IDs**. | p.3 |
| R-PLAN-04 | **No overlapping sessions**. | p.3 |
| R-PLAN-05 | **No daily total above the user's capacity** (daily available minutes). | p.3 |
| R-PLAN-06 | A **malformed 200** response or an **infeasible** plan must produce an **explicit error**, **preserving the previous confirmed plan**. | p.3 |
| R-PLAN-07 | No real optimisation algorithm is required; deterministic fixtures are sufficient. | p.3 |
| R-PLAN-08 | "A request succeeding is separate from its data being valid." | p.4 |

## 9. Progress calculations (§03)

| ID | Requirement | Page |
|---|---|---|
| R-PROG-01 | Show **planned minutes, completed minutes, remaining minutes and completed sessions**. | p.3 |
| R-PROG-02 | Calculate from the **same canonical session state**, not separate manually updated counters. | p.3 |
| R-PROG-03 | **Zero sessions**, **zero completed sessions** and **unavailable data** must remain **distinguishable**. | p.3 |
| R-PROG-04 | Keep derived counts consistent. | p.5 |

## 10. Mandatory state matrix (§04)

All 15 rows on p.4 are mandatory, each needs a fixture (p.5) and **demonstrable evidence — a successful screenshot alone is insufficient** (p.6). Expanded in [STATE_MATRIX.md](STATE_MATRIX.md).

| ID | State or condition | Required UI and behaviour (p.4) |
|---|---|---|
| SM-01 | First visit / no plan | Helpful empty state and clear next action |
| SM-02 | Valid inputs = true | Generate becomes available; summary reflects selected inputs |
| SM-03 | Valid inputs = false | Inline field errors; Generate unavailable; clear correction guidance |
| SM-04 | Replanning toggle true / false | Visible explanation and an observable change in simulated behaviour |
| SM-05 | Generating / slow response | Loading state, prevent duplicate submit and preserve inputs |
| SM-06 | Generation succeeds with valid data | Display the plan, selected context and updated summary |
| SM-07 | Successful response contains no sessions | Explain the empty outcome; do not render a false success or fabricated plan |
| SM-08 | Session completed true / false | Reversible, consistent session and summary state |
| SM-09 | Completion save fails | Roll back or mark unsynced; keep prior confirmed totals truthful |
| SM-10 | Timeout, offline or 503 | Useful error, preserve current plan/input and offer **bounded** retry |
| SM-11 | 429 with Retry-After | Show retry timing, respect it and avoid rapid requests |
| SM-12 | Malformed or over-capacity plan | Reject it with clear recovery; retain last confirmed plan |
| SM-13 | Inputs change while a request is in flight | Late response cannot overwrite the new intent; cancel or ignore it |
| SM-14 | Duplicate click or retry after a lost response | One request intent and one plan; reuse operation ID or reconcile |
| SM-15 | Reload after editing | Restore input and last confirmed plan; label any unsynced changes |

Additional p.4–5 rules:

| ID | Requirement | Page |
|---|---|---|
| R-SM-01 | "true/false" means the actual validity, selection, toggle or completion condition. | p.4 |
| R-SM-02 | **Stop retries after a documented bound.** | p.5 |

## 11. Mock API contract (§05)

| ID | Requirement | Page |
|---|---|---|
| R-API-01 | Implement `generatePlan(input, operationId)` behind an API adapter. | p.5 |
| R-API-02 | Implement `getPlan(planId)` behind an API adapter. | p.5 |
| R-API-03 | Implement `setSessionCompletion(sessionId, completed, expectedVersion, operationId)` behind an API adapter. | p.5 |
| R-API-04 | Return **promises** with **deterministic delays** and **injectable failures**. | p.5 |
| R-API-05 | **Typed** input/response models **and runtime response validation**. | p.5 |
| R-API-06 | **Same operation ID + same payload replays the same result**; **changed payload under that ID returns a conflict**. | p.5 |
| R-API-07 | May use local storage to preserve **mock-server state separately from unsynced form state**. | p.5 |

## 12. Component and state structure (§05)

| ID | Requirement | Page |
|---|---|---|
| R-ARCH-01 | Separate **reusable UI components**, **API handlers** and **state/validation logic**. | p.5 |
| R-ARCH-02 | Use **React Query or an equivalent** approach for server state. | p.5 |
| R-ARCH-03 | Handle **cleanup when the view unmounts**. | p.5 |
| R-ARCH-04 | Keep derived counts consistent. | p.5 |
| R-ARCH-05 | Do **not insert unsanitised generated HTML**. | p.5 |

## 13. Required verification (§05)

| ID | Requirement | Page |
|---|---|---|
| R-TEST-01 | Provide a **production build**, **typecheck**, **lint** and **focused tests**. | p.5 |
| R-TEST-02 | Tests must cover **invalid form input**. | p.5 |
| R-TEST-03 | Tests must cover **true/false completion totals**. | p.5 |
| R-TEST-04 | Tests must cover **failed completion rollback**. | p.5 |
| R-TEST-05 | Tests must cover **late generation response**. | p.5 |
| R-TEST-06 | Tests must cover **invalid response payload**. | p.5 |
| R-TEST-07 | Tests must cover **recovery from a generation failure**. | p.5 |
| R-TEST-08 | **One end-to-end positive path** and **one failure/retry path** are sufficient. | p.5 |

## 14. Visual, responsive and accessibility (§06)

| ID | Requirement | Page |
|---|---|---|
| R-RESP-01 | Show desktop at **1440px**, tablet at **768px**, mobile at **390px**. | p.5 |
| R-RESP-02 | Match BIKI's **font, surface colours, action treatment and card language**. | p.5 |
| R-RESP-03 | Define **reusable tokens** and a **consistent spacing scale**. | p.5 |
| R-RESP-04 | Keep **label baselines, icon/text spacing, control heights and card edges aligned**. | p.5 |
| R-RESP-05 | **Explain hierarchy choices for the learner's primary action.** | p.5 |
| R-A11Y-01 | Semantic form elements and **associated labels**. | p.6 |
| R-A11Y-02 | **Visible keyboard focus**. | p.6 |
| R-A11Y-03 | **Keyboard-operable** completion and toggle controls. | p.6 |
| R-A11Y-04 | **Readable** validation text. | p.6 |
| R-A11Y-05 | Dialogs need **names**, **focus management** and **focus return**. | p.6 |
| R-A11Y-06 | Do **not rely on colour alone**. | p.6 |
| R-A11Y-07 | Do **not shrink a desktop layout into unreadable mobile text**. | p.6 |
| R-DES-01 | Provide **three annotated reference-to-implementation comparisons**. | p.6 |
| R-DES-02 | A formal Figma file is **optional** for FE; delivered code and working states are **mandatory**. | p.6 |

## 15. Evaluation weights (§07, p.6)

| Area | Points |
|---|---|
| React/TypeScript structure and reusable components | 20 |
| State handling, validation and correct summaries | 25 |
| API failures, concurrency of requests and recovery | 20 |
| BIKI theme fidelity, spacing and responsive polish | 20 |
| Accessibility and focused verification | 10 |
| Decisions, AI verification and live explanation | 5 |
| **Total** | **100** |

- Every state in the matrix needs demonstrable evidence; a successful screenshot alone is insufficient (p.6).

## 16. AI use, ownership, live review and submission (§08–§09)

| ID | Requirement | Page |
|---|---|---|
| R-AI-01 | AI coding, research and design tools are allowed and encouraged; you must **understand and verify** the result. | p.6 |
| R-AI-02 | Provide a short **AI_USAGE.md**: tools, assisted areas, **two representative prompts**, and **one output you independently checked or corrected**. | p.7 |
| R-AI-03 | **Disclose starter code, components, fonts and asset licences.** | p.7 |
| R-AI-04 | Do not upload AIRMAN private code, credentials or customer/student data to external services. | p.7 |
| R-LIVE-01 | Live review: explain a **state transition**, **reproduce one failure**, make **one small change**. | p.7 |
| R-SUB-01 | Provide the **runnable source repository**, **final commit SHA**, **setup commands**, **responsive screenshots** and the **role-specific design material**. | p.7 |
| R-SUB-02 | Use a **lockfile** and a **small README.md**. | p.7 |
| R-SUB-03 | Include a concise **STATE_MATRIX.md** with: state/condition, expected UI, recovery action, test or screenshot evidence, **actual result**. | p.7 |
| R-SUB-04 | Include **REPORT.md** with key decisions, effort, known gaps, next improvements. | p.7 |
| R-SUB-05 | **AI_USAGE.md is required.** | p.7 |
| R-SUB-06 | A private repository is acceptable; the invitation identifies the reviewer account. | p.7 |
| R-SUB-07 | **One demo video under 3 minutes and no larger than 100 MB.** Suggested: 30 s design, 60 s positive path, 60 s negative/failure recovery, remainder responsive. | p.1, p.7 |
| R-SUB-08 | Submit through the **existing assessment submission form specified in the invitation**. | p.7 |
| R-SUB-09 | Do not post the assessment or video publicly (unless sharing only the synthetic exercise). | p.7 |
| R-SUB-10 | Hosting is optional; **local execution must work**. | p.7 |

## 17. Open interpretation questions

These are not answered by the PDF. Proposed resolutions are logged in [DECISIONS.md](DECISIONS.md) as `PROPOSED`.

| # | Question | Relevant IDs |
|---|---|---|
| Q1 | Which days are "study days"? Does the window start on the demo date (7 Dec) or the day after, and does the exam day itself count? **Resolved (D-17).** | R-SCOPE-01, R-VAL-02 |
| Q2 | Is there a maximum exam date? The PDF only sets a lower bound. With a 7-day cap, a far-future exam still yields ≤7 study days. **Resolved (D-17): no upper bound; at most 7 days are planned.** | R-VAL-02, R-SCOPE-01 |
| Q3 | What exact observable change should the replanning switch produce? PDF: "a visible mock response or scheduling outcome". **Resolved (D-10): catch-up day.** | R-CTRL-08, SM-04 |
| Q4 | Which input control for duration? A slider/select cannot express an invalid duration, yet invalid duration must be a demonstrable state (SM-03). **Resolved (D-09):** number input + ±15 steppers + presets. | R-CTRL-02, R-VAL-05 |
| Q5 | What is `expectedVersion` scoped to — the plan or the individual session? **Resolved (D-32): per session.** | R-API-03 |
| Q6 | What timeout threshold separates "slow response" (SM-05) from "timeout" (SM-10)? **Resolved (D-35): 8 s timeout; slow = 3.5 s.** | SM-05, SM-10 |
| Q7 | Where should the submitted `STATE_MATRIX.md`, `AI_USAGE.md` and `REPORT.md` live — repo root or `docs/`? | R-SUB-03…05 |
| Q8 | "Role-specific design material" for FE: the three annotated comparisons (R-DES-01) are assumed to satisfy this. | R-SUB-01 |
| Q9 | Does "Retry" refer only to generation, or also to failed completion saves? Proposed: both, each bounded. | R-CTRL-06, SM-09, SM-10 |
