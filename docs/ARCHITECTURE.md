# Architecture

This page shows how the pieces fit together. For a slower, step-by-step walkthrough, read
[HOW-IT-WORKS.md](HOW-IT-WORKS.md).

## The big picture

The whole app is a **static website**. There is no server doing the work: the user's own browser
runs the camera, the AI hand tracking and the letter recognition.

```mermaid
flowchart LR
    subgraph Device["📱 User's device (phone or laptop)"]
        CAM[Camera] --> VIDEO[Video element]
        VIDEO --> MP["MediaPipe Hand Landmarker<br/>(WebAssembly + GPU)"]
        MP -->|21 hand points| FEAT[Feature normalizer]
        FEAT -->|63 numbers| CLS[Classifier]
        CLS -->|letter + confidence| STAB[Stabilizer]
        STAB -->|committed letters| UI[Transcript and speech]
        STORE[(Browser storage<br/>Teach-mode samples)] <--> CLS
    end
    subgraph GitHub["☁️ GitHub"]
        PAGES[GitHub Pages<br/>static files only]
    end
    PAGES -- "HTML, JS, model, WASM<br/>(downloaded once)" --> Device
    Device -. "nothing is ever sent back" .-x PAGES
```

**Key idea:** the server only *delivers* the app. After that, no video, image or data leaves the device.

## What happens on every video frame (about 30 times per second)

```mermaid
sequenceDiagram
    participant V as Camera video
    participant L as Main loop (main.ts)
    participant M as MediaPipe (tracker.ts)
    participant F as Features (features.ts)
    participant C as Classifier (classifier.ts)
    participant S as Stabilizer (stabilizer.ts)
    participant U as Screen

    V->>L: new frame is ready
    L->>M: detectForVideo(frame)
    M-->>L: 21 landmarks + left/right hand
    L->>U: draw the hand skeleton
    L->>F: landmarksToFeatures()
    F-->>L: 63 normalized numbers
    L->>C: predict(features)
    C-->>L: e.g. "B", confidence 0.92
    L->>S: update(prediction, now)
    S-->>L: "B" (held long enough) or nothing yet
    L->>U: show the letter, fill the hold bar, update the text
```

## Code map

| File | Role | In one sentence |
|---|---|---|
| [`index.html`](../index.html) | Page | The layout: camera stage, transcript panel and Teach-mode panel. |
| [`src/main.ts`](../src/main.ts) | Conductor | Wires everything together, runs the frame loop and handles the buttons. |
| [`src/tracker.ts`](../src/tracker.ts) | Eyes | Starts the camera and loads MediaPipe (GPU first, CPU fallback). |
| [`src/features.ts`](../src/features.ts) | Translator | Turns raw hand points into numbers that ignore position, size and which hand is used. |
| [`src/classifier.ts`](../src/classifier.ts) | Brain | Decides which letter the hand shape is closest to (k-nearest neighbours). |
| [`src/stabilizer.ts`](../src/stabilizer.ts) | Patience | Waits until a letter is held steadily before typing it, and adds spaces. |
| [`src/dataset.ts`](../src/dataset.ts) | Memory | Saves, loads, imports and exports recorded samples, and validates every import. |
| [`src/style.css`](../src/style.css) | Look | Responsive dark design for phone and desktop. |
| [`vite.config.ts`](../vite.config.ts) | Build | Bundles the app and adds the security policy (CSP) to production builds. |
| [`scripts/copy-wasm.mjs`](../scripts/copy-wasm.mjs) | Build | Copies MediaPipe's WebAssembly engine into the site so it's self-hosted. |
| [`tests/`](../tests) | Safety net | Automatic tests for features, classifier, stabilizer and import validation. |
| [`public/models/`](../public/models) | AI model | Google's hand-landmark model (about 7.8 MB), served from this site. |

## How modules depend on each other

```mermaid
flowchart TD
    main[main.ts] --> tracker[tracker.ts]
    main --> features[features.ts]
    main --> classifier[classifier.ts]
    main --> stabilizer[stabilizer.ts]
    main --> dataset[dataset.ts]
    classifier --> features
    dataset --> features
    dataset --> classifier
    stabilizer --> classifier
    tracker --> mediapipe["@mediapipe/tasks-vision"]
```

Only `main.ts` touches the page (the DOM). The logic modules (`features`, `classifier`,
`stabilizer` and `dataset`) are plain TypeScript with no browser dependencies, so they can be
unit-tested quickly without a camera.

## From code to live website (CI/CD)

```mermaid
flowchart LR
    DEV[Code change on a branch] --> PR[Pull request]
    PR --> CI{"CI workflow<br/>install → audit → test → build"}
    CI -- fails --> FIX[Fix before merging]
    CI -- passes --> MERGE[Merge into main]
    MERGE --> DEPLOY{"Deploy workflow<br/>audit → test → build"}
    DEPLOY --> LIVE["🌍 amarshehu.github.io/<br/>sign-language-translator"]
```

- **[ci.yml](../.github/workflows/ci.yml)** runs on every push and pull request. Broken code can't sneak in.
- **[deploy.yml](../.github/workflows/deploy.yml)** runs on every merge into `main` and publishes the site.
- **[dependabot.yml](../.github/dependabot.yml)** proposes dependency updates every week.

## Planned changes (see the [roadmap](ROADMAP.md))

```mermaid
flowchart LR
    A[Day 3: Python extracts landmarks<br/>from an ASL image dataset] --> B[Day 4: train a small<br/>neural network]
    B --> C[Export weights<br/>to JSON]
    C --> D[Day 5: browser uses it as the<br/>default classifier]
```

The trained network will implement the same `Classifier` interface as the k-NN, so the rest of the
app doesn't need to change. That's the reason the interface exists.
