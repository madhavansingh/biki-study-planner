# Submission Checklist

Source: PDF p.1, p.6–7 (§07–§09).

**Owner-only items** (the assistant must not perform them): independent owner verification, physical VoiceOver test, private GitHub visibility check, untracking `AIRMAN_AI_Frontend_Assessment.pdf`, final commit/push, recording the commit SHA, recording/uploading the demo video, and submitting the form.

## 1. Completed and verified (Repository & Automated Evidence)

- [x] Runnable source repository with lockfile (`package-lock.json`) and documented setup commands (`npm install`, `npm run dev`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run test:e2e:prod`)
- [x] Local execution works without external hosting (p.7)
- [x] No AIRMAN private code, credentials, real student data, or unsanitised HTML (p.5, p.7)
- [x] Dev scenario selector (`DevToolsPanel`) marked `DEV ONLY` outside `<main>` and excluded from production builds (p.5)
- [x] Required documents present: [README.md](../README.md), [STATE_MATRIX.md](STATE_MATRIX.md), [REPORT.md](REPORT.md), [AI_USAGE.md](AI_USAGE.md)
- [x] `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check` exit `0`
- [x] `npm test` passes (**32 files, 289/289**); `npm run test:coverage` (**93.2%** statements, **88.46%** branches, **95.73%** functions, **93.9%** lines)
- [x] `npm run test:e2e` passes (**15/15**); `npm run test:e2e:prod` passes (**1/1**)
- [x] `axe-core` WCAG 2.2 AA passes (**0 violations**); responsive overflow `0` across `320px–1440px`
- [x] Responsive screenshots at `1440px`, `768px`, `390px` in `docs/evidence/final/responsive/`
- [x] Three annotated design comparisons in `docs/evidence/final/design-comparisons/` (`https://mybiki.in/`, `https://mybiki.in/#teachers`, `https://mybiki.in/#planner`)
- [x] Live review preparation guide in `docs/evidence/final/LIVE_REVIEW_PREPARATION.md`
- [x] Demo video script & recording checklist in `docs/evidence/final/DEMO_VIDEO_SCRIPT.md` and `docs/evidence/final/VIDEO_RECORDING_CHECKLIST.md`

## 2. Requires owner verification

- [ ] **Independent AI output check (`docs/AI_USAGE.md` §4):** Run the HTTP `429 Retry-After` manual check in `docs/evidence/final/OWNER_VERIFICATION_LOG.md` §2 and update `docs/AI_USAGE.md` §4 with your actual observed result and date.
- [ ] **Physical VoiceOver test:** Run the macOS (`Command + F5`) checklist in `docs/evidence/final/VOICEOVER_MANUAL_TEST.md` and record `PASS`/`FAIL` notes.
- [ ] **Private GitHub repository visibility:** Open `https://github.com/madhavansingh/biki-study-planner/settings` → Danger Zone → verify repository is **Private** and the reviewer account named in the invitation has access.

## 3. Requires owner action (Git, Video & Submission)

- [ ] **Untrack AIRMAN PDF safely (preserve local file):** Run `git rm --cached -- AIRMAN_AI_Frontend_Assessment.pdf`
- [ ] **Review, commit, and push manually:** `git add` / `git commit` / `git push`
- [ ] **Final commit SHA:** `[PENDING — paste final commit SHA after manual commit]`
- [ ] **Record demo video:** Under **3 minutes**, **≤ 100 MB** (follow `docs/evidence/final/VIDEO_RECORDING_CHECKLIST.md`), not posted publicly (p.7)
- [ ] **Submit assessment:** Submit repository URL, final commit SHA, and demo video through the **existing assessment submission form specified in the invitation** (within 48 elapsed hours)
