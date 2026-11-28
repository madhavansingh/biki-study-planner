# Demo Video Recording Checklist

**Constraints:** **Under 3 minutes** (`<= 180 s`) · **Maximum 100 MB** · Private submission only (do not post publicly).

Follow [DEMO_VIDEO_SCRIPT.md](DEMO_VIDEO_SCRIPT.md) for exact narration and actions.

## 1. Browser & macOS Setup
- [ ] Run `npm run dev` and open `http://localhost:5173` in an incognito Chrome window (`localStorage` clean).
- [ ] Close browser DevTools console/inspector so no debugging overlays appear.
- [ ] Set window size to `1440×900` (or `1280×720`) at 30 fps.
- [ ] On macOS: use **QuickTime Player** (`File → New Screen Recording`) or `Command + Shift + 5`, or OBS Studio.
- [ ] Check microphone audio levels before recording (clear narration, minimal background noise).

## 2. Scenarios & Timing (Target ~2:45 total)
- [ ] **0:00 – 0:30 Design overview:** Show `1440px` workspace and brief glance at `https://mybiki.in/` reference.
- [ ] **0:30 – 1:15 Positive workflow:** Empty-state CTA → Exam date `2026-12-10` → subjects → `Adjust future sessions` ON → `Generate plan` → mark session complete → verify Progress updates → reverse completion.
- [ ] **1:15 – 2:15 Negative & recovery:** Scroll to `DEV ONLY` bar and click **Configure** → demonstrate `HTTP 503 once`, `Lost response` (timeout + `Retry` replay with `replays: 1`), `Slow` mid-flight subject edit cancellation (`SM-13`), and `Completion save fails` (`Not saved` + unchanged Progress).
- [ ] **2:15 – 2:50 Responsive behaviour:** Resize cleanly to `768px` tablet and `390px` mobile; scroll configuration, compact progress, and session rows.
- [ ] **2:50 – 3:00 Close:** Return to `1440px` steady workspace.

## 3. Export & File Verification
- [ ] Export as `.mp4` (H.264, 1080p or 720p, ~2–3 Mbps bitrate).
- [ ] Verify duration is **strictly < 3:00**.
- [ ] Verify file size is **<= 100 MB** (`ls -lh <video-file>`).
- [ ] Watch full recording start-to-finish to confirm audio sync, readability, and no exposed secrets/PDF/console.
