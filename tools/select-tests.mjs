#!/usr/bin/env node
// B-084-T08: the browser tests a component PR needs: those of the components and catalogue sections it changes, those of
// everything that imports them, and every test tied to no component (the whole page, tokens, themes). The shared
// planner (tools/verification.mjs, `verification` in .harness.json) first says whether the changed files are mapped at
// all; shared or unmapped files, no recent full run, and every doubt or error run everything. Only a pull request that
// tools/browser-plan.mjs allows gets here: never a merge train, main or a release.
// Usage: node tools/select-tests.mjs plan                  writes browser, parts and tests to GITHUB_OUTPUT
//        node tools/select-tests.mjs list <file> <count>   writes the selected tests, and fails unless there are <count>
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { readChange } from './browser-plan.mjs';
import { listTests } from './deal-tests.mjs';
import { history, plan, policy } from './verification.mjs';

/** Tests one job takes: a seventh of catalogue.spec.ts, about 11 min. */
const PER_JOB = 95;

// The catalogue's page holds every section and its state holds every sample, so following either would tie each
// component to every test. A section imports the components it shows by itself; both files, when changed, run everything.
const PAGE = 'projects/catalogue/src/app/app.ts';
const STATE = 'projects/catalogue/src/app/catalogue-state.ts';
/** The page's own wrappers around all sections: they say nothing about what a test touches. */
const WRAPPERS = ['variants', 'variant-preview'];

const parse = (file, text) => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
const walk = (node, visit) => {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
};

const TYPE = 'a type';

/** For every source file, the files that define the values it imports. Throws on an import it cannot follow. */
function importsOf(sources) {
  const files = new Map([...sources].filter(([f]) => f.startsWith('projects/')).map(([f, text]) => [f, parse(f, text)]));
  const resolve = (from, spec) => {
    const own = spec.match(/^@voidbrain\/bricks(?:\/(.+))?$/);
    if (!own && !spec.startsWith('.')) return null; // a package: package.json and its lock run everything
    const file = own ? `projects/bricks/${own[1] ?? 'src'}/public-api.ts` : `${normalize(join(dirname(from), spec))}.ts`;
    if (!files.has(file)) throw Error(`${from} imports ${spec}, which is no known file`);
    return file;
  };
  const defines = (file, name, seen = new Set()) => {
    if (seen.has(file)) return null;
    seen.add(file);
    const onward = [];
    for (const s of files.get(file).statements) {
      if (ts.isExportDeclaration(s)) {
        const named = s.exportClause && ts.isNamedExports(s.exportClause) ? s.exportClause.elements : null;
        const hit = named?.find((e) => e.name.text === name);
        if (hit && !s.moduleSpecifier) return file;
        if (s.moduleSpecifier && (!named || hit))
          onward.push([resolve(file, s.moduleSpecifier.text), hit ? (hit.propertyName ?? hit.name).text : name]);
      } else if (s.name?.text === name)
        // A type is gone once compiled: the type check covers it, no browser sees it.
        return ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) ? TYPE : file;
      else if (ts.isVariableStatement(s) && s.declarationList.declarations.some((d) => d.name.getText() === name))
        return file;
    }
    for (const [next, as] of onward) {
      const found = next && defines(next, as, seen);
      if (found) return found;
    }
    return null;
  };
  const imports = new Map();
  for (const [file, tree] of files) {
    const own = new Set();
    walk(tree, (node) => {
      const spec =
        ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
          ? node.moduleSpecifier
          : ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword
            ? node.arguments[0]
            : null;
      if (!spec) return;
      if (!ts.isStringLiteral(spec)) throw Error(`${file} has an import that is no plain text`);
      const target = resolve(file, spec.text);
      if (!target) return;
      const named = ts.isImportDeclaration(node) ? node.importClause?.namedBindings : null;
      if (!named || !ts.isNamedImports(named) || node.importClause.name) return void own.add(target);
      for (const e of named.elements) {
        const name = (e.propertyName ?? e.name).text;
        const from = defines(target, name);
        if (!from) throw Error(`${file} imports ${name} from ${spec.text}, which does not export it`);
        if (from !== TYPE) own.add(from);
      }
    });
    imports.set(file, own);
  }
  return imports;
}

/** Each test's lines and the text that says what it touches: its own, its loops' and hooks', and the helpers they name. */
function testsOf(file, text) {
  const tree = parse(file, text);
  const line = (pos) => tree.getLineAndCharacterOfPosition(pos).line + 1;
  const found = new Map();
  walk(tree, (node) => {
    if (!ts.isCallExpression(node) || !/^test(\.(only|skip|fixme|fail))?$/.test(node.expression.getText())) return;
    const parts = [node.getText()];
    const helpers = new Map();
    for (let up = node.parent; up; up = up.parent) {
      if (ts.isForOfStatement(up)) parts.push(up.expression.getText());
      for (const s of up.statements ?? []) {
        if (ts.isFunctionDeclaration(s)) helpers.set(s.name.text, s.getText());
        if (ts.isVariableStatement(s))
          for (const d of s.declarationList.declarations)
            for (const [name] of d.name.getText().matchAll(/\w+/g)) helpers.set(name, d.getText());
        if (ts.isExpressionStatement(s) && /^test\.(before|after)/.test(s.getText())) parts.push(s.getText());
      }
    }
    for (let i = 0; i < parts.length; i++)
      for (const [name] of parts[i].matchAll(/[A-Za-z_$][\w$]*/g))
        if (helpers.has(name)) {
          parts.push(helpers.get(name));
          helpers.delete(name);
        }
    found.set(line(node.getStart()), { from: line(node.getStart()), to: line(node.end), text: parts.join('\n') });
  });
  return found;
}

/**
 * @param {{ sources: Map<string, string>, changed: string[], tests: string[], lines: Map<string, number[][]> }} input
 *   `sources`: the TypeScript of projects/ and e2e/; `tests`: Playwright's list; `lines`: the changed lines of spec files
 * @returns {{ selected?: string[], full?: string }} the tests to run, or why all of them
 */
export function selectTests({ sources, changed, tests, lines }) {
  try {
    const imports = importsOf(sources);
    const affected = new Set();
    const edited = new Set();
    const specs = new Map();
    const spec = (file) => {
      if (!sources.has(file)) throw Error(`${file} is not there to read`);
      if (!specs.has(file)) specs.set(file, testsOf(file, sources.get(file)));
      return specs.get(file);
    };
    for (const file of changed) {
      if (file.startsWith('e2e/')) {
        const own = [...spec(file).values()];
        for (const [from, to] of lines.get(file) ?? [[0, 0]]) {
          const hit = own.filter((t) => t.from <= from && to <= t.to);
          if (!hit.length) return { full: `${file}:${from} changes outside a test` };
          for (const t of hit) edited.add(`${file}:${t.from}`);
        }
      } else if (imports.has(file)) affected.add(file);
      else return { full: `${file} is not there to read` };
    }
    // What a changed catalogue section shows is laid out by it, so the tests of those components run too.
    const shown = new Set(changed.filter((f) => f.startsWith('projects/catalogue/')).flatMap((f) => [...imports.get(f)]));
    for (const file of affected)
      for (const [user, own] of imports)
        if (user !== STATE && !(user === PAGE && file.startsWith('projects/catalogue/')) && own.has(file)) affected.add(user);

    const texts = [...sources].filter(([f]) => f.startsWith('projects/'));
    const selectors = new Map();
    for (const [file, text] of texts)
      for (const [, list] of text.matchAll(/selector:\s*[`'"]([^`'"]+)/g))
        for (const [name] of list.matchAll(/bx-[a-z0-9-]+/g)) selectors.set(name, [...(selectors.get(name) ?? []), file]);
    const testIds = texts.map(([file, text]) => [
      file,
      [...text.matchAll(/data-testid(?:="|\]="')([\w-]+)/g)].map(([, id]) => id),
    ]);
    // A computed id, on either side, is only its beginning.
    const same = (a, b) => a === b || (a.endsWith('-') && b.startsWith(a)) || (b.endsWith('-') && a.startsWith(b));
    const places = new Map();
    const filesOf = (kind, name) => {
      const key = `${kind} ${name}`;
      if (!places.has(key))
        places.set(
          key,
          kind === 'id'
            ? testIds.filter(([, ids]) => ids.some((id) => same(id, name))).map(([file]) => file)
            : (selectors.get(name) ?? texts.filter(([, text]) => text.includes(name)).map(([file]) => file)),
        );
      return places.get(key);
    };
    const touches = (text) => {
      const names = [
        ...[...text.matchAll(/(?<![\w-])bx-[a-z0-9-]+/g)].map(([name]) => ['bx', name]),
        ...[...text.matchAll(/(?:data-testid[\^*$~|]?=\\?["']?|getByTestId\(["'`])([\w-]*)/g)].map(([, id]) => ['id', id]),
      ];
      // Tied to nothing, or to something not found: it runs always.
      const own = names.filter(([, name]) => !WRAPPERS.includes(name));
      if (!own.length) return true;
      return own.some(([kind, name]) => {
        const files = name ? filesOf(kind, name) : [];
        return !files.length || files.some((f) => affected.has(f) || shown.has(f));
      });
    };
    const chosen = new Map();
    const selected = tests.filter((entry) => {
      const [, name, at] = entry.match(/^\[[^\]]+\] › (.+?\.spec\.ts):(\d+):\d+ › /) ?? [];
      const key = `e2e/${name}:${at}`;
      if (!chosen.has(key)) {
        const own = name && spec(`e2e/${name}`).get(Number(at));
        if (!own) throw Error(`no test found at ${key}`);
        chosen.set(key, edited.has(key) || touches(own.text));
      }
      return chosen.get(key);
    });
    return { selected };
  } catch (e) {
    return { full: e.message };
  }
}

/** The run's browser jobs: `some` with its job numbers, or `full`; and why. */
export function decide({ settings, files, evidence, all, select }) {
  const full = (reason) => ({ browser: 'full', reason });
  const mapped = plan(settings, { files, ...evidence });
  if (mapped.full) return full(mapped.reasons.join('; '));
  const { selected, full: doubt } = select();
  if (doubt) return full(doubt);
  if (!selected.length) return full('no test selected');
  const jobs = Math.ceil(selected.length / PER_JOB);
  if (jobs >= 7) return full(`${selected.length} of ${all.length} tests are selected: a full run costs the same`);
  return {
    browser: 'some',
    parts: Array.from({ length: jobs }, (_, i) => i + 1),
    tests: selected.length,
    reason: `${selected.length} of ${all.length} tests in ${jobs} jobs: those of the changed files, of what uses them, and those tied to no component`,
  };
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

/** The selection for the checked-out merge commit. */
export function selectHere(changed, all) {
  const sources = new Map(
    git('ls-files', '-z', 'projects/*.ts', 'e2e/*.ts')
      .split('\0')
      .filter((f) => f && !/^projects\/.*\.spec\.ts$/.test(f))
      .map((f) => [f, readFileSync(f, 'utf8')]),
  );
  const lines = new Map();
  for (const file of changed.filter((f) => f.startsWith('e2e/')))
    lines.set(
      file,
      [...git('diff', '-U0', 'HEAD^1', 'HEAD', '--', file).matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)].map(([, at, n]) =>
        n === '0' ? [Number(at), Number(at) + 1] : [Number(at), Number(at) + Number(n ?? 1) - 1],
      ),
    );
  // Records, guides and unit specs: the shared planner knows them as documentation, no browser test reads them.
  const read = changed.filter((f) => /^(projects|e2e)\//.test(f) && !/^projects\/.*\.spec\.ts$/.test(f));
  return selectTests({ sources, changed: read, tests: all, lines });
}

/** The last run that passed everything and reached main, from GitHub. */
async function lastFullRun(settings, repo) {
  try {
    return await history(policy(settings), {
      api: async (path) =>
        JSON.parse(execFileSync('gh', ['api', `repos/${repo}/${path}`], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })),
      base: 'main',
      ancestor: (commit) => {
        try {
          return git('merge-base', '--is-ancestor', commit, 'HEAD^1') === '';
        } catch {
          return false;
        }
      },
      countMerges: (commit) => Number(git('rev-list', '--first-parent', '--count', `${commit}..HEAD^1`)),
    });
  } catch (e) {
    return { unavailable: String(e.stderr || e.message).trim() };
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, out, count] = process.argv.slice(2);
  if (command === 'list') {
    const { selected, full } = selectHere(readChange().files, listTests());
    if (full || selected.length !== Number(count))
      throw Error(`the plan chose ${count} tests, this job ${full ?? selected.length}`);
    writeFileSync(out, selected.join('\n') + '\n');
  } else {
    let choice;
    try {
      const { verification: settings } = JSON.parse(readFileSync('.harness.json', 'utf8'));
      const { files } = readChange();
      const all = listTests();
      const evidence = await lastFullRun(settings, process.env.GITHUB_REPOSITORY);
      choice = decide({ settings, files, evidence, all, select: () => selectHere(files, all) });
    } catch (e) {
      choice = { browser: 'full', reason: `the selection failed: ${String(e.stderr || e.message).trim()}` };
    }
    const line = `Browser tests: ${choice.browser} (${choice.reason})`;
    console.log(line);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
    if (process.env.GITHUB_OUTPUT)
      appendFileSync(
        process.env.GITHUB_OUTPUT,
        `browser=${choice.browser}\n` +
          (choice.parts ? `parts=${JSON.stringify(choice.parts)}\ntests=${choice.tests}\n` : ''),
      );
  }
}
