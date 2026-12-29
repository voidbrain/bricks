// B-136: a named re-export of values in components/public-api.ts keeps every component of the entry point
// in the catalogue's first load (B-020). Write `export * from './x'` instead; `export type { … }` is fine.
// Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const file = join(import.meta.dirname, '..', 'projects/bricks/components/public-api.ts');

test('components/public-api.ts re-exports no value by name', () => {
  const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const named = [];
  for (const match of source.matchAll(/export\s*\{([^}]*)\}/g)) {
    // `export type { … }` does not match; inside braces, only `type X` names are types.
    const values = match[1]
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name && !name.startsWith('type '));
    if (values.length) named.push(...values);
  }
  assert.deepEqual(named, []);
});
