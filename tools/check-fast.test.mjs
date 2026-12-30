// B-145: what CI's checks refuse, the quick check before a push refuses too.
// Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');

/** Checks of CI that a push cannot wait for, and why. */
const ONLY_IN_CI = {
  'check:freshness': 'asks other computers and takes 15 seconds; a session starts with it',
  'check:overlap': 'compares with the other open pull requests',
  'check:pr-record': 'needs the pull request, which is opened after the push',
};

test('every check CI runs by name is in check:fast, or says why not', () => {
  const ci = readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8');
  const fast = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts['check:fast'];
  const run = (text) => new Set([...text.matchAll(/npm run (?:-s )?(check:[\w-]+)/g)].map((found) => found[1]));
  const inCi = run(ci);
  const inFast = run(fast);
  assert.ok(inCi.size > 10, 'the checks of CI are read');
  assert.deepEqual(
    [...inCi].filter((name) => !inFast.has(name) && !(name in ONLY_IN_CI)),
    [],
    'add these to check:fast in package.json, or to ONLY_IN_CI with the reason',
  );
  assert.deepEqual(
    Object.keys(ONLY_IN_CI).filter((name) => !inCi.has(name) || inFast.has(name)),
    [],
    'these exceptions excuse nothing any more',
  );
});
