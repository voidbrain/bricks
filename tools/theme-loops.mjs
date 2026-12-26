// B-084-T22: finds browser tests that go through the themes inside one test while the whole catalogue is open. There each
// action and each axe run costs six themes' worth, so such a test nears its limit with every theme or sample added.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';

const ONE_THEME = '@one-theme';

const parse = (source, path) => ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);

/** Whether `node` holds a loop over a list of themes. */
function loops(node) {
  const themes = (list) => /themes\b/i.test(list.getText());
  return (
    (ts.isForOfStatement(node) && themes(node.expression)) ||
    (ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ['map', 'flatMap', 'forEach'].includes(node.expression.name.text) &&
      themes(node.expression.expression)) ||
    ts.forEachChild(node, loops) ||
    false
  );
}

/** Whether `node` calls one of `helpers`. */
function calls(node, helpers) {
  return (
    (ts.isCallExpression(node) && helpers.has(node.expression.getText())) ||
    ts.forEachChild(node, (child) => calls(child, helpers)) ||
    false
  );
}

/**
 * The names by which `file` can call a function that loops over the themes (calling one is the same loop): its own
 * functions and those it imports by a relative path, also when they only call another such function (B-084-T24).
 * `seen` holds the files on the way here, so two files that import each other end.
 */
function loopingHelpers(file, seen = new Set()) {
  seen.add(file.fileName);
  const helpers = new Set();
  for (const node of file.statements) {
    const names = ts.isImportDeclaration(node) && node.importClause?.namedBindings;
    if (!names || !node.moduleSpecifier.text.startsWith('.')) continue;
    const target = resolve(dirname(file.fileName), node.moduleSpecifier.text);
    const path = /\.[cm]?[jt]s$/.test(target) ? target : `${target}.ts`;
    if (seen.has(path) || !existsSync(path)) continue;
    const theirs = loopingHelpers(parse(readFileSync(path, 'utf8'), path), new Set(seen));
    if (ts.isNamespaceImport(names)) {
      for (const name of theirs) helpers.add(`${names.name.text}.${name}`);
    } else {
      for (const { name, propertyName } of names.elements)
        if (theirs.has((propertyName ?? name).text)) helpers.add(name.text);
    }
  }
  const functions = [];
  const collect = (node) => {
    if (ts.isFunctionDeclaration(node) && node.name) functions.push([node.name.text, node]);
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
    )
      functions.push([node.name.getText(), node.initializer]);
    ts.forEachChild(node, collect);
  };
  collect(file);
  for (const [name, body] of functions) if (loops(body)) helpers.add(name);
  // Each round finds the callers of the round before, until one finds none.
  for (let before = -1; before < helpers.size; ) {
    before = helpers.size;
    for (const [name, body] of functions) if (calls(body, helpers)) helpers.add(name);
  }
  return helpers;
}

/**
 * The tests of a spec file that loop over a list of themes on the whole page, as `line: title`. The whole page is what
 * `goto('/')` opens; a test tagged @one-theme in its title opens its own theme instead (e2e/catalogue.spec.ts). A loop
 * around `test(…)` is the way to do it, and is not one inside a test. `path` is where the imports are read from.
 */
export function wholePageThemeLoops(source, path = 'x.spec.ts') {
  if (!/\bgoto\(\s*(['"`])\/\1/.test(source)) return [];
  const file = parse(source, path);
  const helpers = loopingHelpers(file);
  const found = [];
  const walk = (node) => {
    if (ts.isCallExpression(node) && node.expression.getText() === 'test') {
      const title = node.arguments[0].getText();
      if (!title.includes(ONE_THEME) && node.arguments.slice(1).some((arg) => loops(arg) || calls(arg, helpers)))
        found.push(`${file.getLineAndCharacterOfPosition(node.getStart()).line + 1}: ${title.slice(1, -1)}`);
      return;
    }
    ts.forEachChild(node, walk);
  };
  walk(file);
  return found;
}
