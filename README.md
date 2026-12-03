# Sign Language Translator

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
