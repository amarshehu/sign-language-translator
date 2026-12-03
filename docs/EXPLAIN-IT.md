# Explaining the project

Ready-made explanations at different lengths, answers to the questions people usually ask, and a
glossary. Useful for LinkedIn posts, demos and interviews.

## The 15-second version
> It's a web app that watches your hand through the camera and turns sign-language fingerspelling into
> text, live. Everything runs on your own device, so no video is ever uploaded.

## The 1-minute version
> You open a link and allow the camera. Google's MediaPipe model finds 21 points on your hand in every
> frame. I normalize those points so the hand's position, size and left/right don't matter, which turns
> each frame into 63 numbers that describe only the hand **shape**. A k-nearest-neighbours classifier
> compares that shape with recorded examples and picks the closest letter. A stabilizer only types a
> letter once you've held it for about 0.7 seconds, which filters out the in-between shapes while your
> hand moves. There's no backend: it's a static site on GitHub Pages with a strict Content Security
> Policy, so there are no API keys to leak and no video leaves the phone.

## The 3-minute version (technical)
Walk through the [architecture diagram](ARCHITECTURE.md), then:
1. **Perception:** MediaPipe Hand Landmarker (WebAssembly, GPU with CPU fallback) → 21 3D landmarks.
2. **Features:** wrist-relative, left hand mirrored, scaled by max distance → a 63-dimensional vector
   that doesn't change with position, size or hand.
3. **Classification:** distance-weighted k-NN (k = 5) with a rejection threshold, so unknown shapes
   return nothing instead of a wrong letter.
4. **Temporal smoothing:** a state machine with a hold time, a confidence threshold, no-repeat logic and
   automatic spaces.
5. **Engineering:** TypeScript strict mode, unit tests, CI on every pull request, automatic deploy on
   merge, Dependabot, validated imports and a self-hosted model under a strict CSP.
6. **Next:** a neural network trained in Python on an ASL dataset, exported to the browser behind the
   same `Classifier` interface.

---

## Questions people ask

**"How accurate is it?"**
Right now it recognizes what *you* teach it, and it's reliable on clearly different handshapes once
each letter has 40+ samples. Similar letters (M/N, U/V) are the hard cases. The pre-trained model on
the roadmap will report measured accuracy and a confusion matrix.

**"Does it understand every sign language?"**
Not automatically, and honesty matters here. There are 300+ sign languages, and real signing uses
motion, two hands and facial expressions. This version handles **fingerspelling** (letters). Teach mode
lets anyone add their own alphabet. Whole-word signs need a sequence model, which is on the roadmap.

**"Why not just use ChatGPT or a cloud vision API?"**
Sending camera video to a server is a privacy risk, it costs money per user, it adds delay, and it
means API keys that can be stolen. Running locally avoids all four.

**"Why k-NN and not deep learning?"**
MediaPipe already does the deep learning (finding the hand). On 63 clean numbers, k-NN works well,
learns instantly and needs no dataset. A small neural network comes next for out-of-the-box accuracy.

**"How did you make it secure?"**
By removing the attack surface: no server, no keys and no third-party code at runtime. Plus a strict
Content Security Policy, validated file imports, no `innerHTML` with user data, dependency audits in
CI and least-privilege GitHub Actions. See [SECURITY.md](../SECURITY.md).

**"What was the hardest part?"**
Turning noisy per-frame predictions into clean text. The stabilizer handles hold time, flicker, double
letters and spaces, and each rule is covered by a test.

**"How is it deployed?"**
Every pull request runs tests and a build on GitHub Actions. Merging into `main` builds and publishes
to GitHub Pages automatically.

**"Was AI used to build it?"**
Yes. It was built with an AI coding assistant (Claude Code), which wrote most of the code and is
shown as co-author in the commits. I set the goals and made the product calls (who it's for, public
repo, privacy-first, which languages come next), tested it on real devices and reviewed the work.
Every decision and its reasoning is documented in [DECISIONS.md](DECISIONS.md), so I can explain all
of it. Using AI tools well is a skill employers are looking for, and being open about it builds trust.

---

## Glossary
| Term | Meaning |
|---|---|
| **Fingerspelling** | Spelling words letter by letter with hand shapes. Used for names and words without a sign. |
| **Landmark** | One of the 21 points MediaPipe finds on a hand (wrist, knuckles, fingertips). |
| **Feature vector** | The list of numbers a classifier looks at. Here it's 63 numbers. |
| **Normalization** | Rescaling data so irrelevant differences (position, size) disappear. |
| **k-NN** | k-nearest neighbours: classify by voting among the k most similar known examples. |
| **Confidence** | How sure the classifier is, from 0 to 1. |
| **Inference** | Running a trained model to get a prediction. |
| **WebAssembly (WASM)** | A fast binary format that lets C++ code run in the browser. |
| **CSP** | Content Security Policy: browser-enforced rules about what a page may load or contact. |
| **XSS** | Cross-site scripting: an attack that injects malicious script into a page. |
| **CI/CD** | Continuous integration and deployment: automatic testing on every change and automatic publishing. |
| **GitHub Actions** | GitHub's automation that runs the tests and the deploy. |
| **GitHub Pages** | GitHub's free hosting for static websites. |
| **Static site** | A website made only of files (HTML, JS, CSS), with no server code. |
| **TypeScript** | JavaScript with types, so mistakes are caught before the code runs. |
| **Vite** | The tool that bundles the TypeScript into an optimized website. |
| **PWA** | Progressive Web App: a website that can be installed on a phone like an app. |
