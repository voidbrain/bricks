import { THEMES } from '../projects/bricks/themes/themes';

/**
 * B-084-T09 (owner, 2026-12-22): themes with base's font, corners and spacing, so a component is laid out, opened and
 * worked by keyboard exactly as in base. The component tests leave them out; their colours stay tested: the whole
 * section, every combination of mode and accent, and each test that reads a colour itself. A test in
 * catalogue.spec.ts fails when one of them starts to differ from base in more than colours. Hobo: F-007-T03.
 */
export const SAME_LAYOUT: ReadonlySet<string> = new Set(['plain', 'hobo']);

/**
 * One theme per distinct layout: base, eva, simple, blueprint and grover (its own font and corners) today. A component test that loops over themes uses
 * these; a test that reads a colour itself uses THEMES.
 */
export const LAYOUT_THEMES = THEMES.filter((theme) => !SAME_LAYOUT.has(theme));

/**
 * How `theme` differs from base in more than colours, empty when it does not. Every `--bx-*` value a stylesheet sets
 * is compared with its colours taken out, in no mode, dark and light, and in each accent. A rule for `theme` or for
 * base alone may set tokens on the theme's own element and nothing else: any other could change a component's layout
 * in one of them. Runs in the page, so it closes over nothing.
 */
export function layoutDifferences({
  theme,
  modes,
  accents,
}: {
  theme: string;
  modes: string[];
  accents: string[];
}): string[] {
  const out: string[] = [];
  const names = new Set<string>();
  const own = new RegExp(`data-bx-theme[~|^$*]?="(${theme}|base)"`);
  // The selectors of a list; one with brackets such as :is() stays whole, and so counts as more than the element.
  const parts = (list: string) =>
    list.includes('(') ? [list] : list.split(',').map((s) => s.trim());
  const walk = (rules: CSSRuleList, outer: string) => {
    for (const rule of Array.from(rules)) {
      let selector = outer;
      if (rule instanceof CSSStyleRule) {
        selector = `${outer} ${rule.selectorText}`.trim();
        const sets = Array.from(rule.style);
        for (const name of sets) if (name.startsWith('--bx-')) names.add(name);
        for (const part of parts(selector).filter((p) => own.test(p))) {
          const more = sets.filter((name) => !name.startsWith('--') && name !== 'color-scheme');
          if (more.length) out.push(`${part} sets ${more.join(', ')}`);
          else if (sets.length && !/^(\[[^\]]+\])+$/.test(part))
            out.push(`${part} sets tokens inside`);
        }
      }
      if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules, selector);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules, '');

  const nested = String.raw`\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)`;
  const colour = new RegExp(
    `#[0-9a-f]{3,8}\\b|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)${nested}|\\b(?:transparent|currentcolor|black|white)\\b`,
    'gi',
  );
  const values = (name: string, mode: string, accent: string) => {
    const probe = document.createElement('div');
    probe.setAttribute('data-bx-theme', name);
    if (mode) probe.setAttribute('data-bx-mode', mode);
    if (accent) probe.setAttribute('data-bx-accent', accent);
    document.body.append(probe);
    const style = getComputedStyle(probe);
    const all = [...names].map((n) => style.getPropertyValue(n).trim().replace(colour, 'colour'));
    probe.remove();
    return all;
  };
  for (const mode of ['', ...modes])
    for (const accent of ['', ...accents]) {
      const [mine, base] = [values(theme, mode, accent), values('base', mode, accent)];
      [...names].forEach((name, i) => {
        if (mine[i] !== base[i])
          out.push(`${name} ${[mode, accent].join(' ').trim()}: ${mine[i]}, base ${base[i]}`);
      });
    }
  return out;
}
