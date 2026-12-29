// B-087: the app shell page (docs/adoption/app-shell.md) starts new projects, so it cannot fall behind the package.
// Run with `npm run test:tools`. Data is read from the repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (file) => readFileSync(join(import.meta.dirname, '..', file), 'utf8');
const page = read('docs/adoption/app-shell.md');

test('the range and the install line name the current minor version', () => {
  const [major, minor] = JSON.parse(read('projects/bricks/package.json')).version.split('.');
  const range = `^${major}.${minor}.0`;
  assert.equal(page.match(/^\| Range \| `([^`]+)`/m)?.[1], range);
  assert.equal(page.match(/^npm install @voidbrain\/bricks@(\S+)$/m)?.[1], range);
});

test('the page names every theme', () => {
  const list = read('projects/bricks/themes/themes.ts').match(/export const THEMES = \[([^\]]*)\]/)[1];
  const themes = [...list.matchAll(/'([a-z-]+)'/g)].map((match) => `\`${match[1]}\``).join(', ');
  assert.ok(page.includes(`themes (${themes})`), `themes (${themes})`);
  assert.ok(page.includes(`| \`data-bx-theme\` | ${themes} |`), `data-bx-theme: ${themes}`);
});

// F-079-T01: a project's section links belong in bx-app-header, never in a hand-rolled header.
test('the page names bx-app-header and its start example uses it for the navigation links', () => {
  assert.match(page, /^\| `bx-app-header` \|/m);
  const example = page.match(/^`src\/app\/app\.ts`:\n\n```ts\n([\s\S]*?)^```/m)[1];
  assert.match(example, /<bx-app-header\s[^>]*\[links\]="links"[^>]*\[current\]=/);
  assert.doesNotMatch(example, /<header/);
});

// The app element carries the theme and its page ground; an inline one paints none, so dark mode stays white.
test('the start example draws the page ground: its root is a block', () => {
  assert.match(page, /:host \{\n\s+display: block;/);
});
