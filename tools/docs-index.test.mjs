// B-059: the README and the style guide cannot go stale on the component list.
// Run with `npm run test:tools`. Data is read from the repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');

const selectors = ['components', 'surfaces', 'patterns'].flatMap((dir) =>
  readdirSync(join(root, 'projects/bricks', dir))
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'))
    .flatMap((file) => [...read(`projects/bricks/${dir}/${file}`).matchAll(/selector: '(bx-[a-z-]+)'/g)])
    .map((match) => match[1]),
);

test('every component selector has a row in the style guide', () => {
  const guide = read('docs/STYLE-GUIDE.md');
  assert.ok(selectors.length > 50);
  assert.deepEqual(
    selectors.filter((selector) => !guide.includes(`\`${selector}\``)),
    [],
  );
});

// B-088: every entry point in the package exports and every theme in THEMES is named in the README and AGENTS.md or its
// architecture page.
const exportsMap = JSON.parse(read('projects/bricks/package.json')).exports;
const entryPoints = Object.keys(exportsMap).map((key) => `@voidbrain/bricks${key.slice(1)}`);
const themesList = read('projects/bricks/themes/themes.ts').match(/export const THEMES = \[([^\]]*)\]/)[1];
const themes = [...themesList.matchAll(/'([a-z-]+)'/g)].map((match) => match[1]);

test('the README table names every entry point in the package exports', () => {
  const readme = read('README.md');
  assert.ok(entryPoints.length > 10);
  assert.deepEqual(
    entryPoints.filter((name) => !readme.includes(`| \`${name}\` |`)),
    [],
  );
});

test('the README and AGENTS.md name every theme in THEMES', () => {
  assert.ok(themes.length >= 5);
  const themesRow = read('README.md')
    .split('\n')
    .find((line) => line.startsWith('| `@voidbrain/bricks/themes`'));
  assert.deepEqual(
    themes.filter((theme) => !themesRow.includes(`\`${theme}\``)),
    [],
  );
  const agents = read('AGENTS.md') + read('docs/agents/areas/architecture.md');
  assert.deepEqual(
    themes.filter((theme) => !agents.includes(`\`${theme}\``)),
    [],
  );
});

test("the architecture page's Entry points line names every entry point in the package exports", () => {
  // The import rule that ends the line names `@voidbrain/bricks/components` as its example: it is not the list.
  const line = read('docs/agents/areas/architecture.md')
    .split('\n')
    .find((text) => text.startsWith('- Entry points'))
    .split('An entry point imports another')[0];
  assert.deepEqual(
    entryPoints.filter((name) => !line.includes(`\`${name}\``)),
    [],
  );
});

test('the README names no component list of its own: it points to the style guide and the catalogue', () => {
  const readme = read('README.md');
  const listed = [...readme.matchAll(/`(bx-[a-z-]+)`/g)].map((match) => match[1]);
  assert.deepEqual(listed.filter((name) => name !== 'bx-surface'), []);
  assert.match(readme, /docs\/STYLE-GUIDE\.md/);
});
