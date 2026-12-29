// B-092: what the editor carries inside is replaced before a build, and a build that still carries it is refused.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { replaceInner } from '../projects/bricks/tools/editor-library.mjs';

const TOOL = new URL('../projects/bricks/tools/editor-library.mjs', import.meta.url).pathname;
const INNER = 'node_modules/monaco-editor/esm/vs/base/browser/dompurify/dompurify.js';
const OURS = 'node_modules/dompurify/dist/purify.es.mjs';
const copy = (version, end = 'export { purify_default as default };\n') =>
  `/*! @license DOMPurify ${version} | (c) Cure53 */\nvar purify_default = 1;\n${end}`;
const built = (version) => `x();n.version="${version}",n.removed=[],y()`;
const project = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'editor-library-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
};
const run = (cwd, ...args) => spawnSync(process.execPath, [TOOL, ...args], { cwd, encoding: 'utf8' });

test("the editor gets the project's own version, and a second run changes nothing", () => {
  const root = project({ [INNER]: copy('3.4.17'), [OURS]: `${copy('3.5.1')}\n//# sourceMappingURL=purify.es.mjs.map` });
  assert.deepEqual(replaceInner(root), { from: '3.4.17', to: '3.5.1' });
  assert.match(readFileSync(join(root, INNER), 'utf8'), /3\.5\.1/);
  assert.doesNotMatch(readFileSync(join(root, INNER), 'utf8'), /sourceMappingURL/);
  assert.deepEqual(replaceInner(root), { from: '3.5.1', to: '3.5.1' });
});

test('a copy of another form is left alone and stops the build', () => {
  const root = project({ [INNER]: copy('4.0.0', 'export default purify;\n'), [OURS]: copy('3.5.1') });
  assert.throws(() => replaceInner(root), /another form/);
  assert.match(readFileSync(join(root, INNER), 'utf8'), /4\.0\.0/);
});

test('a build is refused when it carries the old version, both, or none it can see', () => {
  const dist = (...texts) => project({ [OURS]: copy('3.5.1'), ...Object.fromEntries(texts.map((t, i) => [`dist/a/${i}.js`, t])) });
  assert.equal(run(dist(built('3.5.1')), '--check', 'dist').status, 0);
  for (const bad of [[built('3.4.17')], [built('3.5.1'), built('3.4.17')], ['nothing here']])
    assert.equal(run(dist(...bad), '--check', 'dist').status, 1, bad.join());
});

test('every command here that loads the editor replaces it first, and the build is checked', () => {
  const { scripts, overrides } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const name of ['start', 'build', 'test', 'coverage'])
    assert.match(scripts[name], /^node projects\/bricks\/tools\/editor-library\.mjs && /, name);
  assert.match(scripts.build, /editor-library\.mjs --check dist\/catalogue$/);
  assert.ok(overrides.dompurify);
});
