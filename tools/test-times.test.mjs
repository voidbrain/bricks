// Tests for tools/test-times.mjs (B-084-T18). Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import TestTimes from './test-times.mjs';

/** Runs `report` with its files in a folder of its own; returns the saved times and the job's summary. */
function run(name, report) {
  const dir = mkdtempSync(join(tmpdir(), 'test-times-'));
  const summary = join(dir, 'summary.md');
  const kept = [process.cwd(), process.env.GITHUB_STEP_SUMMARY];
  process.chdir(dir);
  process.env.GITHUB_STEP_SUMMARY = summary;
  try {
    report(new TestTimes());
    return {
      times: JSON.parse(readFileSync(join(dir, 'test-times', `${name}.json`), 'utf8')),
      summary: readFileSync(summary, 'utf8'),
    };
  } finally {
    process.chdir(kept[0]);
    if (kept[1] === undefined) delete process.env.GITHUB_STEP_SUMMARY;
    else process.env.GITHUB_STEP_SUMMARY = kept[1];
    rmSync(dir, { recursive: true });
  }
}

const browserTest = (title, timeout) => ({
  timeout,
  location: { file: join(process.cwd(), 'e2e/a.spec.ts'), line: 7 },
  titlePath: () => ['', 'chromium', 'a.spec.ts', 'catalogue', title],
});

test('a passed browser test over half its own limit is listed with its time, a quick one is not; both are saved', () => {
  const { times, summary } = run('browser', (r) => {
    r.onTestEnd(browserTest('slow | one', 120_000), { duration: 61_700, status: 'passed' });
    r.onTestEnd(browserTest('quick', 120_000), { duration: 59_900, status: 'passed' });
    r.onTestEnd(browserTest('stopped', 120_000), { duration: 120_000, status: 'timedOut' });
    r.onTestEnd(browserTest('left out', 120_000), { duration: 0, status: 'skipped' });
    r.onEnd();
  });
  assert.deepEqual(
    times.map((t) => [t.title, t.seconds, t.limit, t.status]),
    [
      ['catalogue › slow | one', 61.7, 120, 'passed'],
      ['catalogue › quick', 59.9, 120, 'passed'],
      ['catalogue › stopped', 120, 120, 'timedOut'],
    ],
  );
  assert.match(times[0].at, /a\.spec\.ts:7$/);
  assert.match(summary, /2 of 3 tests took more than half/);
  assert.match(summary, /\| 120 \(failed\) \| 120 \|/);
  assert.match(summary, /\| 61\.7 \| 120 \| .*slow \\\| one/);
  assert.doesNotMatch(summary, /quick/);
});

test('with none over half, the summary says so', () => {
  const { summary } = run('browser', (r) => {
    r.onTestEnd(browserTest('quick', 120_000), { duration: 900, status: 'passed' });
    r.onEnd();
  });
  assert.match(summary, /None of 1 tests took more than half/);
});

test('unit tests: each with its own limit, or the run’s', () => {
  const unitTest = (fullName, duration, timeout) => ({
    fullName,
    module: { moduleId: join(process.cwd(), 'projects/a.spec.ts') },
    project: { config: { testTimeout: 5000 } },
    options: { timeout },
    diagnostic: () => ({ duration }),
    result: () => ({ state: 'passed' }),
  });
  const { times, summary } = run('unit', (r) =>
    r.onTestRunEnd([
      {
        children: {
          allTests: () => [unitTest('slow', 2600), unitTest('patient', 2600, 30_000)],
        },
      },
    ]),
  );
  assert.deepEqual(
    times.map((t) => [t.title, t.seconds, t.limit]),
    [
      ['slow', 2.6, 5],
      ['patient', 2.6, 30],
    ],
  );
  assert.match(summary, /1 of 2 tests/);
});

test('nothing in the browser tests fails for its time alone, and every part of CI saves its times', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  assert.doesNotMatch(read('e2e/catalogue.spec.ts'), /failPastHalfBudget/);
  const ci = read('.github/workflows/ci.yml');
  assert.match(ci, /--reporter=line,html,\.\/tools\/test-times\.mjs/);
  assert.match(ci, /name: test-times-\$\{\{ matrix\.part \}\}/);
  assert.match(ci, /name: test-times-unit/);
  // A failed upload stops nothing.
  assert.equal(ci.match(/continue-on-error: true[^\n]*\n +uses: actions\/upload-artifact[^\n]*\n +with:\n +name: test-times-/g)?.length, 2);
  assert.match(read('playwright.config.ts'), /120_000 : 30_000/);
});
