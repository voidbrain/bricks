// B-019: the root manifest is not a release version (0.0.0); only projects/bricks/package.json is.
// Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const json = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));

// It keeps 0.0.0 (not none): npm sbom, run in CI, needs a version.
test('the root manifest is private and its version is the unversioned 0.0.0, which cannot go stale', () => {
  const manifest = json('package.json');
  assert.equal(manifest.private, true);
  assert.equal(manifest.version, '0.0.0');
});

test('the lockfile root entry says 0.0.0 too', () => {
  const lock = json('package-lock.json');
  assert.equal(lock.version, '0.0.0');
  assert.equal(lock.packages[''].version, '0.0.0');
});

// B-089: bricks has no routing (AGENTS.md, "Bricks is UI only") and nothing imports the router.
test('neither the root manifest nor the lockfile names @angular/router', () => {
  for (const file of ['package.json', 'package-lock.json']) {
    const lines = readFileSync(join(root, file), 'utf8').split('\n');
    assert.deepEqual(
      lines.filter((line) => line.includes('@angular/router')),
      [],
      file,
    );
  }
});

// CI writes a CycloneDX SBOM of the root (npm sbom), which needs a version: without one it fails with EINVALIDPURLTYPE.
test('npm can still write the SBOM of the root', () => {
  const sbom = JSON.parse(
    execFileSync('npm', ['sbom', '--sbom-format', 'cyclonedx'], { cwd: root, encoding: 'utf8' }),
  );
  assert.equal(sbom.bomFormat, 'CycloneDX');
});
