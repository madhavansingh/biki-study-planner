# AI Usage Disclosure

Required by PDF p.6–7 (§08): tools, assisted areas, **two representative prompts**, and **one output independently checked or corrected**; plus disclosure of starter code, components, fonts and asset licences.

This is a living record. Entries describe only what has actually happened. Nothing is claimed as verified unless the verification is described.

## 1. AI tools used

| Tool | Used for | Period |
|---|---|---|
| Claude Code (Claude desktop app, model Claude Opus 5.5) | Reading the assessment PDF, inspecting the BIKI reference site, drafting project documentation | Prompts 0–1 — 27 Nov 2026 |

Future tools are added here when used.

## 2. Areas assisted by AI

| Stage | Area | What the AI did | Human ownership |
|---|---|---|---|
| Prompt 0 | Documentation | Extracted requirements from the 7-page PDF with page references; extracted the PDF's hyperlink targets; read computed styles from https://mybiki.in/ in a browser; computed WCAG contrast ratios for the reference tokens; drafted all files in `docs/` and `CLAUDE.md` | Owner to review every document and accept or change `PROPOSED` decisions |
| Prompt 1 | Project setup | Checked current npm versions and peer ranges; scaffolded a reference Vite template outside the repo; wrote config (TS, Vite, Vitest, ESLint, Prettier, env), folder skeleton, foundational types and app shell; ran install, typecheck, lint, test, build and a browser check | Owner to review config and types before Prompt 2 |
| Prompts 2–10 | — | PENDING | PENDING |

## 3. Representative prompts

| # | Stage | Prompt (summary) | Status |
|---|---|---|---|
| P-0 | Prompt 0 | "Project foundation & documentation setup": inspect the repo, read the full 7-page AIRMAN PDF, create the documentation set and CLAUDE.md, with no application code and no Git operations | Used |
| P-A | TBD | PENDING — select from implementation prompts | PENDING |
| P-B | TBD | PENDING — select from implementation prompts | PENDING |

The submission needs **two** representative prompts; choose them in Prompt 10.

## 4. Outputs independently checked or corrected

| # | Output | How it was checked | Result |
|---|---|---|---|
| — | PENDING | The owner has not yet recorded an independent check. | — |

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
| UI components | None yet | — | PENDING |
| Font: Inter (proposed) | rsms/inter | SIL Open Font License 1.1 | PROPOSED — confirm when added |
| Icons | None yet | — | PENDING |
| Images / assets | None. Synthetic content only | — | — |
