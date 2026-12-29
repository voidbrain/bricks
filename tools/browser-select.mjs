// B-084-T08: the Bricks adapter of the shared planner (tools/verification.mjs, the groups level): which browser tests a
// component pull request runs. Its groups are read from the code, never listed by hand: one per catalogue section (the
// section's file and everything it imports), and one per spec file whose changed lines are all inside its tests. A test
// belongs to the sections it opens (`openTheme(page, theme, '<section>')`); one that opens a whole page, or whose page
// cannot be read, always runs. What cannot be resolved throws, and tools/browser-plan.mjs then runs everything.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import ts from 'typescript';
import { plan } from './verification.mjs';

const SECTIONS = 'projects/catalogue/src/app/sections/';
const MAIN = 'projects/catalogue/src/main.ts';
/** What no browser test reads: records, guides, the changelog, and the unit tests. */
const DOCUMENTATION = ['docs/**', 'changelog/**', '*.md', 'LICENSE', 'projects/**/*.spec.ts'];

/** The files of a checkout, by path from its root. */
export const checkout = (root) => ({
  read: (path) => readFileSync(join(root, path), 'utf8'),
  exists: (path) => existsSync(join(root, path)),
  list: (dir) => readdirSync(join(root, dir)).map((name) => dir + name),
});

const parse = (source, path) => ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
const lineOf = (file, position) => file.getLineAndCharacterOfPosition(position).line + 1;

/**
 * The import graph of the catalogue and the library; an import of a public API leads to the file of each name. A type is
 * no import: nothing of it is left in the browser.
 */
function graph({ read, exists }) {
  const once = (make) => {
    const known = new Map();
    return (key) => (known.has(key) ? known : known.set(key, make(key))).get(key);
  };
  const source = once((path) => parse(read(path), path));
  const isApi = (path) => path.endsWith('/public-api.ts');
  /** The file an import names, or null for a package of someone else's. */
  const target = (from, name) => {
    let path;
    if (name.startsWith('.')) path = posix.join(dirname(from), name.replace(/\.ts$/, '')) + '.ts';
    else if (name === '@voidbrain/bricks') path = 'projects/bricks/src/public-api.ts';
    else if (name.startsWith('@voidbrain/bricks/')) path = `projects/bricks/${name.slice(18)}/public-api.ts`;
    else return null;
    if (!exists(path)) throw Error(`${from} imports ${name}, which is no file here`);
    return path;
  };
  /** The names a file exports, each with the file that declares it, or null for a type. */
  const exported = once((path) => {
    const names = new Map();
    for (const node of source(path).statements) {
      if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
        const to = target(path, node.moduleSpecifier.text);
        if (!to) continue;
        if (!node.exportClause) for (const [name, file] of exported(to)) names.set(name, file);
        else if (ts.isNamedExports(node.exportClause))
          for (const { name, propertyName } of node.exportClause.elements)
            names.set(name.text, node.isTypeOnly ? null : exported(to).get((propertyName ?? name).text));
        else names.set(node.exportClause.name.text, to);
      } else if (ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
        const declared = ts.isVariableStatement(node) ? node.declarationList.declarations : [node];
        const type = ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node);
        for (const { name } of declared) if (name) names.set(name.text, type ? null : path);
      }
    }
    return names;
  });
  const imports = once((path) => {
    const found = new Set();
    const add = (name, wanted) => {
      const to = target(path, name);
      if (!to) return;
      if (!wanted) return found.add(to);
      for (const one of wanted) {
        const file = exported(to).get(one);
        if (file === undefined) throw Error(`${path} imports ${one}, which ${to} does not export`);
        if (file) found.add(isApi(to) ? file : to);
      }
    };
    const walk = (node) => {
      if (ts.isImportDeclaration(node)) {
        const names = node.importClause?.namedBindings;
        const values = names && ts.isNamedImports(names) && names.elements.filter((e) => !e.isTypeOnly);
        if (!node.importClause?.isTypeOnly)
          add(node.moduleSpecifier.text, values && values.map((e) => (e.propertyName ?? e.name).text));
      } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && !node.isTypeOnly) add(node.moduleSpecifier.text);
      else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        if (!ts.isStringLiteralLike(node.arguments[0])) throw Error(`${path} imports a computed name`);
        add(node.arguments[0].text);
      }
      ts.forEachChild(node, walk);
    };
    walk(source(path));
    return [...found];
  });
  /** `path` and all it imports, directly or not, without the files `stop` names. */
  return (path, stop = () => false) => {
    const all = new Set([path]);
    for (const file of all) for (const next of imports(file)) if (!stop(next)) all.add(next);
    return [...all];
  };
}

const isTest = (node) =>
  ts.isCallExpression(node) &&
  /^test(\.(only|skip|fixme|fail))?$/.test(node.expression.getText()) &&
  node.arguments.length > 1 &&
  ts.isFunctionLike(node.arguments.at(-1));

/** The body of a `test.describe(…, () => { … })`. */
const describeBody = (node) => {
  const call = ts.isExpressionStatement(node) && node.expression;
  if (!call || !ts.isCallExpression(call) || !/^test\.describe\b/.test(call.expression.getText())) return null;
  const body = call.arguments.at(-1)?.body;
  return body && ts.isBlock(body) ? body.statements : null;
};

/**
 * A spec file's tests: per statement that holds tests (a test, or a loop around some), the lines it covers with its
 * comment, the line Playwright names each test by, and the sections they open; null when they open a whole page or
 * nothing that can be read. `read` gives the source of a helper file the spec imports.
 */
export function specTests(text, path, read) {
  const file = parse(text, path);
  const tests = [];
  const opens = (node, names, out, seen = new Set()) => {
    const walk = (n) => {
      if (ts.isCallExpression(n)) {
        const called = n.expression.getText();
        const only = n.arguments[2];
        if (called === 'openTheme' && only && ts.isStringLiteralLike(only))
          for (const name of only.text.split(',')) out.add(name);
        else if (called === 'openTheme' || called.endsWith('.goto')) out.add(null);
      }
      if (ts.isIdentifier(n) && names.has(n.text) && !seen.has(n.text)) {
        seen.add(n.text);
        for (const declared of names.get(n.text)) {
          if (declared) opens(declared, names, out, seen);
          else out.add(null);
        }
      }
      ts.forEachChild(n, walk);
    };
    walk(node);
  };
  const visit = (statements, outer, hooks) => {
    const names = new Map(outer);
    const declare = (name, node) => names.set(name, [...(names.get(name) ?? []), node]);
    const own = [...hooks];
    const units = [];
    for (const node of statements) {
      const inner = describeBody(node);
      const lines = [];
      const find = (n) => {
        if (isTest(n)) lines.push(lineOf(file, n.getStart()));
        ts.forEachChild(n, find);
      };
      find(node);
      if (inner) units.push({ inner });
      else if (lines.length) units.push({ node, lines });
      else if (ts.isFunctionDeclaration(node) && node.name) declare(node.name.text, node);
      else if (ts.isVariableStatement(node))
        for (const d of node.declarationList.declarations) {
          const bound = (name) =>
            ts.isIdentifier(name) ? declare(name.text, d) : name.elements.forEach((e) => e.name && bound(e.name));
          bound(d.name);
        }
      else if (ts.isImportDeclaration(node)) {
        // A helper of another file that opens a page itself: which one is not followed.
        const from = node.moduleSpecifier.text;
        const helper = from.startsWith('./') && from !== './open-theme' && read(posix.join(dirname(path), from) + '.ts');
        if (helper && /\bopenTheme\(|\.goto\(/.test(helper))
          for (const e of node.importClause?.namedBindings?.elements ?? []) declare(e.name.text, null);
      } else own.push(node);
    }
    for (const { inner, node, lines } of units) {
      if (inner) {
        visit(inner, names, own);
        continue;
      }
      const out = new Set();
      for (const n of [node, ...own]) opens(n, names, out);
      const start = lineOf(file, node.getStart());
      const from = node.getFullStart() === 0 ? 1 : Math.min(lineOf(file, node.getFullStart()) + 1, start);
      tests.push({ from, to: lineOf(file, node.end), lines, sections: out.size && !out.has(null) ? [...out] : null });
    }
  };
  visit(file.statements, new Map(), []);
  return tests;
}

/**
 * The tests of a changed spec file that its changed lines are in, by line; null when a line before or after the change
 * is in no test. `diff` is `git diff --unified=0` of the file.
 */
export function changedTests(diff, before, after) {
  const holding = (tests, line) => tests.find((t) => t.from <= line && line <= t.to);
  const lines = new Set();
  const hunks = [...diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)];
  if (!hunks.length) return null;
  for (const [, a, b = 1, c, d = 1] of hunks) {
    for (let i = 0; i < Number(b); i++) if (!holding(before, Number(a) + i)) return null;
    for (let i = 0; i < Number(d); i++) {
      const test = holding(after, Number(c) + i);
      if (!test) return null;
      for (const line of test.lines) lines.add(line);
    }
    if (Number(d) === 0) for (const line of holding(after, Number(c))?.lines ?? []) lines.add(line);
  }
  return [...lines];
}

/**
 * What a change runs: the shared planner's answer (`full`, `reasons`), the sections it reaches, and its tests as
 * `<spec file>:<line>`. `tree` reads the changed checkout, `old` the source of a file before the change ('' when new),
 * `diff` a file's changes; `evidence` is the last full run (`baseline`, `merges`).
 */
export function selectTests(verification, { files, tree, old, diff, evidence }) {
  const closure = graph(tree);
  const e2e = tree.list('e2e/').filter((path) => path.endsWith('.ts'));
  const inSections = (path) => path.startsWith(SECTIONS);
  // Every page's own files, and what the tests read of the library: a change there is everyone's.
  const shared = [
    ...closure(MAIN, inSections),
    ...e2e.flatMap((path) => closure(path)).filter((path) => path.startsWith('projects/')),
  ];
  const sections = new Map();
  for (const path of tree.list(SECTIONS)) {
    const name = /selector: 'cat-([a-z0-9-]+)-section'/.exec(tree.read(path))?.[1];
    if (name) sections.set(name, closure(path));
  }
  const read = (path) => (tree.exists(path) ? tree.read(path) : '');
  const specs = new Map(e2e.filter((p) => p.endsWith('.spec.ts')).map((p) => [p, specTests(tree.read(p), p, read)]));
  const changed = new Map();
  for (const path of files.filter((f) => specs.has(f))) {
    const lines = changedTests(diff(path), specTests(old(path), path, read), specs.get(path));
    if (lines) changed.set(path, lines);
  }
  const chosen = plan(
    {
      ...verification,
      risk: [...verification.risk, ...shared],
      sources: [],
      documentation: DOCUMENTATION,
      groups: [
        ...[...sections].map(([id, paths]) => ({ id, paths })),
        ...[...changed.keys()].map((path, i) => ({ id: `changed-spec-${i}`, paths: [path] })),
      ],
    },
    { files, ...evidence },
  );
  const reached = new Set(chosen.groups);
  const tests = [];
  for (const [path, units] of specs)
    for (const { lines, sections: opened } of units) {
      const unknown = opened?.find((name) => !sections.has(name));
      if (unknown) throw Error(`${path}:${lines[0]} opens ${unknown}, which is no section`);
      for (const line of lines)
        if (!opened || opened.some((name) => reached.has(name)) || changed.get(path)?.includes(line))
          tests.push(`${posix.basename(path)}:${line}`);
    }
  return { full: chosen.full, reasons: chosen.reasons, sections: [...sections.keys()].filter((s) => reached.has(s)), tests };
}

/**
 * The browser jobs for `tests`, from Playwright's own list of all tests: as many catalogue parts as their share of the
 * four needs, and the others only when they have a test. A test one side does not know is an error.
 */
export function partsOf(tests, listed) {
  const all = listed.map((line) => {
    const [, project, key] = /^\[([^\]]+)\] › ([^:]+:\d+):\d+ › /.exec(line);
    return { project, key };
  });
  const known = new Set(all.map((t) => t.key));
  const missing = tests.find((key) => !known.has(key));
  if (missing) throw Error(`Playwright has no test at ${missing}`);
  const wanted = new Set(tests);
  const inCatalogue = (t) => t.key.startsWith('catalogue.spec.ts:');
  const own = all.filter((t) => wanted.has(t.key));
  const catalogue = own.filter(inCatalogue).length;
  const shards = Math.ceil((catalogue / all.filter(inCatalogue).length) * 4);
  const rest = own.filter((t) => !inCatalogue(t));
  const parts = Array.from({ length: shards }, (_, i) => i + 1);
  if (rest.some((t) => t.project === 'chromium')) parts.push('other');
  if (rest.some((t) => t.project === 'webkit')) parts.push('webkit');
  if (!parts.length) throw Error('no test is chosen');
  const join = (keep) => tests.filter((key) => keep({ key })).join(' ');
  return {
    parts,
    shards,
    catalogue: join(inCatalogue),
    other: join((t) => !inCatalogue(t)),
    count: own.length,
    total: all.length,
  };
}

/** Playwright's list of every test, WebKit's too. */
export const playwrightList = (root) =>
  execFileSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--list', '--reporter=list'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, CI: '1' },
    maxBuffer: 64 * 1024 * 1024,
  });
