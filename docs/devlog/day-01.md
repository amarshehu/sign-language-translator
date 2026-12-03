# Day 1: Foundations
**Date:** 2026-12-03 · **Commit:** [`e910e8c`](https://github.com/amarshehu/sign-language-translator/commit/e910e8c) · **Pull request:** [#1](https://github.com/amarshehu/sign-language-translator/pull/1)

## Goal
Go from an empty repo to a working app that tracks a hand through the camera, plus the security and
automation needed to publish it safely.

## Key decision: browser instead of Python
The original plan (in the first README) was a Python desktop app. It was changed to a **web app** so
LinkedIn testers can try it by clicking a link, including on phones. Python is kept for training the
model later. Full reasoning: [DECISIONS.md → 001](../DECISIONS.md#001-a-browser-app-instead-of-a-python-desktop-app).

## What was built
| Part | File | Result |
|---|---|---|
| Camera and hand tracking | [`src/tracker.ts`](../../src/tracker.ts) | MediaPipe finds 21 hand points per frame (GPU, with CPU fallback) |
| Feature normalization | [`src/features.ts`](../../src/features.ts) | 63 numbers that ignore hand position, size and left/right |
| Letter recognition | [`src/classifier.ts`](../../src/classifier.ts) | k-nearest-neighbours with confidence and an "unknown" threshold |
| Stable typing | [`src/stabilizer.ts`](../../src/stabilizer.ts) | Hold a sign for 0.7 s to type it, lower the hand to add a space |
| Teach mode and storage | [`src/dataset.ts`](../../src/dataset.ts) | Record, save, export and import samples, with every import validated |
| UI | [`index.html`](../../index.html), [`src/main.ts`](../../src/main.ts), [`src/style.css`](../../src/style.css) | Mirrored camera, skeleton overlay, live letter, transcript, Speak |
| Tests | [`tests/`](../../tests) | 20 unit tests |
| Automation | [`.github/workflows/`](../../.github/workflows) | CI on every change, auto-deploy on merge, weekly Dependabot |

## Key code
The heart of recognition is making every hand comparable ([`src/features.ts`](../../src/features.ts)):
```ts
const x = (p.x - wrist.x) * mirror;   // wrist becomes the origin, and left hands are mirrored
const y = p.y - wrist.y;
const z = p.z - wrist.z;
...
for (let i = 0; i < out.length; i++) out[i]! /= maxDist;   // same size whatever the camera distance
```

The security policy is injected into every production build ([`vite.config.ts`](../../vite.config.ts)):
```ts
"script-src 'self' 'wasm-unsafe-eval'",   // only our own scripts and WebAssembly
"connect-src 'self' data: blob:",         // the page cannot send data to any other server
```

## Problems and fixes
| Problem | Fix |
|---|---|
| Vite's dev server injects inline styles, which a strict CSP blocks | The CSP is added only to production builds, through a small Vite plugin |
| A brief low-confidence flicker could make one held letter type twice | The stabilizer only resets on a *different* confident sign (covered by a test) |
| Loading MediaPipe from Google's CDN would need a looser CSP and trust in a third party | The model and WASM are self-hosted (`public/models`, `scripts/copy-wasm.mjs`) |

## Verification
- `npm test`: **20/20 passed**.
- The production build was run in headless Chromium with a simulated camera. The model loaded, the camera
  started, and there were **no console or CSP errors**.
- Not yet tested with a real hand on a real device. That's Day 2.

## Next
Publish the app on GitHub Pages and test it on real phones.
