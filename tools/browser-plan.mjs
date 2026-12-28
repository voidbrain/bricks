#!/usr/bin/env node
// B-084-T07: does this CI run need the browser jobs? Prints the choice and its reason, and writes `browser` (full,
// selected or none) and what the jobs run to GITHUB_OUTPUT, and the choice to the run's summary. Every doubt is `full`: an error, a missing answer, an event it
// does not know. ci.yml's `check` job accepts skipped browser jobs only with this job's own `none`.
//   none: a pull request whose every changed file is a record, a guide or the changelog (DOCS_ONLY); a push to main
//         whose tree is the one its pull request or train just passed in full.
//   selected (B-084-T08): a pull request whose every other file belongs to known catalogue sections or to known tests:
//         the tests of those (tools/browser-select.mjs). The lander then lands it on the full run of a train.
//   full: everything else, a merge train always (the lander's branch is train/<numbers>, a plain pull_request run:
//         NERV:B-509), and a release (a tag).
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { history, policy } from './verification.mjs';

/** Files no build and no browser test reads. */
const DOCS_ONLY = /^(docs\/.+|changelog\/.+|[^/]+\.md|LICENSE)$/;

/** The job that passes only after a full run (.harness.json, verification.fullJob). */
export const FULL_JOB = 'full-suite';

/** The browser jobs of a full run, by name. */
export const BROWSER_JOBS = [
  ...[1, 2, 3, 4].map((n) => `browser (catalogue ${n} of 4)`),
  'browser (other spec files)',
  'browser (WebKit)',
];

/** What the browser jobs of a full run get: the parts, the catalogue's shards, and no choice of tests. */
export const FULL_RUN = { parts: [1, 2, 3, 4, 'other', 'webkit'], shards: 4, catalogue: 'catalogue.spec.ts', other: '' };

/**
 * @param {{ event?: string, ref?: string, headRef?: string, files?: string[] | null, sameTreeRun?: number | null,
 *   select?: () => { browser: 'full' | 'selected', reason: string } }} run
 *   `files`: what the merge changes, null when unknown; `sameTreeRun`: the full run that passed this very tree;
 *   `select`: the choice for a pull request that changes more than records
 * @returns {{ browser: 'full' | 'selected' | 'none', reason: string }}
 */
export function browserPlan({ event, ref, headRef = '', files = null, sameTreeRun = null, select = null }) {
  const full = (reason) => ({ browser: 'full', reason });
  if (event === 'push' && ref === 'refs/heads/main')
    return sameTreeRun
      ? { browser: 'none', reason: `run ${sameTreeRun} passed every browser job on this very tree` }
      : full('no full run passed this very tree');
  if (event !== 'pull_request') return full(`a ${event} run`);
  if (headRef.startsWith('train/')) return full('a merge train');
  if (!files?.length) return full('the changed files are not known');
  const other = files.find((file) => !DOCS_ONLY.test(file));
  if (other && select) return select();
  return other
    ? full(`${JSON.stringify(other)} is not a record, a guide or the changelog`)
    : { browser: 'none', reason: `only records, guides or the changelog change (${files.length} files)` };
}

/** Whether a CI run of this repository passed on `head` with every browser job run, none skipped. */
export function passedInFull(run, jobs, { head, repo }) {
  const passed = new Set(jobs.filter((j) => j.conclusion === 'success').map((j) => j.name));
  return (
    run.event === 'pull_request' &&
    run.conclusion === 'success' &&
    run.head_sha === head &&
    run.path === '.github/workflows/ci.yml' &&
    run.head_repository?.full_name === repo &&
    ['verify', ...BROWSER_JOBS, FULL_JOB, 'check'].every((name) => passed.has(name))
  );
}

/**
 * What the checked-out merge commit changes on its first parent (both names of a rename), and the merged head when its
 * pull request run tested this very tree: the merge has exactly the head's tree, and the main it landed on is an
 * ancestor of the head. Without the second, the run may have tested the head with a change main took back since. Not a
 * merge: nothing is known.
 */
export function readChange(cwd = process.cwd()) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const [, ...parents] = git('rev-list', '--parents', '-1', 'HEAD').trim().split(' ');
  if (parents.length !== 2) return { files: null, mergedHead: null };
  const [, head] = parents;
  const files = git('diff', '--name-only', '--no-renames', '-z', parents[0], 'HEAD').split('\0').filter(Boolean);
  const same = git('rev-parse', 'HEAD^{tree}') === git('rev-parse', `${head}^{tree}`);
  const holdsMain = git('merge-base', parents[0], head).trim() === parents[0];
  return { files, mergedHead: same && holdsMain ? head : null };
}

/** The full run that passed `head`, or null. */
function fullRunOf(head, repo) {
  const api = (path) => JSON.parse(execFileSync('gh', ['api', `repos/${repo}/actions/${path}`], { encoding: 'utf8' }));
  const { workflow_runs: runs } = api(`workflows/ci.yml/runs?event=pull_request&status=success&head_sha=${head}`);
  return runs.find((run) => passedInFull(run, api(`runs/${run.id}/jobs?per_page=100`).jobs, { head, repo }))?.id ?? null;
}

/** The choice for a pull request's merge commit: its selected tests, or everything and why. */
async function choose(files, repo, cwd = process.cwd()) {
  // Loaded here: they need the installed packages, and without those everything runs.
  const { checkout, partsOf, playwrightList, selectTests } = await import('./browser-select.mjs');
  const { listed } = await import('./deal-tests.mjs');
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const { verification } = JSON.parse(readFileSync('.harness.json', 'utf8'));
  const evidence = await history(policy(verification), {
    api: async (path) => JSON.parse(execFileSync('gh', ['api', `repos/${repo}/${path}`], { encoding: 'utf8' })),
    base: 'main',
    ancestor: (commit) => {
      try {
        git('merge-base', '--is-ancestor', commit, 'HEAD^1');
        return true;
      } catch {
        return false;
      }
    },
    countMerges: (commit) => Number(git('rev-list', '--first-parent', '--count', `${commit}..HEAD^1`)),
  });
  const existed = (path) => git('ls-tree', '--name-only', 'HEAD^1', '--', path).trim() !== '';
  const chosen = selectTests(verification, {
    files,
    tree: checkout(cwd),
    old: (path) => (existed(path) ? git('show', `HEAD^1:${path}`) : ''),
    diff: (path) => git('diff', '--unified=0', '--no-renames', 'HEAD^1', 'HEAD', '--', path),
    evidence,
  });
  if (chosen.full) return { browser: 'full', reason: chosen.reasons.join('; ') };
  const run = partsOf(chosen.tests, listed(playwrightList(cwd)));
  return {
    browser: 'selected',
    reason: `${run.count} of ${run.total} tests: those of the sections ${chosen.sections.join(', ') || '(none)'}, the changed tests, and those of a whole page`,
    run,
  };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { GITHUB_EVENT_NAME: event, GITHUB_REF: ref, GITHUB_HEAD_REF: headRef, GITHUB_REPOSITORY: repo } = process.env;
  let plan;
  try {
    const { files, mergedHead } = readChange();
    const sameTreeRun = event === 'push' && mergedHead ? fullRunOf(mergedHead, repo) : null;
    let selected = null;
    const wants = browserPlan({ event, ref, headRef, files, sameTreeRun, select: () => (selected = {}) });
    plan = selected ? await choose(files, repo) : wants;
  } catch (e) {
    plan = { browser: 'full', reason: `the plan failed: ${String(e.stderr || e.message).trim()}` };
  }
  const line = `Browser jobs: ${plan.browser} (${plan.reason})`;
  console.log(line);
  if (process.env.GITHUB_OUTPUT) {
    const { parts, shards, catalogue, other } = plan.run ?? FULL_RUN;
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `browser=${plan.browser}\nparts=${JSON.stringify(parts)}\nshards=${shards}\ncatalogue=${catalogue}\nother=${other}\n`,
    );
  }
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
}
