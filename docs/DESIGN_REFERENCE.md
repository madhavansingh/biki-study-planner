# Design Reference Record

Required by PDF p.2: "Record the reference URL/date and explain any deliberate adaptation." This file records what was actually inspected, how, and what it led to. The implemented system is in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## 1. Sources and inspection log

| # | Reference | URL | Origin of URL | Inspected | Method |
|---|---|---|---|---|---|
| 1 | BIKI public website | https://mybiki.in/ | Hyperlink in PDF p.2 | 27 Nov 2026 (Prompts 0 and 2) | Claude's built-in browser: screenshots at 1440px and 390px, plus `getComputedStyle` reads on header, headings, buttons, cards, inputs |
| 2 | BIKI teacher section | https://mybiki.in/#teachers | Hyperlink in PDF p.2 | 27 Nov 2026 (Prompt 2) | Screenshot at 1440px, plus computed styles of the "Teacher workspace · demo" and "Learning Analytics" cards |
| 3 | BIKI study planner section | https://mybiki.in/#planner | Site navigation ("Study planner") — not cited by the PDF | 27 Nov 2026 (Prompt 2) | Screenshots at 1440px and 390px, plus computed styles of controls, session tiles, status pill |
| 4 | Assessment PDF p.2 | `AIRMAN_AI_Frontend_Assessment.pdf` | Repository root | 27 Nov 2026 | Text and token table read. **Embedded images checked:** the PDF contains only two image objects (513×100 px: the AIRMAN logo and its transparency mask). It has **no** embedded BIKI reference screenshots, so the live site is the only visual reference. |

AIRMAN's own inspection date stated in the PDF: 26 Nov 2026.

**Limitations**

- Screenshots were captured in the built-in browser for analysis. They were **not** saved into the repository, because they contain BIKI photography and illustrations we have no permission to redistribute. The annotated comparisons (R-DES-01, Prompt 10) will need fresh captures, with the owner deciding how to present them.
- Only the public marketing site was inspected. No authenticated BIKI product UI was available.
- The site may change after 27 Nov 2026. Values below are as observed on that date.

## 2. Observed design characteristics

### 2.1 Global

| Aspect | Observation |
|---|---|
| Tokens | `:root` defines exactly the PDF palette plus `--blue2 #0078d8`, `--sky #dfedff`, `--mint #dff7e8`, `--radius 22px`, `--shadow 0 25px 65px rgba(29,36,41,.095)` |
| Font | `Inter, Arial, system-ui, sans-serif`. `document.fonts` is empty, so Inter is **not** loaded as a web font: machines without Inter installed see Arial. |
| Body | Cream `#FFFAF1` background, ink `#171A1E` text, 16px |
| Headings | Very heavy with tight negative tracking: hero H1 ≈ 54px / 900 / −0.063em; section H2 45–63px / 700 / ≈ −0.055em. A second line or phrase is often set in blue `#075ABA` ("B.I.K.I. helps it go further.", "adapts."). |
| Eyebrows | 10–11px, weight 850, letter-spacing ≈ 0.17em, uppercase, often preceded by a short horizontal rule |
| Lead text | 17px, muted `#59646F` |

### 2.2 Header

- Sticky, height ≈ 83px (69px mobile), `rgba(255,250,241,.95)` with `backdrop-filter: blur(20px)` and a 1px bottom edge `#E2DED5`.
- Logo: an image (`.official-logo`) reading "B.I.K.I." with coloured full stops, beside a two-line 9px uppercase tagline.
- Centre nav: 12px / 700 links. Right: dark CTA (ink fill, white, 13px / 750, 44px high, 7px radius). On mobile the nav collapses into a hamburger menu.

### 2.3 Teacher section (`#teachers`)

- Light blue band `#CBE2FF`. H2 in ink with the second line in blue.
- **Teacher workspace card:** white, border `#D3E2F4`, radius 22px, padding 23px, shadow `0 25px 65px rgba(29,36,41,.094)`. Header row: B.I.K.I. mark plus a muted uppercase tag "TEACHER WORKSPACE · DEMO". Title "Create with your own content" at 19px / 700.
- **Option tiles:** 102px high, radius 12px, border `#E6EBF0`, background `#F9FBFC`. Selected: background `#E8F4FF` with border `#7FB7EF`.
- **Primary product action:** "✦ Generate with AI" uses **blue fill** `#075ABA` (46px, 7px radius, 13px / 750). Marketing CTAs elsewhere use ink fill.
- **Success panel:** mint `#E9F9F3`, radius 13px, green check disc.
- **Analytics card:** blue pill segmented control (`#075ABA` active, radius 18px). Subject bars are 10px rounded tracks `#F1F3F4` with fills: blue (Mathematics), teal (Science), yellow (English), coral (History). Percentages are bold. A small yellow-tint `#FFF8E6` insight box.

### 2.4 Study planner section (`#planner`)

- Section background `#EFF3E7` with a faint 1px grid pattern.
- Left **"Build a study week"** card (white, border `#E6E9E8`, radius 20px, padding 23px, 330px wide) with a 43px sky icon tile `#E9F3FF` holding a blue glyph.
- Controls: date input (44px, radius 10px, border `#D7E0E6`); "Study time per day" range slider with 30m/1h/2h/3h/4h ticks and a blue readout ("2 hours"); subject pills (41px, radius 20px) tinted Math `#D9EBFF`, Science `#D5F6E5`, English `#FFF1BA`, History `#FFE1DA`; a checkbox labelled **"Adjust future sessions when I fall behind"** (checked by default); a full-width dark CTA.
- Right **plan card**: eyebrow "AARAV'S SAMPLE STUDY PLAN", title "Your week, your rhythm.", mint status pill "Updated for 2 hours/day" (text `#25755C`), stat row (bold 18px figure + muted label: "14h planned this week · 21 study blocks · 3 subjects"), and a 7-column week grid. Session tiles use 7px radius, subject tint, 10px text in `#3C4952`. Secondary actions ("Mark Tuesday missed", "Reset progress") are white with a `#D5DEDC` border, 35px high.
- At 390px the cards stack and the week grid scrolls horizontally inside its card.

## 3. Implementation decisions taken from the reference

| Reference trait | Implemented as |
|---|---|
| Cream page, white rounded cards, big soft shadow | `bg-cream` page; `Card` = white, `border-border`, `rounded-card` (22px), `shadow-card` (reference value) |
| Sticky translucent header with hairline | `AppHeader`: sticky, `bg-cream/95 backdrop-blur-md`, `border-header-border` |
| Heavy, tight headings with one blue phrase | H1 "Plan your week **before the exam.**": 800 weight, −0.045em, blue second phrase |
| Eyebrow with leading rule | "STUDY PLANNER" eyebrow with a 32px rule; "STUDY PLAN" eyebrow on the plan card |
| Planner layout: config card left, plan card right | `WorkspaceLayout`: 340–380px config column + flexible plan column at ≥1024px |
| Sky icon tile in the config card header | `IconTile` (sky background, blue glyph) |
| Subject tints | `subject-*` tokens on subject pills and session icon tiles |
| Subject accent colours (analytics bars) | Left accent stripe on session cards: blue / teal / yellow / coral (decorative; the subject name is always shown) |
| Selected option = sky + sky-border | Selected daily-time preset uses `bg-sky border-sky-border text-blue` |
| Blue fill for the product action ("Generate with AI") | **Generate plan** is the only blue-filled button (resolves DECISIONS D-13) |
| Mint success surface + green check | Completed sessions: mint pill, green check disc, the word "Completed" |
| Yellow-tint insight box | `DesignPreviewNotice` and the warning badge use `warning-soft` |
| Bold figure + muted label stats | `ProgressStat` tiles |
| 10px rounded progress track | `ProgressBar` (`h-2.5`, `bg-track`, blue or green fill) |
| Secondary actions white with grey border | `Button variant="secondary"` |

## 4. Deliberate adaptations

| # | Reference | Our implementation | Reason |
|---|---|---|---|
| A1 | 10–12px labels, chips and session text | Information text ≥ 14px. Only eyebrows are 12px (uppercase, bold) | Readable mobile text (R-A11Y-07) |
| A2 | Coral, teal and yellow used as accents | Never used for text. Errors use the derived `danger` colour (`#B3261E`) | Contrast (R-VIS-05) |
| A3 | Inter declared but not loaded | Inter Variable self-hosted via `@fontsource-variable/inter` (OFL 1.1) | Consistent rendering on reviewers' machines |
| A4 | Marketing-scale headings (45–63px) | 30px mobile / 40px desktop, same weight and tracking | A working tool needs density, not a hero |
| A5 | Light input borders (`#D7E0E6`, ≈1.3:1) | Form controls use `control-border` `#848E98` (3.33:1 on white) | WCAG 1.4.11 non-text contrast |
| A6 | Range slider for study time | Number input with ±15 steppers plus 30m–4h preset buttons | A slider cannot hold an invalid value, but SM-03 must show one (D-09). Presets keep the reference's quick-choice feel. |
| A7 | Toggle rendered as a checkbox | `role="switch"` control with a live description of its effect | The PDF asks for a true/false *switch* (p.1) |
| A8 | Week grid of 7 narrow columns that scrolls sideways on mobile | Day groups stacked vertically, with sessions in a 2-column grid from 640px | No horizontal scrolling; session text stays readable |
| A9 | Official logo image | Typographic "B.I.K.I." wordmark (Inter 900, coloured full stops) | The logo asset was not supplied for reuse. Swap in the official file if AIRMAN provides one. |
| A10 | Marketing navigation and "Try B.I.K.I." CTA | Product header: wordmark, "Study Planner" context, synthetic learner chip. No nav menu. | Single-task workspace; avoids unnecessary navigation |
| A11 | Section background bands and grid pattern | Plain cream page | Calm study surface; one tint per page is enough for a tool |
| A12 | 7px button radius | 8px (`rounded-lg`) | Aligns with the 10px inputs and 12px tiles on the same scale |
