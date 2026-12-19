// F-062-T01: ui-roles.json maps each role bricks provides to the exported part that builds it. Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const lib = join(root, 'projects/bricks');
const json = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));
const roles = json('projects/bricks/ui-roles.json');

// The entry points a part may live in: a source file defines the selector and its public-api exports the file.
const ENTRIES = ['components', 'patterns'];
function exportedSelectors() {
  const found = new Set();
  for (const entry of ENTRIES) {
    const api = readFileSync(join(lib, entry, 'public-api.ts'), 'utf8');
    for (const file of readdirSync(join(lib, entry))) {
      if (!file.endsWith('.ts') || file.endsWith('.spec.ts') || file === 'public-api.ts') continue;
      const name = file.slice(0, -3);
      if (!new RegExp(`export \\* from '\\./${name}'`).test(api)) continue;
      const source = readFileSync(join(lib, entry, file), 'utf8');
      for (const m of source.matchAll(/selector: '([^']+)'/g)) found.add(m[1]);
    }
  }
  return found;
}

test('ui-roles.json is version 1 with a role, part and match on every entry, one per role', () => {
  assert.equal(roles.version, 1);
  assert.ok(roles.roles.length > 0);
  for (const entry of roles.roles) {
    assert.deepEqual(Object.keys(entry).sort(), ['match', 'part', 'role']);
    for (const value of Object.values(entry)) assert.ok(typeof value === 'string' && value);
  }
  const names = roles.roles.map((entry) => entry.role);
  assert.equal(new Set(names).size, names.length);
});

test('every part is a selector exported through an entry point', () => {
  const selectors = exportedSelectors();
  for (const { role, part } of roles.roles) {
    assert.ok(selectors.has(part), `${role}: ${part} is not an exported selector`);
  }
});

test('every match is a tag or an ARIA role attribute', () => {
  for (const { role, match } of roles.roles) {
    assert.match(match, /^([a-z][a-z0-9-]*|\[role=[a-z]+\])$/, `${role}: ${match}`);
  }
});

test('the library build ships the file at the package root', () => {
  const assets = json('angular.json').projects.bricks.architect.build.options.assets;
  assert.ok(
    assets.some(
      (a) => a.glob === 'ui-roles.json' && a.input === 'projects/bricks' && a.output === '.',
    ),
  );
});

test('bricks points conventions.uiRoles at its own file', () => {
  assert.equal(json('.harness.json').conventions.uiRoles, 'projects/bricks/ui-roles.json');
});
