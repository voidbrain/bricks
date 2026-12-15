#!/usr/bin/env node
// Changelog fragments (B-064-T01): a PR adds its changelog entry as its own file in changelog/unreleased/
// (<record ID>-<slug>.md: one or more `### Section` headings, each with `- ` bullet lines), so no two PRs
// touch the same lines of CHANGELOG.md. The release folds them under the new version and deletes them.
// Usage: node tools/changelog-fragments.mjs release X.Y.Z [--date YYYY-MM-DD]   (date: today, UTC, by default)
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const FRAGMENTS = 'changelog/unreleased';
// The sections CHANGELOG.md uses, in the order a release lists them.
const SECTIONS = ['Added', 'Changed', 'Removed', 'Fixed', 'Breaking'];
const VERSION = /^\d+\.\d+\.\d+$/;
const NAME = /^[A-Z]+-\d+(?:-T\d+)?-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

/** The sections of a fragment or of the Unreleased body: a Map of section name to its lines, and the problems. */
function sections(text) {
  const found = new Map();
  const errors = [];
  let current;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const heading = /^### (.+)$/.exec(line);
    if (heading) {
      current = heading[1].trim();
      if (!SECTIONS.includes(current)) errors.push(`unknown section "${current}" (use ${SECTIONS.join(', ')})`);
      if (!found.has(current)) found.set(current, []);
    } else if (!current) errors.push(`"${line}" comes before any ### section heading`);
    else if (!line.startsWith('- ') && !line.startsWith('  ')) errors.push(`"${line}" is not a "- " bullet line`);
    else found.get(current).push(line);
  }
  return { found, errors };
}

/** The problems with a fragment file `name` holding `text`; empty when it can be folded. */
export function fragmentErrors(name, text) {
  const errors = [];
  if (!NAME.test(name)) errors.push('its name must be a record ID and a short slug, such as F-001-T01-widget.md');
  const { found, errors: body } = sections(text);
  errors.push(...body);
  if (!body.length) {
    if (found.size === 0) errors.push('it has no ### section with a bullet line');
    for (const [section, lines] of found) if (!lines.length) errors.push(`section "${section}" has no bullet line`);
  }
  return errors.map((e) => `${FRAGMENTS}/${name}: ${e}`);
}

/**
 * CHANGELOG.md text with the Unreleased entries and then every fragment (by file name) under
 * `## [version] - date`, below an empty `## [Unreleased]`. Throws on an invalid fragment or changelog.
 */
export function foldRelease(changelog, fragments, version, date) {
  if (!VERSION.test(version)) throw new Error(`The version must be X.Y.Z (digits only), not "${version}".`);
  const errors = fragments.flatMap((f) => fragmentErrors(f.name, f.text));
  if (errors.length) throw new Error(errors.join('\n'));
  if (changelog.split(/\r?\n/).some((line) => line.startsWith(`## [${version}]`)))
    throw new Error(`CHANGELOG.md already has a heading for ${version}.`);
  const start = changelog.search(/^## \[Unreleased\][^\n]*$/m);
  if (start < 0) throw new Error('CHANGELOG.md has no "## [Unreleased]" heading.');
  const bodyStart = changelog.indexOf('\n', start) + 1;
  const next = changelog.slice(bodyStart).search(/^## /m);
  const end = next < 0 ? changelog.length : bodyStart + next;
  const unreleased = sections(changelog.slice(bodyStart, end));
  if (unreleased.errors.length) throw new Error(`Unreleased in CHANGELOG.md: ${unreleased.errors.join('; ')}`);
  const merged = new Map(unreleased.found);
  for (const f of [...fragments].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)))
    for (const [section, lines] of sections(f.text).found) merged.set(section, [...(merged.get(section) ?? []), ...lines]);
  const blocks = SECTIONS.filter((s) => merged.get(s)?.length).map((s) => [`### ${s}`, ...merged.get(s)].join('\n'));
  const entry = [`## [${version}] - ${date}`, ...blocks].join('\n\n');
  return `${changelog.slice(0, bodyStart)}\n${entry}\n\n${changelog.slice(end)}`;
}

/** The fragments in the repository at `root`, by file name. */
function readFragments(root) {
  const dir = join(root, FRAGMENTS);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort()
    .map((name) => ({ name, text: readFileSync(join(dir, name), 'utf8') }));
}

/** The problems with the fragments in the repository at `root`. */
export function checkFragments(root) {
  return readFragments(root).flatMap((f) => fragmentErrors(f.name, f.text));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, version] = process.argv.slice(2);
  const at = process.argv.indexOf('--date');
  const date = at < 0 ? new Date().toISOString().slice(0, 10) : process.argv[at + 1];
  if (command !== 'release' || !version || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) {
    console.error('Usage: node tools/changelog-fragments.mjs release X.Y.Z [--date YYYY-MM-DD]');
    process.exit(2);
  }
  const root = process.cwd();
  const fragments = readFragments(root);
  const path = join(root, 'CHANGELOG.md');
  try {
    // Atomic: a crash leaves either the old CHANGELOG.md or the folded one, never a half-written file;
    // the fragments go only after the rename.
    const temp = `${path}.${process.pid}.tmp`;
    writeFileSync(temp, foldRelease(readFileSync(path, 'utf8'), fragments, version, date));
    renameSync(temp, path);
  } catch (e) {
    console.error(`✖ ${e.message}`);
    process.exit(1);
  }
  for (const f of fragments) rmSync(join(root, FRAGMENTS, f.name));
  console.log(`Folded ${fragments.length} fragment(s) into CHANGELOG.md under ${version} - ${date}; add the one-line summary.`);
}
