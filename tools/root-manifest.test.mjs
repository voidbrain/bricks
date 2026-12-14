// B-019: the root manifest is not a release version; only projects/bricks/package.json is.
// Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const json = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));

test('the root manifest is private and carries no version that can go stale', () => {
  const manifest = json('package.json');
  assert.equal(manifest.private, true);
  assert.equal(manifest.version, undefined);
});

test('the lockfile root entry carries no version either', () => {
  const lock = json('package-lock.json');
  assert.equal(lock.version, undefined);
  assert.equal(lock.packages[''].version, undefined);
});
