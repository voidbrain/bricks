// Tests for tools/deal-tests.mjs (B-084-T10). Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FULL_RUN } from './browser-plan.mjs';
import { deal, listed } from './deal-tests.mjs';

const output = `Listing tests:
  [chromium] › catalogue.spec.ts:266:7 › catalogue › the base section @one-theme
  [chromium] › catalogue.spec.ts:266:7 › catalogue › the eva section @one-theme
  [chromium] › catalogue.spec.ts:300:3 › catalogue › a › b, c
Total: 3 tests in 1 file
`;

test("Playwright's list is read whole; a list that does not match its own total is refused", () => {
  assert.equal(listed(output).length, 3);
  assert.equal(listed(output)[2], '[chromium] › catalogue.spec.ts:300:3 › catalogue › a › b, c');
  assert.throws(() => listed(output.replace('Total: 3', 'Total: 4')), /3 of 4/);
  assert.throws(() => listed('Error: no tests found'), /no total/);
});

test('every test is dealt to exactly one shard, neighbours to different ones, shards within one test of each other', () => {
  const tests = Array.from({ length: 95 }, (_, i) => `t${i}`);
  const shards = [1, 2, 3, 4, 5, 6, 7].map((n) => deal(tests, n, 7));
  assert.deepEqual(shards.flat().sort(), [...tests].sort());
  assert.equal(new Set(shards.flat()).size, 95);
  assert.ok(shards.every((s) => s.length === 13 || s.length === 14));
  assert.deepEqual(shards[1].slice(0, 2), ['t1', 't8']);
});

test('a shard that does not exist, or that would be empty, is refused', () => {
  for (const [n, total] of [
    [0, 7],
    [8, 7],
    [NaN, 7],
    [1.5, 7],
  ])
    assert.throws(() => deal(['a'], n, total), /shard/);
  assert.throws(() => deal(['a'], 2, 7), /no test/);
});

test('CI runs each catalogue shard from its dealt list, as many shards as the matrix has', () => {
  const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.deepEqual(FULL_RUN.parts, [1, 2, 3, 4, 'other', 'webkit']);
  assert.equal(FULL_RUN.shards, 4);
  assert.match(workflow, /node tools\/deal-tests\.mjs "\$PART" "\$SHARDS" "\$RUNNER_TEMP\/shard\.list" \$CATALOGUE$/m);
  assert.match(workflow, /--test-list "\$RUNNER_TEMP\/shard\.list" --fully-parallel\)/);
  assert.doesNotMatch(workflow, /--shard=/);
});
