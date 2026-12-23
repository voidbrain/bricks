// Tests for .github/workflows/next-build.yml (F-087-T01): every push to main attaches a packed tarball to a
// next-<shortsha> GitHub prerelease, with no npm publish and no owner approval. Run with `npm run test:tools`.
// Reads the workflow as text: the repository has no YAML parser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

const path = new URL('../.github/workflows/next-build.yml', import.meta.url);
const exists = existsSync(path);
const workflow = exists ? readFileSync(path, 'utf8') : '';
const release = readFileSync(new URL('../.github/workflows/release.yml', import.meta.url), 'utf8');

/** The lines of one job, from `  <name>:` to the next two-space-indented key. */
const job = (name) => {
  const lines = workflow.split('\n');
  const start = lines.indexOf(`  ${name}:`);
  assert.notEqual(start, -1, `next-build.yml has no ${name} job`);
  const end = lines.findIndex((line, i) => i > start && /^ {2}[^\s#]/.test(line));
  return lines.slice(start, end === -1 ? undefined : end).join('\n');
};

test('next-build.yml exists, separate from release.yml (its file name is pinned by npm trusted publishing)', () => {
  assert.ok(exists, '.github/workflows/next-build.yml is missing');
  assert.notEqual(workflow, release);
});

test('it runs on a push to main only', () => {
  assert.match(workflow, /^on:\n {2}push:\n {4}branches: \[main\]\n/m);
  assert.doesNotMatch(workflow, /^ {2}(pull_request|pull_request_target|workflow_dispatch|schedule|workflow_run):/m);
  assert.doesNotMatch(workflow, /tags:/);
});

test('it never publishes to npm: no npm environment, no id-token, no token, no npm publish', () => {
  assert.doesNotMatch(workflow, /environment:/);
  assert.doesNotMatch(workflow, /id-token/);
  assert.doesNotMatch(workflow, /NODE_AUTH_TOKEN|NPM_TOKEN|secrets\./);
  assert.doesNotMatch(workflow, /npm publish/);
});

test('permissions: none by default, contents: write only for the release job', () => {
  assert.match(workflow, /^permissions: \{\}$/m);
  assert.equal(workflow.match(/^ +contents: write/gm)?.length, 1);
  assert.match(job('release'), /contents: write/);
  assert.match(job('build'), /contents: read/);
  assert.doesNotMatch(job('build'), /contents: write/);
});

test('the build job builds the library and packs the built package', () => {
  const build = job('build');
  assert.match(build, /ng build bricks/);
  assert.match(build, /npm pack \.\/dist\/bricks /);
});

test('the release job attaches the tarball to a next-<shortsha> prerelease, never latest', () => {
  const rel = job('release');
  assert.match(rel, /cut -c1-7/); // the 7-character sha, with no checkout to run git in
  assert.match(rel, /next-\$\{?short\}?|next-\$short/);
  assert.match(rel, /gh release create/);
  assert.match(rel, /--prerelease/);
  assert.match(rel, /--latest=false/);
  assert.match(rel, /--target "\$GITHUB_SHA"/);
});

test('the release job checks out no code while it holds the write token', () => {
  assert.doesNotMatch(job('release'), /actions\/checkout/);
});

/** Runs the prune step's own script with a fake gh over `releases`; the tags it deletes, in order. */
const prune = (t, releases) => {
  const lines = job('release').split('\n');
  const start = lines.indexOf('        run: |', lines.findIndex((line) => line.includes('- name: Prune old next-*')));
  assert.notEqual(start, -1, 'the prune step has no script');
  const end = lines.findIndex((line, i) => i > start && line.trim() && !line.startsWith('          '));
  const script = lines
    .slice(start + 1, end === -1 ? undefined : end)
    .map((line) => line.slice(10))
    .join('\n');
  const env = Object.fromEntries([...job('release').matchAll(/^ {6}([A-Z_]+): '(\d+)'$/gm)].map((m) => [m[1], m[2]]));
  const dir = mkdtempSync(join(tmpdir(), 'next-build-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'list.json'), JSON.stringify(releases));
  writeFileSync(
    join(dir, 'gh'),
    '#!/bin/sh\nif [ "$2" = list ]; then cat "$RUNNER_TEMP/list.json"; else echo "$3" >> "$RUNNER_TEMP/deleted"; fi\n',
  );
  chmodSync(join(dir, 'gh'), 0o755);
  writeFileSync(join(dir, 'deleted'), '');
  const run = spawnSync('bash', ['-c', script], {
    encoding: 'utf8',
    env: {
      ...process.env,
      ...env,
      PATH: dir + delimiter + process.env.PATH,
      RUNNER_TEMP: dir,
      GITHUB_REPOSITORY: 'invented/library',
    },
  });
  assert.equal(run.status, 0, run.stderr);
  return readFileSync(join(dir, 'deleted'), 'utf8').split('\n').filter(Boolean);
};
/** A next build published `days` ago; `committed` days ago its commit was made (GitHub's createdAt). */
const next = (n, days, committed = days) => ({
  tagName: `next-${n.toString(16).padStart(7, '0')}`,
  createdAt: new Date(Date.now() - committed * 86_400_000).toISOString().replace(/\.\d+Z/, 'Z'),
  publishedAt: new Date(Date.now() - days * 86_400_000).toISOString().replace(/\.\d+Z/, 'Z'),
  isPrerelease: true,
});

test('B-114: a next build younger than 14 days is never pruned, however many are newer', (t) => {
  const day = Array.from({ length: 30 }, (_, i) => next(i + 1, i / 24));
  assert.deepEqual(prune(t, day), [], '30 builds of today and yesterday');
  assert.deepEqual(prune(t, [...day, next(100, 13), next(101, 15)]), ['next-0000065']);
});

test('B-114: the newest 10 stay whatever their age, and a build put back counts from the day it was put back', (t) => {
  const old = Array.from({ length: 12 }, (_, i) => next(i + 1, 20 + i));
  assert.deepEqual(prune(t, old).sort(), ['next-000000b', 'next-000000c']);
  const back = next(200, 0, 40);
  assert.ok(!prune(t, [...old, back]).includes(back.tagName));
});

test('B-114: only next-<shortsha> prereleases are pruned', (t) => {
  const others = [
    { ...next(300, 90), tagName: 'v0.1.0', isPrerelease: false },
    { ...next(301, 90), isPrerelease: false },
    { ...next(302, 90), tagName: 'v0.2.0-beta.1' },
  ];
  assert.deepEqual(prune(t, [...Array.from({ length: 10 }, (_, i) => next(i + 1, i)), ...others]), []);
});

test('old next-* prereleases and their tags are pruned, keeping the last 10; v* releases are never touched', () => {
  const rel = job('release');
  assert.match(rel, /KEEP: '10'/);
  assert.match(rel, /gh release delete .*--cleanup-tag/);
  assert.match(rel, /\^next-\[0-9a-f\]\{7\}\$/);
  assert.doesNotMatch(rel, /\bv\*|\^v/);
});

test('runs are serialised and never cancelled mid-release', () => {
  assert.match(workflow, /^concurrency:\n {2}group: next-build\n {2}cancel-in-progress: false$/m);
});

test('pruning deletes only prereleases: a full release tagged next-<shortsha> is never deleted', () => {
  const rel = job('release');
  assert.match(rel, /--json tagName,publishedAt,isPrerelease/);
  assert.match(rel, /select\(\.isPrerelease and \(\.tagName \| test\(\$p\)\)\)/);
});

test('the build job checks the built package is @voidbrain/bricks and not private, as release.yml does', () => {
  const build = job('build');
  assert.match(build, /require\('\.\/dist\/bricks\/package\.json'\)/);
  assert.match(build, /p\.name !== '@voidbrain\/bricks' \|\| p\.private/);
  assert.ok(build.indexOf('dist/bricks/package.json') < build.indexOf('npm pack'), 'checked before it is packed');
});
