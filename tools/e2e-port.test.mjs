// B-066: each worktree's browser suite runs on its own port (BRICKS_E2E_PORT) and never reuses another worktree's server.
// Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { get } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

const root = join(import.meta.dirname, '..');

/** playwright.config.ts as loaded with the given environment. */
async function configWith(env) {
  const saved = { ...process.env };
  Object.assign(process.env, env);
  try {
    const url = new URL(`file://${join(root, 'playwright.config.ts')}?${Math.random()}`);
    return (await import(url.href)).default;
  } finally {
    for (const key of Object.keys(env)) delete process.env[key];
    Object.assign(process.env, saved);
  }
}

test('the config takes its port from BRICKS_E2E_PORT and passes it to the server', async () => {
  const config = await configWith({ BRICKS_E2E_PORT: '4391' });
  assert.equal(config.use.baseURL, 'http://127.0.0.1:4391');
  assert.equal(config.webServer.url, 'http://127.0.0.1:4391');
  assert.equal(config.webServer.env.BRICKS_E2E_PORT, '4391');
});

test('the config defaults to port 4300', async () => {
  const config = await configWith({ BRICKS_E2E_PORT: '' });
  assert.equal(config.use.baseURL, 'http://127.0.0.1:4300');
});

// With reuse on, a second worktree on the same port tests the first one's build; off, Playwright stops at the busy port.
test('the config never reuses a running server, which may serve another worktree', async () => {
  const config = await configWith({ CI: '' });
  assert.equal(config.webServer.reuseExistingServer, false);
});

test('the catalogue server listens on BRICKS_E2E_PORT', async (t) => {
  const port = '4392';
  const server = spawn(process.execPath, [join(root, 'e2e', 'serve.mjs')], {
    env: { ...process.env, BRICKS_E2E_PORT: port, PORT: '' },
    stdio: 'ignore',
  });
  t.after(() => server.kill());
  const answer = () =>
    new Promise((done) =>
      get(`http://127.0.0.1:${port}/`, (res) => done(res.resume().statusCode)).on('error', () =>
        done(undefined),
      ),
    );
  let status;
  for (let i = 0; i < 50 && status === undefined; i++) {
    status = await answer();
    if (status === undefined) await sleep(100);
  }
  assert.ok(status === 200 || status === 404, `no answer on ${port}`);
});
