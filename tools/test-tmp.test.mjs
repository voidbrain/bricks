// Test for tools/test-tmp.mjs (B-125-T01): `npm run test:tools` leaves no temporary folder behind, also when a test
// fails. Run with `npm run test:tools`. It runs the script's own command on an invented test file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const FILES = 'tools/*.test.mjs';

const FIXTURE = `
import { test } from 'node:test';
import { appendFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const make = () => {
  const dir = mkdtempSync(join(tmpdir(), 'left-behind-'));
  appendFileSync(join(import.meta.dirname, 'made.txt'), dir + '\\n');
};
test('passes', () => make());
test('fails', () => {
  make();
  throw new Error('on purpose');
});
`;

test('the tools test run leaves the temporary folder as it was, also when a test fails', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'test-tmp-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const temp = join(dir, 'temp');
  mkdirSync(temp);
  const fixture = join(dir, 'fixture.test.mjs');
  writeFileSync(fixture, FIXTURE);

  const script = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts['test:tools'];
  const [command, ...args] = script.split(' ');
  assert.equal(command, 'node');
  assert.ok(args.includes(FILES), `test:tools no longer runs ${FILES}`);
  const env = { ...process.env, TMPDIR: temp };
  delete env.NODE_TEST_CONTEXT; // Set by the outer run; with it the inner run would skip its files.
  const run = spawnSync(process.execPath, args.map((arg) => (arg === FILES ? fixture : arg)), {
    cwd: ROOT,
    encoding: 'utf8',
    env,
  });

  assert.equal(run.status, 1, `the failing test still fails the run\n${run.stdout}${run.stderr}`);
  const made = readFileSync(join(dir, 'made.txt'), 'utf8').trim().split('\n');
  assert.equal(made.length, 2);
  for (const path of made) {
    assert.ok(path.startsWith(temp), `${path} is outside the run's temporary folder`);
    assert.equal(existsSync(path), false, `${path} was left behind`);
  }
  assert.deepEqual(readdirSync(temp), []);
});
