# Progress log

This is the project's memory. Update it at the end of every work session: what was done, what's
next, and any decisions or open questions. Newest entries go first.

---

## Day 2 (setup part) — 2026-12-03 ✅
**Done**
- PR #1 merged into `main`. The repo was made **public** (the user chose this over GitHub Pro or Cloudflare).
- GitHub Pages turned on (Source = GitHub Actions). The "Deploy to GitHub Pages" run succeeded.
  The first automatic run failed only because Pages wasn't enabled yet.
- Live URL: https://amarshehu.github.io/sign-language-translator/
- Note: this cloud container can't reach github.io (blocked by the proxy), so the user checks the live site.
- Added a public documentation set: `docs/HOW-IT-WORKS.md`, `docs/ARCHITECTURE.md` (Mermaid diagrams,
  all checked to render), `docs/DECISIONS.md` (ADRs) and `docs/EXPLAIN-IT.md` (pitches, Q&A, glossary).
  The README now has badges, the live link and a docs index. The user wants the repo to explain itself.
- Started the public development diary `docs/devlog/` (Day 1 and Day 2 pages).
- **Next session:** the user tests the live app first, then we work. They asked for no app changes until then.
- **Rule going forward:** every feature updates the docs too: HOW-IT-WORKS for new parts, DECISIONS for new choices.

**Next**
- The user tests the live app tomorrow on desktop and phone, then reports bugs and needed edits.
- Then the rest of Day 2: PWA manifest, offline cache, and mobile fixes from the user's feedback.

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
