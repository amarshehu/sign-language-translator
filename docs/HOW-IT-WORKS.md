# How it works: a step-by-step walkthrough

This guide follows one hand sign from the camera to the text on screen, and explains every step
in plain language with the actual code. No machine-learning background is needed.

**Contents**
1. [Getting the camera](#1-getting-the-camera)
2. [Finding the hand: MediaPipe](#2-finding-the-hand-mediapipe)
3. [Making the hand comparable: feature normalization](#3-making-the-hand-comparable-feature-normalization)
4. [Recognizing the letter: k-nearest neighbours](#4-recognizing-the-letter-k-nearest-neighbours)
5. [Typing only real letters: the stabilizer](#5-typing-only-real-letters-the-stabilizer)
6. [Teach mode: learning new signs](#6-teach-mode-learning-new-signs)
7. [Security and privacy](#7-security-and-privacy)
8. [Testing](#8-testing)

---

## 1. Getting the camera

**File:** [`src/tracker.ts`](../src/tracker.ts), `startCamera()`

```ts
const stream = await navigator.mediaDevices.getUserMedia({
  audio: false,
  video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
});
video.srcObject = stream;
```

- `getUserMedia` is the browser's built-in camera API. The browser shows the permission prompt; the
  app can't skip it.
- `facingMode: 'user'` selects the front (selfie) camera on phones.
- **Browsers only allow camera access on `https://` or `localhost`.** That's one reason the app is
  hosted on GitHub Pages, which provides HTTPS for free.
- The video is shown mirrored with CSS (`transform: scaleX(-1)`) so it behaves like a mirror.

## 2. Finding the hand: MediaPipe

**File:** [`src/tracker.ts`](../src/tracker.ts), `createHandLandmarker()`

[MediaPipe](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) is a free,
pre-trained AI model from Google. Given one video frame, it returns **21 points (landmarks)** on the
hand. Each point has `x`, `y` (position in the image, from 0 to 1) and `z` (depth).

```
        8   12  16  20        ← fingertips
        |   |   |   |
        7   11  15  19
        |   |   |   |
    4   6   10  14  18
    |   |   |   |   |
    3   5---9---13--17        ← knuckles
     \  |          /
      2 |         /
       \|        /
        1       /
         \     /
          \   /
            0                 ← wrist
```

| Points | Finger |
|---|---|
| 0 | Wrist |
| 1–4 | Thumb |
| 5–8 | Index finger |
| 9–12 | Middle finger |
| 13–16 | Ring finger |
| 17–20 | Little finger (pinky) |

Implementation details worth knowing:
- **WebAssembly (WASM):** MediaPipe is written in C++ and compiled to WebAssembly, a fast low-level
  format that browsers can run at near-native speed.
- **GPU first, CPU fallback:** the code tries the graphics chip (fast) and falls back to the processor
  if the device doesn't support it.
- **`runningMode: 'VIDEO'`:** MediaPipe reuses information from the previous frame to track the hand
  faster than detecting it from scratch each time.
- **Self-hosted:** the model file (`public/models/hand_landmarker.task`) and the WASM engine are served
  from this website, not from Google's servers. See [section 7](#7-security-and-privacy).

## 3. Making the hand comparable: feature normalization

**File:** [`src/features.ts`](../src/features.ts), `landmarksToFeatures()`

**The problem:** the same "B" sign gives completely different raw numbers if the hand is on the left
or right of the screen, close to or far from the camera, or is a left or right hand. The computer
would think these are different signs.

**The solution:** convert the 21 points into **63 numbers (21 × x, y, z)** that only describe the
*shape* of the hand.

| Step | What it does | Removes the effect of… |
|---|---|---|
| 1. Translate | Subtract the wrist position from every point, so the wrist becomes (0, 0, 0) | where the hand is in the frame |
| 2. Mirror | For left hands, flip the x values (`x → -x`) | which hand is used |
| 3. Scale | Divide everything by the distance of the farthest point from the wrist | how far the hand is from the camera |

```ts
const x = (p.x - wrist.x) * mirror;   // steps 1 and 2
...
for (let i = 0; i < out.length; i++) out[i] /= maxDist;   // step 3
```

After this, a small hand far away and a big hand up close produce nearly the same 63 numbers when
they make the same sign. That's what makes recognition possible.

> ⚠️ The Python training code (Day 3) must do exactly the same three steps. Otherwise a model trained in
> Python would see different numbers from the ones the browser produces.

## 4. Recognizing the letter: k-nearest neighbours

**File:** [`src/classifier.ts`](../src/classifier.ts), `KnnClassifier`

**k-NN** is one of the simplest machine-learning methods, and it's easy to explain:

> To recognize a new hand shape, find the **k** most similar shapes recorded before and let them **vote**.

1. Every recorded sample is a labelled list of 63 numbers (for example, `"A" → [0, 0, 0, 0.12, -0.3, …]`).
2. For the current hand, compute the **distance** to every sample:
   `distance = √((a₁−b₁)² + (a₂−b₂)² + … + (a₆₃−b₆₃)²)`.
3. Keep the **k = 5** closest samples. Samples further away than `0.6` are ignored, so an unknown
   gesture returns *no letter* instead of a wrong guess.
4. Each neighbour votes for its letter, and **closer neighbours count more** (weight = 1 / distance).
5. **Confidence** is the share of the vote the winning letter got. For example, 0.9 means 90% of
   the vote went to it.

**Why k-NN first?** It learns **instantly** (recording a sample is "training"), needs no training
step or extra libraries, and lets a user teach it any sign language. Its weakness is that it only
knows what the current user recorded. That's why a pre-trained neural network is coming on Day 4–5
(see the [roadmap](ROADMAP.md)).

## 5. Typing only real letters: the stabilizer

**File:** [`src/stabilizer.ts`](../src/stabilizer.ts), `Stabilizer`

The classifier answers about 30 times per second, and while a hand moves between signs it briefly
passes through shapes that look like other letters. Typing every prediction would produce
`"HHHEEELLLLLLOOO"` plus random letters in between.

The stabilizer is a small **state machine** with these rules:

| Rule | Value | Why |
|---|---|---|
| A letter must be **held** before it's typed | 700 ms | ignores in-between shapes during movement |
| The prediction must be **confident** | ≥ 70% | ignores uncertain guesses |
| **No repeats** while the sign is held | — | holding "A" types one "A", not "AAAA" |
| Brief low-confidence flickers don't reset it | — | no accidental double letters |
| A **space** is added when the hand is gone | 1.5 s | lets the user separate words |

```mermaid
stateDiagram-v2
    [*] --> NoHand
    NoHand --> Holding: confident sign appears
    Holding --> Holding: same sign, timer < 700 ms
    Holding --> Committed: same sign held 700 ms → type letter
    Holding --> Holding: different sign → restart timer
    Committed --> Holding: a different sign appears
    Committed --> NoHand: hand leaves
    NoHand --> NoHand: after 1.5 s → type a space (once)
```

To type a double letter such as the "LL" in "HELLO", drop the hand briefly or switch sign between them.
The blue bar at the bottom of the camera view shows how close the current sign is to being typed.

## 6. Teach mode: learning new signs

**Files:** [`src/main.ts`](../src/main.ts) (recording) and [`src/dataset.ts`](../src/dataset.ts) (storage)

1. The user picks a letter and presses **Record**.
2. The next **40 frames** that show a hand are each turned into 63 features and stored with that
   label. 40 slightly different samples make recognition robust to small changes in angle.
3. Samples are saved in **`localStorage`**, the browser's small built-in storage, so they survive
   page reloads. They never leave the device.
4. **Export** downloads them as a JSON file. **Import** loads one back, for example to move samples to
   another device or share a dataset.

Because the app doesn't decide which letters exist, Teach mode works for **any sign language's
alphabet**, such as Albanian, British or French Sign Language.

## 7. Security and privacy

Full policy: [SECURITY.md](../SECURITY.md). The main ideas:

| Risk | How it's handled |
|---|---|
| Leaked API keys or passwords | **There are none.** No backend and no paid APIs means nothing to steal. |
| Video being uploaded or spied on | All processing is local. The **Content Security Policy** blocks the page from contacting any other server (`connect-src 'self'`). |
| A third-party CDN getting hacked and serving malicious code | The model and WASM are **self-hosted**, so no code is loaded from other sites. |
| Script injection (XSS) | No inline scripts are allowed (CSP). User data is only shown with `textContent`, never `innerHTML`. |
| Malicious import files | `dataset.ts` validates everything: file size, format version, label pattern (`A–Z`, `0–9` only), exactly 63 numbers, and value ranges. Tests try real attack strings. |
| Vulnerable dependencies | Exact versions with a lockfile, `npm audit` in every CI run, and weekly Dependabot updates. |
| Compromised CI | GitHub Actions use least-privilege permissions, and the checkout doesn't keep credentials. |

**What is a Content Security Policy (CSP)?** It's a rule list the browser enforces, saying which
sources the page may load scripts, styles and connections from. Even if an attacker managed to
inject code, the browser would refuse to run it or send data out. It's added to the page at build
time in [`vite.config.ts`](../vite.config.ts).

## 8. Testing

**Folder:** [`tests/`](../tests), run with `npm test` ([Vitest](https://vitest.dev))

| Test file | What it proves |
|---|---|
| `features.test.ts` | Wrist at origin, position and size don't matter, left equals mirrored right, bad input is rejected |
| `classifier.test.ts` | Picks the closest letter, refuses unknown shapes, deletes per letter |
| `stabilizer.test.ts` | Hold timing, confidence threshold, no repeats, flicker handling, spaces |
| `dataset.test.ts` | Export → import round-trip, and rejects bad JSON, wrong versions, HTML-injection labels and invalid numbers |

The same tests run automatically on GitHub for every change (see [ARCHITECTURE.md](ARCHITECTURE.md#from-code-to-live-website-cicd)).
