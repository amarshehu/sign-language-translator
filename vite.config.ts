import { defineConfig, type Plugin } from 'vite';

/**
 * Content Security Policy, injected into production builds only (Vite's dev
 * server needs inline styles for hot reload). Only our own origin may serve
 * scripts, styles, models and WASM, and nothing can be sent anywhere else.
 * GitHub Pages can't set HTTP headers, so this goes in a <meta> tag.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob: mediastream:",
  "connect-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      );
    },
  };
}

// base: './' makes every asset path relative, so the same build works on
// GitHub Pages (https://<user>.github.io/<repo>/) and on localhost.
export default defineConfig({
  base: './',
  plugins: [cspPlugin()],
  build: {
    target: 'es2022',
    sourcemap: false, // don't ship source maps to production
  },
  server: { host: true }, // reachable from a phone on the same Wi-Fi during dev
});
