# Design decisions

Each important choice in this project, the alternatives that were considered, and why. This is
written in the style of *Architecture Decision Records (ADRs)*, a common practice in engineering
teams for remembering **why** things are the way they are.

---

## 001: A browser app instead of a Python desktop app
**Status:** accepted (Day 1)

**Context:** the first plan was Python with OpenCV and TensorFlow running on a laptop. But the goal is
for people from LinkedIn to try it quickly, often on their phones.

**Options**
| Option | Testers need to… | Works on phones? |
|---|---|---|
| Python desktop app | install Python and packages, then run commands | ❌ |
| Native mobile app | install from an app store (review process, developer fees) | ✅ |
| **Web app** | **click a link** | ✅ |

**Decision:** web app in TypeScript. Python is kept for **training** the model offline, where it's the
best tool.

**Consequence:** zero-friction testing. The trade-off is that browser performance must be watched on
older phones.

## 002: Run the AI on the device, with no backend server
**Status:** accepted (Day 1)

**Options:** send video frames to a server that runs the model, or run the model in the browser.

**Decision:** on the device, with MediaPipe in WebAssembly.

**Why**
- **Privacy:** a camera pointed at people is sensitive. If video never leaves the device, there's
  nothing to leak.
- **Security:** no server means no server to hack, and no API keys to steal.
- **Cost:** hosting static files is free, while servers running AI cost money per user.
- **Speed:** there's no network round-trip, so results appear in real time.

## 003: MediaPipe Hand Landmarker for hand tracking
**Status:** accepted (Day 1)

**Alternatives:** training our own hand detector (needs months and huge datasets), TensorFlow.js
handpose (older and less maintained), or OpenCV skin-colour detection (unreliable across lighting and
skin tones).

**Decision:** MediaPipe. It's free, accurate, maintained by Google, runs on mobile GPUs, and gives
21 precise 3D points instead of raw pixels.

**Consequence:** recognizing a letter becomes a small problem over 63 numbers instead of a big image
problem. That's why a simple classifier works at all.

## 004: k-NN plus Teach mode before a trained model
**Status:** accepted (Day 1)

**Why:** it works from day one without any dataset, lets any user teach **any** sign language, and
doubles as a **data-collection tool** for training the real model later.

**Trade-off:** each user has to record their own signs until the pre-trained model ships (Day 5).

## 005: Hosting on GitHub Pages, with a public repository
**Status:** accepted (Day 2)

**Alternatives:** Cloudflare Pages (keeps the repo private and allows real security headers), or
GitHub Pro ($4/month, keeps the repo private).

**Decision:** a public repo on GitHub Pages. It's free, gives HTTPS automatically (the camera needs
it), deploys straight from GitHub Actions, and the public code builds trust that the privacy claims
are true.

**Trade-off:** GitHub Pages can't set HTTP headers, so the CSP is delivered with a `<meta>` tag. That
covers the important rules, but not `frame-ancestors` (clickjacking protection). A move to Cloudflare
is listed as an option for Day 9.

## 006: Self-host the model and WASM instead of using a CDN
**Status:** accepted (Day 1)

**Why:** loading code from a third-party CDN means trusting that CDN forever. A compromised CDN could
serve malicious code to every user. Self-hosting lets the CSP allow **only our own origin**.

**Trade-off:** the repo includes a 7.8 MB model file, and the WASM is copied in during `npm install`.

## 007: TypeScript with strict mode
**Status:** accepted (Day 1)

**Why:** types catch whole classes of bugs (wrong argument, missing value) **before** the code runs on
a tester's phone. `strict` and `noUncheckedIndexedAccess` make the compiler treat every possibly
missing value as a possible bug.
