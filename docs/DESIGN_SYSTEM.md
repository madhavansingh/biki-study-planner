# Design System — BIKI Study Planner

Requirements: R-VIS-01..09, R-RESP-01..05, R-A11Y-01..07, R-DES-01 ([ASSESSMENT_REQUIREMENTS.md](ASSESSMENT_REQUIREMENTS.md)).

## 1. Reference sources

| Reference | URL | Source of URL | Live check |
|---|---|---|---|
| BIKI public website | https://mybiki.in/ | Hyperlink in PDF p.2 | `VERIFIED` — inspected 27 Nov 2026 |
| BIKI teacher section | https://mybiki.in/#teachers | Hyperlink in PDF p.2 | `VERIFIED` — inspected 27 Nov 2026 |
| BIKI study planner section (not cited by PDF; closest analogue found on the site) | https://mybiki.in/#planner | Site navigation | `VERIFIED` — inspected 27 Nov 2026 |

AIRMAN's own inspection date per the PDF: 26 Nov 2026 (p.2).

**How the live check was done (27 Nov 2026):** the page was opened in Claude's built-in browser and computed styles were read with `getComputedStyle` on `body`, headings, buttons, cards, inputs and the `#teachers` / `#planner` sections. No screenshots were saved into the repository. Values below marked "observed" come from that check; a visual screenshot pass is still `PENDING VERIFICATION` in Prompt 2.

### 1.1 Observed facts

- `:root` custom properties on mybiki.in exactly match the PDF tokens, plus extras: `--blue2: #0078d8`, `--sky: #dfedff`, `--mint: #dff7e8`, `--radius: 22px`, `--shadow: 0 25px 65px rgba(29,36,41,.095)`.
- `body`: `font-family: Inter, Arial, system-ui, sans-serif`; background `#FFFAF1`; colour `#171A1E`; 16px.
- `document.fonts` was empty — the site does **not** load Inter as a web font; it relies on a locally installed Inter and otherwise falls back to Arial. **Implication:** to match the reference reliably we should self-host Inter (SIL OFL 1.1; licence must be disclosed per R-AI-03). `PROPOSED`, see DECISIONS D-12.
- Headings: very heavy and tightly tracked — H1 ≈ 54px / 900 / letter-spacing ≈ −0.063em; H2 ≈ 45px / 700 / ≈ −0.055em; H3 27–36px / 700–850.
- Primary CTA: ink background `#171A1E`, white text, 13px / weight 750, padding 14×20, height 46px, radius 7px. Secondary CTA: `rgba(255,255,255,.6)` on cream, same metrics. Blue `#075ABA` used for accent buttons (language toggle, icon buttons) and blue text on white.
- Cards: white, 1px soft border (`#DFE6E7`, `#D3E2F4` in teachers), radius 20–25px, large soft shadow `0 25px 65px rgba(29,36,41,.094)`, padding 23–29px.
- Teacher section: background `#CBE2FF` (light blue band) with white app-like cards ("Teacher workspace · demo"), eyebrow label 11px / 850 uppercase.
- Planner section (`#planner`, background `#EFF3E7`): labels 12px / 800; subject chips are pill labels (radius 20px, height 41px) tinted per subject — Math `#D9EBFF`, Science `#D5F6E5`, English `#FFF1BA`, History `#FFE1DA`; session tiles radius 7px tinted `#E1F1FF` / `#E3F8ED` / `#FFF2CC`, text `#3C4952`; date input height 44px, radius 10px, border `#D7E0E6`, bg `#FBFDFF`. It already includes the label "Adjust future sessions when I fall behind".
- Section backgrounds alternate between warm tints (`#FFFAF2`, `#FFF4DC`, `#FFF7E5`, `#FFF2D0`) and cool/green tints (`#CBE2FF`, `#DDF8E7`, `#EFF3E7`).

## 2. Colour tokens

### 2.1 Reference tokens (`REQUIRED`, PDF p.2)

| Token | Hex | PDF use | Contrast on Cream | on White | Allowed for text? |
|---|---|---|---|---|---|
| `cream` | `#FFFAF1` | Main warm surface | — | — | Surface only |
| `off-white` | `#FBF7EE` | Secondary surface | — | — | Surface only |
| `ink` | `#171A1E` | Primary text | 16.79 | 17.46 | Yes, all sizes |
| `muted` | `#5F6874` | Supporting text | 5.43 | 5.65 | Yes, all sizes (AA) |
| `border` | `#DFE2DC` | Dividers, card edges | 1.26 | 1.31 | No. Decorative edges only (see §2.3) |
| `blue` | `#075ABA` | Primary action/accent | 6.35 | 6.60 | Yes; white on blue = 6.60 |
| `yellow` | `#FFBE29` | Selective emphasis | 1.60 | 1.66 | **No.** Fill only, with ink text (10.52) |
| `coral` | `#FF7661` | Selective emphasis; validate contrast | 2.52 | 2.62 | **No.** Fill/decoration only, ink text on it (6.66) |
| `teal` | `#19C6AE` | Selective emphasis; validate contrast | 2.08 | 2.16 | **No.** Fill/decoration only, ink text on it (8.09) |
| `green` | `#127B63` | Success text/icon accent | 5.00 | 5.20 | Yes (AA normal text) |

Contrast ratios computed 27 Nov 2026 with the WCAG 2.x relative-luminance formula. AA thresholds: 4.5:1 normal text, 3:1 large text and non-text UI.

### 2.2 Derived tokens (`PROPOSED` — validate in Prompt 2)

| Token | Hex | Purpose | Check |
|---|---|---|---|
| `danger` | `#B3261E` | Error text/icons (coral fails for text) | 6.29 on cream, 6.54 on white |
| `danger-surface` | coral at ~15% on white | Error banner fill | Text on it must be ink/danger |
| `control-border` | `#767F89` | Form-control outlines (needs ≥3:1 non-text contrast) | 3.91 cream, 4.06 white |
| `sky` | `#DFEDFF` | Info surface (from site `:root`) | Fill only |
| `mint` | `#DFF7E8` | Success surface (from site `:root`) | Fill only |
| `subject-math/science/english/history` | `#D9EBFF` / `#D5F6E5` / `#FFF1BA` / `#FFE1DA` | Subject tints (observed on `#planner`) | Ink text only |
| `focus` | `blue` `#075ABA` | 2px focus ring + 2px offset | 6.35 on cream |

### 2.3 Semantic usage rules

- **Primary action** (Generate plan): solid fill. `PROPOSED`: blue `#075ABA` fill (PDF calls blue the "primary action" colour), while the site's hero CTAs use ink. Final choice documented in DECISIONS D-13 after comparison.
- **Success / completed:** green text or icon + check glyph + "Completed" text. Never colour alone (R-A11Y-06).
- **Error:** `danger` text + icon + message; coral only as a decorative fill.
- **Warning / rate limited:** yellow fill with ink text + clock icon + countdown text.
- **Unsynced / saving:** muted text + spinner/badge with words ("Saving…", "Not saved").
- Form controls use `control-border` (≥3:1, WCAG 1.4.11); cards may keep the softer reference `border` because card edges are not interactive boundaries.

## 3. Typography

| Role | Size / line-height (desktop) | Weight | Tracking | Mobile |
|---|---|---|---|---|
| Display (workspace title) | 40 / 44 | 800 | −0.04em | 30 / 34 |
| H2 (area titles) | 24 / 30 | 700 | −0.02em | 22 / 28 |
| H3 (day headers, card titles) | 18 / 24 | 700 | −0.01em | 18 / 24 |
| Eyebrow | 12 / 16, uppercase | 800 | +0.06em | 12 / 16 |
| Body | 16 / 24 | 400 | 0 | 16 / 24 |
| Label | 14 / 20 | 700 | 0 | 14 / 20 |
| Meta (time, duration) | 14 / 20 | 500 | 0 | 14 / 20 |
| Helper / error | 14 / 20 | 500 | 0 | 14 / 20 |
| Button | 15 / 20 | 750 | 0 | 15 / 20 |

Font stack: `Inter, Arial, system-ui, sans-serif` (matches reference). **Deliberate adaptation:** the reference uses 10–12px for chips, labels and session tiles. We set a **14px minimum** for any information-bearing text so mobile is not "a shrunk desktop" (R-A11Y-07). Display sizes are smaller than the marketing hero because this is a working tool, but keep the heavy weight and negative tracking that identify BIKI.

## 4. Spacing, radius, elevation

- **Spacing scale (4px base):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Maps to Tailwind defaults `1, 2, 3, 4, 5, 6, 8, 10, 12, 16` — no arbitrary values.
- **Control heights:** 44px for all inputs, buttons and chips (aligns with the reference 44–46px and the 44px touch-target guideline). Compact icon buttons: 36px visual with 44px hit area.
- **Radius:** `sm` 8px (inputs, session tiles), `md` 12px (buttons — reference 7px, rounded up slightly for consistency with inputs; **adaptation to confirm in Prompt 2**), `lg` 22px (cards — reference `--radius`), `full` (chips, switch).
- **Elevation:** `card` = `0 25px 65px rgba(29,36,41,.095)` (reference `--shadow`) used sparingly on the main workspace cards; nested surfaces use border only.
- **Icons:** 20px in controls, 16px inline with meta text, 8px gap to text.

## 5. Components

| Component | Spec (`PROPOSED`) | A11y |
|---|---|---|
| Button — primary | 44px, blue fill, white 15/750, radius md, px-5; disabled = 40% opacity + `aria-disabled` reason text nearby | Visible focus ring |
| Button — secondary | 44px, white/60% on cream, ink text, 1px `control-border` | — |
| Button — ghost | Text only, blue | Underline on hover/focus |
| Date input | Native `<input type="date">`, `min` = demo date + 1, 44px, radius sm | `<label for>`; error via `aria-describedby` + `aria-invalid` |
| Daily minutes | Number input with −/+ steppers (step 15) so invalid values can still be typed and explained (see DECISIONS D-09) | Same as above; unit "minutes/day" in label |
| Subject chips | `<fieldset>` + `<legend>` + checkbox-backed pills tinted per subject; selected shows check icon | Group error on fieldset |
| Switch | `<button role="switch" aria-checked>` or checkbox styled as switch; label exactly "Adjust future sessions when I fall behind"; helper text explains current effect | Space/Enter toggles |
| Card | White, radius lg, 1px `border`, padding 24 (desktop) / 16 (mobile) | Section headings for landmarks |
| Session card | Subject tint stripe + subject name + time (Asia/Kolkata) + duration + completion control (checkbox "Mark complete") + sync badge | Checkbox label includes subject and time |
| Progress summary | 4 stat tiles: Planned, Completed, Remaining (minutes), Sessions done `x / y` + progress bar with text | `aria-live="polite"` on totals |
| Alert / error banner | Icon + title + cause + recovery action(s) | `role="alert"` for errors, `role="status"` for info |
| Dialog / drawer (optional) | Named, focus trapped, Esc closes, focus returns to trigger | R-A11Y-05 |
| Dev scenario selector | Dashed `control-border`, monospace label "DEV · Scenario", outside `<main>` | Labelled as developer tool |

## 6. Layout and responsive targets

| Breakpoint | Width target | Layout (`PROPOSED`) |
|---|---|---|
| Desktop | 1440px | Max content 1200px centred. Header + 12-col grid: Config card (4 cols, sticky) · Plan area (8 cols) with Progress summary strip above the day grid. |
| Tablet | 768px | Single column: Config card → Progress summary (2×2 tiles) → Plan days as stacked cards. |
| Mobile | 390px | Single column, 16px gutters; Generate button full width; progress summary compact 2×2; sessions as full-width list per day; scenario selector collapsed in a `<details>`. |

**Primary action hierarchy (R-RESP-05):** Generate plan is the only solid blue button on screen; Retry appears in the error banner as a secondary button next to the explanation; per-session completion uses checkboxes, not buttons, so they never compete with Generate. On mobile, Generate sits at the end of the form (natural completion point), full width. Final rationale to be written in `REPORT.md`.

## 7. Accessibility checklist

- Semantic `<form>`, `<label>`, `<fieldset>/<legend>`; one `<main>` landmark; headings in order.
- Visible focus ring (2px blue + 2px offset) on every interactive element.
- Completion and switch operable with keyboard (Space/Enter) and screen readers announce state.
- Errors: text, icon and `aria-invalid`; summary announced via `aria-live`.
- No colour-only signals; status always has text.
- Min 14px information text; 44px targets; content reflows at 390px without horizontal scroll.
- `prefers-reduced-motion` respected for any transitions.

## 8. Deliberate adaptations (to record in REPORT.md)

| # | Reference | Adaptation | Reason |
|---|---|---|---|
| A1 | 10–12px chips/labels/tiles | 14px minimum | R-A11Y-07 readability |
| A2 | Coral/teal/yellow as accents | Not used for text; new `danger` token | R-VIS-05 contrast |
| A3 | Inter not loaded as a web font | Self-host Inter | Consistent rendering on reviewer machines |
| A4 | Marketing-scale headings | Smaller, same weight/tracking | Product workspace density |
| A5 | Soft `#DFE2DC` borders on inputs | Darker `control-border` on form controls | WCAG 1.4.11 |

## 9. Design evidence plan (R-DES-01)

Three annotated reference-to-implementation comparisons (`PENDING`, produced in Prompt 10 from real captures):

1. **Teacher workspace card ↔ Planner workspace card** — card radius, border, shadow, eyebrow, heading weight.
2. **BIKI `#planner` controls ↔ Configuration area** — subject chips, date field, switch label, control heights.
3. **BIKI CTA / colour use ↔ Generate + progress summary** — action treatment, semantic colour, adapted text sizes.
