# Demo Video Recording Script (< 3 Minutes, ≤ 100 MB)

## Preparation

1. Start the dev server: `npm run dev` and open `http://localhost:5173` in Chrome (incognito window, clean `localStorage`, no browser DevTools open).
2. Set recording resolution to `1440×900` (or `1280×720`) at 30 fps; target MP4 (H.264, ~2–3 Mbps) so file size stays well under 100 MB (~35–55 MB for 2:45).
3. Keep the `DEV ONLY` scenario selector below the fold during the positive learner walkthrough; scroll to it explicitly only when demonstrating failure scenarios.

---

## Timeline & Narration

### 0:00 – 0:30 | Design & Workspace Overview
- **Show:** First-visit workspace at `1440px` beside a quick tab/window glance at `https://mybiki.in/`.
- **Narration:** *"This is BIKI Study Planner, built with React, TypeScript, and Tailwind CSS. It adapts BIKI's warm cream palette, Inter typography, and restrained blue primary action into a single-workspace planner with configuration on the left, compact progress on top, and day-grouped IST sessions on the right."*

### 0:30 – 1:15 | Positive Learner Workflow
- **Actions:**
  1. Click `Start with your exam date` (focus moves to Exam date).
  2. Pick `2026-12-10`, keep `120` min, select `Mathematics` and `History`, keep `Adjust future sessions` ON, click `Generate plan`.
  3. Show loading indicator → generated plan with `Adjustable schedule` and `Catch-up slot`.
  4. Click `Mark complete` on the first session → show `Completed` + updated Progress (`Completed`, `Remaining`, `1 of N`). Click `Mark incomplete` to show clean reversal.
- **Narration:** *"Progress is derived strictly from confirmed session state and reverses cleanly using per-session versioning."*

### 1:15 – 2:15 | Negative Scenarios & Recovery
- **Actions:**
  1. Scroll to the `DEV ONLY · Mock API scenario` bar and click **Configure** → select `HTTP 503 once, then success`, toggle `Science`, click `Generate plan` → show error panel preserving the previous confirmed plan → click `Retry` → succeeds.
  2. Select `Lost response (timeout after commit)`, click `Generate plan` → wait for timeout → show `plans` incremented on server (`replays: 0`) → click `Retry` → replays committed plan (`replays: 1`, zero duplicate plan).
  3. Select `Slow response (3.5 s)` → click `Generate plan` → immediately toggle a subject while loading → show stale cancellation notice.
  4. Select `Completion save fails (503)` → click `Mark complete` → show `Not saved` and unchanged Progress.
- **Narration:** *"Every failure keeps confirmed state safe. Bounded retries reuse the same operation ID for idempotent replay, and mid-flight input edits cancel stale requests."*

### 2:15 – 2:50 | Responsive Behaviour
- **Actions:** Resize browser (or use DevTools device toolbar cleanly without console): `1440px` → `768px` tablet → `390px` mobile. Scroll through configuration, compact progress, and session rows.
- **Narration:** *"At 768px and 390px, the workspace stacks cleanly with zero horizontal overflow and 44px touch targets."*

### 2:50 – 3:00 | Close
- **Show:** Return to `1440px` steady workspace.
- **Narration:** *"All 289 unit/integration tests and 16 Playwright E2E tests pass. Thank you."*
