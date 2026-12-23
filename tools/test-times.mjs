// B-084-T18: a reporter for Playwright and for Vitest. It saves every test's time and limit in
// test-times/<browser|unit…>.json, also when all pass, and lists in the job's summary the tests that took more than
// half their own limit. It fails nothing: one run cannot tell a slower test from a slower machine; the limit itself
// stops a test that is really too slow.
//   npx playwright test --reporter=line,./tools/test-times.mjs
//   npx ng test bricks --watch=false --reporters=default --reporters=./tools/test-times.mjs
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIR = 'test-times';
const seconds = (ms) => Math.round(ms / 100) / 10;
const cell = (text) => text.replaceAll('|', '\\|').replaceAll('\n', ' ');

export default class TestTimes {
  times = [];

  /** Playwright: this reporter leaves the terminal to the others. */
  printsToStdio() {
    return false;
  }

  /** Playwright, one attempt of a test. */
  onTestEnd(test, result) {
    if (result.status === 'skipped') return;
    const { file, line } = test.location;
    this.add(test.titlePath().slice(3).join(' › '), `${file}:${line}`, result.duration, test.timeout, result.status);
  }

  /** Playwright. */
  onEnd() {
    this.save('browser');
  }

  /** Vitest. */
  onTestRunEnd(modules) {
    for (const module of modules)
      for (const test of module.children.allTests()) {
        const ran = test.diagnostic();
        if (ran)
          this.add(
            test.fullName,
            test.module.moduleId,
            ran.duration,
            test.options.timeout ?? test.project.config.testTimeout,
            test.result().state,
          );
      }
    this.save('unit');
  }

  add(title, at, ms, limit, status) {
    this.times.push({ title, at: relative(process.cwd(), at), seconds: seconds(ms), limit: limit / 1000, status });
  }

  save(kind) {
    mkdirSync(DIR, { recursive: true });
    // The library's and the catalogue's unit tests are two runs of one job.
    let file = join(DIR, `${kind}.json`);
    for (let n = 2; process.env.CI && existsSync(file); n++) file = join(DIR, `${kind}-${n}.json`);
    writeFileSync(file, JSON.stringify(this.times, null, 1) + '\n');
    if (!process.env.GITHUB_STEP_SUMMARY) return;
    const slow = this.times.filter((t) => t.limit > 0 && t.seconds > t.limit / 2).sort((a, b) => b.seconds - a.seconds);
    const lines = slow.length
      ? [
          `${slow.length} of ${this.times.length} tests took more than half their limit (listed only, B-084-T18):`,
          '',
          '| Seconds | Limit | Test |',
          '|---|---|---|',
          ...slow.map((t) => `| ${t.seconds}${t.status === 'passed' ? '' : ' (failed)'} | ${t.limit} | ${cell(t.title)} (${cell(t.at)}) |`),
        ]
      : [`None of ${this.times.length} tests took more than half its limit.`];
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Slow ${kind} tests\n\n${lines.join('\n')}\n\n`);
  }
}
