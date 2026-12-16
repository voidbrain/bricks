import { defineConfig, devices } from '@playwright/test';

// Each worktree sets its own BRICKS_E2E_PORT, so parallel lanes never test each other's build (B-066).
const port = process.env['BRICKS_E2E_PORT'] || '4300';
const url = `http://127.0.0.1:${port}`;

// Browser suite: the built catalogue, axe in every theme, token coverage and the phone width.
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env['CI'],
  // B-072-T02: CI keeps an HTML report with a trace of each failed test, which the workflow uploads on failure; a
  // failure seen only on CI then shows the page as it was.
  reporter: process.env['CI'] ? [['line'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: process.env['CI'] ? 'retain-on-failure' : 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node e2e/serve.mjs',
    url,
    env: { BRICKS_E2E_PORT: port },
    // A server already on the port may serve another worktree: stop at the busy port instead.
    reuseExistingServer: false,
  },
});
