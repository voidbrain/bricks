// Tests for tools/select-tests.mjs (B-084-T08). Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decide, selectTests } from './select-tests.mjs';
import { passedInFull } from './browser-plan.mjs';

const lib = 'projects/bricks/components/';
const app = 'projects/catalogue/src/app/';
const sources = () =>
  new Map([
    [lib + 'public-api.ts', "export * from './button';\nexport * from './menu';\nexport * from './badge';\n"],
    [lib + 'button.ts', "@Component({ selector: 'bx-button, button[bx-button]' })\nexport class BxButton {}\n"],
    [
      lib + 'menu.ts',
      "import { BxButton } from './button';\n@Component({ selector: 'bx-menu', template: `<ul class=\"bx-menu-list\">` })\nexport class BxMenu {}\n",
    ],
    [lib + 'badge.ts', "@Component({ selector: 'bx-badge' })\nexport class BxBadge {}\n"],
    [
      app + 'sections/menus.ts',
      "import { BxMenu } from '@voidbrain/bricks/components';\nexport class Menus { t = `<div data-testid=\"menu-demo\">`; }\n",
    ],
    [
      app + 'sections/badges.ts',
      "import { BxBadge } from '@voidbrain/bricks/components';\nexport class Badges { t = `<div data-testid=\"badge-demo\">`; }\n",
    ],
    [
      'e2e/a.spec.ts',
      `import { test } from '@playwright/test';
const openMenu = (page) => page.locator('bx-menu').click();
test('whole page', async ({ page }) => {
  await page.goto('/');
});
test('badge', async ({ page }) => {
  await page.locator('[data-testid="badge-demo"]').click();
});
for (const w of [1, 2])
  test(\`menu \${w}\`, async ({ page }) => {
    await openMenu(page);
  });
test('row', async ({ page }) => {
  await page.locator('.bx-menu-list').click();
});
test('gone', async ({ page }) => {
  await page.locator('[data-testid="no-such-demo"]').click();
});
`,
    ],
  ]);
const at = (line, title, col = 1) => `[chromium] › a.spec.ts:${line}:${col} › ${title}`;
const tests = [
  at(3, 'whole page'),
  at(6, 'badge'),
  at(10, 'menu 1', 3),
  at(10, 'menu 2', 3),
  at(13, 'row'),
  at(16, 'gone'),
];
const titles = (input) => {
  const { selected, full } = selectTests({ sources: sources(), tests, lines: new Map(), ...input });
  return full ?? selected.map((t) => t.replace(/.* › /, ''));
};

test('a component runs its own tests, those of what uses it, and every test tied to no component', () => {
  assert.deepEqual(titles({ changed: [lib + 'badge.ts'] }), ['whole page', 'badge', 'gone']);
  // the menu imports the button; a helper outside the test and a CSS class name it too
  assert.deepEqual(titles({ changed: [lib + 'button.ts'] }), ['whole page', 'menu 1', 'menu 2', 'row', 'gone']);
});

test('a catalogue section runs the tests of its demos and of the components it shows', () => {
  assert.deepEqual(titles({ changed: [app + 'sections/menus.ts'] }), ['whole page', 'menu 1', 'menu 2', 'row', 'gone']);
});

test('an edited test runs itself; an edit outside every test runs everything', () => {
  const edit = (from, to) => titles({ changed: ['e2e/a.spec.ts'], lines: new Map([['e2e/a.spec.ts', [[from, to]]]]) });
  assert.deepEqual(edit(7, 7), ['whole page', 'badge', 'gone']);
  assert.match(edit(2, 2), /outside a test/);
  assert.match(edit(8, 10), /outside a test/);
  assert.match(titles({ changed: ['e2e/a.spec.ts'] }), /outside a test/);
});

test('what cannot be read runs everything', () => {
  assert.match(titles({ changed: [lib + 'removed.ts'] }), /removed\.ts/);
  const broken = sources().set(lib + 'badge.ts', "import { Nothing } from './button';\nexport class BxBadge {}\n");
  assert.match(titles({ sources: broken, changed: [lib + 'button.ts'] }), /Nothing/);
  assert.match(titles({ tests: [at(4, 'no test here')], changed: [lib + 'badge.ts'] }), /a\.spec\.ts:4/);
});

const settings = JSON.parse(readFileSync(new URL('../.harness.json', import.meta.url), 'utf8')).verification;
const fresh = { baseline: { run: 1, commit: 'a'.repeat(40), completed: new Date().toISOString() }, merges: 0 };
const all = Array.from({ length: 700 }, (_, i) => `t${i}`);
const choose = (files, more = {}) =>
  decide({ settings, files, evidence: fresh, all, select: () => ({ selected: all.slice(0, 200) }), ...more });

test('the shared planner lets a mapped change through and sends shared, unmapped and stale ones to the full run', () => {
  const some = choose([lib + 'menu.ts', app + 'sections/menus.ts', 'e2e/a.spec.ts', 'docs/x.md', lib + 'menu.spec.ts']);
  assert.equal(some.browser, 'some');
  assert.equal(some.parts.length, 3);
  assert.equal(some.tests, 200);
  assert.match(some.reason, /200 of 700/);
  for (const file of [
    lib + 'public-api.ts',
    'projects/bricks/styles/tokens.css',
    'projects/bricks/themes/themes.ts',
    'projects/bricks/foundations/focus.ts',
    'projects/bricks/contract/contract.ts',
    app + 'app.ts',
    app + 'catalogue-state.ts',
    app + 'samples.ts',
    'projects/catalogue/public/models/tetra.glb',
    'e2e/serve.mjs',
    'e2e/layout-themes.ts',
    'package-lock.json',
    'playwright.config.ts',
    'angular.json',
    'tools/select-tests.mjs',
    '.github/workflows/ci.yml',
    '.harness.json',
    'new-folder/x.ts',
  ])
    assert.equal(choose([lib + 'menu.ts', file]).browser, 'full', file);
  assert.equal(choose([lib + 'menu.ts'], { evidence: { unavailable: 'no answer' } }).browser, 'full');
});

test('nearly every test selected, or none, is a full run', () => {
  assert.equal(choose([lib + 'menu.ts'], { select: () => ({ selected: all.slice(0, 660) }) }).browser, 'full');
  assert.equal(choose([lib + 'menu.ts'], { select: () => ({ selected: [] }) }).browser, 'full');
  assert.match(choose([lib + 'menu.ts'], { select: () => ({ full: 'a doubt' }) }).reason, /a doubt/);
});

const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('selected jobs carry other names, so a selected run never counts as a full one', () => {
  assert.match(workflow, /format\('selected \{0\} of \{1\}', matrix\.part, strategy\.job-total\)/);
  const run = {
    event: 'pull_request',
    conclusion: 'success',
    head_sha: 'h',
    path: '.github/workflows/ci.yml',
    head_repository: { full_name: 'o/r' },
  };
  const jobs = ['verify', 'browser (selected 1 of 1)', 'check'].map((name) => ({ name, conclusion: 'success' }));
  assert.equal(passedInFull(run, jobs, { head: 'h', repo: 'o/r' }), false);
});

test('CI asks for a selection only after browser-plan allowed one, and each job checks it has the same list', () => {
  assert.match(workflow, /if: steps\.plan\.outputs\.narrow == 'true'/);
  assert.match(workflow, /node tools\/select-tests\.mjs list "\$RUNNER_TEMP\/selected\.list" "\$TESTS"/);
});
