# Sign Language Translator

[![CI](https://github.com/amarshehu/sign-language-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/amarshehu/sign-language-translator/actions/workflows/ci.yml)
[![Deploy](https://github.com/amarshehu/sign-language-translator/actions/workflows/deploy.yml/badge.svg)](https://github.com/amarshehu/sign-language-translator/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Privacy](https://img.shields.io/badge/video-never%20uploaded-success)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**▶️ Try it live: https://amarshehu.github.io/sign-language-translator/**

A real-time sign language **fingerspelling** translator that runs **entirely in your browser**. Show
your hand to the camera, sign letters, and watch them turn into text. Nothing to install, and your video
never leaves your device.

> **Status:** early preview (Day 1 of 10). See [`docs/ROADMAP.md`](docs/ROADMAP.md) and
> [`docs/PROGRESS.md`](docs/PROGRESS.md).

## Features
- Real-time hand tracking (21 landmarks) on phone or laptop
- Letter recognition, with letters combined into words (hold a sign to commit it; lower your hand to add a space)
- 🔊 Read the text aloud
- **Teach mode:** teach the app the alphabet of *your* sign language in a few minutes. Samples are saved
  in your browser and can be exported or imported.
- 🔒 Private by design: no server, no accounts, no tracking

## Documentation
| Read this | If you want to… |
|---|---|
| [How it works](docs/HOW-IT-WORKS.md) | follow one sign from the camera to the text, step by step |
| [Architecture](docs/ARCHITECTURE.md) | see diagrams of the system, the frame loop and the deploy pipeline |
| [Design decisions](docs/DECISIONS.md) | understand *why* each technology was chosen |
| [Explain it](docs/EXPLAIN-IT.md) | get ready-made explanations, common questions and a glossary |
| [Development diary](docs/devlog/README.md) | read how it was built, day by day, from Day 1 to launch |
| [Roadmap](docs/ROADMAP.md) / [Progress log](docs/PROGRESS.md) | see what's done and what's next |
| [Security](SECURITY.md) | read the security and privacy design |

## How it works in 10 seconds
```mermaid
flowchart LR
    A[📷 Camera] --> B[MediaPipe<br/>21 hand points]
    B --> C[Normalize<br/>63 numbers]
    C --> D[Classifier<br/>closest letter]
    D --> E[Stabilizer<br/>hold to type]
    E --> F[📝 Text + 🔊 speech]
```
Everything above runs **inside your browser**.

## Tech stack
| Part | Choice | Why |
|---|---|---|
| App | TypeScript and [Vite](https://vite.dev) | Fast, typed, and builds to a static site |
| Hand tracking | [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) (WASM, GPU or CPU) | Accurate, runs on the device, and works on mobile browsers |
| Classifier | k-NN (Teach mode), then a small MLP trained in Python | Learns instantly, then improves with a pre-trained model |
| Hosting | GitHub Pages via GitHub Actions | Free and HTTPS (which the camera needs); deploys on every push to `main` |
| Training | Python, MediaPipe, scikit-learn or PyTorch (`training/`) | Offline only, never shipped |

## Run locally
```bash
git clone https://github.com/amarshehu/sign-language-translator.git
cd sign-language-translator
npm ci
npm run dev      # open the printed URL; use the "Network" URL to test from your phone
npm test         # unit tests
npm run build    # production build in dist/
```
Requires Node 20+. Camera access needs `https://` or `localhost`.

## Security and privacy
No API keys, no backend, no third-party requests at runtime, and a strict Content Security Policy.
See [SECURITY.md](SECURITY.md).

## Author
Amar Shehu · [github.com/amarshehu](https://github.com/amarshehu)

## License
MIT
