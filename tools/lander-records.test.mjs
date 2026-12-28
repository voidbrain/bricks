// B-084-T28: a records-only PR rides in the code train that is ready with it. Landed on its own first, it leaves main
// with a tree no full run passed, so main runs every browser job, and then the code train runs them all again. The real
// tools/merge-when-green.mjs in a temporary repository with a bare origin and a fake gh; invented data, no network.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tool = join(dirname(fileURLToPath(import.meta.url)), 'merge-when-green.mjs');
const skip = process.platform === 'win32' ? 'the fake gh is a node script; spawn cannot run it on Windows' : false;
const roots = [];
after(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));

/** The fake gh: the PRs are in state.json; a train PR it opens takes the next number, and merging it moves main. */
const fakeGh = (root) => `#!${process.execPath}
const fs = require('node:fs'), { execFileSync } = require('node:child_process');
const root = ${JSON.stringify(root)}, a = process.argv.slice(2), line = a.join(' ');
const st = JSON.parse(fs.readFileSync(root + '/state.json', 'utf8'));
const save = () => fs.writeFileSync(root + '/state.json', JSON.stringify(st));
const log = (said) => fs.appendFileSync(root + '/log', said + '\\n');
const git = (...g) => execFileSync('git', ['--git-dir', root + '/remote.git', ...g], { encoding: 'utf8' }).trim();
const opt = (name) => a[a.indexOf(name) + 1];
const out = (v) => console.log(JSON.stringify(v));
const head = (p) => (p.train ? git('rev-parse', 'refs/heads/' + p.headRefName) : p.headRefOid);
const trains = () => Object.values(st.prs).filter((p) => p.train).length;
if (line.startsWith('repo view')) out({ nameWithOwner: 'example/library', defaultBranchRef: { name: 'main' } });
else if (line.startsWith('api graphql') && line.includes('pullRequests(')) {
  const none = { nodes: [] };
  out({ data: { repository: { issues: none, discussions: none, pullRequests: { nodes: [{ number: 100 + trains() }] } } } });
} else if (line.startsWith('api graphql'))
  out({ data: { repository: { pullRequest: { isMergeQueueEnabled: false, isInMergeQueue: false } } } });
else if (a[0] === 'api' && line.includes('/contents/.harness.json'))
  out({ content: Buffer.from(JSON.stringify(st.harness)).toString('base64') });
else if (a[0] === 'api' && line.includes('/files?')) out(st.prs[/pulls\\/(\\d+)/.exec(line)[1]].files);
else if (a[0] === 'api' && line.includes('/compare/')) {
  const sha = a[1].split('...').pop();
  out({ behind_by: Number(git('rev-list', '--count', sha + '..main')), base_commit: { sha: git('rev-parse', 'main') } });
} else if (line.startsWith('pr create')) {
  const n = 101 + trains();
  const headRefName = opt('--head');
  log('create ' + headRefName);
  st.prs[n] = { ...Object.values(st.prs)[0], number: n, title: opt('--title'), state: 'OPEN', headRefName,
    train: headRefName.split('/')[1].split('-').map(Number) };
  save();
  console.log('https://github.com/example/library/pull/' + n);
} else if (line.startsWith('pr merge')) {
  const p = st.prs[a[2]];
  log('merge ' + a[2]);
  git('update-ref', 'refs/heads/main', head(p));
  for (const m of [p.number, ...(p.train ?? [])]) st.prs[m].state = 'MERGED';
  save();
} else if (line.startsWith('pr list'))
  out(Object.values(st.prs).filter((p) => p.state === 'OPEN').map((p) => ({ ...p, headRefOid: head(p) })));
else if (line.startsWith('pr view')) out({ ...st.prs[a[2]], headRefOid: head(st.prs[a[2]]) });
else { process.stderr.write('fake gh: unknown ' + line); process.exit(1); }
`;

/** Lands green PRs, each changing the one file named; what gh was asked to open and merge, in order. */
async function land(files, level) {
  const root = mkdtempSync(join(tmpdir(), 'lander-records-'));
  roots.push(root);
  const checkout = join(root, 'checkout');
  const env = {
    ...process.env,
    PATH: join(root, 'bin') + delimiter + process.env.PATH,
    GH_REPO: 'example/library',
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'test',
    GIT_AUTHOR_EMAIL: 'test@example.com',
    GIT_COMMITTER_NAME: 'test',
    GIT_COMMITTER_EMAIL: 'test@example.com',
    MERGE_WHEN_GREEN_STATUS_URL: 'data:application/json,{"incidents":[]}',
    XDG_CACHE_HOME: join(root, 'cache'),
  };
  delete env.CI;
  delete env.GITHUB_ACTIONS;
  const git = (...args) => execFileSync('git', args, { cwd: checkout, env, encoding: 'utf8' }).trim();
  const commit = (file, text) => {
    mkdirSync(dirname(join(checkout, file)), { recursive: true });
    writeFileSync(join(checkout, file), text);
    git('add', '-A');
    git('commit', '-q', '-m', text);
  };
  mkdirSync(checkout);
  mkdirSync(join(root, 'bin'));
  git('init', '-q', '-b', 'main');
  commit('README.md', 'main');
  execFileSync('git', ['clone', '-q', '--bare', checkout, join(root, 'remote.git')], { env });
  git('remote', 'add', 'origin', join(root, 'remote.git'));
  const prs = {};
  for (const [n, file] of Object.entries(files)) {
    git('checkout', '-q', '-b', `pr-${n}`, 'main');
    commit(file, `change ${n}`);
    git('push', '-q', 'origin', `HEAD:refs/pull/${n}/head`);
    prs[n] = {
      number: Number(n),
      title: `change ${n}`,
      state: 'OPEN',
      isDraft: false,
      isCrossRepository: false,
      mergeable: 'MERGEABLE',
      mergeStateStatus: 'CLEAN',
      headRefOid: git('rev-parse', 'HEAD'),
      headRefName: `pr-${n}`,
      baseRefName: 'main',
      headRepositoryOwner: { login: 'example' },
      statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }],
      files: [{ filename: file }],
    };
  }
  git('checkout', '-q', 'main');
  const harness = { verification: { enabled: true, level, workflow: 'ci.yml', fullJob: 'full' } };
  writeFileSync(join(root, 'state.json'), JSON.stringify({ prs, harness }));
  writeFileSync(join(root, 'log'), '');
  writeFileSync(join(root, 'bin', 'gh'), fakeGh(root));
  chmodSync(join(root, 'bin', 'gh'), 0o755);
  const said = await new Promise((resolve) =>
    execFile(
      process.execPath,
      [tool, '--no-join', ...Object.keys(files), '--every', '0.2'],
      { cwd: checkout, env, timeout: 60_000 },
      (_, stdout, stderr) => resolve(stdout + stderr),
    ),
  );
  return { said, log: readFileSync(join(root, 'log'), 'utf8').trim().split('\n') };
}

test('a records-only PR lands in the code train that is ready with it: one full run', { skip }, async () => {
  const { said, log } = await land({ 21: 'src/a.ts', 22: 'src/b.ts', 23: 'docs/work/a.md' }, 'records');
  assert.deepEqual(log, ['create train/21-22-23', 'merge 101'], said);
});

test('records-only PRs alone still land without a code PR', { skip }, async () => {
  const { said, log } = await land({ 21: 'docs/a.md', 22: 'docs/b.md' }, 'records');
  assert.deepEqual(log, ['create train/21-22', 'merge 101'], said);
});

test('the same where the plan selects tests by group: a train runs everything (B-084-T08)', { skip }, async () => {
  const { said, log } = await land({ 21: 'src/a.ts', 22: 'src/b.ts', 23: 'docs/work/a.md' }, 'groups');
  assert.deepEqual(log, ['create train/21-22-23', 'merge 101'], said);
});

test('a PR alone that ran only a selection lands on the full run of its own train (B-084-T08)', { skip }, async () => {
  const { said, log } = await land({ 21: 'src/a.ts' }, 'groups');
  assert.deepEqual(log, ['create train/21', 'merge 101'], said);
});
