// Tests for tools/browser-select.mjs (B-084-T08): which browser tests a component pull request runs. A small invented
// project for the rules, then this repository's own code and Playwright's list. Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { browserPlan } from './browser-plan.mjs';
import { changedTests, checkout, partsOf, playwrightList, selectTests, specTests } from './browser-select.mjs';
import { listed } from './deal-tests.mjs';

const SECTIONS = 'projects/catalogue/src/app/sections/';
const section = (name, imports) =>
  `import { ${imports} } from '@voidbrain/bricks/components';\n@Component({ selector: 'cat-${name}-section' })\nexport class S {}\n`;
const files = {
  'projects/catalogue/src/main.ts': `import { App } from './app/app';`,
  'projects/catalogue/src/app/app.ts': `import { BxLink } from '@voidbrain/bricks/components';\nimport { S } from './sections/menu';\nexport class App {}`,
  [`${SECTIONS}menu.ts`]: section('menu', 'BxMenu'),
  [`${SECTIONS}card.ts`]: section('card', 'BxCard, type MenuItem'),
  [`${SECTIONS}river.ts`]: section('river', 'BxRiver, RiverLine'),
  'projects/bricks/components/public-api.ts': ['menu', 'card', 'river', 'link', 'line'].map((n) => `export * from './${n}';`).join('\n'),
  'projects/bricks/components/menu.ts': `export interface MenuItem {}\nexport class BxMenu {}`,
  'projects/bricks/components/card.ts': `import { MenuItem } from './menu';\nexport class BxCard {}`,
  'projects/bricks/components/river.ts': `import { BxCard } from './card';\nexport class BxRiver {}`,
  'projects/bricks/components/line.ts': `export type RiverLine = string;`,
  'projects/bricks/components/link.ts': `export class BxLink {}`,
  'e2e/open-theme.ts': `export async function openTheme(page, theme, only) { await page.goto('/' + only); }`,
  'e2e/menu.spec.ts': `import { openTheme } from './open-theme';

// The menu's own.
test('opens', async ({ page }) => {
  await openTheme(page, 'base', 'menu');
});
`,
  'e2e/card.spec.ts': `const open = (page) => openTheme(page, 'base', 'card');
for (const theme of THEMES)
  test(\`card \${theme}\`, async ({ page }) => {
    await open(page);
  });
test('river', async ({ page }) => {
  await openTheme(page, 'base', 'river');
});
`,
  'e2e/page.spec.ts': `test('the page', async ({ page }) => {
  await page.goto('/');
});
`,
};
const treeOf = (all) => ({
  read: (path) => all[path],
  exists: (path) => path in all,
  list: (dir) => Object.keys(all).filter((path) => path.startsWith(dir)),
});
const verification = {
  enabled: true,
  level: 'groups',
  workflow: 'ci.yml',
  fullJob: 'full-suite',
  risk: ['tools/**'],
  sources: [],
  documentation: [],
  groups: [{ id: 'code', paths: ['projects/**'] }],
};
const evidence = { baseline: { run: 1, commit: 'abc', completed: new Date(Date.now() - 1000).toISOString() }, merges: 0 };
const chosen = (changed, over = {}) =>
  selectTests(verification, { files: changed, tree: treeOf(files), old: (p) => files[p], diff: () => '', evidence, ...over });

test('a component runs the tests of its own section, of those that use it, and of the whole page', () => {
  const { full, sections, tests } = chosen(['projects/bricks/components/card.ts', 'docs/a.md']);
  assert.equal(full, false);
  assert.deepEqual(sections, ['card', 'river']);
  assert.deepEqual(tests, ['card.spec.ts:3', 'card.spec.ts:6', 'page.spec.ts:1']);
  assert.deepEqual(chosen(['projects/bricks/components/river.ts']).tests, ['card.spec.ts:6', 'page.spec.ts:1']);
  // the card takes only a type of the menu's file
  assert.deepEqual(chosen(['projects/bricks/components/menu.ts']).tests, ['menu.spec.ts:4', 'page.spec.ts:1']);
  assert.deepEqual(chosen([`${SECTIONS}menu.ts`]).sections, ['menu']);
});

test('a shared file, an unmapped one, a risk or an old full run runs everything, and says why', () => {
  for (const file of [
    'projects/bricks/components/link.ts', // the page's own frame
    'projects/catalogue/src/app/app.ts',
    'projects/bricks/components/public-api.ts',
    'projects/bricks/components/line.ts', // types alone: no section holds it
    'projects/bricks/styles/tokens.css',
    'e2e/open-theme.ts',
    'tools/a.mjs',
    '.github/workflows/ci.yml',
  ]) {
    const { full, reasons } = chosen(['projects/bricks/components/card.ts', file]);
    assert.equal(full, true, file);
    assert.ok(reasons.some((reason) => reason.includes(file)), reasons.join());
  }
  assert.equal(chosen(['projects/bricks/components/card.ts'], { evidence: { baseline: null, merges: null } }).full, true);
  assert.equal(chosen(['projects/bricks/components/card.ts'], { evidence: { ...evidence, merges: 10 } }).full, true);
});

test('a changed spec file runs the tests its lines are in; a line outside them runs everything', () => {
  const spec = (diff) => chosen(['e2e/card.spec.ts'], { diff: () => diff });
  assert.deepEqual(spec('@@ -4 +4 @@').tests, ['card.spec.ts:3', 'page.spec.ts:1']);
  assert.deepEqual(spec('@@ -2 +2 @@\n@@ -7,1 +6,0 @@').tests, ['card.spec.ts:3', 'card.spec.ts:6', 'page.spec.ts:1']);
  assert.equal(spec('@@ -1 +1 @@').full, true);
  assert.equal(spec('Binary files differ').full, true);
  // a new file: its import is in no test
  const added = chosen(['e2e/menu.spec.ts'], { old: () => '', diff: () => '@@ -0,0 +1,6 @@' });
  assert.equal(added.full, true);
  // a comment belongs to the test below it
  const own = specTests(files['e2e/menu.spec.ts'], 'e2e/menu.spec.ts', () => '');
  assert.deepEqual(changedTests('@@ -3 +3 @@', own, own), [4]);
});

test('a page that cannot be read off the test makes it always run', () => {
  const opened = (text, read = () => '') => specTests(text, 'e2e/a.spec.ts', read).map((t) => t.sections);
  const body = (inside) => `test('a', async ({ page }) => { ${inside} });`;
  assert.deepEqual(opened(body(`await openTheme(page, 'base', 'menu,card');`)), [['menu', 'card']]);
  assert.deepEqual(opened(body(`await openTheme(page, 'base');`)), [null]);
  assert.deepEqual(opened(body(`await openTheme(page, 'base', only);`)), [null]);
  assert.deepEqual(opened(body(`await openTheme(page, 'base', 'menu'); await page.goto('/');`)), [null]);
  assert.deepEqual(opened(body('')), [null]);
  assert.deepEqual(opened(`import { go } from './go';\n${body(`await openTheme(page, 'base', 'menu'); await go(page);`)}`, () => `page.goto('/')`), [null]);
  // a hook opens the page of every test in its block
  const block = `test.describe('b', () => { test.beforeEach(({ page }) => openTheme(page, 'base', 'menu')); ${body('')} });`;
  assert.deepEqual(opened(`${block}\n${body(`await openTheme(page, 'base', 'card');`)}`), [['menu'], ['card']]);
});

test('a section or an import that does not exist is an error, which runs everything', () => {
  const broken = (path, text) => () =>
    chosen(['projects/bricks/components/card.ts'], { tree: treeOf({ ...files, [path]: text }) });
  assert.throws(broken('e2e/x.spec.ts', `test('x', async ({ page }) => { await openTheme(page, 'base', 'gone'); });`), /gone/);
  assert.throws(broken(`${SECTIONS}card.ts`, section('card', 'BxGone')), /BxGone/);
});

test('the browser jobs: the share of the four catalogue parts, and the others only with a test', () => {
  const all = [
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `[chromium] › catalogue.spec.ts:${n}:3 › t`),
    '[chromium] › a.spec.ts:1:1 › t',
    '[chromium] › river-end.spec.ts:1:1 › t',
    '[webkit] › river-end.spec.ts:1:1 › t',
  ];
  const { parts, shards, catalogue, other } = partsOf(['catalogue.spec.ts:1', 'catalogue.spec.ts:2', 'catalogue.spec.ts:3', 'a.spec.ts:1'], all);
  assert.deepEqual([parts, shards, other], [[1, 2, 'other'], 2, 'a.spec.ts:1']);
  assert.equal(catalogue, 'catalogue.spec.ts:1 catalogue.spec.ts:2 catalogue.spec.ts:3');
  assert.deepEqual(partsOf(['river-end.spec.ts:1'], all).parts, ['other', 'webkit']);
  assert.throws(() => partsOf(['a.spec.ts:9'], all), /a\.spec\.ts:9/);
  assert.throws(() => partsOf([], all), /no test/);
});

test('the plan asks for a choice only for a pull request that changes code, never for a train', () => {
  const select = () => ({ browser: 'selected', reason: '' });
  const plan = (over) => browserPlan({ event: 'pull_request', files: ['projects/a.ts'], select, ...over }).browser;
  assert.equal(plan({}), 'selected');
  assert.equal(plan({ files: ['docs/a.md'] }), 'none');
  assert.equal(plan({ headRef: 'train/1' }), 'full');
  assert.equal(plan({ event: 'push', ref: 'refs/heads/main' }), 'full');
  assert.equal(plan({ files: null }), 'full');
});

test("this repository: every test is known on both sides, and a component's choice leaves most tests out", () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const tree = checkout(root);
  const all = listed(playwrightList(root));
  const keys = new Set(all.map((line) => /› ([^:]+:\d+):/.exec(line)[1]));
  const own = tree
    .list('e2e/')
    .filter((path) => path.endsWith('.spec.ts'))
    .flatMap((path) => specTests(tree.read(path), path, () => '').flatMap((t) => t.lines.map((line) => `${path.slice(4)}:${line}`)));
  assert.deepEqual(own.sort(), [...keys].sort());
  const real = JSON.parse(readFileSync(`${root}/.harness.json`, 'utf8')).verification;
  const said = selectTests(real, { files: ['projects/bricks/components/git-graph.ts'], tree, old: () => '', diff: () => '', evidence });
  assert.deepEqual([said.full, said.sections], [false, ['git-graph']]);
  const run = partsOf(said.tests, all);
  assert.ok(run.count < all.length / 4, `${run.count} of ${all.length}`);
  assert.ok(run.parts.length < 6);
});
