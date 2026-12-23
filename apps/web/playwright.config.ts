import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { defineConfig, devices } from '@playwright/test';

// The end-to-end suite runs against a PRODUCTION build (`pnpm --filter web build` first),
// served on a port of its own so it never meets a dev server on 3000. See e2e/README.md.
const PORT = Number(process.env.E2E_PORT ?? 3107);
const BASE_URL = `http://127.0.0.1:${PORT}`;

/** Where the stubbed mail provider writes what it was asked to send (e2e/support/mail-stub.mjs). */
export const MAIL_LOG = process.env.E2E_MAIL_LOG ?? join(tmpdir(), `nextel-e2e-mail-${PORT}.jsonl`);

// The machine's own Chrome locally; CI installs Playwright's Chromium and sets this to
// `chromium` (.github/workflows/ci.yml).
const channel = process.env.E2E_BROWSER_CHANNEL ?? 'chrome';

// WebKit needs system libraries a developer's Linux machine usually lacks, and installing
// them takes root. CI has them (`playwright install --with-deps`) and sets this; locally the
// two WebKit projects exist only when asked for, so a plain run does not fail on a browser
// that cannot start.
const webkit = process.env.E2E_WEBKIT === '1';

export default defineConfig({
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: false,
  outputDir: './e2e/.results',
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel, viewport: { height: 800, width: 1280 } } },
    // A phone-sized Chrome: the header collapses into the drawer below 64rem.
    { name: 'mobile', use: { ...devices['Pixel 7'], channel } },
    // The other two engines, Playwright's own builds of them (`playwright install firefox
    // webkit`): what a visitor on Firefox, on a Mac's Safari and on an iPhone is served.
    // WebKit on Linux is the engine, not Apple's browser: it answers for layout, script and
    // focus, not for the safe areas or the toolbar of a real phone.
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { height: 800, width: 1280 } } },
    ...(webkit
      ? [
          { name: 'safari', use: { ...devices['Desktop Safari'], viewport: { height: 800, width: 1280 } } },
          { name: 'iphone', use: { ...devices['iPhone 15'] } }
        ]
      : [])
  ],
  reporter: process.env.CI ? [['list'], ['github']] : [['list']],
  retries: process.env.CI ? 1 : 0,
  testDir: './e2e',
  timeout: 30_000,
  use: {
    baseURL: BASE_URL,
    // Spanish, as a visitor from Spain would send; specs that test language choice set their own.
    extraHTTPHeaders: { 'accept-language': 'es-ES,es;q=0.9' },
    locale: 'es-ES',
    trace: 'retain-on-failure'
  },
  webServer: {
    command: `pnpm exec next start --hostname 127.0.0.1 --port ${PORT}`,
    cwd: resolve(import.meta.dirname),
    env: {
      // Fake values: the repository needs all three to try a send, and the stub answers it.
      // Set here so a developer's own .env can never be what the server reads.
      CONTACT_EMAIL_FROM: 'E2E sender <web@example.com>',
      CONTACT_EMAIL_TO: 'E2E inbox <inbox@example.com>',
      E2E_MAIL_LOG: MAIL_LOG,
      NEXT_TELEMETRY_DISABLED: '1',
      NODE_OPTIONS: `--import ${resolve(import.meta.dirname, 'e2e/support/mail-stub.mjs')}`,
      RESEND_API_KEY: 'e2e-stub-not-a-key'
    },
    // Never someone else's server: the stub must be loaded in the one the suite talks to.
    reuseExistingServer: false,
    timeout: 60_000,
    url: `${BASE_URL}/es`
  },
  // One browser at a time: this suite shares a machine that has fallen over under load.
  workers: 1
});
