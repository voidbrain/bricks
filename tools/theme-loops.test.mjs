// Tests for tools/theme-loops.mjs (B-084-T22). Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wholePageThemeLoops } from './theme-loops.mjs';

const spec = (body) => `test.beforeEach(({ page }) => page.goto('/'));\n${body}`;

test('a loop over the themes inside a test on the whole page is found, with its line and title', () => {
  for (const loop of [
    'for (const theme of THEMES) await axe(page, theme);',
    'for (const theme of LAYOUT_THEMES.filter((t) => t)) { await axe(page, theme); }',
    'await Promise.all(LAYOUT_THEMES.map((t) => axe(page, t)));',
  ])
    assert.deepEqual(wholePageThemeLoops(spec(`test('axe', async ({ page }) => {\n  ${loop}\n});`)), ['2: axe']);
});

test('a loop in a function of the file counts for a test on the whole page that calls it', () => {
  const loop = '{ for (const theme of THEMES) await axe(page, theme); }';
  for (const helper of [`async function everyTheme(page) ${loop}`, `const everyTheme = async (page) => ${loop};`]) {
    const calls = (title) => spec(`${helper}\ntest('${title}', async ({ page }) => { await everyTheme(page); });`);
    assert.deepEqual(wholePageThemeLoops(calls('axe')), ['3: axe']);
    assert.deepEqual(wholePageThemeLoops(calls('axe @one-theme')), []);
  }
});

test('a loop behind a helper that only calls a looping helper counts too, in whatever order they stand', () => {
  const helpers = [
    'async function outer(page) { await middle(page); }',
    'const middle = async (page) => { await everyTheme(page); };',
    'async function everyTheme(page) { for (const theme of THEMES) await axe(page, theme); }',
  ];
  for (const order of [helpers, helpers.toReversed()])
    assert.deepEqual(
      wholePageThemeLoops(spec(`${order.join('\n')}\ntest('axe', async ({ page }) => { await outer(page); });`)),
      ['5: axe'],
    );
});

test('a loop in a helper imported from another file counts, under its name here and through further files', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'theme-loops-'));
  t.after(() => rmSync(dir, { recursive: true }));
  writeFileSync(
    join(dir, 'loops.ts'),
    `export async function everyTheme(page) { for (const theme of THEMES) await axe(page, theme); }
     export async function oneTheme(page, theme) { await axe(page, theme); }`,
  );
  writeFileSync(
    join(dir, 'outer.ts'),
    `import { everyTheme as each } from './loops';
     export const outer = async (page) => { await each(page); };`,
  );
  const found = (line, call, title = 'axe') =>
    wholePageThemeLoops(
      spec(`${line}\ntest('${title}', async ({ page }) => { await ${call}; });`),
      join(dir, 'x.spec.ts'),
    );
  assert.deepEqual(found("import { everyTheme } from './loops';", 'everyTheme(page)'), ['3: axe']);
  assert.deepEqual(found("import { everyTheme as all } from './loops';", 'all(page)'), ['3: axe']);
  assert.deepEqual(found("import * as loops from './loops';", 'loops.everyTheme(page)'), ['3: axe']);
  assert.deepEqual(found("import { outer } from './outer';", 'outer(page)'), ['3: axe']);

  assert.deepEqual(found("import { everyTheme } from './loops';", 'everyTheme(page)', 'axe @one-theme'), []);
  assert.deepEqual(found("import { everyTheme, oneTheme } from './loops';", "oneTheme(page, 'eva')"), []);
  assert.deepEqual(found("import { everyTheme } from 'elsewhere';", 'everyTheme(page)'), []);
});

test('one test per theme, a test that opens its own theme and a file without the whole page are fine', () => {
  const loop = 'for (const theme of THEMES) { await openTheme(page, theme); }';
  for (const source of [
    spec('for (const theme of THEMES) test(`axe in ${theme}`, async ({ page }) => { await axe(page, theme); });'),
    spec(`test('axe @one-theme', async ({ page }) => { ${loop} });`),
    `test('axe', async ({ page }) => { ${loop} });`,
  ])
    assert.deepEqual(wholePageThemeLoops(source), []);
});

test('no browser test goes through the themes on the whole page: open one theme at a time (e2e/open-theme.ts)', () => {
  const dir = fileURLToPath(new URL('../e2e/', import.meta.url));
  const files = readdirSync(dir).filter((f) => f.endsWith('.spec.ts'));
  assert.ok(files.includes('catalogue.spec.ts'));
  assert.deepEqual(
    files.flatMap((f) =>
      wholePageThemeLoops(readFileSync(join(dir, f), 'utf8'), join(dir, f)).map((t) => `${f}:${t}`),
    ),
    [],
  );
});
