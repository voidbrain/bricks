import { defineConfig, devices } from '@playwright/test';

// Each worktree sets its own BRICKS_E2E_PORT, so parallel lanes never test each other's build (B-066).
const port = process.env['BRICKS_E2E_PORT'] || '4300';
const url = `http://127.0.0.1:${port}`;

// Browser suite: the built catalogue, axe in every theme, token coverage and the phone width.
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env['CI'],
  // B-073: each axe pass reads the whole catalogue (about 40,000 elements); a test with one pass per theme needs
  // more than the default 30 s on a busy CI runner.
  timeout: process.env['CI'] ? 120_000 : 30_000, // B-073-T03: 120 s on CI (was 90 s), headroom, not the target
  // B-072-T02: CI keeps an HTML report with a trace of each failed test, which the workflow uploads on failure; a
  // failure seen only on CI then shows the page as it was.
  reporter: process.env['CI'] ? [['line'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: process.env['CI'] ? 'retain-on-failure' : 'off' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // B-096-T03: Safari and every browser on an iPhone scroll with WebKit. On CI, and on a Mac that has it, when asked.
    ...(process.env['CI'] || process.env['BRICKS_E2E_WEBKIT']
      ? [
          {
            name: 'webkit',
            testMatch: [
              'line-selection.spec.ts',
              'river-end.spec.ts',
              'river-past.spec.ts',
              'river-past-scroll.spec.ts',
            ],
            // It wants what arrives drawn during the drag; in WebKit that waits for the release, which
            // river-past-scroll.spec.ts tests.
            grepInvert: /a drag under way/,
            use: { ...devices['Desktop Safari'] },
          },
        ]
      : []),
  ],
  webServer: {
    command: 'node e2e/serve.mjs',
    url,
    env: { BRICKS_E2E_PORT: port },
    // A server already on the port may serve another worktree: stop at the busy port instead.
    reuseExistingServer: false,
  },
});
