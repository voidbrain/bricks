/*
 * Serves the built Bricks catalogue on 127.0.0.1 with /app/health and /app/ping (F-088-T01).
 * Copied into each installed version folder as serve.mjs so launchd runs one self-contained file.
 */
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { setTimeout } from 'node:timers';
import { fileURLToPath } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

// A loopback Host: a page reaching this server under another name (DNS rebinding) is refused.
const LOOPBACK = /^(localhost|127\.0\.0\.1)(:\d+)?$/i;

const fromElsewhere = (req) =>
  ['cross-site', 'same-site'].includes(String(req.headers['sec-fetch-site']));

/** Serves only files inside `root`, plus GET /app/health and POST /app/ping, on 127.0.0.1. */
export async function serveCatalogue(root, { port, version }) {
  const rootDir = realpathSync(root);
  const rootPrefix = rootDir + sep;
  let lastUse = new Date();
  let activePort = port;

  const server = createServer((req, res) => {
    res.setHeader('content-security-policy', "frame-ancestors 'none'");
    res.setHeader('x-content-type-options', 'nosniff');

    const refuse = (status, message) =>
      res
        .writeHead(status, { 'content-type': 'text/plain; charset=utf-8', connection: 'close' })
        .end(message, () => !req.complete && req.destroy());

    if (!LOOPBACK.test(req.headers.host ?? ''))
      return void refuse(403, 'Only a loopback Host is answered.');

    // Null for an address such as `//`: an uncaught error would end the process.
    const url = URL.parse(req.url ?? '/', 'http://x');
    if (!url) return void refuse(400, 'This address cannot be read.');

    let decoded;
    try {
      decoded = decodeURIComponent(url.pathname);
    } catch {
      return void refuse(400, 'This address cannot be read.');
    }

    if (decoded === '/app/health') {
      if (req.method !== 'GET') return void refuse(405, 'Method not allowed.');
      return void res
        .writeHead(200, {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        })
        .end(
          JSON.stringify({
            app: 'bricks',
            version,
            lastUse: lastUse.toISOString(),
            busy: false,
          }),
        );
    }

    if (decoded === '/app/ping') {
      // Only the visible page's own POST with the exact app Origin moves lastUse.
      if (
        req.method !== 'POST' ||
        req.headers.origin !== `http://127.0.0.1:${activePort}` ||
        fromElsewhere(req)
      )
        return void refuse(403, 'Only the Bricks page pings.');
      lastUse = new Date();
      return void res
        .writeHead(200, {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        })
        .end('{}');
    }

    if (req.method !== 'GET' && req.method !== 'HEAD')
      return void refuse(405, 'Method not allowed.');

    const relativePath = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
    const file = resolve(rootDir, relativePath);
    if (!file.startsWith(rootPrefix)) return void refuse(404, 'Not found');

    let body;
    try {
      const real = realpathSync(file);
      if (!real.startsWith(rootPrefix) || !statSync(real).isFile())
        return void refuse(404, 'Not found');
      body = readFileSync(real);
    } catch {
      return void refuse(404, 'Not found');
    }

    const headers = {
      'content-type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
    };
    if (req.method === 'HEAD') return void res.writeHead(200, headers).end();
    res.writeHead(200, headers).end(body);
  });

  return new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () => {
      activePort = server.address().port;
      done(server);
    });
  });
}

const direct = (() => {
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1] ?? '');
  } catch {
    return false;
  }
})();

if (direct) {
  const root = process.env.BRICKS_PAGE ?? join(import.meta.dirname, 'page');
  const port = Number(process.env.BRICKS_PORT || 4360);
  const { version } = JSON.parse(readFileSync(join(import.meta.dirname, 'app.json'), 'utf8'));
  const server = await serveCatalogue(root, { port, version });
  console.log(`Bricks ${version} on http://127.0.0.1:${port}`);

  // A page may hold a request open: after a second every connection is closed, so a stop is quick.
  process.once('SIGTERM', () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
    setTimeout(() => server.closeAllConnections(), 1_000).unref();
  });
}
