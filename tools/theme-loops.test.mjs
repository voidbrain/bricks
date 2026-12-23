// Tests for tools/theme-loops.mjs (B-084-T22). Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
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
  const dir = new URL('../e2e/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith('.spec.ts'));
  assert.ok(files.includes('catalogue.spec.ts'));
  assert.deepEqual(
    files.flatMap((f) => wholePageThemeLoops(readFileSync(new URL(f, dir), 'utf8'), f).map((t) => `${f}:${t}`)),
    [],
  );
});
