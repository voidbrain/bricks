// B-084-T22: finds browser tests that go through the themes inside one test while the whole catalogue is open. There each
// action and each axe run costs six themes' worth, so such a test nears its limit with every theme or sample added.
import ts from 'typescript';

const ONE_THEME = '@one-theme';

/**
 * The tests of a spec file that loop over a list of themes on the whole page, as `line: title`. The whole page is what
 * `goto('/')` opens; a test tagged @one-theme in its title opens its own theme instead (e2e/catalogue.spec.ts). A loop
 * around `test(…)` is the way to do it, and is not one inside a test.
 */
export function wholePageThemeLoops(source, name = 'x.spec.ts') {
  if (!/\bgoto\(\s*(['"`])\/\1/.test(source)) return [];
  const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);
  const themes = (node) => /themes\b/i.test(node.getText(file));
  const loops = (node) =>
    (ts.isForOfStatement(node) && themes(node.expression)) ||
    (ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ['map', 'flatMap', 'forEach'].includes(node.expression.name.text) &&
      themes(node.expression.expression)) ||
    ts.forEachChild(node, loops) ||
    false;
  // Functions of this file that loop over the themes themselves: calling one is the same loop.
  const helpers = new Set();
  const collect = (node) => {
    if (ts.isFunctionDeclaration(node) && node.name && loops(node)) helpers.add(node.name.text);
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer)) &&
      loops(node.initializer)
    )
      helpers.add(node.name.getText(file));
    ts.forEachChild(node, collect);
  };
  collect(file);
  const callsHelper = (node) =>
    (ts.isCallExpression(node) && helpers.has(node.expression.getText(file))) ||
    ts.forEachChild(node, callsHelper) ||
    false;
  const found = [];
  const walk = (node) => {
    if (ts.isCallExpression(node) && node.expression.getText(file) === 'test') {
      const title = node.arguments[0].getText(file);
      if (!title.includes(ONE_THEME) && node.arguments.slice(1).some((arg) => loops(arg) || callsHelper(arg)))
        found.push(`${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1}: ${title.slice(1, -1)}`);
      return;
    }
    ts.forEachChild(node, walk);
  };
  walk(file);
  return found;
}
