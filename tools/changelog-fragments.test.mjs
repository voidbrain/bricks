// Tests for tools/changelog-fragments.mjs (B-064-T01): one changelog fragment per PR, folded in at release.
// Run with `npm run test:tools`. Every entry below is invented.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fragmentErrors, foldRelease, checkFragments } from './changelog-fragments.mjs';
import { checkRepository } from './check-changelog.mjs';

const changelog = [
  '# Changelog',
  '',
  'Intro.',
  '',
  '## [Unreleased]',
  '',
  '### Added',
  '- Existing added.',
  '',
  '### Fixed',
  '- Existing fixed.',
  '',
  '## [0.1.0] - 2026-11-25',
  '',
  '### Added',
  '- First.',
  '',
].join('\n');

test('a fragment with a known section and bullet lines passes', () => {
  assert.deepEqual(fragmentErrors('F-001-T01-widget.md', '### Added\n- `bx-widget`: a widget.\n'), []);
  assert.deepEqual(
    fragmentErrors('B-002-fix-gap.md', '### Fixed\n- A gap.\n- Another gap.\n\n### Changed\n- A word.\n'),
    [],
  );
});

test('a fragment name must be a record ID and a slug', () => {
  assert.equal(fragmentErrors('widget.md', '### Added\n- A.\n').length, 1);
  assert.equal(fragmentErrors('F-001-T01.md', '### Added\n- A.\n').length, 1);
  assert.equal(fragmentErrors('F-001-T01-Widget.txt', '### Added\n- A.\n').length, 1);
});

test('a fragment with an unknown section, no section, a stray line or no bullet fails', () => {
  assert.equal(fragmentErrors('F-001-x.md', '### Improved\n- A.\n').length, 1);
  assert.equal(fragmentErrors('F-001-x.md', '- A.\n').length, 1);
  assert.equal(fragmentErrors('F-001-x.md', '### Added\nA line that is not a bullet.\n').length, 1);
  assert.equal(fragmentErrors('F-001-x.md', '### Added\n').length, 1);
  assert.equal(fragmentErrors('F-001-x.md', '').length, 1);
});

test('the fold keeps the Unreleased lines first, adds fragments by file name and dates the version', () => {
  const out = foldRelease(changelog, [
    { name: 'F-009-b.md', text: '### Added\n- Nine.\n' },
    { name: 'B-003-a.md', text: '### Fixed\n- Three.\n\n### Added\n- Three added.\n' },
    { name: 'F-004-c.md', text: '### Removed\n- Four.\n' },
  ], '0.2.0', '2026-12-15');
  assert.equal(
    out,
    [
      '# Changelog',
      '',
      'Intro.',
      '',
      '## [Unreleased]',
      '',
      '## [0.2.0] - 2026-12-15',
      '',
      '### Added',
      '- Existing added.',
      '- Three added.',
      '- Nine.',
      '',
      '### Removed',
      '- Four.',
      '',
      '### Fixed',
      '- Existing fixed.',
      '- Three.',
      '',
      '## [0.1.0] - 2026-11-25',
      '',
      '### Added',
      '- First.',
      '',
    ].join('\n'),
  );
});

test('the fold does not depend on the order the fragments are given in', () => {
  const a = { name: 'F-001-a.md', text: '### Added\n- A.\n' };
  const b = { name: 'F-002-b.md', text: '### Added\n- B.\n' };
  assert.equal(foldRelease(changelog, [a, b], '0.2.0', '2026-12-15'), foldRelease(changelog, [b, a], '0.2.0', '2026-12-15'));
});

test('the fold refuses an invalid fragment, a version already there and a changelog with no Unreleased', () => {
  assert.throws(() => foldRelease(changelog, [{ name: 'x.md', text: '### Added\n- A.\n' }], '0.2.0', '2026-12-15'));
  assert.throws(() => foldRelease(changelog, [], '0.1.0', '2026-12-15'));
  assert.throws(() => foldRelease('# Changelog\n', [], '0.2.0', '2026-12-15'));
});

const repo = () => {
  const root = mkdtempSync(join(tmpdir(), 'bricks-fragments-'));
  mkdirSync(join(root, 'projects/bricks'), { recursive: true });
  mkdirSync(join(root, 'changelog/unreleased'), { recursive: true });
  writeFileSync(join(root, 'projects/bricks/package.json'), JSON.stringify({ version: '0.1.0' }));
  writeFileSync(join(root, 'CHANGELOG.md'), changelog);
  return root;
};

test('check:changelog accepts valid fragments and names an invalid one', () => {
  const root = repo();
  writeFileSync(join(root, 'changelog/unreleased/F-001-T01-widget.md'), '### Added\n- A widget.\n');
  assert.deepEqual(checkFragments(root), []);
  assert.deepEqual(checkRepository(root), []);
  writeFileSync(join(root, 'changelog/unreleased/F-002-bad.md'), '### Improved\n- A.\n');
  const errors = checkRepository(root);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /F-002-bad\.md/);
});

test('the release command folds the fragments into CHANGELOG.md and deletes them', () => {
  const root = repo();
  writeFileSync(join(root, 'changelog/unreleased/F-001-T01-widget.md'), '### Added\n- A widget.\n');
  const run = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'changelog-fragments.mjs'), 'release', '0.2.0', '--date', '2026-12-15'],
    { cwd: root, encoding: 'utf8' },
  );
  assert.equal(run.status, 0, run.stderr);
  const text = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
  assert.match(text, /## \[0\.2\.0\] - 2026-12-15\n\n### Added\n- Existing added\.\n- A widget\.\n/);
  assert.equal(existsSync(join(root, 'changelog/unreleased/F-001-T01-widget.md')), false);
  assert.deepEqual(checkRepository(root, '0.2.0'), []);
});

test('the fold puts Unreleased lines before fragment lines in every section, and Breaking last', () => {
  const out = foldRelease(
    changelog,
    [
      { name: 'F-002-b.md', text: '### Breaking\n- B breaks.\n\n### Fixed\n- B fixed.\n\n### Added\n- B added.\n' },
      { name: 'F-001-a.md', text: '### Changed\n- A changed.\n\n### Breaking\n- A breaks.\n' },
    ],
    '0.2.0',
    '2026-12-15',
  );
  const entry = out.slice(out.indexOf('## [0.2.0]'), out.indexOf('## [0.1.0]'));
  assert.equal(
    entry,
    [
      '## [0.2.0] - 2026-12-15',
      '',
      '### Added',
      '- Existing added.',
      '- B added.',
      '',
      '### Changed',
      '- A changed.',
      '',
      '### Fixed',
      '- Existing fixed.',
      '- B fixed.',
      '',
      '### Breaking',
      '- A breaks.',
      '- B breaks.',
      '',
      '',
    ].join('\n'),
  );
});

test('the release command writes CHANGELOG.md through a temporary file it leaves nowhere, and keeps fragments on failure', () => {
  const root = repo();
  writeFileSync(join(root, 'changelog/unreleased/F-001-T01-widget.md'), '### Added\n- A widget.\n');
  const release = (version) =>
    spawnSync(process.execPath, [join(import.meta.dirname, 'changelog-fragments.mjs'), 'release', version, '--date', '2026-12-15'], {
      cwd: root,
      encoding: 'utf8',
    });
  assert.equal(release('0.1.0').status, 1);
  assert.equal(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), changelog);
  assert.equal(existsSync(join(root, 'changelog/unreleased/F-001-T01-widget.md')), true);
  assert.equal(release('0.2.0').status, 0);
  assert.deepEqual(readdirSync(root).sort(), ['CHANGELOG.md', 'changelog', 'projects']);
});

test('a version that is not X.Y.Z is refused with a plain message, and nothing is written', () => {
  for (const version of ['1.2.3|.*', '1.2.3)', '0.1.0.*', 'v0.2.0']) {
    assert.throws(() => foldRelease(changelog, [], version, '2026-12-15'), /X\.Y\.Z/);
    const root = repo();
    writeFileSync(join(root, 'changelog/unreleased/F-001-T01-widget.md'), '### Added\n- A widget.\n');
    const run = spawnSync(
      process.execPath,
      [join(import.meta.dirname, 'changelog-fragments.mjs'), 'release', version, '--date', '2026-12-15'],
      { cwd: root, encoding: 'utf8' },
    );
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /X\.Y\.Z/);
    assert.equal(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), changelog);
    assert.equal(existsSync(join(root, 'changelog/unreleased/F-001-T01-widget.md')), true);
    assert.deepEqual(readdirSync(root).sort(), ['CHANGELOG.md', 'changelog', 'projects']);
  }
});
