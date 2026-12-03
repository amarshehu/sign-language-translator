# CLAUDE.md — project context for AI sessions

Read `docs/PROGRESS.md` first (newest entry = where we left off), then `docs/ROADMAP.md`.
At the end of every session, add a dated entry to `docs/PROGRESS.md` and tick items in the roadmap.
Every feature must also update the public docs: `docs/HOW-IT-WORKS.md` (how), `docs/DECISIONS.md` (why, as an ADR),
`docs/ARCHITECTURE.md` (diagrams) and `docs/EXPLAIN-IT.md` (Q&A) where relevant. The user presents this repo publicly.
Each working day gets a public diary page `docs/devlog/day-NN.md` (goal, what was built with file links, key code,
problems and fixes, verification, next) plus a row in `docs/devlog/README.md`. The user wants the whole project
documented from Day 1 to the last day.

## What this is
A browser app that reads sign language fingerspelling from the camera and shows the letters as text.
It is deployed to GitHub Pages for public testers (shared on LinkedIn). Everything runs on the device.

## Commands
- `npm ci` installs packages. Postinstall copies the MediaPipe WASM into `public/wasm`, which is gitignored.
- `npm run dev` starts the dev server (`--host` is on, so a phone on the same Wi-Fi can open it).
- `npm test` runs Vitest. `npm run build` type-checks and builds to `dist/`.

## Layout
- `src/features.ts`: landmarks → 63-dim normalized vector. **Any training code must match it exactly.**
- `src/classifier.ts`: the `Classifier` interface and k-NN (Teach mode). The trained model will implement the same interface.
- `src/stabilizer.ts`: turns the per-frame predictions into committed letters and spaces.
- `src/dataset.ts`: sample import and export, with strict validation (imports are untrusted input).
- `src/tracker.ts`: camera and MediaPipe HandLandmarker (GPU, with CPU fallback).
- `src/main.ts`: the UI and the main loop.
- `vite.config.ts`: injects the CSP into production builds only.
- `training/`: Python model training (Day 3+).

## Rules
- No secrets or API keys, ever. No calls to third-party hosts at runtime (CSP `connect-src 'self'`).
- Never use `innerHTML` with dynamic data. Validate anything imported.
- Keep the model and WASM self-hosted. Pin dependency versions exactly.
- Work on the session's `claude/...` branch. `main` deploys to production.
