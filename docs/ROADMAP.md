# Roadmap — Sign Translator public beta

**Goal:** a link anyone from LinkedIn can open on their phone or laptop, show their hand to the camera,
and see fingerspelled letters appear as text, safely and privately.

**Estimate:** 10 working days (about 2–4 focused hours each) to a public beta. Day 1 is done.

**Scope, honestly stated:** "Every sign language" is not achievable in one step. There are 300+ sign
languages, and most real signing uses whole-word signs with motion, facial expression and two hands.
The plan:
1. **Beta (Days 1–10):** fingerspelling (letter by letter) for **ASL** with a pre-trained model, and
   **Teach mode**, so any user can teach the app the alphabet of *their* sign language
   (Albanian, BSL, LSF…) in a few minutes.
2. **After beta:** common whole-word signs (motion and sequence models), two-handed alphabets (BSL), and
   more languages trained from data that beta testers contribute (with their consent).

Legend: 🖥️ = do on a **desktop/laptop**, 📱 = can be done on a **phone**, 🤖 = Claude does it.

---

## Day 1 — Foundations ✅ (done)
- 🤖 Picked the stack (see the "Tech stack" section in the README): browser app, TypeScript and Vite, with MediaPipe hand tracking on the device.
- 🤖 Camera, hand tracking, landmark overlay, k-NN classifier, letter stabilizer, transcript, text-to-speech.
- 🤖 Teach mode: record, save, import and export samples (imports are validated as untrusted input).
- 🤖 Security baseline: strict CSP, no secrets, self-hosted model and WASM, no network calls, Dependabot.
- 🤖 CI (tests, build and `npm audit` on every push) and a GitHub Pages deploy workflow.
- 🤖 Unit tests (20), checked in headless Chromium with a fake camera.

## Day 2 — First live deploy and device testing (deploy ✅, testing pending)
- 🖥️ **You:** merge the Day 1 branch into `main` (or ask Claude to open a PR), then
  GitHub → Settings → Pages → Source = **GitHub Actions**.
- 🤖 Add a PWA manifest and icons ("Add to Home Screen"), plus an offline cache for the model.
- 📱 **You:** open the live link on your phone (iOS Safari and Android Chrome). Report anything broken.
- 🤖 Fix mobile issues: portrait camera, iOS autoplay rules, CPU fallback speed, safe areas.

## Day 3 — Training data pipeline (Python)
- 🤖 `training/`: script that runs MediaPipe (Python) over an openly licensed ASL alphabet image
  dataset and extracts the same 63 normalized features the web app uses.
- 🖥️ **You:** download the dataset if it needs a Kaggle login (Claude will give the exact link).
  The dataset stays **out of git**.
- 🖥️ **You (optional):** record your own samples in Teach mode and export the JSON for more data.

## Day 4 — Train and evaluate the model
- 🤖 Train a small neural network (MLP) on the landmark features. Report accuracy and the confusion matrix
  (M/N, U/V and similar pairs are the usual problem letters).
- 🤖 Export the weights to a small JSON file plus about 40 lines of TypeScript inference, with no ML runtime dependency.

## Day 5 — Ship the pre-trained ASL model
- 🤖 Make the MLP the default classifier, with Teach-mode samples as a personal layer on top.
- 🤖 Motion letters **J** and **Z** (fingertip trajectory over about 1 second).
- 📱 **You:** test the alphabet on your phone, and note which letters fail.

## Day 6 — UX polish
- 🤖 First-run onboarding, an in-app alphabet reference chart, adjustable hold speed, dark and light themes.
- 🤖 Accessibility pass: keyboard, screen reader, contrast.
- 🤖 Word suggestions and autocorrect from a small dictionary.

## Day 7 — Multiple sign languages
- 🤖 Language selector: ASL (pre-trained), plus "Custom" (Teach mode) profiles saved per language.
- 🤖 Two-hand support (`numHands: 2`) for two-handed alphabets such as BSL.
- 🖥️ **You:** decide which second language to target (Albanian Sign Language?) and find signers to record data.

## Day 8 — Feedback loop (still no backend, no keys)
- 🤖 "Report a problem" and "Rate this letter" buttons that open a pre-filled **GitHub Issue** (the user
  reviews it before sending, and no video or images are ever attached).
- 🤖 Issue templates: bug report, wrong letter, feature request.
- 🤖 Optional, opt-in sample donation, exported as a JSON file the user attaches themselves.

## Day 9 — Security and performance hardening
- 🤖 Run `/security-review`, add CodeQL scanning, and do an `npm audit` and dependency review.
- 🖥️ **You:** in GitHub settings, protect `main` (require PRs and CI) and turn on secret scanning and
  Dependabot alerts (Claude will list the exact clicks).
- 🤖 Performance: frame skipping on slow phones, model warm-up, battery-friendly mode.
- 🤖 Optional: move hosting to Cloudflare Pages for real HTTP security headers (connector available).

## Day 10 — Beta launch on LinkedIn
- 🤖 README with demo GIF, "How to test" guide, privacy statement, and known limitations.
- 📱 **You:** record a 20–30 second screen recording of the app on your phone for the post.
- 🤖 Draft the LinkedIn post and the tester feedback checklist.
- 📱🖥️ **You:** publish the post, then triage feedback with Claude the following days.

## After the beta (backlog)
- Whole-word signs (sequence model over landmarks: GRU or Transformer), then phrases.
- Albanian Sign Language and others from contributed data.
- Native mobile wrapper (Capacitor) only if browser performance is not enough.
