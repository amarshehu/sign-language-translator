# Day 2: Going live
**Date:** 2026-12-03 · **Status:** 🟡 deploy done, real-device testing pending

## Goal
Publish the app at a public link, and make the repository explain itself.

## What was done
| Step | Result |
|---|---|
| Merged [PR #1](https://github.com/amarshehu/sign-language-translator/pull/1) into `main` | Day 1 code is on the main branch |
| Made the repository **public** | Required for free GitHub Pages, and lets anyone read the code ([DECISIONS.md → 005](../DECISIONS.md#005-hosting-on-github-pages-with-a-public-repository)) |
| Turned on GitHub Pages (Source = GitHub Actions) and ran the deploy | Live at **https://amarshehu.github.io/sign-language-translator/** |
| Wrote the public documentation | [How it works](../HOW-IT-WORKS.md), [Architecture](../ARCHITECTURE.md), [Decisions](../DECISIONS.md), [Explain it](../EXPLAIN-IT.md), and this diary |

## Problems and fixes
| Problem | Cause | Fix |
|---|---|---|
| 404 when opening the repo link | Not signed in, and the repo was private at the time | Signed in. Private repos show 404 to anyone else. |
| Red ❌ on the merge commit | The automatic deploy ran **before** Pages was switched on, so its "configure Pages" step failed | Ran the deploy again by hand and it succeeded. The next merge replaces the ❌. |
| Code search shows "0 files" | GitHub was still indexing the newly public repo | Nothing to fix. It fills in after a while. |

## Still to do today
- Test the live app on a laptop and phones (iOS Safari, Android Chrome) and record the results here.
- PWA manifest (installable app) and mobile fixes based on what testing finds.
