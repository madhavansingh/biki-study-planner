# Design System — BIKI Study Planner

**Status:** implemented in Prompt 2 and refined in Prompt 6 (27 Nov 2026, §8). Verified in the browser at 1440, 768 and 390px after each. Requirements: R-VIS-01..09, R-RESP-01..05, R-A11Y-01..07 ([ASSESSMENT_REQUIREMENTS.md](ASSESSMENT_REQUIREMENTS.md)).

- What was inspected and why each choice was made: [DESIGN_REFERENCE.md](DESIGN_REFERENCE.md).
- Source of truth for token values: [`src/styles/index.css`](../src/styles/index.css) (`@theme`). Components use Tailwind utilities generated from these tokens; no ad-hoc hex values in components.

## 1. Colour tokens

### 1.1 Reference palette (`REQUIRED`, PDF p.2)

| Token / utility | Hex | Use | On cream | On white | Text allowed? |
|---|---|---|---|---|---|
| `cream` | `#FFFAF1` | Page surface | — | — | Surface |
| `off-white` | `#FBF7EE` | Secondary surface (stat tiles, toggle row, completed card) | — | — | Surface |
| `ink` | `#171A1E` | Primary text | 16.79 | 17.46 | Yes |
| `muted` | `#5F6874` | Supporting text | 5.43 | 5.65 | Yes (AA) |
| `border` | `#DFE2DC` | Card edges, dividers | 1.26 | 1.31 | No: decorative edges only |
| `blue` | `#075ABA` | Primary action, focus ring, links, readouts | 6.35 | 6.60 | Yes; white on blue 6.60 |
| `yellow` | `#FFBE29` | English accent stripe, notice border | 1.60 | 1.66 | No |
| `coral` | `#FF7661` | History accent stripe | 2.52 | 2.62 | No |
| `teal` | `#19C6AE` | Science accent stripe, wordmark dot | 2.08 | 2.16 | No |
| `green` | `#127B63` | Success text/icon, completed check | 5.00 | 5.20 | Yes; 4.78 on mint |

### 1.2 Derived tokens (implemented)

| Token | Hex | Purpose | Contrast check |
|---|---|---|---|
| `blue-strong` | `#054A99` | Hover on blue actions | — |
| `sky` | `#E8F4FF` | Selected option / icon tile (observed) | Blue on sky 5.92 |
| `sky-border` | `#7FB7EF` | Selected option edge (observed) | Decorative |
| `mint` | `#E9F9F3` | Success surface (observed) | Green on mint 4.78 |
| `warning-soft` | `#FFF8E6` | Notice surface (observed) | — |
| `warning-ink` | `#8A5A00` | Notice text | 5.59 on warning-soft |
| `danger` | `#B3261E` | Error text, icons, invalid borders | 6.54 white, 5.72 on danger-soft |
| `danger-soft` | `#FDECEA` | Error panel surface | — |
| `control-border` | `#848E98` | Input, stepper, checkbox, switch-off edges | 3.33 on white (WCAG 1.4.11) |
| `header-border` | `#E2DED5` | Header hairline (observed) | Decorative |
| `track` | `#F1F3F4` | Progress track, neutral badge (observed) | Muted on track 5.07 |
| `subject-math` / `-science` / `-english` / `-history` | `#E1F1FF` / `#E3F8ED` / `#FFF2CC` / `#FFE1DA` | Subject tint surfaces (observed) | Ink ≥ 14; muted ≥ 4.58 |

All ratios were computed with the WCAG 2.x relative-luminance formula (27 Nov 2026).

### 1.3 Semantic rules

- **Primary action:** only **Generate plan** has a blue fill. This follows the reference teacher workspace, where the product action "Generate with AI" is blue (D-13).
- **Success / completed:** mint surface, green check disc, and the word "Completed".
- **Error:** `danger` text with an alert icon, `danger-soft` panel, `role="alert"`.
- **Notice / preview / unavailable:** `warning-soft` with `warning-ink` text and an icon.
- **Subject:** a tint surface and accent stripe, always beside the subject name and icon.
- **Never colour alone:** every state shows text, and an icon where it helps (R-A11Y-06).

## 2. Typography

Font: **Inter Variable**, self-hosted from `@fontsource-variable/inter` (SIL OFL 1.1), with the reference fallback stack `Inter, Arial, system-ui, sans-serif`.

| Role | Utility | Size / line height | Weight | Tracking |
|---|---|---|---|---|
| Page title (≥1024px) | `text-display` | 40 / 43 | 800 | −0.045em |
| Page title (<1024px) | `text-title` | 30 / 34 | 800 | −0.04em |
| Card title (plan) | `text-2xl font-extrabold` | 24 / 32 | 800 | tight |
| Card title (config, progress) | `text-lg font-bold` | 18 / 28 | 700 | tight |
| Day heading | `text-base font-bold` | 16 / 24 | 700 | 0 |
| Eyebrow | `text-eyebrow uppercase` | 12 / 16 | 800 | +0.12em |
| Body / lead | `text-base` (17px lead ≥1024px) | 16 / 24 | 400 | 0 |
| Label, hint, meta, badge | `text-sm` | 14 / 20 | 500–700 | 0 |
| Button | `text-[15px] font-bold` | 15 | 700 | 0 |
| Figures | `text-xl` / `text-3xl font-extrabold tabular-nums` | 20 / 30 | 800 | tight |

Minimum information text is **14px**. 12px is used only for uppercase eyebrows (verified in the browser: smallest rendered font was 12px, on eyebrows).

## 3. Spacing, size, radius, elevation

| Concern | Rule |
|---|---|
| Spacing scale | Tailwind 4px base: 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 10, 12, 16 |
| Page gutters | 16px (<640), 24px (≥640), 32px (≥1024); max content width 1400px |
| Card padding | 20px mobile, 24px ≥640, 28px plan card ≥1024 |
| Gaps | 24px between cards, 24px between form groups, 12px inside groups |
| Control height | **44px** (`h-11`): inputs, steppers, buttons, subject pills |
| Compact controls | 36px (`h-9`): presets, completion pill. 28px (`h-7`): badges |
| Icon sizes | 20px in tiles/controls, 16px inline with text, 8px gap |
| Radius | `rounded-lg` 8px buttons · `rounded-control` 10px inputs · `rounded-xl` 12px tiles · `rounded-2xl` 16px session cards and panels · `rounded-card` 22px cards · `rounded-full` pills/switch |
| Elevation | Prompt 6: workspace cards use `shadow-soft` (`0 10px 30px rgb(36 59 81 / .06)`); the reference `shadow-card` is kept as a token but no longer used, because three heavy shadows side by side felt like a dashboard template. Nested surfaces use borders only |
| Focus | Global `:focus-visible` = 2px solid blue, 2px offset. Visually hidden inputs use `peer-focus-visible:focus-ring-peer` on their visible proxy |
| Motion | 150 ms colour/border/transform on buttons, chips and switch; `active:translate-y-px` press feedback; 200 ms on row completion background, progress width and plan dimming; spinner and skeleton pulse. All disabled under `prefers-reduced-motion` (global rule verified in the served CSS; looping animations also carry `motion-reduce:animate-none`) |

## 4. Breakpoints and responsive layout

Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280.

| Target | Layout |
|---|---|
| **Desktop 1440** | Intro row (title left, Today/IST chips right). Two columns: 376px sticky configuration card (`top: 4rem` when viewport height `>= 820px`) · summary + plan (`minmax(0, 1fr)`). Session rows show an unwrapped `11rem` time column alongside description + status/action (`@xl` container query). |
| **Laptop 1024** | Two columns (`356px` sticky-when-tall configuration sidebar · `minmax(0, 1fr)` summary + plan). `SubjectSelector` uses a 2×2 grid; session rows use a clean 2-column layout (`@lg` container query) with time/duration above title/objective so descriptions never wrap into narrow columns. Sticky is automatically relaxed below `820px` viewport height so `Generate plan` is never clipped off-screen. |
| **Tablet 768** | Single column. Config card puts Exam date and Study time side by side (`md:grid-cols-2`), and subject pills fit on one row. Progress stats in 4 columns; full-width session cards use the 3-column `@xl` row layout. |
| **Mobile 390** | Single column with 16px gutters. Stacked fields, full-width Generate, subject pills wrap cleanly, progress stats 2×2, stacked session rows with `44px` action targets, context chips wrap their values instead of truncating. |

Verified 28 Nov 2026: `document.documentElement.scrollWidth` equals the viewport width at `320`, `375`, `390`, `768`, `1024`, `1280`, and `1440px`, and no element extends past the right edge.

The configuration column is sticky on desktop viewports (`>= 1024px` wide and `>= 820px` tall via `.workspace-sticky-config`) so it stays anchored during multi-day scrolling without trapping `Generate plan` below short laptop viewports.

## 5. Component inventory

| Component | Location | Notes |
|---|---|---|
| `Button` | `components/ui` | `primary` / `secondary` / `ghost`; `md` 44px / `sm` 36px; `type="button"` by default |
| `Card` | `components/ui` | Renders `div` / `section` / `aside`; optional elevation |
| `Badge` | `components/ui` | Tones neutral / info / success / warning / danger; always has text |
| `Field`, `FieldError`, `fieldDescribedBy` | `components/ui` | Label + hint + error; ids wired to `aria-describedby` |
| `Switch` | `components/ui` | `button role="switch" aria-checked` with labelledby/describedby |
| `Spinner`, `Skeleton` | `components/ui` | Decorative; paired with text or a live region |
| `RetryCountdown` | `components/ui` | `role=timer` seconds remaining (Prompt 6) |
| `AppHeader`, `BikiWordmark`, `WorkspaceLayout` | `components/layout` | Shell and three-area grid |
| `ConfigurationPanel`, `ExamDateField`, `DailyTimeSelector`, `SubjectSelector`, `ReplanningToggle` | `features/planner/components` | Controlled and presentational |
| `StudyPlanSection`, `DayGroup`, `StudySessionCard` (row), `SessionCompletionControl`, `PlanContextBar` | `features/planner/components` | Plan rendering |
| `PlanEmptyState`, `PlanLoadingState`, `PlanRecoveryPanel` + `RecoveryActions`, `PlanEmptyResultState` | `features/planner/components` | Plan-area states |
| `ProgressSummary`, `ProgressStat`, `ProgressBar` | `features/progress/components` | Summary states |
| `DevToolsPanel` | `dev/` | Development-only mock-API scenario selector |

No dialog exists yet. The assessment makes a drawer/modal optional (p.1), and no secondary action needs one so far. If one is added (Prompt 8), it must have a name, focus management and focus return (R-A11Y-05).

## 6. Accessibility in the implementation

- Landmarks: skip link to `main`; `header`; one `main`; the developer preview is an `aside` outside `main`. Each of the three areas is a `section` labelled by its heading.
- Every control has a programmatic label: exam date and minutes via `<label for>`; subjects via `fieldset`/`legend`; the switch via `aria-labelledby` (exact PDF text) plus `aria-describedby` describing its effect; each session checkbox has a full name ("Mark Science, Tue 8 Dec, 5:45 pm as complete").
- Errors set `aria-invalid` and are appended to `aria-describedby` (unit-tested).
- Generate is disabled with a visible reason linked by `aria-describedby`.
- The progress summary sits in an `aria-live="polite"` region; the progress bar exposes `role="progressbar"` with value and text.
- Keyboard pass (27 Nov 2026, built-in browser): Tab reached the presets, subject checkboxes, steppers and switch in order. Space selected a subject and toggled the switch; the description updated; a blue 2px focus outline was visible.

## 7. Primary-action hierarchy (R-RESP-05)

There is one solid blue button on screen: **Generate plan**. It sits at the end of the form, which is where the learner finishes their choices, and is full width at every breakpoint so it reads as the conclusion of the configuration card. Retry is a secondary (white) button inside the error panel, next to the explanation. Per-session completion is a checkbox pill, not a button, so it never competes with Generate. The empty-state "Start with your exam date" is secondary: it only moves focus to the first field.

## 8. Prompt 6 refinement (27 Nov 2026)

Reviewed in the browser before changing anything. Screenshots taken in Claude's built-in browser (stored outside the repo):

* **Before:** desktop `/Users/maddy/.claude/projects/-Users-maddy-Projects-biki-study-planner/99ccbf07-ed9d-4fc7-9d87-693ebe4be05c/tool-results/mcp-Claude_Browser-blob-1795786355911-faiv5p.jpg`, plan area `…-1795786361926-q1sg0b.jpg`, mobile `…-1795786362489-pp7r76.jpg`
* **After:** desktop `…-1795786922660-svd58l.jpg`, failure row `…-1795787037340-kdeks2.jpg`, 429 panel `…-1795786947128-kaol0e.jpg`, tablet `…-1795787042707-0fz4ry.jpg`, mobile `…-1795787062822-utqms1.jpg`

| Finding (before) | Change |
|---|---|
| Every session a tall card with a solid green button: 9 competing "primary" buttons; ~380 px per session on mobile | Sessions are **rows in one bordered list per day** (time · subject tile + title/subject/objective · status + action). Completion is a secondary outline button, so Generate plan is again the only solid primary. Rows are ~230 px on mobile, with status and action on one line |
| Header with a fake initials avatar, 72 px tall | 56 px header: wordmark, "Study Planner", learner context as plain text (no avatar) |
| Hero-scale heading, chips for "Today"/"IST" | 26–30 px heading (same weight and tracking, one blue phrase); "Today is … · Times in IST" as one quiet line |
| Config card: icon tile header, switch in a filled box, summary in a nested card | Text-only header; switch row separated by a hairline; summary in a light off-white block with tighter rows |
| Progress: big percentage beside four tinted tiles | Compact: percentage + full-width bar, then four plain figures with hairline dividers, ordered Completed → Remaining → Planned → Sessions |
| Plan header: four context chips + boxed note + helper sentence | One line of label/value pairs, a schedule badge beside the title, the note as muted text |
| Empty state: icon tile, three boxed steps | Heading, one sentence, a numbered list, one secondary action |
| Error box: full red panel | One restrained panel per failure (tinted strip with coloured left edge; amber for waits/offline), with cause, safety line and recovery controls |
| Loading skeleton of two-column cards | Skeleton rows matching the new list |

Type scale after refinement: page title 26/30 px, card titles 18 px (`text-lg`), day headings 15 px, session titles 15 px, body/meta 14 px, figures 18–24 px. Control heights unchanged (44 px; 36 px compact from 640 px).

## 9. Prompt 8 Accessibility & Responsive Audit

- **Automated `axe-core` scan (WCAG 2.2 AA):** Executed in headless Chrome across first visit (`1440px`), generated plan (`1440px`), completed session (`1440px`), error/retry (`1440px`), and mobile (`390px`) — **0 violations** including `color-contrast`.
- **Responsive & touch refinements:** Mobile `Button` (`size="sm"`) and `DailyTimeSelector` presets raised to `44px` (`min-h-11` / `h-11` below `sm`), `Switch` hit area expanded with `before:-inset-y-2`, `WorkspaceLayout` grid left column given `min-w-0`, and `html` given `scroll-padding-top: 4.5rem` to clear the sticky header. Zero horizontal overflow verified at `320px`, `375px`, `390px`, `768px`, `1024px`, `1280px`, and `1440px`.
- **UI/UX Editorial Refinement:** Compacted `SelectionSummary` + `ConfigurationPanel` spacing, framed `PlanContextBar` as a hairline metadata strip, added `3px` completion/catch-up left accent rails on `StudySessionCard`, pill-framed `DayGroup` completion counters, and strengthened `ProgressStat` / `ProgressBar` typographic hierarchy (`docs/evidence/ui-refinement/DESIGN_AUDIT.md`).
- **Evidence:** [ACCESSIBILITY_AUDIT.md](evidence/prompt-8/ACCESSIBILITY_AUDIT.md) and screenshots in `docs/evidence/prompt-8/`, `docs/evidence/ui-refinement/`, and `docs/evidence/final/responsive/`.

## 10. Pending

- Annotated reference-to-implementation comparisons (R-DES-01): Prompt 10, using fresh captures.
- Final responsive screenshots for submission: Prompt 10.
