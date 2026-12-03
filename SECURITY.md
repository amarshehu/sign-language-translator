# Security policy

## Design

- **No backend, no API keys, no secrets.** The app is a static site. There is no server to attack and
  no key to leak. If a secret is ever needed, it goes in GitHub Actions secrets and is never put in
  front-end code. Anything shipped to a browser is public.
- **Video never leaves the device.** Hand tracking runs locally in WebAssembly. The Content Security
  Policy (`connect-src 'self'`) blocks the page from sending data to any other host.
- **Self-hosted dependencies.** The MediaPipe runtime and model are served from this site, not from a
  CDN, so a third-party compromise cannot inject code.
- **Strict CSP**: no inline scripts, no `eval` (only `wasm-unsafe-eval` for WebAssembly), and no plugins.
- **Untrusted input is validated.** Imported sample files are checked for size, schema, label format
  and number ranges. User data is only written with `textContent`, never `innerHTML`.
- **Supply chain**: exact dependency versions with a lockfile, `npm audit` in CI, Dependabot updates, and
  least-privilege GitHub Actions permissions.

## Reporting a vulnerability

Please do **not** open a public issue. Use GitHub's
[private vulnerability reporting](https://github.com/amarshehu/sign-language-translator/security/advisories/new)
instead. We aim to respond within 7 days.
