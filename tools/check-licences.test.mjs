// Tests for tools/check-licences.mjs (F-012-T01): production dependencies need an allowed SPDX licence.
// Run with `npm run test:tools`. Every package, lock entry and licence below is invented.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { licenceAllowed, licenceErrors } from './check-licences.mjs';

const TOOL = fileURLToPath(new URL('./check-licences.mjs', import.meta.url));
const ALLOWED = ['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', '0BSD'];

/**
 * A repository root with invented lock data. Each package: { name, licence (omitted = none), dev, parent }.
 * `parent` nests it under that production package, as a transitive dependency. `list` overrides the allow-list file.
 */
function fixture(packages, { allowed = ALLOWED, exceptions = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'bricks-licences-'));
  const lock = {
    lockfileVersion: 3,
    packages: { '': { name: 'fixture', version: '1.0.0', dependencies: {}, devDependencies: {} } },
  };
  for (const p of packages) {
    const key = p.parent ? `node_modules/${p.parent}/node_modules/${p.name}` : `node_modules/${p.name}`;
    lock.packages[key] = { version: '1.0.0', ...(p.dev ? { dev: true } : {}) };
    const holder = lock.packages[p.parent ? `node_modules/${p.parent}` : ''];
    const bucket = p.dev ? 'devDependencies' : 'dependencies';
    holder[bucket] = { ...holder[bucket], [p.name]: '^1.0.0' };
    mkdirSync(join(root, key), { recursive: true });
    const manifest = { name: p.name, version: '1.0.0' };
    if (p.licence !== undefined) manifest.license = p.licence;
    writeFileSync(join(root, key, 'package.json'), JSON.stringify(manifest));
  }
  writeFileSync(join(root, 'package-lock.json'), JSON.stringify(lock));
  mkdirSync(join(root, 'docs'), { recursive: true });
  writeFileSync(join(root, 'docs/licences.json'), JSON.stringify({ allowed, exceptions }));
  return root;
}

const run = (root) => spawnSync(process.execPath, [TOOL], { cwd: root, encoding: 'utf8' });

test('licenceAllowed understands OR, and an absent or empty licence is never allowed', () => {
  assert.equal(licenceAllowed('MIT', ALLOWED), true);
  assert.equal(licenceAllowed('MIT OR GPL-3.0-only', ALLOWED), true);
  assert.equal(licenceAllowed('GPL-3.0-only OR AGPL-3.0-only', ALLOWED), false);
  assert.equal(licenceAllowed(undefined, ALLOWED), false);
  assert.equal(licenceAllowed('', ALLOWED), false);
});

test('a production tree whose licences are all allowed passes', () => {
  const root = fixture([
    { name: 'plain-lib', licence: 'MIT' },
    { name: 'notice-lib', licence: 'Apache-2.0' },
    { name: 'zero-lib', licence: '0BSD' },
  ]);
  assert.deepEqual(licenceErrors(root), []);
});

test('a production dependency with a disallowed licence fails and names it', () => {
  const root = fixture([{ name: 'copyleft-lib', licence: 'GPL-3.0-only' }]);
  const errors = licenceErrors(root);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /copyleft-lib/);
  assert.match(errors[0], /GPL-3\.0-only/);
});

test('a production dependency with no licence fails as unknown', () => {
  const root = fixture([{ name: 'mystery-lib' }]);
  const errors = licenceErrors(root);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /mystery-lib/);
  assert.match(errors[0], /unknown/i);
});

test('a dual licence passes when either side is allowed', () => {
  for (const licence of ['MIT OR GPL-3.0-only', 'GPL-3.0-only OR MIT', '(MIT OR GPL-3.0-only)']) {
    const root = fixture([{ name: 'dual-lib', licence }]);
    assert.deepEqual(licenceErrors(root), [], licence);
  }
});

test('a dual licence fails when no side is allowed', () => {
  const root = fixture([{ name: 'dual-lib', licence: 'GPL-3.0-only OR AGPL-3.0-only' }]);
  assert.equal(licenceErrors(root).length, 1);
});

test('a dev-only dependency with a disallowed licence is ignored', () => {
  const root = fixture([
    { name: 'plain-lib', licence: 'MIT' },
    { name: 'dev-copyleft-lib', licence: 'GPL-3.0-only', dev: true },
  ]);
  assert.deepEqual(licenceErrors(root), []);
});

test('a transitive production dependency is checked too', () => {
  const root = fixture([
    { name: 'parent-lib', licence: 'MIT' },
    { name: 'nested-copyleft-lib', licence: 'GPL-3.0-only', parent: 'parent-lib' },
  ]);
  const errors = licenceErrors(root);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /nested-copyleft-lib/);
});

test('an exception recorded with a reason passes', () => {
  const root = fixture([{ name: 'copyleft-lib', licence: 'GPL-3.0-only' }], {
    exceptions: { 'copyleft-lib': 'Owner decision 2026-01-01: the only maintained option, reviewed separately.' },
  });
  assert.deepEqual(licenceErrors(root), []);
});

test('the CLI exits 1 on a disallowed licence and names the package', () => {
  const root = fixture([{ name: 'copyleft-lib', licence: 'GPL-3.0-only' }]);
  const result = run(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /copyleft-lib/);
});

test('the CLI exits 1 on an unknown licence and names the package', () => {
  const root = fixture([{ name: 'mystery-lib' }]);
  const result = run(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /mystery-lib/);
});

test('the CLI exits 0 when every production licence is allowed', () => {
  const root = fixture([{ name: 'plain-lib', licence: 'MIT' }]);
  assert.equal(run(root).status, 0);
});

test('the repository itself passes: every production dependency has an allowed licence', () => {
  assert.deepEqual(licenceErrors(join(import.meta.dirname, '..')), []);
});

test('F-012-T02: the licence check runs in the fast bundle and on every PR', () => {
  const root = join(import.meta.dirname, '..');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.match(pkg.scripts['check:fast'], /check:licences/, 'check:fast runs the licence check');
  assert.match(
    readFileSync(join(root, '.github', 'workflows', 'ci.yml'), 'utf8'),
    /npm run check:licences/,
    'CI runs the licence check on every PR',
  );
});
