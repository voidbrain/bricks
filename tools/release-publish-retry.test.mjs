// Tests for the publish step of .github/workflows/release.yml (B-030-T01): a Sigstore transparency-log (Rekor) failure
// during `npm publish --provenance` is retried inside the one approved job, a bounded number of times, and nothing
// else is. Run with `npm run test:tools`. The publish job checks out no code, so its script lives in the workflow:
// these tests take the step's `run` block from release.yml and run it with bash and a fake npm.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const workflow = readFileSync(new URL('../.github/workflows/release.yml', import.meta.url), 'utf8');

/** The `run: |` block of the step named `name`, dedented, and the step's `env` values. */
const step = (name) => {
  const lines = workflow.split('\n');
  const start = lines.findIndex((line) => line.trim() === `- name: ${name}`);
  assert.notEqual(start, -1, `release.yml has no step named ${name}`);
  const stepIndent = lines[start].indexOf('-');
  const end = lines.findIndex((line, i) => i > start && line.trim() !== '' && line.search(/\S/) <= stepIndent);
  const body = lines.slice(start + 1, end === -1 ? undefined : end);
  const runAt = body.findIndex((line) => /^\s+run: \|$/.test(line));
  assert.notEqual(runAt, -1, `step ${name} has no run: | block`);
  const runIndent = body[runAt].search(/\S/);
  const script = [];
  for (const line of body.slice(runAt + 1)) {
    if (line.trim() !== '' && line.search(/\S/) <= runIndent) break;
    script.push(line.slice(runIndent + 2));
  }
  const env = {};
  const envAt = body.findIndex((line) => /^\s+env:$/.test(line));
  if (envAt !== -1) {
    for (const line of body.slice(envAt + 1)) {
      const pair = line.match(/^\s+([A-Z_]+): '?([^']*)'?$/);
      if (!pair) break;
      env[pair[1]] = pair[2];
    }
  }
  const shell = body.find((line) => /^\s+shell:/.test(line))?.trim();
  return { script: script.join('\n'), env, shell };
};

const publish = step('Publish with provenance');

const TLOG = [
  'npm verbose stack Error: error creating tlog entry - (500) internal error',
  'npm error code TLOG_CREATE_ENTRY_ERROR',
  'npm error error creating tlog entry - (500) internal error',
].join('\n');
const REKOR_502 = 'npm error request to https://rekor.sigstore.dev/api/v1/log/entries failed, reason: 502 Bad Gateway';
const PUBLISHED_OVER = [
  'npm error code E403',
  'npm error 403 403 Forbidden - PUT https://registry.npmjs.org/@voidbrain%2fbricks - You cannot publish over the previously published versions: 0.0.1.',
].join('\n');
const CONFLICT = 'npm error code E409\nnpm error 409 Conflict - PUT https://registry.npmjs.org/@voidbrain%2fbricks';
const REGISTRY_500 =
  'npm error code E500\nnpm error 500 Internal Server Error - PUT https://registry.npmjs.org/@voidbrain%2fbricks';
const NO_AUTH = 'npm error code ENEEDAUTH\nnpm error need auth This command requires you to be logged in';

/**
 * Runs the publish step with a fake npm that answers each call with the next outcome: `{ code, output }`.
 * Returns the step's exit status, its output, and the arguments of each npm call.
 */
const run = (outcomes, env = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'bricks-publish-'));
  const bin = join(dir, 'bin');
  const runnerTemp = join(dir, 'runner');
  mkdirSync(bin);
  mkdirSync(join(runnerTemp, 'package'), { recursive: true });
  writeFileSync(join(runnerTemp, 'package', 'voidbrain-bricks-0.0.1.tgz'), '');
  outcomes.forEach(({ code, output }, i) => {
    writeFileSync(join(dir, `out.${i + 1}`), `${output}\n`);
    writeFileSync(join(dir, `code.${i + 1}`), String(code));
  });
  writeFileSync(
    join(bin, 'npm'),
    [
      '#!/usr/bin/env bash',
      `d=${JSON.stringify(dir)}`,
      'n=$(( $(cat "$d/calls" 2>/dev/null || echo 0) + 1 ))',
      'echo "$n" > "$d/calls"',
      'echo "$*" >> "$d/args"',
      '[ -f "$d/out.$n" ] || { echo "fake npm: no outcome for call $n" >&2; exit 99; }',
      'cat "$d/out.$n" >&2',
      'exit "$(cat "$d/code.$n")"',
      '',
    ].join('\n'),
  );
  chmodSync(join(bin, 'npm'), 0o755);
  const result = spawnSync('bash', ['-eo', 'pipefail', '-c', publish.script], {
    encoding: 'utf8',
    env: {
      PATH: `${bin}:${process.env.PATH}`,
      RUNNER_TEMP: runnerTemp,
      GITHUB_SERVER_URL: 'https://github.com',
      GITHUB_REPOSITORY: 'voidbrain/bricks',
      GITHUB_RUN_ID: '123',
      ...publish.env,
      WAIT_SECONDS: '0',
      ...env,
    },
  });
  const args = existsSync(join(dir, 'args')) ? readFileSync(join(dir, 'args'), 'utf8').trim().split('\n') : [];
  return { status: result.status, output: `${result.stdout}${result.stderr}`, args };
};

const ok = { code: 0, output: '+ @voidbrain/bricks@0.0.1' };
const fail = (output) => ({ code: 1, output });

test('the publish step runs in bash with pipefail and sets bounded attempts a few minutes apart', () => {
  assert.equal(publish.shell, 'shell: bash', 'the step must say `shell: bash` (bash -eo pipefail)');
  const attempts = Number(publish.env.ATTEMPTS);
  const wait = Number(publish.env.WAIT_SECONDS);
  assert.ok(attempts >= 2 && attempts <= 6, `ATTEMPTS must be 2 to 6, found ${publish.env.ATTEMPTS}`);
  assert.ok(wait >= 60 && wait <= 600, `WAIT_SECONDS must be 60 to 600, found ${publish.env.WAIT_SECONDS}`);
});

test('a first publish that succeeds runs npm once, with provenance', () => {
  const r = run([ok]);
  assert.equal(r.status, 0, r.output);
  assert.equal(r.args.length, 1);
  assert.match(r.args[0], /^publish \S+voidbrain-bricks-0\.0\.1\.tgz .*--provenance/);
});

test('TLOG_CREATE_ENTRY_ERROR is retried, with provenance each time, until it publishes', () => {
  const r = run([fail(TLOG), fail(TLOG), ok], { ATTEMPTS: '4' });
  assert.equal(r.status, 0, r.output);
  assert.equal(r.args.length, 3);
  for (const args of r.args) assert.match(args, /--provenance/);
  assert.match(r.output, /attempt 1 of 4/i);
});

test('a 5xx from Rekor is retried', () => {
  const r = run([fail(REKOR_502), ok], { ATTEMPTS: '3' });
  assert.equal(r.status, 0, r.output);
  assert.equal(r.args.length, 2);
});

test('after the last attempt it gives up with an error naming Rekor, the attempts and the run to rerun', () => {
  const r = run([fail(TLOG), fail(TLOG), fail(TLOG)], { ATTEMPTS: '3' });
  assert.equal(r.status, 1, r.output);
  assert.equal(r.args.length, 3, 'never more attempts than ATTEMPTS');
  assert.match(r.output, /::error::.*Rekor.*3 attempts/);
  assert.match(r.output, /https:\/\/github\.com\/voidbrain\/bricks\/actions\/runs\/123/);
});

test('other errors are not retried: auth, a registry 5xx, a version already there before this step', () => {
  for (const output of [NO_AUTH, REGISTRY_500, PUBLISHED_OVER, CONFLICT]) {
    const r = run([fail(output)], { ATTEMPTS: '3' });
    assert.equal(r.status, 1, `${output}\n${r.output}`);
    assert.equal(r.args.length, 1, `${output} must not be retried`);
  }
});

test('a retry that finds the version published ends as published, without another attempt', () => {
  for (const output of [PUBLISHED_OVER, CONFLICT]) {
    const r = run([fail(TLOG), fail(output)], { ATTEMPTS: '4' });
    assert.equal(r.status, 0, `${output}\n${r.output}`);
    assert.equal(r.args.length, 2);
    assert.match(r.output, /already published/i);
  }
});
