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
