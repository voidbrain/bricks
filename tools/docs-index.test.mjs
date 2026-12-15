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

test('the README names no component list of its own: it points to the style guide and the catalogue', () => {
  const readme = read('README.md');
  const listed = [...readme.matchAll(/`(bx-[a-z-]+)`/g)].map((match) => match[1]);
  assert.deepEqual(listed.filter((name) => name !== 'bx-surface'), []);
  assert.match(readme, /docs\/STYLE-GUIDE\.md/);
});
