# Physical VoiceOver Manual Test Checklist (macOS / MacBook M2)

**Status:** `NOT TESTED` *(No physical VoiceOver session has been run. Leave pending until tested personally on macOS.)*

---

## A. Start & Stop VoiceOver on macOS
- **Enable / Disable:** Press **`Command + F5`** (or `Fn + Command + F5` depending on Touch Bar / Function key settings, or System Settings → Accessibility → VoiceOver).
- **Basic navigation:** `VO` = `Control + Option`. Use `VO + Right/Left Arrow` (or `Tab` / `Shift + Tab` for interactive controls), `VO + Space` or `Enter`/`Space` to activate.

## B. First Visit
| Check | Status | Notes |
|---|---|---|
| Page title and landmarks (`header`, `main`, `section`) announced clearly | `NOT TESTED` | |
| Skip link (`B.I.K.I. Study Planner, go to workspace`) moves focus to `#main` | `NOT TESTED` | |
| Heading hierarchy (`h1` → `h2` → `h3`) is logical | `NOT TESTED` | |
| Exam date field label, hint, and validation error announced | `NOT TESTED` | |
| Daily study duration input, `−`/`+` steppers, and quick presets announced | `NOT TESTED` | |
| Subject `<fieldset>` / `<legend>` group and checkbox states announced | `NOT TESTED` | |
| Replanning toggle (`role="switch"`, `aria-checked`) announced | `NOT TESTED` | |
| `Generate plan` button enabled/disabled reason announced | `NOT TESTED` | |

## C. Generated Study Plan
| Check | Status | Notes |
|---|---|---|
| `Your study week` heading and schedule badge announced | `NOT TESTED` | |
| Day group headings and IST time ranges read clearly | `NOT TESTED` | |
| Session title, subject, objective, and `Catch-up slot` read clearly | `NOT TESTED` | |
| `Mark complete: <session>` and `Mark incomplete: <session>` buttons have clear names | `NOT TESTED` | |
| `Progress` summary stats (`Completed`, `Remaining`, `Planned`, `Sessions completed`) read clearly | `NOT TESTED` | |

## D. Dynamic Feedback & Live Regions
| Check | Status | Notes |
|---|---|---|
| `Generating your plan…` status announced politely | `NOT TESTED` | |
| `Saving…` / `Completed` / `Not done yet` announced without duplicate chatter | `NOT TESTED` | |
| Failed session update (`role="alert"`) announced clearly | `NOT TESTED` | |
| `429` `Retry-After` countdown does NOT spam every second (`aria-live="off"`), and `Retry is available.` is announced when ready | `NOT TESTED` | |
| Unsynced (`Not saved`) and corrupt storage recovery notices announced | `NOT TESTED` | |

## E. Keyboard Navigation
| Check | Status | Notes |
|---|---|---|
| Full flow operable with `Tab`, `Shift + Tab`, `Enter`, and `Space` only (no traps) | `NOT TESTED` | |

**Tester:** `________________` · **Date:** `________________`
