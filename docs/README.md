# BIKI Study Planner — Documentation

Engineering documentation for the AIRMAN AI Frontend Engineering Assessment. The original brief, [`AIRMAN_AI_Frontend_Assessment.pdf`](../AIRMAN_AI_Frontend_Assessment.pdf) (7 pages), is the source of truth. Where it conflicts with these docs, the PDF wins.

**Current phase:** Prompt 5 complete (27 Nov 2026): validated form → typed mock API → validated plan → confirmed, reversible session completion with derived progress. Failure recovery UI starts in Prompt 6.

| Document | Purpose |
|---|---|
| [PROJECT_BRIEF.md](PROJECT_BRIEF.md) | Purpose, user journey, objectives, scope, stack, constraints, deliverables, definition of completion |
| [ASSESSMENT_REQUIREMENTS.md](ASSESSMENT_REQUIREMENTS.md) | Every PDF requirement with an ID and page reference, plus open interpretation questions |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | 10-prompt roadmap with scope, dependencies, acceptance criteria and verification per stage |
| [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) | Proposed layers, folders, data models, API adapter, mock server, state, concurrency, persistence, testing |
| [DESIGN_REFERENCE.md](DESIGN_REFERENCE.md) | Record of the BIKI references inspected (URLs, dates, method), observations and deliberate adaptations |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | BIKI reference (live-verified 27 Nov 2026), tokens with contrast ratios, typography, spacing, components, responsive targets |
| [STATE_MATRIX.md](STATE_MATRIX.md) | Working state matrix expanded from the PDF's 15 mandatory rows, with expected UI, recovery, evidence and status |
| [TEST_PLAN.md](TEST_PLAN.md) | Test strategy and cases mapped to the PDF's mandatory tests and state rows |
| [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md) | Everything required for final submission, including owner-only steps |
| [AI_USAGE.md](AI_USAGE.md) | Honest AI-use disclosure and licence register |
| [DECISIONS.md](DECISIONS.md) | Engineering decision log (approved vs proposed) |

Project operating rules for AI sessions: [../CLAUDE.md](../CLAUDE.md).

## Status vocabulary

| Label | Meaning |
|---|---|
| `REQUIRED` | Stated by the assessment PDF |
| `PROPOSED` | Engineering approach not yet validated |
| `PENDING VERIFICATION` | Needs evidence |
| `NOT IMPLEMENTED` | No code yet |
| `VERIFIED` | Implemented and evidenced by a real run, test or screenshot |

## Maintenance

Update the relevant document in the same stage as the change it describes. When a state or test gains evidence, record the command or file and date. Never mark something `VERIFIED` from expectation alone.
