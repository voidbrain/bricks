// Tests for tools/browser-plan.mjs and the jobs of .github/workflows/ci.yml that use it (B-084-T07).
// Run with `npm run test:tools`. The workflow is read as text (no YAML parser here); the gate's script is run in bash.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BROWSER_JOBS, FULL_JOB, FULL_RUN, browserPlan, passedInFull, readChange } from './browser-plan.mjs';

const pr = (files, headRef = 'records/close-steps') => browserPlan({ event: 'pull_request', headRef, files }).browser;
const push = (over) =>
  browserPlan({ event: 'push', ref: 'refs/heads/main', files: ['docs/a.md'], sameTreeRun: 7, ...over }).browser;

test('a pull request that changes only records, docs or the changelog runs no browser job', () => {
  assert.equal(pr(['docs/work/tasks/B-001-T01.json', 'docs/STYLE-GUIDE.md']), 'none');
  assert.equal(pr(['changelog/unreleased/a.md', 'CHANGELOG.md', 'README.md', 'LICENSE']), 'none');
});

test('any other path, an unknown change or an empty one runs everything', () => {
  for (const file of [
    'projects/bricks/components/menu.ts',
    'projects/bricks/README.md',
    'e2e/catalogue.spec.ts',
    'tools/browser-plan.mjs',
    '.github/workflows/ci.yml',
    '.harness.json',
    'package-lock.json',
    'docs',
    'mydocs/a.md',
  ])
    assert.equal(pr(['docs/a.md', file]), 'full', file);
  assert.equal(pr([]), 'full');
  assert.equal(pr(null), 'full');
});

test('a merge train always runs everything, recognised by its branch name (NERV:B-509)', () => {
  assert.equal(pr(['docs/a.md'], 'train/597-568'), 'full');
  assert.equal(pr(['docs/a.md'], 'docs/train/1'), 'none');
});

test('main skips the browser jobs only when the same tree passed a full run; a tag or another event never does', () => {
  assert.equal(push({}), 'none');
  assert.equal(push({ sameTreeRun: null }), 'full');
  assert.equal(push({ ref: 'refs/tags/v1.0.0' }), 'full');
  for (const event of ['workflow_dispatch', 'merge_group', 'schedule', undefined]) assert.equal(push({ event }), 'full');
});

const run = {
  event: 'pull_request',
  conclusion: 'success',
  head_sha: 'abc',
  path: '.github/workflows/ci.yml',
  head_repository: { full_name: 'o/r' },
};
const jobs = ['verify', ...BROWSER_JOBS, FULL_JOB, 'check'].map((name) => ({ name, conclusion: 'success' }));

test('a full run is a green CI run of this repository on that head, with every browser job run and passed', () => {
  const want = { head: 'abc', repo: 'o/r' };
  assert.equal(passedInFull(run, jobs, want), true);
  for (const change of [
    { event: 'push' },
    { conclusion: 'failure' },
    { head_sha: 'abd' },
    { path: '.github/workflows/other.yml' },
    { head_repository: { full_name: 'fork/r' } },
    { head_repository: null },
  ])
    assert.equal(passedInFull({ ...run, ...change }, jobs, want), false, JSON.stringify(change));
  for (const name of ['verify', 'check', FULL_JOB, ...BROWSER_JOBS]) {
    assert.equal(
      passedInFull(run, jobs.filter((j) => j.name !== name), want),
      false,
      `without ${name}`,
    );
    assert.equal(
      passedInFull(run, jobs.map((j) => (j.name === name ? { name, conclusion: 'skipped' } : j)), want),
      false,
      `${name} skipped`,
    );
  }
});

test('the change is read from the merge commit: its files, both names of a rename, and whether its tree is the merged head', () => {
  const dir = mkdtempSync(join(tmpdir(), 'browser-plan-'));
  try {
    const git = (...a) =>
      execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', ...a], { cwd: dir, encoding: 'utf8' }).trim();
    const write = (file, text) => {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      writeFileSync(join(dir, file), text);
      git('add', '-A');
    };
    git('init', '-q', '-b', 'main');
    write('src/a.ts', 'a long enough line to be found as a rename\n');
    git('commit', '-qm', 'base');
    assert.deepEqual(readChange(dir), { files: null, mergedHead: null });
    git('switch', '-qc', 'work');
    mkdirSync(join(dir, 'docs'));
    git('mv', 'src/a.ts', 'docs/è.md');
    git('commit', '-qm', 'move');
    const head = git('rev-parse', 'HEAD');
    git('switch', '-q', 'main');
    git('merge', '-q', '--no-ff', '-m', 'merge', 'work');
    assert.deepEqual(readChange(dir), { files: ['docs/è.md', 'src/a.ts'], mergedHead: head });
    // main moved on before the merge: the merged tree is not the one the pull request tested
    git('reset', '-q', '--hard', 'HEAD^1');
    write('b.ts', 'b\n');
    git('commit', '-qm', 'other');
    git('merge', '-q', '--no-ff', '-m', 'merge', 'work');
    assert.equal(readChange(dir).mergedHead, null);
    // main held it only while the pull request ran, and took it back: the same tree, but tested together with b.ts
    git('reset', '-q', '--hard', 'HEAD^1');
    git('revert', '--no-edit', 'HEAD');
    git('merge', '-q', '--no-ff', '-m', 'merge', 'work');
    assert.equal(git('rev-parse', 'HEAD^{tree}'), git('rev-parse', `${head}^{tree}`));
    assert.equal(readChange(dir).mergedHead, null, 'main moved on beside the head');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const job = (name) => {
  const lines = workflow.split('\n');
  const start = lines.indexOf(`  ${name}:`);
  assert.notEqual(start, -1, `ci.yml has no ${name} job`);
  const end = lines.findIndex((line, i) => i > start && /^ {2}[^\s#]/.test(line));
  return lines.slice(start, end === -1 ? undefined : end).join('\n');
};

test("a pull request is planned by main's copy of the planner, and runs everything without its answer (B-139)", () => {
  const step = job('plan').split('- name: ').find((s) => s.startsWith('Which browser jobs'));
  const script = step.slice(step.indexOf(' run: ') + 6).replace(/^\|\n/, '').replaceAll(/^ {10}/gm, '');
  const dir = mkdtempSync(join(tmpdir(), 'browser-plan-step-'));
  const [repo, output] = [join(dir, 'repo'), join(dir, 'output')];
  // Without the caller's GIT_DIR and the like, which would point these commands at the real repository.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')));
  const git = (...a) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', ...a], { cwd: repo, encoding: 'utf8', env });
  const says = (answer) =>
    `import { appendFileSync } from 'node:fs';\nappendFileSync(process.env.GITHUB_OUTPUT, 'browser=${answer}\\n');\n`;
  // The last value the step sets for a name counts, as on GitHub.
  const outputs = (event) => {
    writeFileSync(output, '');
    const ran = spawnSync('bash', ['-e', '-c', script], {
      cwd: repo,
      encoding: 'utf8',
      env: {
        PATH: `${dirname(process.execPath)}:${process.env.PATH}`,
        RUNNER_TEMP: dir,
        GITHUB_OUTPUT: output,
        GITHUB_EVENT_NAME: event,
      },
    });
    assert.equal(ran.status, 0, ran.stderr);
    return Object.fromEntries(
      readFileSync(output, 'utf8')
        .trim()
        .split('\n')
        .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
    );
  };
  const choice = (event) => `browser=${outputs(event).browser}`;
  const everything = { browser: 'full', ...FULL_RUN, parts: JSON.stringify(FULL_RUN.parts), shards: `${FULL_RUN.shards}` };
  const mainHas = (planner) => {
    writeFileSync(join(repo, 'tools/browser-plan.mjs'), planner);
    git('add', '-A');
    git('commit', '-qm', 'main');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    writeFileSync(join(repo, 'tools/browser-plan.mjs'), says('none'));
  };
  try {
    mkdirSync(join(repo, 'tools'), { recursive: true });
    git('init', '-q', '-b', 'work');
    mainHas(says('of-main'));
    assert.equal(choice('pull_request'), 'browser=of-main');
    assert.equal(choice('push'), 'browser=none', 'a push runs the copy it checked out');
    // B-084-T08: main's copy runs with main's own files beside it, and finds the installed packages.
    writeFileSync(join(repo, 'tools/beside.mjs'), "export const answer = 'beside';\n");
    mkdirSync(join(repo, 'node_modules/installed'), { recursive: true });
    writeFileSync(join(repo, 'node_modules/installed/index.mjs'), 'export {};\n');
    writeFileSync(join(repo, 'node_modules/installed/package.json'), '{ "exports": "./index.mjs" }');
    writeFileSync(join(repo, '.gitignore'), 'node_modules\n');
    mainHas(`import 'installed';\nimport { answer } from './beside.mjs';\n${says('${answer}').replaceAll("'browser=${answer}\\n'", '`browser=${answer}\\n`')}`);
    writeFileSync(join(repo, 'tools/beside.mjs'), "export const answer = 'none';\n");
    assert.equal(choice('pull_request'), 'browser=beside');
    // A planner that names no jobs (main's, before B-084-T08) gets those of a full run.
    mainHas(says('full'));
    assert.deepEqual(outputs('pull_request'), everything);
    // One that fails after it chose some: everything runs, not its choice under the name of a full run.
    mainHas(`${says('selected\\nparts=[1]\\nshards=1\\ncatalogue=catalogue.spec.ts:9\\nother=x.spec.ts:1')}throw new Error('late');\n`);
    assert.deepEqual(outputs('pull_request'), everything);
    mainHas(`${says('none')}throw new Error('broken');\n`);
    assert.equal(choice('pull_request'), 'browser=full', "main's copy fails");
    git('update-ref', '-d', 'refs/remotes/origin/main');
    assert.equal(choice('pull_request'), 'browser=full', "main's copy is not there");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the browser jobs run unless the plan says none, and are the ones a full run is known by', () => {
  assert.match(job('browser'), /^ {4}needs: plan$/m);
  assert.match(job('browser'), /^ {4}if: needs\.plan\.outputs\.browser != 'none'$/m);
  // One job's parts: any that fails or is cancelled is the result `check` reads, and none is let off.
  assert.doesNotMatch(job('browser'), /^ {4}continue-on-error|^ {6,8}(exclude|include):/m);
  assert.match(job('browser'), /^ {8}part: \$\{\{ fromJSON\(needs\.plan\.outputs\.parts\) \}\}/m);
  assert.deepEqual(
    FULL_RUN.parts.map((p) => ({ other: 'browser (other spec files)', webkit: 'browser (WebKit)' })[p] ?? `browser (catalogue ${p} of 4)`),
    BROWSER_JOBS,
  );
});

test('every browser test outside the catalogue runs in exactly one of the jobs other and WebKit (B-084-T27)', () => {
  const step = job('browser').split('- name: ').find((s) => s.startsWith('Browser suite'));
  const lines = step.slice(step.indexOf('run: |\n') + 7).split('\n');
  const end = lines.findIndex((l) => l && !l.startsWith(' '.repeat(10)));
  const script = lines.slice(0, end === -1 ? undefined : end).map((l) => l.slice(10)).join('\n');
  const dir = mkdtempSync(join(tmpdir(), 'browser-parts-'));
  const root = fileURLToPath(new URL('..', import.meta.url));
  const listed = (args) => {
    const out = execFileSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--list', ...args], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, CI: '1' },
    });
    return out.split('\n').filter((line) => /^ +\[/.test(line)).map((line) => line.trim());
  };
  // What the step gives to npm, without the reporters.
  const part = (PART, chosen = '') => {
    const said = spawnSync('bash', ['-e', '-c', `npm() { printf '%s\\n' "$@"; }\n${script}`], {
      cwd: root,
      encoding: 'utf8',
      env: { PATH: process.env.PATH, RUNNER_TEMP: dir, PART, OTHER: chosen },
    });
    assert.equal(said.status, 0, said.stderr);
    const args = said.stdout.trim().split('\n');
    return listed(args.slice(args.indexOf('--') + 1).filter((a) => !/^--(reporter|trace)=/.test(a)));
  };
  try {
    const [other, webkit] = [part('other'), part('webkit')];
    const all = listed([]).filter((line) => !/ › catalogue\.spec\.ts:/.test(line));
    assert.ok(webkit.length && webkit.every((line) => line.startsWith('[webkit]')));
    assert.ok(other.length && other.every((line) => line.startsWith('[chromium]')));
    assert.deepEqual([...other, ...webkit].sort(), all.sort());
    // B-084-T08: chosen tests alone, each in its own job.
    const keys = ['river-end.spec.ts', 'disclosure-second-press.spec.ts'].map(
      (spec) => all.find((line) => line.includes(` ${spec}:`)).match(/([^ ]+:\d+):\d+ ›/)[1],
    );
    const chosen = (list) => list.filter((line) => keys.some((key) => line.includes(` ${key}:`)));
    assert.deepEqual(part('other', keys.join(' ')).sort(), chosen(other).sort());
    assert.deepEqual(part('webkit', keys.join(' ')).sort(), chosen(webkit).sort());
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the required check passes only when every job passed, or the browser jobs were skipped by plan', () => {
  const gate = job('check');
  assert.match(gate, /^ {4}needs: \[plan, verify, browser\]$/m);
  assert.match(gate, /^ {4}if: always\(\)$/m);
  const script = gate
    .slice(gate.indexOf('run: |\n') + 7)
    .split('\n')
    .map((l) => l.slice(10))
    .join('\n');
  const passes = (PLAN, VERIFY, BROWSER, CHOICE) =>
    spawnSync('bash', ['-e', '-c', script], { env: { PATH: process.env.PATH, PLAN, VERIFY, BROWSER, CHOICE } }).status === 0;
  assert.equal(passes('success', 'success', 'success', 'full'), true);
  assert.equal(passes('success', 'success', 'skipped', 'none'), true);
  for (const bad of ['failure', 'cancelled', 'skipped', '']) {
    assert.equal(passes(bad, 'success', 'success', 'full'), false, `plan ${bad}`);
    assert.equal(passes(bad, 'success', 'skipped', 'none'), false, `plan ${bad}, none`);
    assert.equal(passes('success', bad, 'success', 'full'), false, `verify ${bad}`);
    assert.equal(passes('success', 'success', bad, 'full'), false, `browser ${bad}`);
  }
  assert.equal(passes('success', 'success', 'skipped', ''), false, 'no choice');
  assert.equal(passes('success', 'success', 'failure', 'none'), false);
  assert.equal(passes('success', 'success', 'cancelled', 'none'), false);
});
