#!/usr/bin/env node
// B-084-T10: writes one CI shard of a spec file's browser tests as a Playwright --test-list, the tests dealt in turn.
// Playwright's own --shard cuts the list into blocks of neighbours, and neighbours cost alike: its shards took 5.5 to
// 16.4 min. Refuses to go on when Playwright reads back another set of tests than the one dealt.
// Usage: node tools/deal-tests.mjs <shard> <shards> <output file> <spec file | --test-list file>
import { execFileSync } from 'node:child_process';
import { realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** The tests in the output of `playwright test --list`, as many as its total says. */
export function listed(output) {
  const tests = output
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^\[[^\]]+\] › /.test(line));
  const total = Number(output.match(/^Total: (\d+) tests? in/m)?.[1] ?? NaN);
  if (Number.isNaN(total)) throw Error(`Playwright's list has no total: ${output.slice(0, 500)}`);
  if (tests.length !== total) throw Error(`read ${tests.length} of ${total} tests in Playwright's list`);
  return tests;
}

/** The tests Playwright finds, all of them or those of a selection. */
export const listTests = (...selection) =>
  listed(
    execFileSync('npx', ['playwright', 'test', '--list', '--reporter=list', ...selection], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    }),
  );

/** Shard `shard` (from 1) of `shards`: every `shards`-th test. */
export function deal(tests, shard, shards) {
  if (!Number.isInteger(shard) || shard < 1 || shard > shards) throw Error(`no shard ${shard} of ${shards}`);
  const own = tests.filter((_, i) => i % shards === shard - 1);
  if (!own.length) throw Error(`no test for shard ${shard} of ${shards}`);
  return own;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [shard, shards, out, ...selection] = process.argv.slice(2);
  const own = deal(listTests(...selection), Number(shard), Number(shards));
  writeFileSync(out, own.join('\n') + '\n');
  if (listTests('--test-list', out).join('\n') !== own.join('\n'))
    throw Error(`Playwright reads other tests from ${out} than the ${own.length} dealt`);
  console.log(`Shard ${shard} of ${shards}: ${own.length} tests of ${selection.at(-1)}`);
}
