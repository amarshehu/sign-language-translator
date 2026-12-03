# Progress log

This is the project's memory. Update it at the end of every work session: what was done, what's
next, and any decisions or open questions. Newest entries go first.

---

## Day 1 — 2026-12-03 ✅
**Done**
- Replaced the planned Python desktop app with a **browser app** (TypeScript, Vite and MediaPipe Tasks
  Vision). Python is now used only for model training (Day 3+).
- Hand tracking with landmark overlay, a k-NN classifier, a hold-to-commit stabilizer, transcript,
  Speak, Backspace and Clear.
- Teach mode: record 40 frames per letter, saved in localStorage, with validated import and export.
- Security: CSP injected at build time, self-hosted model and WASM (`public/models`, `public/wasm`
  copied by postinstall), no secrets, no outbound calls.
- CI workflow, GitHub Pages deploy workflow (on push to `main`), and Dependabot.
- 20 unit tests pass. The production build was checked in headless Chromium with a fake camera, with no CSP errors.

**Next (Day 2)**
- User merges the branch into `main` and sets Pages → Source = GitHub Actions.
- PWA manifest and offline cache, then mobile testing and fixes.

**Decisions**
- No backend and no API keys at all. This is the strongest protection: there is nothing to steal.
- Feedback will go through pre-filled GitHub Issues (Day 8), not a custom server.
- The feature vector is 21 landmarks × xyz, wrist-relative, left hand mirrored, max-distance scaled
  (`src/features.ts`). The Python training code **must** match it exactly.

**Open questions**
- Second target language after ASL (Albanian Sign Language?), and who can provide signing data?
