// Tests for .github/workflows/next-build.yml (F-087-T01): every push to main attaches a packed tarball to a
// next-<shortsha> GitHub prerelease, with no npm publish and no owner approval. Run with `npm run test:tools`.
// Reads the workflow as text: the repository has no YAML parser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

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
  assert.match(rel, /--json tagName,createdAt,isPrerelease/);
  assert.match(rel, /select\(\.isPrerelease and \(\.tagName \| test\(\$p\)\)\)/);
});

test('the build job checks the built package is @voidbrain/bricks and not private, as release.yml does', () => {
  const build = job('build');
  assert.match(build, /require\('\.\/dist\/bricks\/package\.json'\)/);
  assert.match(build, /p\.name !== '@voidbrain\/bricks' \|\| p\.private/);
  assert.ok(build.indexOf('dist/bricks/package.json') < build.indexOf('npm pack'), 'checked before it is packed');
});
