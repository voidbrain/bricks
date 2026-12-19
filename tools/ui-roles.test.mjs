// F-062-T01: the role map the package ships (ui-roles.json) names only parts that exist and is copied into the package.
// Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const map = JSON.parse(readFileSync(join(root, 'projects/bricks/ui-roles.json'), 'utf8'));
const components = join(root, 'projects/bricks/components');
const exportedFiles = readFileSync(join(components, 'public-api.ts'), 'utf8');

test('ui-roles.json is version 1 with a role, part and match per entry', () => {
  assert.equal(map.version, 1);
  assert.ok(map.roles.length > 0);
  for (const entry of map.roles) {
    assert.equal(typeof entry.role, 'string');
    assert.match(entry.part, /^bx-[a-z0-9-]+$/);
    assert.ok(Array.isArray(entry.match) && entry.match.length > 0);
    for (const m of entry.match) assert.match(m, /^(?:[a-z][a-z0-9-]*|\[role=[a-z]+\])$/);
  }
});

test('every part is the selector of a component the components entry point exports', () => {
  const sources = readdirSync(components)
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts') && f !== 'public-api.ts')
    .map((f) => ({ name: f.replace(/\.ts$/, ''), code: readFileSync(join(components, f), 'utf8') }));
  for (const { role, part } of map.roles) {
    const source = sources.find((s) => new RegExp(`selector:\\s*['"]${part}['"]`).test(s.code));
    assert.ok(source, `${role}: no component has the selector ${part}`);
    assert.match(exportedFiles, new RegExp(`from ['"]\\./${source.name}['"]`), `${role}: ${source.name} is not exported`);
  }
});

test('the library build copies ui-roles.json to the package root', () => {
  const angular = JSON.parse(readFileSync(join(root, 'angular.json'), 'utf8'));
  const assets = angular.projects.bricks.architect.build.options.assets;
  assert.ok(assets.some((a) => a.glob === 'ui-roles.json' && a.input === 'projects/bricks' && a.output === '.'));
});

test('bricks points conventions.uiRoles at its own file', () => {
  const harness = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8'));
  assert.equal(harness.conventions.uiRoles, 'projects/bricks/ui-roles.json');
});
