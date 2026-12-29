// F-103-T04: the check and the proof of the AGENTS.md rules that were only sentences. Each rule has a scanner over the
// repository (it must find no breach) and a seeded breach (it must find it). Run with `npm run test:tools`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const walk = (dir) =>
  readdirSync(join(root, dir)).flatMap((name) => {
    const path = `${dir}/${name}`;
    return statSync(join(root, path)).isDirectory() ? walk(path) : [path];
  });
const lib = walk('projects/bricks').filter((f) => !f.includes('/node_modules/'));
const source = lib.filter((f) => /\.(ts|css)$/.test(f) && !f.endsWith('.spec.ts'));
const withText = (files) => Object.fromEntries(files.map((f) => [f, read(f)]));

/** Files of `texts` (path → text) whose text matches `pattern`, unless the path is in `allowed`. */
const breaches = (texts, pattern, allowed = () => false) =>
  Object.entries(texts)
    .filter(([path, text]) => !allowed(path) && pattern.test(text))
    .map(([path]) => path);

// "Entry points … imports another only by its package name, never by a relative path across folders."
const CROSS_FOLDER = /from\s+'\.\.\/[a-z-]+\//;
test('an entry point imports another by its package name, never by a relative path across folders', () => {
  const texts = withText(source.filter((f) => f.endsWith('.ts')));
  assert.deepEqual(breaches(texts, CROSS_FOLDER), []);
  assert.deepEqual(
    breaches({ 'a.ts': "import { x } from '../tokens/tokens';" }, CROSS_FOLDER),
    ['a.ts'],
  );
});

// "tokens/, themes/, foundations/, live/ and contract/ are plain TypeScript with no framework imports."
const FRAMEWORK = /from\s+'(@angular\/|rxjs)/;
const PURE = ['tokens', 'themes', 'foundations', 'live', 'contract'];
test('the framework-free folders import no framework', () => {
  const inPure = (f) => PURE.some((d) => f.startsWith(`projects/bricks/${d}/`));
  assert.deepEqual(breaches(withText(source.filter((f) => inPure(f) && f.endsWith('.ts'))), FRAMEWORK), []);
  assert.deepEqual(
    breaches({ 'contract/a.ts': "import { signal } from '@angular/core';" }, FRAMEWORK),
    ['contract/a.ts'],
  );
});

// "Components use semantic and component tokens only, never a literal colour": none outside the theme files.
const LITERAL_COLOUR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/;
// Three files hold a hex that is not a colour of the look: Monaco's transparent border (code-view.ts, a theme object
// the editor needs literal), the template reference `#fab` (chat.ts) and an alpha mask's `#000` (river-line-styles.ts).
const NOT_A_COLOUR = ['code-view/code-view.ts', 'components/chat.ts', 'components/river-line-styles.ts'];
const COLOUR_HOME = (f) =>
  f.startsWith('projects/bricks/styles/themes/') || NOT_A_COLOUR.some((n) => f === `projects/bricks/${n}`);
const noComments = (texts) =>
  Object.fromEntries(
    Object.entries(texts).map(([f, t]) => [f, t.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')]),
  );
test('no literal colour in the library outside styles/themes', () => {
  const stripped = noComments(withText(source));
  assert.deepEqual(breaches(stripped, LITERAL_COLOUR, COLOUR_HOME), []);
  assert.deepEqual(breaches({ 'a.css': 'a { color: #fff; }' }, LITERAL_COLOUR, COLOUR_HOME), ['a.css']);
  assert.deepEqual(breaches({ 'a.css': 'a { color: hsl(1 2% 3%); }' }, LITERAL_COLOUR, COLOUR_HOME), ['a.css']);
  assert.deepEqual(breaches({ 'projects/bricks/styles/themes/x.css': 'a { color: #fff; }' }, LITERAL_COLOUR, COLOUR_HOME), []);
});

// "Projects restyle by theme, not by overriding components": no ::ng-deep, no selector into a bricks part.
const OVERRIDE = /::ng-deep/;
// One bricks part styles the SVG its own page view makes (picture.ts, its source says why): a component's own child.
const OWN_CHILD = (f) => f === 'projects/bricks/components/picture.ts';
test('no ::ng-deep in the library or the catalogue', () => {
  const files = [...source, ...walk('projects/catalogue/src')].filter((f) => /\.(ts|css|html)$/.test(f));
  assert.deepEqual(breaches(noComments(withText(files)), OVERRIDE, OWN_CHILD), []);
  assert.deepEqual(breaches({ 'a.ts': 'styles: [":host ::ng-deep .bx-card { }"]' }, OVERRIDE), ['a.ts']);
});

// "Bricks is UI only": no HTTP, routing or storage; the one allowed storage file is panel-parts.ts.
const NOT_UI = /@angular\/router|@angular\/common\/http|\bHttpClient\b|\bfetch\(|\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b/;
const STORAGE_HOME = (f) => f.endsWith('/panel-parts.ts');
test('the library has no HTTP, routing or storage', () => {
  const texts = noComments(withText(source.filter((f) => f.endsWith('.ts'))));
  assert.deepEqual(breaches(texts, NOT_UI, STORAGE_HOME), []);
  assert.deepEqual(breaches({ 'a.ts': 'inject(HttpClient)' }, NOT_UI, STORAGE_HOME), ['a.ts']);
  assert.deepEqual(breaches({ 'a.ts': "fetch('/x')" }, NOT_UI, STORAGE_HOME), ['a.ts']);
  assert.deepEqual(breaches({ 'a.ts': "import { Router } from '@angular/router';" }, NOT_UI, STORAGE_HOME), ['a.ts']);
  assert.deepEqual(breaches({ 'x/panel-parts.ts': 'localStorage.getItem(k)' }, NOT_UI, STORAGE_HOME), []);
});

// "The genUI surface contract keeps NERV's component ids": version 1 ids stay, a new id is an addition. The ids
// version 1 shipped are listed here; the schema of each is the one in contract/surface.ts, whose tests guard its
// validation. Removing or renaming an id fails; a new id passes once it is in the contract.
const V1_IDS = [
  'nerv-status-card',
  'nerv-notice-card',
  'nerv-checklist-card',
  'nerv-recipe-card',
  'nerv-image-choice-card',
  'nerv-runway-card',
  'nerv-choice-card',
  'nerv-order-card',
  'nerv-proposal-card',
  'nerv-owner-check-card',
  'nerv-form-card',
  'nerv-board-card',
  'nerv-list-card',
];
const contractIds = (text) =>
  [...text.match(/REGISTERED_COMPONENTS = \[([^\]]*)\]/)[1].matchAll(/'([a-z-]+)'/g)].map((m) => m[1]);
const lost = (ids) => V1_IDS.filter((id) => !ids.includes(id));
test('the surface contract keeps every version 1 component id and schema key', () => {
  const surface = read('projects/bricks/contract/surface.ts');
  const ids = contractIds(surface);
  assert.deepEqual(lost(ids), []);
  const schemas = surface.match(/export const SURFACE_SCHEMAS = \{([\s\S]*?)\n\}/)[1];
  assert.deepEqual(
    ids.filter((id) => !schemas.includes(`'${id}':`)),
    [],
  );
  assert.deepEqual(lost(V1_IDS.slice(1)), [V1_IDS[0]]);
  assert.deepEqual(lost([...V1_IDS, 'nerv-new-card']), []);
});

// "A surface": each contract id has its bx-surface case and a catalogue sample.
test('every contract id has a bx-surface case and a catalogue sample', () => {
  const ids = contractIds(read('projects/bricks/contract/surface.ts'));
  const renderer = read('projects/bricks/surfaces/surface-renderer.ts');
  const samples = read('projects/catalogue/src/app/samples.ts');
  const missing = (text, list) => list.filter((id) => !text.includes(`'${id}'`));
  assert.deepEqual(missing(renderer, ids), []);
  assert.deepEqual(missing(samples, ids), []);
  assert.deepEqual(missing("case 'nerv-a-card'", ['nerv-a-card', 'nerv-b-card']), ['nerv-b-card']);
});

// "A token": each semantic and component token stands in the style guide.
const tokenNames = (text, list) =>
  [...text.match(new RegExp(`export const ${list} = \\[([\\s\\S]*?)\\] as const`))[1].matchAll(/'(--[a-z0-9-]+)'/g)].map(
    (m) => m[1],
  );
const unnamed = (names, guide) => names.filter((n) => !guide.includes(n));
test('every semantic and component token is named in the style guide', () => {
  const tokens = read('projects/bricks/tokens/tokens.ts');
  const guide = [read('docs/STYLE-GUIDE.md'), ...walk('docs/style-guide').map(read)].join('\n');
  const names = [...tokenNames(tokens, 'SEMANTIC_TOKENS'), ...tokenNames(tokens, 'COMPONENT_TOKENS')];
  assert.ok(names.length > 100);
  assert.deepEqual(unnamed(names, guide), []);
  assert.deepEqual(unnamed(['--bx-new-token'], guide), ['--bx-new-token']);
});

// "A theme": a CSS file defining every semantic token, its name in THEMES, an import in bricks.css.
const lacking = (css, names) => names.filter((n) => !new RegExp(`${n}\\s*:`).test(css));
test('every theme defines every semantic token and is imported by bricks.css', () => {
  const themes = [...read('projects/bricks/themes/themes.ts').match(/THEMES = \[([^\]]*)\]/)[1].matchAll(/'([a-z]+)'/g)].map(
    (m) => m[1],
  );
  const semantic = tokenNames(read('projects/bricks/tokens/tokens.ts'), 'SEMANTIC_TOKENS');
  const bricks = read('projects/bricks/styles/bricks.css');
  for (const theme of themes) {
    const path = `projects/bricks/styles/themes/${theme}.css`;
    assert.ok(existsSync(join(root, path)), `${path} exists`);
    assert.ok(bricks.includes(`'./themes/${theme}.css'`), `${theme} is imported`);
    // a theme may inherit the base for tokens it does not change: base defines all, the others at least their own
    const css = theme === 'base' ? read(path) : `${read('projects/bricks/styles/themes/base.css')}\n${read(path)}`;
    assert.deepEqual(lacking(css, semantic), [], `${theme} lacks a semantic token`);
  }
  assert.deepEqual(lacking('a { --bx-text: red; }', ['--bx-text', '--bx-accent']), ['--bx-accent']);
  const files = readdirSync(join(root, 'projects/bricks/styles/themes')).map((f) => f.replace('.css', ''));
  assert.deepEqual(
    files.filter((f) => f !== 'accents' && !themes.includes(f)),
    [],
    'a theme file whose name is not in THEMES',
  );
});

// "A component": each bx- selector has a spec that names it, a catalogue section, and is exported by its entry point.
const unspecced = (selectors, specText) => selectors.filter((s) => !specText.includes(s));
test('every bx- selector has a spec and a catalogue mention', () => {
  const dirs = ['components', 'surfaces', 'patterns'];
  const parts = dirs.flatMap((dir) =>
    walk(`projects/bricks/${dir}`)
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts') && !f.endsWith('public-api.ts'))
      .flatMap((f) =>
        [...read(f).matchAll(/selector: '(bx-[a-z-]+)'[\s\S]*?export class (\w+)/g)].map((m) => ({
          selector: m[1],
          className: m[2],
          file: f,
          dir,
        })),
      ),
  );
  assert.ok(parts.length > 50);
  const specs = walk('projects')
    .filter((f) => f.endsWith('.spec.ts'))
    .map(read)
    .join('\n');
  const catalogue = walk('projects/catalogue/src')
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
    .map(read)
    .join('\n');
  // a spec names a component by its selector or its class
  const named = (p) => specs.includes(p.selector) || new RegExp(`\\b${p.className}\\b`).test(specs);
  assert.deepEqual(
    parts.filter((p) => !named(p)).map((p) => p.selector),
    [],
    'a component no spec names',
  );
  // shown by the catalogue itself, or inside another bricks part the catalogue shows (the pool in bx-river, the cards
  // in bx-surface, whose samples the previous test walks)
  const sources = new Map(parts.map((p) => [p.file, read(p.file)]));
  const shown = (p) =>
    catalogue.includes(`<${p.selector}`) ||
    catalogue.includes(p.className) ||
    [...sources].some(([file, text]) => file !== p.file && text.includes(`<${p.selector}`));
  assert.deepEqual(
    parts.filter((p) => !shown(p)).map((p) => p.selector),
    [],
    'a component the catalogue does not show',
  );
  assert.deepEqual(unspecced(['bx-new'], 'bx-old'), ['bx-new']);
  for (const { file, dir } of parts) {
    const base = file.split('/').pop().replace('.ts', '');
    const api = read(`projects/bricks/${dir}/public-api.ts`);
    assert.ok(api.includes(`'./${base}'`), `${file} is not exported by ${dir}/public-api.ts`);
  }
});

// "Angular 22's generated tsconfig.json has no strict": strict and strictTemplates stay true.
const strictness = (tsconfig) => ({
  strict: tsconfig.compilerOptions?.strict === true,
  strictTemplates: tsconfig.angularCompilerOptions?.strictTemplates === true,
});
test('tsconfig.json sets strict and strictTemplates', () => {
  assert.deepEqual(strictness(JSON.parse(read('tsconfig.json'))), { strict: true, strictTemplates: true });
  assert.deepEqual(strictness({ compilerOptions: {} }), { strict: false, strictTemplates: false });
});

// "Angular 22 builds the library from exports": each entry point folder has a public-api.ts and is listed.
test('every entry point folder is listed in the package exports', () => {
  const exportsMap = JSON.parse(read('projects/bricks/package.json')).exports;
  const listed = Object.entries(exportsMap)
    .filter(([key]) => key !== '.' && !key.startsWith('./styles') && key !== './package.json')
    .map(([key]) => key.slice(2));
  // `src` is the root entry point, listed as "."
  const folders = readdirSync(join(root, 'projects/bricks')).filter(
    (d) => d !== 'src' && existsSync(join(root, `projects/bricks/${d}/public-api.ts`)),
  );
  const unlisted = (dirs, keys) => dirs.filter((d) => !keys.includes(d));
  assert.deepEqual(unlisted(folders, listed), []);
  assert.deepEqual(unlisted(['extra'], listed), ['extra']);
  assert.ok(exportsMap['./styles/*'], 'styles ship by an exports pattern');
  assert.match(read('angular.json'), /"assets"/);
});

// "The catalogue imports bricks from source through paths; a consumer imports the built package": the paths
// pattern reaches every entry point folder, and npm run test:consumer bundles each export of the built package.
test('tsconfig paths reach every entry point of exports', () => {
  const paths = JSON.parse(read('tsconfig.json')).compilerOptions.paths;
  assert.deepEqual(paths['@voidbrain/bricks/*'], ['./projects/bricks/*/public-api.ts']);
  const exportsMap = JSON.parse(read('projects/bricks/package.json')).exports;
  const folders = Object.keys(exportsMap)
    .filter((k) => /^\.\/[a-z-]+$/.test(k) && k !== './package.json')
    .map((k) => k.slice(2));
  assert.deepEqual(
    folders.filter((d) => !existsSync(join(root, `projects/bricks/${d}/public-api.ts`))),
    [],
  );
  // the built package is bundled by a consumer's build in CI (npm run test:consumer)
  assert.match(read('package.json'), /"test:consumer": "node tools\/check-consumer\.mjs"/);
});

// "Catalogue samples and test payloads are invented": no address, IP, MAC, coordinates or serial a machine can see.
const DEVICE_DETAILS = [
  /\b(?:\d{1,3}\.){3}\d{1,3}\b/,
  /\b[0-9a-f]{2}(?::[0-9a-f]{2}){5}\b/i,
  /\b-?\d{1,3}\.\d{4,},\s*-?\d{1,3}\.\d{4,}\b/,
  /[\w.+-]+@(?!example\.)[\w-]+\.(?:com|org|net|io)\b/i,
];
const PUBLIC_IPS = (text) =>
  [...text.matchAll(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g)]
    .map((m) => m[0])
    .filter((ip) => !/^(?:0\.0\.0\.0|\d+\.0\.0\.0|127\.|10\.0\.0\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.|192\.168\.0\.)/.test(ip) && !/^\d\.\d\.\d\.\d$/.test(ip));
const deviceDetails = (text) => [
  ...PUBLIC_IPS(text),
  ...DEVICE_DETAILS.slice(1).flatMap((p) => text.match(p) ?? []),
];
test('catalogue samples and test payloads carry no device detail', () => {
  const files = [...walk('projects/catalogue/src'), ...lib.filter((f) => f.endsWith('.spec.ts'))].filter((f) =>
    /\.(ts|html)$/.test(f),
  );
  const found = files.filter((f) => deviceDetails(read(f)).length > 0);
  assert.deepEqual(found, []);
  assert.equal(deviceDetails('host 84.12.7.200').length, 1);
  assert.equal(deviceDetails('mac aa:bb:cc:dd:ee:ff').length, 1);
  assert.equal(deviceDetails('at 45.46427, 9.18951').length, 1);
  assert.equal(deviceDetails('host 192.0.2.4').length, 0);
});
