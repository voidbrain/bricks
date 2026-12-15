import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

// The built package, checked after `npm run build` with the browser suite.
test('@voidbrain/bricks/contract imports no framework, so a backend can read the surface contract (F-036-T01)', () => {
  const bundle = readFileSync('dist/bricks/fesm2022/voidbrain-bricks-contract.mjs', 'utf8');
  expect(bundle).not.toMatch(/from ['"]@angular\//);
  expect(bundle).not.toMatch(/^import /m);
  for (const name of [
    'REGISTERED_COMPONENTS',
    'SURFACE_SCHEMAS',
    'validateSurfaceResult',
    'validateSurfaceAnswer',
  ])
    expect(bundle, name).toContain(name);
});

test('the package ships ui-roles.json at its root, for check:conventions to read offline (F-062-T01)', () => {
  const roles = JSON.parse(readFileSync('dist/bricks/ui-roles.json', 'utf8'));
  expect(roles.version).toBe(1);
  expect(roles.roles.length).toBeGreaterThan(0);
  const manifest = JSON.parse(readFileSync('dist/bricks/package.json', 'utf8'));
  expect(manifest.exports['./ui-roles.json']).toBeDefined();
});
