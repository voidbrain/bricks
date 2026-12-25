/*
 * The installed catalogue server (F-088-T01): serves only the built catalogue on 127.0.0.1, answers /app/health and
 * /app/ping per NERV's app contract, enforces loopback Host and frame-ancestors 'none', and ends cleanly on SIGTERM.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { request } from 'node:http';
import { connect, createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';

import { serveCatalogue } from './app-serve.mjs';

const SERVE_FILE = join(import.meta.dirname, 'app-serve.mjs');

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

function rawRequest(port, { method = 'GET', path = '/', headers = {} }) {
  return new Promise((resolve, reject) => {
    const req = request({ hostname: '127.0.0.1', port, method, path, headers }, (res) => {
      const chunks = [];
      res.setEncoding('utf8');
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () =>
        resolve({ status: res.statusCode, headers: res.headers, body: chunks.join('') }),
      );
    });
    req.once('error', reject);
    req.end();
  });
}

async function setup(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'bricks-serve-')));
  const page = join(dir, 'page');
  mkdirSync(page, { recursive: true });
  writeFileSync(join(page, 'index.html'), '<!doctype html><title>Bricks test</title>');
  writeFileSync(join(page, 'main.js'), 'console.log("ok");');
  writeFileSync(join(dir, 'secret.txt'), 'outside page');
  symlinkSync(join(dir, 'secret.txt'), join(page, 'leak.txt'));

  const server = await serveCatalogue(page, { port: 0, version: '1.2.3' });
  const { address, port } = server.address();
  t.after(async () => {
    const closed = new Promise((done) => server.close(done));
    server.closeIdleConnections();
    await closed;
    rmSync(dir, { recursive: true, force: true });
  });
  return { dir, page, server, address, port };
}

test('listens on 127.0.0.1 only and serves only files inside the built catalogue', async (t) => {
  const { address, port } = await setup(t);
  assert.equal(address, '127.0.0.1');

  const home = await globalThis.fetch(`http://127.0.0.1:${port}/`);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type') ?? '', /^text\/html/);
  assert.equal(home.headers.get('content-security-policy'), "frame-ancestors 'none'");
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(home.headers.get('access-control-allow-origin'), null);
  assert.match(await home.text(), /<title>Bricks test<\/title>/);

  const script = await globalThis.fetch(`http://127.0.0.1:${port}/main.js`);
  assert.equal(script.status, 200);
  assert.match(script.headers.get('content-type') ?? '', /^text\/javascript/);
  assert.equal(script.headers.get('content-security-policy'), "frame-ancestors 'none'");

  const missing = await globalThis.fetch(`http://127.0.0.1:${port}/nope.js`);
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('content-security-policy'), "frame-ancestors 'none'");

  const traversal = await rawRequest(port, { path: '/%2e%2e/secret.txt' });
  assert.equal(traversal.status, 404);

  const encodedTraversal = await rawRequest(port, { path: '/%2e%2e%2fsecret.txt' });
  assert.equal(encodedTraversal.status, 404);

  const symlinkEscape = await rawRequest(port, { path: '/leak.txt' });
  assert.equal(symlinkEscape.status, 404);

  const badEncoding = await rawRequest(port, { path: '/%E0%A4%A' });
  assert.equal(badEncoding.status, 400);

  const wrongMethod = await rawRequest(port, { method: 'POST', path: '/' });
  assert.equal(wrongMethod.status, 405);
});

test('refuses any non-loopback Host header', async (t) => {
  const { port } = await setup(t);
  for (const host of ['evil.example:4360', '127.0.0.1.evil.example', '192.168.1.10:4360']) {
    const reply = await rawRequest(port, { headers: { host } });
    assert.equal(reply.status, 403, `Host: ${host}`);
    assert.equal(reply.headers['content-security-policy'], "frame-ancestors 'none'");
    assert.equal(reply.headers['access-control-allow-origin'], undefined);
  }
  // Over a plain connection: Node's client puts the real Host in place of an empty one.
  const empty = await new Promise((resolve, reject) => {
    let text = '';
    const socket = connect(port, '127.0.0.1', () =>
      socket.write('GET / HTTP/1.1\r\nHost: \r\nConnection: close\r\n\r\n'),
    );
    socket.on('data', (chunk) => (text += chunk));
    socket.on('end', () => resolve(text));
    socket.on('error', reject);
  });
  assert.match(empty, /^HTTP\/1\.1 403 /);
  const loopback = await rawRequest(port, { headers: { host: `127.0.0.1:${port}` } });
  assert.equal(loopback.status, 200);
});

test('GET /app/health answers exactly {app, version, lastUse, busy} with no-store and no CORS', async (t) => {
  const { port } = await setup(t);
  const first = await globalThis.fetch(`http://127.0.0.1:${port}/app/health`);
  assert.equal(first.status, 200);
  assert.equal(first.headers.get('cache-control'), 'no-store');
  assert.equal(first.headers.get('access-control-allow-origin'), null);
  assert.equal(first.headers.get('content-security-policy'), "frame-ancestors 'none'");

  const body = await first.json();
  assert.deepEqual(Object.keys(body), ['app', 'version', 'lastUse', 'busy']);
  assert.equal(body.app, 'bricks');
  assert.equal(body.version, '1.2.3');
  assert.equal(body.busy, false);
  assert.equal(Number.isNaN(Date.parse(body.lastUse)), false);

  await wait(20);
  const second = await (await globalThis.fetch(`http://127.0.0.1:${port}/app/health`)).json();
  assert.equal(second.lastUse, body.lastUse, 'health check does not move lastUse');
});

test('only POST /app/ping with the exact app Origin moves lastUse', async (t) => {
  const { port } = await setup(t);
  const readLastUse = async () =>
    (await (await globalThis.fetch(`http://127.0.0.1:${port}/app/health`)).json()).lastUse;

  const initial = await readLastUse();
  await wait(25);

  // Page loads, wrong methods, missing or foreign Origins, and cross-site Sec-Fetch-Site must not move lastUse.
  await globalThis.fetch(`http://127.0.0.1:${port}/`);
  await globalThis.fetch(`http://127.0.0.1:${port}/main.js`);
  const rejected = [
    await rawRequest(port, {
      method: 'GET',
      path: '/app/ping',
      headers: { origin: `http://127.0.0.1:${port}` },
    }),
    await rawRequest(port, { method: 'POST', path: '/app/ping' }),
    await rawRequest(port, {
      method: 'POST',
      path: '/app/ping',
      headers: { origin: `http://localhost:${port}` },
    }),
    await rawRequest(port, {
      method: 'POST',
      path: '/app/ping',
      headers: { origin: 'http://127.0.0.1:4317' },
    }),
    await rawRequest(port, {
      method: 'POST',
      path: '/app/ping',
      headers: { origin: 'https://example.com' },
    }),
    await rawRequest(port, {
      method: 'POST',
      path: '/app/ping',
      headers: { origin: `http://127.0.0.1:${port}`, 'sec-fetch-site': 'cross-site' },
    }),
    await rawRequest(port, {
      method: 'POST',
      path: '/app/ping',
      headers: { origin: `http://127.0.0.1:${port}`, 'sec-fetch-site': 'same-site' },
    }),
  ];
  for (const res of rejected) assert.equal(res.status, 403);
  assert.equal(await readLastUse(), initial);

  const ok = await rawRequest(port, {
    method: 'POST',
    path: '/app/ping',
    headers: { origin: `http://127.0.0.1:${port}` },
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers['cache-control'], 'no-store');
  assert.equal(ok.headers['access-control-allow-origin'], undefined);

  const moved = await readLastUse();
  assert.ok(Date.parse(moved) > Date.parse(initial), `expected ${moved} > ${initial}`);
});

test('SIGTERM ends the standalone server process cleanly within 20 seconds', async (t) => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'bricks-sigterm-')));
  const versionDir = join(dir, 'version');
  mkdirSync(join(versionDir, 'page'), { recursive: true });
  writeFileSync(join(versionDir, 'page/index.html'), '<title>Bricks</title>');
  writeFileSync(join(versionDir, 'app.json'), JSON.stringify({ version: '1.2.3' }));
  copyFileSync(SERVE_FILE, join(versionDir, 'serve.mjs'));

  const port = await freePort();
  const proc = spawn(process.execPath, [join(versionDir, 'serve.mjs')], {
    env: { BRICKS_PAGE: join(versionDir, 'page'), BRICKS_PORT: String(port) },
    stdio: 'ignore',
  });
  t.after(() => {
    proc.kill('SIGKILL');
    rmSync(dir, { recursive: true, force: true });
  });

  const deadline = Date.now() + 5000;
  let ready = false;
  while (Date.now() < deadline) {
    try {
      const res = await globalThis.fetch(`http://127.0.0.1:${port}/app/health`);
      if (res.ok) {
        ready = true;
        break;
      }
    } catch {
      await wait(50);
    }
  }
  assert.equal(ready, true, 'standalone server should answer /app/health');
  // Open an idle keep-alive connection to verify SIGTERM does not hang on it.
  const keepAlive = await globalThis.fetch(`http://127.0.0.1:${port}/`);
  assert.equal(keepAlive.status, 200);
  await keepAlive.text();
  // A request that never ends must not hold the stop either.
  const unfinished = connect(port, '127.0.0.1');
  unfinished.on('error', () => undefined);
  t.after(() => unfinished.destroy());
  await new Promise((resolve) => unfinished.once('connect', resolve));
  await new Promise((resolve) => unfinished.write('GET / HTTP/1.1\r\nHost: 127', resolve));

  const started = Date.now();
  const exited = new Promise((resolve) =>
    proc.once('exit', (code, signal) => resolve({ code, signal })),
  );
  proc.kill('SIGTERM');
  const { code } = await exited;
  assert.equal(code, 0);
  assert.ok(Date.now() - started < 5000, 'SIGTERM should finish well within 20 seconds');
});
