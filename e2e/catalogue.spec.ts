import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  MODES,
  THEMES,
  THEME_ACCENTS,
  THEME_COMBINATIONS,
  VARIANT_DEFAULTS,
  VARIANT_THEMES,
} from '../projects/bricks/themes/themes';
import { ICON_NAMES, iconPaths } from '../projects/bricks/foundations/icons';
import { BREAKPOINTS } from '../projects/bricks/foundations/layout';
import { COMPONENT_TOKENS, SEMANTIC_TOKENS } from '../projects/bricks/tokens/tokens';
import { LAYOUT_THEMES, SAME_LAYOUT, layoutDifferences } from './layout-themes';
import { allDrawn, openTheme } from './open-theme';

/**
 * Contrast of every text pair a theme root defines, from its computed tokens (WCAG: 4.5:1 for text, 3:1 for the
 * focus ring): text, status, accent and series colours on the three surfaces; text on the accent, status fills,
 * brand fill and card header bar. Runs in the page, so it closes over nothing.
 */
function contrastFailures(root: Element): string[] {
  const probe = document.createElement('span');
  root.append(probe);
  // Red, green, blue (0-255) and alpha (0-1) of a token's computed colour.
  const rgba = (token: string) => {
    probe.style.color = `var(${token})`;
    const value = getComputedStyle(probe).color;
    if (value.startsWith('oklch')) {
      // B-106: a mixed colour, as the browser draws it.
      const canvas = document.createElement('canvas').getContext('2d')!;
      canvas.fillStyle = value;
      canvas.fillRect(0, 0, 1, 1);
      return [...[...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3), 1];
    }
    const n = value.match(/[\d.]+/g)!.map(Number);
    const c = value.startsWith('color(srgb') ? n.slice(0, 3).map((v) => v * 255) : n.slice(0, 3);
    return [...c, n[3] ?? 1];
  };
  // A translucent colour as seen over an opaque one (source-over compositing).
  const over = (top: number[], under: number[]) => [
    ...top.slice(0, 3).map((v, i) => v * top[3]! + under[i]! * (1 - top[3]!)),
    1,
  ];
  // A translucent background is seen over the theme surface, and a translucent surface over the white page.
  const backdrop = (bg: string) => {
    const white = [255, 255, 255, 1];
    const b = rgba(bg);
    if (b[3]! === 1) return b;
    return over(b, bg === '--bx-surface' ? white : over(rgba('--bx-surface'), white));
  };
  const rgb = (fg: string, bg: number[]) => {
    const f = rgba(fg);
    return f[3]! < 1 ? over(f, bg) : f;
  };
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const out: string[] = [];
  const need = (fg: string, bg: string, min = 4.5) => {
    const back = backdrop(bg);
    const [x, y] = [lum(rgb(fg, back)), lum(back)].sort((p, q) => q - p);
    const r = (x! + 0.05) / (y! + 0.05);
    if (r < min) out.push(`${fg} on ${bg} ${r.toFixed(2)}`);
  };
  const text = [
    '--bx-text',
    '--bx-text-muted',
    '--bx-accent',
    '--bx-ok',
    '--bx-warn',
    '--bx-danger',
    '--bx-info',
    '--bx-series-green',
    '--bx-series-orange',
    '--bx-series-blue',
    '--bx-series-violet',
    '--bx-series-neutral',
  ];
  for (const fg of text)
    for (const bg of ['--bx-surface', '--bx-surface-raised', '--bx-surface-sunken']) need(fg, bg);
  need('--bx-on-accent', '--bx-accent');
  for (const s of ['--bx-ok', '--bx-warn', '--bx-danger', '--bx-info']) need('--bx-on-status', s);
  need('--bx-brand-fg', '--bx-brand-bg');
  probe.style.color = 'var(--bx-card-header-bg)';
  const bar = /rgba\(.*,\s*0\)$/.test(getComputedStyle(probe).color)
    ? '--bx-card-bg'
    : '--bx-card-header-bg';
  need('--bx-card-header-fg', bar);
  need('--bx-card-title', bar);
  need('--bx-focus', '--bx-surface', 3);
  // B-106: lines, not words.
  for (const n of [1, 2, 3, 4])
    for (const bg of ['--bx-surface', '--bx-surface-raised', '--bx-surface-sunken'])
      need(`--bx-river-queue-${n}`, bg, 3);
  probe.remove();
  return out;
}

/**
 * Controls drawn in light colours on a dark root (B-037-T01): every select, input, textarea and button under it,
 * Bricks or native, whose opaque background is lighter than the root's surfaces and is none of its fills (accent,
 * status, brand, focus), or whose text is the user agent's black on a dark ground. Runs in the page, so it closes over nothing.
 */
function lightControls(root: Element): string[] {
  const probe = document.createElement('span');
  root.append(probe);
  const colour = (token: string) => {
    probe.style.color = `var(${token})`;
    return getComputedStyle(probe).color;
  };
  const parts = (value: string) => {
    const n = value.match(/[\d.]+/g)!.map(Number);
    const c = value.startsWith('color(srgb') ? n.slice(0, 3).map((v) => v * 255) : n.slice(0, 3);
    return [...c, n[3] ?? 1];
  };
  const lum = (value: string) => {
    const [r, g, b] = parts(value).map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const fills = new Set(
    [
      '--bx-accent',
      '--bx-ok',
      '--bx-warn',
      '--bx-danger',
      '--bx-info',
      '--bx-brand-bg',
      '--bx-focus',
    ].map(colour),
  );
  const limit = Math.max(
    ...['--bx-surface', '--bx-surface-raised', '--bx-surface-sunken'].map((t) => lum(colour(t))),
  );
  probe.remove();
  const out: string[] = [];
  for (const el of Array.from(root.querySelectorAll('select, input, textarea, button'))) {
    if (el.matches('input[type=checkbox], input[type=radio], input[type=range], input[type=color]'))
      continue;
    const s = getComputedStyle(el);
    const name = `${el.tagName.toLowerCase()}.${el.className || '-'} "${(el.textContent ?? '').trim().slice(0, 20)}"`;
    const bg = s.backgroundColor;
    // The ground the text sits on: the nearest opaque background, the control's own or an ancestor's.
    let ground: Element | null = el;
    while (ground && parts(getComputedStyle(ground).backgroundColor)[3]! < 0.5)
      ground = ground.parentElement;
    const under = ground ? getComputedStyle(ground).backgroundColor : 'rgb(255, 255, 255)';
    if (s.color === 'rgb(0, 0, 0)' && lum(under) <= limit + 0.01)
      out.push(`${name}: black text on ${under}`);
    if (parts(bg)[3]! >= 0.5 && !fills.has(bg) && lum(bg) > limit + 0.01)
      out.push(`${name}: background ${bg}`);
  }
  return out;
}

/**
 * The tokens no style rule matching this element itself declares. A computed-value check would miss a token a theme
 * forgot, because it inherits from the theme around it (base on :root); this reads the theme's own rules.
 */
function undeclaredTokens(el: Element, tokens: string[]): string[] {
  const declared = new Set<string>();
  const walk = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && el.matches(rule.selectorText))
        for (const name of Array.from(rule.style)) declared.add(name);
      else if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules);
  return tokens.filter((t) => !declared.has(t));
}

/**
 * Opens a bx-menu at a point with a real contextmenu MouseEvent (B-029-T02): Playwright's `dispatchEvent` makes a
 * plain Event without coordinates, so the menu never stood at the point.
 */
async function contextMenuAt(area: Locator, clientX: number, clientY: number): Promise<void> {
  await area.evaluate(
    (el, [x, y]) =>
      el.dispatchEvent(
        new MouseEvent('contextmenu', { clientX: x, clientY: y, bubbles: true, cancelable: true }),
      ),
    [clientX, clientY],
  );
}

/** The menu's top left corner is the point, moved inside the screen's 8 px edge only when it would overflow. */
async function expectMenuAtPoint(
  page: Page,
  menu: Locator,
  x: number,
  y: number,
  what: string,
): Promise<void> {
  const view = page.viewportSize()!;
  const box = (await menu.boundingBox())!;
  const at = (p: number, size: number, max: number) => Math.min(Math.max(p, 8), max - size - 8);
  expect(Math.abs(box.x - at(x, box.width, view.width)), what).toBeLessThan(2);
  expect(Math.abs(box.y - at(y, box.height, view.height)), what).toBeLessThan(2);
}

/** The variant preview: every sample once more, in the switcher's choice. */
const PREVIEW = '[data-testid="variant-preview"]';

/**
 * B-084-T30: every theme's section and the variant preview at once, for a check of the page as a whole. It costs about
 * ten times one theme's page: any other test opens its themes with `openTheme`, and one of a component names its
 * section there. B-084-T30 lists the tests that keep a whole theme or the whole page, and why.
 */
async function openAll(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
  // B-100-T01: until each section's last deferred sample stands: a check on a page still drawing can hang for 5 s.
  await page.waitForFunction(
    (themes) =>
      document.querySelectorAll('section.theme cat-status-card-in-the-pages-words-section')
        .length === themes,
    THEMES.length,
  );
}

/** An annotation a test sets when it opens its page in a browser context of its own: its `page` stays blank. */
const OWN_CONTEXT = { type: 'browser context of its own' };

test.describe('catalogue', () => {
  // B-084-T03: a test that opens no page runs on a blank one, where absence checks pass; fail it.
  test.afterEach(async ({ page }, info) => {
    if (info.annotations.some((a) => a.type === OWN_CONTEXT.type)) return;
    if (page.url() === 'about:blank')
      throw new Error('This test opened no page (openTheme, openAll): it ran on a blank one');
  });

  // B-051-T02: the whole page split by section, each theme's section and the page around them, which together are the
  // whole page: the whole page took 78 s of its 90 s on CI run 48978012248.
  test.describe('the whole page passes axe (WCAG 2.2 AA, colour contrast included)', () => {
    // The whole catalogue in four themes takes about 30 s of axe on the CI runner (30.15 s on main on 2026-12-11), at
    // the default limit; each new sample tipped it over (F-006-T19's card in CI run 48707887613).
    test.beforeEach(() => test.setTimeout(process.env['CI'] ? 120_000 : 90_000)); // B-073-T03
    const wholePageViolations = async (page: Page, section: string | null) => {
      const builder = new AxeBuilder({ page }).withTags([
        'wcag2a',
        'wcag2aa',
        'wcag21aa',
        'wcag22aa',
        'best-practice',
      ]);
      const results = await (
        section === null
          ? builder.exclude('section.theme').exclude(PREVIEW)
          : builder.include(section)
      ).analyze();
      return results.violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
      );
    };
    for (const theme of THEMES)
      test(`the ${theme} section @one-theme`, async ({ page }) => {
        await openTheme(page, theme);
        await allDrawn(page); // a section half drawn has headings with no text yet
        expect(await wholePageViolations(page, `section.theme[data-bx-theme="${theme}"]`)).toEqual(
          [],
        );
        // The theme's own rule, with no mode set, declares every token (each mode: the combinations below).
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        expect(await section.evaluate(undeclaredTokens, [...SEMANTIC_TOKENS])).toEqual([]);
      });
    // B-084-T12: the variant preview is a sixth set of samples: with it the page around took 63.9 s of its 120 s on CI
    // (run 51126596971). It opens alone here; the whole page below still compares its ids and landmarks with the rest.
    test('the variant preview @one-theme', async ({ page }) => {
      await openTheme(page, 'variant');
      await allDrawn(page);
      expect(await wholePageViolations(page, PREVIEW)).toEqual([]);
    });
    test('the page around the theme sections', async ({ page }) => {
      await openAll(page);
      expect(await wholePageViolations(page, null)).toEqual([]);
    });
    test('the preview and the rest of the page share no landmark name and no id', async ({
      page,
    }) => {
      await openAll(page);
      // What only shows between the preview and the rest: a landmark's name, or an id, that both have.
      const landmarks = await new AxeBuilder({ page })
        .exclude('section.theme')
        .withRules([
          'landmark-unique',
          'landmark-no-duplicate-main',
          'landmark-no-duplicate-banner',
          'landmark-no-duplicate-contentinfo',
        ])
        .analyze();
      expect(
        landmarks.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' '))}`),
      ).toEqual([]);
      const repeated = await page.evaluate((preview) => {
        const inside = [...document.querySelectorAll(`${preview} [id]`)].map((e) => e.id);
        const all = [...document.querySelectorAll('[id]')].map((e) => e.id);
        return [...new Set(inside)].filter((id) => all.filter((other) => other === id).length > 1);
      }, PREVIEW);
      expect(repeated).toEqual([]);
    });
  });

  // B-084-T09: why the component tests may leave a theme out: only its colours differ from base's.
  const layout = (page: Page, theme: string) =>
    page.evaluate(layoutDifferences, {
      theme,
      modes: [...MODES],
      accents: [...THEME_ACCENTS.base],
    });
  test('a theme the component tests leave out differs from base in colours only @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES.filter((t) => SAME_LAYOUT.has(t))) {
      await openTheme(page, theme);
      await allDrawn(page);
      expect(await layout(page, theme), theme).toEqual([]);
    }
  });

  test('a change of layout in one theme only is found', async ({ page }) => {
    await openTheme(page, 'plain');
    await allDrawn(page);
    const plain = `[data-bx-theme='plain']`;
    for (const [css, found] of [
      [`${plain} { --bx-line-width: 3px }`, '--bx-line-width'],
      [`${plain}[data-bx-mode='light'] { --bx-font: serif }`, '--bx-font light'],
      [`${plain}[data-bx-mode='light'] { --bx-radius: 0 }`, '--bx-radius light'],
      [`${plain}[data-bx-accent='green'] { --bx-radius: 0 }`, '--bx-radius green'],
      [`${plain} { --bx-shadow: 0 9px 9px #000 }`, '--bx-shadow'],
      [`${plain} button { padding: 9px }`, 'padding'],
      [`@media (min-width: 1px) { ${plain} { button { padding: 9px } } }`, 'padding'],
      [`${plain} button { --bx-button-padding: 9px }`, 'sets tokens inside'],
      [`[data-bx-theme='base'] button { padding: 9px }`, 'padding'],
      [`:is(p, ${plain}, i) button { --bx-button-padding: 9px }`, 'sets tokens inside'],
    ] as const) {
      const style = await page.addStyleTag({ content: css });
      expect((await layout(page, 'plain')).join('\n'), css).toContain(found);
      await style.evaluate((el) => (el as Element).remove());
    }
    expect(await layout(page, 'plain')).toEqual([]);
  });

  test('F-009-T05: card titles and dialog headings take --bx-font-display, which keeps the theme font until a theme sets it @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'card,dialog');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const font = (el: Element) => getComputedStyle(el).fontFamily;
      const display = [
        section.locator('bx-card .bx-card-title').first(),
        section.locator('bx-dialog .bx-dialog-heading').first(),
      ];
      for (const el of display)
        expect(await el.evaluate(font), theme).toBe(await section.evaluate(font));
      await section.evaluate((el: HTMLElement) =>
        el.style.setProperty('--bx-font-display', 'Georgia, serif'),
      );
      for (const el of display) expect(await el.evaluate(font), theme).toBe('Georgia, serif');
      await section.evaluate((el: HTMLElement) => el.style.removeProperty('--bx-font-display'));
    }
  });

  test('a theme changes colours, not components', async ({ page }) => {
    const bg = async (theme: string) => {
      await openTheme(page, theme, 'card');
      return page
        .locator(`section[data-bx-theme="${theme}"] bx-card .bx-card`)
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor);
    };
    expect(new Set([await bg('base'), await bg('plain'), await bg('eva')]).size).toBe(3);
  });

  test('a checklist tick shows at once and keyboard focus is visible', async ({ page }) => {
    await openTheme(page, 'eva', 'surfaces');
    const box = page
      .locator('section[data-bx-theme="eva"] bx-checklist-card input[type=checkbox]')
      .nth(1);
    await box.focus();
    await page.keyboard.press('Space');
    await expect(box).toBeChecked();
    const outline = await box.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
  });

  test('F-006-T13: a show/hide bx-button carries aria-expanded and aria-controls and passes axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'button');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="expand-button"]`);
      const button = demo.getByRole('button', { name: 'Details' });
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(button).toHaveAttribute('aria-controls', `button-details-${theme}`);
      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(demo.locator(`#button-details-${theme}`)).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="expand-button"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test("F-084-T01: bx-status-card says its status in the page's words, the prefix in the badge's accessible name; axe in every theme @one-theme", async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'status-card-in-the-pages-words');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="status-labels"]`);
      await expect(demo.getByRole('status')).toHaveText([
        'Stato: ok',
        'Stato: in attesa',
        'Status: error',
      ]);
      // A status role takes no name from its content: the accessibility tree reads the live region's text, prefix included.
      expect(await demo.getByRole('status').first().ariaSnapshot()).toBe('- status: "Stato: ok"');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="status-labels"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test('F-061-T03: a pressed bx-button with an icon and a name carries aria-pressed, flips by keyboard and passes axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'button');
      const scope = `section[data-bx-theme="${theme}"] [data-testid="pressed-buttons"]`;
      const demo = page.locator(scope);
      const on = demo.getByRole('button', { name: 'Telemetry', exact: true });
      const off = demo.getByRole('button', { name: 'Waypoints', exact: true });
      await expect(on).toHaveAttribute('aria-pressed', 'true');
      await expect(off).toHaveAttribute('aria-pressed', 'false');
      // On is shown by more than colour: a bar under the text.
      const bar = await on.evaluate((el) => getComputedStyle(el, '::after').content);
      expect(bar).not.toBe('none');
      const results = await new AxeBuilder({ page })
        .include(scope)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await off.focus();
      await page.keyboard.press('Space');
      await expect(off).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Enter');
      await expect(off).toHaveAttribute('aria-pressed', 'false');
    }
  });

  test('F-076-T01: bx-heartbeat-trace says its state in words, stills its sweep under reduced motion, fits 320 px and passes axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'heartbeat-trace');
      const scope = `section[data-bx-theme="${theme}"] [data-testid="heartbeat-traces"]`;
      const demo = page.locator(scope);
      await expect(demo.getByRole('img', { name: 'Relay A heartbeat: Alive' })).toBeVisible();
      await expect(demo.getByRole('img', { name: 'Relay B heartbeat: Late' })).toBeVisible();
      await expect(demo.getByRole('img', { name: 'Relay C heartbeat: Stopped' })).toBeVisible();
      await expect(demo.locator('.bx-heartbeat-trace-sweep')).toHaveCount(2);
      const results = await new AxeBuilder({ page })
        .include(scope)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
    await openTheme(page, 'base', 'heartbeat-trace');
    const first = page.locator('[data-testid="heartbeat-traces"]').first();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(first.locator('.bx-heartbeat-trace-sweep').first()).toBeHidden();
    await page.setViewportSize({ width: 320, height: 800 });
    const overflow = await first.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('every theme renders all five form primitives with keyboard operation and focus outline @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'button,input-and-select,toggle,tag');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      await expect(section.locator('bx-button button').first()).toBeVisible();
      await expect(section.locator('bx-input input').first()).toBeVisible();
      await expect(section.locator('bx-select select').first()).toBeVisible();
      await expect(section.locator('bx-toggle button[role="switch"]').first()).toBeVisible();
      await expect(section.locator('bx-tag').first()).toBeVisible();
    }

    await openTheme(page, 'eva', 'button,input-and-select,toggle,tag');
    const toggle = page
      .locator('section[data-bx-theme="eva"]')
      .getByRole('switch', { name: 'Telemetry relay' })
      .first();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await toggle.focus();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    const outline = await toggle.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
  });

  test('bx-file-tree opens lazy folders, moves and selects by keyboard, cuts long names in the middle and is axe clean in every theme (F-006-T10) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'file-tree');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="file-tree-demo"]`);
      const tree = demo.getByRole('tree');
      const src = tree.getByRole('treeitem', { name: 'src' });
      await expect(src).toHaveAttribute('aria-expanded', 'false');
      await src.click();
      await expect(src).toHaveAttribute('aria-expanded', 'true');
      const long = tree.getByRole('treeitem', {
        name: 'station-weather-forecast-adapter.service.ts',
      });
      await expect(long).toHaveAttribute('aria-level', '2');
      await expect(long.locator('.bx-ft-name')).toContainText('…');
      await expect(long.locator('.bx-ft-name')).toContainText('.service.ts');
      await page.keyboard.press('ArrowDown');
      await expect(tree.getByRole('treeitem', { name: 'app' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(tree.getByRole('treeitem', { name: 'main.ts' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await expect(demo.getByTestId('file-tree-selected')).toHaveText('selected: src/main.ts');
      await page.keyboard.press('ArrowLeft');
      await expect(src).toBeFocused();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="file-tree-demo"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await page.keyboard.press('ArrowLeft');
      await expect(src).toHaveAttribute('aria-expanded', 'false');
    }
  });

  test('bx-menu opens beside its opener or at the pointer inside the viewport, works by keyboard and is axe clean in every theme (F-030-T01) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'menu');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="menu-demo"]`);
      const opener = demo.getByRole('button', { name: 'Step actions' });
      await opener.click();
      const menu = demo.getByRole('menu');
      await expect(menu).toBeVisible();
      await expect(demo.getByRole('menuitem', { name: 'Open' })).toBeFocused();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="menu-demo"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      const box = (await menu.boundingBox())!,
        at = (await opener.boundingBox())!;
      expect(Math.abs(box.x - at.x)).toBeLessThan(2);
      await page.keyboard.press('ArrowDown');
      await expect(demo.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(menu).toBeHidden();
      await expect(opener).toBeFocused();
      await expect(demo.getByTestId('menu-chosen')).toHaveText('chosen: rename');
    }

    await openTheme(page, 'eva', 'menu');
    const demo = page.locator('section[data-bx-theme="eva"] [data-testid="menu-demo"]');
    const view = page.viewportSize()!;
    const area = demo.getByTestId('menu-area');
    await area.scrollIntoViewIfNeeded();
    const areaBox = (await area.boundingBox())!;
    await page.mouse.click(areaBox.x + 5, areaBox.y + 5, { button: 'right' });
    const menu = demo.getByRole('menu');
    await expect(menu).toBeVisible();
    let box = (await menu.boundingBox())!;
    expect(Math.abs(box.x - (areaBox.x + 5))).toBeLessThan(2);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    // Near the bottom right corner it moves inside the viewport.
    await page.evaluate(() => window.scrollTo(0, 0));
    await contextMenuAt(area, view.width - 4, view.height - 4);
    await expect(menu).toBeVisible();
    box = (await menu.boundingBox())!;
    // It ends inside the screen, at the corner's 8 px edge.
    expect(Math.abs(box.x + box.width - (view.width - 8))).toBeLessThan(2);
    expect(Math.abs(box.y + box.height - (view.height - 8))).toBeLessThan(2);
    await page.mouse.click(2, 2);
    await expect(menu).toBeHidden();
  });

  test.describe('B-027-T01: a bx-menu opened near the right edge of a 390 px page keeps each label on one line, inside the screen, axe clean in every theme', () => {
    for (const theme of THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'menu');
        const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="menu-demo"]`);
        const area = demo.getByTestId('menu-area');
        const openAt = async (x: number) => {
          await area.scrollIntoViewIfNeeded();
          const areaBox = (await area.boundingBox())!;
          await contextMenuAt(area, x, areaBox.y + 5);
          return areaBox.y + 5;
        };
        // Opened last far to the right on a wider window (a phone turned), the menu is measured where it was.
        await page.setViewportSize({ width: 1280, height: 800 });
        const wide = await openAt(1100);
        await expect(demo.getByRole('menu')).toBeVisible();
        await expectMenuAtPoint(page, demo.getByRole('menu'), 1100, wide, theme);
        await page.keyboard.press('Escape');
        await page.setViewportSize({ width: 390, height: 800 });
        // Where NERV's card menu opens at 390 px: about 167 px from the right edge.
        const y = await openAt(223);
        const menu = demo.getByRole('menu');
        await expect(menu).toBeVisible();
        await expectMenuAtPoint(page, menu, 223, y, theme);
        const items = menu.getByRole('menuitem');
        // One line each: a label's text boxes all start at one height.
        const lines = await items.evaluateAll((list) =>
          list.map((i) => {
            const range = document.createRange();
            range.selectNodeContents(i);
            return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
          }),
        );
        expect(lines, theme).toEqual(lines.map(() => 1));
        // Inside the screen is the F-030-T01 test's; after this resize the reopened menu loses its place (B-029-T01).
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="menu-demo"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          theme,
        ).toEqual([]);
        expect(
          results.incomplete.map((v) => v.id),
          theme,
        ).not.toContain('color-contrast');
        await page.keyboard.press('Escape');
        await expect(menu).toBeHidden();
      });
  });

  test.describe('B-029-T01: a bx-menu reopened after the window narrows is placed inside the screen, left and top set, axe clean in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'menu');
        const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="menu-demo"]`);
        const area = demo.getByTestId('menu-area');
        const openAt = async (x: number) => {
          await area.scrollIntoViewIfNeeded();
          const areaBox = (await area.boundingBox())!;
          await contextMenuAt(area, x, areaBox.y + 5);
          return areaBox.y + 5;
        };
        await page.setViewportSize({ width: 1280, height: 800 });
        const wide = await openAt(1100);
        await expect(demo.getByRole('menu')).toBeVisible();
        await expectMenuAtPoint(page, demo.getByRole('menu'), 1100, wide, theme);
        await page.keyboard.press('Escape');
        await page.setViewportSize({ width: 390, height: 800 });
        const y = await openAt(223);
        const menu = demo.getByRole('menu');
        await expect(menu).toBeVisible();
        await expectMenuAtPoint(page, menu, 223, y, theme);
        const style = await menu.evaluate((m: HTMLElement) => [m.style.left, m.style.top]);
        expect(
          style.every((v) => /^\d+(\.\d+)?px$/.test(v)),
          `${theme}: ${style.join(' ')}`,
        ).toBe(true);
        const box = (await menu.boundingBox())!;
        expect(box.x, theme).toBeGreaterThanOrEqual(0);
        expect(box.y, theme).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, theme).toBeLessThanOrEqual(390);
        expect(box.y + box.height, theme).toBeLessThanOrEqual(800);
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="menu-demo"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          theme,
        ).toEqual([]);
        await page.keyboard.press('Escape');
        await expect(menu).toBeHidden();
      });
  });

  test('F-037-T01: bx-terminal shows the written output in its theme colours, echoes typed keys through the host, and passes axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'terminal');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="terminal"]`);
      const term = demo.locator('bx-terminal');
      await expect(term).toHaveAttribute('aria-label', `Relay shell (${theme})`);
      // xterm pauses drawing while its screen is off the viewport and draws on scroll-in: read it as a user sees it.
      await term.scrollIntoViewIfNeeded();
      await expect(term.locator('.xterm-rows')).toContainText('42 passed');
      await expect(demo.getByTestId('terminal-size')).toHaveText(/\d+ × \d+/);
      const bg = await term.evaluate((el) => {
        const probe = document.createElement('span');
        probe.style.color = 'var(--bx-terminal-bg)';
        el.append(probe);
        const want = getComputedStyle(probe).color;
        probe.remove();
        return {
          want,
          got: getComputedStyle(el.querySelector('.xterm-scrollable-element')!).backgroundColor,
        };
      });
      expect(bg.got, theme).toBe(bg.want);
      await term.locator('textarea').focus();
      await page.keyboard.type('ls');
      await expect(term.locator('.xterm-rows')).toContainText('relay@base:~$ ls');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="terminal"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('F-006-T11: bx-code-view loads Monaco on its button, colours code from its theme tokens in every theme light and dark, edits, diffs, and passes axe @one-theme', async ({
    page,
  }) => {
    // Monaco's stylesheet is linked by the first view on the page, once.
    const stylesheets: string[] = [];
    page.on('request', (r) => {
      if (r.url().endsWith('/monaco-editor.css')) stylesheets.push(r.url());
    });
    await openTheme(page, 'variant', 'code-view');
    const preview = page.locator('[data-testid="variant-preview"]');
    expect(stylesheets).toEqual([]);
    // The section loads only when its button is pressed; focus moves to its heading.
    await preview.getByRole('button', { name: /Load the code view/ }).click();
    await expect(preview.getByRole('heading', { name: 'Code view', exact: true })).toBeFocused();
    const demo = preview.locator('[data-testid="code-view"]');
    const [source, notes, change] = [0, 1, 2].map((i) => demo.locator('bx-code-view').nth(i));
    await expect(source).toHaveAttribute('aria-label', 'Relay source (variant)');
    await expect(source.getByRole('textbox', { name: 'Relay source (variant)' })).toHaveCount(1);
    // Tokenized: the keyword is a span of its own.
    await expect(source.locator('.view-line span span', { hasText: /^export$/ })).toHaveCount(1);
    // Editable: a typed line reaches the host and comes back as the code.
    await notes.locator('.view-lines').click();
    await page.keyboard.press('ControlOrMeta+End');
    await page.keyboard.type('- typed here');
    await expect(notes.locator('.view-lines')).toContainText('- typed here');
    // The diff names both sides and marks the change.
    await expect(
      change.getByRole('textbox', { name: 'Relay change (variant), before' }),
    ).toHaveCount(1);
    await expect(
      change.getByRole('textbox', { name: 'Relay change (variant), after' }),
    ).toHaveCount(1);
    await expect(change.locator('.char-insert, .line-insert').first()).toBeAttached();
    for (const theme of VARIANT_THEMES)
      for (const mode of MODES) {
        const at = `${theme}·${mode}`;
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        await expect(preview).toHaveAttribute('data-bx-theme', theme);
        await expect(preview).toHaveAttribute('data-bx-mode', mode);
        await preview.evaluate((el) =>
          Promise.all(
            el
              .getAnimations({ subtree: true })
              .filter((a) => a instanceof CSSTransition)
              .map((a) => a.finished.catch(() => undefined)),
          ),
        );
        // Background and a keyword in this theme's own tokens, not Monaco's page-wide theme.
        const colours = await source.evaluate((el) => {
          const probe = document.createElement('span');
          el.append(probe);
          const token = (t: string) => {
            probe.style.color = `var(${t})`;
            return getComputedStyle(probe).color;
          };
          const want = { bg: token('--bx-code-bg'), keyword: token('--bx-code-keyword') };
          probe.remove();
          const keyword = [...el.querySelectorAll<HTMLElement>('.view-line span span')].find(
            (s) => s.textContent === 'export',
          )!;
          return {
            want,
            got: {
              bg: getComputedStyle(el.querySelector('.monaco-editor')!).backgroundColor,
              keyword: getComputedStyle(keyword).color,
            },
          };
        });
        expect(colours.got, at).toEqual(colours.want);
        const results = await new AxeBuilder({ page })
          .include('[data-testid="variant-preview"] [data-testid="code-view"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map(
            (v) =>
              `${v.id}: ${v.nodes
                .map((n) => n.target.join(' '))
                .slice(0, 3)
                .join(' | ')}`,
          ),
          at,
        ).toEqual([]);
      }
    expect(stylesheets.length).toBe(1);
  });

  /** The variant preview alone in one theme and mode, its code views loaded. */
  async function openCodeViews(page: Page, theme: string, mode: string): Promise<Locator> {
    await openTheme(page, 'variant', 'code-view');
    await page.selectOption('#variant-theme', theme);
    await page.selectOption('#variant-mode', mode);
    const preview = page.locator('[data-testid="variant-preview"]');
    await expect(preview).toHaveAttribute('data-bx-mode', mode);
    await preview.getByRole('button', { name: /Load the code view/ }).click();
    const demo = preview.locator('[data-testid="code-view"]');
    await expect(demo.locator('.view-line').first()).toBeAttached();
    return demo;
  }

  for (const mode of MODES)
    test(`B-112-T01: every bracket of a file and of a diff takes a --bx-code-* colour, simple ${mode} @one-theme`, async ({
      page,
    }) => {
      const demo = await openCodeViews(page, 'simple', mode);
      for (const view of [
        demo.locator('bx-code-view').first(),
        demo.getByTestId('code-view-inline'),
      ]) {
        await view.scrollIntoViewIfNeeded();
        const wrong = () =>
          view.evaluate((el) => {
            const probe = document.createElement('span');
            el.append(probe);
            const tokens = ['fg', 'comment', 'keyword', 'string', 'number', 'type'].map((t) => {
              probe.style.color = `var(--bx-code-${t})`;
              return getComputedStyle(probe).color;
            });
            probe.remove();
            const spans = [...el.querySelectorAll('.view-line span span')].filter((s) =>
              /^[\s()[\]{}]*[()[\]{}][\s()[\]{}]*$/.test(s.textContent!.replace(/\u00a0/g, ' ')),
            );
            if (spans.length < 4) return [`only ${spans.length} brackets drawn`];
            return spans
              .map((s) => [s.textContent, getComputedStyle(s).color])
              .filter(([, colour]) => !tokens.includes(colour!));
          });
        // One with no partner too: Monaco would mark it red, in code that is only a part of a file.
        await view.evaluate((el) => {
          const lone = document.createElement('span');
          lone.innerHTML = '<span class="unexpected-closing-bracket">)</span>';
          el.querySelector('.view-line')!.append(lone);
        });
        // Monaco colours a text a moment after it draws it.
        await expect.poll(wrong).toEqual([]);
        await page.waitForTimeout(500);
        expect.soft(await wrong()).toEqual([]);
      }
    });

  test('B-112-T02: at 390 px the strip beside an inline diff is at most 10 px, long lines scroll inside it, the page never sideways @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const demo = await openCodeViews(page, 'simple', 'dark');
    const view = demo.getByTestId('code-view-inline');
    await view.scrollIntoViewIfNeeded();
    await expect(view.locator('.line-insert').first()).toBeAttached();
    const look = () =>
      view.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const editor = el.querySelector('.editor.modified')!.getBoundingClientRect();
        const bar = el.querySelector('.editor.modified .scrollbar.vertical');
        return {
          strip: Math.round(box.right - editor.right) + (bar?.getBoundingClientRect().width ?? 0),
          page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
    await expect.poll(async () => (await look()).strip).toBeLessThanOrEqual(10);
    expect((await look()).page).toBeLessThanOrEqual(0);
    // The long line's end is out of the view, and a sideways scroll in the view brings it in.
    const hidden = () =>
      view.evaluate((el) => {
        const code = el.querySelector('.editor.modified')!;
        const ends = [...code.querySelectorAll('.view-line > span')].map(
          (s) => s.getBoundingClientRect().right,
        );
        return Math.round(Math.max(...ends) - code.getBoundingClientRect().right);
      });
    expect(await hidden()).toBeGreaterThan(20);
    await view.locator('.editor.modified').hover();
    // Monaco takes one wheel event, however long, as one move of 50 px: twice as many as it needs, then the wait. Inside
    // the poll its growing pauses left a slow machine no time for the last one (B-112-T05).
    const events = 2 * Math.ceil((await hidden()) / 50);
    for (let i = 0; i < events; i++) await page.mouse.wheel(120, 0);
    await expect.poll(hidden).toBeLessThanOrEqual(0);
    expect((await look()).page).toBeLessThanOrEqual(0);
  });

  test('B-112-T02: both sides of a diff keep their names when its box gets narrow and wide again @one-theme', async ({
    page,
  }) => {
    const demo = await openCodeViews(page, 'simple', 'dark');
    for (const [view, label] of [
      [demo.locator('bx-code-view').nth(2), 'Relay change (variant)'],
      [demo.getByTestId('code-view-inline'), 'Relay change, inline (variant)'],
    ] as const) {
      await view.scrollIntoViewIfNeeded();
      // Monaco draws one column up to 900 px; the strip of change marks goes under 480 px.
      for (const width of ['950px', '850px', '400px', '850px', '950px']) {
        await view.evaluate((el, w) => ((el as HTMLElement).style.inlineSize = w), width);
        await page.waitForTimeout(400);
        // Monaco hides the side before in one column, but it keeps its name for when it shows again.
        for (const [side, name] of [
          ['original', 'before'],
          ['modified', 'after'],
        ])
          await expect(
            view.locator(`.editor.${side} [aria-label^="${label}, ${name}"]`),
            `${label} ${name} ${width}`,
          ).toHaveCount(1);
      }
    }
  });

  // B-129: what Monaco opens over the code: every ground, and every text on it.
  for (const mode of MODES)
    test(`B-129: the sticky line, the marks on equal words, the menu, the find field and the command list take the theme's colours, simple ${mode} @one-theme`, async ({
      page,
    }) => {
      const demo = await openCodeViews(page, 'simple', mode);
      const view = demo.locator('bx-code-view').nth(2);
      const after = view.locator('.editor.modified');
      await view.scrollIntoViewIfNeeded();
      await view.evaluate((el) => {
        (el as HTMLElement).style.inlineSize = '950px';
        (el as HTMLElement).style.blockSize = '64px';
      });
      await expect(view.locator('.monaco-diff-editor.side-by-side')).toHaveCount(1);

      /** Grounds of the wrong mode and texts under 4.5:1 in what `selector` finds, its shadow roots too. */
      const wrong = (selector: string) =>
        view.evaluate(
          (el, [selector, mode]) => {
            type Colour = [number, number, number, number];
            const canvas = document.createElement('canvas').getContext('2d', {
              willReadFrequently: true,
            })!;
            const read = (css: string): Colour => {
              canvas.clearRect(0, 0, 1, 1);
              canvas.fillStyle = css;
              canvas.fillRect(0, 0, 1, 1);
              const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
              return [r!, g!, b!, a! / 255];
            };
            const over = (top: Colour, under: Colour): Colour => [
              ...([0, 1, 2].map((i) => top[i]! * top[3] + under[i]! * (1 - top[3])) as [
                number,
                number,
                number,
              ]),
              1,
            ];
            const light = (c: Colour) => {
              const [r, g, b] = c.slice(0, 3).map((v) => {
                const s = v! / 255;
                return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
              });
              return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
            };
            const up = (e: Element): Element | null =>
              e.parentElement ?? (e.getRootNode() as ShadowRoot).host ?? null;
            const ground = (e: Element | null): Colour => {
              if (!e) return [255, 255, 255, 1];
              const own = read(getComputedStyle(e).backgroundColor);
              return own[3] === 1 ? own : over(own, ground(up(e)));
            };
            const deep = (root: ParentNode): Element[] =>
              [...root.querySelectorAll('*')].flatMap((e) => [
                e,
                ...(e.shadowRoot ? deep(e.shadowRoot) : []),
              ]);
            const roots = deep(el).filter(
              (e) => e.matches(selector) && e.getBoundingClientRect().height > 0,
            );
            if (!roots.length) return [`nothing drawn: ${selector}`];
            return roots.flatMap((root) =>
              [root, ...deep(root)].flatMap((e) => {
                const box = e.getBoundingClientRect();
                const style = getComputedStyle(e);
                if (box.width < 8 || box.height < 8 || style.visibility === 'hidden') return [];
                const under = ground(e);
                const name = `${e.tagName}.${e.getAttribute('class') ?? ''}`;
                const found: string[] = [];
                if (mode === 'dark' ? light(under) > 0.2 : light(under) < 0.35)
                  found.push(`${name}: ground ${under.slice(0, 3).map(Math.round)}`);
                const text =
                  e instanceof HTMLTextAreaElement || e instanceof HTMLInputElement
                    ? e.value
                    : [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
                // What cannot be used now may be paler.
                if (text && !e.closest('.disabled, [aria-disabled="true"]')) {
                  const [x, y] = [light(over(read(style.color), under)), light(under)];
                  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
                  if (ratio < 4.5) found.push(`${name}: text ${ratio.toFixed(2)}`);
                }
                return found;
              }),
            );
          },
          [selector, mode] as const,
        );

      // Scrolled inside the function, whose first line stays at the top.
      await after.locator('.view-line').first().hover();
      await page.mouse.wheel(0, 45);
      await expect(after.locator('.sticky-widget')).toContainText('retryDelay');
      expect.soft(await wrong('.sticky-widget'), 'sticky line').toEqual([]);

      await page.mouse.wheel(0, -200);
      await view.evaluate((el) => ((el as HTMLElement).style.blockSize = '400px'));
      const word = after.locator('.view-line span span', { hasText: /^\s*delay/ }).first();
      const at = async () => {
        const box = (await word.boundingBox())!;
        return [box.x + box.width / 2, box.y + box.height / 2] as const;
      };
      await word.scrollIntoViewIfNeeded(); // the view grew past the window's bottom edge
      await page.mouse.dblclick(...(await at()));
      const marks = after.locator('.selectionHighlight, .wordHighlightText');
      await expect(marks.first()).toBeAttached();
      // A mark is a line around the word; the code's own ground stays.
      const lineOnly = () =>
        after.evaluate((root) => {
          const probe = document.createElement('span');
          probe.style.color = 'var(--bx-code-muted)';
          root.append(probe);
          const muted = getComputedStyle(probe).color;
          probe.remove();
          return [...root.querySelectorAll('.selectionHighlight, .wordHighlightText')].map((el) => {
            const { borderTopWidth, borderTopColor, backgroundColor } = getComputedStyle(el);
            return borderTopWidth === '1px' &&
              borderTopColor === muted &&
              backgroundColor === 'rgba(0, 0, 0, 0)'
              ? 'line'
              : `${el.className}: ${borderTopWidth} ${borderTopColor}, ground ${backgroundColor}`;
          });
        });
      expect.soft(new Set(await lineOnly()), 'marks').toEqual(new Set(['line']));

      await page.mouse.click(...(await at()), { button: 'right' });
      await expect(view.locator('.monaco-menu')).toBeVisible();
      expect.soft(new Set(await lineOnly()), 'marks, the menu open').toEqual(new Set(['line']));
      expect.soft(await wrong('.monaco-menu'), 'menu').toEqual([]);
      const menuEdge = view
        .locator('.monaco-menu')
        .evaluate((el) => getComputedStyle(el).borderTopWidth);
      expect.soft(await menuEdge, "the menu's edge").toBe('1px');
      await page.keyboard.press('ArrowDown');
      expect.soft(await wrong('.monaco-menu'), 'menu, an entry chosen').toEqual([]);
      await page.keyboard.press('Escape');
      await expect(view.locator('.monaco-menu')).toHaveCount(0);

      // The marks' word is no longer chosen, so the click sets the cursor.
      await word.click();
      await expect(after.locator('.monaco-editor.focused')).toHaveCount(1);
      // Playwright's Desktop Chrome says it is on Windows, so Monaco listens to Ctrl on a Mac too.
      await page.keyboard.press('Control+f');
      await expect(after.locator('.find-widget.visible')).toBeVisible();
      await after.locator('.find-widget textarea').first().fill('delay');
      await after.locator('.find-widget').getByRole('checkbox').first().click();
      await after.locator('.find-widget').getByRole('checkbox').first().click();
      await page.waitForTimeout(300);
      expect.soft(await wrong('.find-widget'), 'find field').toEqual([]);
      await page.keyboard.press('Escape');

      await page.keyboard.press('F1');
      await expect(view.locator('.quick-input-widget .monaco-list-row').first()).toBeVisible();
      expect.soft(await wrong('.quick-input-widget'), 'command list').toEqual([]);
      await page.keyboard.press('Escape');

      // Typed into a text that cannot change: Monaco says so beside the cursor.
      await word.click();
      await page.keyboard.type('x');
      await expect(after.locator('.monaco-editor-overlaymessage')).toBeVisible();
      expect.soft(await wrong('.monaco-editor-overlaymessage'), 'message').toEqual([]);
    });

  for (const theme of ['simple', 'eva'])
    for (const mode of MODES)
      test(`B-129-T02: the cursor, the line of a found match and the chosen menu entry take the theme's colours, ${theme} ${mode} @one-theme`, async ({
        page,
      }) => {
        const demo = await openCodeViews(page, theme, mode);
        const notes = demo.locator('bx-code-view').nth(1);
        /** The colour a token has in the view. */
        const token = (name: string) =>
          notes.evaluate((el, name) => {
            const probe = document.createElement('span');
            probe.style.color = `var(${name})`;
            el.append(probe);
            const { color } = getComputedStyle(probe);
            probe.remove();
            return color;
          }, name);
        await notes.scrollIntoViewIfNeeded();
        await notes.locator('.view-line').first().click();
        const cursor = notes.locator('.cursors-layer .cursor').first();
        await expect(cursor).toBeAttached();
        // Monaco writes its own colour from its script.
        expect
          .soft(await cursor.evaluate((el) => getComputedStyle(el).backgroundColor), 'cursor')
          .toBe(await token('--bx-code-cursor'));

        await page.keyboard.press('Control+f');
        await expect(notes.locator('.find-widget.visible')).toBeVisible();
        await notes.locator('.find-widget textarea').first().fill('retries');
        await page.keyboard.press('Enter');
        const line = notes.locator('.rangeHighlight').first();
        await expect(line).toBeAttached();
        // The match has a line around it; a ground would take contrast from the code beside it.
        expect
          .soft(await line.evaluate((el) => getComputedStyle(el).backgroundColor), 'found line')
          .toBe('rgba(0, 0, 0, 0)');
        await page.keyboard.press('Escape');

        await notes.locator('.view-line').first().click({ button: 'right' });
        await expect(notes.locator('.monaco-menu')).toBeVisible();
        await page.keyboard.press('ArrowDown');
        const chosen = notes.locator('.monaco-menu .action-item.focused .action-menu-item');
        await expect(chosen).toHaveCount(1);
        const edge = await chosen.evaluate((el) => {
          const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(el);
          return `${outlineStyle} ${outlineWidth} ${outlineColor}`;
        });
        expect.soft(edge, 'chosen entry').toBe(`solid 1px ${await token('--bx-focus')}`);
      });

  for (const mode of MODES)
    test(`B-129: the edge between both texts of a diff, the hatching and the scroll thumb take the theme's colours, simple ${mode} @one-theme`, async ({
      page,
    }) => {
      const demo = await openCodeViews(page, 'simple', mode);
      const view = demo.locator('bx-code-view').nth(2);
      await view.scrollIntoViewIfNeeded();
      await view.evaluate((el) => ((el as HTMLElement).style.inlineSize = '950px'));
      await expect(view.locator('.monaco-diff-editor.side-by-side')).toHaveCount(1);
      for (const shown of [view, demo.getByTestId('code-view-inline')]) {
        const { got, want } = await shown.evaluate((el) => {
          const probe = document.createElement('span');
          el.querySelector('.monaco-diff-editor')!.append(probe);
          const colour = (value: string) => {
            probe.style.color = value;
            return getComputedStyle(probe).color;
          };
          const mix = (share: number) =>
            colour(`color-mix(in srgb, var(--bx-code-fg) ${share}%, transparent)`);
          const result = {
            got: {
              shadow: colour('var(--vscode-scrollbar-shadow)'),
              border: colour('var(--vscode-diffEditor-border)'),
              hatching: colour('var(--vscode-diffEditor-diagonalFill)'),
              thumb: colour('var(--vscode-scrollbarSlider-activeBackground)'),
            },
            want: {
              shadow: colour('transparent'),
              border: colour('var(--bx-border)'),
              hatching: mix(20),
              thumb: mix(40),
            },
          };
          probe.remove();
          return result;
        });
        expect(got).toEqual(want);
      }
      // What is drawn: no shadow colour, and the line between the texts.
      const edge = await view.evaluate((el) => {
        const { boxShadow, borderLeftColor, borderLeftWidth } = getComputedStyle(
          el.querySelector('.editor.modified')!,
        );
        return { boxShadow, borderLeftColor, borderLeftWidth };
      });
      expect(edge.boxShadow).toContain('rgba(0, 0, 0, 0)');
      expect(edge.borderLeftWidth).toBe('1px');
    });

  test('B-112-T03: a new file shows added lines only, a deleted file deleted lines only @one-theme', async ({
    page,
  }) => {
    const demo = await openCodeViews(page, 'simple', 'dark');
    const added = demo.getByTestId('code-view-new');
    await added.scrollIntoViewIfNeeded();
    await expect(added.locator('.view-overlays .line-insert')).toHaveCount(5);
    await expect(added.locator('.view-overlays .char-insert')).toHaveCount(5);
    await expect(added.locator('.line-delete, .char-delete, .gutter-delete')).toHaveCount(0);
    await expect(added.locator('.inline-deleted-margin-view-zone')).toHaveCount(0);
    const deleted = demo.getByTestId('code-view-deleted');
    await deleted.scrollIntoViewIfNeeded();
    await expect(deleted.locator('.view-overlays .line-delete')).toHaveCount(4);
    await expect(deleted.locator('.view-overlays .char-delete')).toHaveCount(4);
    await expect(deleted.locator('.view-lines').last()).toContainText('retryDelay');
    await expect(deleted.locator('.line-insert, .char-insert, .gutter-insert')).toHaveCount(0);
  });

  test.describe('B-118-T01: on Linux the empty last line keeps the colour of the other line numbers', () => {
    test.use({
      userAgent:
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    });

    test('a file and a diff ending with a newline have no dimmed last line number and pass axe in every theme @one-theme', async ({
      page,
    }) => {
      const demo = await openCodeViews(page, 'simple', 'dark');
      const preview = page.locator('[data-testid="variant-preview"]');
      const views = [
        demo.locator('bx-code-view').first(),
        demo.locator('bx-code-view').nth(2),
        demo.getByTestId('code-view-inline'),
      ];
      for (const theme of VARIANT_THEMES)
        for (const mode of MODES) {
          const at = `${theme}·${mode}`;
          await page.selectOption('#variant-theme', theme);
          await page.selectOption('#variant-mode', mode);
          await expect(preview).toHaveAttribute('data-bx-theme', theme);
          await expect(preview).toHaveAttribute('data-bx-mode', mode);
          for (const view of views) {
            await expect(view.locator('.line-numbers').first()).toBeAttached();
            await expect(view.locator('.line-numbers.dimmed-line-number'), at).toHaveCount(0);
            const lastColour = await view.evaluate((el) => {
              const probe = document.createElement('span');
              probe.style.color = 'var(--bx-code-muted)';
              el.append(probe);
              const want = getComputedStyle(probe).color;
              probe.remove();
              const numbers = [...el.querySelectorAll('.line-numbers')];
              const last = numbers.at(-1)!;
              return { want, got: getComputedStyle(last).color };
            });
            expect(lastColour.got, at).toBe(lastColour.want);
          }
          const results = await new AxeBuilder({ page })
            .include('[data-testid="variant-preview"] [data-testid="code-view"]')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' '))}`),
            at,
          ).toEqual([]);
        }
    });
  });

  /** Drags over the code from line `first` to line `last` of a side. */
  async function dragLines(page: Page, side: Locator, first: number, last: number): Promise<void> {
    const spot = (n: number) =>
      side.evaluate((el, line) => {
        const number = [...el.querySelectorAll('.margin .line-numbers')].find(
          (e) => e.textContent?.trim() === String(line),
        )!;
        const code = el.querySelector('.view-lines')!.getBoundingClientRect();
        const row = number.getBoundingClientRect();
        return { x: code.left, y: row.top + row.height / 2 };
      }, n);
    const from = await spot(first);
    const to = await spot(last);
    await page.mouse.move(from.x + 2, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x + 40, to.y, { steps: 4 });
    await page.mouse.up();
  }

  /** Whether the bar is inside the view, and how far it covers the selection. */
  const barPlace = (view: Locator) =>
    view.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const bar = el.querySelector('.bx-code-view-bar')!.getBoundingClientRect();
      const covers = [...el.querySelectorAll('.selected-text')].filter((s) => {
        const r = s.getBoundingClientRect();
        const code = s.closest('.editor-scrollable')!.getBoundingClientRect();
        const [top, bottom] = [Math.max(r.top, code.top), Math.min(r.bottom, code.bottom)];
        return Math.min(bar.bottom, bottom) - Math.max(bar.top, top) > 1;
      }).length;
      const inside =
        bar.top >= box.top - 1 &&
        bar.bottom <= box.bottom + 1 &&
        bar.left >= box.left - 1 &&
        bar.right <= box.right + 1;
      return { inside, covers };
    });

  test('F-096-T01: selected lines bring the bar beside them, inside the view and never over them: a file, an editable text and both layouts of a diff @one-theme', async ({
    page,
  }) => {
    const demo = await openCodeViews(page, 'simple', 'dark');
    const quoted = page.locator('[data-testid="variant-preview"]').getByTestId('code-view-quoted');
    const change = demo.locator('bx-code-view').nth(2);
    const inline = demo.getByTestId('code-view-inline');
    for (const [view, side, says] of [
      [demo.locator('bx-code-view').first(), '.monaco-editor', 'Quoted lines 2 to 3'],
      [demo.locator('bx-code-view').nth(1), '.monaco-editor', 'Quoted lines 2 to 3'],
      [change, '.editor.original', 'Quoted lines 2 to 3, before'],
      [change, '.editor.modified', 'Quoted lines 2 to 3, after'],
      [inline, '.editor.modified', 'Quoted lines 2 to 3, after'],
    ] as const) {
      await view.scrollIntoViewIfNeeded();
      if (view === change || view === inline)
        await expect(view.locator('.line-insert').first()).toBeAttached();
      await dragLines(page, view.locator(side).first(), 2, 3);
      const bar = view.getByRole('group', { name: 'Selected lines' });
      await expect(bar, says).toBeVisible();
      expect(await barPlace(view), says).toEqual({ inside: true, covers: 0 });
      await bar.getByRole('button', { name: 'Quote' }).click();
      await expect(quoted).toHaveText(says);
    }
  });

  test('F-096-T01: the bar goes over the lines when there is no room under them, and under the code when there is none at all; by keyboard and by touch @one-theme', async ({
    page,
  }) => {
    const demo = await openCodeViews(page, 'simple', 'dark');
    const view = demo.getByTestId('code-view-marked');
    await view.scrollIntoViewIfNeeded();
    await expect(view.locator('.bx-code-view-marked-number')).toHaveText('24');
    const bar = view.locator('.bx-code-view-bar');
    const numbers = async () => {
      const box = (await view.boundingBox())!;
      const seen: number[] = [];
      for (const n of await view.locator('.margin .line-numbers').all()) {
        const r = (await n.boundingBox())!;
        if (r.y >= box.y + 20 && r.y + r.height <= box.y + box.height)
          seen.push(Number(await n.textContent()));
      }
      return seen.sort((a, b) => a - b);
    };
    const seen = await numbers();
    await dragLines(page, view.locator('.monaco-editor').first(), seen.at(-2)!, seen.at(-1)!);
    await expect(bar).toBeVisible();
    expect(await barPlace(view), 'over').toEqual({ inside: true, covers: 0 });
    expect(await view.evaluate((el) => (el as HTMLElement).style.paddingBlockEnd)).toBe('');

    // All of it by keyboard: the bar stands under the code, and stays there while the code scrolls to its ends.
    await page.keyboard.press('ControlOrMeta+a');
    for (const key of ['', 'ControlOrMeta+ArrowDown', 'ControlOrMeta+ArrowUp']) {
      if (key) for (let i = 0; i < 30; i++) await page.keyboard.press(key);
      await page.waitForTimeout(100);
      expect(await barPlace(view), `under ${key}`).toEqual({ inside: true, covers: 0 });
    }
    // Tab reaches it, Escape goes back to the code with the lines still selected, and a second one lets them go.
    await page.keyboard.press('Tab');
    await expect(bar.getByRole('button', { name: 'Quote' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(view.getByRole('textbox')).toBeFocused();
    await expect(bar).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(bar).toHaveCount(0);
    expect(await view.evaluate((el) => (el as HTMLElement).style.paddingBlockEnd)).toBe('');
  });

  test('F-096-T01: the bar passes axe in every theme, light and dark @one-theme', async ({
    page,
  }) => {
    const demo = await openCodeViews(page, 'simple', 'dark');
    const preview = page.locator('[data-testid="variant-preview"]');
    const view = demo.locator('bx-code-view').first();
    await view.scrollIntoViewIfNeeded();
    await dragLines(page, view.locator('.monaco-editor').first(), 2, 3);
    await expect(view.locator('.bx-code-view-bar')).toBeVisible();
    for (const theme of VARIANT_THEMES)
      for (const mode of MODES) {
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        await expect(preview).toHaveAttribute('data-bx-theme', theme);
        await expect(preview).toHaveAttribute('data-bx-mode', mode);
        await page.waitForTimeout(250);
        const results = await new AxeBuilder({ page })
          .include('[data-testid="variant-preview"] .bx-code-view-bar')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' '))}`),
          `${theme} ${mode}`,
        ).toEqual([]);
      }
  });

  test.describe('F-096-T01: on a phone', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    test('a tap on a line number selects the line, one on another number extends to it @one-theme', async ({
      page,
    }) => {
      const demo = await openCodeViews(page, 'simple', 'dark');
      const view = demo.locator('bx-code-view').first();
      await view.scrollIntoViewIfNeeded();
      const number = (n: number) =>
        view.locator('.margin .line-numbers').filter({ hasText: new RegExp(`^${n}$`) });
      const quotes = async (says: string) => {
        await view.getByRole('button', { name: 'Quote' }).tap();
        await expect(
          page.locator('[data-testid="variant-preview"]').getByTestId('code-view-quoted'),
        ).toHaveText(says);
      };
      await number(3).tap();
      await quotes('Quoted lines 3 to 3');
      await number(5).tap();
      await quotes('Quoted lines 3 to 5');
      expect(await barPlace(view)).toEqual({ inside: true, covers: 0 });
      await number(4).tap();
      await quotes('Quoted lines 4 to 4');
    });
  });

  test('F-006-T30: bx-code-view opens at a line in a file and a diff, side by side and inline, marks it with --bx-code-cursor without taking focus, moves on a new line and keeps the reader scroll on the same one @one-theme', async ({
    page,
  }) => {
    const demo = await openCodeViews(page, 'simple', 'dark');
    const markedCentered = async (scope: Locator, what: string) => {
      await expect(scope.locator('.bx-code-view-marked-line'), what).toHaveCount(1);
      await expect
        .poll(
          () =>
            scope.evaluate((el) => {
              const box = el.getBoundingClientRect();
              const mark = el.querySelector('.bx-code-view-marked-line')?.getBoundingClientRect();
              return mark
                ? Math.abs(mark.top + mark.height / 2 - (box.top + box.height / 2))
                : Number.POSITIVE_INFINITY;
            }),
          { message: what },
        )
        .toBeLessThan(40);
    };
    const markedInView = async (scope: Locator, what: string) => {
      await expect(scope.locator('.bx-code-view-marked-line'), what).toHaveCount(1);
      await expect
        .poll(
          () =>
            scope.evaluate((el) => {
              const box = el.getBoundingClientRect();
              const mark = el.querySelector('.bx-code-view-marked-line')?.getBoundingClientRect();
              return !!mark && mark.top >= box.top - 1 && mark.bottom <= box.bottom + 1;
            }),
          { message: what },
        )
        .toBe(true);
    };

    // File: opened at line 24, centered, marked with --bx-code-cursor, announced, focus not taken.
    const file = demo.getByTestId('code-view-marked');
    await file.scrollIntoViewIfNeeded();
    await markedCentered(file.locator('.monaco-editor').first(), 'file initial');
    await expect(file.locator('.bx-code-view-marked-number')).toHaveText('24');
    await expect(file.getByRole('status')).toHaveText('Marked line 24');
    expect(await file.evaluate((el) => el.contains(document.activeElement))).toBe(false);
    const colour = await file.evaluate((el) => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--bx-code-cursor)';
      el.append(probe);
      const want = getComputedStyle(probe).color;
      probe.remove();
      const got = getComputedStyle(el.querySelector('.bx-code-view-marked-line')!).borderLeftColor;
      return { want, got };
    });
    expect(colour.got).toBe(colour.want);

    // Reader scrolls away; giving the same line again does not move the scroll back.
    await file.locator('.view-lines').hover();
    for (let i = 0; i < 12; i++) await page.mouse.wheel(0, -120);
    await expect(file.locator('.line-numbers', { hasText: /^1$/ })).toBeVisible();
    const sameBtn = demo.getByRole('button', { name: 'Line 24', exact: true });
    await sameBtn.click();
    await expect(sameBtn).toBeFocused();
    await page.waitForTimeout(150);
    await expect(file.locator('.line-numbers', { hasText: /^1$/ })).toBeVisible();

    // New value moves there without taking keyboard focus.
    const nextBtn = demo.getByRole('button', { name: 'Line 36', exact: true });
    await nextBtn.click();
    await expect(nextBtn).toBeFocused();
    await expect(file.locator('.bx-code-view-marked-number')).toHaveText('36');
    await markedInView(file.locator('.monaco-editor').first(), 'file line 36');
    await expect(file.getByRole('status')).toHaveText('Marked line 36');

    // Column mark and announcement.
    const colBtn = demo.getByRole('button', { name: 'Line 24, col 48', exact: true });
    await colBtn.click();
    await expect(colBtn).toBeFocused();
    await expect(file.locator('.bx-code-view-marked-number')).toHaveText('24');
    await expect(file.locator('.bx-code-view-marked-column')).toHaveCount(1);
    await expect(file.getByRole('status')).toHaveText('Marked line 24, column 48');

    // Past the end shows the last line.
    const endBtn = demo.getByRole('button', { name: 'Line 99', exact: true });
    await endBtn.click();
    await expect(endBtn).toBeFocused();
    await expect(file.locator('.bx-code-view-marked-number')).toHaveText('40');
    await markedInView(file.locator('.monaco-editor').first(), 'file clamped');
    await expect(file.getByRole('status')).toHaveText('Marked line 40');

    // Side-by-side diff: new side centered and marked; original side unmarked.
    const diffSide = demo.getByTestId('code-view-marked-diff');
    await diffSide.scrollIntoViewIfNeeded();
    await diffSide.evaluate((el) => ((el as HTMLElement).style.inlineSize = '950px'));
    await expect(diffSide.locator('.monaco-diff-editor.side-by-side')).toHaveCount(1);
    await expect(diffSide.locator('.editor.original .bx-code-view-marked-line')).toHaveCount(0);
    await markedCentered(diffSide.locator('.editor.modified'), 'side-by-side diff');
    await expect(diffSide.locator('.editor.modified .bx-code-view-marked-number')).toHaveText('24');
    await expect(diffSide.getByRole('status')).toHaveText('Marked line 24');
    expect(await diffSide.evaluate((el) => el.contains(document.activeElement))).toBe(false);

    // Inline diff: new side centered and marked even with deleted lines above it.
    const diffInline = demo.getByTestId('code-view-marked-diff-inline');
    await diffInline.scrollIntoViewIfNeeded();
    await expect(diffInline.locator('.monaco-diff-editor.side-by-side')).toHaveCount(0);
    await expect(diffInline.locator('.editor.original .bx-code-view-marked-line')).toHaveCount(0);
    await markedCentered(diffInline.locator('.editor.modified'), 'inline diff');
    await expect(diffInline.locator('.editor.modified .bx-code-view-marked-number')).toHaveText(
      '24',
    );
    await expect(diffInline.getByRole('status')).toHaveText('Marked line 24');
  });

  test('F-006-T30: at 390 px a marked file and inline diff keep the marked line in view with no horizontal page overflow and pass axe in every theme @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const demo = await openCodeViews(page, 'simple', 'dark');
    const preview = page.locator('[data-testid="variant-preview"]');
    const file = demo.getByTestId('code-view-marked');
    const diffInline = demo.getByTestId('code-view-marked-diff-inline');
    for (const [view, scope, name] of [
      [file, file.locator('.monaco-editor').first(), 'file 390'],
      [diffInline, diffInline.locator('.editor.modified'), 'inline diff 390'],
    ] as const) {
      await view.scrollIntoViewIfNeeded();
      await expect(scope.locator('.bx-code-view-marked-line'), name).toHaveCount(1);
      await expect(scope.locator('.bx-code-view-marked-number'), name).toHaveText('24');
      await expect
        .poll(
          () =>
            scope.evaluate((el) => {
              const box = el.getBoundingClientRect();
              const mark = el.querySelector('.bx-code-view-marked-line')?.getBoundingClientRect();
              return !!mark && mark.top >= box.top - 1 && mark.bottom <= box.bottom + 1;
            }),
          { message: name },
        )
        .toBe(true);
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    for (const theme of VARIANT_THEMES)
      for (const mode of MODES) {
        const at = `${theme}·${mode}`;
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        await expect(preview).toHaveAttribute('data-bx-theme', theme);
        await expect(preview).toHaveAttribute('data-bx-mode', mode);
        const colour = await file.evaluate((el) => {
          const probe = document.createElement('span');
          probe.style.color = 'var(--bx-code-cursor)';
          el.append(probe);
          const want = getComputedStyle(probe).color;
          probe.remove();
          const got = getComputedStyle(
            el.querySelector('.bx-code-view-marked-line')!,
          ).borderLeftColor;
          return { want, got };
        });
        expect(colour.got, at).toBe(colour.want);
        const results = await new AxeBuilder({ page })
          .include('[data-testid="variant-preview"] [data-testid="code-view"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' '))}`),
          at,
        ).toEqual([]);
      }
  });

  test('F-043-T02: bx-model-viewer draws STL, 3MF and GLB, orbits, zooms and resets by keys and pointer, shows a parse error, and passes axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'model-viewer');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="model-viewer"]`);
      const viewer = demo.locator('bx-model-viewer').first();
      const canvas = viewer.getByRole('img', { name: `Part preview (${theme})` });
      await canvas.scrollIntoViewIfNeeded();
      await expect(viewer).toHaveAttribute('aria-busy', 'false');
      await expect(viewer.getByRole('alert')).toHaveCount(0);
      // Keys on the focused picture (its focus ring in every shot): a turn and a zoom change the picture, 0 brings
      // the first view back.
      await canvas.focus();
      await page.keyboard.press('Shift');
      const home = await canvas.screenshot();
      await page.keyboard.press('ArrowLeft');
      expect((await canvas.screenshot()).equals(home), theme).toBe(false);
      await page.keyboard.press('+');
      await page.keyboard.press('0');
      expect((await canvas.screenshot()).equals(home), theme).toBe(true);
      // Pointer: a drag turns it, the Reset view button brings it back.
      const reset = viewer.getByRole('button', { name: 'Reset view' });
      await reset.click();
      const start = await canvas.screenshot();
      const box = (await canvas.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 20, { steps: 5 });
      await page.mouse.up();
      expect((await canvas.screenshot()).equals(start), theme).toBe(false);
      await reset.click();
      expect((await canvas.screenshot()).equals(start), theme).toBe(true);
      // The other formats draw too.
      for (const file of ['pyramid.3mf', 'tetra.glb']) {
        await page.selectOption(`#part-${theme}`, file);
        await expect(viewer).toHaveAttribute('aria-busy', 'false');
        await expect(viewer.getByRole('alert'), `${theme} ${file}`).toHaveCount(0);
        await expect.poll(async () => (await canvas.screenshot()).equals(start)).toBe(false);
      }
      await page.selectOption(`#part-${theme}`, 'bracket.stl');
      await expect(demo.locator('bx-model-viewer').nth(1).getByRole('alert')).toContainText(
        'broken.glb',
      );
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="model-viewer"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('F-037-T02: bx-window-layout snaps a dragged window to a neighbour, resizes a shared edge, moves by keyboard, and passes axe in every theme @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'window-layout');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="window-layout"]`);
      // The mouse works in the viewport: bring the demo into it first.
      await demo.scrollIntoViewIfNeeded();
      const area = (await demo.locator('.bx-wl-area').boundingBox())!;
      const win = (id: string) => demo.locator(`.bx-wl-window[data-window-id="${id}"]`);
      const box = async (id: string) => (await win(id).boundingBox())!;
      // Drag the shared edge between Build and the right column: all three follow it.
      const build = await box('build');
      await page.mouse.move(build.x + build.width - 2, build.y + build.height / 2);
      await page.mouse.down();
      await page.mouse.move(build.x + build.width - 62, build.y + build.height / 2, { steps: 4 });
      await page.mouse.up();
      const [b2, t2, n2] = [await box('build'), await box('tests'), await box('notes')];
      expect(Math.abs(b2.x + b2.width - t2.x), theme).toBeLessThan(1.5);
      expect(Math.abs(t2.x - n2.x), theme).toBeLessThan(1.5);
      expect(b2.width).toBeLessThan(build.width - 40);
      // Alt+1 tiles one column; Alt+3 two by two.
      await win('tests').focus();
      await page.keyboard.press('Alt+1');
      await expect
        .poll(async () => Math.round((await box('notes')).width))
        .toBe(Math.round(area.width));
      await page.keyboard.press('Alt+3');
      await expect
        .poll(async () => Math.round((await box('tests')).x - area.x))
        .toBe(Math.round(area.width / 2));
      // Alt+Shift+ArrowLeft on Build (left half) narrows it and Tests' left edge follows (they share it).
      await win('build').focus();
      await page.keyboard.press('Alt+Shift+ArrowLeft');
      await expect
        .poll(async () => Math.round((await box('build')).width))
        .toBe(Math.round(area.width / 2 - 16));
      const [b3, t3] = [await box('build'), await box('tests')];
      expect(Math.abs(b3.x + b3.width - t3.x)).toBeLessThan(1.5);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="window-layout"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('F-037-T02: at 320 px bx-window-layout shows one window under tabs, axe clean', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'window-layout');
    await page.setViewportSize({ width: 320, height: 800 });
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="window-layout"]');
    await expect(demo.getByRole('tab')).toHaveText(['Build log', 'Tests', 'Notes']);
    await expect(demo.locator('.bx-wl-window')).toHaveCount(0);
    await demo.getByRole('tab', { name: 'Tests' }).click();
    await expect(demo.getByText('42 passed, 1 failed')).toBeVisible();
    await expect(demo.getByText('npm run build · done in 4 s')).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="window-layout"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('F-058-T01: bx-timeline action rows: a fold of reads, the failed test open, Expand all and Collapse all, keyboard, axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'timeline');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="timeline-actions"]`,
      );
      const fold = demo.locator('bx-timeline-item[data-fold]');
      await expect(fold.locator('summary').first()).toContainText('read 3 files');
      await expect(fold.locator('details').first()).not.toHaveAttribute('open');
      const failed = demo.locator('bx-timeline-item[data-action-id="j8"]');
      await expect(failed.locator('.bx-tl-problem')).toHaveText('failed');
      await expect(failed.getByText('expected "4" to be "5"')).toBeVisible();
      await expect(
        demo.locator('bx-timeline-item[data-action-id="j12"] .bx-tl-kind'),
      ).toHaveAttribute('title', 'Pull request');
      // Keyboard: Enter on the fold's summary opens it.
      await fold.locator('summary').first().focus();
      await page.keyboard.press('Enter');
      await expect(demo.locator('bx-timeline-item[data-action-id="j3"]')).toBeVisible();
      await demo.getByRole('button', { name: 'Expand all' }).click();
      await expect(demo.locator('details:not([open])')).toHaveCount(0);
      await demo.getByRole('button', { name: 'Collapse all' }).click();
      await expect(demo.locator('details[open]')).toHaveCount(0);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="timeline-actions"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('F-058-T01: at 390 px the action rows wrap inside the page, axe clean', async ({ page }) => {
    await openTheme(page, 'base', 'timeline');
    await page.setViewportSize({ width: 390, height: 900 });
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-actions"]');
    await demo.getByRole('button', { name: 'Expand all' }).click();
    const fits = await demo.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.querySelectorAll('.bx-tl-row')].every(
        (r) => r.getBoundingClientRect().right <= box.right + 1,
      );
    });
    expect(fits).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="timeline-actions"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('B-111: an action row fills the timeline: a short one stays on one line, its time at the end @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'timeline');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="timeline-actions"]`,
      );
      const rows = await demo.evaluate((el) => {
        const end = el.querySelector('.bx-tl-list')!.getBoundingClientRect().right;
        return [...el.querySelectorAll('.bx-tl-list > bx-timeline-item')].map((row) => {
          const icon = row.querySelector('.bx-tl-kind')!.getBoundingClientRect();
          const time = row.querySelector('.bx-tl-time')!.getBoundingClientRect();
          return { gap: Math.round(end - time.right), sameLine: time.top < icon.bottom };
        });
      });
      expect(rows.length, theme).toBeGreaterThan(8);
      for (const row of rows) {
        expect(row.sameLine, theme).toBe(true);
        expect(row.gap, theme).toBeLessThanOrEqual(1);
      }
    }
  });

  test('F-058-T02: a live timeline follows its end, stops when scrolled up and jumps back; a tick opens its row; keyboard, axe @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'timeline');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="timeline-live"]`);
      const list = demo.locator('.bx-tl-list').first();
      const next = demo.getByRole('button', { name: 'Next action' });
      const fromEnd = () =>
        list.evaluate((el) => Math.round(el.scrollHeight - el.scrollTop - el.clientHeight));
      await expect.poll(fromEnd, theme).toBeLessThanOrEqual(1);
      expect(await list.evaluate((el) => el.scrollTop), theme).toBeGreaterThan(0);
      await next.click();
      await expect(demo.getByText('running', { exact: true })).toBeVisible();
      await expect.poll(fromEnd, theme).toBeLessThanOrEqual(1);

      // Scrolled up by hand, it stays; the button counts what is new and leads back.
      await list.hover();
      await page.mouse.wheel(0, -120);
      const latest = demo.getByRole('button', { name: /^Jump to latest/ });
      await expect(latest).toBeVisible();
      const kept = await list.evaluate((el) => el.scrollTop);
      await next.click();
      await next.click();
      await expect(latest).toHaveText(/Jump to latest \(1 new\)/);
      expect(await list.evaluate((el) => el.scrollTop), theme).toBe(kept);
      await latest.click();
      await expect(latest).toHaveCount(0);
      await expect.poll(fromEnd, theme).toBeLessThanOrEqual(1);

      // The strip is one tab stop; Enter on the failed tick opens its row and puts the focus there.
      const strip = demo.getByRole('group', { name: /^Actions/ });
      await strip.getByRole('button').last().focus();
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowRight');
      const picked = strip.locator('button:focus');
      await expect(picked).toHaveAttribute('data-state', 'danger');
      await page.keyboard.press('Enter');
      const failed = demo.locator('bx-timeline-item[data-action-id="l3"]');
      await expect(failed.locator('summary')).toBeFocused();
      await expect(failed.locator('details')).toHaveAttribute('open');
      await expect(failed.locator('summary')).toBeInViewport();

      // States differ in shape, not in colour alone.
      const heights = await strip
        .locator('button')
        .evaluateAll((els) =>
          Object.fromEntries(
            els.map((b) => [
              (b as HTMLElement).dataset['state'],
              Math.round(parseFloat(getComputedStyle(b, '::before').height)),
            ]),
          ),
        );
      expect(Object.keys(heights).sort(), theme).toEqual([
        'danger',
        'neutral',
        'ok',
        'running',
        'warn',
      ]);
      expect(new Set(Object.values(heights)).size, theme).toBe(5);

      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="timeline-live"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('F-058-T02: a row opened near the end stays put as actions arrive @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'timeline');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-live"]');
    const list = demo.locator('.bx-tl-list').first();
    const next = demo.getByRole('button', { name: 'Next action' });
    const row = demo.locator('bx-timeline-item[data-action-id="l9"]');
    await row.locator('summary').click();
    await expect(demo.getByRole('button', { name: 'Jump to latest' })).toBeVisible();
    const top = () => list.evaluate((el) => el.scrollTop);
    const kept = await top();
    await next.click();
    await next.click();
    await expect(demo.getByRole('button', { name: 'Jump to latest (1 new)' })).toBeVisible();
    expect(await top()).toBe(kept);
  });

  test('F-058-T02: a row the reader opened stays put when its details arrive late @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'timeline');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-live"]');
    const list = demo.locator('.bx-tl-list').first();
    await list.scrollIntoViewIfNeeded();
    // Its details come from the server: the row opens empty, so the end still shows.
    await page.addStyleTag({
      content: '.bx-tl-list details > :not(summary) { display: none; }',
    });
    const row = list.locator('bx-timeline-item').last();
    await row.locator('summary').click();
    await expect(row.locator('details')).toHaveAttribute('open');
    const latest = demo.getByRole('button', { name: 'Jump to latest' });
    await page.waitForTimeout(900);
    await expect(latest).toHaveCount(0);
    const top = () => row.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    const kept = await top();
    const late = () =>
      row.locator('details').evaluate((el) => {
        const text = document.createElement('div');
        text.style.cssText = 'display: block !important; block-size: 700px';
        el.append(text);
      });
    await late();
    await expect(latest).toBeVisible();
    expect(await top()).toBe(kept);
    // Back at the newest by their own choice, the reader follows again, whatever still arrives.
    await latest.click();
    await late();
    await expect
      .poll(() => list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight))
      .toBeLessThanOrEqual(1);
    await expect(latest).toHaveCount(0);
  });

  test('F-058-T02: a jump to the newest right after a scroll up goes on following @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'timeline');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-live"]');
    const list = demo.locator('.bx-tl-list').first();
    await list.hover();
    await page.mouse.wheel(0, -120);
    const latest = demo.getByRole('button', { name: 'Jump to latest' });
    await expect(latest).toBeVisible();
    // In the page itself: the jump, and an action while the list still scrolls.
    await demo.evaluate(async (el) => {
      el.querySelector<HTMLElement>('.bx-tl-latest button')!.click();
      await new Promise((done) => setTimeout(done, 80));
      [...el.querySelectorAll('button')].at(-1)!.click();
    });
    await page.waitForTimeout(900);
    await expect(latest).toHaveCount(0);
    expect(
      await list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight),
    ).toBeLessThanOrEqual(1);
  });

  test('F-058-T02: the way back to the newest action moves nothing on the page @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'timeline');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-live"]');
    const below = () =>
      demo.evaluate((el) => {
        const next = [...el.querySelectorAll('button')].at(-1)!;
        return Math.round(next.getBoundingClientRect().top - el.getBoundingClientRect().top);
      });
    const start = await below();
    await demo.locator('.bx-tl-list').first().hover();
    await page.mouse.wheel(0, -120);
    await expect(demo.getByRole('button', { name: 'Jump to latest' })).toBeVisible();
    expect(await below()).toBe(start);
  });

  test('F-058-T02: a list first drawn in a hidden tab shows its newest row once the tab opens @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'timeline');
    await page.addInitScript(() => {
      const hide = document.createElement('style');
      hide.id = 'hidden-tab';
      hide.textContent = '[data-testid="timeline-live"] bx-timeline { display: none; }';
      // Before the page draws anything: as soon as it has a head.
      const early = new MutationObserver(() => {
        if (!document.head) return;
        early.disconnect();
        document.head.append(hide);
      });
      early.observe(document, { childList: true, subtree: true });
    });
    await page.reload();
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-live"]');
    const list = demo.locator('.bx-tl-list').first();
    await expect(list).toBeHidden();
    await page.evaluate(() => document.getElementById('hidden-tab')!.remove());
    await expect(list).toBeVisible();
    await expect
      .poll(() => list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight))
      .toBeLessThanOrEqual(1);
  });

  test('F-058-T02: rows that grow with no new action keep the newest one in view @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'timeline');
    const list = page.locator('[data-testid="timeline-live"] .bx-tl-list').first();
    await list.scrollIntoViewIfNeeded();
    const short = () => list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight);
    await expect.poll(short).toBeLessThanOrEqual(1);
    const before = await list.evaluate((el) => el.scrollHeight);
    await page.addStyleTag({ content: '.bx-tl-list bx-timeline-item { min-block-size: 5rem; }' });
    await expect.poll(() => list.evaluate((el) => el.scrollHeight)).toBeGreaterThan(before + 100);
    await expect.poll(short).toBeLessThanOrEqual(1);
    // A narrower panel wraps the rows: the same.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(short).toBeLessThanOrEqual(1);
  });

  test('F-058-T02: every tick shows in forced colours (Windows high contrast) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'timeline');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-live"]');
    await page.emulateMedia({ forcedColors: 'active' });
    const marks = await demo.locator('.bx-tk-tick:not([data-state="running"])').evaluateAll((els) =>
      els.map((t) => {
        const probe = document.createElement('i');
        probe.style.color = t.matches('button') ? 'ButtonFace' : 'Canvas';
        t.parentElement!.append(probe);
        const behind = getComputedStyle(probe).color;
        probe.remove();
        return [getComputedStyle(t, '::before').backgroundColor, behind];
      }),
    );
    expect(marks.length).toBeGreaterThan(10);
    for (const [mark, behind] of marks) expect(mark).not.toBe(behind);
  });

  test('F-058-T02: at 390 px, with reduced motion, the live timeline jumps at once and the strip stays inside @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'timeline');
    await page.setViewportSize({ width: 390, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-live"]');
    const list = demo.locator('.bx-tl-list').first();
    // More ticks than fit even at their narrowest: still one line, its newest end in view.
    const strip = demo.getByRole('group', { name: /^Actions/ });
    await strip.evaluate((el) => (el.style.inlineSize = '48px'));
    await demo.getByRole('button', { name: 'Next action' }).click();
    await expect
      .poll(() => strip.evaluate((el) => Math.round(el.scrollWidth - el.scrollLeft - 48)))
      .toBeLessThanOrEqual(1);
    expect(await strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    // With room, the compact picture's ticks keep their full width.
    const small = demo.getByRole('img', {
      name: /^Coding job F-141-T03: 11 actions, 1 failed, 1 waiting, 1 running$/,
    });
    expect(
      await small.locator('[data-state]').evaluateAll((els) => els.map((t) => t.clientWidth)),
    ).toEqual(Array(10).fill(8));
    // Without it, they stay wide enough to tell apart: the oldest are cut, the newest stays.
    const crowded = await small.evaluate((el) => {
      el.style.inlineSize = '30px';
      const box = el.getBoundingClientRect();
      const ticks = [...el.querySelectorAll('[data-state]')].map((t) => t.getBoundingClientRect());
      return { width: ticks[0]!.width, last: Math.round(box.right - ticks.at(-1)!.right) };
    });
    expect(crowded).toEqual({ width: 5, last: 0 });
    await strip.evaluate((el) => (el.style.inlineSize = ''));

    await list.evaluate((el) => (el.scrollTop = 0));
    await demo.getByRole('button', { name: 'Jump to latest' }).click();
    expect(
      await list.evaluate((el) => Math.round(el.scrollHeight - el.scrollTop - el.clientHeight)),
    ).toBeLessThanOrEqual(1);
    expect(
      await demo.evaluate((el) =>
        [...el.querySelectorAll('bx-timeline-ticks')].every(
          (t) => t.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1,
        ),
      ),
    ).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });

  test('F-006-T12: bx-git-graph draws lanes with merge curves, scrolls a long history drawing only the rows in view, selects by keyboard, axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'git-graph');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="git-graph"]`);
      const list = demo.getByRole('listbox', { name: `Relay history (${theme})` });
      const first = list.getByRole('option').first();
      await expect(first).toContainText('Bump the relay to 0.250');
      await expect(first.locator('.bx-gg-chip')).toHaveText([/head\s*HEAD/, /branch\s*main/]);
      await expect(first).toHaveAttribute('aria-setsize', '1251');
      // A merge row curves out to a second lane.
      const merge = list.getByRole('option', { name: /Merge feature 250/ });
      expect(
        (await merge.locator('path').evaluateAll((ps) => ps.map((p) => p.getAttribute('d')))).join(
          ' ',
        ),
      ).toContain('C');
      expect(await list.getByRole('option').count()).toBeLessThan(40);
      await list.focus();
      await page.keyboard.press('End');
      await page.keyboard.press('Enter');
      await expect(
        page.locator(`section[data-bx-theme="${theme}"] [data-testid="git-selected"]`),
      ).not.toHaveText('selected: none');
      await expect(list.getByRole('option', { selected: true })).toContainText(
        'Start the relay project',
      );
      expect(await list.getByRole('option').count()).toBeLessThan(40);
      await page.keyboard.press('Home');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="git-graph"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('F-057-T01: bx-sparkline is a named image as wide as its box, the line in its tone, a gap at a missed sample; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'sparkline');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="sparklines"]`);
      const cpu = demo.getByRole('img', { name: 'CPU, last minute' });
      await expect(cpu).toBeVisible();
      const fits = await demo.evaluate((el) => {
        const svg = el.querySelector('bx-sparkline svg')!.getBoundingClientRect();
        return { width: svg.width - el.getBoundingClientRect().width, height: svg.height };
      });
      expect(Math.abs(fits.width)).toBeLessThan(1);
      expect(fits.height).toBe(24);
      // Two runs: the missed sample breaks the line.
      expect(
        (await cpu.locator('path.bx-sparkline-line').getAttribute('d'))!.match(/M/g),
      ).toHaveLength(2);
      const stroke = await cpu
        .locator('path.bx-sparkline-line')
        .evaluate((p) => getComputedStyle(p).stroke);
      expect(stroke).not.toBe('none');
      await expect(demo.locator('path.bx-sparkline-area')).toHaveCount(1);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="sparklines"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  // One test per theme: five themes in one test timed out at 120 s on CI run 50263520701 (as the other every-theme tests).
  for (const theme of THEMES)
    test(`theme switch (F-056-T03): every theme, auto, dark and light, only the accents a theme takes, set live on its target; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'theme-switch');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="theme-switch"]`);
      const target = demo.locator('.nested');
      await expect(target).toHaveAttribute('data-bx-theme', 'base');
      await demo.getByRole('combobox', { name: 'Theme' }).selectOption('eva');
      await expect(target).toHaveAttribute('data-bx-theme', 'eva');
      await demo.getByRole('combobox', { name: 'Accent' }).selectOption('mono');
      await expect(target).toHaveAttribute('data-bx-accent', 'mono');
      await demo.getByRole('combobox', { name: 'Theme' }).selectOption('plain');
      await expect(target).toHaveAttribute('data-bx-accent', 'blue');
      await expect(demo.getByRole('combobox', { name: 'Accent' }).locator('option')).toHaveText([
        'orange',
        'blue',
        'green',
        'violet',
        'ochre',
      ]);
      await demo.getByRole('combobox', { name: 'Mode' }).selectOption('light');
      await expect(target).toHaveAttribute('data-bx-mode', 'light');
      await page.emulateMedia({ colorScheme: 'dark' });
      await demo.getByRole('combobox', { name: 'Mode' }).selectOption('auto');
      await expect(target).toHaveAttribute('data-bx-mode', 'dark');
      await page.emulateMedia({ colorScheme: 'light' });
      await expect(target).toHaveAttribute('data-bx-mode', 'light');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="theme-switch"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    });

  test.describe('mock compare (F-052)', () => {
    const axeIn = async (page: Page, selectors: string[], theme: string) => {
      const builder = new AxeBuilder({ page });
      for (const selector of selectors) builder.include(selector);
      const results = await builder
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    };

    // B-051-T04: one test per theme, and the 320 px layout on its own, so each stays under half its budget on CI.
    for (const theme of LAYOUT_THEMES)
      test(`F-052-T01: mock pictures beside the built screenshot, captioned and dated, a match line in words, an empty slot; axe, in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'mock-compare');
        const at = `section[data-bx-theme="${theme}"]`;
        const demo = page.locator(`${at} [data-testid="mock-compare"]`);
        await expect(demo.getByText("Not yet: waits for the owner's acceptance")).toBeVisible();
        await expect(demo.locator('figure')).toHaveCount(3);
        await expect(demo.locator('figcaption').nth(0)).toHaveText(/relay-1440\.png\s*·\s*13 Dec/);
        await expect(demo.locator('figcaption time').nth(2)).toHaveAttribute(
          'datetime',
          '2026-12-14',
        );
        await expect(
          demo.getByRole('img', { name: /Screenshot of the built relay page/ }),
        ).toBeVisible();
        const empty = page.locator(`${at} [data-testid="mock-compare-empty"]`);
        await expect(empty.locator('figure')).toHaveCount(1);
        await expect(empty.getByText('No screenshot of the build yet')).toBeVisible();
        await expect(empty.getByRole('button')).toHaveCount(0);
        await axeIn(
          page,
          [`${at} [data-testid="mock-compare"]`, `${at} [data-testid="mock-compare-empty"]`],
          theme,
        );
      });

    test('F-052-T01: mock pictures wrap at 320 px with no page overflow', async ({ page }) => {
      await openTheme(page, 'base', 'mock-compare');
      await page.setViewportSize({ width: 320, height: 800 });
      const figures = page.locator('[data-testid="mock-compare"]').first().locator('figure');
      const first = (await figures.nth(0).boundingBox())!;
      const second = (await figures.nth(1).boundingBox())!;
      expect(second.y).toBeGreaterThan(first.y + first.height - 1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    // B-051-T04: one test per theme, so each stays under half its budget on CI.
    for (const theme of LAYOUT_THEMES)
      test(`F-052-T02: Over lays the screenshot on the chosen mock with a labelled fade slider, by keyboard and pointer; Beside comes back; axe, in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'mock-compare');
        const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="mock-compare"]`);
        const over = demo.getByRole('button', { name: 'Over' });
        await expect(over).toHaveAttribute('aria-pressed', 'false');
        await over.click();
        await expect(over).toHaveAttribute('aria-pressed', 'true');
        await expect(demo.locator('figure')).toHaveCount(1);
        const top = demo.locator('img.bx-mc-top');
        await expect(top).toHaveCSS('opacity', '0.5');
        const slider = demo.getByRole('slider', { name: 'Screenshot' });
        await slider.focus();
        await page.keyboard.press('ArrowRight');
        await expect(slider).toHaveAttribute('aria-valuetext', '55 %');
        await expect(top).toHaveCSS('opacity', '0.55');
        await page.keyboard.press('End');
        await expect(top).toHaveCSS('opacity', '1');
        await slider.fill('0');
        await expect(top).toHaveCSS('opacity', '0');
        await expect(demo.locator('figcaption')).toHaveText(
          /Built · F-9-T3.*0 % over\s*relay-1440\.png/s,
        );
        await demo.getByRole('combobox', { name: 'Mock' }).selectOption({ label: 'relay-390.png' });
        await expect(
          demo.getByRole('img', { name: /Mock of the relay page at 390 px/ }),
        ).toBeVisible();
        await axeIn(
          page,
          [`section[data-bx-theme="${theme}"] [data-testid="mock-compare"]`],
          theme,
        );
        await demo.getByRole('button', { name: 'Beside' }).click();
        await expect(demo.locator('figure')).toHaveCount(3);
      });
  });

  for (const theme of LAYOUT_THEMES)
    test(`copy block (F-047-T01): the copy button puts exactly the text on the clipboard and says Copied; long lines scroll inside at 320 px; axe in ${theme} @one-theme`, async ({
      page,
      context,
    }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      const text =
        'npm run check:fast && npm test && npm run build && npm run test:browser -- --grep calendar';
      await openTheme(page, theme, 'copy-block');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="copy-block"]`);
      await expect(demo.locator('pre')).toHaveText(text);
      await expect(demo.locator('pre')).toHaveCSS('white-space', 'pre');
      const status = demo.getByRole('status');
      await expect(status).toHaveText('');
      await demo.getByRole('button', { name: `Copy the commands (${theme})` }).click();
      await expect(status).toHaveText('Copied');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="copy-block"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await page.setViewportSize({ width: 320, height: 800 });
      const pre = demo.locator('pre').first();
      expect(await pre.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
      await pre.focus();
      // B-081-T01: on a loaded runner Chromium drops the first arrow key's scroll after the resize (the keydown
      // reaches the focused pre, unprevented, and nothing scrolls); a second press scrolls. Press until it scrolls.
      await expect(async () => {
        await page.keyboard.press('ArrowRight');
        expect(await pre.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      }).toPass({ timeout: 15_000 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

  test('icon buttons name themselves on hover and focus, toggle by keyboard, keep a 24 px target and stay when disabled (F-006-T14) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'icon-buttons');
      const bar = page.locator(`section[data-bx-theme="${theme}"] [data-testid="icon-buttons"]`);
      await expect(bar.locator('bx-icon-button')).toHaveCount(9);
      const first = bar.locator('bx-icon-button button').first();
      await first.focus();
      // The tooltip follows keyboard focus (a key-up on the button), not focus by script (F-033-T39).
      await page.keyboard.press('Shift');
      const tip = bar.locator('bx-icon-button [role="tooltip"]').first();
      await expect(tip).toBeVisible();
      await expect(tip).toHaveText('Collapse all');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="icon-buttons"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
    }

    await openTheme(page, 'eva', 'icon-buttons');
    const bar = page.locator('section[data-bx-theme="eva"] [data-testid="icon-buttons"]');
    const lines = bar.getByRole('button', { name: 'Dependency lines' });
    await expect(lines).toHaveAttribute('aria-pressed', 'false');
    await lines.focus();
    await page.keyboard.press('Space');
    await expect(lines).toHaveAttribute('aria-pressed', 'true');
    expect(await lines.evaluate((el) => getComputedStyle(el, '::after').content)).not.toBe('none');
    const box = await lines.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(24);
    expect(box!.height).toBeGreaterThanOrEqual(24);

    const done = bar.getByRole('switch', { name: 'Show done' });
    await done.focus();
    await page.keyboard.press('Enter');
    await expect(done).toHaveAttribute('aria-checked', 'true');

    const chain = bar.getByRole('button', { name: 'Chain' });
    await expect(chain).toHaveAttribute('aria-disabled', 'true');
    await chain.focus();
    await expect(chain).toBeFocused();
  });

  test('live-view demo renders in every theme, keeps DOM nodes on unchanged updates, and patches single values @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'live-view-helper');
      await expect(
        page.locator(`section[data-bx-theme="${theme}"] [data-testid="live-demo"]`),
      ).toBeVisible();
    }

    await openTheme(page, 'eva', 'live-view-helper');
    const demo = page.locator('section[data-bx-theme="eva"] [data-testid="live-demo"]');
    const details = demo.locator('details').first();
    await details.locator('summary').click();
    await expect(details).toHaveAttribute('open', '');

    await demo.getByRole('button', { name: 'Replay unchanged' }).click();
    await expect(demo.locator('[data-testid="live-mutations"]')).toHaveText('0');
    await expect(details).toHaveAttribute('open', '');

    await demo.getByRole('button', { name: 'Tick one value' }).click();
    await expect(demo.locator('[data-testid="live-mutations"]')).toHaveText('1');
    await expect(details).toHaveAttribute('open', '');
  });

  test('F-006-T16: a first-column icon opens the row panel, is named, and passes axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="table-panel-demo"]`,
      );
      const open = demo.getByRole('button', { name: 'Relay' });
      await expect(open).toHaveAttribute('aria-expanded', 'false');
      await open.click();
      await expect(open).toHaveAttribute('aria-expanded', 'true');
      await expect(demo.locator('[data-testid="bx-dt-panel"]')).toContainText('relay');
      await expect(demo.getByRole('button', { name: 'Antenna' })).toHaveCount(0);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="table-panel-demo"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await open.click();
      await expect(demo.locator('[data-testid="bx-dt-panel"]')).toHaveCount(0);
    }
  });

  test.describe('F-044-T06, F-044-T07: icon heads with a tooltip, centred marks and a selected row, English and Italian', () => {
    for (const width of [1440, 320])
      for (const theme of THEMES)
        test(`in ${theme} at ${width} px @one-theme`, async ({ page }) => {
          await openTheme(page, theme, 'filter-bar-and-data-table');
          await page.setViewportSize({ width, height: 900 });
          const scope = `section[data-bx-theme="${theme}"] [data-testid="table-icon-demo"]`;
          const demo = page.locator(scope);
          const table = demo.locator('bx-data-table').first();
          // F-044-T06: the head is the icon alone, named by its label, described by its hint.
          const rules = table.getByRole('button', { name: 'Keep the rules working' });
          await expect(rules).toHaveAccessibleDescription(/still catch what they should/);
          const tip = table.locator('thead th').nth(1).locator('.bx-data-table-head-tip');
          await expect(tip).toBeHidden();
          await rules.hover();
          await expect(tip).toBeVisible();
          await expect(tip).toContainText('Keep the rules working');
          await page.keyboard.press('Escape');
          await expect(tip).toBeHidden();
          await page.mouse.move(0, 0);
          await expect(tip).toBeHidden();
          await rules.focus();
          await expect(tip).toBeVisible();
          await page.keyboard.press('Escape');
          await expect(tip).toBeHidden();
          const ciHead = table.locator('thead th').nth(2).locator('.bx-data-table-hint-head');
          await ciHead.focus();
          await expect(ciHead.locator('.bx-data-table-head-tip')).toBeVisible();
          await expect(ciHead.locator('.bx-data-table-head-tip')).toContainText(
            'The last run on main',
          );
          // Mark columns centred: the mark's centre is the cell's centre.
          for (const i of [1, 2]) {
            const td = table.locator('tbody tr').first().locator('td').nth(i);
            const [cell, mark] = [
              (await td.boundingBox())!,
              (await td.locator('.bx-data-table-mark').boundingBox())!,
            ];
            expect(Math.abs(cell.x + cell.width / 2 - (mark.x + mark.width / 2))).toBeLessThan(2);
          }
          // F-044-T07: no row selected by default; a click selects one, sorting keeps it.
          const row = (name: string) => table.locator('tbody tr', { hasText: name });
          await expect(table.locator('tbody tr[aria-current]')).toHaveCount(0);
          await table.getByRole('button', { name: 'Antenna' }).click();
          await expect(row('Antenna')).toHaveAttribute('aria-current', 'true');
          await expect(row('Relay')).not.toHaveAttribute('aria-current');
          await table.getByRole('button', { name: 'Project' }).click();
          await expect(table.locator('tbody tr').first()).toHaveAttribute('aria-current', 'true');
          await table.getByRole('button', { name: 'Project' }).click();
          await table.getByRole('button', { name: 'Project' }).click();
          // The selected row's start bar keeps 3:1 against the table, its fill differs from the other rows.
          const look = await row('Antenna')
            .locator('td')
            .first()
            .evaluate((td) => {
              const ctx = document.createElement('canvas').getContext('2d')!;
              const px = (c: string) => {
                ctx.clearRect(0, 0, 1, 1);
                ctx.fillStyle = c;
                ctx.fillRect(0, 0, 1, 1);
                return [...ctx.getImageData(0, 0, 1, 1).data];
              };
              const lum = ([r, g, b]: number[]) =>
                [r!, g!, b!]
                  .map((v) => v / 255)
                  .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
                  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
              const shadow = getComputedStyle(td).boxShadow;
              const bar = shadow.match(/rgba?\([^)]*\)|color\([^)]*\)/)![0];
              const table = getComputedStyle(td.closest('table')!).backgroundColor;
              const [hi, lo] = [lum(px(bar)), lum(px(table))].sort((a, b) => b - a);
              const other = td.closest('tbody')!.querySelector('tr:not([aria-current]) td')!;
              return {
                ratio: (hi! + 0.05) / (lo! + 0.05),
                fill: getComputedStyle(td).backgroundColor,
                otherFill: getComputedStyle(other).backgroundColor,
              };
            });
          expect(look.ratio).toBeGreaterThanOrEqual(3);
          expect(look.fill).not.toBe(look.otherFill);
          // Italian: the head named in Italian, Antenna selected by the host.
          const italian = demo.locator('bx-data-table[lang="it"]');
          await expect(italian.getByRole('button', { name: 'Regole funzionanti' })).toBeVisible();
          await expect(italian.locator('tbody tr', { hasText: 'Antenna' })).toHaveAttribute(
            'aria-current',
            'true',
          );
          const results = await new AxeBuilder({ page })
            .include(scope)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
            .analyze();
          expect(results.violations.map((v) => v.id)).toEqual([]);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
        });
  });

  // B-122 (the owner of 𖣂 NERV, 2026-12-23): an edge with gaps was read as a dashed state.
  test("a step card's edge has no gaps, and each area pattern is its own, in every theme, mode and mono (B-122) @one-theme", async ({
    page,
  }) => {
    await openTheme(page, 'variant', 'step-card-five-sizes');
    const cards = page.locator(
      '[data-testid="variant-preview"] [data-testid="step-card-edges"] .bx-sc',
    );
    await expect(cards).toHaveCount(6);
    const looks = THEME_COMBINATIONS.filter(
      ({ theme, accent }) => accent === VARIANT_DEFAULTS[theme].accent || accent === 'mono',
    );
    for (const { theme, mode, accent } of looks) {
      const at = `${theme}·${mode}·${accent}`;
      await page.selectOption('#variant-theme', theme);
      await page.selectOption('#variant-mode', mode);
      await page.selectOption('#variant-accent', accent);
      await expect(cards.first()).toBeVisible();
      const edges: string[][] = [];
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded();
        const box = (await card.boundingBox())!;
        // The edge without its rounded ends, pixel by pixel, and the card beside it.
        const clip = { x: Math.round(box.x), y: Math.round(box.y) + 14, width: 12, height: 24 };
        const png = (await page.screenshot({ clip, scale: 'css' })).toString('base64');
        edges.push(
          await page.evaluate(async (data) => {
            const img = new Image();
            img.src = `data:image/png;base64,${data}`;
            await img.decode();
            const g = Object.assign(document.createElement('canvas'), {
              width: 12,
              height: 24,
            }).getContext('2d')!;
            g.drawImage(img, 0, 0);
            const at = (x: number, y: number) => [...g.getImageData(x, y, 1, 1).data].slice(0, 3);
            const card = at(10, 12);
            const far = (c: number[]) => Math.max(...c.map((v, i) => Math.abs(v - card[i]!)));
            const out: string[] = [];
            for (let y = 0; y < 24; y++)
              for (let x = 1; x < 7; x++) out.push(far(at(x, y)) < 24 ? 'gap' : String(at(x, y)));
            return out;
          }, png),
        );
      }
      expect(
        edges.map((e) => e.filter((c) => c === 'gap').length),
        at,
      ).toEqual([0, 0, 0, 0, 0, 0]);
      // Each differs from each other in a tenth of its pixels at least.
      const same = edges.flatMap((a, i) =>
        edges.slice(i + 1).flatMap((b, j) => {
          const share = a.filter((c, k) => c !== b[k]).length / a.length;
          return share < 0.1 ? [`${i} and ${i + 1 + j}: ${share.toFixed(2)}`] : [];
        }),
      );
      expect(same, at).toEqual([]);
      const widths = await cards.evaluateAll((els) =>
        els.map((el) => getComputedStyle(el).borderInlineStartWidth),
      );
      expect(new Set(widths), at).toEqual(new Set(['8px']));
    }
  });

  test('F-044-T08, F-044-T09: a word with an icon in a status colour, and its reason on hover and focus, in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const scope = `section[data-bx-theme="${theme}"] [data-testid="table-runs-demo"]`;
      const demo = page.locator(scope);
      await demo.scrollIntoViewIfNeeded();
      const looks = await demo.locator('.bx-data-table-text-cell bx-icon').evaluateAll((icons) => {
        const ctx = document.createElement('canvas').getContext('2d')!;
        const lum = (c: string) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = c;
          ctx.fillRect(0, 0, 1, 1);
          return [...ctx.getImageData(0, 0, 1, 1).data]
            .slice(0, 3)
            .map((v) => v / 255)
            .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
        };
        return icons.map((icon) => {
          const table = getComputedStyle(icon.closest('table')!).backgroundColor;
          const [hi, lo] = [lum(getComputedStyle(icon).color), lum(table)].sort((a, b) => b - a);
          const word = icon.parentElement!.getBoundingClientRect();
          // The word stands on the line of its row, not on the icon's.
          const bottom = (el: Element) => {
            const text = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent!.trim())!;
            const range = document.createRange();
            range.selectNodeContents(text);
            return range.getBoundingClientRect().bottom;
          };
          const line = Math.abs(
            bottom(icon.parentElement!) - bottom(icon.closest('tr')!.cells[0]!),
          );
          return {
            onLine: line < 1,
            tone: icon.getAttribute('data-tone')!,
            enough: (hi! + 0.05) / (lo! + 0.05) >= 3,
            oneLine: word.height < 2 * icon.getBoundingClientRect().height,
          };
        });
      });
      expect(looks).toEqual(
        ['accent', 'ok', 'muted', 'danger', 'warn'].map((tone) => ({
          tone,
          onLine: true,
          enough: true,
          oneLine: true,
        })),
      );
      // The last row's tip is not cut by the table's scroll box, and stays inside the window.
      const cell = demo.locator('.bx-data-table-text-cell[tabindex]').last();
      const tip = demo.locator('.bx-data-table-tip');
      const inside = () =>
        tip.evaluate((t) => {
          const r = t.getBoundingClientRect();
          const at = (x: number, y: number) => document.elementFromPoint(x, y) === t;
          return (
            r.left >= 0 &&
            r.right <= innerWidth &&
            r.bottom <= innerHeight &&
            at(r.left + 4, r.top + r.height / 2) &&
            at(r.right - 4, r.bottom - 4)
          );
        });
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await cell.scrollIntoViewIfNeeded();
        await cell.focus();
        await expect(tip).toHaveText('Stopped by the owner before its tests ran.');
        expect(await inside()).toBe(true);
        // It moves along with its cell.
        await page.evaluate(() => scrollBy(0, 40));
        await expect
          .poll(async () => {
            const [c, t] = [(await cell.boundingBox())!, (await tip.boundingBox())!];
            return Math.min(Math.abs(t.y - c.y - c.height), Math.abs(c.y - t.y - t.height)) < 2;
          })
          .toBe(true);
        await page.keyboard.press('Escape');
        await expect(tip).toHaveCount(0);
        await cell.blur();
        await cell.hover();
        await expect(tip).toBeVisible();
        await tip.hover();
        await expect(tip).toBeVisible();
        const results = await new AxeBuilder({ page })
          .include(scope)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
        await page.mouse.move(0, 0);
        await expect(tip).toHaveCount(0);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    }
  });

  test('F-044-T01, F-044-T02, F-003-T08: area cells keep 3:1 against the table, and a sort value sorts dates by day, in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="table-panel-demo"]`,
      );
      await expect(demo.locator('.bx-data-table-area-square')).toHaveCount(2);
      // The square's border against the colour behind the cell, each CSS colour read through a canvas pixel.
      const ratios = await demo.locator('.bx-data-table-area-square').evaluateAll((squares) => {
        const ctx = document.createElement('canvas').getContext('2d')!;
        const px = (c: string) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = c;
          ctx.fillRect(0, 0, 1, 1);
          return [...ctx.getImageData(0, 0, 1, 1).data];
        };
        const lum = ([r, g, b]: number[]) =>
          [r!, g!, b!]
            .map((v) => v / 255)
            .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
        return squares.map((sq) => {
          let el: Element | null = sq.closest('td');
          let bg = 'rgba(0, 0, 0, 0)';
          while (el && /rgba\(.*,\s*0\)$|transparent/.test(bg)) {
            bg = getComputedStyle(el).backgroundColor;
            el = el.parentElement;
          }
          const [hi, lo] = [lum(px(getComputedStyle(sq).borderTopColor)), lum(px(bg))].sort(
            (a, b) => b - a,
          );
          return (hi! + 0.05) / (lo! + 0.05);
        });
      });
      for (const r of ratios) expect(r).toBeGreaterThanOrEqual(3);
      // F-044-T02: Mast's square takes a colour token, not a slot: it resolves to that token's colour.
      const mast = await demo
        .locator('.bx-data-table-area-square')
        .nth(1)
        .evaluate((sq) => {
          const probe = document.createElement('span');
          probe.style.color = 'var(--bx-warn)';
          sq.parentElement!.append(probe);
          const want = getComputedStyle(probe).color;
          probe.remove();
          return { got: getComputedStyle(sq).backgroundColor, want };
        });
      expect(mast.got).toBe(mast.want);
      await expect(demo.locator('tbody tr').first()).toContainText('Radio');
      const checked = demo.getByRole('button', { name: 'Checked' });
      await checked.click();
      const names = () =>
        demo
          .locator('tbody tr td:nth-child(2)')
          .evaluateAll((tds) => tds.map((td) => td.textContent!.trim()));
      await expect.poll(names).toEqual(['Mast', 'Radio']);
      await checked.click();
      await expect.poll(names).toEqual(['Radio', 'Mast']);
      await checked.click();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="table-panel-demo"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  // B-084-T13: one theme per page; the four together took 120 s of their 120 on CI (run 51148721645).
  const fits320 = async (page: Page) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const widths = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth,
      window: window.innerWidth,
    }));
    expect(widths.page).toBeLessThanOrEqual(widths.window);
  };
  for (const theme of LAYOUT_THEMES) {
    test(`F-003-T09: group rows fold the rows under them by keyboard, Collapse all and Expand all, axe and 320 px in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="table-group-demo"]`,
      );
      const names = () =>
        demo
          .locator('tbody tr td:first-child')
          .evaluateAll((tds) => tds.map((td) => td.textContent!.trim()));
      await expect.poll(names).toEqual(['Build', 'Web', 'Core', 'Run', 'Ops']);
      const build = demo.getByRole('button', { name: 'Build', exact: true });
      await expect(build).toHaveAttribute('aria-expanded', 'true');
      await build.focus();
      await page.keyboard.press('Enter');
      await expect(build).toHaveAttribute('aria-expanded', 'false');
      await expect.poll(names).toEqual(['Build', 'Run', 'Ops']);
      await page.keyboard.press('Space');
      await expect.poll(names).toEqual(['Build', 'Web', 'Core', 'Run', 'Ops']);
      await demo.getByRole('button', { name: 'Collapse all' }).click();
      await expect.poll(names).toEqual(['Build', 'Run']);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="table-group-demo"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await demo.getByRole('button', { name: 'Expand all' }).click();
      await expect.poll(names).toEqual(['Build', 'Web', 'Core', 'Run', 'Ops']);
      await fits320(page);
    });

    test(`B-071-T01: a subtotal row with an empty first cell names its fold from a column or groupLabel; axe and 320 px in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const selector = `section[data-bx-theme="${theme}"] [data-testid="table-group-label-demo"]`;
      const axe = () =>
        new AxeBuilder({ page })
          .include(selector)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
      const demo = page.locator(selector);
      await expect(demo.getByRole('button', { name: 'Build', exact: true })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      const run = demo.getByRole('button', { name: 'Run subtotal', exact: true });
      await run.click();
      await expect(run).toHaveAttribute('aria-expanded', 'false');
      expect((await axe()).violations.map((v) => v.id)).toEqual([]);
      await run.click();
      await fits320(page);
      expect((await axe()).violations.map((v) => v.id)).toEqual([]);
    });
  }

  for (const theme of THEMES)
    test(`F-044-T03: meter cells keep 3:1 between bar and track, sort by value, and at 320 px the bar shrinks before the number wraps; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="table-group-demo"]`,
      );
      const meters = demo.locator('tbody bx-meter');
      await expect(meters).toHaveCount(5);
      await expect(meters.first()).toHaveAttribute('aria-label', 'Build: 3 of 7 done');
      const ratios = await meters.evaluateAll((els) => {
        const ctx = document.createElement('canvas').getContext('2d')!;
        const px = (c: string) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = c;
          ctx.fillRect(0, 0, 1, 1);
          return [...ctx.getImageData(0, 0, 1, 1).data];
        };
        const lum = ([r, g, b]: number[]) =>
          [r!, g!, b!]
            .map((v) => v / 255)
            .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
        return els.map((m) => {
          const fill = getComputedStyle(
            m.shadowRoot?.querySelector('.bx-meter-fill') ?? m.querySelector('.bx-meter-fill')!,
          ).backgroundColor;
          const [hi, lo] = [lum(px(fill)), lum(px(getComputedStyle(m).backgroundColor))].sort(
            (a, b) => b - a,
          );
          return (hi! + 0.05) / (lo! + 0.05);
        });
      });
      for (const r of ratios) expect(r).toBeGreaterThanOrEqual(3);
      const names = () =>
        demo
          .locator('tbody tr td:first-child')
          .evaluateAll((tds) => tds.map((td) => td.textContent!.trim()));
      await demo.getByRole('button', { name: 'Done' }).click();
      await expect.poll(names).toEqual(['Build', 'Core', 'Web', 'Run', 'Ops']);
      await demo.getByRole('button', { name: 'Done' }).click();
      await demo.getByRole('button', { name: 'Done' }).click();
      await page.setViewportSize({ width: 320, height: 800 });
      const sizes = await demo.locator('.bx-data-table-meter-cell').evaluateAll((cells) =>
        cells.map((c) => {
          const num = c.querySelector('.bx-data-table-meter-number') as HTMLElement;
          return {
            bar: (c.querySelector('bx-meter') as HTMLElement).getBoundingClientRect().width,
            lines:
              num.getBoundingClientRect().height < 2 * parseFloat(getComputedStyle(num).fontSize)
                ? 1
                : 2,
          };
        }),
      );
      for (const s of sizes) {
        expect(s.lines).toBe(1);
        expect(s.bar).toBeGreaterThanOrEqual(24);
      }
      const results = await new AxeBuilder({ page })
        .include('[data-testid="table-group-demo"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });

  test('B-011-T01: the hints of columns past a narrow table box stay inside it; the page does not widen', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'filter-bar-and-data-table');
    await page.setViewportSize({ width: 390, height: 800 });
    const scroll = page
      .locator('[data-testid=table-demo] bx-data-table .bx-data-table-scroll')
      .first();
    await expect(scroll.locator('th .bx-data-table-sr-only')).toHaveCount(2);
    // Widen the table past the window, so its hinted columns lie past the box, as NERV's many-column Summary at 390 px.
    await scroll.evaluate(
      (el) => ((el.querySelector('table') as HTMLElement).style.minInlineSize = '900px'),
    );
    expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    const widths = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth,
      window: window.innerWidth,
    }));
    expect(widths.page).toBeLessThanOrEqual(widths.window);
  });

  test('B-048-T01: eleven chart series have eleven different tone and pattern pairs in the legend and the chart, axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'charts');
      const chart = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="stacked-eleven"]`,
      );
      // Each legend swatch: its fill colour and the pattern path drawn over it.
      const legend = chart.locator('.bx-chart-frame-legend svg.bx-chart-frame-swatch');
      // The sample is drawn after its section: reading at once finds none.
      await expect(legend).toHaveCount(11, { timeout: 30_000 });
      const pairs = await legend.evaluateAll((swatches) =>
        swatches.map((sw) => {
          const fill = getComputedStyle(sw.querySelector('rect')!).fill;
          const ref = sw.querySelector('[fill^="url("]')?.getAttribute('fill')?.slice(5, -1);
          const mark = ref
            ? document.getElementById(ref)?.querySelector('path')?.getAttribute('d')
            : '';
          return `${fill}|${mark ?? ''}`;
        }),
      );
      expect(new Set(pairs).size).toBe(11);
      // The chart draws the seventh series with a pattern; the first has none.
      expect(await chart.locator('svg defs pattern').count()).toBeGreaterThanOrEqual(10);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="stacked-eleven"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test('F-081-T01: a line chart with a missing point breaks its line there, draws no marker and says No data in the table; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'charts');
      const selector = `section[data-bx-theme="${theme}"] [data-testid="line-chart-gap"]`;
      const chart = page.locator(selector);
      const d = await chart.locator('path.bx-chart-line').getAttribute('d');
      expect(d?.match(/M/g)?.length, theme).toBe(2);
      await expect(chart.locator('g.bx-chart-datum')).toHaveCount(4);
      const cells = await chart
        .locator('table.bx-chart-frame-data-table tbody td')
        .evaluateAll((list) => list.map((c) => c.textContent?.trim()));
      expect(cells, theme).toContain('No data');
      const results = await new AxeBuilder({ page })
        .include(selector)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  // B-084-T05: one test and one page per theme. With all five themes on the page every action took about 0.5 s and
  // every axe run about 7 s on CI, so the last theme at 320 px met the 120 s limit.
  test.describe('F-051-T01: bx-toolbar keeps its groups on one row apart by a separator, wraps whole groups at 390 and 320 px, moves by arrows, Home and End; axe', () => {
    // Per group: the distinct rows of its direct children (1 = the group is on one line), its middle, its separator width.
    const layout = (toolbar: Locator) =>
      toolbar.locator('bx-toolbar-group').evaluateAll((groups) =>
        groups.map((g) => {
          const tops: number[] = [];
          for (const c of g.children) {
            const r = c.getBoundingClientRect();
            const mid = r.top + r.height / 2;
            if (!tops.some((t) => Math.abs(t - mid) < 6)) tops.push(mid);
          }
          const style = getComputedStyle(g);
          const kids = [...g.children].map((c) => c.getBoundingClientRect().width);
          // The width the group needs on one line: wider than the toolbar, it may split.
          const need =
            kids.reduce((a, b) => a + b, 0) +
            parseFloat(style.columnGap) * (kids.length - 1) +
            parseFloat(style.paddingInlineStart) +
            parseFloat(style.borderInlineStartWidth);
          return {
            lines: tops.length,
            tooWide: need > g.parentElement!.getBoundingClientRect().width,
            mid: g.getBoundingClientRect().top + g.getBoundingClientRect().height / 2,
            separator: parseFloat(getComputedStyle(g).borderInlineStartWidth),
          };
        }),
      );
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'toolbar');
        for (const width of [1440, 390, 320]) {
          await page.setViewportSize({ width, height: 900 });
          const toolbar = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="toolbar-demo"]`,
          );
          await expect(toolbar).toHaveAttribute('role', 'toolbar');
          const groups = await layout(toolbar);
          expect(groups.length).toBe(4);
          // A group never splits unless it alone is wider than the toolbar (the filters at 320 and 390 px).
          for (const g of groups) if (!g.tooWide) expect(g.lines, `${theme} ${width}`).toBe(1);
          if (width === 1440) expect(groups.every((g) => !g.tooWide)).toBe(true);
          expect(groups.slice(1).every((g) => g.separator >= 1)).toBe(true);
          const rows = groups.reduce<number[]>(
            (acc, g) => (acc.some((m) => Math.abs(m - g.mid) < 6) ? acc : [...acc, g.mid]),
            [],
          ).length;
          if (width === 1440) expect(rows).toBe(1);
          else expect(rows).toBeGreaterThan(1);
          // A label sits beside its control, not above it.
          const beside = await toolbar.locator('bx-toolbar-group > label').evaluateAll((labels) =>
            labels.map((l) => {
              const control = l.querySelector('select, input')!.getBoundingClientRect();
              const text = document.createRange();
              text.selectNodeContents(l.firstChild!);
              const t = text.getBoundingClientRect();
              return t.right <= control.left && t.bottom > control.top && t.top < control.bottom;
            }),
          );
          expect(beside).toEqual([true, true]);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          ).toBe(true);
          if (width !== 1440) continue;
          const first = toolbar.getByRole('button', { name: 'Graph' });
          await first.focus();
          await page.keyboard.press('ArrowRight');
          await expect(first).toHaveAttribute('tabindex', '-1');
          await page.keyboard.press('End');
          await expect(toolbar.getByRole('button', { name: 'Commit' })).toBeFocused();
          await page.keyboard.press('Home');
          await expect(first).toBeFocused();
          await page.keyboard.press('ArrowLeft');
          await expect(toolbar.getByRole('button', { name: 'Commit' })).toBeFocused();
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="toolbar-demo"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
            .analyze();
          expect(results.violations.map((v) => v.id)).toEqual([]);
        }
      });

    // The whole page also held the variant preview when its width was checked above.
    test('the variant preview makes no page scroll sideways at 1440, 390 and 320 px @one-theme', async ({
      page,
    }) => {
      await openTheme(page, 'variant');
      await allDrawn(page); // half drawn, the page is wider or narrower for a moment
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          `${width}`,
        ).toBe(true);
      }
    });
  });

  for (const theme of LAYOUT_THEMES)
    test(`toolbar overflow (F-006-T22): one row at 390 px, ⋯ opens a popover under it at the inline end, Escape or a click outside closes it; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 900 });
      await openTheme(page, theme, 'toolbar');
      const toolbar = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="toolbar-overflow"]`,
      );
      await toolbar.scrollIntoViewIfNeeded();
      const more = toolbar.getByRole('button', { name: 'More tools' });
      const tops = await toolbar
        .locator(':scope > bx-toolbar-group, :scope > bx-toolbar-overflow')
        .evaluateAll((all) =>
          all.map((g) => {
            const r = g.getBoundingClientRect();
            return r.top + r.height / 2;
          }),
        );
      // One row: every part's middle on one line.
      for (const t of tops) expect(Math.abs(t - tops[0]!), theme).toBeLessThan(6);
      await expect(more).toHaveAttribute('aria-expanded', 'false');
      await more.click();
      await expect(more).toHaveAttribute('aria-expanded', 'true');
      const pop = toolbar.locator('.bx-tb-pop');
      await expect(pop).toBeVisible();
      const b = (await more.boundingBox())!;
      const p = (await pop.boundingBox())!;
      expect(p.y).toBeGreaterThanOrEqual(b.y + b.height - 1);
      expect(Math.abs(p.x + p.width - (b.x + b.width))).toBeLessThanOrEqual(1);
      expect(p.x).toBeGreaterThanOrEqual(0);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="toolbar-overflow"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await pop.getByRole('button', { name: 'Stack all' }).focus();
      await page.keyboard.press('Escape');
      await expect(pop).toBeHidden();
      await expect(more).toBeFocused();
      await more.click();
      await page.mouse.click(2, 2);
      await expect(pop).toBeHidden();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

  test.describe('B-046-T01: short table cells stay on one line and only the wrap column wraps, at 1440 and 390 px, axe in every theme', () => {
    // Distinct text line bottoms per cell: 1 means the cell's text sits on one line.
    const lines = (demo: Locator) =>
      demo.locator('tbody tr').evaluateAll((trs) =>
        trs.map((tr) =>
          [...tr.querySelectorAll('td')].map((td) => {
            const bottoms: number[] = [];
            const walk = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
            while (walk.nextNode()) {
              if (!walk.currentNode.textContent!.trim()) continue;
              if ((walk.currentNode.parentElement as HTMLElement).closest('.bx-data-table-sr-only'))
                continue;
              const range = document.createRange();
              range.selectNodeContents(walk.currentNode);
              for (const r of range.getClientRects())
                if (!bottoms.some((b) => Math.abs(b - r.bottom) < 3)) bottoms.push(r.bottom);
            }
            return bottoms.length;
          }),
        ),
      );
    for (const width of [1440, 390])
      for (const theme of LAYOUT_THEMES)
        test(`in ${theme} at ${width} px @one-theme`, async ({ page }) => {
          await openTheme(page, theme, 'filter-bar-and-data-table');
          await page.setViewportSize({ width, height: 900 });
          const demo = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="table-records-demo"]`,
          );
          const counts = await lines(demo);
          expect(counts.length).toBe(3);
          // Columns: #, ID, Title (wrap), Steps, Updated, State, Actions.
          for (const row of counts)
            for (const [i, n] of row.entries())
              if (i !== 2) expect(n, `${theme} ${width} col ${i}`).toBe(1);
          if (width === 1440) {
            // The title column takes the remaining width: wider than every other column together.
            const widths = await demo
              .locator('thead th')
              .evaluateAll((ths) => ths.map((th) => th.getBoundingClientRect().width));
            expect(widths[2]!).toBeGreaterThan(widths.reduce((a, b) => a + b, 0) - widths[2]!);
          } else {
            // At 390 px the table scrolls sideways inside its box instead of breaking short cells.
            const scroll = demo.locator('.bx-data-table-scroll');
            expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
            expect(
              await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
            ).toBe(true);
          }
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="table-records-demo"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
            .analyze();
          expect(results.violations.map((v) => v.id)).toEqual([]);
        });
  });

  test('F-003-T12: the emphasis column draws bolder in the main text colour, the muted column in muted text, in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const cells = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="table-records-demo"] tbody tr:first-child td`,
      );
      // Columns: #, ID, Title (emphasis), Steps, Updated (muted), State, Actions.
      const style = await cells.evaluateAll((tds) =>
        tds.map((td) => {
          const s = getComputedStyle(td);
          return { weight: Number(s.fontWeight), color: s.color };
        }),
      );
      const probe = await cells.nth(0).evaluate((td) => {
        const span = document.createElement('span');
        td.append(span);
        span.style.color = 'var(--bx-text)';
        const text = getComputedStyle(span).color;
        span.style.color = 'var(--bx-text-muted)';
        const muted = getComputedStyle(span).color;
        span.remove();
        return { text, muted };
      });
      expect(style[2]!.weight, theme).toBeGreaterThan(style[1]!.weight);
      expect(style[2]!.color, theme).toBe(probe.text);
      expect(style[4]!.color, theme).toBe(probe.muted);
      expect(probe.muted, theme).not.toBe(probe.text);
    }
  });

  test('B-047-T01: the order column is the default sort and a third click on another header returns to it, in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="table-records-demo"]`,
      );
      const ids = () =>
        demo
          .locator('tbody tr td:nth-child(2)')
          .evaluateAll((tds) => tds.map((td) => td.textContent!.trim()));
      const rank = demo.locator('thead th').first();
      const updated = demo.locator('thead th', { hasText: 'Updated' });
      await expect(rank).toHaveAttribute('aria-sort', 'ascending');
      await expect.poll(ids).toEqual(['🛰 F-141', '🛰 B-012', '🛰 F-090']);
      await updated.getByRole('button').click();
      await expect(updated).toHaveAttribute('aria-sort', 'ascending');
      await expect(rank).toHaveAttribute('aria-sort', 'none');
      await expect.poll(ids).toEqual(['🛰 B-012', '🛰 F-141', '🛰 F-090']);
      await updated.getByRole('button').click();
      await expect.poll(ids).toEqual(['🛰 F-090', '🛰 F-141', '🛰 B-012']);
      await updated.getByRole('button').click();
      await expect(updated).toHaveAttribute('aria-sort', 'none');
      await expect(rank).toHaveAttribute('aria-sort', 'ascending');
      await expect.poll(ids).toEqual(['🛰 F-141', '🛰 B-012', '🛰 F-090']);
      await rank.getByRole('button').click();
      await expect(rank).toHaveAttribute('aria-sort', 'descending');
      await expect.poll(ids).toEqual(['🛰 F-090', '🛰 B-012', '🛰 F-141']);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="table-records-demo"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await rank.getByRole('button').click();
    }
  });

  test('B-009: a data table wider than a 320 px phone scrolls from the keyboard and passes axe @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'filter-bar-and-data-table');
    await page.setViewportSize({ width: 320, height: 800 });
    const scroll = page
      .locator('[data-testid=table-demo] bx-data-table .bx-data-table-scroll')
      .first();
    // Narrow the table's box so it is wider than its box, as on NERV's Summary at 390 px.
    await scroll.evaluate((el) => ((el.parentElement as HTMLElement).style.inlineSize = '160px'));
    const wider = await scroll.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(wider, 'the demo table is wider than its box').toBe(true);
    // The region is in the Tab order (Chromium would make a scroller focusable on its own only when it holds no
    // focusable content; Safari never does): Shift+Tab from the first sort button reaches it.
    await scroll.locator('thead button').first().focus();
    await page.keyboard.press('Shift+Tab');
    await expect(scroll).toBeFocused();
    // B-081-T01: the first arrow key's scroll can be dropped on a loaded runner, as in the copy block test.
    await expect(async () => {
      await page.keyboard.press('ArrowRight');
      expect(await scroll.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    }).toPass({ timeout: 15_000 });
    const results = await new AxeBuilder({ page })
      .include('[data-testid=table-demo] bx-data-table')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  // B-084-T31: one theme a page: with every theme on it one test took 80 to 110 of its 120 s. The variant preview has
  // its own page. The 320 px checks of a component's test run on its section alone (B-084-T30).
  for (const theme of [...THEMES, 'variant'])
    test(`the page in ${theme} fits 320, 390 and 1440 px without horizontal scroll @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme);
      await allDrawn(page); // half drawn, the page is wider or narrower for a moment
      for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${width} px`).toBeLessThanOrEqual(0);
      }
    });

  // B-016-T01: emulated encapsulation keeps a component's styles in, not a host's global styles out; NERV's global
  // .panel framed bx-tabs' panel (NERV B-291). Every class inside a Bricks template carries the bx- prefix.
  test('B-016-T01: a host page rule on a generic class name (.panel, .tab, .row, .head and the like) reaches no part of a Bricks component', async ({
    page,
  }) => {
    await openAll(page);
    const generic = ['panel', 'tab', 'row', 'head', 'title', 'body', 'label', 'item', 'actions'];
    await page.addStyleTag({
      content: `${generic.map((n) => `.${n}`).join(', ')} { border: 7px solid rgb(255, 0, 0) !important; }`,
    });
    const reached = await page.evaluate(() => {
      // An element drawn by a Bricks template carries the _ngcontent- attribute of a bx- host's _nghost- attribute.
      const hosts = new Map<string, string>();
      for (const el of document.querySelectorAll('*'))
        for (const a of el.getAttributeNames())
          if (a.startsWith('_nghost-') && el.localName.startsWith('bx-'))
            hosts.set(a.slice('_nghost-'.length), el.localName);
      const out = new Set<string>();
      for (const el of document.querySelectorAll('*')) {
        const scope = el.getAttributeNames().find((a) => a.startsWith('_ngcontent-'));
        const host = scope && hosts.get(scope.slice('_ngcontent-'.length));
        if (!host) continue;
        for (const c of el.classList) if (!c.startsWith('bx-')) out.add(`${host} .${c}`);
        const s = getComputedStyle(el);
        if (s.borderTopWidth === '7px' && s.borderTopColor === 'rgb(255, 0, 0)')
          out.add(`${host} ${el.localName}: hostile border`);
      }
      return [...out].sort();
    });
    expect(reached).toEqual([]);
  });
  test('a theme nested inside another takes its own tokens, and nothing leaks either way', async ({
    page,
  }) => {
    const read = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => {
          const s = getComputedStyle(el);
          return {
            bg: s.backgroundColor,
            fg: s.color,
            card: s.getPropertyValue('--bx-card-bg').trim(),
          };
        });
    await openTheme(page, 'base', 'card');
    const base = await read('section[data-bx-theme="base"] > cat-card-section > bx-card .bx-card');
    await openTheme(page, 'eva', 'charts,card');
    const nested = page.locator('[data-testid="nested-theme"]');
    await expect(nested).toHaveAttribute('data-bx-theme', 'base');
    const inner = await read('[data-testid="nested-theme"] bx-card .bx-card');
    // The card section is its own lazily loaded component since B-020, so its cards sit inside its host.
    const outer = await read('section[data-bx-theme="eva"] > cat-card-section > bx-card .bx-card');
    expect(inner.bg).toBe(base.bg);
    expect(inner.fg).toBe(base.fg);
    expect(inner.card).toBe('#ffffff');
    expect(outer.bg).not.toBe(base.bg);
    expect(outer.card).toBe('#0d0d12');
    const results = await new AxeBuilder({ page })
      .include('[data-testid="nested-theme"]')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('layout: columns stack on a phone and widen from the md breakpoint, gaps follow the spacing scale @one-theme', async ({
    page,
  }) => {
    const columns = (theme: string) =>
      page
        .locator(`section[data-bx-theme="${theme}"] [data-testid="layout-columns"]`)
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'layout');
      await page.setViewportSize({ width: BREAKPOINTS.md - 1, height: 800 });
      expect(await columns(theme), theme).toBe(1);
      await page.setViewportSize({ width: BREAKPOINTS.md, height: 800 });
      expect(await columns(theme), theme).toBe(3);
    }
    await openTheme(page, 'base', 'layout');
    const gap = await page
      .locator('section[data-bx-theme="base"] [data-testid="layout-stack"]')
      .evaluate((el) => getComputedStyle(el).rowGap);
    expect(gap).toBe('16px');
  });

  test('layout: a safe area keeps at least its minimum padding and reads the inset tokens', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'layout');
    const area = page.locator('section[data-bx-theme="base"] [data-testid="layout-safe-area"]');
    const read = await area.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft],
        top: s.getPropertyValue('--bx-safe-top').trim(),
      };
    });
    expect(read.padding).toEqual(['12px', '12px', '12px', '12px']);
    expect(read.top).not.toBe('');
  });

  test('icons: every icon in every theme is inline, in currentColor, and named or hidden @one-theme', async ({
    page,
  }) => {
    for (const theme of [...THEMES, 'variant']) {
      await openTheme(page, theme);
      await allDrawn(page);
      const icons = page.locator('[data-testid="icons"] bx-icon');
      await expect(icons).toHaveCount(ICON_NAMES.length + 1);
      const problems = await page.locator('bx-icon svg').evaluateAll((svgs) =>
        svgs.flatMap((svg) => {
          const out: string[] = [];
          const named = svg.getAttribute('role') === 'img' && !!svg.getAttribute('aria-label');
          if (!named && svg.getAttribute('aria-hidden') !== 'true')
            out.push('neither named nor hidden');
          if (getComputedStyle(svg).stroke !== getComputedStyle(svg.parentElement!).color)
            out.push('stroke is not currentColor');
          if (svg.querySelector('use, image, foreignObject')) out.push('external reference');
          return out;
        }),
      );
      expect(problems, theme).toEqual([]);
    }
  });

  test('loads nothing from another origin: no icon font, no CDN', async ({ page, baseURL }) => {
    await openAll(page);
    const foreign: string[] = [];
    page.on('request', (r) => {
      if (new URL(r.url()).origin !== new URL(baseURL!).origin) foreign.push(r.url());
    });
    await page.reload();
    await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
    expect(foreign).toEqual([]);
  });

  test('every component token resolves in every theme @one-theme', async ({ page }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'semantic-tokens');
      const missing = await page
        .locator(`section[data-bx-theme="${theme}"]`)
        .evaluate(
          (el, tokens) =>
            tokens.filter((t) => getComputedStyle(el).getPropertyValue(t).trim() === ''),
          [...COMPONENT_TOKENS],
        );
      expect(missing, theme).toEqual([]);
    }
  });

  test("scrollbars under a host wrapper with no theme (B-050-T01): thin and hidden until hovered or focused, then the host's muted colour; nothing else of the foundations", async ({
    page,
  }) => {
    await openTheme(page, 'base', 'layout');
    await page.evaluate(() => {
      document.body.removeAttribute('data-bx-theme');
      const host = document.createElement('div');
      host.setAttribute('data-bx-host', '');
      host.setAttribute('data-testid', 'host-probe');
      host.style.cssText =
        '--bx-text-muted: rgb(1, 2, 3); --bx-text: rgb(4, 5, 6); color-scheme: dark';
      const area = document.createElement('div');
      area.setAttribute('data-testid', 'host-scroll');
      area.tabIndex = 0;
      area.style.cssText = 'block-size: 60px; overflow: auto';
      area.textContent = 'Scrolled text. '.repeat(200);
      host.append(area);
      const plain = document.createElement('div');
      plain.setAttribute('data-testid', 'plain-probe');
      document.body.prepend(host, plain);
    });
    const area = page.locator('[data-testid="host-scroll"]');
    const bar = () =>
      area.evaluate((el) => {
        const s = getComputedStyle(el);
        return { width: s.scrollbarWidth, color: s.scrollbarColor };
      });
    // The host sits at the top of the page: away is well below it.
    const away = () => page.mouse.move(0, 400);
    const hidden = 'rgba(0, 0, 0, 0) rgba(0, 0, 0, 0)';
    await away();
    expect(await bar()).toEqual({ width: 'thin', color: hidden });
    await area.hover();
    await expect.poll(async () => (await bar()).color).toMatch(/^rgb\(1, 2, 3\)/);
    await away();
    await area.focus();
    await expect.poll(async () => (await bar()).color).toMatch(/^rgb\(1, 2, 3\)/);
    await area.blur();
    expect((await bar()).color).toBe(hidden);
    // The hook brings no font, colour or background of its own.
    const look = (id: string) =>
      page.locator(`[data-testid="${id}"]`).evaluate((el) => {
        const s = getComputedStyle(el);
        return { font: s.fontFamily, background: s.backgroundColor, color: s.color };
      });
    const plain = await look('plain-probe');
    expect({ ...(await look('host-probe')), color: plain.color }).toEqual(plain);
    await page.emulateMedia({ forcedColors: 'active' });
    expect((await bar()).color).toBe('auto');
  });

  test('no control is drawn in light colours in a dark theme (B-037-T01) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'variant');
    await allDrawn(page);
    const preview = page.locator('[data-testid="variant-preview"]');
    await page.selectOption('#variant-mode', 'dark');
    for (const theme of THEMES) {
      await page.selectOption('#variant-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-mode', 'dark');
      // Polled: a tab's background transitions from the last theme's accent, and a mid-way colour is not the theme's.
      await expect.poll(() => preview.evaluate(lightControls), theme).toEqual([]);
    }
  });

  test('no control is drawn in light colours in a dark host wrapper (B-037-T01) @one-theme', async ({
    page,
  }) => {
    // A host that remaps only the semantic tokens on a wrapper, as NERV's views do (NERV B-299): base's light
    // section in plain's dark values, marked with the documented host hook and no data-bx-theme.
    await openTheme(page, 'plain');
    const dark = await page.locator('section[data-bx-theme="plain"]').evaluate(
      (section, tokens) => {
        const style = getComputedStyle(section);
        return tokens.map((t) => [t, style.getPropertyValue(t)] as const);
      },
      [...SEMANTIC_TOKENS],
    );
    await openTheme(page, 'base');
    await allDrawn(page);
    const host = page.locator('section[data-bx-theme="base"] > [data-bx-host]');
    await page.locator('section[data-bx-theme="base"]').evaluate((section, values) => {
      const wrapper = document.createElement('div');
      wrapper.setAttribute('data-bx-host', '');
      wrapper.style.colorScheme = 'dark';
      for (const [t, value] of values) wrapper.style.setProperty(t, value);
      wrapper.append(...Array.from(section.childNodes));
      section.append(wrapper);
    }, dark);
    expect(await host.evaluate(lightControls)).toEqual([]);
  });

  test('scrollbars (F-048-T01): thin in the theme colours, shown only while hovered or focused; mono, forced colours and reduced motion @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'variant', 'layout');
    const preview = page.locator('[data-testid="variant-preview"]');
    await page.selectOption('#variant-mode', 'dark');
    const area = preview.locator('[data-testid="scroll-probe"]');
    const bar = () =>
      area.evaluate((el) => {
        const probe = document.createElement('span');
        probe.style.color = 'var(--bx-text-muted)';
        el.append(probe);
        const muted = getComputedStyle(probe).color;
        probe.remove();
        const s = getComputedStyle(el);
        return { width: s.scrollbarWidth, color: s.scrollbarColor, muted };
      });
    const away = () => page.mouse.move(0, 0);
    const shown = (theme = '') =>
      expect
        .poll(async () => {
          const b = await bar();
          return b.color.startsWith(b.muted);
        }, theme)
        .toBe(true);
    for (const theme of THEMES) {
      await page.selectOption('#variant-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-theme', theme);
      await preview.evaluate((root) => {
        root.querySelector('[data-testid="scroll-probe"]')?.remove();
        const el = document.createElement('div');
        el.setAttribute('data-testid', 'scroll-probe');
        el.tabIndex = 0;
        el.style.cssText = 'block-size: 60px; overflow: auto';
        el.textContent = 'Scrolled text. '.repeat(200);
        root.prepend(el);
      });
      await away();
      const b = await bar();
      expect(b.width, theme).toBe('thin');
      expect(b.color, theme).toBe('rgba(0, 0, 0, 0) rgba(0, 0, 0, 0)');
      await area.hover();
      await shown(theme);
      await away();
      await area.focus();
      await shown(theme);
      await area.blur();
      expect((await bar()).color, theme).toBe('rgba(0, 0, 0, 0) rgba(0, 0, 0, 0)');
    }
    // Mono keeps its scrollbars visible (accessibility), hovered or not.
    await page.selectOption('#variant-theme', 'eva');
    await page.selectOption('#variant-accent', 'mono');
    await expect(preview).toHaveAttribute('data-bx-accent', 'mono');
    await away();
    await shown();
    await page.selectOption('#variant-theme', 'base');
    await expect(preview).toHaveAttribute('data-bx-theme', 'base');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await away();
    // Polled: reduced motion's 0.01 ms transitions show the last colour for one frame more.
    await expect.poll(async () => (await bar()).color).toBe('rgba(0, 0, 0, 0) rgba(0, 0, 0, 0)');
    await area.hover();
    await shown();
    await page.emulateMedia({ reducedMotion: null, forcedColors: 'active' });
    await away();
    expect((await bar()).color).toBe('auto');
  });

  test('card header: a named region with a heading and meta; eva fills the bar and glows @one-theme', async ({
    page,
  }) => {
    const read = (theme: string) =>
      page
        .locator(`section[data-bx-theme="${theme}"] [data-testid="card-header"]`)
        .evaluate((host) => {
          const card = host.querySelector('section.bx-card')!;
          const head = host.querySelector('header.bx-card-head')!;
          const root = host.closest('[data-bx-theme]')!;
          return {
            bar: getComputedStyle(head).backgroundColor,
            accent: getComputedStyle(root).getPropertyValue('--bx-accent').trim(),
            glow: getComputedStyle(card).boxShadow,
          };
        });
    const looks: Record<string, Awaited<ReturnType<typeof read>>> = {};
    for (const theme of [...LAYOUT_THEMES, 'plain']) {
      await openTheme(page, theme, 'card');
      const card = page.locator(`section[data-bx-theme="${theme}"] [data-testid="card-header"]`);
      await expect(card.getByRole('region', { name: `Relay health (${theme})` })).toBeVisible();
      await expect(card.getByRole('heading', { level: 4 })).toHaveText(`Relay health (${theme})`);
      await expect(card.locator('header [bx-card-meta]')).toHaveText('updated 2 min ago');
      await expect(card.getByRole('group', { name: 'Queue depth' })).toContainText('12');
      looks[theme] = await read(theme);
    }
    const eva = looks['eva']!;
    expect(eva.bar).toBe('rgb(255, 102, 0)');
    expect(eva.glow).not.toBe('none');
    for (const theme of ['base', 'plain']) {
      const r = looks[theme]!;
      expect(r.bar).toBe('rgba(0, 0, 0, 0)');
      expect(r.glow).toBe('none');
    }
  });

  test('bx-card fill takes its parent height; the grow child takes the rest and scrolls (F-006-T19) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'card');
      const box = await page
        .locator(`section[data-bx-theme="${theme}"] [data-testid="card-fill-room"]`)
        .evaluate((room) => {
          const card = room.querySelector('bx-card')!.getBoundingClientRect();
          const list = room.querySelector('[bx-card-grow]')!;
          const r = list.getBoundingClientRect();
          return {
            room: room.getBoundingClientRect().height,
            card: card.height,
            inside: r.top >= card.top && r.bottom <= card.bottom + 1,
            scrolls: list.scrollHeight > list.clientHeight,
            rest: Math.round(card.bottom - r.bottom),
          };
        });
      expect(box.card, theme).toBe(box.room);
      expect(box.inside, theme).toBe(true);
      expect(box.scrolls, theme).toBe(true);
      expect(box.rest, `${theme}: the list reaches the card's bottom padding`).toBeLessThan(40);
    }
    await openTheme(page, 'base', 'card');
    const plain = await page
      .locator('section[data-bx-theme="base"] [data-testid="card-header"] .bx-card-body')
      .evaluate((b) => getComputedStyle(b).overflowY);
    expect(plain).toBe('visible');
  });

  test('stat tiles wrap to one column at 320 px without overflow', async ({ page }) => {
    await openTheme(page, 'base', 'card');
    await page.setViewportSize({ width: 320, height: 800 });
    const columns = await page
      .locator('section[data-bx-theme="base"] [data-testid="stats"]')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(1);
  });

  test.describe('bx-stat tone and action (F-006-T23): ok, warn and bad say their word beside the value, the action is in the tile, English and Italian, axe in every theme', () => {
    for (const theme of THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'card');
        const scope = `section[data-bx-theme="${theme}"] [data-testid="stats-tone"]`;
        const tiles = page.locator(scope);
        for (const [name, word, tone] of [
          ['Relays online', 'ok', 'ok'],
          ['Disk', 'warn', 'warn'],
          ['Backups', 'bad', 'bad'],
          ['Sensori', 'attenzione', 'warn'],
          ['Pompa', 'guasto', 'bad'],
        ]) {
          const tile = tiles.getByRole('group', { name });
          await expect(tile, `${theme} ${name}`).toHaveAttribute('data-tone', tone!);
          await expect(tile.locator('bx-badge.bx-stat-tone')).toHaveText(word!);
        }
        const backups = tiles.getByRole('group', { name: 'Backups' });
        await expect(backups.getByRole('button', { name: 'Retry' })).toBeVisible();
        const pompa = tiles.getByRole('group', { name: 'Pompa' });
        await expect(pompa.getByRole('button', { name: 'Riavvia' })).toBeVisible();
        // The tile's border takes the tone's colour; the word, not the colour, says the tone.
        const colours = await backups.evaluate((el) => {
          const probe = document.createElement('span');
          probe.style.color = 'var(--bx-danger)';
          el.append(probe);
          const danger = getComputedStyle(probe).color;
          probe.remove();
          return [getComputedStyle(el).borderInlineStartColor, danger];
        });
        expect(colours[0], theme).toBe(colours[1]);
        const results = await new AxeBuilder({ page })
          .include(scope)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          theme,
        ).toEqual([]);
      });
  });

  test('bx-stat tone and action (F-006-T23): at 320 px the toned tiles fit the phone', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'card');
    await page.setViewportSize({ width: 320, height: 800 });
    const tiles = page.locator('section[data-bx-theme="base"] [data-testid="stats-tone"]');
    await expect(tiles.getByRole('button', { name: 'Retry' })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('compact buttons keep a 24 px target and are smaller than the default @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'button');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const compact = await section
        .locator('[data-testid="compact-buttons"] button')
        .first()
        .boundingBox();
      const normal = await section.locator('bx-button button').first().boundingBox();
      expect(compact!.height).toBeGreaterThanOrEqual(24);
      expect(compact!.height).toBeLessThan(normal!.height);
    }
  });

  test('outlined and dashed badges draw the tone as border and text', async ({ page }) => {
    await openTheme(page, 'eva', 'badge');
    const read = await page
      .locator('section[data-bx-theme="eva"] [data-testid="outline-badges"] .bx-badge')
      .evaluateAll((els) =>
        els.map((el) => {
          const s = getComputedStyle(el);
          return {
            border: s.borderTopColor,
            color: s.color,
            style: s.borderTopStyle,
            bg: s.backgroundColor,
          };
        }),
      );
    expect(read).toHaveLength(5);
    for (const r of read) {
      expect(r.border).toBe(r.color);
      expect(r.bg).toBe('rgba(0, 0, 0, 0)');
    }
    expect(read.map((r) => r.style)).toEqual(['solid', 'solid', 'solid', 'solid', 'dashed']);
  });

  test('meters expose value and range, fill by value and place the threshold mark @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'meter');
      const meter = page
        .locator(`section[data-bx-theme="${theme}"]`)
        .getByRole('meter', { name: 'Budget used' });
      await expect(meter).toHaveAttribute('aria-valuenow', '30');
      await expect(meter).toHaveAttribute('aria-valuemax', '120');
      const geo = await meter.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const fill = el.querySelector('.bx-meter-fill')!.getBoundingClientRect();
        const mark = el.querySelector('.bx-meter-mark')!.getBoundingClientRect();
        const border = parseFloat(getComputedStyle(el).borderLeftWidth);
        const inner = box.width - 2 * border;
        return {
          fill: fill.width / inner,
          mark: (mark.left + mark.width / 2 - box.left - border) / inner,
        };
      });
      expect(geo.fill).toBeCloseTo(0.25, 2);
      expect(geo.mark).toBeCloseTo(0.75, 2);
      // F-033-T40: a segmented meter counts its ok segments, and danger carries a cross, never colour alone.
      const jobs = page
        .locator(`section[data-bx-theme="${theme}"]`)
        .getByRole('meter', { name: 'CI jobs' });
      await expect(jobs).toHaveAttribute('aria-valuenow', '3');
      await expect(jobs).toHaveAttribute('aria-valuemax', '6');
      await expect(jobs.locator('.bx-meter-seg')).toHaveCount(4);
      await expect(jobs.locator('.bx-meter-seg[data-state="danger"] .bx-meter-cross')).toHaveCount(
        1,
      );
    }
  });

  test('ring meters are named by their label, fill by value and tick the threshold @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'ring-meter');
      const ring = page
        .locator(`section[data-bx-theme="${theme}"]`)
        .getByRole('meter', { name: 'Week 27% used, 30% expected, resets Tue 01:00' });
      await expect(ring).toHaveAttribute('aria-valuenow', '27');
      await expect(ring).toHaveAttribute('title', 'Week 27% used, 30% expected, resets Tue 01:00');
      const geo = await ring.evaluate((el) => {
        const arc = el.querySelector('.bx-ring-meter-arc') as SVGCircleElement;
        const box = el.getBoundingClientRect();
        return {
          dash: arc.getAttribute('stroke-dasharray'),
          tick: el.querySelector('.bx-ring-meter-mark')?.getAttribute('transform'),
          size: box.width,
        };
      });
      expect(geo).toEqual({ dash: '27 100', tick: 'rotate(108 18 18)', size: 32 });
      const unknown = page
        .locator(`section[data-bx-theme="${theme}"]`)
        .getByRole('meter', { name: 'Opus week usage unknown' });
      await expect(unknown).toHaveAttribute('aria-valuetext', 'unknown');
      await expect(unknown.locator('.bx-ring-meter-arc')).toHaveCount(0);
    }
  });

  test('a disclosure opens and closes from the keyboard', async ({ page }) => {
    await openTheme(page, 'plain', 'disclosure');
    const disclosure = page.locator('section[data-bx-theme="plain"] [data-testid="disclosure"]');
    const summary = disclosure.locator('summary');
    const details = disclosure.locator('details');
    await summary.focus();
    expect(await summary.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await expect(disclosure.getByText('Three relays')).toBeVisible();
    await page.keyboard.press('Space');
    await expect(details).not.toHaveAttribute('open', '');
  });

  test('inline alerts take the role their announce asks for @one-theme', async ({ page }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'inline-alert');
      const alerts = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="alerts"] bx-alert`,
      );
      expect(await alerts.evaluateAll((els) => els.map((el) => el.getAttribute('role')))).toEqual([
        'note',
        'note',
        'alert',
      ]);
    }
  });

  test('draft bar (F-032-T01): Commit, Drop and Re-apply emit; states are announced; the error is an alert @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'draft-bar');
      const bars = page.locator(`section[data-bx-theme="${theme}"] [data-testid="draft-bars"]`);
      const events = page.locator(`section[data-bx-theme="${theme}"] [data-testid="draft-events"]`);
      for (const [id, event] of [
        ['draft-commit', 'commit'],
        ['draft-drop', 'drop'],
        ['draft-reapply', 'reapply'],
      ] as const) {
        await bars.locator(`[data-testid="${id}"] button`).click();
        await expect(events).toHaveText(event);
      }
      await expect(bars.getByRole('link', { name: 'Reorder PR #1' })).toHaveAttribute(
        'href',
        'https://example.test/pull/1',
      );
      await expect(bars.getByRole('alert')).toHaveText('The commit failed: try again.');
      await expect(bars.getByRole('status').filter({ hasText: 'Waiting for CI' })).toBeVisible();
    }
  });

  for (const theme of LAYOUT_THEMES)
    test(`F-074-T01: owner steps by kind on queue step icons and pool chips, 🧑‍🔧 to do and 🤔 to decide, in English and Italian; axe in ${theme} and at 320 px @one-theme`, async ({
      page,
    }) => {
      const axe = (selector: string) =>
        new AxeBuilder({ page })
          .include(selector)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
      await openTheme(page, theme, 'river-owner-kinds');
      const selector = `section[data-bx-theme="${theme}"] [data-testid="river-owner-kinds"]`;
      const [en, it] = [0, 1].map((i) => page.locator(selector).locator('bx-river').nth(i));
      // B-074-T01 (deliberate change, owner 2026-12-17, "title on hover of tick, tick as link"): every tick is a button named
      // with its step; the glyph inside is hidden.
      const ticks = (river: typeof en) =>
        river
          .locator('ul.bx-bb-steps li')
          .evaluateAll((lis) =>
            lis.map((li) => [
              li.querySelector('.bx-bb-glyph')?.textContent?.trim() ?? null,
              li.querySelector('.bx-bb-tick')!.getAttribute('aria-label'),
            ]),
          );
      // The river draws a moment after the page (F-074-T02).
      await expect
        .poll(() => ticks(en), theme)
        .toEqual([
          [null, 'S-71: done'],
          ['🧑‍🔧', 'S-72: to do, yours to do'],
          ['🤔', 'S-73: to do, yours to decide'],
          [null, 'S-74: to do, yours'],
        ]);
      await expect(
        en.locator('ul.bx-bb-steps').getByRole('button', { name: 'S-74: to do, yours' }),
      ).toHaveAttribute('title', 'S-74: to do, yours');
      await expect(en.getByRole('button', { name: /^S-75 .*yours to do$/ })).toContainText('🧑‍🔧');
      await expect(en.getByRole('button', { name: /^S-76 .*yours to decide$/ })).toContainText(
        '🤔',
      );
      await expect(en.getByRole('button', { name: /^S-77 .*yours$/ })).toContainText('🧑');
      await expect
        .poll(async () => (await ticks(it))[2])
        .toEqual(['🤔', 'S-73: da fare, tuo da decidere']);
      await expect(it.getByRole('button', { name: /^S-75 .*tuo da fare$/ })).toBeVisible();
      expect((await axe(selector)).violations.map((v) => v.id)).toEqual([]);
      await fits320(page);
      expect((await axe(selector)).violations.map((v) => v.id)).toEqual([]);
    });

  // One test per theme, and the narrow page apart: together they took 26 of 30 s under load.
  test.describe('river Next band (F-033-T41)', () => {
    const axe = (page: Page, selector: string) =>
      new AxeBuilder({ page })
        .include(selector)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
    const ids = (zone: Locator) =>
      zone
        .locator('bx-batch-band')
        .evaluateAll((els) => els.map((e) => e.getAttribute('data-batch-id')));
    for (const theme of LAYOUT_THEMES)
      test(`the running bands alone under now, the rest under Next, en and it, in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'river-as-the-approved-mock');
        const selector = `section[data-bx-theme="${theme}"] [data-testid="river-next"]`;
        const [en, it] = [0, 1].map((i) => page.locator(selector).locator('bx-river').nth(i));
        for (const [river, words] of [
          [en, 'Next'],
          [it, 'Prossimi'],
        ] as const) {
          await river.scrollIntoViewIfNeeded();
          expect(await ids(river.locator('[data-zone="running"]')), theme).toEqual([
            'm-a14',
            'm-b7',
          ]);
          const next = river.getByRole('group', { name: words, exact: true });
          await expect(next.locator('.bx-rv-next')).toHaveText(words);
          expect(await ids(next), theme).toEqual(['m-c1', 'm-a15', 'm-b8']);
        }
        expect((await axe(page, selector)).violations.map((v) => v.id)).toEqual([]);
      });

    test('the whole page fits a 320 px window with it', async ({ page }) => {
      await openAll(page);
      await page.setViewportSize({ width: 320, height: 800 });
      const widths = await page.evaluate(() => ({
        page: document.documentElement.scrollWidth,
        window: window.innerWidth,
      }));
      expect(widths.page).toBeLessThanOrEqual(widths.window);
      expect(
        (
          await axe(page, 'section[data-bx-theme="base"] [data-testid="river-next"]')
        ).violations.map((v) => v.id),
      ).toEqual([]);
    });
  });

  test('batch band (F-033-T01): a click or Enter emits the batch; the status is a word; genes hatch a waiting step @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'batch-band');
      const bands = page.locator(`section[data-bx-theme="${theme}"] [data-testid="batch-bands"]`);
      const events = page.locator(`section[data-bx-theme="${theme}"] [data-testid="batch-events"]`);
      await bands
        .getByRole('button', { name: 'A·2, Queue A, running, 6/10 done, 9.5 h left' })
        .first()
        .click();
      await expect(events).toHaveText('open: b-2');
      await bands
        .getByRole('button', { name: /^B·1, Queue B, waiting/ })
        .first()
        .focus();
      await page.keyboard.press('Enter');
      await expect(events).toHaveText('open: b-3');
      await expect(bands.locator('bx-batch-band[data-status="blocked"] bx-badge')).toHaveText(
        'blocked',
      );
      // B-013 (deliberate change): zoomed out, the queue follows the status in the name
      await expect(
        bands.getByRole('button', { name: /^B·1, in attesa, Queue B, 2\/10 fatti/ }),
      ).toBeVisible();
      expect(await bands.locator('[data-genes] .bx-bb-cell[data-waiting]').count()).toBeGreaterThan(
        0,
      );
      // B-013: wcag21a runs label-content-name-mismatch: each band's name contains its visible text
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="batch-bands"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  for (const theme of LAYOUT_THEMES)
    test(`batch band (F-033-T09): one icon per step named in words, owner marks, a dashed queued band, stacked step cards with the done ones folded; axe and 320 px in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'batch-band');
      const box = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"]`,
      );
      const events = page.locator(`section[data-bx-theme="${theme}"] [data-testid="batch-events"]`);
      const stacked = box.locator('bx-batch-band').first();
      // F-033-T26 (deliberate change): a stacked band shows no step icons.
      // F-033-T68 (deliberate change, owner 2026-12-26, "remove the +n more"): every open card shows, in one list.
      const ticks = box.locator('bx-batch-band[data-queued]');
      // B-074-T01 (deliberate change, owner 2026-12-17, "title on hover of tick, tick as link"): each tick is a button named with its step.
      await expect(ticks.getByRole('list', { name: 'Passi' }).getByRole('button')).toHaveCount(5);
      await expect(ticks.getByRole('button', { name: 'S-44: da fare, tuo' })).toBeVisible();
      await expect(ticks.getByRole('button', { name: 'S-45: da fare, aspetta te' })).toBeVisible();
      await expect(stacked.locator('.bx-bb-steps')).toHaveCount(0);
      await expect(stacked.locator('.bx-bb-stack > bx-step-card')).toHaveCount(3);
      // F-033-T59 (deliberate change to F-033-T30, owner 2026-12-23: the bar stays in both views).
      await expect(stacked.locator('bx-meter')).toHaveCount(1);
      await expect(stacked.getByRole('button', { name: /2\/5 done/ })).toBeVisible();
      await stacked.locator('.bx-bb-stack summary').first().click();
      await expect(stacked.locator('.bx-bb-stack bx-disclosure bx-step-card')).toHaveCount(2);
      // The folded cards keep the edges of the open ones.
      const edge = (l: typeof stacked) => l.first().evaluate((e) => e.getBoundingClientRect().left);
      expect(await edge(stacked.locator('.bx-bb-stack bx-disclosure bx-step-card'))).toBeCloseTo(
        await edge(stacked.locator('.bx-bb-stack > bx-step-card')),
        0,
      );
      await stacked.locator('.bx-bb-stack > bx-step-card').first().getByRole('button').click();
      await expect(events).toHaveText('step: S-43');
      const queued = box.locator('bx-batch-band[data-queued]');
      await expect(queued.locator('.bx-bb-frame')).toHaveCSS('border-top-style', 'dashed');
      await expect(queued.getByRole('list', { name: 'Passi' })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await page.setViewportSize({ width: 320, height: 800 });
      await expect(box).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

  test.describe('topology map (F-075-T01)', () => {
    for (const theme of LAYOUT_THEMES)
      test(`nodes and links in words, arrows move between nodes, Enter selects, packets move; axe clean in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'topology-map');
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const demo = section.locator('[data-testid="topology-map"]');
        await demo.scrollIntoViewIfNeeded();
        const map = demo.getByRole('group', { name: 'Bases (invented)' });
        await expect(map.locator('button.bx-tm-node')).toHaveCount(4);
        await expect(demo.locator('bx-topology-map')).toHaveAttribute('data-moving', 'true');
        await expect(demo.locator('.bx-tm-packet')).not.toHaveCount(0);
        const hub = map.getByRole('button', { name: 'Hub online' });
        await hub.focus();
        await page.keyboard.press('ArrowUp');
        const north = map.getByRole('button', { name: 'North standby' });
        await expect(north).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(north).toHaveAttribute('aria-pressed', 'true');
        await expect(section.locator('[data-testid="topology-events"]')).toHaveText(
          'selected: north',
        );
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="topology-map"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
      });
    test('reduced motion draws it still @one-theme', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openTheme(page, 'base', 'topology-map');
      const demo = page.locator('section[data-bx-theme="base"] [data-testid="topology-map"]');
      await expect(demo.locator('bx-topology-map')).toHaveAttribute('data-moving', 'false');
      await expect(demo.locator('.bx-tm-packet')).toHaveCount(0);
    });
    test('fits 320 px @one-theme', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await openTheme(page, 'base', 'topology-map');
      const demo = page.locator('section[data-bx-theme="base"] [data-testid="topology-map"]');
      await demo.scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page })
        .include('section[data-bx-theme="base"] [data-testid="topology-map"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
  });

  test.describe('river PR cell as the mock (F-033-T36)', () => {
    for (const theme of LAYOUT_THEMES)
      test(`a state icon first, a plain link, a middle dot before the state, checks N of M; axe clean in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'river-as-the-approved-mock,river');
        await page.setViewportSize({ width: 1440, height: 1036 });
        const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`);
        await river.scrollIntoViewIfNeeded();
        const cells = river.locator('[data-zone="landing"] .bx-rv-pr');
        await expect(cells).toHaveText([
          /^\s*𖣂\s+#1473 opens in a new tab\s+Queue B batch 6\s+·\s+passed$/,
          /^\s*𖣂\s+#1476\s+Records\s+·\s+checks 4 of 6$/,
          /^\s*𖣂\s+#1477\s+Queue A batch 13\s+·\s+waiting$/,
        ]);
        await expect(cells.locator('bx-icon.bx-rv-pr-state svg')).toHaveCount(3);
        const link = cells.first().locator('a');
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveCSS('text-decoration-line', 'none');
        const italian = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river"]`);
        await expect(italian.locator('[data-zone="landing"] .bx-rv-pr').nth(1)).toHaveText(
          /^\s*#42\s+·\s+controlli 2 di 5$/,
        );
        for (const box of ['river-mock', 'river']) {
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="${box}"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} ${box}`,
          ).toEqual([]);
        }
      });
  });

  test.describe('train panel (F-033-T37)', () => {
    for (const theme of LAYOUT_THEMES)
      test(`a train head opens its panel, PR links open a new tab, Close and Escape return focus to the head; axe clean in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'river-as-the-approved-mock');
        await page.setViewportSize({ width: 1440, height: 1036 });
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const river = section.locator('[data-testid="river-mock"]');
        await river.scrollIntoViewIfNeeded();
        const head = river.locator('[data-zone="landing"] button.bx-rv-train-open');
        const demo = section.locator('[data-testid="train-panel"]');
        await expect(demo.locator('bx-train-panel')).toHaveCount(0);
        await head.click();
        const panel = demo.getByRole('region', { name: 'Train #1478' });
        await expect(panel).toBeVisible();
        await expect(panel.locator('.bx-tp-facts > div')).toHaveText([
          /Checks\s*running/,
          /Started\s*22:10/,
          /Merge\s*about 22:40/,
        ]);
        const link = panel.getByRole('link', { name: '#1473 opens in a new tab' });
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(panel.locator('.bx-tp-batch')).toHaveCount(2);
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="train-panel"]`)
          .include(`section[data-bx-theme="${theme}"] [data-testid="train-panel-it"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
        await panel.getByRole('button', { name: 'Close' }).click();
        await expect(demo.locator('bx-train-panel')).toHaveCount(0);
        await expect(head).toBeFocused();
        await head.press('Enter');
        await expect(panel).toBeVisible();
        await link.focus();
        await page.keyboard.press('Escape');
        await expect(demo.locator('bx-train-panel')).toHaveCount(0);
        await expect(head).toBeFocused();
        const italian = section.locator('[data-testid="train-panel-it"]');
        await expect(italian.getByRole('button', { name: 'Chiudi' })).toBeVisible();
        await expect(
          italian.getByRole('link', { name: '#1473 si apre in una nuova scheda' }),
        ).toHaveAttribute('target', '_blank');
        // B-126: its CI jobs, the failed one as a link to its run, and its reruns.
        await expect(italian.locator('.bx-tp-job')).toHaveText([
          /lint\s*·\s*superato/,
          /browser.*·\s*fallito\s*anello del focus/,
          /build\s*·\s*in corso/,
        ]);
        await expect(italian.locator('.bx-tp-job a')).toHaveCount(1);
        await expect(italian.locator('.bx-tp-facts')).toContainText('2 riesecuzioni');
      });
    test('Close focused by script shows no tooltip over the facts; Tab shows it clear of them (F-033-T39) @one-theme', async ({
      page,
    }) => {
      await openTheme(page, 'base', 'river-as-the-approved-mock');
      for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 1036 });
        const section = page.locator('section[data-bx-theme="base"]');
        const demo = section.locator('[data-testid="train-panel"]');
        await section.locator('[data-testid="river-mock"]').scrollIntoViewIfNeeded();
        const head = section.locator(
          '[data-testid="river-mock"] [data-zone="landing"] button.bx-rv-train-open',
        );
        await head.click();
        const panel = demo.getByRole('region', { name: 'Train #1478' });
        const close = panel.getByRole('button', { name: 'Close' });
        const tip = panel.locator('[role="tooltip"]');
        await close.focus();
        await expect(tip).toBeHidden();
        const axe = await new AxeBuilder({ page })
          .include('section[data-bx-theme="base"] [data-testid="train-panel"]')
          .withRules(['color-contrast'])
          .analyze();
        expect(
          axe.incomplete.map((v) => v.id),
          `${width}`,
        ).toEqual([]);
        expect(
          axe.violations.map((v) => v.id),
          `${width}`,
        ).toEqual([]);
        await close.blur();
        await panel.locator('a').first().focus();
        await page.keyboard.press('Shift+Tab');
        await expect(close).toBeFocused();
        await expect(tip).toBeVisible();
        const clear = await panel.evaluate((el) => {
          const t = el.querySelector('[role="tooltip"]')!.getBoundingClientRect();
          return [...el.querySelectorAll('.bx-tp-fact')].every((f) => {
            const r = f.getBoundingClientRect();
            return t.bottom <= r.top || t.top >= r.bottom || t.right <= r.left || t.left >= r.right;
          });
        });
        expect(clear, `${width}`).toBe(true);
        await page.keyboard.press('Escape');
      }
    });
    test('fits 320 px', async ({ page }) => {
      await openTheme(page, 'base', 'river-as-the-approved-mock');
      await page.setViewportSize({ width: 320, height: 800 });
      const italian = page.locator('section[data-bx-theme="base"] [data-testid="train-panel-it"]');
      await italian.scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page })
        .include('section[data-bx-theme="base"] [data-testid="train-panel-it"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
  });

  test.describe('stacked batch band as the mock (F-033-T26)', () => {
    for (const theme of LAYOUT_THEMES)
      test(`done steps folded first, at most four open cards on two lines, a queued band folded to its count; axe clean in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'river-as-the-approved-mock,batch-band');
        await page.setViewportSize({ width: 1440, height: 1036 });
        const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`);
        await river.scrollIntoViewIfNeeded();
        const b7 = river.locator('bx-batch-band[data-batch-id="m-b7"]');
        // No tick row in a stacked band; the done fold comes first, then the next steps as cards.
        await expect(b7.locator('.bx-bb-steps')).toHaveCount(0);
        const first = b7.locator('.bx-bb-stack > :first-child');
        await expect(first).toHaveJSProperty('tagName', 'BX-DISCLOSURE');
        await expect(first.locator('summary')).toHaveText('✓ 6 done');
        const cards = b7.locator('.bx-bb-stack > bx-step-card');
        await expect(cards).toHaveCount(4);
        // Each card on two lines: mark, ID and title cut with an ellipsis; the host's words, then the meta at the end.
        const card = cards.first();
        await expect(card.locator('.bx-sc-line')).toHaveCount(2);
        await expect(card.locator('.bx-sc-line').first()).toHaveText(
          /F-185-T06\s+Queue heads read their runner/,
        );
        await expect(card.locator('.bx-sc-line').nth(1)).toHaveText(
          /code · runs now\s+1\.5 h · ~00:00/,
        );
        await expect(card.locator('.bx-sc-title')).toHaveCSS('text-overflow', 'ellipsis');
        const lines = await card
          .locator('.bx-sc-line')
          .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
        expect(lines[1]!.top).toBeGreaterThanOrEqual(lines[0]!.bottom - 1);
        const meta = (await card.locator('.bx-sc-meta-text').boundingBox())!;
        const line2 = lines[1]!;
        expect(Math.abs(meta.x + meta.width - line2.right)).toBeLessThan(2);
        // A queued stacked band reads "8 steps · 16 h" and opens on a click.
        const b8 = river.locator('bx-batch-band[data-batch-id="m-b8"]');
        const fold = b8.locator('.bx-bb-stack bx-disclosure');
        await expect(fold).toHaveCount(1);
        await expect(fold.locator('summary')).toHaveText('8 steps · 16 h');
        await expect(b8.locator('bx-step-card').first()).toBeHidden();
        await fold.locator('summary').click();
        await expect(b8.locator('bx-step-card')).toHaveCount(8);
        await expect(b8.locator('bx-step-card').first()).toBeVisible();
        await fold.locator('summary').click();
        // F-033-T68: no "+ N more": only the done steps fold.
        const sample = page
          .locator(
            `section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"] bx-batch-band`,
          )
          .first();
        await expect(sample.locator('.bx-bb-stack > bx-step-card')).toHaveCount(3);
        await expect(sample.locator('.bx-bb-stack > bx-disclosure summary')).toHaveText([
          '✓ 2 done',
        ]);
        for (const box of ['river-mock', 'batch-bands-steps']) {
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="${box}"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} ${box}`,
          ).toEqual([]);
        }
      });
    test('fits 320 px', async ({ page }) => {
      await openTheme(page, 'base', 'batch-band');
      await page.setViewportSize({ width: 320, height: 800 });
      await expect(page.locator('[data-testid="batch-bands-steps"]').first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page })
        .include('section[data-bx-theme="base"] [data-testid="batch-bands-steps"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
  });

  // B-074-T01, B-075-T01 (deliberate change, owner 2026-12-17, "title on hover of tick, tick as link"): no "to"/"from" text
  // link and no itemSelect; every tick is a button whose title and name say the step, its state and its carry, and it
  // emits stepOpen.
  // One test per theme, the widths apart: five themes and three widths in one passed 120 s on CI run 50291080838 (F-053-T01).
  for (const theme of LAYOUT_THEMES)
    test(`batch band (F-033-T14, B-074-T01, B-075-T01): a skipped step shows ↷ with its reason; every tick is a link titled with its step and carry, emitting stepOpen; six carried ticks on one row; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'batch-band');
      const names = [
        'S-51: done',
        'S-52: skipped, waits on a design review, carried to Q2·5',
        'S-38: to do, carried from Q2·3',
        'S-33: done, carried from Q2·3',
        'S-34: running, carried from Q2·3',
        'S-35: to do, carried from Q2·2',
        'S-36: to do, yours to decide, carried from Q2·2',
        'S-37: to do',
      ];
      const box = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"]`,
      );
      const events = page.locator(`section[data-bx-theme="${theme}"] [data-testid="batch-events"]`);
      const band = box.locator('bx-batch-band').nth(2);
      const skipped = band.locator('li[data-state="skipped"]');
      await expect(skipped.locator('.bx-bb-skip')).toHaveText('↷');
      await expect(band.getByRole('button', { name: /2 done, 1 skipped of 8/ })).toBeVisible();
      const ticks = band.locator('ul.bx-bb-steps').getByRole('button');
      await expect(ticks).toHaveCount(8);
      for (const [i, name] of names.entries()) {
        await expect(ticks.nth(i)).toHaveAccessibleName(name);
        await expect(ticks.nth(i)).toHaveAttribute('title', name);
      }
      await expect(band.locator('.bx-bb-carry')).toHaveCount(0);
      await expect(band.locator('ul.bx-bb-steps')).not.toContainText('Q2·');
      await ticks.nth(1).click();
      await expect(events).toHaveText('step: S-52');
      await ticks.nth(2).focus();
      await page.keyboard.press('Enter');
      await expect(events).toHaveText('step: S-38');
      await ticks.nth(5).focus();
      await page.keyboard.press('Space');
      await expect(events).toHaveText('step: S-35');
      // The tick is the focus target: the ring is drawn on it.
      await expect(ticks.nth(5)).toHaveCSS('outline-style', 'solid');
      const it = box.locator('bx-batch-band').nth(3);
      await expect(it.getByRole('button', { name: /2 fatti, 1 saltati su 8/ })).toBeVisible();
      await expect(
        it.getByRole('button', { name: 'S-52: saltato, waits on a design review, portato a Q2·5' }),
      ).toHaveAttribute('title', 'S-52: saltato, waits on a design review, portato a Q2·5');
      await it.getByRole('button', { name: 'S-38: da fare, portato da Q2·3' }).click();
      await expect(events).toHaveText('passo: S-38');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });

  test('batch band (F-033-T14): six carried ticks on one row, each at least 24 px, at 390, 1440 and 320 px @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'batch-band');
    for (const width of [390, 1440, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const band = page.locator('[data-testid="batch-bands-steps"] bx-batch-band').nth(2);
      await band.scrollIntoViewIfNeeded();
      const boxes = await band
        .locator('ul.bx-bb-steps .bx-bb-tick')
        .evaluateAll((all) => all.map((t) => t.getBoundingClientRect().toJSON() as DOMRect));
      expect(boxes.length).toBe(8);
      // The six carried ticks and the rest on one row, each at least 24 px (WCAG 2.5.8).
      for (const b of boxes) {
        expect(Math.abs(b.top - boxes[0]!.top), `${width} px`).toBeLessThan(1);
        expect(b.width).toBeGreaterThanOrEqual(24);
        expect(b.height).toBeGreaterThanOrEqual(24);
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${width} px`).toBeLessThanOrEqual(0);
    }
  });

  test('batch band (F-033-T47): a tick detail in the host words ends its name and title; axe in every theme, 390 and 1440 px @one-theme', async ({
    page,
  }) => {
    const names = [
      'S-61: done, PR #71: merged',
      'S-62: running, PR #72: checks 9/14',
      'S-63: to do, skipped: context ran out, carried from Q2·5, PR #73: draft',
      'S-64: to do',
    ];
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'batch-band');
      const box = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"]`,
      );
      const ticks = box
        .locator('bx-batch-band')
        .nth(5)
        .locator('ul.bx-bb-steps')
        .getByRole('button');
      await expect(ticks).toHaveCount(names.length);
      for (const [i, name] of names.entries()) {
        await expect(ticks.nth(i)).toHaveAccessibleName(name);
        await expect(ticks.nth(i)).toHaveAttribute('title', name);
      }
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
    await openTheme(page, 'base', 'batch-band');
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const band = page.locator('[data-testid="batch-bands-steps"] bx-batch-band').nth(5);
      await expect(band.locator('ul.bx-bb-steps').getByRole('button')).toHaveCount(names.length);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
  });

  test('batch band (F-033-T33, F-033-T34, F-033-T35): a long card meta is cut inside its card, its text in the tooltip; a stacked band with no step cards draws its steps; a carried step says why it was skipped; axe in every theme, 320 px @one-theme', async ({
    page,
  }) => {
    const meta = 'code · from A·0 · skipped: waits on a design review by the owner · 2 h · 18:00';
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'batch-band');
      const box = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"]`,
      );
      const events = page.locator(`section[data-bx-theme="${theme}"] [data-testid="batch-events"]`);
      const past = box.locator('bx-batch-band').nth(4);
      const ticks = past.locator('ul.bx-bb-steps').getByRole('button');
      await expect(ticks.nth(1)).toHaveAttribute(
        'title',
        'S-52: skipped, waits on a design review, carried to Q2·5',
      );
      const carried = past.getByRole('button', {
        name: 'S-38: to do, skipped: context ran out, carried from Q2·3',
      });
      await expect(carried).toHaveAttribute(
        'title',
        'S-38: to do, skipped: context ran out, carried from Q2·3',
      );
      await carried.click();
      await expect(events).toHaveText('step: S-38');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="batch-bands-steps"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
    await openTheme(page, 'base', 'batch-band');
    for (const width of [1440, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const card = page
        .locator('[data-testid="batch-bands-steps"] bx-batch-band')
        .first()
        .locator('.bx-bb-stack > bx-step-card')
        .first();
      const text = card.locator('.bx-sc-meta-text');
      await expect(text).toHaveAttribute('title', meta);
      const [c, t] = await Promise.all([card.boundingBox(), text.boundingBox()]);
      expect(t!.x + t!.width).toBeLessThanOrEqual(c!.x + c!.width);
      // At 320 px the meta does not fit: it is cut, not drawn past the card.
      if (width === 320)
        expect(await text.evaluate((n) => n.scrollWidth > n.clientWidth)).toBe(true);
      await expect(text).toHaveCSS('text-overflow', 'ellipsis');
    }
  });

  test('group panel (F-045-T01): a row emits its step, an action its id, Close and Escape close; the list scrolls inside; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'group-panel');
      const panel = page.locator(`section[data-bx-theme="${theme}"] [data-testid="group-panel"]`);
      const events = page.locator(`section[data-bx-theme="${theme}"] [data-testid="group-events"]`);
      const region = panel.getByRole('region', { name: `Night run, Thursday (${theme})` });
      await expect(region).toBeVisible();
      await region.getByRole('button', { name: /S-12/ }).click();
      await expect(events).toHaveText('step: S-12');
      await region.getByRole('button', { name: 'Stop' }).click();
      await expect(events).toHaveText('action: stop');
      await region.getByRole('button', { name: 'Close' }).click();
      await expect(events).toHaveText('closed');
      await region.getByRole('button', { name: 'Pause' }).focus();
      await page.keyboard.press('Escape');
      await expect(events).toHaveText('closed');
      const list = region.locator('ul.bx-gp-steps');
      const sizes = await list.evaluate((el) => ({
        scroll: el.scrollHeight,
        client: el.clientHeight,
      }));
      expect(sizes.scroll).toBeGreaterThan(sizes.client);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="group-panel"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test('group panel item actions (F-072-T01): each step ⋯ opens its own menu by keyboard, a choice emits the step and the action, Escape closes only the menu; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'group-panel');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="group-panel-items"]`,
      );
      const events = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="group-item-events"]`,
      );
      await expect(demo.getByRole('button', { name: /^Actions for S-1[12] / })).toHaveCount(0);
      const opener = demo.getByRole('button', { name: 'Actions for S-13 Write the release notes' });
      await opener.focus();
      await page.keyboard.press('Enter');
      const menu = page.getByRole('menu', { name: 'Actions for S-13 Write the release notes' });
      await expect(menu).toBeVisible();
      await expect(menu.getByRole('menuitem', { name: 'Park' })).toBeFocused();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="group-panel-items"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(events).toHaveText('item: S-13 move-2');
      await expect(menu).toHaveCount(0);
      await expect(opener).toBeFocused();

      const other = demo.getByRole('button', { name: 'Actions for S-14 Check the phone layout' });
      // Focus moves on by keyboard: the S-13 button's tooltip, shown while it has focus, hides.
      await other.focus();
      await page.keyboard.press('Enter');
      const second = page.getByRole('menu', { name: 'Actions for S-14 Check the phone layout' });
      await expect(second.getByRole('menuitem', { name: 'Move to queue 2' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await page.keyboard.press('Escape');
      await expect(second).toHaveCount(0);
      await expect(events).toHaveText('item: S-13 move-2');
    }
  });

  test('group panel (F-045-T01): at 320 px it takes the full width without sideways scroll', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'group-panel');
    await page.setViewportSize({ width: 320, height: 800 });
    const demo = page.locator('[data-testid="group-panel"]').first();
    const [outer, inner] = await Promise.all([
      demo.evaluate((el) => el.getBoundingClientRect().width),
      demo.locator('bx-group-panel').evaluate((el) => el.getBoundingClientRect().width),
    ]);
    expect(inner).toBe(outer);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('group panel row detail (F-045-T02): a show/hide control by keyboard, focus kept, no page scroll at 320 px, axe open in light and dark @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'group-panel');
    await page.setViewportSize({ width: 320, height: 800 });
    const section = page.locator('section[data-bx-theme="base"]');
    const scope = 'section[data-bx-theme="base"] [data-testid="group-panel-detail"]';
    const demo = page.locator(scope);
    await demo.scrollIntoViewIfNeeded();
    const row = demo.locator('li').filter({ hasText: 'S-11' });
    const toggle = row.locator('.bx-gp-detail-toggle button');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveAccessibleName('Details for S-11 Draw the river legend');
    await expect(toggle).not.toHaveAttribute('aria-pressed', /.*/);
    const detail = row.locator('.bx-gp-detail');
    await expect(detail).toHaveCount(0);
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toBeFocused();
    await expect(detail).toBeVisible();
    await expect(detail).toHaveAttribute('id', (await toggle.getAttribute('aria-controls'))!);
    // The long line scrolls inside the detail; the page gets no sideways scroll.
    expect(await detail.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
    for (const mode of ['light', 'dark']) {
      await section.evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      const results = await new AxeBuilder({ page })
        .include(scope)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        mode,
      ).toEqual([]);
    }
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    await expect(detail).toHaveCount(0);
  });

  for (const width of [320, 1280])
    test(`group panel row detail (F-045-T02): a long title keeps its ⋯ and detail buttons on its line at ${width} px @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, 'base', 'group-panel');
      await page.setViewportSize({ width, height: 800 });
      const row = page
        .locator('section[data-bx-theme="base"] [data-testid="group-panel-detail"] li')
        .filter({ hasText: 'S-19' });
      await row.scrollIntoViewIfNeeded();
      const card = (await row.locator('bx-step-card').boundingBox())!;
      for (const sel of ['.bx-gp-item-menu button', '.bx-gp-detail-toggle button']) {
        const b = (await row.locator(sel).boundingBox())!;
        expect(b.y, sel).toBeLessThan(card.y + card.height);
        expect(b.x, sel).toBeGreaterThanOrEqual(card.x + card.width - 1);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });

  for (const theme of THEMES)
    test(`group panel row content (F-045-T03): a job's ticks stand on the step's row and open the job at 1440 and 390 px, axe in light and dark, in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'group-panel');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const scope = `section[data-bx-theme="${theme}"] [data-testid="group-panel-ticks"]`;
      const rows = page.locator(`${scope} li`);
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await rows.first().scrollIntoViewIfNeeded();
        await expect(rows.locator('bx-timeline-ticks')).toHaveCount(2);
        for (const id of ['S-11', 'S-19']) {
          const row = rows.filter({ hasText: id });
          await row.getByRole('button', { name: `Open the job of ${id}` }).click();
          await expect(section.locator('[data-testid="group-events"]')).toHaveText(`job: ${id}`);
          const box = (await row.boundingBox())!;
          const card = (await row.locator('bx-step-card').boundingBox())!;
          const ticks = (await row.locator('bx-timeline-ticks').boundingBox())!;
          // On the step's line, after it, with the title on most of the row.
          expect(ticks.width).toBeGreaterThan(20);
          expect(ticks.x).toBeGreaterThanOrEqual(card.x + card.width - 1);
          expect(ticks.x + ticks.width).toBeLessThanOrEqual(box.x + box.width + 1);
          expect(ticks.y + ticks.height).toBeLessThanOrEqual(card.y + card.height + 1);
          expect(card.width).toBeGreaterThan(box.width * 0.45);
        }
      }
      for (const mode of ['light', 'dark']) {
        await section.evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
        const { violations } = await new AxeBuilder({ page })
          .include(scope)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          violations.map((v) => v.id),
          mode,
        ).toEqual([]);
      }
    });

  test('icon button tooltip (B-038-T01): at the inline end of a 320 px panel it stays inside, adds no scroll and has no button border @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'group-panel');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="group-panel"]`);
      const close = demo.getByRole('button', { name: 'Close' });
      await close.focus();
      await page.keyboard.press('Shift');
      const tip = demo.locator('bx-icon-button [role="tooltip"]');
      await expect(tip).toBeVisible();
      const [panel, box] = await Promise.all([
        demo.locator('.bx-gp').evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, scroll: el.scrollWidth - el.clientWidth };
        }),
        tip.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, border: getComputedStyle(el).borderTopWidth };
        }),
      ]);
      expect(box.right, theme).toBeLessThanOrEqual(panel.right);
      expect(box.right, theme).toBeLessThanOrEqual(320);
      expect(box.left, theme).toBeGreaterThanOrEqual(panel.left);
      expect(panel.scroll, theme).toBeLessThanOrEqual(0);
      expect(box.border, theme).toBe('0px');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, theme).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="group-panel"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await page.keyboard.press('Escape');
    }
  });

  test('search popover (F-035-T01): typing opens results by kind, arrows and Enter open one, toggles filter, axe with it open in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'search-popover');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const search = section.locator('[data-testid="search-popover"]');
      const box = search.getByRole('combobox', { name: 'Search' });
      await box.fill('river');
      await expect(box).toHaveAttribute('aria-expanded', 'true');
      const list = search.getByRole('listbox', { name: 'Results' });
      await expect(list.getByRole('group', { name: 'Steps (3)' })).toBeVisible();
      await expect(list.getByRole('option', { name: '1 more' })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="search-popover"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await search.getByRole('button', { name: 'Project B' }).click();
      await expect(search.getByRole('button', { name: 'Project B' })).toHaveAttribute(
        'aria-pressed',
        'false',
      );
      await expect(list.getByRole('group', { name: 'Steps (2)' })).toBeVisible();
      await expect(box).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(section.locator('[data-testid="search-events"]')).toHaveText('open: record R-1');
      await expect(box).toHaveAttribute('aria-expanded', 'false');
      await box.fill('river');
      // The themes share the catalogue's state: switch Project B back on for the next one.
      await search.getByRole('button', { name: 'Project B' }).click();
      await page.keyboard.press('Escape');
      await expect(box).toHaveAttribute('aria-expanded', 'false');
    }
  });

  test('search popover (B-024-T01): a project toggle whose icon is a letter or an emoji is named by its project and passes axe while open, in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'search-popover');
      const search = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="search-popover-marks"]`,
      );
      const box = search.getByRole('combobox', { name: 'Search with marks' });
      await box.fill('river');
      await expect(box).toHaveAttribute('aria-expanded', 'true');
      for (const name of ['Orbit', 'Relay']) {
        const toggle = search.getByRole('button', { name, exact: true });
        await expect(toggle).toHaveAttribute('aria-pressed', 'true');
        await expect(toggle).toHaveAttribute('title', name);
      }
      // wcag21a runs label-content-name-mismatch.
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="search-popover-marks"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await box.fill('');
      await box.press('Escape');
    }
  });

  // B-082-T01: one test per theme (each three axe passes), like the other every-theme groups: the twelve passes in one
  // test went past 90 s on loaded CI runners (train #483, #416, train #492).
  // F-053-T01: one test per theme, as B-051 split the whole-page axe run: in one test, the fifth theme (blueprint)
  // took the fifteen axe runs past the 30 s limit on CI (runs 49453467566, 49467582203, 49475761999).
  test.describe('search popover (B-015-T01): axe-clean closed, open with no result and open with results, in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'search-popover');
        const search = page.locator(
          `section[data-bx-theme="${theme}"] [data-testid="search-popover"]`,
        );
        const box = search.getByRole('combobox', { name: 'Search' });
        const axe = async () =>
          (
            await new AxeBuilder({ page })
              .include(`section[data-bx-theme="${theme}"] [data-testid="search-popover"]`)
              .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
              .analyze()
          ).violations.map((v) => v.id);
        expect(await axe(), `${theme} closed`).toEqual([]);
        await box.fill('zzzz');
        await expect(box).toHaveAttribute('aria-expanded', 'true');
        await expect(search.getByText('No results')).toBeVisible();
        expect(await axe(), `${theme} no result`).toEqual([]);
        await box.fill('river');
        await expect(search.getByRole('listbox', { name: 'Results' })).toBeVisible();
        expect(await axe(), `${theme} results`).toEqual([]);
        await page.keyboard.press('Escape');
      });
  });

  test('search popover (F-035-T01): at 320 px the popover fits the phone', async ({ page }) => {
    await openTheme(page, 'base', 'search-popover');
    await page.setViewportSize({ width: 320, height: 800 });
    const search = page.locator('[data-testid="search-popover"]').first();
    await search.getByRole('combobox', { name: 'Search' }).fill('river');
    await expect(search.getByRole('listbox', { name: 'Results' })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test.describe('bx-filter-chip (F-061-T01, T03): "N of M" opens its pressed toggles by keyboard, Escape returns to the chip, English and Italian, axe with it open in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'filter-chip');
        const scope = `section[data-bx-theme="${theme}"] [data-testid="filter-chip"]`;
        const demo = page.locator(scope);
        const chip = demo.getByRole('button', { name: '2 of 3 projects' });
        await expect(chip).toHaveAttribute('aria-expanded', 'false');
        await chip.focus();
        await page.keyboard.press('Enter');
        await expect(chip).toHaveAttribute('aria-expanded', 'true');
        const panel = demo.getByRole('group', { name: 'projects' });
        await expect(panel).toBeVisible();
        const results = await new AxeBuilder({ page })
          .include(scope)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          theme,
        ).toEqual([]);
        const c = panel.getByRole('button', { name: 'Project C', exact: true });
        await expect(c).toHaveAttribute('aria-pressed', 'false');
        await c.focus();
        await page.keyboard.press('Space');
        await expect(demo.getByRole('button', { name: 'All projects' })).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
        const all = demo.getByRole('button', { name: 'All projects' });
        await expect(all).toBeFocused();
        // The themes share the catalogue's state: put Project C back off for the next one.
        await page.keyboard.press('Space');
        await panel.getByRole('button', { name: 'Project C', exact: true }).click();
        await page.mouse.click(2, 2);
        await expect(panel).toBeHidden();
        await expect(chip).toBeVisible();

        const it = page.locator(`section[data-bx-theme="${theme}"] [data-testid="filter-chip-it"]`);
        const chipIt = it.getByRole('button', { name: '1 di 3 progetti' });
        await chipIt.click();
        const panelIt = it.getByRole('group', { name: 'progetti' });
        await expect(panelIt.getByRole('button', { name: 'Tutti' })).toBeVisible();
        const resultsIt = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="filter-chip-it"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          resultsIt.violations.map((v) => v.id),
          theme,
        ).toEqual([]);
        await page.keyboard.press('Escape');
        await expect(panelIt).toBeHidden();
      });
  });

  test('bx-popover (F-061-T02): opens under its opener, Escape returns focus, a click outside closes it; axe open in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'popover');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="popover"]`);
      await demo.scrollIntoViewIfNeeded();
      const opener = demo.getByRole('button', { name: 'Sort' });
      const pop = demo.getByRole('group', { name: 'Sort by' });
      await expect(pop).toBeHidden();
      await opener.click();
      await expect(opener).toHaveAttribute('aria-expanded', 'true');
      await expect(pop).toBeVisible();
      const o = (await opener.boundingBox())!;
      const p = (await pop.boundingBox())!;
      expect(p.y).toBeGreaterThanOrEqual(o.y + o.height - 1);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="popover"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await pop.getByRole('button', { name: 'Oldest first' }).focus();
      await page.keyboard.press('Escape');
      await expect(pop).toBeHidden();
      await expect(opener).toBeFocused();
      await opener.click();
      await page.mouse.click(2, 2);
      await expect(pop).toBeHidden();
    }
  });

  test('bx-filter-chip (F-061-T01): at 320 px the open panel fits the phone', async ({ page }) => {
    await openTheme(page, 'base', 'filter-chip');
    await page.setViewportSize({ width: 320, height: 800 });
    const demo = page.locator('[data-testid="filter-chip"]').first();
    await demo.getByRole('button', { name: '2 of 3 projects' }).click();
    const panel = demo.getByRole('group', { name: 'projects' });
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    // At the screen's end edge, as in a panel head, the panel opens from the chip's end and stays on screen.
    await page.mouse.click(2, 2);
    await demo.evaluate((el) => (el.style.marginInlineStart = '180px'));
    await demo.getByRole('button', { name: '2 of 3 projects' }).click();
    const end = (await panel.boundingBox())!;
    expect(end.x).toBeGreaterThanOrEqual(0);
    expect(end.x + end.width).toBeLessThanOrEqual(320);
  });

  test('step card row (B-025-T01): its name contains the text it shows, axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'step-card-five-sizes');
      const row = page.locator(
        `section[data-bx-theme="${theme}"] .step-card-demo[data-size="row"]`,
      );
      await expect(
        row.getByRole('button', { name: 'Relay · Code · S-02 · Build core · available · 3 h' }),
      ).toBeVisible();
      // wcag21a runs label-content-name-mismatch
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] .step-card-demo[data-size="row"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test('step card rows with a word or letter mark (B-033-T01): the mark read apart from the ID, axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'step-card-five-sizes');
      const rows = page.locator(`section[data-bx-theme="${theme}"] [data-testid="step-card-rows"]`);
      await expect(rows.locator('button').first()).toHaveText(/^\s*Alpha\s+Alpha:F-001-T21\s/);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="step-card-rows"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('step card row at 320 px (B-034-T01): the whole title shows, the meta wraps to a second line inside the row, axe in every theme @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'step-card-five-sizes');
      const rows = page.locator(`section[data-bx-theme="${theme}"] [data-testid="step-card-rows"]`);
      const row = rows.locator('button', { hasText: 'Owner confirms the release notes' });
      const box = await row.evaluate((b) => {
        const r = b.getBoundingClientRect();
        const title = b.querySelector('.bx-sc-title')!;
        const meta = b.querySelector('.bx-sc-meta-text')!;
        const m = meta.getBoundingClientRect();
        return {
          titleWidth: title.getBoundingClientRect().width,
          titleCut: title.scrollWidth - title.clientWidth,
          metaRight: m.right - r.right,
          metaCut: meta.scrollWidth - meta.clientWidth,
          metaBelow: m.top >= title.getBoundingClientRect().bottom - 1,
        };
      });
      expect(box.titleWidth, theme).toBeGreaterThan(40);
      expect(box.titleCut, theme).toBeLessThanOrEqual(0);
      expect(box.metaRight, theme).toBeLessThanOrEqual(0.5);
      expect(box.metaCut, theme).toBeLessThanOrEqual(0);
      expect(box.metaBelow, theme).toBe(true);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="step-card-rows"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('river (F-033-T02): zones in order, a click selects and draws its lines, blockers and lanes say so in words, axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'river');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const river = section.locator('[data-testid="river"]');
      // F-033-T07 (deliberate change): the Landing zone joins the four zones while a train lands
      await expect(river.locator('[data-zone]')).toHaveCount(5);
      await expect(river.getByRole('separator', { name: 'now 16:40' })).toBeVisible();
      // F-033-T05 (deliberate change): every line shows thin before a selection; the selection's lines are stronger.
      // B-040 (deliberate change): the lines are the shared dependency-line part's, the selection's lit
      await expect(river.locator('.bx-wg-line[data-edge-kind="queue"]').first()).toBeAttached();
      await expect(river.locator('.bx-wg-line.bx-dependency-lines-lit')).toHaveCount(0);
      await river.getByRole('button', { name: /^B·1, in attesa, .*Queue B$/ }).click();
      await expect(section.locator('[data-testid="river-events"]')).toHaveText('open: r-3');
      await expect(river.locator('[data-batch-id="r-2"]')).toHaveAttribute('data-link', 'needs');
      await expect(river.locator('[data-batch-id="r-4"]')).toHaveAttribute('data-link', 'waits');
      await expect(river.locator('.bx-wg-line.bx-dependency-lines-lit')).toHaveCount(2);
      // B-105 (deliberate change): the batch that waits is the next of its queue: the solid line between them is lit.
      await expect(
        river.locator('.bx-wg-line.bx-dependency-lines-lit[data-edge-kind="queue"]'),
      ).toHaveAttribute('data-line', 'r-3->r-4');
      // F-033-T06 (deliberate change): blocked work is a folded Blocked (N) group of step rows, red only for a problem
      const blocked = river.locator('bx-disclosure.bx-rv-blocked');
      await expect(blocked.locator('summary')).toHaveText(/Blocked \(2\)/);
      await expect(blocked.locator('.bx-sc[data-tone="danger"]')).toHaveCount(1);
      await expect(river.locator('.bx-rv-lane[data-planned="false"]')).toContainText('(unplanned)');
      // F-033-T04: the bands take the river's band words
      await expect(river.locator('[data-batch-id="r-2"]')).toContainText('h rimaste');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  // F-033-T16: the side-rail routing runs in every theme.
  test.describe('river lines', () => {
    const geometry = (river: Locator) =>
      river.evaluate((root) => {
        const origin = root.querySelector('.bx-rv')!.getBoundingClientRect();
        const cards = new Map(
          [...root.querySelectorAll('[data-batch-id], [data-pool-step]')].map((c) => {
            const r = c.getBoundingClientRect();
            const id = c.getAttribute('data-batch-id') ?? c.getAttribute('data-pool-step')!;
            return [
              id,
              {
                left: r.left - origin.left,
                top: r.top - origin.top,
                right: r.right - origin.left,
                bottom: r.bottom - origin.top,
              },
            ] as const;
          }),
        );
        // F-033-T16: the words and the pool's time axis no line crosses.
        const range = document.createRange();
        const texts = [
          ...root.querySelectorAll(
            '.bx-rv-zone-label, .bx-rv-dayline, .bx-rv-pool-label, .bx-rv-milestone, .bx-rv-start, .bx-rv-lane, .bx-rv-now > span, .bx-rv-change',
          ),
        ].flatMap((t) => {
          range.selectNodeContents(t);
          const r = range.getBoundingClientRect();
          return r.width
            ? [
                {
                  left: r.left - origin.left,
                  top: r.top - origin.top,
                  right: r.right - origin.left,
                  bottom: r.bottom - origin.top,
                },
              ]
            : [];
        });
        const axes = [...root.querySelectorAll('.bx-rv-pool')].map((p) => {
          const r = p.getBoundingClientRect();
          return {
            left: r.left - origin.left,
            top: r.top - origin.top,
            right: r.left - origin.left + 2,
            bottom: r.bottom - origin.top,
          };
        });
        const lines = [...root.querySelectorAll('.bx-rv-lines .bx-wg-line')].map((g) => {
          const [from, to] = g.getAttribute('data-line')!.split('->');
          const kind = g.getAttribute('data-edge-kind');
          const edge = g.querySelector('.bx-wg-edge')!;
          const marker = /^url\(#(.+)\)$/.exec(edge.getAttribute('marker-end') ?? '')?.[1];
          const points = [...(edge.getAttribute('d') ?? '').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(
            (m) => [Number(m[1]), Number(m[2])] as const,
          );
          return {
            from: from!,
            to: to!,
            kind,
            points,
            arrow: !!root.querySelector(`marker[id="${marker}"]`),
          };
        });
        return {
          steps: [...root.querySelectorAll('[data-pool-step]')].map((s) =>
            s.getAttribute('data-pool-step')!,
          ),
          cards: [...cards.entries()],
          lines,
          texts: [...texts, ...axes],
          width: origin.width,
          height: origin.height,
        };
      });
    const check = async (river: Locator) => {
      const { steps, cards, lines, texts, width, height } = await geometry(river);
      const box = new Map(cards);
      const laned = (l: (typeof lines)[number]) => steps.includes(l.from) || steps.includes(l.to);
      expect(lines.length).toBeGreaterThan(0);
      // F-033-T16: a card's row, with the cards on one line at most 8 px apart (pool chips).
      const row = (id: string) => {
        let r = box.get(id)!;
        for (let grown = true; grown;) {
          grown = false;
          for (const [, c] of cards) {
            const level = c.top < r.bottom && r.top < c.bottom;
            const near = Math.max(c.left, r.left) - Math.min(c.right, r.right) <= 8;
            if (level && near && (c.left < r.left || c.right > r.right)) {
              r = { ...r, left: Math.min(r.left, c.left), right: Math.max(r.right, c.right) };
              grown = true;
            }
          }
        }
        return r;
      };
      const side = (
        p: readonly (readonly [number, number])[],
        r: (typeof cards)[number][1],
        name: string,
      ) => {
        const [x, y] = p[0]!;
        const [nx, ny] = p[1]!;
        const left = Math.abs(x - r.left) < 1;
        const right = Math.abs(x - r.right) < 1;
        expect(left || right, `${name} at a row edge`).toBe(true);
        expect(y > r.top && y < r.bottom, `${name} inside the row's height`).toBe(true);
        expect(Math.abs(ny - y) < 0.5 && (left ? nx < x : nx > x), `${name} from the side`).toBe(
          true,
        );
      };
      const segs = lines.map((l) => l.points.slice(1).map((q, i) => [l.points[i]!, q] as const));
      // Collected and expected once: an `expect` for each pair of runs takes minutes on a plan of a live size.
      const crossed: string[] = [];
      const shared: string[] = [];
      lines.forEach((l, i) => {
        expect(l.arrow).toBe(true);
        const from = box.get(l.from)!;
        const to = box.get(l.to)!;
        const [x1, y1] = l.points[0]!;
        const [x2, y2] = l.points.at(-1)!;
        if (l.kind === 'queue') {
          // B-120 (deliberate change, the owner of 𖣂 NERV 2026-12-23: the arrows go up): from the later batch.
          expect(Math.abs(y1 - to.top)).toBeLessThan(1);
          expect(x1 > to.left && x1 < to.right).toBe(true);
          expect(Math.abs(y2 - from.bottom)).toBeLessThan(1);
          expect(x2 > from.left && x2 < from.right).toBe(true);
        } else {
          // F-033-T16 (deliberate change, owner 2026-12-13: "go side rails"): every line ends at a row edge from the side.
          side(l.points, row(l.from), `${l.from}->${l.to} leaves`);
          // F-033-T60 (deliberate change): a line ends 3 px before a step's row, which its arrowhead then touches.
          const into = row(l.to);
          const edge = steps.includes(l.to) ? { ...into, left: into.left - 3 } : into;
          side([...l.points].reverse(), edge, `${l.from}->${l.to} enters`);
          for (const [end, at] of [
            [l.from, l.points[0]!],
            [l.to, l.points.at(-1)!],
          ] as const)
            if (steps.includes(end))
              expect(at[0], `${l.from}->${l.to} at the left of ${end}`).toBeLessThan(
                row(end).left + 1,
              );
        }
        for (const [[ax, ay], [bx, by]] of segs[i]!)
          for (const [id, c] of [...cards, ...texts.map((t, k) => [`text ${k}`, t] as const)]) {
            const crosses =
              Math.max(ax, bx) > c.left + 1 &&
              Math.min(ax, bx) < c.right - 1 &&
              Math.max(ay, by) > c.top + 1 &&
              Math.min(ay, by) < c.bottom - 1;
            if (crosses) crossed.push(`${l.from}->${l.to} crosses ${id}`);
          }
      });
      // B-049: inside the river's own box, and no two lines closer than 2 px on a common run.
      for (const l of lines)
        for (const [x, y] of l.points) {
          expect(
            x >= 0 && x <= width && y >= 0 && y <= height,
            `${l.from}->${l.to} leaves the river`,
          ).toBe(true);
        }
      const run = (p1: number, p2: number, q1: number, q2: number) =>
        Math.min(Math.max(p1, p2), Math.max(q1, q2)) - Math.max(Math.min(p1, p2), Math.min(q1, q2));
      segs.forEach((a, i) =>
        segs.slice(i + 1).forEach((b, j) => {
          // B-106 (deliberate change): what waits for the same batch is one line until it splits.
          const [one, other] = [lines[i]!, lines[i + 1 + j]!];
          if (one.from === other.from && one.kind === 'needs' && other.kind === 'needs') return;
          // F-033-T60 (deliberate change): so are the lines of one card in the lane beside the steps in no batch.
          if (laned(one) && laned(other) && (one.from === other.from || one.to === other.to))
            return;
          for (const [[ax1, ay1], [ax2, ay2]] of a)
            for (const [[bx1, by1], [bx2, by2]] of b) {
              const near =
                (ax1 === ax2 &&
                  bx1 === bx2 &&
                  Math.abs(ax1 - bx1) < 2 &&
                  run(ay1, ay2, by1, by2) > 0.5) ||
                (ay1 === ay2 &&
                  by1 === by2 &&
                  Math.abs(ay1 - by1) < 2 &&
                  run(ax1, ax2, bx1, bx2) > 0.5);
              if (near)
                shared.push(`${one.from}->${one.to} and ${other.from}->${other.to} share a run`);
            }
        }),
      );
      expect(crossed).toEqual([]);
      expect(shared).toEqual([]);
    };

    const LINES =
      'side rails from row edge to row edge, order lines up from top to bottom edge, in the gutters inside the river, never over a card, a text or the time axis, no shared paths';
    // One test per theme, and the narrow one apart: together they took 18.7 s under load.
    for (const theme of LAYOUT_THEMES)
      test(`river lines (B-040, B-049, F-033-T16): ${LINES}, in ${theme} at 1440 px @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'river');
        const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river"]`);
        await river.scrollIntoViewIfNeeded();
        await check(river);
        await river.getByRole('button', { name: /^B·1, in attesa, .*Queue B$/ }).click();
        await check(river);
        await expect(
          river.locator('.bx-wg-line.bx-dependency-lines-lit .bx-wg-edge').first(),
        ).toHaveCSS('stroke-width', '2.5px');
      });

    test(`river lines (B-040, B-049, F-033-T16): ${LINES}, at 320 px, axe @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, THEMES[0]!, 'river');
      const river = page.locator(`section[data-bx-theme="${THEMES[0]}"] [data-testid="river"]`);
      await river.scrollIntoViewIfNeeded();
      await river.getByRole('button', { name: /^B·1, in attesa, .*Queue B$/ }).click();
      await page.setViewportSize({ width: 320, height: 800 });
      await river.scrollIntoViewIfNeeded();
      await expect(river.locator('.bx-wg-line').first()).toBeAttached();
      await check(river);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${THEMES[0]}"] [data-testid="river"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });

    // B-105: on a plan as large as a host's live one, where the small samples hid the bug.
    test('river follow lines (B-105, B-120): every batch is joined to the one before it in its queue, straight up from edge to edge and plain to see, with the dependency lines on or off @one-theme', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1100 });
      await openTheme(page, 'base', 'river-live-size');
      const at = page.locator('section[data-bx-theme="base"]');
      const river = at.locator('[data-testid="river-live-size"]');
      await river.scrollIntoViewIfNeeded();
      const follow = ['a', 'b', 'c', 'd'].flatMap((q) =>
        [1, 2, 3, 4].map((i) => `live-${q}${i}->live-${q}${i + 1}`),
      );
      for (const on of [false, true]) {
        if (on) await at.locator('[data-live-lines]').click();
        await expect(river.locator('.bx-wg-line[data-edge-kind="queue"]')).toHaveCount(16);
        const { cards, lines } = await geometry(river);
        const box = new Map(cards);
        const order = lines.filter((l) => l.kind === 'queue');
        expect(order.map((l) => `${l.from}->${l.to}`).sort()).toEqual(follow);
        for (const l of order) {
          const [from, to] = [box.get(l.from)!, box.get(l.to)!];
          const name = `${l.from}->${l.to}, dependency lines ${on ? 'on' : 'off'}`;
          expect(l.points.length, `${name} is straight`).toBe(2);
          // B-120 (deliberate change, the owner of 𖣂 NERV 2026-12-23: the arrows go up): the arrowhead at the earlier.
          expect(Math.abs(l.points[0]![1] - to.top), name).toBeLessThan(1);
          expect(Math.abs(l.points[1]![1] - from.bottom), name).toBeLessThan(1);
        }
        if (!on) expect(lines.length, 'no dependency line until asked').toBe(16);
      }
      // B-120 (review of #649): no other line runs through an arrowhead, 12 px of which stand under the card.
      const { heads, through } = await river.evaluate((el) => {
        const edges = [...el.querySelectorAll<SVGPathElement>('.bx-wg-edge, .bx-rv-return-line')];
        const order = '.bx-wg-line[data-edge-kind="queue"]';
        const heads = edges
          .filter((e) => e.closest(order))
          .map((e) => ({
            id: e.closest('[data-line]')!.getAttribute('data-line')!,
            tip: e.getPointAtLength(e.getTotalLength()),
          }));
        const through = edges
          .filter((e) => !e.closest(order))
          .flatMap((e) => {
            const met = new Set<string>();
            for (let at = 0; at <= e.getTotalLength(); at++) {
              const p = e.getPointAtLength(at);
              for (const { id, tip } of heads)
                if (Math.abs(p.x - tip.x) < 6 && p.y > tip.y - 3 && p.y < tip.y + 10.5) met.add(id);
            }
            return [...met].map(
              (id) => `${e.closest('[data-line]')?.getAttribute('data-line')} through ${id}`,
            );
          });
        return { heads: heads.length, through };
      });
      expect(heads).toBe(16);
      expect(through).toEqual([]);
      // Not the border's colour, which is too faint for a line that is always there.
      const line = river.locator('.bx-wg-line[data-edge-kind="queue"] .bx-wg-edge').first();
      await expect(line).toHaveCSS('stroke-width', '2px');
      const muted = await river.evaluate((el) => {
        const probe = el.appendChild(document.createElement('i'));
        probe.style.color = 'var(--bx-text-muted)';
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
      });
      await expect(line).toHaveCSS('stroke', muted);
    });

    test('river follow lines (B-105): in a what-if none runs through the words on a batch that moves, in narrow columns too @one-theme', async ({
      page,
    }) => {
      await openTheme(page, 'base', 'river-what-if');
      const river = page.locator('section[data-bx-theme="base"] [data-testid="river-whatif"]');
      for (const width of [1440, 700]) {
        await page.setViewportSize({ width, height: 1000 });
        await river.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        await expect(river.locator('.bx-rv-change').first()).toBeVisible();
        const { lines, texts } = await geometry(river);
        const follow = lines.filter((l) => l.kind === 'queue');
        expect(follow.length).toBeGreaterThan(0);
        const through = follow.filter((l) =>
          l.points
            .slice(1)
            .some(([x, y], i) =>
              texts.some(
                (t) =>
                  Math.max(x, l.points[i]![0]) > t.left &&
                  Math.min(x, l.points[i]![0]) < t.right &&
                  Math.max(y, l.points[i]![1]) > t.top &&
                  Math.min(y, l.points[i]![1]) < t.bottom,
              ),
            ),
        );
        expect(
          through.map((l) => `${l.from}->${l.to}`),
          `${width} px`,
        ).toEqual([]);
      }
    });

    test('river follow lines (B-106): straight past the words on a batch that moves, which stand left of its middle @one-theme', async ({
      page,
    }) => {
      await openTheme(page, 'base', 'river-what-if');
      const river = page.locator('section[data-bx-theme="base"] [data-testid="river-whatif"]');
      for (const width of [1440, 700]) {
        await page.setViewportSize({ width, height: 1000 });
        await river.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        const { lines } = await geometry(river);
        const bent = lines.filter(
          (l) => l.kind === 'queue' && l.points.some(([x]) => Math.abs(x - l.points[0]![0]) > 1),
        );
        expect(
          bent.map((l) => `${l.from}->${l.to}`),
          `${width} px`,
        ).toEqual([]);
        // Whole: on more lines, never cut.
        const cut = await river
          .locator('bx-batch-band + .bx-rv-change')
          .evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
        expect(cut, `${width} px`).toBe(0);
      }
    });

    // B-106 (the owner of 𖣂 NERV 2026-12-22: "train / metro style lateral", "colour per queue").
    test.describe('river metro lines (B-106)', () => {
      const open = async (page: Page, theme: string, only = 'river-live-size') => {
        await page.setViewportSize({ width: 1440, height: 1000 });
        await openTheme(page, theme, only);
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const river = section.locator('[data-testid="river-live-size"]');
        await river.scrollIntoViewIfNeeded();
        await section.locator('[data-live-lines]').click();
        await expect(river.locator('.bx-rv-need').first()).toBeAttached();
        await page.waitForTimeout(300);
        return river;
      };
      const needsOf = async (river: Locator) =>
        (await geometry(river)).lines.filter((l) => l.kind === 'needs');

      for (const theme of LAYOUT_THEMES)
        test(`one line for each batch waited for, at least 10 px from any other, in the colour of its queue, and words where none has room; axe in ${theme} @one-theme`, async ({
          page,
        }) => {
          const river = await open(page, theme);
          await check(river);
          const lines = await needsOf(river);
          const runs = lines.flatMap((l) =>
            l.points.slice(1).map(([x, y], i) => {
              const [px, py] = l.points[i]!;
              const upright = Math.abs(px - x) < 0.5;
              const [p, q] = upright ? [py, y] : [px, x];
              const [low, high] = [Math.min(p, q), Math.max(p, q)];
              return { from: l.from, upright, at: upright ? x : y, low, high };
            }),
          );
          const near = runs.flatMap((a, i) =>
            runs
              .slice(i + 1)
              .filter(
                (b) =>
                  a.from !== b.from &&
                  a.upright === b.upright &&
                  // A rounded corner takes 4 px of a run.
                  Math.min(a.high, b.high) - Math.max(a.low, b.low) > 8 &&
                  Math.abs(a.at - b.at) < 9.5,
              )
              .map((b) => `${a.from} ${b.from} at ${a.at} and ${b.at}`),
          );
          expect(near).toEqual([]);
          const drawn = await river.evaluate((el) => {
            const colour = (e: Element, of: 'stroke' | 'fill' | 'backgroundColor') =>
              getComputedStyle(e)[of];
            const marks = [...el.querySelectorAll('.bx-rv-head-mark')];
            return {
              needs: [...el.querySelectorAll('.bx-rv-need')].map((n) => ({
                from: n.getAttribute('data-from')!,
                colours: [
                  ...[...n.querySelectorAll('.bx-wg-edge, .bx-rv-return-start')].map((e) =>
                    colour(e, 'stroke'),
                  ),
                  ...[...n.querySelectorAll('.bx-wg-arrow, .bx-rv-return-node')].map((e) =>
                    colour(e, 'fill'),
                  ),
                ],
              })),
              marks: marks.map((m) => colour(m, 'backgroundColor')),
              seen: marks.every((m) => getComputedStyle(m).visibility === 'visible'),
              words: [...el.querySelectorAll('.bx-bb-return[data-kind="waits"]')].length,
            };
          });
          expect(new Set(drawn.needs.map((n) => n.from)).size).toBe(drawn.needs.length);
          expect(drawn.seen).toBe(true);
          expect(new Set(drawn.marks).size).toBe(4);
          for (const n of drawn.needs)
            expect([...new Set(n.colours)], n.from).toEqual([
              drawn.marks['abcd'.indexOf(n.from.at('live-'.length)!)],
            ]);
          expect(lines.length + drawn.words).toBeGreaterThan(25);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river-live-size"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(results.violations.map((v) => v.id)).toEqual([]);
        });

      test('the lines of the card or the line pointed at stand out, the others step back; the same with the keyboard @one-theme', async ({
        page,
      }) => {
        const river = await open(page, 'base');
        const state = () =>
          river.evaluate((el) =>
            [...el.querySelectorAll('.bx-wg-line')].map((l) => ({
              line: l.getAttribute('data-line')!,
              // B-106-T03: lines of one batch step back together, as one group.
              quiet: [l, l.closest('.bx-rv-need')].some(
                (e) => e && getComputedStyle(e).opacity !== '1',
              ),
            })),
          );
        expect((await state()).filter((l) => l.quiet)).toEqual([]);
        const card = river.locator('[data-batch-id="live-b2"]');
        await card.hover({ position: { x: 20, y: 12 } });
        await expect(river.locator('.bx-dependency-lines-quiet').first()).toBeAttached();
        for (const { line, quiet } of await state())
          expect(quiet, line).toBe(!line.split('->').includes('live-b2'));
        // On a line: it alone, or those that share the way under the pointer.
        const target = river.locator('.bx-wg-line[data-edge-kind="needs"]').first();
        const at = await target.locator('.bx-wg-edge').evaluate((p: SVGPathElement) => {
          const q = p.getPointAtLength(p.getTotalLength() - 5);
          const m = p.getScreenCTM()!;
          return { x: q.x * m.a + m.e, y: q.y * m.d + m.f };
        });
        await page.mouse.move(at.x, at.y);
        const line = await target.getAttribute('data-line');
        await expect(target).toHaveClass(/bx-dependency-lines-lit/);
        const loud = (await state()).filter((l) => !l.quiet).map((l) => l.line);
        expect(loud).toContain(line);
        expect(new Set(loud.map((l) => l.split('->')[0])).size).toBe(1);
        await page.mouse.move(1, 1);
        await expect(river.locator('.bx-dependency-lines-quiet')).toHaveCount(0);
        await card.locator('button').first().focus();
        await expect(river.locator('.bx-dependency-lines-quiet').first()).toBeAttached();
      });

      // B-106-T03: the owner of 𖣂 NERV 2026-12-22: "show on each line its one on hover", "not legend but motivation".
      test('a line pointed at says why, on every kind of line; one without a reason says so; no line takes a press from a card @one-theme', async ({
        page,
      }) => {
        const river = await open(page, 'base', 'river-live-size,river-landing-board');
        const tip = river.locator('.bx-rv-tip');
        const middle = (line: Locator, path: string, back = 0) =>
          line.locator(path).evaluate(async (p: SVGPathElement, end) => {
            p.scrollIntoView({ block: 'center' });
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            const all = p.getTotalLength();
            const at = p.getPointAtLength(end ? all - end : all / 2);
            const { x, y } = at.matrixTransform(p.getScreenCTM()!);
            return { x, y };
          }, back);
        const at = async (line: Locator, path = '.bx-wg-edge', back = 0) => {
          const { x, y } = await middle(line, path, back);
          await page.mouse.move(x, y);
        };
        const needs = river.locator('.bx-wg-line[data-edge-kind="needs"]');
        await at(needs.first(), '.bx-wg-edge', 14);
        await expect(tip).toContainText('waits: S-');
        const box = (await tip.boundingBox())!;
        expect(box.x >= 0 && box.x + box.width <= 1440 && box.y >= 0).toBe(true);
        expect(await tip.evaluate((t) => t.matches(':popover-open'))).toBe(true);
        // What a batch waits for with no line of its own is said at the line it is reached through.
        const also = river.locator('.bx-wg-line[aria-label*="also "]').first();
        await at(also, '.bx-wg-edge', 14);
        await expect(tip).toContainText(/also [ABCD]·1\d(, [ABCD]·1\d)*, through [ABCD]·1\d/);
        await at(river.locator('[data-line="live-a1->live-a2"]'));
        await expect(tip).toHaveText(/^\s*starts when A·11 ends, about/);
        await at(river.locator('[data-line="live-a4->live-a5"]'));
        await expect(tip).toHaveText(/^\s*no reason given\s*$/);
        await page.mouse.move(1, 1);
        await expect(tip).toHaveCount(0);
        // By keyboard, and Escape puts it away.
        await river.locator('[data-line="live-a1->live-a2"]').evaluate((l: SVGElement) => {
          l.focus({ focusVisible: true } as FocusOptions);
        });
        await expect(tip).toHaveText(/^\s*starts when A·11 ends/);
        await page.keyboard.press('Escape');
        await expect(tip).toHaveCount(0);

        const section = page.locator('section[data-bx-theme="base"]');
        const board = section.locator('[data-testid="river-fit"] bx-river');
        await section.locator('[data-return-lines]').click();
        await expect(board.locator('.bx-rv-return')).toHaveCount(3);
        const said = board.locator('.bx-rv-tip');
        for (const [from, why] of [
          ['red', '#965 sent back: the lint check fails on two files'],
          ['lb-512', '#507 failed: browser 3, a card loses its focus'],
          ['lb-a', 'S-105 moved: it waits for an answer until tomorrow'],
        ] as const) {
          await at(board.locator(`.bx-rv-return[data-from="${from}"]`), '.bx-rv-return-line');
          await expect(said).toHaveText(new RegExp(`^\\s*${why}\\s*$`));
          await expect(board.locator('.bx-rv-return[data-lit]')).toHaveCount(1);
          await expect(board.locator('.bx-lb-arrows')).toHaveCSS('opacity', '0.25');
        }
        const up = board.locator('.bx-lb-arrows g', {
          has: page.locator('[data-from="Queue D"][data-to="red"]'),
        });
        const start = await middle(up, '[data-arrow]', 0);
        const foot = await up.locator('[data-arrow]').evaluate((p: SVGPathElement) => {
          const { x, y } = p.getPointAtLength(12).matrixTransform(p.getScreenCTM()!);
          return { x, y };
        });
        expect(start.x).toBeGreaterThan(0);
        await page.mouse.move(foot.x, foot.y);
        await expect(said).toHaveText(/^\s*#967 waits for its review\s*$/);
        await expect(up).toHaveAttribute('data-look', 'lit');
        await expect(board.locator('.bx-rv-return[data-quiet]')).toHaveCount(3);

        // A line with the keyboard's focus: the arrows step back as for the pointer.
        await page.mouse.move(1, 1);
        await expect(board.locator('.bx-lb-arrows')).toHaveCSS('opacity', '1');
        await board
          .locator('.bx-wg-line[data-edge-kind="queue"]')
          .first()
          .evaluate((l: SVGElement) => l.focus({ focusVisible: true } as FocusOptions));
        await expect(board.locator('.bx-lb-arrows')).toHaveCSS('opacity', '0.25');
        await page.keyboard.press('Escape');
        await expect(said).toHaveCount(0);

        // Inside its edge a card is under no line: a press on it is the card's.
        const covered = await board.evaluate((el) =>
          [...el.querySelectorAll('bx-batch-band .bx-bb-frame, .bx-lb-card')].flatMap((c) => {
            c.scrollIntoView({ block: 'center' });
            const r = c.getBoundingClientRect();
            const spots: string[] = [];
            for (let y = r.top + 2; y < r.bottom - 2; y += 6)
              for (const x of [r.left + 2, r.right - 2])
                if (document.elementFromPoint(x, y)?.closest('[data-line]'))
                  spots.push(`${c.className} ${Math.round(x - r.left)},${Math.round(y - r.top)}`);
            return spots;
          }),
        );
        expect(covered).toEqual([]);
      });

      // B-105-T02: 16 lines of a plan of a live size were 16 more stops.
      test('with the keyboard a card is one stop and no line is: its lines light up, and where each goes and why is read and heard there; axe @one-theme', async ({
        page,
      }) => {
        const river = await open(page, 'base');
        await expect(river.locator('.bx-wg-line[data-edge-kind="queue"]')).toHaveCount(16);
        const stops = await river
          .locator('[data-line]')
          .evaluateAll((all) => all.filter((l) => (l as SVGElement).tabIndex >= 0).length);
        expect(stops).toBe(0);
        // The lines come after every card: Tab from the last control does not reach one.
        await river.locator('button:visible').last().focus();
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => !!document.activeElement?.closest('[data-line]'))).toBe(
          false,
        );

        const card = river.locator('[data-batch-id="live-b2"]');
        const button = card.locator('button').first();
        await button.focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
        await expect(button).toBeFocused();
        const lit = river.locator('.bx-dependency-lines-lit');
        const rows = river.locator('.bx-rv-tip > span');
        await expect(lit.first()).toBeAttached();
        for (const line of await lit.all())
          expect((await line.getAttribute('data-line'))!.split('->')).toContain('live-b2');
        await expect(rows).toHaveCount(await lit.count());
        await expect(rows.first()).toHaveText(/^Line from B·12 to B·11: starts when B·11 ends/);
        const heard = await button.evaluate(
          (b) => document.getElementById(b.getAttribute('aria-describedby')!)!.textContent!,
        );
        for (const row of await rows.allTextContents()) expect(heard).toContain(row.trim());
        await expect(button).toHaveAccessibleDescription(/Line from B·12 to B·11: starts when/);
        // The words stand beside the card, not over it.
        const [tip, box] = [
          (await river.locator('.bx-rv-tip').boundingBox())!,
          (await card.boundingBox())!,
        ];
        expect(tip.y >= box.y + box.height || tip.y + tip.height <= box.y).toBe(true);
        const results = await new AxeBuilder({ page })
          .include('section[data-bx-theme="base"] [data-testid="river-live-size"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
        await page.keyboard.press('Escape');
        await expect(rows).toHaveCount(0);
        await expect(button).toBeFocused();
      });

      // B-106-T03, review: the words, their place and the lit line are the latest input's, and none stays behind.
      for (const width of [1440, 390])
        test(`a line's reason goes with a tap beside it, a press outside and Escape; by keyboard it is that line's (${width} px) @one-theme`, async ({
          page,
        }) => {
          const river = await open(page, 'base');
          await page.setViewportSize({ width, height: 900 });
          const tip = river.locator('.bx-rv-tip');
          const cdp = await page.context().newCDPSession(page);
          await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
          const tap = async (x: number, y: number) => {
            await cdp.send('Input.dispatchTouchEvent', {
              type: 'touchStart',
              touchPoints: [{ x, y }],
            });
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          };
          const line = river.locator('[data-line="live-a1->live-a2"]');
          const place = () =>
            line.locator('.bx-wg-edge').evaluate(async (p: SVGPathElement) => {
              p.scrollIntoView({ block: 'center' });
              await new Promise((done) => setTimeout(done, 100));
              const { x, y } = p
                .getPointAtLength(p.getTotalLength() / 2)
                .matrixTransform(p.getScreenCTM()!);
              return { x, y };
            });
          const said = /^\s*starts when A·11 ends/;
          const say = async () => {
            const at = await place();
            await tap(at.x, at.y);
            await expect(tip).toHaveText(said);
            return at;
          };
          const at = await say();
          await tap(at.x + 60, at.y);
          await expect(tip).toHaveCount(0);
          // Outside the river: the page's own heading, brought beside it.
          await say();
          await page.evaluate(() => {
            const out = document.createElement('h2');
            out.id = 'outside';
            out.textContent = 'Outside';
            out.style.cssText = 'position: fixed; inset: 0 auto auto 0; margin: 0; z-index: 9';
            document.body.append(out);
            // A panel beside the river, that scrolls by itself.
            const log = document.createElement('div');
            log.id = 'log';
            log.style.cssText =
              'position: fixed; inset: auto auto 0 0; block-size: 20px; inline-size: 40px; overflow: auto';
            log.append(document.createElement('p'));
            (log.firstChild as HTMLElement).style.blockSize = '400px';
            document.body.append(log);
          });
          await tap(10, 10);
          await expect(tip).toHaveCount(0);
          await say();
          await page.evaluate(
            () =>
              new Promise((done) => {
                const log = document.querySelector('#log')!;
                log.addEventListener('scroll', () => requestAnimationFrame(done), { once: true });
                log.scrollTop = 100;
              }),
          );
          await expect(tip).toHaveText(said);
          // F-098 (deliberate change, the owner 2026-12-24): a line tapped is selected and keeps its words as the page
          // scrolls; Escape lets it go.
          await page.evaluate(() => scrollBy(0, 150));
          await expect(line).toHaveAttribute('aria-pressed', 'true');
          await page.keyboard.press('Escape');
          await expect(tip).toHaveCount(0);

          // The pointer rests on one line, the focus goes to another: the words and the light are the focus's.
          await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
          const rest = await place();
          await page.mouse.move(rest.x, rest.y);
          await expect(tip).toHaveText(said);
          const other = river.locator('.bx-wg-line[data-edge-kind="queue"]').nth(1);
          const near = async () => {
            const box = (await tip.boundingBox())!;
            const mid = await other.locator('.bx-wg-edge').evaluate((p: SVGPathElement) => {
              const { x, y } = p
                .getPointAtLength(p.getTotalLength() / 2)
                .matrixTransform(p.getScreenCTM()!);
              return { x, y };
            });
            return Math.min(Math.abs(box.y - mid.y), Math.abs(box.y + box.height - mid.y));
          };
          await other.evaluate((l: SVGElement) => {
            l.focus({ focusVisible: true } as FocusOptions);
          });
          const name = (await other.getAttribute('aria-label'))!;
          await expect
            .poll(async () => name.includes((await tip.innerText()).trim().split('\n')[0]!))
            .toBe(true);
          await expect(tip).not.toHaveText(said);
          await expect(other).toHaveClass(/bx-dependency-lines-lit/);
          await expect(line).toHaveClass(/bx-dependency-lines-quiet/);
          await expect.poll(near).toBeLessThan(30);
          // It goes with its line as the page scrolls, and comes back when the pointer has been elsewhere.
          await page.evaluate(() => scrollBy(0, 40));
          await expect.poll(near).toBeLessThan(30);
          const again = await line.locator('.bx-wg-edge').evaluate((p: SVGPathElement) => {
            const { x, y } = p
              .getPointAtLength(p.getTotalLength() / 2)
              .matrixTransform(p.getScreenCTM()!);
            return { x, y };
          });
          await page.mouse.move(again.x, again.y);
          await expect(tip).toHaveText(said);
          await page.mouse.move(1, 60);
          await expect(tip).not.toHaveText(said);
          await expect.poll(near).toBeLessThan(30);
          await other.evaluate((l: SVGElement) => l.blur());
          await expect(tip).toHaveCount(0);
          // Escape, with the focus outside the river.
          await page.mouse.move(again.x, again.y);
          await expect(tip).toHaveText(said);
          await page.keyboard.press('Escape');
          await expect(tip).toHaveCount(0);
        });

      test('the lines follow a card that grows by itself, and the stacked look @one-theme', async ({
        page,
      }) => {
        const river = await open(page, 'base');
        // Every line still ends on its cards and crosses none (`check`), so none stayed where the cards were.
        await river
          .locator('[data-batch-id="live-c1"]')
          .evaluate((e: HTMLElement) => (e.style.paddingBlockEnd = '57px'));
        await page.waitForTimeout(300);
        await check(river);
        // As a font that comes late.
        await river.evaluate((e: HTMLElement) => (e.style.lineHeight = '1.9'));
        await page.waitForTimeout(300);
        await check(river);
      });
    });

    // F-033-T52 (𖣂 NERV:F-238-T04, owner drawing 2026-12-22): four queues beside a 320 px panel at 1440 px.
    test('river fits beside a panel (F-033-T52): columns from 264 down to 208 px, one width for queues, landers and trains, lines still off the cards; narrower it scrolls sideways', async ({
      page,
    }) => {
      await openTheme(page, 'base', 'river-landing-board');
      await page.setViewportSize({ width: 1440, height: 1100 });
      const demo = page.locator('section[data-bx-theme="base"] [data-testid="river-fit"]');
      const river = demo.locator('bx-river');
      // F-033-T55 (deliberate change): the lines of every card, by the host's switch.
      await page
        .locator('section[data-bx-theme="base"] [data-all-lines]')
        .evaluate((b: HTMLElement) => b.click());
      await river.scrollIntoViewIfNeeded();
      const measure = () =>
        river.evaluate((el) => {
          const box = (n: Element) => n.getBoundingClientRect();
          const area = el.querySelector('.bx-rv-scroll')!;
          const heads = [...el.querySelectorAll('.bx-rv-head')].map(box);
          const row = [
            ...el.querySelectorAll('.bx-rv-zone[data-zone="running"] bx-batch-band'),
          ].map(box);
          const repos = [...el.querySelectorAll('[data-repo]')].map((repo) => ({
            lander: box(repo.querySelector('[data-row="landers"]')!),
            train: box(repo.querySelector('[data-row="trains"] .bx-lb-card')!),
          }));
          const arrows = [...el.querySelectorAll<SVGPathElement>('[data-arrow="queue"]')].map(
            (a) => {
              const m = a.getScreenCTM()!;
              const at = (n: number) => a.getPointAtLength(n).matrixTransform(m).x;
              return {
                queue: a.getAttribute('data-from')!,
                to: a.getAttribute('data-to')!,
                start: at(0),
                end: at(a.getTotalLength()),
              };
            },
          );
          const ids = [...el.querySelectorAll('[data-repo]')].map((n) =>
            n.getAttribute('data-repo')!,
          );
          return {
            sideways: area.scrollWidth - area.clientWidth,
            right: box(area).right,
            heads: heads.map((b) => ({ left: b.left, right: b.right, width: b.width })),
            cards: [...row, ...repos.flatMap((x) => [x.lander, x.train])].map((b) => ({
              left: b.left,
              width: b.width,
            })),
            arrows,
            ids,
          };
        });
      const hold = async (width: number | null, column: [number, number], sideways: boolean) => {
        await demo.evaluate((el, w) => {
          (el as HTMLElement).style.inlineSize = w === null ? '' : `${w}px`;
        }, width);
        // The lines and arrows follow on the next frames.
        await expect
          .poll(async () => {
            const m = await measure();
            return m.arrows.every((a) => {
              const h = m.heads[['Queue A', 'Queue B', 'Queue C', 'Queue D'].indexOf(a.queue)]!;
              const l = m.heads[m.ids.indexOf(a.to)]!;
              return (
                a.start > h.left &&
                a.start < h.right &&
                Math.abs(a.end - (l.left + l.right) / 2) < 1.5
              );
            });
          })
          .toBe(true);
        const m = await measure();
        expect(m.heads.length).toBe(4);
        expect(m.arrows.length).toBe(7);
        for (const h of m.heads) {
          expect(h.width, String(width)).toBeGreaterThanOrEqual(column[0] - 0.5);
          expect(h.width, String(width)).toBeLessThanOrEqual(column[1] + 0.5);
        }
        for (const c of m.cards) {
          const h = m.heads.find((x) => Math.abs(x.left - c.left) < 1);
          expect(h, 'a card stands in a queue column').toBeDefined();
          expect(Math.abs(c.width - m.heads[0]!.width)).toBeLessThan(1);
        }
        for (const [i, h] of m.heads.slice(1).entries())
          expect(h.left - m.heads[i]!.right).toBeGreaterThanOrEqual(11.5);
        if (sideways) expect(m.sideways).toBeGreaterThan(0);
        else {
          expect(m.sideways).toBe(0);
          expect(m.heads.at(-1)!.right).toBeLessThanOrEqual(m.right + 0.5);
        }
        await check(river);
      };
      // Beside the panel, then a river as wide as the drawing's, then narrower than the least.
      // B-106 (deliberate change): with every line on, the columns give up to 2 px to the gaps.
      await hold(null, [206, 263], false);
      await hold(1276, [206, 212], false);
      await hold(1100, [206, 208], true);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    });
  });

  // F-033-T56 (owner 2026-12-22, deliberate change): the Zoom select and Ctrl-wheel tests of F-033-T03 and T11 go.
  for (const theme of LAYOUT_THEMES)
    test(`river list (F-033-T56): Group by on its head, Day by default; a change moves neither the now line nor what stands above the list; a small select on a phone; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await openTheme(page, theme, 'river');
      const at = `section[data-bx-theme="${theme}"] [data-testid="river"]`;
      const river = page.locator(at);
      const area = river.locator('.bx-rv-scroll');
      const group = river.getByRole('group', { name: 'Group by' });
      await expect(river.getByRole('combobox')).toHaveCount(0);
      await expect(group.getByRole('button', { name: 'Day' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      const places = () =>
        river.evaluate((el) =>
          ['.bx-rv-now', '.bx-rv-pool-head'].map(
            (s) =>
              el.querySelector(s)!.getBoundingClientRect().top -
              el.querySelector('.bx-rv-scroll')!.getBoundingClientRect().top,
          ),
        );
      const axe = async () => {
        const results = await new AxeBuilder({ page })
          .include(at)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
      };
      // With the list at the end of a short area, where a shorter list leaves less to scroll, and in a tall one.
      for (const height of ['320px', '2000px']) {
        await river.evaluate(
          (el, h) => (el as HTMLElement).style.setProperty('--bx-river-max-height', h),
          height,
        );
        await group.scrollIntoViewIfNeeded();
        await area.evaluate((el) => (el.scrollTop = 100000));
        await group.evaluate((el) => el.scrollIntoView({ block: 'nearest' }));
        await page.waitForTimeout(150);
        for (const name of ['Month', 'All', 'Week', 'Day']) {
          const before = await places();
          await group.getByRole('button', { name }).click();
          await expect(group.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
          await page.waitForTimeout(100);
          const after = await places();
          for (const i of [0, 1])
            expect(Math.abs(after[i]! - before[i]!), `${name}, ${height}`).toBeLessThanOrEqual(1);
          if (name === 'All') await expect(river.locator('[data-pool-step]')).toHaveCount(0);
        }
      }
      await axe();
      await page.setViewportSize({ width: 390, height: 800 });
      const select = river.getByRole('combobox', { name: 'Group by' });
      await expect(select).toHaveValue('day');
      await expect(group).toHaveCount(0);
      await select.selectOption({ label: 'Month' });
      await expect(river.locator('[data-pool-step]')).toHaveCount(0);
      const head = (await river.locator('.bx-rv-pool-head').boundingBox())!;
      const box = (await select.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(head.x + head.width + 1);
      await axe();
      await page.setViewportSize({ width: 320, height: 800 });
      await expect(river.getByRole('group', { name: 'Not in a batch yet' })).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });

  for (const theme of LAYOUT_THEMES)
    test(`river (F-033-T07): a Landing zone with the train and its PR cells, the past by train under a day line, axe in ${theme}, no horizontal scroll at 320 px @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'river');
      const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river"]`);
      const landing = river.getByRole('group', { name: 'Landing' });
      await expect(landing.locator('.bx-rv-train-head')).toHaveText(/Train 4\s*running/);
      await expect(landing.locator('.bx-rv-pr')).toHaveText([
        // F-033-T36 (deliberate change): a middle dot before the state; #42 counts its checks.
        /#41\s*opens in a new tab\s*·\s*passed/,
        /#42\s*·\s*controlli 2 di 5/,
        /#43\s*·\s*failed/,
        /#44\s*·\s*waiting/,
      ]);
      await expect(landing.getByRole('link', { name: '#41' })).toBeVisible();
      // Owner 2026-12-11: the train's progress bar, PRs merged out of its PRs, in words.
      const merged = landing.getByRole('meter', { name: '1 of 4 merged' });
      await expect(merged).toHaveAttribute('aria-valuenow', '1');
      await expect(merged).toHaveAttribute('aria-valuemax', '4');
      const past = river.locator('[data-zone="past"]');
      await expect(past.locator('.bx-rv-dayline')).toHaveText('Tue 9 Dec');
      await expect(past.locator('.bx-rv-dayline bx-icon svg')).toBeVisible();
      // F-033-T19 (deliberate change): a landed train is one row; a click shows the batches it carried.
      const row = past.getByRole('button', { name: /^Train 3 · 1 PR · checks passed/ });
      await row.click();
      await expect(
        past.getByRole('group', { name: 'Train 3' }).locator('[data-batch-id="r-1"]'),
      ).toBeVisible();
      await row.click();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await page.setViewportSize({ width: 320, height: 800 });
      await expect(landing).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

  test.describe('river trains (F-033-T17)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`CI jobs in words with a failed-job run link, reruns, expected merge time and PR project/ID/title cells, axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'river');
          await page.setViewportSize({ width, height: 900 });
          const river = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="river-queues"]`,
          );
          await river.scrollIntoViewIfNeeded();
          const landing = river.getByRole('group', { name: 'Landing' });
          await expect(landing.locator('.bx-rv-train-head')).toContainText('1 rerun');
          await expect(landing.locator('.bx-rv-train-head')).toContainText('expected ~16:55');
          await expect(landing.locator('.bx-rv-pr')).toHaveText([
            // F-033-T36 (deliberate change): a middle dot before the state.
            /📡\s*Relay\s*#51\s*opens in a new tab\s*Wire the packet parser\s*·\s*passed/,
            /🛰\s*Beacon\s*#18\s*Calibrate the sweep\s*·\s*running/,
          ]);
          await expect(landing.getByRole('link', { name: '#51' })).toHaveAttribute(
            'href',
            '#river-pr-51',
          );
          await expect(landing.locator('.bx-rv-job')).toHaveText([
            /Linux\s*passed/,
            /Browser\s*running/,
            /Windows\s*rerun/,
            /macOS\s*cancelled with no runner/,
            /Audit\s*queued/,
            /Smoke\s*failed\s*packet\.spec/,
          ]);
          await expect(landing.getByRole('link', { name: 'Smoke' })).toHaveAttribute(
            'href',
            '#river-job-smoke',
          );
          await expect(landing.getByRole('link', { name: 'Linux' })).toHaveCount(0);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${theme} at ${width}`).toBeLessThanOrEqual(0);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river-queues"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
        });
  });

  test.describe('river lands with the train (F-033-T18)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`a running batch's arrow up to the Landing zone says it lands with the next train, one line, axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'river');
          await page.setViewportSize({ width, height: 900 });
          const river = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="river-queues"]`,
          );
          await river.scrollIntoViewIfNeeded();
          const mark = river.locator('[data-zone="running"] .bx-rv-lands');
          await expect(mark).toHaveCount(1);
          await expect(mark).toHaveText(/↑\s*lands with the next train/);
          await expect(mark).toHaveAttribute('title', 'lands with the next train');
          // Above its band, below the Landing zone.
          const landing = (await river.locator('[data-zone="landing"]').boundingBox())!;
          const box = (await mark.boundingBox())!;
          const band = (await river.locator('bx-batch-band[data-batch-id="q-1"]').boundingBox())!;
          expect(box.y).toBeGreaterThan(landing.y + landing.height - 1);
          expect(box.y + box.height).toBeLessThanOrEqual(band.y + 1);
          // One line.
          const lineHeight = await mark.evaluate((el) =>
            parseFloat(getComputedStyle(el).lineHeight),
          );
          expect(box.height).toBeLessThan(lineHeight * 1.5 + 8);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${theme} at ${width}`).toBeLessThanOrEqual(0);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river-queues"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
        });
  });

  test.describe('river past by train (F-033-T19)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`one compact line per landed train under the scroll-up head, axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'river-as-the-approved-mock');
          await page.setViewportSize({ width, height: 900 });
          const river = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="river-mock"]`,
          );
          await river.scrollIntoViewIfNeeded();
          const past = river.locator('[data-zone="past"]');
          await expect(past.locator('.bx-rv-past-head')).toHaveText(
            /▲\s*Past: scroll up for earlier trains\s*· 1 landed/,
          );
          // B-096-T02 (deliberate change): the whole past is drawn, above its head line; nothing opens it.
          await expect(past.locator('.bx-rv-past-head button')).toHaveCount(0);
          const row = past.getByRole('button', { name: /^Train #1471/ });
          await expect(row).toHaveText('Train #1471 · landed 19:40 · 2 PRs · checks passed');
          await expect(past.locator('bx-meter')).toHaveCount(0);
          await expect(past.locator('.bx-rv-pr')).toHaveCount(0);
          if (width === 1440) {
            const box = (await row.boundingBox())!;
            const lineHeight = await row.evaluate((el) =>
              parseFloat(getComputedStyle(el).lineHeight),
            );
            expect(box.height).toBeLessThan(lineHeight * 1.5 + 16);
          }
          await row.click();
          await expect(row).toHaveAttribute('aria-expanded', 'true');
          await expect(past.locator('.bx-rv-pr')).toHaveCount(2);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${theme} at ${width}`).toBeLessThanOrEqual(0);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
        });
  });

  // F-033-T28 (found by 𖣂 NERV:F-181-T31): a past batch in no train under a day line for its day, after the train
  // of that day; a past band leaves out hours left.
  test.describe('river past batch with no train (F-033-T28)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`under its day line in time order, no hours left, axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'river');
          await page.setViewportSize({ width, height: 900 });
          const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river"]`);
          await river.scrollIntoViewIfNeeded();
          const past = river.locator('[data-zone="past"]');
          await expect(past.locator('.bx-rv-dayline')).toHaveText('Tue 9 Dec');
          const order = await past
            .locator('.bx-rv-dayline, .bx-rv-past, .bx-rv-past-day')
            .evaluateAll((nodes) =>
              nodes.map(
                (n) =>
                  n.getAttribute('data-train-id') ??
                  n.getAttribute('data-past-day') ??
                  n.textContent?.trim(),
              ),
            );
          expect(order).toEqual(['Tue 9 Dec', 't-1', 'Tue 9 Dec']);
          // Its own heading and separator, so it does not read as the train row's content.
          const loose = past.locator('.bx-rv-past-day .bx-rv-past-loose');
          await expect(loose).toHaveText('Not in a train');
          await expect(loose).toHaveCSS('border-top-style', 'dashed');
          const band = past
            .getByRole('group', { name: 'Tue 9 Dec' })
            .locator('[data-batch-id="r-8"]');
          await expect(band).toBeVisible();
          await expect(band).toContainText('10/10 fatti');
          await expect(band).not.toContainText('h rimaste');
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${theme} at ${width}`).toBeLessThanOrEqual(0);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
        });
  });

  test.describe('river Landing as the mock (F-033-T27)', () => {
    for (const theme of LAYOUT_THEMES)
      test(`the merged count at the right of the zone head, a two-row train box; axe clean in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'river-as-the-approved-mock,river');
        await page.setViewportSize({ width: 1440, height: 1036 });
        const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`);
        await river.scrollIntoViewIfNeeded();
        const zone = river.locator('[data-zone="landing"]');
        const label = (await zone.locator('.bx-rv-zone-label').boundingBox())!;
        const count = zone.locator('.bx-rv-landing-count');
        // F-033-T32 (deliberate change): lowercase, as the mock.
        await expect(count).toHaveText('train #1478 · 1 of 3 merged');
        const right = (await count.boundingBox())!;
        const box = (await zone.boundingBox())!;
        expect(Math.abs(right.y + right.height / 2 - (label.y + label.height / 2))).toBeLessThan(4);
        expect(box.x + box.width - (right.x + right.width)).toBeLessThan(16);
        // The train: its head with started and the expected time, then one row of PR chips; no meter here.
        const train = zone.locator('.bx-rv-train');
        await expect(train.locator('.bx-rv-train-head')).toHaveText(
          /Train #1478.*started 22:10 · about 22:40/,
        );
        await expect(train.locator('bx-meter')).toHaveCount(0);
        const tops = await train
          .locator('.bx-rv-pr')
          .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
        expect(tops).toHaveLength(3);
        expect(new Set(tops).size).toBe(1);
        const head = (await train.locator('.bx-rv-train-head').boundingBox())!;
        const chips = (await train.locator('.bx-rv-prs').boundingBox())!;
        expect(chips.y).toBeGreaterThanOrEqual(head.y + head.height - 1);
        expect((await train.boundingBox())!.height).toBeLessThan(head.height + chips.height + 32);
        await expect(train).toHaveCSS('border-top-style', 'solid');
        // F-033-T32: the name in plain bold, no border or badge, then a muted '· started'.
        const open = train.locator('.bx-rv-train-open');
        await expect(open).toHaveCSS('border-top-style', 'none');
        await expect(open.locator('bx-badge')).toHaveCount(0);
        await expect(train.locator('.bx-rv-train-head')).toHaveText(
          /^Train #1478\s*running\s*·\s*started 22:10 · about 22:40$/,
        );
        // A host keeps the meter by default (owner 2026-12-11).
        const queues = page.locator(
          `section[data-bx-theme="${theme}"] [data-testid="river-queues"]`,
        );
        // F-033-T40: the merged meter stays, and the CI jobs meter sits beside it (a second bx-meter).
        await expect(queues.locator('.bx-rv-train bx-meter.bx-rv-train-progress')).toHaveCount(1);
        const jobs = queues.locator('.bx-rv-train bx-meter.bx-rv-train-jobs');
        await expect(jobs).toHaveCount(1);
        await expect(jobs).toHaveAttribute('aria-label', /^\d+\/\d+ done · (failed|running): /);
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          theme,
        ).toEqual([]);
      });
  });

  test.describe('river time axis (F-033-T20)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`a rail of times left of the queues with a day line across, axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'river-as-the-approved-mock');
          await page.setViewportSize({ width, height: 900 });
          const river = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="river-mock"]`,
          );
          await river.scrollIntoViewIfNeeded();
          const running = river.locator('[data-zone="running"]');
          await expect(running.locator('.bx-rv-axisday')).toHaveText('Fri 12');
          await expect(river.locator('[data-zone="queued"]')).toHaveCount(0);
          if (width === 320) {
            // One queue at a time: only the rows with a band in Queue A.
            await expect(running.locator('.bx-rv-rail')).toHaveText(['22:30', '07:30']);
          } else {
            await expect(running.locator('.bx-rv-rail')).toHaveText(['22:30', '01:00', '07:30']);
            // The rail is left of the first column, each time level with its row.
            const rail = (await running.locator('.bx-rv-rail').nth(1).boundingBox())!;
            const c1 = (await river.locator('bx-batch-band[data-batch-id="m-c1"]').boundingBox())!;
            const firstCol = (await running.locator('.bx-rv-col').first().boundingBox())!;
            expect(rail.x + rail.width).toBeLessThanOrEqual(firstCol.x + 1);
            expect(Math.abs(rail.y - c1.y)).toBeLessThan(24);
            // The day line runs across the queues, above the 01:00 row.
            const day = (await running.locator('.bx-rv-axisday').boundingBox())!;
            expect(day.y + day.height).toBeLessThanOrEqual(c1.y + 1);
            expect(day.width).toBeGreaterThan(firstCol.width);
          }
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${theme} at ${width}`).toBeLessThanOrEqual(0);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
        });
  });

  // F-033-T30, F-033-T31, B-061 (owner 2026-12-14 on NERV's River against mock2-1440.png).
  // F-033-T45 (owner 2026-12-19, "keep the band notes"): a host that stacks by default keeps each band's note line.
  test('river stacked notes (B-106-T07): a shortened note shows its whole text on hover and on a press @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'river-stacked-note');
    const river = page.locator('section[data-bx-theme="base"] [data-testid="river-stacked-note"]');
    const note = river.locator('bx-batch-band[data-batch-id="sn-1"] .bx-bb-note');
    const all = 'waiting for review by two people · S-82 ~18:10, S-83 ~19:00';
    await expect(note).toHaveAttribute('title', all);
    await note.getByRole('button').focus();
    await page.keyboard.press('Enter');
    await expect(note.locator('bx-popover')).toHaveText(all);
    await expect(note.locator('bx-popover')).toBeInViewport({ ratio: 0.99 });
  });

  test('river stacked notes (F-033-T45): each stacked band keeps its note between the head and the cards; axe clean in base, light and dark @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'river-stacked-note');
    await page.setViewportSize({ width: 1440, height: 900 });
    const section = page.locator('section[data-bx-theme="base"]');
    const river = section.locator('[data-testid="river-stacked-note"]');
    await river.scrollIntoViewIfNeeded();
    const band = river.locator('bx-batch-band[data-batch-id="sn-1"]');
    const note = band.locator('.bx-bb-note');
    await expect(note).toHaveText('waiting for review · S-82 ~18:10');
    // F-033-T70: the line of its own stands between the head and the note.
    const lead = (await band.locator('.bx-bb-note-lead').boundingBox())!;
    expect(lead.y + lead.height).toBeLessThanOrEqual((await note.boundingBox())!.y + 1);
    await expect(river.locator('bx-batch-band[data-batch-id="sn-2"] .bx-bb-note')).toHaveText(
      'Steps finished · closing sweep next',
    );
    // F-033-T59 (deliberate change to F-033-T30, owner 2026-12-23: the bar stays in both views).
    await expect(band.locator('bx-meter')).toHaveCount(1);
    // Laid out in the stacked band: one line under the head, above the cards, inside the frame.
    const head = (await band.locator('.bx-bb-head').boundingBox())!;
    const line = (await note.boundingBox())!;
    const stack = (await band.locator('.bx-bb-stack').boundingBox())!;
    const frame = (await band.locator('.bx-bb-frame').boundingBox())!;
    expect(line.y).toBeGreaterThanOrEqual(head.y + head.height - 1);
    expect(stack.y).toBeGreaterThanOrEqual(line.y + line.height - 1);
    expect(line.x).toBeGreaterThanOrEqual(frame.x);
    expect(line.x + line.width).toBeLessThanOrEqual(frame.x + frame.width + 0.5);
    expect(await note.evaluate((n) => getComputedStyle(n).whiteSpace)).toBe('nowrap');
    for (const mode of ['light', 'dark']) {
      await section.evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      const results = await new AxeBuilder({ page })
        .include('section[data-bx-theme="base"] [data-testid="river-stacked-note"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        mode,
      ).toEqual([]);
    }
  });

  // F-033-T44 (asked by 𖣂 NERV:B-441-T06): a queue's runner and state ran over the next head and its ⋯ covered it.
  // One test per width and theme: the three widths in one took 94 of its 120 s on CI.
  for (const theme of LAYOUT_THEMES)
    for (const width of [1440, 1024, 390])
      test(`river queue status (F-033-T44): name, status and ⋯ never overlap with 1 to 6 queues, no card moves, all of it opens in full; axe (${theme}, ${width} px) @one-theme`, async ({
        page,
      }) => {
        test.setTimeout(process.env['CI'] ? 120_000 : 90_000);
        await openTheme(page, theme, 'river-queue-status');
        const root = page.locator('[data-testid="river-queue-status"]');
        const river = root.locator('bx-river');
        const axe = async (what: string) => {
          const results = await new AxeBuilder({ page })
            .include('[data-testid="river-queue-status"]')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`),
            what,
          ).toEqual([]);
        };
        await page.setViewportSize({ width, height: 900 });
        let top: number | null = null;
        for (const [language, names] of [
          ['en', 'short'],
          ['en', 'long'],
          ['it', 'long'],
          ['it', 'short'],
        ]) {
          for (const count of [1, 2, 3, 6, 4]) {
            await root.getByRole('button', { name: `Queues: ${count}` }).click();
            const what = `${width} px, ${count} queues, ${language}, ${names} names`;
            await expect(river.locator('.bx-rv-status'), what).toHaveCount(
              width === 390 ? 1 : count,
            );
            const bad = await river.evaluate((el, short) => {
              const out: string[] = [];
              const box = (n: Element) => n.getBoundingClientRect();
              const heads = [...el.querySelectorAll('.bx-rv-head')];
              heads.forEach((head, i) => {
                const parts = [
                  ...head.querySelectorAll(
                    '.bx-rv-head-name, .bx-rv-head-start, .bx-rv-head-meta, .bx-rv-more, .bx-rv-status',
                  ),
                ];
                for (const [a, part] of parts.entries()) {
                  const p = box(part);
                  if (p.right > box(head).right + 0.5) out.push(`${i} ${part.className} runs over`);
                  for (const other of parts.slice(a + 1)) {
                    const o = box(other);
                    const across = Math.min(p.right, o.right) - Math.max(p.left, o.left);
                    const down = Math.min(p.bottom, o.bottom) - Math.max(p.top, o.top);
                    // The status is a 24 px target round smaller words: it may reach 6 px into the line above.
                    const status = other.classList.contains('bx-rv-status');
                    if (across > 0.5 && down > (status ? 6.5 : 0.5) && p.width > 0)
                      out.push(`${i} ${part.className} on ${other.className}`);
                  }
                }
                const words = head.querySelector('.bx-rv-status > span')!;
                if (words.scrollWidth > words.clientWidth) out.push(`${i} status cut`);
                // The approved drawing: the runner at the column's right end, right before the ⋯.
                const runner = head.querySelector('.bx-rv-head-meta');
                const menu = head.querySelector('.bx-rv-more');
                const runnerText = document.createRange();
                if (runner) runnerText.selectNodeContents(runner);
                if (
                  short &&
                  runner &&
                  menu &&
                  box(menu).left - runnerText.getBoundingClientRect().right > 8
                )
                  out.push(`${i} the runner is away from the ⋯`);
                const name = head.querySelector('.bx-rv-head-name');
                if (short && name && name.scrollWidth > name.clientWidth) out.push(`${i} name cut`);
              });
              return out;
            }, names === 'short');
            expect(bad, what).toEqual([]);
            // No card moves, a later queue's dashed head (the sixth) included. Six tabs take two rows on a phone.
            const y = await river.evaluate(
              (el) =>
                el.querySelector('bx-batch-band')!.getBoundingClientRect().top -
                el.getBoundingClientRect().top,
            );
            if (width > 390) expect(Math.abs(y - (top ??= y)), what).toBeLessThan(0.5);
          }
          if (names === 'long' && language === 'en')
            await root.getByRole('button', { name: 'English / Italiano' }).click();
          else await root.getByRole('button', { name: 'Short / long names' }).click();
        }
        await root.getByRole('button', { name: 'Short / long names' }).click();
        await root.getByRole('button', { name: 'English / Italiano' }).click();
        if (width === 390) {
          // Each other queue's state shows on its own tab: a mark, and its words.
          const tab = river.getByRole('tab', { name: 'Q-03 stuck since 10:08' });
          await expect(tab.locator('bx-icon')).toBeVisible();
          // The marks leave four queues on one row of a phone's River (about 324 px wide in 𖣂 NERV).
          const widths = await river
            .getByRole('tab')
            .evaluateAll((all) => all.map((t) => t.getBoundingClientRect().width));
          expect(widths.reduce((a, b) => a + b, 0) + 3 * 8).toBeLessThanOrEqual(324);
          await expect(
            river.getByRole('tab', { name: 'Q-04 needs you since 10:08' }),
          ).toBeVisible();
          await river.getByRole('tab', { name: 'Q-04' }).click();
        }
        // A stuck queue and one that needs the owner differ by their mark, on the heads and on the tabs.
        const marks = await river
          .locator(
            width === 390
              ? '[role="tab"] bx-icon path:first-child'
              : '.bx-rv-status bx-icon path:first-child',
          )
          .evaluateAll((all) => all.map((p) => p.getAttribute('d')));
        expect(new Set(marks).size, `${width} px: ${marks.join(' | ')}`).toBe(4);
        // The last queue's whole status, by keyboard; Escape closes it and focus stays on the opener.
        const status = river.locator('.bx-rv-status').last();
        await expect(status).toHaveAccessibleName('Q-04: needs you since 10:08');
        await status.focus();
        await page.keyboard.press('Enter');
        const panel = river.locator('bx-popover.bx-rv-status-pop:visible');
        await expect(panel).toHaveCount(1);
        await expect(panel).toBeInViewport({ ratio: 0.99 });
        const over = await panel.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 6));
        });
        expect(over, `${width} px: the panel lies over the cards`).toBe(true);
        await axe(`${width} px, open`);
        // A press on its words is not a drag of the river: it stays open and keeps the focus.
        await panel.locator('p').last().click();
        await expect(panel).toBeVisible();
        expect(await panel.evaluate((el) => el.contains(document.activeElement))).toBe(true);
        // A dialog opened from it gives the focus back to it.
        await panel.evaluate((el) => {
          const dialog = document.createElement('dialog');
          dialog.id = 'over-panel';
          dialog.innerHTML = '<button type="button">Save</button>';
          document.body.append(dialog);
          const open = document.createElement('button');
          open.type = 'button';
          open.id = 'open-dialog';
          open.textContent = 'Rename';
          open.addEventListener('click', () => dialog.showModal());
          el.append(open);
        });
        await page.locator('#open-dialog').click();
        await page.locator('#over-panel button').click();
        await expect(page.locator('#over-panel button')).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.locator('#open-dialog')).toBeFocused();
        await expect(panel).toBeVisible();
        await page.evaluate(() => {
          document.querySelector('#over-panel')!.remove();
        });
        await page.keyboard.press('Escape');
        await expect(panel).toHaveCount(0);
        await page.evaluate(() => document.querySelector('#open-dialog')!.remove());
        await expect(status).toBeFocused();
        // The focus ring stays under the name and the runner.
        const ring = await status.evaluate((el) => {
          const line = el.closest('.bx-rv-head')!.querySelector('.bx-rv-head-name');
          if (!line) return null;
          const words = document.createRange();
          words.selectNodeContents(line);
          const own = getComputedStyle(el);
          const inner = getComputedStyle(el, '::after');
          const drawn = own.outlineStyle !== 'none' ? own : inner;
          const inset = drawn === inner ? parseFloat(inner.top) : 0;
          return {
            style: drawn.outlineStyle,
            top:
              el.getBoundingClientRect().top +
              inset -
              parseFloat(drawn.outlineWidth) -
              parseFloat(drawn.outlineOffset),
            words: words.getBoundingClientRect().bottom,
          };
        });
        if (width > 390) {
          expect(ring!.style).toBe('solid');
          expect(ring!.top, `${width} px: the ring`).toBeGreaterThanOrEqual(ring!.words - 0.5);
        }
        // Tab away closes it, so it hides nothing that has the focus.
        await page.keyboard.press('Enter');
        await expect(panel).toHaveCount(1);
        await page.keyboard.press('Tab');
        await expect(status).not.toBeFocused();
        await expect(panel).toHaveCount(0);
        const note = river.locator('.bx-bb-note-text').last();
        await note.focus();
        await page.keyboard.press('Enter');
        const whole = river.locator('bx-popover.bx-bb-note-pop:visible');
        await expect(whole).toHaveText('S-92 now · S-93 ~12:30, then the closing sweep');
        await expect(whole).toBeInViewport({ ratio: 0.99 });
        await axe(`${width} px, note open`);
        await page.keyboard.press('Escape');
        await expect(whole).toHaveCount(0);
      });

  // F-033-T49 (owner layout approved 2026-12-22): from the bottom up the queues, the now line, the landers, the trains.
  for (const theme of THEMES)
    test(`river with a landing board (F-033-T49, B-093): landers as wide as a queue column, trains above them, all above the now line, arrows up from the queues clear of every text; axe at 1440 px in ${theme} @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1100 });
      await openTheme(page, theme, 'river-landing-board');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const river = section.locator('[data-testid="river-landing-board"]');
      await river.scrollIntoViewIfNeeded();
      await expect(river.locator('[data-zone="landing"]')).toHaveCount(0);
      const measure = (root: Locator) =>
        root.evaluate((el) => {
          const box = (n: Element) => {
            const r = n.getBoundingClientRect();
            return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
          };
          const inside = (x: number, y: number, r: ReturnType<typeof box>) =>
            x > r.left && x < r.right && y > r.top && y < r.bottom;
          const repos = [...el.querySelectorAll('[data-repo]')].map((repo) => ({
            id: repo.getAttribute('data-repo')!,
            lander: box(repo.querySelector('[data-row="landers"]')!),
            trains: [...repo.querySelectorAll('[data-row="trains"] .bx-lb-card')].map(box),
          }));
          const heads = [...el.querySelectorAll('.bx-rv-head')].map(box);
          const now = box(el.querySelector('.bx-rv-now')!);
          const texts = [
            ...el.querySelectorAll(
              '.bx-lb-card, .bx-rv-now > span, .bx-rv-head > *, .bx-rv-past-row, .bx-rv-zone-label',
            ),
          ].map(box);
          const points = (p: SVGGeometryElement) => {
            const m = p.getScreenCTM()!;
            const n = p.getTotalLength();
            return Array.from({ length: Math.floor(n / 2) + 1 }, (_, i) =>
              p.getPointAtLength(i * 2).matrixTransform(m),
            );
          };
          const arrows = [...el.querySelectorAll<SVGGeometryElement>('[data-arrow]')].map((a) => {
            const at = points(a);
            return {
              kind: a.getAttribute('data-arrow'),
              repo: a.getAttribute('data-to'),
              queue: a.getAttribute('data-from'),
              start: { x: at[0]!.x, y: at[0]!.y },
              end: { x: at.at(-1)!.x, y: at.at(-1)!.y },
              overText: at.filter((q) => texts.some((r) => inside(q.x, q.y, r))).length,
            };
          });
          const cards = [...el.querySelectorAll('.bx-lb-card')].map(
            (c) => getComputedStyle(c).backgroundColor,
          );
          const lines = [...el.querySelectorAll<SVGGeometryElement>('.bx-rv-lines .bx-wg-edge')];
          const boards = [...el.querySelectorAll('.bx-lb-card')].map(box);
          const overCards = lines
            .flatMap(points)
            .filter((q) => boards.some((r) => inside(q.x, q.y, r))).length;
          return { repos, heads, now, arrows, cards, lines: lines.length, overCards };
        });

      const m = await measure(river);
      expect(m.repos.map((r) => r.id)).toEqual(['red', 'blue', 'green']);
      expect(m.heads.length).toBe(4);
      m.repos.forEach((r, i) => {
        // Under the same column as the queue below it, and no wider.
        expect(Math.abs(r.lander.width - m.heads[i]!.width), r.id).toBeLessThan(1);
        expect(Math.abs(r.lander.left - m.heads[i]!.left), r.id).toBeLessThan(1);
        expect(r.lander.bottom, r.id).toBeLessThan(m.now.top);
        expect(Math.abs(r.lander.bottom - m.repos[0]!.lander.bottom), r.id).toBeLessThan(1);
        expect(r.trains.length, r.id).toBe([2, 1, 1][i]);
        r.trains.forEach((t, k) => {
          const below = r.trains[k + 1] ?? r.lander;
          expect(t.bottom, `${r.id} ${k}`).toBeLessThan(below.top);
          expect(Math.abs(t.left - r.lander.left), `${r.id} ${k}`).toBeLessThan(1);
          expect(Math.abs(t.width - r.lander.width), `${r.id} ${k}`).toBeLessThan(1);
        });
      });
      expect(m.now.bottom).toBeLessThanOrEqual(m.heads[0]!.top);

      const feeds = m.arrows.filter((a) => a.kind === 'queue');
      expect(feeds.map((a) => `${a.queue}>${a.repo}`)).toEqual([
        'Queue A>red',
        'Queue B>red',
        'Queue C>red',
        'Queue D>red',
        'Queue B>blue',
        'Queue A>green',
        'Queue C>green',
      ]);
      const names = ['Queue A', 'Queue B', 'Queue C', 'Queue D'];
      for (const a of m.arrows) {
        const repo = m.repos.find((r) => r.id === a.repo)!;
        expect(a.overText, `${a.kind} ${a.queue} ${a.repo}`).toBe(0);
        expect(a.end.y, 'arrows go up').toBeLessThan(a.start.y);
        expect(Math.abs(a.end.x - (repo.lander.left + repo.lander.right) / 2)).toBeLessThan(1.5);
        if (a.kind === 'train') {
          expect(Math.abs(a.start.y - repo.lander.top)).toBeLessThan(2);
          expect(Math.abs(a.end.y - repo.trains.at(-1)!.bottom)).toBeLessThan(2);
          continue;
        }
        const head = m.heads[names.indexOf(a.queue!)]!;
        expect(a.start.x).toBeGreaterThan(head.left);
        expect(a.start.x).toBeLessThan(head.right);
        expect(a.start.y).toBeGreaterThan(m.now.bottom - 1);
        expect(Math.abs(a.end.y - repo.lander.bottom)).toBeLessThan(2);
      }
      expect(m.arrows.filter((a) => a.kind === 'train').map((a) => a.repo)).toEqual([
        'red',
        'blue',
        'green',
      ]);

      // B-093 review: a painted, opaque card, and no dependency line of the river across one.
      expect(m.lines).toBeGreaterThan(0);
      expect(m.overCards).toBe(0);
      for (const colour of m.cards) {
        const alpha = await page.evaluate((c) => {
          const g = document.createElement('canvas').getContext('2d')!;
          g.fillStyle = c;
          g.fillRect(0, 0, 1, 1);
          return g.getImageData(0, 0, 1, 1).data[3];
        }, colour);
        expect(alpha, colour).toBe(255);
      }

      // One repository alone keeps the width of a queue column.
      const one = await measure(section.locator('[data-testid="river-landing-board-one"]'));
      expect(one.repos.length).toBe(1);
      expect(Math.abs(one.repos[0]!.lander.width - one.heads[0]!.width)).toBeLessThan(1);
      expect(one.repos[0]!.lander.width).toBeLessThan(320);

      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river-landing-board"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
      ).toEqual([]);

      // The arrows follow the cards when the board grows.
      await river.locator('[data-repo="green"] [data-row="landers"]').evaluate((el) => {
        (el as HTMLElement).style.paddingBlockEnd = '90px';
      });
      await expect
        .poll(async () => {
          const again = await measure(river);
          return again.arrows.every((a) => {
            const l = again.repos.find((r) => r.id === a.repo)!.lander;
            return (
              a.overText === 0 &&
              Math.abs(a.kind === 'train' ? a.start.y - l.top : a.end.y - l.bottom) < 2
            );
          });
        })
        .toBe(true);
    });

  for (const theme of LAYOUT_THEMES)
    test(`landing board details (F-033-T50): PR links, failed checks by name, a train opened and closed by click and keyboard; axe at 1440 px in ${theme} @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1100 });
      await openTheme(page, theme, 'river-landing-board');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const river = section.locator('[data-testid="river-landing-board"]');
      const link = river.getByRole('link', { name: '#965 opens in a new tab' });
      await expect(link).toHaveAttribute('href', 'https://git.example.test/pull/965');
      await expect(link).toHaveAttribute('rel', 'noopener');
      const failed = river.locator('[data-train-id="lb-512"]');
      await expect(failed.locator('.bx-lb-head')).toContainText('1 check failed');
      // Named once, on its PR (review of #601).
      await expect(failed.getByText('browser 3')).toHaveCount(1);
      // F-033-T53: a failed check links to its run, as the Landing zone's failed job.
      const run = failed
        .locator('.bx-lb-row')
        .getByRole('link', { name: 'browser 3 opens in a new tab' });
      await expect(run).toHaveAttribute('href', 'https://git.example.test/runs/31');
      await expect(run).toHaveAttribute('rel', 'noopener');
      const open = river.getByRole('button', { name: 'Train #512 details' });
      expect((await open.boundingBox())!.height).toBeGreaterThanOrEqual(24);
      const panel = section.locator('[data-testid="river-landing-board-panel"] bx-train-panel');
      await open.click();
      await expect(panel).toContainText('Train #512');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river-landing-board"]`)
        .include(`section[data-bx-theme="${theme}"] [data-testid="river-landing-board-panel"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
      ).toEqual([]);
      await panel.getByRole('button', { name: 'Close' }).click();
      await expect(open).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(panel).toHaveCount(1);
      await panel.getByRole('button', { name: 'Close' }).focus();
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(open).toBeFocused();
    });

  // Reviews of #600 and #603, 2026-12-22: a long reason cut the PR's number; long queue names were cut on a phone.
  test('landing board (F-033-T49, F-033-T51): a long reason leaves the PR number whole; "fed by" wraps at 390 px @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'river-landing-board');
    const river = page.locator('section[data-bx-theme="base"] [data-testid="river-landing-board"]');
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      // The phone layout, one repository at a time, comes a moment after the resize.
      await expect(river.locator('.bx-lb-from')).toHaveCount(width === 390 ? 1 : 3);
      const rows = river.locator('.bx-lb-row');
      await expect(rows.first()).toBeVisible();
      const cut = await rows.evaluateAll((els) =>
        // Not the folded ones, which have no boxes.
        els
          .filter((row) => row.checkVisibility())
          .map((row) => {
            row.querySelector('.bx-lb-word')!.textContent = 'a very long reason '.repeat(9);
            row.querySelector('.bx-lb-origin')!.textContent = 'a long queue name '.repeat(4);
            const label = row.querySelector('.bx-lb-label')!.getBoundingClientRect();
            const box = row.getBoundingClientRect();
            const probe = document.createRange();
            probe.selectNodeContents(row.querySelector('.bx-lb-label')!.firstChild!);
            const text = probe.getBoundingClientRect();
            return (
              box.right > row.closest('.bx-lb-card')!.getBoundingClientRect().right ||
              text.right > label.right + 0.5 ||
              row.lastElementChild!.getBoundingClientRect().right > box.right + 0.5
            );
          }),
      );
      expect(cut.length).toBeGreaterThan(2);
      expect(cut, String(width)).not.toContain(true);
    }
    const from = await river.locator('.bx-lb-from').evaluate((p) => {
      p.textContent = 'fed by ' + 'a long queue name, '.repeat(8);
      const now = p.closest('.bx-rv')!.querySelector('.bx-rv-now')!.getBoundingClientRect();
      const b = p.getBoundingClientRect();
      return { cut: p.scrollWidth > p.clientWidth, over: b.bottom > now.top, height: b.height };
    });
    expect(from.cut).toBe(false);
    expect(from.over).toBe(false);
    expect(from.height).toBeGreaterThan(30);
  });

  // F-033-T54 (compact look the owner approved 2026-12-22): the host keeps what is stacked.
  for (const theme of LAYOUT_THEMES)
    test(`river compact (F-033-T54): Stack all folds batches, landers and trains and moves nothing in view; the buttons on the title lines, the hours left whole; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await openTheme(page, theme, 'river-landing-board');
      const at = `section[data-bx-theme="${theme}"] [data-testid="river-fit"]`;
      const river = page.locator(`${at} bx-river`);
      // A short area, so it has room to keep its place in both looks.
      await river.evaluate((el) =>
        (el as HTMLElement).style.setProperty('--bx-river-max-height', '420px'),
      );
      await river.scrollIntoViewIfNeeded();
      const area = river.locator('.bx-rv-scroll');
      const now = () =>
        area.evaluate(
          (el) =>
            el.querySelector('.bx-rv-now')!.getBoundingClientRect().top -
            el.getBoundingClientRect().top,
        );
      /** Every button on its card's title line, a 24 px target, over no word; the hours left not cut. */
      const heads = () =>
        river.evaluate((el) =>
          [...el.querySelectorAll('.bx-lb-card:not([data-empty]), bx-batch-band')].map((card) => {
            const rect = (n: Element) => n.getBoundingClientRect();
            const b = rect(card.querySelector('.bx-lb-stack, .bx-bb-stack-toggle')!);
            const name = rect(card.querySelector('.bx-lb-name, .bx-bb-label')!);
            const meta = card.querySelector('.bx-lb-meta, .bx-bb-meta')!;
            const whole = card.querySelector('.bx-bb-hours, .bx-lb-time');
            return (
              b.width >= 24 &&
              b.height >= 24 &&
              b.right <= rect(card).right &&
              Math.abs((b.top + b.bottom - name.top - name.bottom) / 2) <= 2.5 &&
              b.left >= rect(meta).right - 0.5 &&
              (!whole || rect(whole).right <= rect(meta).right + 0.5)
            );
          }),
        );
      const axe = async () => {
        const results = await new AxeBuilder({ page })
          .include(at)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
        ).toEqual([]);
      };
      expect(await heads()).not.toContain(false);
      // Further down than the board gets shorter, so the area has room to keep its place.
      await area.evaluate((el) => (el.scrollTop = 220));
      await page.waitForTimeout(100);
      const board = river.locator('bx-landing-board');
      const tall = (await board.boundingBox())!.height;
      const all = page.locator(`section[data-bx-theme="${theme}"] [data-stack-all]`);
      let y = await now();
      await all.evaluate((b: HTMLElement) => b.click());
      await expect(river.locator('.bx-lb-chip')).toHaveCount(7);
      expect(Math.abs((await now()) - y)).toBeLessThanOrEqual(1);
      expect((await board.boundingBox())!.height).toBeLessThan(tall - 60);
      await expect(river.locator('.bx-bb-stack')).toHaveCount(0);
      expect(await heads()).not.toContain(false);
      // Of a train only what failed: its PR and the check, linked.
      await expect(river.locator('.bx-lb-train .bx-lb-row')).toHaveCount(1);
      await expect(river.getByRole('link', { name: 'browser 3 opens in a new tab' })).toBeVisible();
      await axe();
      // One card by its own button, which stays under the pointer and keeps the focus.
      const one = river.getByRole('button', { name: 'Stack Red lander' });
      await one.click();
      await expect(one).toHaveAttribute('aria-pressed', 'true');
      await expect(one).toBeFocused();
      await expect(river.locator('.bx-lb-chip')).toHaveCount(4);
      for (const chips of [7, 0]) {
        await area.evaluate((el) => (el.scrollTop = 260));
        await page.waitForTimeout(100);
        y = await now();
        await all.evaluate((b: HTMLElement) => b.click());
        await expect(river.locator('.bx-lb-chip')).toHaveCount(chips);
        expect(Math.abs((await now()) - y)).toBeLessThanOrEqual(1);
      }
    });

  // B-121: the drawing the owner of 𖣂 NERV approved (return lines, 2026-12-22), in a column as wide as there.
  test('river return lines (B-121): the count of more PRs stands in the row of the chips, and the words of what went back are whole @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTheme(page, 'base', 'river-landing-board');
    const at = 'section[data-bx-theme="base"]';
    const river = page.locator(`${at} [data-testid="river-fit"] bx-river`);
    await river.scrollIntoViewIfNeeded();
    for (const toggle of ['[data-return-lines]', '[data-stack-all]'])
      await page.locator(`${at} ${toggle}`).evaluate((b: HTMLElement) => b.click());
    await expect(river.locator('.bx-lb-chip').first()).toBeVisible();
    const seen = await river.evaluate((el) => {
      const lander = el.querySelector<HTMLElement>('[data-lander-id="red"]')!;
      const band = el.querySelector<HTMLElement>(
        '.bx-bb-return[data-kind="carry"]:not(.bx-sr-only)',
      )!;
      // Arial is as wide on GitHub's Linux (Liberation Sans) as on a Mac.
      lander.style.fontFamily = 'Arial';
      lander.style.width = '213px';
      band.style.width = '210px';
      for (const n of lander.querySelectorAll('.bx-lb-chips .bx-lb-label')) n.textContent = '#1965';
      const long = 'F-171-T05 carried from Q-01·14, a batch with a long name';
      band.lastChild!.textContent = long;
      const chips = [...lander.querySelectorAll('.bx-lb-chip, .bx-lb-more')];
      const more = lander.querySelector('.bx-lb-more')!.getBoundingClientRect();
      const words = [
        band,
        ...lander.querySelectorAll<HTMLElement>('.bx-lb-return:not(.bx-sr-only)'),
      ];
      return {
        more: chips.length,
        rows: new Set(chips.map((c) => Math.round(c.getBoundingClientRect().top))).size,
        target: more.width >= 24 && more.height >= 24,
        whole: words.map(
          (w) => w.scrollWidth <= w.clientWidth + 1 && getComputedStyle(w).whiteSpace,
        ),
      };
    });
    expect(seen).toEqual({ more: 4, rows: 1, target: true, whole: ['normal', 'normal', 'normal'] });
    // Review of #650: whatever the font, "+N" keeps its place on the first row, and a chip with no room goes below.
    for (const [font, width] of [
      ['Arial', 200],
      ["'DejaVu Sans', Verdana", 213],
      ["'DejaVu Sans', Verdana", 200],
    ] as const) {
      const row = await river.evaluate(
        (el, [font, width]) => {
          const lander = el.querySelector<HTMLElement>('[data-lander-id="red"]')!;
          lander.style.fontFamily = font;
          lander.style.width = `${width}px`;
          const box = (e: Element) => e.getBoundingClientRect();
          const chips = [...lander.querySelectorAll('.bx-lb-chip')].map(box);
          const more = box(lander.querySelector('.bx-lb-more')!);
          return {
            chips: chips.length,
            first: Math.abs(more.top - chips[0]!.top) < 1,
            inside: more.right <= box(lander).right && more.width >= 24,
            over: chips.filter((c) => c.right > more.left && c.top < more.bottom - 1).length,
          };
        },
        [font, width] as const,
      );
      expect(row, `${font} ${width}`).toEqual({ chips: 3, first: true, inside: true, over: 0 });
    }
  });

  // F-033-T54: a number on a title line is never cut; the word for done, the hours or the status gives way first.
  for (const theme of LAYOUT_THEMES)
    test(`river compact (F-033-T54): a batch's count of steps is never cut, nor a train's checks beside five digits, with return lines and without, stacked or in full, in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'river-landing-board');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const river = section.locator('[data-testid="river-fit"] bx-river');
      // GitHub's Linux draws the system font as DejaVu Sans, about a sixth wider than a Mac's; Verdana is as wide.
      if (theme === 'base')
        await river.evaluate((el) =>
          (el as HTMLElement).style.setProperty('font-family', "'DejaVu Sans', Verdana"),
        );
      const click = (at: string) => section.locator(at).evaluate((b: HTMLElement) => b.click());
      for (const width of [1440, 1366, 1280, 1024, 390]) {
        await page.setViewportSize({ width, height: 900 });
        for (const lines of ['without lines', 'with lines']) {
          for (const look of ['one look', 'other look']) {
            await page.waitForTimeout(150);
            const seen = await river.evaluate((el) => {
              const cut: string[] = [];
              const counts = [...el.querySelectorAll('.bx-bb-count')].filter(
                (n) => n.getClientRects().length,
              );
              for (const n of counts) {
                const head = n.closest('.bx-bb-head')!;
                const right = head.getBoundingClientRect().right;
                const end = right - parseFloat(getComputedStyle(head).paddingInlineEnd);
                const hours = head.querySelector('.bx-bb-hours');
                if (hours && hours.getBoundingClientRect().top > n.getBoundingClientRect().top + 2)
                  cut.push(`hours not drawn ${head.textContent}`);
                for (const part of [n, head.querySelector('.bx-bb-hours')])
                  if (
                    part &&
                    (part.scrollWidth > part.clientWidth ||
                      part.getBoundingClientRect().right > end + 0.5)
                  )
                    cut.push(
                      `${part.className} ${part.scrollWidth}/${part.clientWidth} ${head.textContent}`,
                    );
              }
              for (const head of el.querySelectorAll('.bx-lb-train .bx-lb-head')) {
                const words = [...head.querySelector('.bx-lb-name')!.childNodes].find((n) =>
                  n.textContent!.includes('Train #'),
                )!;
                const own = words.textContent!;
                // With four digits the finish time is drawn too; with five it goes whole before a number is cut.
                words.textContent = own.replace(/#\d+/, '#1969');
                const [checks, time] = ['.bx-lb-checks', '.bx-lb-time'].map((s) =>
                  head.querySelector(s)?.getBoundingClientRect(),
                );
                if (checks && time && time.top > checks.top + 2) cut.push('finish time not drawn');
                words.textContent = own.replace(/#\d+/, '#10969');
                for (const n of head.querySelectorAll('.bx-lb-name, .bx-lb-checks, .bx-lb-time'))
                  if (n.scrollWidth > n.clientWidth)
                    cut.push(`${n.className} ${n.scrollWidth}/${n.clientWidth}`);
                words.textContent = own;
              }
              return { counts: counts.length, cut };
            });
            expect(seen.counts).toBeGreaterThanOrEqual(width === 390 ? 1 : 6);
            expect.soft(seen.cut, `${width} ${lines} ${look}`).toEqual([]);
            await click('[data-stack-all]');
          }
          await click('[data-return-lines]');
        }
      }
    });

  test('river compact (F-033-T54): no line runs through the head of the steps in no batch, stacked or in full, at 1440 and 390 px @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'river-landing-board');
    const river = page.locator('section[data-bx-theme="base"] [data-testid="river-fit"] bx-river');
    // F-033-T55 (deliberate change): the lines of every card, by the host's switch.
    await page
      .locator('section[data-bx-theme="base"] [data-all-lines]')
      .evaluate((b: HTMLElement) => b.click());
    await river.locator('[data-batch-id="lb-a"] button').first().click();
    for (const width of [1440, 390])
      for (const look of ['one', 'other']) {
        await page.setViewportSize({ width, height: 1000 });
        await page
          .locator('section[data-bx-theme="base"] [data-stack-all]')
          .evaluate((b: HTMLElement) => b.click());
        await river.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        const seen = await river.evaluate((el) => {
          const origin = el.querySelector('.bx-rv')!.getBoundingClientRect();
          const texts = [...el.querySelectorAll('.bx-rv-pool-head > *')].map((n) =>
            n.getBoundingClientRect(),
          );
          return [...el.querySelectorAll('.bx-rv-lines .bx-wg-line')].map((g) => {
            const p = g.querySelector<SVGPathElement>('.bx-wg-edge')!;
            let hits = 0;
            for (let at = 0; at < p.getTotalLength(); at += 2) {
              const q = p.getPointAtLength(at);
              const [x, y] = [origin.left + q.x, origin.top + q.y];
              if (texts.some((r) => x > r.left && x < r.right && y > r.top && y < r.bottom)) hits++;
            }
            return `${g.getAttribute('data-line')} ${hits}`;
          });
        });
        // B-106 (deliberate change): a step's line comes with its batch's card, here picked.
        // On a phone a card fills the width: no line leaves its side.
        if (width === 1440) expect(seen, look).toContain('lb-a->S-91 0');
        expect(
          seen.filter((s) => !s.endsWith(' 0')),
          `${width} ${look}`,
        ).toEqual([]);
      }
  });

  // F-033-T58 (found by 𖣂 NERV): the project's mark says the project, so the ID beside it does not say it again.
  test('river short IDs (F-033-T58): a chip and a step card with a project mark show the ID without its project and keep it whole in the name and tooltip; without a mark it stays @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTheme(page, 'base', 'river-landing-board');
    const at = 'section[data-bx-theme="base"] [data-testid="river-fit"]';
    const river = page.locator(`${at} bx-river`);
    const chip = river.locator('[data-pool-step="Red:S-92"]');
    const card = river.locator('[data-step-id="Blue:S-107"]');
    /** The part of an ID that takes room on the screen. */
    const drawn = (id: Locator) =>
      id.evaluate((el) => {
        const range = document.createRange();
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let out = '';
        while (walk.nextNode()) {
          range.selectNodeContents(walk.currentNode);
          if (range.getBoundingClientRect().width > 0.5) out += walk.currentNode.textContent;
        }
        return out;
      });
    expect(await drawn(chip.locator('.bx-rv-chip-id'))).toBe('S-92');
    expect(await drawn(card.locator('.bx-sc-id'))).toBe('S-107');
    await expect(chip).toHaveAccessibleName(/^Red:S-92 Label the shelf/);
    await expect(chip).toHaveAttribute('title', /Red:S-92 Label the shelf/);
    await expect(card.getByRole('button')).toHaveAccessibleName(/Blue:S-107 · Landing cards/);
    // The band puts the tooltip on the whole card.
    await expect(river.locator('bx-step-card[title*="S-107"]')).toHaveAttribute(
      'title',
      /^Blue:S-107 /,
    );
    // What the browser itself tells a screen reader.
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    expect(nodes.map((n) => n.name?.value).filter((n) => /^Red:S-92 Label/.test(n))).not.toEqual(
      [],
    );
    const bare = river.locator('[data-pool-step="Blue:S-94"] .bx-rv-chip-id');
    expect(await drawn(bare)).toBe('Blue:S-94');
    const results = await new AxeBuilder({ page })
      .include(at)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('river compact (F-033-T58): ten hours left fit beside the count on a 208 px card in the widest font @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openTheme(page, 'eva', 'river-landing-board');
    const river = page.locator('section[data-bx-theme="eva"] [data-testid="river-fit"] bx-river');
    const lost = await river.evaluate((el) =>
      [...el.querySelectorAll('.bx-bb-hours')]
        .filter((hours) => {
          hours.querySelector('[data-short]')!.setAttribute('data-short', '10 h');
          const count = hours.parentElement!.querySelector('.bx-bb-count')!;
          return hours.getBoundingClientRect().top > count.getBoundingClientRect().top + 2;
        })
        .map((hours) => hours.closest('bx-batch-band')!.getAttribute('data-batch-id')),
    );
    expect(lost).toEqual([]);
  });

  test('batch band: on a card under 200 px the count is whole, its first digit never under the status @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'river-live-size');
      const river = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="river-live-size"]`,
      );
      await river.evaluate((e: HTMLElement) => (e.style.inlineSize = '1000px'));
      await river.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      const cut = await river.evaluate((el) =>
        [...el.querySelectorAll('.bx-bb-count')]
          .map((c) => ({
            id: c.closest('[data-batch-id]')!.getAttribute('data-batch-id'),
            by:
              c.closest('.bx-bb-meta')!.getBoundingClientRect().left -
              c.getBoundingClientRect().left,
          }))
          .filter((c) => c.by > 0.1),
      );
      expect(cut, theme).toEqual([]);
    }
  });

  // B-107-T02 (seen by the coordinator on 𖣂 NERV's cards, 2026-12-22): "20:30 ·" gives way to the count, but the
  // first 2 px of its "2" were drawn over the count's "0", which read as a D.
  test('batch band: the start time that gave way draws nothing over the count @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTheme(page, 'base', 'river-live-size');
    const river = page.locator('section[data-bx-theme="base"] [data-testid="river-live-size"]');
    for (const width of ['900px', '1000px']) {
      await river.evaluate((e: HTMLElement, w) => (e.style.inlineSize = w), width);
      await page.waitForTimeout(200);
      const times = await river.evaluate((el) =>
        [...el.querySelectorAll('.bx-bb-time')].map((t) => {
          const box = t.getBoundingClientRect();
          const text = document.createRange();
          text.selectNodeContents(t);
          return {
            id: t.closest('[data-batch-id]')!.getAttribute('data-batch-id'),
            hidden: box.width < 3,
            drawn: box.right - text.getBoundingClientRect().left,
          };
        }),
      );
      expect(
        times.some((t) => t.hidden),
        `${width}: a start time gave way`,
      ).toBe(true);
      expect(
        times.filter((t) => t.hidden && t.drawn > 0.1),
        width,
      ).toEqual([]);
    }
  });

  // B-106 (𖣂 NERV at 1440 px, with its own font and IDs such as Q-04·2): the cards give 2 px to the lines beside them.
  test('batch band: with every line on, ten hours left still stand beside the count, and the river does not scroll sideways @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTheme(page, 'base', 'river-live-size');
    const section = page.locator('section[data-bx-theme="base"]');
    const river = section.locator('[data-testid="river-live-size"]');
    await river.evaluate((e: HTMLElement) => {
      e.style.inlineSize = '966px';
      e.style.fontFamily = 'Arial';
      for (const label of e.querySelectorAll('.bx-bb-label')) label.textContent = 'Q-04·2';
    });
    await section.locator('[data-live-lines]').click();
    await expect(river.locator('.bx-rv-need').first()).toBeAttached();
    const seen = await river.evaluate((el) => {
      const area = el.querySelector('.bx-rv-scroll')!;
      return {
        sideways: area.scrollWidth - area.clientWidth,
        lost: [...el.querySelectorAll('.bx-bb-hours')]
          .filter(
            (h) =>
              h.getBoundingClientRect().top >
              h.parentElement!.querySelector('.bx-bb-count')!.getBoundingClientRect().top + 2,
          )
          .map((h) => h.closest('[data-batch-id]')!.getAttribute('data-batch-id')),
      };
    });
    expect(seen).toEqual({ sideways: 0, lost: [] });
  });

  // F-033-T55 (picture and rules the owner approved 2026-12-22): sent back, failed or skipped, to the batch that has it.
  for (const theme of LAYOUT_THEMES)
    test(`river return lines (F-033-T55): from the card's edge to the batch's, in the gaps and over the now line, off every card and text; words at both ends, on a phone words only; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await openTheme(page, theme, 'river-landing-board');
      const at = `section[data-bx-theme="${theme}"] [data-testid="river-fit"]`;
      const river = page.locator(`${at} bx-river`);
      const toggle = page.locator(`section[data-bx-theme="${theme}"] [data-return-lines]`);
      await river.scrollIntoViewIfNeeded();
      const now = () =>
        river.evaluate(
          (el) =>
            el.querySelector('.bx-rv-now')!.getBoundingClientRect().top -
            el.querySelector('.bx-rv-scroll')!.getBoundingClientRect().top,
        );
      const y = await now();
      await toggle.evaluate((b: HTMLElement) => b.click());
      const lines = river.locator('.bx-rv-return');
      await expect(lines).toHaveCount(3);
      // No dependency line until the reader points at a card, or has the focus on it. B-105 (deliberate change, the
      // owner 2026-12-22): the line to the next batch of a queue always shows.
      const needs = river.locator('.bx-wg-line:not([data-edge-kind="queue"])');
      await expect(needs).toHaveCount(0);
      const band = river.locator('[data-batch-id="lb-c"]');
      await band.hover({ position: { x: 20, y: 12 } });
      await expect(needs).toHaveCount(1);
      await expect(needs).toHaveAttribute('data-line', 'lb-c->lb-a2');
      await page.mouse.move(1, 1);
      await expect(needs).toHaveCount(0);
      await band.locator('button').first().focus();
      await expect(needs).toHaveCount(1);
      await page.waitForTimeout(200);
      // B-105: beside the lines that go back, also between two batches a carried step joins; never along one of them.
      const follow = await river.evaluate((el) => {
        const upright = (d: string) => {
          const p = [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(
            (m) => [+m[1]!, +m[2]!] as const,
          );
          return p
            .slice(1)
            .flatMap(([x, y], i) =>
              Math.abs(p[i]![0] - x) < 0.5 ? [[x, p[i]![1], y] as const] : [],
            );
        };
        const back = [...el.querySelectorAll('.bx-rv-return-line')].flatMap((l) =>
          upright(l.getAttribute('d')!),
        );
        return [...el.querySelectorAll('.bx-wg-line[data-edge-kind="queue"]')].map((l) => {
          const [x, top, bottom] = upright(l.querySelector('.bx-wg-edge')!.getAttribute('d')!)[0]!;
          const beside = back.filter(
            (b) => Math.min(b[1], b[2]) < bottom && Math.max(b[1], b[2]) > top,
          );
          return [l.getAttribute('data-line'), beside.every((b) => Math.abs(b[0] - x) >= 10)];
        });
      });
      expect(follow).toEqual([
        ['lb-b->lb-b2', true],
        ['lb-a->lb-a2', true],
      ]);
      // The gaps and one lane more: the reader's now line stays.
      expect(Math.abs((await now()) - y)).toBeLessThanOrEqual(1);
      await expect(river.locator('.bx-bb-return[data-kind="fix"]')).toHaveText([
        /↩\s*fixing\s*\S+\s*#507/,
        /↩\s*fixing\s*\S+\s*#965/,
      ]);
      await expect(river.locator('.bx-lb-return:not(.bx-sr-only)')).toHaveText([
        // B-121 (deliberate change, the owner of 𖣂 NERV 2026-12-23: "not in a queue"): it said "nobody on it".
        '#967 sent back · not in a queue',
        '#972 fixed outside the queues',
      ]);
      await expect(river.locator('.bx-lb-return.bx-sr-only')).toHaveText([
        '#965 fixed in C·31',
        '#507 fixed in B·7',
      ]);
      for (const look of ['full', 'compact']) {
        if (look === 'compact')
          await page
            .locator(`section[data-bx-theme="${theme}"] [data-stack-all]`)
            .evaluate((b: HTMLElement) => b.click());
        await page.waitForTimeout(200);
        const seen = await river.evaluate((el) => {
          const svg = el.querySelector('.bx-rv-returns')!.getBoundingClientRect();
          const texts = [
            ...el.querySelectorAll(
              '.bx-lb-card, bx-batch-band .bx-bb-frame, .bx-rv-head, .bx-rv-now > span, .bx-rv-rail',
            ),
          ].map((n) => n.getBoundingClientRect());
          const width = (n: Element) => parseFloat(getComputedStyle(n).strokeWidth);
          return {
            over: [...el.querySelectorAll<SVGPathElement>('.bx-rv-return-line')].map((p) => {
              const length = p.getTotalLength();
              let hits = 0;
              // Off its two ends, which touch their cards.
              for (let at = 3; at < length - 3; at += 2) {
                const { x, y } = p.getPointAtLength(at);
                const [px, py] = [svg.left + x, svg.top + y];
                if (
                  texts.some(
                    (r) =>
                      px > r.left + 1 && px < r.right - 1 && py > r.top + 1 && py < r.bottom - 1,
                  )
                )
                  hits++;
              }
              return hits;
            }),
            widths: [
              ...new Set(
                [
                  ...el.querySelectorAll(
                    '.bx-rv-return-line, .bx-lb-arrows [data-arrow], .bx-wg-line:not(.bx-dependency-lines-lit) .bx-wg-edge',
                  ),
                ].map(width),
              ),
            ],
            // The approved picture keeps the count beside the finish time.
            checks: [...el.querySelectorAll('.bx-lb-train .bx-lb-checks:has(+ .bx-lb-time)')].map(
              (n) => getComputedStyle(n, '::before').content.split(' / ')[0],
            ),
            // Nothing cut on a train's title line.
            cut: [...el.querySelectorAll('.bx-lb-train .bx-lb-head *')].some(
              (n) =>
                n.scrollWidth > n.clientWidth + 1 &&
                getComputedStyle(n).textOverflow === 'ellipsis',
            ),
            // Queue A and D join the red lander's lane at its ends; B and C, and the lane under the lander, are nodes.
            dots: el.querySelectorAll('.bx-lb-arrows circle').length,
            gap:
              el.querySelectorAll('.bx-rv-head')[1]!.getBoundingClientRect().left -
              el.querySelectorAll('.bx-rv-head')[0]!.getBoundingClientRect().right,
            sideways:
              el.querySelector('.bx-rv-scroll')!.scrollWidth >
              el.querySelector('.bx-rv-scroll')!.clientWidth,
          };
        });
        expect(seen.over, look).toEqual([0, 0, 0]);
        expect(seen.widths).toEqual([2]);
        expect(seen.cut).toBe(false);
        expect(seen.checks).toEqual(['"12/14"', '"3/14"']);
        expect(seen.dots).toBeGreaterThan(0);
        expect(seen.gap).toBeGreaterThanOrEqual(25.5);
        expect(seen.sideways).toBe(false);
        const results = await new AxeBuilder({ page })
          .include(at)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
      }
      // The count of checks is never cut, nor the finish time or the train's number, as measured, four digits too.
      for (const width of [1440, 1366, 1280, 1024, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(200);
        const cut = await river.evaluate((el) => {
          const out: string[] = [];
          for (const digits of ['#969', '#1969'])
            for (const head of el.querySelectorAll('.bx-lb-train .bx-lb-head')) {
              const words = [...head.querySelector('.bx-lb-name')!.childNodes].find((n) =>
                n.textContent!.includes('Train #'),
              )!;
              const own = words.textContent!;
              words.textContent = own.replace(/#\d+/, digits);
              for (const part of head.querySelectorAll(
                '.bx-lb-name, .bx-lb-meta, .bx-lb-checks, .bx-lb-time',
              )) {
                const box = part.getBoundingClientRect();
                const shown = head.getBoundingClientRect();
                if (part.scrollWidth > part.clientWidth || box.right > shown.right + 0.5)
                  out.push(`${part.className} ${part.scrollWidth}/${part.clientWidth} ${digits}`);
              }
              words.textContent = own;
            }
          // A long name of a lander gives way (its title has it whole), the count of PRs waiting never.
          for (const head of el.querySelectorAll('.bx-lb-head')) {
            const meta = head.querySelector('.bx-lb-meta');
            const words = [...(head.querySelector('.bx-lb-name')?.childNodes ?? [])].find((n) =>
              n.textContent!.includes('lander'),
            );
            if (!meta || !words) continue;
            const own = words.textContent!;
            words.textContent = 'Coordinator lander';
            if (meta.scrollWidth > meta.clientWidth)
              out.push(`waiting ${meta.scrollWidth}/${meta.clientWidth}`);
            words.textContent = own;
            // With nothing waiting there is no count: the Stack button stays at the card's end.
            const end = head.querySelector('.bx-lb-stack')!;
            const x = end.getBoundingClientRect().right;
            (meta as HTMLElement).style.display = 'none';
            if (Math.abs(end.getBoundingClientRect().right - x) > 1) out.push('Stack moved');
            (meta as HTMLElement).style.display = '';
          }
          return out;
        });
        expect(cut, `${width}`).toEqual([]);
      }
      await page.setViewportSize({ width: 390, height: 900 });
      await expect(lines).toHaveCount(0);
      await expect(river.locator('.bx-lb-return').first()).toBeVisible();
      await expect(river.locator('.bx-lb-return.bx-sr-only')).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });

  // Second review of #603, 2026-12-22: at 240 px the ellipsis ate the finish time.
  for (const theme of LAYOUT_THEMES)
    test(`landing board beside a panel (F-033-T52): the finish time whole beside short checks, a cut reason leaves its run link in reach, in ${theme} @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await openTheme(page, theme, 'river-landing-board');
      const at = `section[data-bx-theme="${theme}"]`;
      const river = page.locator(`${at} [data-testid="river-fit"] bx-river`);
      await river.scrollIntoViewIfNeeded();
      const heads = await river
        .locator('.bx-lb-train[data-state="running"], .bx-lb-train[data-state="passed"]')
        .evaluateAll((cards) =>
          cards.map((card) => {
            const meta = card.querySelector('.bx-lb-meta')!;
            const time = meta.querySelector('.bx-lb-time')!;
            const box = time.getBoundingClientRect();
            return {
              short: getComputedStyle(meta.querySelector('.bx-lb-checks')!, '::before').content,
              whole:
                time.scrollWidth <= time.clientWidth + 1 &&
                box.right <= card.getBoundingClientRect().right &&
                box.width > 20,
              read: meta.textContent!.replace(/\s+/g, ' ').trim(),
            };
          }),
        );
      expect(heads.map((h) => h.whole)).toEqual([true, true]);
      expect(heads.map((h) => h.short.split(' / ')[0])).toEqual(['"12/14"', '"3/14"']);
      expect(heads.map((h) => h.read)).toEqual([
        'checks 12 of 14 · ~11:20',
        'checks 3 of 14 · ~11:45',
      ]);
      // B-121: the sample has a second PR sent back, #972.
      const row = river.locator('.bx-lb-row[data-state="sent-back"]').filter({ hasText: '#965' });
      const hit = await row.evaluate((el) => {
        el.querySelector('.bx-lb-why')!.textContent = 'a very long reason '.repeat(9);
        const name = el.querySelector('.bx-lb-checked')!.getBoundingClientRect();
        const under = document.elementFromPoint(name.right - 4, (name.top + name.bottom) / 2);
        return {
          inside: name.right <= el.getBoundingClientRect().right + 0.5 && name.width > 10,
          reached: !!under?.closest('.bx-lb-checked'),
        };
      });
      expect(hit).toEqual({ inside: true, reached: true });
      // With the room of a phone's whole width, the checks in words.
      await page.setViewportSize({ width: 390, height: 900 });
      await expect
        .poll(() =>
          page
            .locator(`${at} [data-testid="river-landing-board"] .bx-lb-checks`)
            .first()
            .evaluate((el) => getComputedStyle(el, '::before').content),
        )
        .toBe('none');
    });

  // F-033-T51 (phone drawing approved 2026-12-22): one repository at a time, trains over lander over the now line.
  for (const theme of LAYOUT_THEMES)
    test(`river with a landing board on a phone (F-033-T51): one repository by tabs, trains above the lander, the now line, then the queue tabs; no sideways scroll, axe at 390 px in ${theme} @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 900 });
      await openTheme(page, theme, 'river-landing-board');
      const at = `section[data-bx-theme="${theme}"] [data-testid="river-landing-board"]`;
      const river = page.locator(at);
      await expect(river.locator('[data-zone="landing"]')).toHaveCount(0);
      const box = async (l: Locator) => (await l.boundingBox())!;
      const landerTabs = river.getByRole('tablist', { name: 'Landers' });
      const queueTabs = river.getByRole('tablist', { name: 'Queues' });
      const width = (await box(river)).width;
      for (const [tab, trains, repo] of [
        ['🍎 Red lander', 2, 'red'],
        ['🫐 Blue lander ✗', 1, 'blue'],
        ['🍏 Green lander', 1, 'green'],
      ] as const) {
        await landerTabs.getByRole('tab', { name: tab }).click();
        await expect(river.locator(`[data-repo="${repo}"]`)).toHaveCount(1);
        await expect(river.locator('[data-repo]')).toHaveCount(1);
        const cards = river.locator('[data-row="trains"] .bx-lb-card');
        await expect(cards).toHaveCount(trains);
        const stack = [
          landerTabs,
          ...(await cards.all()),
          river.locator('[data-row="landers"]'),
          river.locator('.bx-lb-from'),
          river.locator('.bx-rv-now'),
          queueTabs,
          river.locator('[data-zone="running"] bx-batch-band').first(),
        ];
        const boxes = [];
        for (const l of stack) boxes.push(await box(l));
        for (const [i, b] of boxes.slice(1).entries())
          expect(b.y, `${tab} ${i}`).toBeGreaterThanOrEqual(boxes[i]!.y + boxes[i]!.height - 1);
        for (const l of [cards.first(), river.locator('[data-row="landers"]'), stack.at(-1)!])
          expect((await box(l)).width, tab).toBeGreaterThan(width - 8);
      }
      await queueTabs.getByRole('tab', { name: 'Queue C' }).click();
      await expect(river.locator('[data-batch-id="lb-c"]')).toBeVisible();
      await expect(river.locator('[data-batch-id="lb-a"]')).toHaveCount(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      const results = await new AxeBuilder({ page })
        .include(at)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
      ).toEqual([]);
    });

  test.describe('river as the mock, second look (F-033-T30, F-033-T31)', () => {
    for (const theme of THEMES)
      test(`running outlines, kind edges, the owner face, bare to-do ticks, a Stack per band; axe clean in ${theme} @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'river-as-the-approved-mock');
        await page.setViewportSize({ width: 1440, height: 1036 });
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const river = section.locator('[data-testid="river-mock"]');
        await river.scrollIntoViewIfNeeded();
        const token = (name: string) =>
          section.evaluate((s, n) => {
            const probe = document.createElement('span');
            probe.style.color = `var(${n})`;
            s.appendChild(probe);
            const c = getComputedStyle(probe).color;
            probe.remove();
            return c;
          }, name);
        const accent = await token('--bx-accent');
        const b7 = river.locator('bx-batch-band[data-batch-id="m-b7"]');
        // A stacked band: no note; the running frame and the step now's card in the accent.
        // F-033-T59 (deliberate change to F-033-T30, owner 2026-12-23: the bar stays in both views).
        await expect(b7.locator('bx-meter')).toHaveCount(1);
        await expect(b7.locator('.bx-bb-note')).toHaveCount(0);
        // The one-line head whole in the mock's 240 px column (owner 2026-12-14: cut after "6/10" before); the
        // monospace themes (eva, simple) still cut it with an ellipsis, every word in its name.
        if (theme === 'base' || theme === 'plain')
          expect(
            await b7.locator('.bx-bb-meta').evaluate((m) => m.scrollWidth <= m.clientWidth),
          ).toBe(true);
        await expect(b7.locator('.bx-bb-frame')).toHaveCSS('border-top-color', accent);
        const cards = b7.locator('.bx-bb-stack > bx-step-card .bx-sc');
        await expect(cards.first()).toHaveCSS('border-top-color', accent);
        await expect(cards.nth(1)).not.toHaveCSS('border-top-color', accent);
        // Each card's edge in its kind's colour, the step now's kept under its outline.
        const edges = await cards.evaluateAll((els) =>
          els.map((e) => getComputedStyle(e).borderLeftColor),
        );
        expect(edges).toEqual([
          await token('--bx-series-blue'),
          await token('--bx-series-green'),
          await token('--bx-series-violet'),
          await token('--bx-series-blue'),
        ]);
        // The owner's card: the face before the mark.
        await expect(
          cards.nth(2).locator('.bx-sc-line').first().locator(':scope > *').first(),
        ).toHaveClass(/bx-sc-owner/);
        // A queued band stays dashed.
        await expect(river.locator('bx-batch-band[data-batch-id="m-b8"] .bx-bb-frame')).toHaveCSS(
          'border-top-style',
          'dashed',
        );
        // Ticks: a step to do is a bare circle; done and the step now are framed (the box inside the tick button,
        // B-074-T01).
        const a14 = river.locator('bx-batch-band[data-batch-id="m-a14"]');
        const frame = (state: string) =>
          a14
            .locator(`.bx-bb-steps li[data-state="${state}"]:not([data-owner]) .bx-bb-box`)
            .first()
            .evaluate((e) => getComputedStyle(e).borderTopColor);
        expect(await frame('todo')).toBe('rgba(0, 0, 0, 0)');
        expect(await frame('done')).not.toBe('rgba(0, 0, 0, 0)');
        expect(await frame('running')).toBe(accent);
        // No Stack on the heads; each band has its own toggle, pressed on a stacked band.
        await expect(river.locator('.bx-rv-head .bx-rv-stack')).toHaveCount(0);
        await expect(b7.locator('.bx-bb-stack-toggle')).toHaveAttribute('aria-pressed', 'true');
        const a14Toggle = a14.locator('.bx-bb-stack-toggle');
        await expect(a14Toggle).toHaveAttribute('aria-pressed', 'false');
        // F-033-T54 (deliberate change, owner 2026-12-22): the toggle stands on the title line, at the end of the head,
        // over none of its words.
        for (const band of [b7, a14]) {
          const box = (await band.locator('.bx-bb-frame').boundingBox())!;
          const toggle = (await band.locator('.bx-bb-stack-toggle').boundingBox())!;
          const label = (await band.locator('.bx-bb-label').boundingBox())!;
          const meta = (await band.locator('.bx-bb-meta').boundingBox())!;
          expect(toggle.y).toBeGreaterThanOrEqual(box.y);
          expect(toggle.x + toggle.width).toBeLessThanOrEqual(box.x + box.width);
          expect(toggle.x).toBeGreaterThanOrEqual(meta.x + meta.width);
          expect(
            Math.abs(toggle.y + toggle.height / 2 - label.y - label.height / 2),
          ).toBeLessThanOrEqual(2);
        }
        await a14Toggle.click();
        await expect(a14Toggle).toHaveAttribute('aria-pressed', 'true');
        await expect(a14.locator('.bx-bb-stack')).toHaveCount(1);
        await a14Toggle.click();
        await expect(a14Toggle).toHaveAttribute('aria-pressed', 'false');
        // Lands with the next train: muted, at the column's end.
        await expect(river.locator('.bx-rv-lands').first()).toHaveCSS('text-align', 'end');
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
      });
  });

  test.describe('river band step ticks (F-033-T24)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`step ticks in one row of equal boxes, axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'river-as-the-approved-mock');
          await page.setViewportSize({ width, height: 900 });
          const river = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="river-mock"]`,
          );
          await river.scrollIntoViewIfNeeded();
          // B-074-T01 (deliberate change, owner 2026-12-17, "tick as link"): the tick is a 24 px button; the box it
          // draws is .bx-bb-box.
          const ticks = river.locator('bx-batch-band[data-batch-id="m-a14"] .bx-bb-box');
          await expect(ticks).toHaveCount(10);
          const boxes = await ticks.evaluateAll((all) =>
            all.map((t) => {
              const r = t.getBoundingClientRect();
              const s = getComputedStyle(t);
              return { x: r.x, y: r.y, w: r.width, h: r.height, border: s.borderTopStyle };
            }),
          );
          // One row of equal bordered boxes. B-075-T01 (deliberate change, owner 2026-12-17, "tick as link"): ten
          // 24 px targets need 264 px; at 320 px the column is 216 px, so they take two rows, never overlapping.
          const rows = [...new Set(boxes.map((b) => Math.round(b.y)))];
          expect(rows.length, `${theme} at ${width}`).toBe(width === 1440 ? 1 : 2);
          for (const [i, b] of boxes.entries()) {
            const next = boxes[i + 1];
            if (next && Math.abs(next.y - b.y) < 1) expect(next.x - (b.x + b.w)).toBeGreaterThan(0);
            expect(Math.abs(b.w - b.h)).toBeLessThan(1);
            expect(b.h).toBeGreaterThanOrEqual(16);
            expect(b.border).toBe('solid');
          }
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
        });
  });

  test.describe('river band and queue heads (F-033-T21)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`one-line band head with the note under its icons, the queue head with its runner and ⋯ under the now line, axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'river-as-the-approved-mock');
          await page.setViewportSize({ width, height: 900 });
          const river = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="river-mock"]`,
          );
          await river.scrollIntoViewIfNeeded();
          const band = river.locator('bx-batch-band[data-batch-id="m-a14"]');
          const head = band.locator('.bx-bb-head');
          // F-033-T30: the mock sample says the count without a word, as the mock ("3/10").
          await expect(head).toHaveText(/^\s*A·14\s*running\s*21:30 · 3\/10 · 9 h left\s*$/);
          await expect(band.locator('.bx-bb-steps li')).toHaveCount(10);
          await expect(band.locator('.bx-bb-note')).toHaveText('F-181-T13 now · F-170-T16 ~00:40');
          if (width === 1440) {
            // One line each.
            const lineHeight = await head.evaluate((el) =>
              parseFloat(getComputedStyle(el).lineHeight),
            );
            expect((await head.boundingBox())!.height).toBeLessThan(lineHeight * 1.5 + 12);
            const icons = (await band.locator('.bx-bb-steps').boundingBox())!;
            expect(icons.height).toBeLessThan(40);
            const qhead = river.locator('.bx-rv-head').first();
            // F-033-T31 (deliberate change, owner 2026-12-14): no Stack on the head.
            await expect(qhead).toHaveText(/^\s*Queue A\s*claude\s*⋯\s*$/);
            expect((await qhead.boundingBox())!.y).toBeGreaterThan(
              (await river.locator('.bx-rv-now').boundingBox())!.y,
            );
          }
          if (width === 1440) {
            await river.getByRole('button', { name: 'More for Queue A' }).click();
            await expect(
              page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-mock-events"]`),
            ).toHaveText('queue menu: Queue A');
          }
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${theme} at ${width}`).toBeLessThanOrEqual(0);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
        });
  });

  test.describe('river pool flow (F-033-T22)', () => {
    for (const width of [1440, 320])
      for (const theme of THEMES)
        test(`flow rows with time labels on a line, + N more, folded groups, milestones, Blocked and Parked on one line, a Flow | List switch, axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'river-as-the-approved-mock');
          await page.setViewportSize({ width, height: 900 });
          const section = page.locator(`section[data-bx-theme="${theme}"]`);
          const river = section.locator('[data-testid="river-mock"]');
          await river.scrollIntoViewIfNeeded();
          await expect(river.locator('.bx-rv-pool-title')).toHaveText(
            'Not in a batch yet · Workshop order · each queue picks from the top',
          );
          const flowBtn = river.getByRole('button', { name: 'Flow', exact: true });
          const listBtn = river.getByRole('button', { name: 'List', exact: true });
          await expect(flowBtn).toHaveAttribute('aria-pressed', 'true');
          const flow = river.locator('.bx-rv-flow');
          await expect(flow.locator('.bx-rv-flow-label')).toHaveText([
            /~03:30/,
            /~07:30/,
            /~14:00/,
            /~10:00/,
            /next week/,
            /later/,
          ]);
          await expect(flow.locator('.bx-rv-flow-day')).toHaveText('Sat 13 Dec');
          const busy = flow.locator('[data-pool-group="p-1400"]');
          await expect(busy.locator('.bx-rv-chip')).toHaveCount(6);
          await expect(busy.locator('[data-pool-more]')).toHaveText(/\+ 6 more/);
          await expect(flow.locator('button.bx-rv-flow-fold[data-pool-fold="p-week"]')).toHaveText(
            '21 steps · about 40 h · click to open',
          );
          await expect(flow.locator('.bx-rv-mschip')).toHaveText([
            /~18 Dec · area workshop-and-planning complete/,
            /~8 Jan · River v2 complete/,
          ]);
          // Owner chips are outlined in their own colour.
          const owner = flow.locator('.bx-rv-chip[data-owner]').first();
          const plain = flow.locator('.bx-rv-chip:not([data-owner])').first();
          expect(await owner.evaluate((e) => getComputedStyle(e).borderTopColor)).not.toBe(
            await plain.evaluate((e) => getComputedStyle(e).borderTopColor),
          );
          if (width === 1440) {
            // One row per group: the label, its ring and its chips level.
            const label = (await flow.locator('.bx-rv-flow-label').first().boundingBox())!;
            const chip = (await flow
              .locator('[data-pool-group="p-0330"] .bx-rv-chip')
              .first()
              .boundingBox())!;
            expect(Math.abs(label.y + label.height / 2 - (chip.y + chip.height / 2))).toBeLessThan(
              6,
            );
            expect(label.x + label.width).toBeLessThan(chip.x);
            // Blocked and Parked close the pool on one line.
            const blocked = (await river.locator('bx-disclosure.bx-rv-blocked').boundingBox())!;
            const parked = (await river.locator('bx-disclosure.bx-rv-parked').boundingBox())!;
            expect(Math.abs(blocked.y - parked.y)).toBeLessThan(4);
          }
          await busy.locator('[data-pool-more]').click();
          await expect(busy.locator('.bx-rv-chip')).toHaveCount(12);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${theme} at ${width}`).toBeLessThanOrEqual(0);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river-mock"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
          await listBtn.click();
          await expect(listBtn).toHaveAttribute('aria-pressed', 'true');
          await expect(river.locator('.bx-rv-pool')).toBeVisible();
          await expect(river.locator('.bx-rv-flow')).toHaveCount(0);
          await expect(section.locator('[data-testid="river-mock-events"]')).toHaveText(
            'view: list',
          );
          await flowBtn.click();
        });
  });

  test.describe('river (F-033-T12): a what-if labels what moved, Apply and Discard emit, Side by side shows the plan beside it; axe in every theme, 320 px', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'river-what-if');
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const river = section.locator('[data-testid="river-whatif"]');
        const line = river.getByRole('group', { name: 'What if' }).first();
        await expect(line.locator('.bx-rv-whatif-summary')).toHaveText(/^\+1 agent now: Queue C/);
        await expect(river.locator('.bx-rv-change[data-change-for="r-4"]')).toHaveText(
          'starts 2 h earlier',
        );
        await expect(river.locator('.bx-rv-change[data-change-for="S-51"]')).toHaveText(
          'ready tomorrow 07:00, was 11:00',
        );
        await expect(river.locator('.bx-rv-change[data-change-for="m-1"]')).toHaveText(
          'was 14 Dec',
        );
        await expect(river.locator('[data-batch-id="r-9"]')).toHaveAttribute('data-whatif', '');
        await line.getByRole('button', { name: 'Apply' }).click();
        await expect(section.locator('[data-testid="river-whatif-events"]')).toHaveText('apply');
        await line.getByRole('button', { name: 'Discard' }).click();
        await expect(section.locator('[data-testid="river-whatif-events"]')).toHaveText('discard');
        const toggle = line.getByRole('button', { name: 'Side by side' });
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-pressed', 'true');
        await expect(
          river.getByRole('group', { name: 'Plan' }).locator('bx-batch-band').first(),
        ).toBeVisible();
        await expect(
          river.getByRole('group', { name: 'Plan' }).locator('.bx-rv-change'),
        ).toHaveCount(0);
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="river-whatif"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
      });
    for (const theme of LAYOUT_THEMES)
      test(`side by side in ${theme} at 320 px @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'river-what-if');
        await page
          .locator(`section[data-bx-theme="${theme}"] [data-testid="river-whatif"]`)
          .getByRole('group', { name: 'What if' })
          .first()
          .getByRole('button', { name: 'Side by side' })
          .click();
        await page.setViewportSize({ width: 320, height: 800 });
        await expect(
          page.locator('[data-testid="river-whatif"]').first().locator('.bx-rv-split'),
        ).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
  });

  // B-084-T11: one test and one page per theme. With all five themes on the page each theme took about 22 s on CI, so
  // the test met the 120 s limit at its last step.
  test.describe('river (F-033-T08): the future as a flow under the queues, chips open, drag and ask for a menu, a folded group expands, milestones, Blocked and Parked; axe', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'river');
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const river = section.locator('[data-testid="river"]');
        const events = section.locator('[data-testid="river-events"]');
        const flow = river.getByRole('group', { name: 'Not in a batch yet' });
        await expect(flow.locator('.bx-rv-dayline')).toHaveText(['Fri 12 Dec', 'Mon 15 Dec']);
        await expect(flow.locator('.bx-rv-milestone')).toHaveText(
          /Milestone:\s*~12 Dec · Docs complete/,
        );
        await flow.getByRole('button', { name: /S-51 Write the river guide/ }).click();
        await expect(events).toHaveText('step: S-51');
        await flow.getByRole('button', { name: /S-52/ }).click({ button: 'right' });
        await expect(events).toHaveText('menu: S-52');
        await flow.getByRole('button', { name: /S-53/ }).focus();
        await page.keyboard.press('Shift+F10');
        await expect(events).toHaveText('menu: S-53');
        const more = flow.getByRole('button', { name: 'next week · 6 steps' });
        await more.click();
        await expect(more).toHaveAttribute('aria-expanded', 'true');
        await expect(events).toHaveText('expand: g-3');
        await expect(river.locator('bx-disclosure.bx-rv-parked summary')).toHaveText(
          /Parked \(1\)/,
        );
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="river"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
        await more.click();
      });
  });

  test('river (F-033-T08): no page wider than a 320 px screen, the flow drawn, all themes on the page', async ({
    page,
  }) => {
    await openAll(page);
    await page.setViewportSize({ width: 320, height: 800 });
    // B-084-T19: every theme at once, so the page itself is asked: `toBeVisible` can miss its 5 s on the whole page.
    await page.waitForFunction(() =>
      document
        .querySelector('[data-testid="river"] .bx-rv-pool')
        ?.checkVisibility({ visibilityProperty: true }),
    );
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  // F-053-T01: one test per theme and width (the fifth theme took the single test past CI's 30 s).
  for (const [width, theme] of [
    ...LAYOUT_THEMES.map((t) => [1440, t] as const),
    [320, THEMES[0]] as const,
  ])
    test(`river folds (F-033-T15): every group and a milestone with steps fold to their count and hours, a folded group's line ends at its head; axe, ${theme} at ${width} px @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'river');
      // The line's last point and the head's box, in the river's own coordinates.
      const end = (river: Locator, line: string, group: string) =>
        river.evaluate(
          (root, [line, group]) => {
            const origin = root.querySelector('.bx-rv')!.getBoundingClientRect();
            const edge = root.querySelector<SVGPathElement>(
              `.bx-wg-line[data-line="${line}"] .bx-wg-edge`,
            );
            const head = root
              .querySelector(`[data-pool-group="${group}"] .bx-rv-pool-label`)!
              .getBoundingClientRect();
            const p = edge ? edge.getPointAtLength(edge.getTotalLength()) : null;
            return {
              point: p && { x: p.x, y: p.y },
              head: {
                left: head.left - origin.left,
                right: head.right - origin.left,
                top: head.top - origin.top,
                bottom: head.bottom - origin.top,
              },
            };
          },
          [line, group] as const,
        );
      {
        await page.setViewportSize({ width, height: 900 });
        {
          const section = page.locator(`section[data-bx-theme="${theme}"]`);
          const river = section.locator('[data-testid="river"]');
          const events = section.locator('[data-testid="river-events"]');
          const flow = river.getByRole('group', { name: 'Not in a batch yet' });
          await river.scrollIntoViewIfNeeded();
          const today = flow.getByRole('button', { name: '~22:00 today · 2 steps · 3 h' });
          await expect(today).toHaveAttribute('aria-expanded', 'true');
          await today.click();
          await expect(today).toHaveAttribute('aria-expanded', 'false');
          await expect(events).toHaveText('open: g-2');
          await expect(flow.locator('[data-pool-step="S-51"]')).toHaveCount(0);
          if (width === 1440) {
            // B-106 (deliberate change): a step's line comes with its batch's card.
            await river.locator('[data-batch-id="r-4"]').hover();
            await expect
              .poll(async () => {
                const { point, head } = await end(river, 'r-4->S-51', 'g-1');
                // F-033-T60 (deliberate change): from the left, its arrowhead over the last 3 px to the head.
                return (
                  !!point &&
                  point.x >= head.left - 4 &&
                  point.x <= head.left &&
                  point.y >= head.top &&
                  point.y <= head.bottom
                );
              })
              .toBe(true);
          }
          const milestone = flow.getByRole('button', {
            name: 'Milestone: ~12 Dec · Docs complete · 2 steps · 5 h',
          });
          await expect(milestone).toHaveAttribute('aria-expanded', 'false');
          await milestone.click();
          await expect(milestone).toHaveAttribute('aria-expanded', 'true');
          await expect(flow.locator('[data-milestone="m-1"] .bx-rv-chip-id')).toHaveText([
            'S-51',
            'S-53',
          ]);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="river"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(results.violations.map((v) => v.id)).toEqual([]);
          await milestone.click();
          await today.click();
          await expect(today).toHaveAttribute('aria-expanded', 'true');
        }
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

  // F-053-T01 / B-073-T04: one test per theme; with blueprint, the fifth theme, the five themes in one test passed
  // 120 s on CI (#331's run 50224577056).
  test.describe('calendar planner (F-033-T10): the same square cells in week and month, layers side by side, a step dropped on a day or a slot, a day picked; axe in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'calendar');
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const cal = section.locator('[data-testid="calendar-planner"]');
        const events = section.locator('[data-testid="calendar-events"]');
        const cell = cal.locator('[data-cal-day="2026-12-08"]');
        const week = await cell.boundingBox();
        await expect(cell.locator('[data-cal-session="P-S1"]')).toHaveAttribute(
          'aria-label',
          /kept/,
        );
        await expect(cell.locator('[data-cal-night="P-N1"]')).toContainText('planned');
        const dt = await page.evaluateHandle(() => {
          const d = new DataTransfer();
          d.setData('text/plain', 'S-9');
          return d;
        });
        await cal
          .locator('[data-cal-day="2026-12-11"]')
          .dispatchEvent('drop', { dataTransfer: dt });
        await expect(events).toHaveText('drop: S-9 2026-12-11');
        await cell.locator('[data-cal-night="P-N1"]').dispatchEvent('drop', { dataTransfer: dt });
        await expect(events).toHaveText('drop: S-9 2026-12-08 P-N1');
        await cal.getByRole('button', { name: '10 2026-12-10', exact: true }).click();
        await expect(events).toHaveText('day: 2026-12-10');
        await expect(
          cal.getByRole('button', { name: '10 2026-12-10', exact: true }),
        ).toHaveAttribute('aria-pressed', 'true');
        // B-042-T01: Escape in the grid, or a second click, deselects the day
        await page.keyboard.press('Escape');
        await expect(events).toHaveText('day: none');
        await expect(
          cal.getByRole('button', { name: '10 2026-12-10', exact: true }),
        ).toHaveAttribute('aria-pressed', 'false');
        await cal.getByRole('button', { name: '10 2026-12-10', exact: true }).click();
        await cal.getByRole('button', { name: '10 2026-12-10', exact: true }).click();
        await expect(events).toHaveText('day: none');
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="calendar-planner"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
        await cal.locator('[data-cal-view="month"]').click();
        const month = await cal.locator('[data-cal-day="2026-12-08"]').boundingBox();
        expect(Math.abs(month!.width - week!.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(month!.height - week!.height)).toBeLessThanOrEqual(1);
        await cal.locator('[data-cal-view="week"]').click();
      });
  });

  test('calendar planner (F-033-T10): fits a 320 px phone', async ({ page }) => {
    await openTheme(page, 'base', 'calendar');
    await page.setViewportSize({ width: 320, height: 800 });
    await expect(page.locator('[data-testid="calendar-planner"]').first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('calendar planner as the mock (F-033-T23): one head row with the host toggles, seven days from the anchor day, a legend; axe in every theme, 320 px @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await openTheme(page, theme, 'calendar');
      const cal = page.locator(`section[data-bx-theme="${theme}"] [data-testid="calendar-mock"]`);
      await cal.scrollIntoViewIfNeeded();
      const week = (await cal.locator('[data-cal-view="week"]').boundingBox())!;
      const nights = (await cal.getByRole('switch', { name: 'Nights' }).boundingBox())!;
      // One row: the toggles beside Week | Month, at the far end.
      expect(Math.abs(nights.y + nights.height / 2 - (week.y + week.height / 2))).toBeLessThan(6);
      expect(nights.x).toBeGreaterThan(week.x + 100);
      await expect(cal.locator('.bx-cal-title')).toHaveCount(0);
      await expect(cal.locator('[data-cal-mark-mode]')).toHaveCount(0);
      await expect(cal.locator('[data-cal-day]').first()).toHaveAttribute(
        'data-cal-day',
        '2026-12-11',
      );
      // 11 Dec 2026 is a Friday (the mock's "Thu 11" is invented).
      await expect(cal.locator('.bx-cal-wd').first()).toHaveText('Fri');
      await expect(cal.locator('.bx-cal-legend')).toContainText('a night');
      await cal.getByRole('switch', { name: 'Nights' }).click();
      await expect(cal.locator('[data-cal-night]')).toHaveCount(0);
      await cal.getByRole('switch', { name: 'Nights' }).click();
      // B-084-T02: one axe pass per theme, each on its own page (a fifth of the catalogue).
      const axe = new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .include(`section[data-bx-theme="${theme}"] [data-testid="calendar-mock"]`);
      expect(
        (await axe.analyze()).violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await page.setViewportSize({ width: 320, height: 800 });
      await expect(cal).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, theme).toBeLessThanOrEqual(0);
    }
  });

  test.describe('calendar planner cells as the mock (F-033-T25)', () => {
    // One test per theme and width (B-051): all themes in one test took too long on CI.
    for (const width of [1440, 390])
      for (const theme of LAYOUT_THEMES)
        test(`night and session side by side in one row, equal cells, the face for a session; axe in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'calendar');
          await page.setViewportSize({ width, height: 900 });
          const cal = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="calendar-mock"]`,
          );
          await cal.scrollIntoViewIfNeeded();
          const heights = await cal
            .locator('.bx-cal-grid [data-cal-day]')
            .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
          expect(
            Math.max(...heights) - Math.min(...heights),
            `${theme}: equal cells`,
          ).toBeLessThanOrEqual(1);
          for (const day of ['2026-12-11', '2026-12-13']) {
            const cell = cal.locator(`[data-cal-day="${day}"]`);
            const night = (await cell.locator('[data-cal-night]').boundingBox())!;
            const session = (await cell.locator('[data-cal-session]').boundingBox())!;
            // One icon row: the night first, the session beside it, inside the cell.
            expect(Math.abs(night.y - session.y), `${theme} ${day}`).toBeLessThan(2);
            expect(session.x, `${theme} ${day}`).toBeGreaterThanOrEqual(night.x + night.width - 1);
            const box = (await cell.boundingBox())!;
            expect(session.x + session.width, `${theme} ${day}`).toBeLessThanOrEqual(
              box.x + box.width + 1,
            );
            await expect(cell.locator('[data-cal-session] bx-icon path').first()).toHaveAttribute(
              'd',
              iconPaths('face')[0]!,
            );
            await expect(cell.locator('[data-cal-session] bx-icon')).toBeVisible();
            await expect(cell.locator('[data-cal-night] bx-icon')).toBeVisible();
          }
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="calendar-mock"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
        });
  });

  test('calendar planner chips (B-044-T01): at 320 px a chip with a start time keeps its icon and time inside, or the time alone; axe in every theme @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const theme of THEMES) {
      await openTheme(page, theme, 'calendar');
      const cal = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="calendar-planner"]`,
      );
      await expect(cal).toBeVisible();
      const chips = cal.locator('.bx-cal-chip:has(.bx-cal-chip-time)');
      expect(await chips.count(), theme).toBeGreaterThanOrEqual(2);
      // B-044: the icon and the time share one line (a second line overflows the square cell, and axe cannot judge the
      // time's contrast), or the time stands alone; nothing leaves the chip and the time is never cut
      const out = await chips.evaluateAll((els) =>
        els.flatMap((chip) => {
          const box = chip.getBoundingClientRect();
          const name = chip.getAttribute('title');
          const time = chip.querySelector('.bx-cal-chip-time')!;
          const parts = [...chip.querySelectorAll('bx-icon, .bx-cal-chip-time')]
            .filter((e) => getComputedStyle(e).display !== 'none')
            .map((e) => e.getBoundingClientRect());
          return [
            ...parts
              .filter(
                (r) =>
                  r.left < box.left ||
                  r.right > box.right ||
                  r.top < box.top ||
                  r.bottom > box.bottom,
              )
              .map(() => `${name}: a part leaves the chip`),
            ...(parts.some((r) => r.top >= parts[0]!.bottom || r.bottom <= parts[0]!.top)
              ? [`${name}: its icon and time take two lines`]
              : []),
            ...(time.scrollWidth > time.clientWidth ? [`${name}: its time is cut`] : []),
          ];
        }),
      );
      expect(out, theme).toEqual([]);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="calendar-planner"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      expect(
        results.incomplete
          .filter((v) => v.id === 'color-contrast')
          .flatMap((v) => v.nodes.map((n) => n.target.join(' '))),
        theme,
      ).toEqual([]);
    }
  });

  for (const theme of THEMES)
    test(`calendar planner night chips (B-044-T02): at 320 px a session and a night on one day keep their time inside the chip; axe decides its contrast; wider cells are unchanged; ${theme} @one-theme`, async ({
      page,
    }) => {
      for (const width of [320, 1200]) {
        await page.setViewportSize({ width, height: 800 });
        await openTheme(page, theme, 'calendar');
        const sel = `section[data-bx-theme="${theme}"] [data-testid="calendar-planner"]`;
        const cal = page.locator(sel);
        await expect(cal).toBeVisible();
        for (const id of ['[data-cal-session="P-S3"]', '[data-cal-night="P-N3"]']) {
          const chip = cal.locator(id);
          const time = chip.locator('.bx-cal-chip-time');
          if (width > 320) await expect(time).toBeVisible();
          const out = await chip.evaluate((el) => {
            const box = el.getBoundingClientRect();
            const t = el.querySelector('.bx-cal-chip-time')!;
            if (getComputedStyle(t).display === 'none') return [];
            const r = t.getBoundingClientRect();
            return [
              ...(r.left < box.left || r.right > box.right || r.bottom > box.bottom
                ? ['its time leaves the chip']
                : []),
              ...(t.scrollWidth > t.clientWidth ? ['its time is cut'] : []),
            ];
          });
          expect(out, `${theme} ${id} at ${width}`).toEqual([]);
        }
        // B-084-T02: one axe pass per theme and width, each on its own page (a fifth of the catalogue).
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .include(sel)
          .analyze();
        expect(
          results.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
          ),
          `${theme} at ${width}`,
        ).toEqual([]);
        expect(
          results.incomplete
            .filter((v) => v.id === 'color-contrast')
            .flatMap((v) => v.nodes.map((n) => n.target.join(' '))),
          `${theme} at ${width}`,
        ).toEqual([]);
      }
    });

  test('bx-calendar (F-033-T13): Enter or a click on a session or a night emits it, in the week and the planner; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'calendar');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const events = section.locator('[data-testid="calendar-events"]');
      const week = section.locator('bx-calendar:not([data-testid])');
      await week.locator('[data-cal-session="SES-1"] button').focus();
      await page.keyboard.press('Enter');
      await expect(events).toHaveText('session: SES-1');
      await week.locator('[data-cal-night="N-1"] button').click();
      await expect(events).toHaveText('night: N-1');
      const planner = section.locator('[data-testid="calendar-planner"]');
      await planner.locator('[data-cal-night="P-N1"]').focus();
      await page.keyboard.press('Enter');
      await expect(events).toHaveText('night: P-N1');
      await planner.locator('[data-cal-session="P-S1"]').click();
      await expect(events).toHaveText('session: P-S1');
      // B-084-T02: one axe pass per theme, each on its own page (a fifth of the catalogue).
      const axe = new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .include(`section[data-bx-theme="${theme}"] bx-calendar`);
      expect(
        (await axe.analyze()).violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  for (const theme of LAYOUT_THEMES)
    test(`bx-calendar landings (F-073-T01): a train or a PR in its own lane, keyboard reachable, Enter or a click emits it, week and month; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      // B-084-T02: one axe pass per theme and view, each on its own page (a fifth of the catalogue).
      const calendars = (theme: string) =>
        new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .include(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`)
          .analyze();
      const section = (theme: string) => page.locator(`section[data-bx-theme="${theme}"]`);
      const calendar = (theme: string) => section(theme).locator('bx-calendar:not([data-testid])');
      await openTheme(page, theme, 'calendar');
      const events = section(theme).locator('[data-testid="calendar-events"]');
      const lane = calendar(theme).locator(
        '[data-cal-day="2026-12-09"] [data-cal-lane="landings"]',
      );
      await expect(lane.locator('.bx-cal-lane-head')).toHaveText('Landings');
      await expect(
        lane.getByRole('button', { name: '14:30 Train · 3 PRs · queued, 2026-12-09' }),
      ).toBeVisible();
      await lane.locator('[data-cal-landing="L-1"]').focus();
      await page.keyboard.press('Enter');
      await expect(events).toHaveText('landing: L-1');
      await lane.locator('[data-cal-landing="L-2"]').click();
      await expect(events).toHaveText('landing: L-2');
      expect(
        (await calendars(theme)).violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await calendar(theme).locator('[data-cal-view="month"]').click();
      await calendar(theme).locator('[data-cal-landing="L-3"]').click();
      await expect(section(theme).locator('[data-testid="calendar-events"]')).toHaveText(
        'landing: L-3',
      );
      expect(
        (await calendars(theme)).violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    });

  test.describe('number input and select (F-077-T01): numbers and empty values, a decimal keypad; axe in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'input-and-select');
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const values = section.locator('[data-testid="number-values"]');
        const dose = section.getByLabel(/^Dose in mg/);
        const interval = section.getByLabel(/^Interval/);
        await expect(dose).toHaveAttribute('inputmode', 'decimal');
        await expect(dose).toHaveValue('2.5');
        await expect(values).toHaveText(/dose 2\.5 · interval\s+6/);
        await dose.fill('3.75');
        await expect(values).toHaveText(/dose 3\.75 /);
        await dose.fill('');
        await expect(values).toHaveText(/dose empty /);
        await interval.selectOption({ label: 'None' });
        await expect(values).toHaveText(/interval\s+none/);
        await interval.selectOption({ label: 'Every 12 h' });
        await expect(values).toHaveText(/interval\s+12/);
        for (const id of ['number-input', 'number-select']) {
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="${id}"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} ${id}`,
          ).toEqual([]);
        }
      });
  });

  test('river on a phone (B-014): one queue at a time behind tabs named by queue, axe in every theme at 390 px @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'river');
      const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river"]`);
      await expect(river.getByRole('tab', { name: 'Queue A' })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test.describe('river (F-041-T01): scrolls in its own area, a drag on empty space pans it, keys scroll it, axe in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'river');
        await page.setViewportSize({ width: 1440, height: 900 });
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const river = section.locator('[data-testid="river"]');
        // A short area stands in for a long queue: the river is taller than its area.
        await river.evaluate((el) =>
          (el as HTMLElement).style.setProperty('--bx-river-max-height', '240px'),
        );
        const area = river.getByRole('group', { name: 'River', exact: true });
        await area.scrollIntoViewIfNeeded();
        const top = () => area.evaluate((el) => el.scrollTop);
        expect(await area.evaluate((el) => el.scrollHeight > el.clientHeight + 100)).toBe(true);
        // The wheel scrolls the area, not the page; at its end the page stays still.
        const pageY = await page.evaluate(() => window.scrollY);
        await area.hover();
        await page.mouse.wheel(0, 120);
        await expect.poll(top).toBeGreaterThan(0);
        await page.mouse.wheel(0, 10_000);
        await expect
          .poll(() => area.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1))
          .toBe(true);
        await page.mouse.wheel(0, 400);
        expect(await page.evaluate(() => window.scrollY)).toBe(pageY);
        // A drag on empty space (the past's head; F-033-T19 and F-033-T21, deliberate change: the queue heads moved
        // under the now line) pans; a press on a band does not, and its click still opens it.
        await area.evaluate((el) => {
          el.scrollTop = 0;
          el.scrollIntoView({ block: 'center' });
        });
        const head = (await river.locator('.bx-rv-past-head').first().boundingBox())!;
        // The press must land on the area's empty space: name what is under the pointer when it does not.
        const under = await area.evaluate(
          (el, [x, y]) => {
            const hit = document.elementFromPoint(x, y);
            const blocked = hit?.closest('bx-batch-band, button, a, input, select, textarea');
            return el.contains(hit) && !blocked
              ? 'area'
              : `${hit?.outerHTML.slice(0, 160)} (scrollY ${window.scrollY})`;
          },
          [head.x + 4, head.y + head.height / 2],
        );
        expect(under, `${theme}: the press lands on`).toBe('area');
        const start = await top();
        await page.mouse.move(head.x + 4, head.y + head.height / 2);
        await page.mouse.down();
        await page.mouse.move(head.x + 4, head.y + head.height / 2 - 80, { steps: 5 });
        await page.mouse.up();
        await expect.poll(top).toBeGreaterThanOrEqual(start + 70);
        // Pressed and moved past the pan threshold, a band never starts a pan (opening it may shift the layout, and the
        // browser's scroll anchoring with it, so the scroll offset is not the measure); its click still opens it.
        await river
          .locator('[data-batch-id="r-2"]')
          .evaluate((el) => el.scrollIntoView({ block: 'center' }));
        const band = (await river.locator('[data-batch-id="r-2"]').boundingBox())!;
        await page.mouse.move(band.x + band.width / 2, band.y + band.height / 2);
        await page.mouse.down();
        await page.mouse.move(band.x + band.width / 2, band.y + band.height / 2 - 2);
        await page.mouse.move(band.x + band.width / 2 + 8, band.y + band.height / 2 - 2);
        await expect(area).not.toHaveAttribute('data-panning');
        await page.mouse.move(band.x + band.width / 2, band.y + band.height / 2 - 2);
        await page.mouse.up();
        await expect(section.locator('[data-testid="river-events"]')).toHaveText('open: r-2');
        // Keys scroll the focused area.
        await area.evaluate((el) => (el.scrollTop = 0));
        await area.focus();
        await page.keyboard.press('PageDown');
        await expect.poll(top).toBeGreaterThan(0);
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="river"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
      });
  });

  test('river (F-033-T11): narrow queue columns, a later queue dashed, no Stack on the heads, a Now button; one line each; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'river');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const river = section.locator('[data-testid="river-queues"]');
      const cols = river.locator('.bx-rv-head');
      const rv = (await river.locator('.bx-rv').boundingBox())!;
      const first = (await cols.first().boundingBox())!;
      const rem = await page.evaluate(() =>
        parseFloat(getComputedStyle(document.documentElement).fontSize),
      );
      // B-075-T01 (deliberate change, owner 2026-12-17, "tick as link"): 16.5 rem, room for ten 24 px ticks.
      expect(first.width).toBeLessThanOrEqual(16.5 * rem + 1);
      // The columns leave the river free width.
      const last = (await cols.last().boundingBox())!;
      expect(rv.x + rv.width - (last.x + last.width)).toBeGreaterThan(100);
      const later = cols.last();
      await expect(later).toHaveAttribute('data-later', '');
      await expect(later).toContainText('starts tomorrow 01:00');
      await expect(
        river.locator('[data-zone="queued"] [data-queue-start="Queue C"]'),
      ).toBeVisible();
      for (const head of await cols.all())
        expect((await head.boundingBox())!.height).toBeLessThan(44);
      // F-033-T31 (deliberate change, owner 2026-12-14): no Stack on a queue head; each band has its own (the
      // "river as the mock, second look" test).
      await expect(river.getByRole('button', { name: 'Stack Queue C' })).toHaveCount(0);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river-queues"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
    await openTheme(page, 'base', 'river');
    // A Now button shows once the now line is scrolled out of the river's area, and brings it back.
    await page.setViewportSize({ width: 1440, height: 400 });
    const river = page.locator('[data-testid="river"]').first();
    const area = river.locator('.bx-rv-scroll');
    await area.scrollIntoViewIfNeeded();
    await area.evaluate((el) => (el.scrollTop = el.scrollHeight));
    const now = river.getByRole('button', { name: 'Now' });
    await expect(now).toBeVisible();
    await now.click();
    await expect(river.locator('.bx-rv-now')).toBeInViewport();
    await expect(now).toHaveCount(0);
    // F-033-T56: the button is gone; the focus is on the river, not lost.
    await expect(area).toBeFocused();
  });

  test('river (F-033-T02): at 390 px one queue at a time with tabs, and no horizontal scroll', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'river');
    await page.setViewportSize({ width: 390, height: 800 });
    const river = page.locator('[data-testid="river"]').first();
    const tabs = river.getByRole('tablist', { name: 'Queues' });
    await expect(tabs).toBeVisible();
    // F-033-T19 (deliberate change): the landed train's batch shows once its row is opened.
    // F-033-T28 (deliberate change): Queue A's train-less past batch r-8 shows under its day line.
    await expect(river.locator('bx-batch-band')).toHaveCount(4);
    await expect(river.locator('[data-batch-id="r-8"]')).toBeVisible();
    await tabs.getByRole('tab', { name: 'Queue B' }).click();
    await expect(river.locator('[data-batch-id="r-3"]')).toBeVisible();
    await expect(river.locator('[data-batch-id="r-2"]')).toHaveCount(0);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('bx-columns-phone keeps two columns at 320 px; bx-sr-only hides text but keeps it readable @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'layout');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const columns = await section
        .locator('[data-testid="layout-columns-phone"]')
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      expect(columns).toBe(2);
      const hidden = section.locator('[data-testid="sr-only"]');
      const box = await hidden.boundingBox();
      expect(box!.width).toBeLessThanOrEqual(1);
      await expect(hidden).toHaveText(', read only by a screen reader');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
  });

  test('timeline: a named list whose markers sit on its line, in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'timeline');
      const timeline = page
        .locator(`section[data-bx-theme="${theme}"]`)
        .getByRole('list', { name: 'Coming up' });
      await expect(timeline.getByRole('listitem')).toHaveCount(3);
      const geo = await timeline.evaluate((el) => {
        const line = getComputedStyle(el, '::before');
        const box = el.getBoundingClientRect();
        const lineX = box.left + parseFloat(line.left) + parseFloat(line.width) / 2;
        return [...el.querySelectorAll('.bx-timeline-item-marker')].map((m) => {
          const r = m.getBoundingClientRect();
          return { offset: Math.abs(r.left + r.width / 2 - lineX), width: r.width };
        });
      });
      expect(geo).toHaveLength(3);
      for (const g of geo) {
        expect(g.offset).toBeLessThanOrEqual(1);
        expect(g.width).toBe(8);
      }
      await expect(timeline.locator('time').first()).toHaveAttribute(
        'datetime',
        '2026-11-27T09:30',
      );
    }
  });

  test('avatars: 20 and 32 px, an image or named initials, decorative ones hidden @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'avatar');
      const avatars = page.locator(`section[data-bx-theme="${theme}"] [data-testid="avatars"]`);
      const stack = avatars.getByRole('group', { name: 'Crew on the relay node' });
      await expect(stack.locator('bx-avatar')).toHaveCount(3);
      await expect(stack.getByRole('img', { name: 'Robin Vale' })).toHaveCount(1);
      await expect(stack.getByRole('img', { name: 'Sam Okafor' })).toHaveText('SO');
      const sizes = await avatars
        .locator('bx-avatar')
        .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
      expect(sizes).toEqual([20, 20, 20, 32, 32, 20]);
      const sprite = avatars.locator('img').first();
      await sprite.scrollIntoViewIfNeeded();
      await expect
        .poll(() => sprite.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
        .toBeGreaterThan(0);
      await expect(avatars.getByRole('img', { name: 'Kit' })).toHaveCount(1);
    }
  });

  test('message log: a named, focusable log that keeps the newest message in view @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'message-log-and-composer');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const log = section.getByRole('log', { name: `Conversation (${theme})` });
      await expect(log.locator('bx-message')).toHaveCount(3);
      await expect(log).toHaveAttribute('tabindex', '0');
      const composer = section.getByRole('combobox', { name: `Message the agent (${theme})` });
      await composer.fill('Is relay four back?');
      await composer.press('Enter');
      await expect(composer).toHaveValue('');
      await expect(log.locator('bx-message').last()).toContainText('Is relay four back?');
      const end = await log.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight);
      expect(end).toBeLessThanOrEqual(1);
    }
  });

  test('slash menu: the combobox pattern by keyboard, and axe with the menu open @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(
        page,
        theme,
        'message-log-and-composer,chat-inline-and-in-a-floating-popover',
      );
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const input = section.getByRole('combobox', { name: `Message the agent (${theme})` });
      await input.fill('/');
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      const listbox = section.getByRole('listbox', { name: 'Slash commands' });
      await expect(listbox.getByRole('option')).toHaveCount(4);
      await input.press('s');
      await expect(listbox.getByRole('option')).toHaveCount(2);
      await input.press('ArrowDown');
      await input.press('ArrowDown');
      const active = listbox.getByRole('option', { selected: true });
      await expect(active).toContainText('/stop TASK');
      await expect(input).toHaveAttribute(
        'aria-activedescendant',
        (await active.getAttribute('id'))!,
      );
      await expect(input).toBeFocused();
      if (theme === 'eva') {
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] bx-composer`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
      }
      await input.press('Enter');
      await expect(input).toHaveValue('/stop ');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await expect(listbox).toHaveCount(0);
      await input.fill('/q');
      await input.press('Escape');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await input.fill('/');
      await listbox.getByRole('option', { name: /help/ }).click();
      await expect(input).toHaveValue('/help');
      await expect(input).toBeFocused();
    }
  });

  test('theme switcher: the preview takes theme, mode and accent; simple is monospace with 6 px corners @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'variant', 'card');
    const preview = page.locator('[data-testid="variant-preview"]');
    await expect(preview).toHaveAttribute('data-bx-theme', 'simple');
    await expect(preview).toHaveAttribute('data-bx-mode', 'dark');
    await expect(preview).toHaveAttribute('data-bx-accent', 'orange');
    const read = () =>
      preview.evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          accent: s.getPropertyValue('--bx-accent').trim(),
          surface: s.backgroundColor,
          scheme: s.colorScheme,
          font: s.fontFamily,
          radius: getComputedStyle(el.querySelector('bx-card .bx-card')!).borderTopLeftRadius,
        };
      });
    const dark = await read();
    expect(dark.scheme).toBe('dark');
    expect(dark.font).toMatch(/monospace/);
    expect(dark.radius).toBe('6px');
    await page.selectOption('#variant-mode', 'light');
    await expect(preview).toHaveAttribute('data-bx-mode', 'light');
    const light = await read();
    expect(light.scheme).toBe('light');
    expect(light.surface).not.toBe(dark.surface);
    expect(light.accent).not.toBe(dark.accent);
    await page.selectOption('#variant-accent', 'violet');
    await expect(preview).toHaveAttribute('data-bx-accent', 'violet');
    expect((await read()).accent).not.toBe(light.accent);
    await page.selectOption('#variant-theme', 'eva');
    await expect(preview).toHaveAttribute('data-bx-theme', 'eva');
    expect((await read()).radius).toBe('0px');
  });

  test('blueprint theme (F-053-T01): typewriter type self-hosted, square corners, a grid on a bx-sheet, paper light by default and blueprint blue in dark; axe in both modes @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'blueprint');
    const section = page.locator('section[data-bx-theme="blueprint"]');
    const read = () =>
      section.evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          font: s.fontFamily,
          scheme: s.colorScheme,
          grid: (() => {
            const sheet = el.appendChild(document.createElement('div'));
            sheet.className = 'bx-sheet';
            const image = getComputedStyle(sheet).backgroundImage;
            sheet.remove();
            return image;
          })(),
          surface: s.getPropertyValue('--bx-surface').trim(),
          radius: getComputedStyle(el.querySelector('bx-card .bx-card')!).borderTopLeftRadius,
        };
      });
    const light = await read();
    expect(light.font).toMatch(/^"?Special Elite"?, .*monospace/);
    expect(light.scheme).toBe('light');
    expect(light.grid).toContain('linear-gradient');
    expect(light.radius).toBe('0px');
    expect(
      await page.evaluate(() => document.fonts.load('16px "Special Elite"').then((f) => f.length)),
    ).toBe(1);
    await openTheme(page, 'variant');
    const preview = page.locator('[data-testid="variant-preview"]');
    await page.selectOption('#variant-theme', 'blueprint');
    await expect(page.locator('#variant-accent option')).toHaveText(['blue']);
    for (const mode of ['light', 'dark']) {
      await page.selectOption('#variant-mode', mode);
      await expect(preview).toHaveAttribute('data-bx-mode', mode);
      expect(await preview.evaluate((el) => getComputedStyle(el).colorScheme)).toBe(mode);
      const results = await new AxeBuilder({ page })
        .include('[data-testid="variant-preview"] bx-card')
        .include('[data-testid="variant-preview"] bx-button')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        mode,
      ).toEqual([]);
    }
    expect(
      await preview.evaluate((el) => getComputedStyle(el).getPropertyValue('--bx-surface').trim()),
    ).not.toBe(light.surface);
  });

  test('chart text is readable: labels and values at 14 px, ticks and legends at 12 px or more, in every theme (B-005) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'charts');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const sizes = await section.evaluate((root) => {
        const px = (sel: string) =>
          [...root.querySelectorAll(sel)].map((el) => parseFloat(getComputedStyle(el).fontSize));
        const charts = 'bx-bar-chart, bx-stacked-bar-chart, bx-donut-chart, bx-line-chart';
        return {
          labels: px(
            `:is(${charts}) svg text:is(.bx-chart-cat, .bx-chart-value, .bx-chart-total-label)`,
          ),
          small: px(`:is(${charts}) svg text.bx-chart-tick, :is(${charts}) .bx-chart-frame-legend`),
        };
      });
      expect(sizes.labels.length).toBeGreaterThan(0);
      expect(sizes.small.length).toBeGreaterThan(0);
      expect(new Set(sizes.labels), `${theme} labels and values`).toEqual(new Set([14]));
      expect(Math.min(...sizes.small), `${theme} ticks and legends`).toBeGreaterThanOrEqual(12);
    }
  });

  test('line chart: renders inline SVG with title/desc, roving keyboard focus on points and a data table in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'charts');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const chart = section.locator('bx-line-chart').first();
      await expect(chart.locator('svg.bx-chart-svg > title')).toHaveText(
        `Probe readings (${theme})`,
      );
      await expect(chart.locator('svg.bx-chart-svg > desc')).toContainText('Canopy (4 points');
      await expect(chart.locator('svg.bx-chart-svg path.bx-chart-line')).toHaveCount(2);
      await expect(chart.locator('svg.bx-chart-svg rect.bx-chart-band')).toHaveCount(1);
    }

    await openTheme(page, 'eva', 'charts');
    const evaChart = page.locator('section[data-bx-theme="eva"] bx-line-chart').first();
    const firstPoint = evaChart.locator('g.bx-chart-datum').first();
    await firstPoint.focus();
    await expect(evaChart.locator('.bx-chart-frame-readout')).toContainText(
      'Canopy, 06:00: 21.4 °C',
    );
    // The focused point already announces its name; the readout is for sighted readers only.
    await expect(evaChart.locator('.bx-chart-frame-readout')).not.toHaveAttribute(
      'aria-live',
      /.*/,
    );
    await page.keyboard.press('ArrowRight');
    await expect(evaChart.locator('.bx-chart-frame-readout')).toContainText(
      'Canopy, 09:00: 23.1 °C',
    );

    const disclosure = evaChart.locator('details');
    await disclosure.locator('summary').click();
    await expect(disclosure).toHaveAttribute('open', '');
    await expect(disclosure.locator('table.bx-chart-frame-data-table tbody tr')).toHaveCount(8);
  });

  test('line chart local time axis: every theme labels in the viewer zone, readout and data table included (F-016) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'charts');
    // Expectations are built in the page with the local Date getters, so they hold in any machine zone.
    const expected = await page.evaluate(() => {
      const pad = (n: number) => String(n).padStart(2, '0');
      const f = (ms: number) => {
        const d = new Date(ms);
        return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      };
      const t0 = Date.UTC(2026, 10, 27, 6, 0);
      return { start: f(t0), mid: f(t0 + 4.5 * 3_600_000), end: f(t0 + 9 * 3_600_000) };
    });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'charts');
      const chart = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="line-chart-local"]`,
      );
      await expect(chart.locator('svg.bx-chart-svg > title')).toHaveText(
        `Probe readings, local time (${theme})`,
      );
      const ticks = chart.locator('svg.bx-chart-svg > text.bx-chart-tick');
      const n = await ticks.count();
      const xTicks: (string | undefined)[] = [];
      for (const i of [n - 3, n - 2, n - 1])
        xTicks.push((await ticks.nth(i).textContent())?.trim());
      expect(xTicks, theme).toEqual([expected.start, expected.mid, expected.end]);
    }

    await openTheme(page, 'eva', 'charts');
    const evaChart = page.locator('section[data-bx-theme="eva"] [data-testid="line-chart-local"]');
    await evaChart.locator('g.bx-chart-datum').first().focus();
    await expect(evaChart.locator('.bx-chart-frame-readout')).toContainText(
      `Canopy, ${expected.start}: 21.4 °C`,
    );
    await evaChart.locator('summary').click();
    await expect(evaChart.locator('table.bx-chart-frame-data-table tbody tr')).toHaveCount(8);
    // Two series: the row is [series name, local time, value].
    const firstRow = evaChart.locator('table.bx-chart-frame-data-table tbody tr').first();
    await expect(firstRow.locator('th, td')).toHaveText(['Canopy', expected.start, '21.4']);

    await openTheme(page, 'base', 'charts');
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="line-chart-local"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('local time axis reads the viewer zone: a Rome context labels CET, not UTC (F-016)', async ({
    browser,
    baseURL,
  }) => {
    // B-086: the base theme alone, as openTheme opens it; the whole lazily loaded page outran the 5 s wait on CI.
    test.info().annotations.push(OWN_CONTEXT);
    const context = await browser.newContext({ timezoneId: 'Europe/Rome', baseURL });
    const page = await context.newPage();
    await openTheme(page, 'base', 'charts');
    const chart = page.locator('section[data-bx-theme="base"] [data-testid="line-chart-local"]');
    await expect(chart.locator('svg.bx-chart-svg > title')).toHaveText(
      'Probe readings, local time (base)',
    );
    const labels = await page.evaluate(() => {
      const pad = (n: number) => String(n).padStart(2, '0');
      const t0 = Date.UTC(2026, 10, 27, 6, 0);
      const d = new Date(t0);
      return {
        local: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
        offset: d.getTimezoneOffset(),
      };
    });
    expect(labels.offset).toBe(-60); // the November data sits in CET, west of the DST boundary
    const ticks = chart.locator('svg.bx-chart-svg > text.bx-chart-tick');
    const n = await ticks.count();
    const first = (await ticks.nth(n - 3).textContent())?.trim();
    expect(first).toBe(labels.local);
    expect(first).not.toBe('06:00');
    await context.close();
  });

  test('line chart local time axis keeps its labels and keyboard readout under reduced motion (F-016)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'charts');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const chart = page.locator('section[data-bx-theme="base"] [data-testid="line-chart-local"]');
    await expect(chart.locator('svg.bx-chart-svg path.bx-chart-line')).toHaveCount(2);
    const duration = await chart
      .locator('g.bx-chart-datum')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(duration).toBeLessThanOrEqual(0.0001);
    await chart.locator('g.bx-chart-datum').first().focus();
    await expect(chart.locator('.bx-chart-frame-readout')).toContainText('Canopy,');
    await page.keyboard.press('ArrowRight');
    await expect(chart.locator('.bx-chart-frame-readout')).toContainText('Canopy,');
  });

  test('sunburst chart: rings, keyboard across siblings and levels, zoom and back, axe while zoomed in every theme (F-020-T01) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'charts');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const chart = section.locator('bx-sunburst-chart');
      await expect(chart.locator('path.bx-chart-arc')).toHaveCount(9);
      await chart.locator('g.bx-chart-datum').first().focus();
      await expect(chart.locator('.bx-chart-frame-readout')).toHaveText('Relay: 13 h (61.9 %)');
      await page.keyboard.press('ArrowRight');
      await expect(chart.locator('.bx-chart-frame-readout')).toHaveText('Garden: 7 h (33.3 %)');
      await page.keyboard.press('ArrowDown');
      await expect(chart.locator('.bx-chart-frame-readout')).toHaveText(
        'Garden › Sensors: 5 h (23.8 %)',
      );
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Enter');
      await expect(chart.locator('path.bx-chart-arc')).toHaveCount(2);
      await expect(chart.locator('g.bx-chart-centre[role="button"]')).toHaveAttribute(
        'aria-label',
        'Back: Solution',
      );
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-sunburst-chart`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(chart.locator('path.bx-chart-arc')).toHaveCount(9);
      await expect(chart.locator('g.bx-chart-datum').nth(5)).toBeFocused();
    }
  });

  test('bar, stacked bar and donut charts: SVG title and desc, keyboard across items, non-colour patterns and a data table in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'charts');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const bars = section.locator('bx-bar-chart');
      await expect(bars).toHaveCount(4);
      await expect(bars.first().locator('svg.bx-chart-svg > title')).toHaveText(
        `Flights per month (${theme})`,
      );
      await expect(bars.first().locator('rect.bx-chart-bar')).toHaveCount(4);
      await expect(bars.nth(1).locator('svg.bx-chart-svg > desc')).toContainText('relay: 14');
      const stacked = section.locator('bx-stacked-bar-chart:not([data-testid="stacked-eleven"])');
      await expect(stacked.locator('rect.bx-chart-segment')).toHaveCount(27);
      await expect(stacked.locator('rect.bx-chart-overlay')).toHaveCount(18);
      const donut = section.locator('bx-donut-chart');
      await expect(donut.locator('path.bx-chart-slice')).toHaveCount(5);
      await expect(donut.locator('text.bx-chart-total')).toHaveText('19 packs');
    }

    await openTheme(page, 'eva', 'charts');
    const eva = page.locator('section[data-bx-theme="eva"]');
    const bar = eva.locator('bx-bar-chart').first();
    await bar.locator('g.bx-chart-datum').first().focus();
    await expect(bar.locator('.bx-chart-frame-readout')).toHaveText('Aug: 7 flights');
    await page.keyboard.press('ArrowRight');
    await expect(bar.locator('.bx-chart-frame-readout')).toHaveText('Sep: 12 flights');
    await page.keyboard.press('End');
    await expect(bar.locator('g.bx-chart-datum').last()).toBeFocused();

    // B-003: the counts chart's value-axis labels are nice whole numbers, not equal splits of the domain
    const axisLabels = await bar
      .locator('svg.bx-chart-svg > text.bx-chart-tick[text-anchor="end"]')
      .allTextContents();
    expect(axisLabels.length).toBeGreaterThan(0);
    for (const text of axisLabels) expect(text.trim()).toMatch(/^-?\d+$/);

    const stacked = eva.locator('bx-stacked-bar-chart').first();
    await stacked.locator('g.bx-chart-datum').first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(stacked.locator('.bx-chart-frame-readout')).toHaveText(
      'In progress, relay: 3 (21.4 %)',
    );
    await stacked.locator('summary').click();
    await expect(stacked.locator('table.bx-chart-frame-data-table tbody tr')).toHaveCount(3);

    const donut = eva.locator('bx-donut-chart');
    await donut.locator('g.bx-chart-datum').last().focus();
    await expect(donut.locator('.bx-chart-frame-readout')).toHaveText('Other: 2 packs (10.5 %)');
    await donut.locator('summary').click();
    await expect(donut.locator('table.bx-chart-frame-data-table tbody tr')).toHaveCount(6);
  });

  test('column charts (F-019): vertical bar and stacked variants show rotated category labels and whole ticks, axe-clean in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await page.setViewportSize({ width: 1280, height: 720 });
      await openTheme(page, theme, 'charts');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const columns = section.locator('[data-testid="bar-chart-columns"]');
      const stackedColumns = section.locator('[data-testid="stacked-bar-columns"]');
      await expect(columns.locator('svg.bx-chart-svg > title')).toHaveText(
        `Flights as columns (${theme})`,
      );
      await expect(columns.locator('g.bx-chart-datum rect.bx-chart-bar')).toHaveCount(4);
      const cats = columns.locator('g.bx-chart-datum text.bx-chart-cat');
      await expect(cats).toHaveCount(4);
      expect((await cats.first().getAttribute('transform')) ?? '').toMatch(/^rotate\(-45 /);
      await expect(stackedColumns.locator('svg.bx-chart-svg > title')).toHaveText(
        `Records as columns (${theme})`,
      );
      await expect(stackedColumns.locator('svg.bx-chart-svg > text.bx-chart-cat')).toHaveCount(3);
      await expect(stackedColumns.locator('rect.bx-chart-segment')).toHaveCount(9);
      // the value axis keeps whole-number labels in the columns
      const axis = await columns.locator('svg.bx-chart-svg > text.bx-chart-tick').allTextContents();
      expect(axis.length).toBeGreaterThan(0);
      for (const text of axis) expect(text.trim(), theme).toMatch(/^-?\d+$/);

      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="bar-chart-columns"]`)
        .include(`section[data-bx-theme="${theme}"] [data-testid="stacked-bar-columns"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);

      // a column chart is narrow enough to sit beside another: at 320 px the page holds without sideways scroll
      await page.setViewportSize({ width: 320, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, theme).toBeLessThanOrEqual(0);
    }
  });

  test('bar charts (B-004): theme-size text at any width, capped bar thickness, a steady outline under hover and focus @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'charts');
    const section = page.locator('section[data-bx-theme="base"]');
    const charts = [
      { chart: section.locator('[data-testid="bar-chart-columns"]'), mark: 'rect.bx-chart-bar' },
      {
        chart: section.locator('[data-testid="stacked-bar-columns"]'),
        mark: 'rect.bx-chart-segment',
      },
    ];
    for (const width of [360, 900]) {
      for (const { chart, mark } of charts) {
        await chart.evaluate((el, w) => {
          (el as HTMLElement).style.inlineSize = `${w}px`;
        }, width);
        const svg = chart.locator('svg.bx-chart-svg');
        // the SVG draws one unit per CSS pixel, so its labels are not scaled by the viewBox
        await expect
          .poll(() => svg.evaluate((el) => (el as SVGSVGElement).getScreenCTM()!.a), {
            message: `scale at ${width} px`,
          })
          .toBeCloseTo(1, 2);
        const text = await svg
          .locator('text.bx-chart-tick')
          .first()
          .evaluate((t) => ({
            theme: parseFloat(getComputedStyle(t).getPropertyValue('--bx-font-size-sm')),
            size: parseFloat(getComputedStyle(t).fontSize),
            height: t.getBoundingClientRect().height,
          }));
        expect(text.size, `font at ${width} px`).toBe(text.theme);
        expect(text.height, `drawn label at ${width} px`).toBeGreaterThanOrEqual(text.theme);
        // a few categories leave space: no bar is thicker than the cap, however wide the chart
        const widths = await chart
          .locator(mark)
          .evaluateAll((rects) => rects.map((r) => r.getBoundingClientRect().width));
        for (const w of widths) expect(w, `bar width at ${width} px`).toBeLessThanOrEqual(40.5);
      }
    }

    for (const { chart, mark } of charts) {
      const datum = chart.locator('g.bx-chart-datum').nth(1);
      const rect = datum.locator(mark);
      const read = () =>
        rect.evaluate((r) => {
          const s = getComputedStyle(r);
          const b = r.getBoundingClientRect();
          // relative to the SVG, so a scroll to reach the mark does not read as a moved box
          const o = (r as SVGGraphicsElement).ownerSVGElement!.getBoundingClientRect();
          return {
            outline: `${s.stroke} ${s.strokeWidth}`,
            box: [b.x - o.x, b.y - o.y, b.width, b.height].map((v) => Math.round(v * 10) / 10),
            fillOpacity: s.fillOpacity,
          };
        });
      const before = await read();
      await rect.hover();
      await expect(datum).toHaveAttribute('data-hovered', '');
      const hovered = await read();
      // hover highlights the fill and leaves the outline and the box as they were
      expect(hovered.outline, mark).toBe(before.outline);
      expect(hovered.box, mark).toEqual(before.box);
      expect(hovered.fillOpacity, mark).not.toBe(before.fillOpacity);
      await page.mouse.move(0, 0);
      await datum.focus();
      const focused = await read();
      expect(focused.outline, mark).toBe(before.outline);
      expect(focused.box, mark).toEqual(before.box);
      // focus keeps a visible ring, drawn as an outline that does not resize the mark
      const ring = await datum.evaluate((g) =>
        [g, g.querySelector('rect')!]
          .map((el) => getComputedStyle(el))
          .some((s) => s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2),
      );
      expect(ring, mark).toBe(true);
    }

    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="column-charts"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('the contrast check composites a translucent colour over its background instead of reading it as opaque', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'semantic-tokens');
    // B-001: black at 10 % on white is a pale grey (about 1.2:1); read as opaque black it passed at 21:1.
    await page.evaluate(() => {
      const fixture = document.createElement('section');
      fixture.id = 'bx-alpha-fixture';
      fixture.style.setProperty('--bx-surface', '#ffffff');
      fixture.style.setProperty('--bx-text', 'rgba(0, 0, 0, 0.1)');
      document.body.append(fixture);
    });
    const failures = await page.locator('#bx-alpha-fixture').evaluate(contrastFailures);
    expect(failures.some((f) => f.startsWith('--bx-text on --bx-surface '))).toBe(true);
  });

  test('every theme section keeps every text pair at AA, brand and series colours included @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'semantic-tokens');
      expect(
        await page.locator(`section[data-bx-theme="${theme}"]`).evaluate(contrastFailures),
        theme,
      ).toEqual([]);
    }
  });

  // B-051: one test per combination. Together they took 110–182 s on a CI runner (B-012) and later passed 300 s; each
  // axe pass takes about 3 s (the whole document is walked even with include), so each part has its own budget.
  test.describe('every Theme · Mode · Accent combination', () => {
    // B-084-T09: axe once per theme and mode in its own accent, and in mono (greys); an accent changes colours only,
    // so the others keep their text pairs and tokens checked below, without axe.
    const withAxe = THEME_COMBINATIONS.filter(
      ({ theme, accent }) => accent === VARIANT_DEFAULTS[theme].accent || accent === 'mono',
    );
    for (const theme of VARIANT_THEMES) {
      const others = THEME_COMBINATIONS.filter((c) => c.theme === theme && !withAxe.includes(c));
      if (!others.length) continue;
      test(`${theme} keeps every text pair at AA and every token in its other accents @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, 'variant', 'semantic-tokens');
        const preview = page.locator('[data-testid="variant-preview"]');
        await page.selectOption('#variant-theme', theme);
        for (const { mode, accent } of others) {
          const at = `${theme}·${mode}·${accent}`;
          await page.selectOption('#variant-mode', mode);
          await page.selectOption('#variant-accent', accent);
          await expect(preview).toHaveAttribute('data-bx-theme', theme);
          await expect(preview).toHaveAttribute('data-bx-mode', mode);
          await expect(preview).toHaveAttribute('data-bx-accent', accent);
          expect(await preview.evaluate(contrastFailures), at).toEqual([]);
          expect(await preview.evaluate(undeclaredTokens, [...SEMANTIC_TOKENS]), at).toEqual([]);
        }
      });
    }
    for (const { theme, mode, accent } of withAxe) {
      const at = `${theme}·${mode}·${accent}`;
      test(`${at} passes axe and keeps every text pair at AA @one-theme`, async ({ page }) => {
        await openTheme(page, 'variant');
        await allDrawn(page);
        const preview = page.locator('[data-testid="variant-preview"]');
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        await page.selectOption('#variant-accent', accent);
        await expect(preview).toHaveAttribute('data-bx-theme', theme);
        await expect(preview).toHaveAttribute('data-bx-mode', mode);
        await expect(preview).toHaveAttribute('data-bx-accent', accent);
        // A fresh page switches from the default variant: colour transitions still running fail axe's contrast check
        // (eva·light·blue under load); a cancelled transition counts as done, infinite animations are left alone.
        await preview.evaluate((el) =>
          Promise.all(
            el
              .getAnimations({ subtree: true })
              .filter((a) => a instanceof CSSTransition)
              .map((a) => a.finished.catch(() => undefined)),
          ),
        );
        const results = await new AxeBuilder({ page })
          .include('[data-testid="variant-preview"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
          ),
          at,
        ).toEqual([]);
        expect(await preview.evaluate(contrastFailures), at).toEqual([]);
        expect(await preview.evaluate(undeclaredTokens, [...SEMANTIC_TOKENS]), at).toEqual([]);
      });
    }
  });

  test('mono (F-038-T01): greys only, images in greys, emoji in text glyphs; base and plain do not offer it @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'variant', 'mock-compare');
    const preview = page.locator('[data-testid="variant-preview"]');
    await page.selectOption('#variant-theme', 'base');
    await expect(page.locator('#variant-accent option[value="mono"]')).toHaveCount(0);
    for (const theme of ['simple', 'eva'])
      for (const mode of ['dark', 'light']) {
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        await page.selectOption('#variant-accent', 'mono');
        await expect(preview).toHaveAttribute('data-bx-accent', 'mono');
        const hued = await preview.evaluate(
          (root, tokens) => {
            const probe = document.createElement('span');
            root.append(probe);
            const out: string[] = [];
            for (const token of tokens) {
              probe.style.color = `var(${token})`;
              const [r, g, b] = getComputedStyle(probe)
                .color.match(/[\d.]+/g)!
                .map(Number);
              if (r !== g || g !== b) out.push(token);
            }
            probe.remove();
            return out;
          },
          [...SEMANTIC_TOKENS].filter((t) => !/font|radius/.test(t)),
        );
        expect(hued, `${theme}·${mode}`).toEqual([]);
        expect(await preview.evaluate((el) => getComputedStyle(el).fontVariantEmoji)).toBe('text');
        expect(
          await preview
            .locator('img')
            .first()
            .evaluate((el) => getComputedStyle(el).filter),
        ).toBe('grayscale(1)');
      }
  });

  // One test per theme: five themes in one passed 120 s on CI run 50276155716 (F-053-T01, as the other every-theme tests).
  for (const theme of LAYOUT_THEMES)
    test(`board surface (F-021-T07): keyboard path for every drag, pointer drag, pan and zoom, axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'surfaces');
      const card = page
        .locator(`section[data-bx-theme="${theme}"] bx-board-card`)
        .filter({ hasText: 'Release plan' });
      await card.scrollIntoViewIfNeeded();
      const item = (id: string) => card.locator(`[data-board-id="${id}"]`);
      const x = (id: string) => item(id).locator('rect').getAttribute('x');
      // Move by keys
      await item('ask').focus();
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => x('ask')).toBe('30');
      // Connect by keys: Space selects, C on another item connects
      await page.keyboard.press('Space');
      await expect(item('ask')).toHaveAttribute('aria-pressed', 'true');
      await item('review').focus();
      await page.keyboard.press('c');
      await expect(card.locator('line.bx-board-card-link')).toHaveCount(2);
      // Group by keys and the Group button
      await item('ask').focus();
      await page.keyboard.press('Space');
      await card.getByRole('button', { name: 'Group', exact: true }).click();
      await expect(item('ask')).toHaveAttribute('aria-label', /, in Group$/);
      // Pointer drag moves an item
      const box = (await item('review').locator('rect').boundingBox())!;
      await page.mouse.move(box.x + 10, box.y + 10);
      await page.mouse.down();
      await page.mouse.move(box.x + 60, box.y + 40, { steps: 5 });
      await page.mouse.up();
      expect(Number(await x('review'))).toBeGreaterThan(220);
      // Zoom and pan change the view
      const board = card.locator('svg.bx-board-card-board');
      const view = await board.getAttribute('viewBox');
      await card.getByRole('button', { name: 'Zoom in' }).click();
      await expect(board).not.toHaveAttribute('viewBox', view!);
      await card.getByRole('button', { name: 'Reset view' }).click();
      await expect(board).toHaveAttribute('viewBox', view!);
      await board.focus();
      await page.keyboard.press('ArrowLeft');
      await expect(board).not.toHaveAttribute('viewBox', view!);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-board-card`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    });

  // F-053-T01: one test per theme, as the search popover: in one test, the fifth theme (blueprint) took this one past
  // the 30 s limit on CI (run 49604825821, twice).
  test.describe('board version 2 (F-054-T01, T02): a text label and project cards named by their words, resize by Alt with arrow keys and by the handle, describe by D; axe in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'surfaces');
        const card = page
          .locator(`section[data-bx-theme="${theme}"] bx-board-card`)
          .filter({ hasText: 'Relay network' });
        await card.scrollIntoViewIfNeeded();
        const item = (id: string) => card.locator(`[data-board-id="${id}"]`);
        const width = (id: string) => item(id).locator('rect').getAttribute('width');
        await expect(item('heading')).toHaveAttribute('aria-label', 'Text: Relay network');
        await expect(item('hub')).toHaveAttribute('aria-label', 'Project: Hub');
        await expect(item('hub')).toHaveAttribute('aria-description', 'Collects the readings');
        await expect(item('garden').locator('bx-icon')).toHaveCount(1);
        // Resize by keys
        await item('spare').focus();
        await page.keyboard.press('Alt+ArrowRight');
        await expect.poll(() => width('spare')).toBe('150');
        // Resize by the handle of a selected item
        await page.keyboard.press('Space');
        const handle = card.locator('[data-handle-for="spare"]');
        const h = (await handle.boundingBox())!;
        await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
        await page.mouse.down();
        await page.mouse.move(h.x + 60, h.y + 30, { steps: 5 });
        await page.mouse.up();
        expect(Number(await width('spare'))).toBeGreaterThan(150);
        // Describe a project card by D
        await item('hub').focus();
        await page.keyboard.press('d');
        const field = card.getByRole('textbox', { name: 'Description' });
        await expect(field).toHaveValue('Collects the readings');
        await field.fill('Collects every reading');
        await page.keyboard.press('Enter');
        await expect(item('hub')).toHaveAttribute('aria-description', 'Collects every reading');
        await expect(item('hub')).toBeFocused();
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] bx-board-card`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
          ),
          theme,
        ).toEqual([]);
      });
  });

  // One test per theme: five themes in one passed 120 s on CI run 50276155716 (F-053-T01, as the other every-theme tests).
  for (const theme of LAYOUT_THEMES)
    test(`board arrows (F-054-T03, T04): solid, dashed and dotted told in words, sides set from the list or by dragging an end, ends on one side spread apart; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'surfaces');
      const card = page
        .locator(`section[data-bx-theme="${theme}"] bx-board-card`)
        .filter({ hasText: 'Relay network' });
      await card.scrollIntoViewIfNeeded();
      const line = (id: string) => card.locator(`line[data-link-id="${id}"]`);
      const at = async (id: string) =>
        Promise.all(
          ['x1', 'y1', 'x2', 'y2'].map(async (a) => Number(await line(id).getAttribute(a))),
        );
      await expect(line('feeds')).toHaveAttribute('stroke-dasharray', '8 5');
      await expect(line('backup')).toHaveAttribute('data-style', 'dotted');
      await expect(line('reads')).not.toHaveAttribute('stroke-dasharray');
      // Two ends on the hub's south side, 12 apart around its midpoint (x 100), the left card's on the left
      const [, , backupX, backupY] = await at('backup');
      const [, , readsX, readsY] = await at('reads');
      expect([backupX, readsX, backupY, readsY]).toEqual([94, 106, 150, 150]);
      // The list says each style and sets style and sides by keyboard
      await card.locator('summary').click();
      const reads = card.getByRole('group', { name: 'Soil probe → Hub, solid' });
      await reads.getByRole('combobox', { name: 'Style' }).selectOption('dashed');
      await expect(line('reads')).toHaveAttribute('stroke-dasharray', '8 5');
      await card
        .getByRole('group', { name: 'Soil probe → Hub, dashed' })
        .getByRole('combobox', { name: 'End side' })
        .selectOption('e');
      // It now shares the hub's east side with the start of feeds (whose other end is higher): spread apart
      await expect.poll(async () => (await at('reads')).slice(2)).toEqual([200, 106]);
      expect((await at('feeds')).slice(0, 2)).toEqual([200, 94]);
      await expect.poll(async () => (await at('backup'))[2]).toBe(100);
      // Dragging the end back near the south side snaps it there
      const end = card.locator('[data-end-for="reads to"]');
      const e = (await end.boundingBox())!;
      const hub = (await card.locator('[data-board-id="hub"] rect').boundingBox())!;
      await page.mouse.move(e.x + e.width / 2, e.y + e.height / 2);
      await page.mouse.down();
      await page.mouse.move(hub.x + hub.width / 2 + 4, hub.y + hub.height + 6, { steps: 4 });
      await page.mouse.up();
      await expect.poll(async () => (await at('reads'))[3]).toBe(150);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-board-card`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    });

  for (const theme of LAYOUT_THEMES)
    test(`board shapes (F-054-T05): an ellipse and a line named in words, the line restyled by S and its end moved by keys, a freehand lasso selects what it encloses; axe in ${theme} @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'surfaces');
      const card = page
        .locator(`section[data-bx-theme="${theme}"] bx-board-card`)
        .filter({ hasText: 'Relay network' });
      await card.scrollIntoViewIfNeeded();
      const item = (id: string) => card.locator(`[data-board-id="${id}"]`);
      await expect(item('weather')).toHaveAttribute('aria-label', 'Ellipse: Weather');
      await expect(item('weather').locator('ellipse')).toHaveCount(1);
      await expect(item('phase')).toHaveAttribute('aria-label', 'Line: Phase 2 below, dashed');
      // S steps the style; Alt with arrow keys moves the line's end
      await item('phase').focus();
      await page.keyboard.press('s');
      await expect(item('phase')).toHaveAttribute('aria-label', 'Line: Phase 2 below, dotted');
      await page.keyboard.press('Alt+ArrowUp');
      await expect(item('phase').locator('line.bx-board-card-stroke')).toHaveAttribute('y2', '280');
      // The lasso: a loop drawn around the spare relay and the soil probe selects both, not the hub
      await card.getByRole('button', { name: 'Lasso' }).click();
      await expect(card.getByRole('button', { name: 'Lasso' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      const a = (await item('spare').locator('rect').boundingBox())!;
      const b = (await item('probe').locator('rect').boundingBox())!;
      const [x0, y0, x1, y1] = [a.x - 12, a.y - 12, b.x + b.width + 12, b.y + b.height + 12];
      await page.mouse.move(x0, y0);
      await page.mouse.down();
      for (const [x, y] of [
        [(x0 + x1) / 2, y0 - 4],
        [x1, y0],
        [x1 + 4, (y0 + y1) / 2],
        [x1, y1],
        [(x0 + x1) / 2, y1 + 4],
        [x0, y1],
        [x0 - 4, (y0 + y1) / 2],
      ])
        await page.mouse.move(x!, y!, { steps: 3 });
      await page.mouse.up();
      await expect(item('spare')).toHaveAttribute('aria-pressed', 'true');
      await expect(item('probe')).toHaveAttribute('aria-pressed', 'true');
      await expect(item('hub')).toHaveAttribute('aria-pressed', 'false');
      await expect(card.locator('polygon.bx-board-card-lasso')).toHaveCount(0);
      // B-084-T02: one axe pass per theme over its board cards, after the keys and the lasso, on its own page.
      const results = await new AxeBuilder({ page })
        .include('section.theme bx-board-card')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    });

  test('form surface (F-021-T06): keyboard, errors on Send and axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'surfaces');
      const card = page.locator(`section[data-bx-theme="${theme}"] bx-form-card`);
      const grow = card.locator('[data-field="grow"]');
      await grow.focus();
      await page.keyboard.type('80');
      await card.locator('bx-button.bx-form-card-send button').press('Enter');
      await expect(grow).toBeFocused();
      await expect(grow).toHaveAttribute('aria-invalid', 'true');
      await expect(card.getByRole('alert').first()).toHaveText('Out of range');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-form-card`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });

  test('choice surface (F-021-T02): keyboard and axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'surfaces');
      const card = page.locator(`section[data-bx-theme="${theme}"] bx-choice-card`);
      await card.locator('input[type=radio]').first().press('Space');
      await expect(card.locator('input[type=radio]').first()).toBeChecked();
      await card.locator('input[type=radio]').first().press('ArrowDown');
      await expect(card.locator('input[type=radio]').nth(1)).toBeChecked();
      await expect(card.locator('bx-button.bx-choice-card-send button')).toBeEnabled();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-choice-card`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });

  test('order surface (F-021-T03): keyboard and axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'surfaces');
      const card = page.locator(`section[data-bx-theme="${theme}"] bx-order-card`);
      const grip = card
        .locator('.bx-sortable-list-item')
        .first()
        .locator('.bx-sortable-list-handle');
      await grip.press('Space');
      await grip.press('ArrowDown');
      // The move renders before the drop: focus on another row's handle cancels the grab (F-007-T04).
      await expect(card.locator('.bx-sortable-list-item').nth(1)).toHaveAttribute(
        'data-item-id',
        'relay',
      );
      await card
        .locator('.bx-sortable-list-item')
        .nth(1)
        .locator('.bx-sortable-list-handle')
        .press('Space');
      await expect(card.locator('.bx-sortable-list-item').first()).toHaveAttribute(
        'data-item-id',
        'garden',
      );
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-order-card`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });

  test('F-033-T29: a quiet card head in sentence case without a rule, over slot cards sized to their content; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'card');
      const card = page.locator(`section[data-bx-theme="${theme}"] [data-testid="card-quiet"]`);
      const look = await card.evaluate((el) => {
        const head = el.querySelector('header.bx-card-head')!;
        const title = head.querySelector('.bx-card-title')!;
        const h = getComputedStyle(head);
        const t = getComputedStyle(title);
        return {
          rule: h.borderBlockEndWidth,
          fill: h.backgroundColor,
          spacing: [h.letterSpacing, t.letterSpacing],
          caps: t.textTransform,
        };
      });
      expect(look, theme).toEqual({
        rule: '0px',
        fill: 'rgba(0, 0, 0, 0)',
        spacing: ['normal', 'normal'],
        caps: 'none',
      });
      // The meta sits on the right of the head's one row.
      const titleBox = (await card.locator('header .bx-card-title').boundingBox())!;
      const metaBox = (await card.locator('header .bx-card-meta').boundingBox())!;
      expect(metaBox.x, theme).toBeGreaterThan(titleBox.x + titleBox.width);
      expect(Math.abs(metaBox.y - titleBox.y), theme).toBeLessThan(titleBox.height);
      // A full step card with a body template sizes to its one line, not the 88 px minimum.
      for (const box of await card.locator('bx-step-card .bx-sc').all())
        expect((await box.boundingBox())!.height, theme).toBeLessThan(60);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="card-quiet"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });

  test.describe('bx-floating-panel (F-056-T01): drag by the title bar, click to minimise, kept, axe clean in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'floating-panel');
        const stage = page.locator(
          `section[data-bx-theme="${theme}"] [data-testid="floating-stage"]`,
        );
        const panel = stage.locator('bx-floating-panel');
        const title = panel.locator('.bx-fp-title');
        await title.scrollIntoViewIfNeeded();
        const start = (await panel.boundingBox())!;
        const t = (await title.boundingBox())!;
        await page.mouse.move(t.x + 20, t.y + t.height / 2);
        await page.mouse.down();
        await page.mouse.move(t.x + 80, t.y + t.height / 2 + 30, { steps: 5 });
        await page.mouse.up();
        await expect
          .poll(async () => Math.round((await panel.boundingBox())!.x - start.x), {
            message: theme,
          })
          .toBe(60);
        const moved = (await panel.boundingBox())!;
        expect(Math.round(moved.y - start.y), theme).toBe(30);
        await expect(title).toHaveAttribute('aria-expanded', 'true');
        await title.focus();
        await page.keyboard.press('ArrowLeft');
        await expect
          .poll(async () => Math.round((await panel.boundingBox())!.x - moved.x), {
            message: theme,
          })
          .toBe(-10);
        // Dragged far right, it stays inside its area.
        const s = (await stage.boundingBox())!;
        const t2 = (await title.boundingBox())!;
        await page.mouse.move(t2.x + 20, t2.y + 10);
        await page.mouse.down();
        await page.mouse.move(t2.x + 2000, t2.y + 10, { steps: 5 });
        await page.mouse.up();
        const edge = (await panel.boundingBox())!;
        expect(edge.x + edge.width, theme).toBeLessThanOrEqual(s.x + s.width);
        await title.click();
        await expect(title).toHaveAttribute('aria-expanded', 'false');
        await expect(panel.locator('.bx-fp-body')).toBeHidden();
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="floating-stage"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
          ),
          theme,
        ).toEqual([]);
        // Kept: a reload brings it back minimised where it was.
        const kept = (await panel.boundingBox())!;
        await page.reload();
        await expect(title).toHaveAttribute('aria-expanded', 'false');
        await title.scrollIntoViewIfNeeded();
        const back = (await panel.boundingBox())!;
        expect(Math.round(back.x - (await stage.boundingBox())!.x), theme).toBe(
          Math.round(kept.x - s.x),
        );
        await title.click();
        await expect(panel.locator('.bx-fp-body')).toBeVisible();
      });
  });

  test('B-026-T01: a primary button reads at full opacity the moment it is enabled, in every theme @one-theme', async ({
    page,
  }) => {
    // Axe once read the eva Send button mid-fade from its disabled 0.5 opacity on a loaded machine.
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'surfaces');
      // The sample of the surface; the two with their own texts stand beside it (F-089-T01).
      const card = page.locator(`section[data-bx-theme="${theme}"] bx-surface bx-proposal-card`);
      const send = card.locator('bx-button.bx-proposal-card-send button');
      await card.locator('input[type=radio][value="postpone"]').check();
      await card.locator('input[type=date]').fill('');
      await expect(send).toBeDisabled();
      await card.locator('input[type=date]').fill('2026-12-20');
      await expect(send).toBeEnabled();
      expect(
        await send.evaluate((el) => ({
          opacity: getComputedStyle(el).opacity,
          running: el.getAnimations().length,
        })),
        theme,
      ).toEqual({ opacity: '1', running: 0 });
    }
  });

  test('proposal surface (F-021-T04): keyboard and axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'surfaces');
      // The sample of the surface; the two with their own texts stand beside it (F-089-T01).
      const card = page.locator(`section[data-bx-theme="${theme}"] bx-surface bx-proposal-card`);
      await card.locator('input[type=radio][value="postpone"]').check();
      await expect(card.locator('input[type=date]')).toBeEnabled();
      await expect(card.locator('bx-button.bx-proposal-card-send button')).toBeDisabled();
      await card.locator('input[type=date]').fill('2026-12-20');
      await expect(card.locator('bx-button.bx-proposal-card-send button')).toBeEnabled();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-proposal-card`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });

  test('list surface (F-066-T01): rows with their own status in words, axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'surfaces');
      const scope = `section[data-bx-theme="${theme}"] bx-list-card`;
      const card = page.locator(scope);
      await expect(
        card.getByRole('region', { name: `Pack for Saturday (${theme})` }),
      ).toBeVisible();
      await expect(card.locator('ul.bx-list-card-rows > li')).toHaveCount(3);
      await expect(card.locator('bx-badge')).toHaveText(['ok', 'waiting', 'error']);
      const results = await new AxeBuilder({ page })
        .include(scope)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });

  test('owner check surface (F-021-T05): keyboard and axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'surfaces');
      const card = page.locator(`section[data-bx-theme="${theme}"] bx-owner-check-card`);
      await expect(card.locator('ol.bx-owner-check-card-commands code')).toHaveCount(2);
      await card.locator('input[type=radio][value="pass"]').check();
      await expect(card.locator('bx-button.bx-owner-check-card-send button')).toBeEnabled();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-owner-check-card`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });

  test('bx-combobox opens with groups, filters, sorts and passes axe while open in every theme (F-018) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'input-and-select');
      const section = `section[data-bx-theme="${theme}"]`;
      const input = page.locator(`#model-${theme}`);
      await input.click();
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      const listbox = page.locator(`${section} bx-combobox bx-listbox`);
      await expect(listbox.locator('[role="group"]')).toHaveCount(3);
      // F-006-T20: an option is active as soon as the list opens (the chosen one, else the first enabled one).
      const active = await input.getAttribute('aria-activedescendant');
      expect(active, theme).toBeTruthy();
      await expect(listbox.locator(`[id="${active}"]`)).toHaveAttribute('role', 'option');
      // B-036: axe on the open combobox only. Four section-wide runs took the whole 30 s test budget under CI load
      // (about 3 s a section here, 9 s at 4x CPU throttling); the page-wide axe test covers the rest of the section.
      const results = await new AxeBuilder({ page })
        .include(`${section} bx-combobox`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
      await input.press('Escape');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
    }
  });

  test('bx-listbox options keep their height and put the description under the name, at desktop and 390 px (B-006)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'message-log-and-composer');
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const section = page.locator('section[data-bx-theme="base"]');
      const input = section.getByRole('combobox', { name: 'Message the agent (base)' });
      await input.fill('/');
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      const listbox = section.locator('bx-listbox');
      // A narrow field and a short list: the options wrap and the list must scroll, never squeeze them.
      await listbox.evaluate((el: HTMLElement) => {
        el.style.setProperty('--bx-listbox-max-height', '72px');
        el.style.inlineSize = '320px';
      });
      const boxes = await listbox.locator('[role="option"]').evaluateAll((options) =>
        options.map((o) => {
          const r = o.getBoundingClientRect();
          const label = o.querySelector('.bx-listbox-label')!.getBoundingClientRect();
          const description =
            o.querySelector('.bx-listbox-description')?.getBoundingClientRect() ?? null;
          return {
            top: r.top,
            bottom: r.bottom,
            fits: o.scrollHeight <= o.clientHeight + 1,
            under: description ? description.top >= label.bottom - 1 : true,
          };
        }),
      );
      expect(boxes.length).toBeGreaterThan(2);
      boxes.forEach((b, i) => {
        expect(b.fits, `option ${i} keeps its content height at ${width}`).toBe(true);
        expect(b.under, `option ${i} description under its name at ${width}`).toBe(true);
        if (i)
          expect(b.top, `option ${i} below option ${i - 1} at ${width}`).toBeGreaterThanOrEqual(
            boxes[i - 1]!.bottom - 1,
          );
      });
      expect(await listbox.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
      await input.press('Escape');
    }
  });

  test('bx-combobox filters by an option description and marks the match, axe clean in every theme (F-018-T03) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'input-and-select');
      const section = `section[data-bx-theme="${theme}"]`;
      const input = page.locator(`#model-${theme}`);
      await input.fill('quick');
      const options = page.locator(`${section} bx-combobox bx-listbox [role="option"]`);
      await expect(options).toHaveCount(2);
      await expect(options.locator('.bx-listbox-description mark').first()).toHaveText('Quick');
      // B-036: axe on the open combobox only, as in the test above.
      const results = await new AxeBuilder({ page })
        .include(`${section} bx-combobox`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
      await input.press('Escape');
    }
  });

  test('bx-combobox popup overlays: opening it moves nothing below and it paints above the following content (B-002) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'input-and-select,form-field');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const input = page.locator(`#model-${theme}`);
      const below = section.locator('[data-testid="form-fields"]');
      await input.scrollIntoViewIfNeeded();
      const before = await below.boundingBox();
      await input.click();
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      // The popup is an overlay: the content below keeps its exact box.
      expect(await below.boundingBox(), theme).toEqual(before);

      const popup = section.locator('bx-combobox .bx-combobox-popup');
      await popup.scrollIntoViewIfNeeded();
      const inputBox = (await input.boundingBox())!;
      const popupBox = (await popup.boundingBox())!;
      const belowBox = (await below.boundingBox())!;
      // Control width, below the input, stacked above what follows.
      expect(Math.abs(popupBox.width - inputBox.width), theme).toBeLessThanOrEqual(1);
      expect(popupBox.y, theme).toBeGreaterThanOrEqual(inputBox.y + inputBox.height - 1);
      expect(
        Number(await popup.evaluate((el) => getComputedStyle(el).zIndex)),
        theme,
      ).toBeGreaterThan(0);
      // The popup reaches over the following content and wins the paint at a shared point.
      expect(popupBox.y + popupBox.height, theme).toBeGreaterThan(belowBox.y);
      const hitsPopup = await page.evaluate(
        ([x, y]) => !!document.elementFromPoint(x, y)?.closest('bx-combobox .bx-combobox-popup'),
        [popupBox.x + popupBox.width / 2, belowBox.y + 5],
      );
      expect(hitsPopup, theme).toBe(true);

      // Keyboard path unchanged: arrows point with aria-activedescendant, focus stays in the input, Enter picks.
      await input.press('ArrowDown');
      await expect(input).toBeFocused();
      await expect(input).toHaveAttribute('aria-activedescendant', /.+/);
      await input.press('Enter');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await expect(input).toBeFocused();
    }
  });

  test('bx-work-graph in Italian with no card controls lights a lineage on focus, axe clean with dimmed cards (F-017-T07) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'work-graph');
      const graph = page.locator(`section[data-bx-theme="${theme}"] [data-testid="work-graph-it"]`);
      await expect(graph.getByRole('button', { name: 'Grafo', exact: true })).toBeVisible();
      await expect(graph.locator('.bx-wg-check, .bx-wg-more')).toHaveCount(0);
      await graph.locator('[data-node-id="S-02"] .bx-wg-title').focus();
      await expect(graph.locator('.bx-wg-node[data-node-id="S-01"]')).toHaveAttribute(
        'data-highlight',
        'lineage',
      );
      await expect(graph.locator('.bx-wg-node[data-node-id="S-04"]')).toHaveAttribute(
        'data-highlight',
        'lineage',
      );
      await expect(graph.locator('.bx-wg-node[data-node-id="S-03"]')).toHaveAttribute(
        'data-highlight',
        'dim',
      );
      expect(
        await graph
          .locator('.bx-wg-node[data-node-id="S-03"]')
          .evaluate((el) => getComputedStyle(el).opacity),
      ).toBe('1');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-it"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await graph.getByRole('button', { name: 'Linea da S-01 a S-02' }).focus();
    }
  });

  test('bx-work-graph keeps a clicked card focused while the page scrolls, needs and waits told apart, axe clean (F-017-T09) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'work-graph');
      const graph = page.locator(
        `section[data-bx-theme="${theme}"] bx-work-graph:not([data-testid])`,
      );
      const card = (id: string) => graph.locator(`.bx-wg-node[data-node-id="${id}"]`);
      await card('S-02').locator('.bx-wg-node-meta').click();
      await page.mouse.wheel(0, 300);
      await page.mouse.move(0, 0);
      await expect(card('S-02')).toHaveAttribute('data-role', 'focus');
      await expect(card('S-01')).toHaveAttribute('data-role', 'needs');
      await expect(card('S-01').locator('.bx-wg-role')).toHaveText('needed');
      await expect(card('S-04')).toHaveAttribute('data-role', 'waits');
      await expect(card('S-03')).toHaveAttribute('data-highlight', 'dim');
      await expect(graph.locator('[data-line="S-02->S-04"]')).toHaveAttribute('data-role', 'waits');
      expect(
        await graph
          .locator('[data-line="S-02->S-04"] .bx-wg-edge')
          .evaluate((el) => getComputedStyle(el).strokeDasharray),
      ).not.toBe('none');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-work-graph:not([data-testid])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await card('S-02').locator('.bx-wg-title').press('Escape');
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await expect(card('S-02')).not.toHaveAttribute('data-role');
    }
  });

  test('bx-chat (F-006-T09): inline and in a floating popover; Escape returns focus; a bottom sheet on a phone; axe in every theme @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'chat-inline-and-in-a-floating-popover');
    const inline = page.locator('[data-testid="chat-inline-base"]');
    await expect(inline.getByRole('log')).toHaveAttribute('aria-label', 'Chat (base)');
    await inline.getByRole('textbox').fill('When is the fix on?');
    await inline.getByRole('textbox').press('Enter');
    await expect(inline.locator('bx-message')).toHaveCount(4);
    await expect(inline.locator('bx-message').nth(2)).toContainText('When is the fix on?');
    await expect(inline.locator('.bx-chat-context')).toContainText('About: S-12');
    await inline.getByRole('button', { name: 'Clear context' }).click();
    await expect(inline.locator('.bx-chat-context')).toHaveCount(0);

    const box = page.locator('[data-testid="chat-popover-base"]');
    const fab = box.getByRole('button', { name: 'Chat with the assistant' });
    await expect(fab).toHaveAttribute('aria-expanded', 'false');
    await fab.click();
    const panel = box.getByRole('dialog', { name: 'Chat with the assistant' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('textbox')).toBeFocused();
    // B-084-T02: axe on base's page as it stands, then each other theme on its own page.
    const chatAxe = async (theme: string) => {
      const themed = page.locator(`[data-testid="chat-popover-${theme}"] .bx-chat-fab`);
      if ((await themed.getAttribute('aria-expanded')) === 'false') await themed.click();
      const results = await new AxeBuilder({ page })
        .include(`[data-testid="chat-inline-${theme}"]`)
        .include(`[data-testid="chat-popover-${theme}"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    };
    await chatAxe('base');
    await panel.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(fab).toBeFocused();

    // On a phone the panel is a bottom sheet: the full width of its box, at its bottom edge.
    await page.setViewportSize({ width: 390, height: 844 });
    await fab.click();
    const [p, b] = [await panel.boundingBox(), await box.boundingBox()];
    // Inside the box's 1 px dashed border.
    expect(Math.abs(p!.width - b!.width)).toBeLessThanOrEqual(2);
    expect(Math.abs(p!.y + p!.height - (b!.y + b!.height))).toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 1280, height: 720 });
    for (const theme of LAYOUT_THEMES.filter((t) => t !== 'base')) {
      await openTheme(page, theme, 'chat-inline-and-in-a-floating-popover');
      await chatAxe(theme);
    }
  });

  test('bx-chat-popover bottomInset (F-006-T24): the button and the panel keep clear of the page bottom panel at 1440, 1024 and 390 px; axe in every theme @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'chat-inline-and-in-a-floating-popover');
    const box = page.locator('[data-testid="chat-inset-base"]');
    const fab = box.getByRole('button', { name: "Chatta con l'assistente" });
    const panel = box.getByRole('dialog', { name: "Chatta con l'assistente" });
    const bottom = box.getByTestId('chat-bottom-panel');
    const overlaps = (a: { y: number; height: number }, b: { y: number; height: number }) =>
      a.y + a.height > b.y + 0.5 && b.y + b.height > a.y + 0.5;
    for (const width of [1440, 1024, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await box.scrollIntoViewIfNeeded();
      const strip = (await bottom.boundingBox())!;
      const f = (await fab.boundingBox())!;
      expect(overlaps(f, strip), `button at ${width}`).toBe(false);
      const hit = await fab.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      });
      expect(hit, `button clickable at ${width}`).toBe(true);
      await fab.click();
      await expect(panel).toBeVisible();
      await expect(panel.getByRole('textbox', { name: 'Messaggio' })).toBeFocused();
      expect(overlaps((await panel.boundingBox())!, strip), `panel at ${width}`).toBe(false);
      await panel.press('Escape');
      await expect(panel).toHaveCount(0);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const theme of LAYOUT_THEMES) {
      if (theme !== 'base') await openTheme(page, theme, 'chat-inline-and-in-a-floating-popover');
      const themed = page.locator(`[data-testid="chat-inset-${theme}"] .bx-chat-fab`);
      if ((await themed.getAttribute('aria-expanded')) === 'false') await themed.click();
      const results = await new AxeBuilder({ page })
        .include(`[data-testid="chat-inset-${theme}"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
    }
  });

  test('bx-work-graph (F-017-T16): Matrix rows by lane, and a queue mark with a runner icon on cards and rows, axe clean in every theme @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'work-graph');
    const graph = page.locator('section[data-bx-theme="base"] [data-testid="work-graph-lanes"]');
    const matrix = graph.locator('[data-testid="bx-wg-matrix"]');
    await expect(matrix.locator('tbody th')).toHaveText(['agent', 'night', 'owner']);
    // A card's queue mark: the runner icon and the queue's name, so words carry it, not colour.
    await graph.locator('[data-testid="bx-wg-layout-select"]').selectOption('queue');
    const mark = graph.locator('.bx-wg-node[data-node-id="L-01"] .bx-wg-queue');
    await expect(mark).toHaveText('Q1');
    await expect(mark.locator('bx-icon svg')).toHaveCount(1);
    await graph.locator('[data-testid="bx-wg-layout-select"]').selectOption('list');
    await expect(graph.locator('[data-testid="bx-wg-text-list"] .bx-wg-queue')).toHaveText([
      'Q1',
      'Q2',
      'Q1',
    ]);
    for (const theme of LAYOUT_THEMES) {
      if (theme !== 'base') await openTheme(page, theme, 'work-graph');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-lanes"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations, theme).toEqual([]);
    }
  });

  test.describe('bx-work-graph (F-017-T17): a matrix row or column head folds by keyboard to its count, axe clean in every theme and at 320 px', () => {
    // Folds the planned column and the ui row by keyboard, checking each step.
    const fold = async (page: Page, theme: string) => {
      await openTheme(page, theme, 'work-graph');
      const graph = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`,
      );
      const col = graph.locator('.bx-wg-fold[data-fold-kind="column"][data-fold-key="planned"]');
      await expect(col).toHaveAttribute('aria-expanded', 'true');
      await expect(graph.locator('td[data-column="planned"] .bx-wg-cell-item')).toHaveCount(2);
      await col.focus();
      await col.press('Enter');
      await expect(col).toHaveAttribute('aria-expanded', 'false');
      await expect(col.locator('.bx-wg-fold-count')).toHaveText('2');
      await expect(graph.locator('td[data-column="planned"] .bx-wg-cell-item')).toHaveCount(0);
      const row = graph.locator('.bx-wg-fold[data-fold-kind="row"][data-fold-key="ui"]');
      await row.focus();
      await row.press('Space');
      await expect(row).toHaveAttribute('aria-expanded', 'false');
      await expect(graph.locator('td[data-row="ui"] .bx-wg-cell-item')).toHaveCount(0);
      return { graph, col, row };
    };
    test('folds and unfolds by keyboard @one-theme', async ({ page }) => {
      const { graph, col, row } = await fold(page, 'base');
      await col.press('Enter');
      await row.press('Enter');
      await expect(graph.locator('td[data-column="planned"] .bx-wg-cell-item')).toHaveCount(2);
    });
    for (const width of [1280, 320])
      for (const theme of LAYOUT_THEMES)
        test(`folded heads are axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await fold(page, theme);
          await page.setViewportSize({ width, height: 900 });
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${width}`).toEqual([]);
        });
  });

  test('bx-work-graph (F-017-T18): the Kanban has a To verify column after In PR, which the host can hide', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'work-graph');
    const section = page.locator('section[data-bx-theme="base"]');
    const graph = section.locator('[data-testid="work-graph-board"]');
    await expect(graph.locator('thead .bx-wg-fold')).toHaveText([
      'in-progress',
      'in-pr',
      'to verify',
      'planned',
      'done',
    ]);
    await expect(graph.locator('td[data-column="to-verify"] .bx-wg-cell-item')).toHaveCount(1);
    await section.locator('[data-testid="work-graph-to-verify"]').click();
    await expect(graph.locator('td[data-column="to-verify"]')).toHaveCount(0);
    await expect(graph.locator('td[data-column="done"] .bx-wg-cell-item')).toHaveCount(2);
  });

  test.describe('bx-work-graph (F-017-T19): a treemap coloured by category with its icon on each box, sized by hours or steps, axe clean in every theme and at 320 px', () => {
    for (const w of [1280, 320])
      // B-084-T21: on the page of every theme one size took over a second on CI, and the poll's four its whole 5 s.
      test(`the treemap legend, icons and sizes, axe clean in base at ${w} px @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, 'base', 'work-graph');
        const section = page.locator('section[data-bx-theme="base"]');
        const graph = section.locator('[data-testid="work-graph-board"]');
        await graph.locator('[data-testid="bx-wg-layout-select"]').selectOption('treemap');
        await expect(graph.locator('[data-testid="bx-wg-legend"] li')).toHaveText([
          'Code',
          'Design',
          'Docs',
        ]);
        const tile = (id: string) => graph.locator(`.bx-wg-tm-tile[data-node-id="${id}"]`);
        await expect(tile('K-03').locator('.bx-sc-cat')).toHaveAttribute('title', 'Design');
        // K-01's size over K-02's, both from one read.
        const ratio = () =>
          graph.evaluate((el) => {
            const size = (id: string) => {
              const box = el.querySelector(`.bx-wg-tm-tile[data-node-id="${id}"]`)!;
              const { width, height } = box.getBoundingClientRect();
              return width * height;
            };
            return size('K-01') / size('K-02');
          });
        expect(await ratio()).toBeGreaterThan(1);
        await section.locator('[data-testid="work-graph-size-by"]').click();
        await expect.poll(async () => Math.abs((await ratio()) - 1)).toBeLessThan(0.01);
        await page.setViewportSize({ width: w, height: 900 });
        const results = await new AxeBuilder({ page })
          .include('section[data-bx-theme="base"] [data-testid="work-graph-board"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations, `base at ${w}`).toEqual([]);
      });
    for (const theme of LAYOUT_THEMES)
      test(`the treemap is axe clean in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'work-graph');
        const board = page.locator(
          `section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`,
        );
        await board.locator('[data-testid="bx-wg-layout-select"]').selectOption('treemap');
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations, theme).toEqual([]);
      });
  });

  test.describe('bx-work-graph (B-062-T01): each treemap step card fills its tile in every theme', () => {
    for (const theme of LAYOUT_THEMES)
      test(`the card's box matches its tile's in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'work-graph');
        const board = page.locator(
          `section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`,
        );
        await board.locator('[data-testid="bx-wg-layout-select"]').selectOption('treemap');
        const tiles = board.locator('.bx-wg-tm-tile');
        const count = await tiles.count();
        expect(count).toBeGreaterThan(1);
        for (let i = 0; i < count; i++) {
          const tile = (await tiles.nth(i).boundingBox())!;
          const card = (await tiles.nth(i).locator('.bx-sc').boundingBox())!;
          expect(Math.abs(card.width - tile.width), `${theme} tile ${i} width`).toBeLessThanOrEqual(
            1,
          );
          expect(
            Math.abs(card.height - tile.height),
            `${theme} tile ${i} height`,
          ).toBeLessThanOrEqual(1);
        }
      });
  });

  test.describe('bx-work-graph (F-017-T24): the treemap drills down by project and area, crumbs lead back, axe clean in every theme and at 320 px', () => {
    for (const theme of LAYOUT_THEMES)
      test(`drills down and back in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'work-graph');
        const graph = page.locator(
          `section[data-bx-theme="${theme}"] [data-testid="work-graph-drill"]`,
        );
        const heads = graph.locator('.bx-wg-tm-head');
        await expect(heads).toHaveText(['Relay', 'Beacon']);
        await expect(graph.locator('.bx-wg-tm-tile[data-node-id="D-01"]')).toHaveAttribute(
          'title',
          'D-01 · Draft the form',
        );
        await heads.first().focus();
        await page.keyboard.press('Enter');
        await expect(heads).toHaveText(['ui', 'core']);
        await heads.first().click();
        await expect(heads).toHaveCount(0);
        await expect(graph.locator('.bx-wg-tm-tile')).toHaveCount(2);
        await expect(graph.locator('[data-testid="bx-wg-tm-crumbs"] li')).toHaveText([
          'All',
          /Relay/,
          /ui/,
        ]);
        for (const w of theme === 'base' ? [1280, 320] : [1280]) {
          await page.setViewportSize({ width: w, height: 900 });
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-drill"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${w}`).toEqual([]);
        }
        await graph.locator('[data-testid="bx-wg-tm-crumbs"] button', { hasText: 'All' }).click();
        await expect(heads).toHaveText(['Relay', 'Beacon']);
      });
  });

  test.describe('bx-work-graph (F-017-T20): Move earlier and Move later on each open card, named and pressed by keyboard, axe clean in every theme and at 320 px', () => {
    const queueLayout = (page: Page, theme: string) =>
      page
        .locator(
          `section[data-bx-theme="${theme}"] [data-testid="work-graph-board"] [data-testid="bx-wg-layout-select"]`,
        )
        .selectOption('queue');
    test('the move buttons by keyboard', async ({ page }) => {
      await openTheme(page, 'base', 'work-graph');
      await queueLayout(page, 'base');
      const section = page.locator('section[data-bx-theme="base"]');
      const graph = section.locator('[data-testid="work-graph-board"]');
      const earlier = graph.getByRole('button', { name: 'Move earlier K-02' });
      await earlier.focus();
      await earlier.press('Enter');
      await expect(section.locator('[data-testid="work-graph-board-events"]')).toHaveText(
        'move: K-02 earlier',
      );
      await expect(graph.getByRole('button', { name: 'Move earlier K-01' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await expect(graph.locator('.bx-wg-node[data-node-id="K-05"] .bx-wg-move')).toHaveCount(0);
    });
    for (const width of [1280, 320])
      for (const theme of LAYOUT_THEMES)
        test(`the move buttons are axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'work-graph');
          await queueLayout(page, theme);
          await page.setViewportSize({ width, height: 900 });
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${width}`).toEqual([]);
        });
  });

  test.describe('bx-work-graph (F-017-T25): a step that waits is striped with a muted id and title, its words on the card, restored on hover and focus, axe clean in every theme and at 320 px', () => {
    for (const width of [1440, 320])
      for (const theme of THEMES)
        test(`in ${theme} at ${width} px @one-theme`, async ({ page }) => {
          await openTheme(page, theme, 'work-graph');
          await page.setViewportSize({ width, height: 900 });
          const section = page.locator(`section[data-bx-theme="${theme}"]`);
          const card = section
            .locator('bx-work-graph')
            .first()
            .locator('.bx-wg-node[data-node-id="S-01"] .bx-sc');
          await card.scrollIntoViewIfNeeded();
          await expect(card).toHaveAttribute('data-waiting', '');
          await expect(card).toContainText('to verify');
          await expect(card).toHaveCSS('background-image', /repeating-linear-gradient/);
          const colours = await card.evaluate((el) => {
            const probe = (v: string) => {
              const s = document.createElement('span');
              s.style.color = `var(${v})`;
              el.append(s);
              const c = getComputedStyle(s).color;
              s.remove();
              return c;
            };
            return { muted: probe('--bx-text-muted'), text: probe('--bx-text') };
          });
          const title = card.locator('.bx-sc-title');
          await page.mouse.move(0, 0);
          await expect(title).toHaveCSS('color', colours.muted);
          await card.hover();
          await expect(title).toHaveCSS('color', colours.text);
          await page.mouse.move(0, 0);
          await card.locator('.bx-wg-title').focus();
          await expect(title).toHaveCSS('color', colours.text);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] .bx-wg-node[data-node-id="S-01"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${width}`).toEqual([]);
        });
  });

  // B-051: one test per width and theme; the eight passes together timed out at the default 30 s on CI (#287).
  test.describe('bx-work-graph (F-017-T26)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`a right click and a touch long press ask for the card menu, the browser menu kept with the menu off, axe clean in theme ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'work-graph');
          await page.setViewportSize({ width, height: 900 });
          const section = page.locator(`section[data-bx-theme="${theme}"]`);
          const events = section.locator('[data-testid="work-graph-events"]');
          const card = section
            .locator('bx-work-graph')
            .first()
            .locator('.bx-wg-node[data-node-id="S-02"]');
          await card.scrollIntoViewIfNeeded();
          await card.locator('.bx-wg-title').click({ button: 'right' });
          await expect(events).toHaveText('menuRequest: S-02');
          const other = section
            .locator('bx-work-graph')
            .first()
            .locator('.bx-wg-node[data-node-id="S-03"] .bx-wg-title');
          await other.dispatchEvent('pointerdown', {
            pointerType: 'touch',
            pointerId: 3,
            bubbles: true,
          });
          await page.waitForTimeout(700);
          await other.dispatchEvent('pointerup', {
            pointerType: 'touch',
            pointerId: 3,
            bubbles: true,
          });
          await expect(events).toHaveText('menuRequest: S-03');
          const kept = await section
            .locator('[data-testid="work-graph-it"] .bx-wg-node[data-node-id="S-02"]')
            .evaluate((el) => {
              const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
              el.dispatchEvent(ev);
              return !ev.defaultPrevented;
            });
          expect(kept, theme).toBe(true);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] .bx-wg-node[data-node-id="S-02"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${width}`).toEqual([]);
        });
  });

  // B-051: one test per width for the controls, one per width and theme for axe, so each stays under half the budget.
  test.describe('bx-work-graph (F-017-T21)', () => {
    for (const width of [1280, 320])
      test(`matrix cells draw the full step card with its checkbox, menu and move buttons at ${width} px @one-theme`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await openTheme(page, 'base', 'work-graph');
        const section = page.locator('section[data-bx-theme="base"]');
        const graph = section.locator('[data-testid="work-graph-board"]');
        const events = section.locator('[data-testid="work-graph-board-events"]');
        const cell = graph.locator('.bx-wg-cell-item[data-node-id="K-03"]');
        await cell.scrollIntoViewIfNeeded();
        await expect(cell.locator('.bx-sc[data-size="full"] .bx-sc-cat')).toHaveAttribute(
          'title',
          'Design',
        );
        await expect(cell.locator('.bx-wg-node-meta')).toHaveText('ready · 2h');
        await cell.getByRole('checkbox', { name: 'Select K-03 Name the colours' }).click();
        await expect(events).toHaveText('selectionToggle: K-03');
        await cell.getByRole('button', { name: 'More actions for K-03 Name the colours' }).click();
        await expect(events).toHaveText('menuRequest: K-03');
        const later = cell.getByRole('button', { name: 'Move later K-03' });
        await later.focus();
        await later.press('Enter');
        await expect(events).toHaveText('move: K-03 later');
      });
    for (const width of [1280, 320])
      for (const theme of LAYOUT_THEMES)
        test(`matrix cells with a selected step card are axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 900 });
          await openTheme(page, theme, 'work-graph');
          const graph = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`,
          );
          const cell = graph.locator('.bx-wg-cell-item[data-node-id="K-03"]');
          await cell.scrollIntoViewIfNeeded();
          await cell.getByRole('checkbox', { name: 'Select K-03 Name the colours' }).click();
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${width}`).toEqual([]);
        });
  });

  // B-051, B-051-T03: one test per width and theme, so the axe passes stay under half the budget.
  test.describe('bx-work-graph (F-017-T23)', () => {
    for (const width of [1280, 320])
      for (const theme of LAYOUT_THEMES)
        test(`a matrix head shows host content after its words, a folded cell a host recap that unfolds it; axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 900 });
          await openTheme(page, theme, 'work-graph');
          const graph = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`,
          );
          await graph.locator('.bx-wg-fold[data-fold-key="planned"]').click();
          const head = graph.locator('.bx-wg-fold[data-fold-key="planned"]').locator('..');
          await expect(head.locator('.hint')).toHaveText('3 h');
          await expect(
            graph.locator('.bx-wg-fold[data-fold-key="ui"]').locator('..'),
          ).toContainText('5 h');
          const recap = graph.locator('td[data-row="ui"][data-column="planned"] .bx-wg-recap');
          await expect(recap).toHaveText('1 steps · 2 h');
          await expect(recap).toHaveAttribute('aria-expanded', 'false');
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${width}`).toEqual([]);
          await recap.focus();
          await recap.press('Enter');
          await expect(graph.locator('td[data-column="planned"] .bx-wg-cell-item')).toHaveCount(2);
          await expect(graph.locator('.bx-wg-recap')).toHaveCount(0);
        });
  });

  test.describe('bx-work-graph pick order (F-017-T32)', () => {
    for (const theme of THEMES)
      test(`numbers the picked cards in order, a card without checkbox or menu stays out; axe clean in ${theme} at 1440 and 390 px @one-theme`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await openTheme(page, theme, 'work-graph');
        const graph = page
          .locator(`section[data-bx-theme="${theme}"] cat-work-graph-section bx-work-graph`)
          .first();
        const card = (id: string) => graph.locator(`.bx-wg-node[data-node-id="${id}"]`);
        await card('S-03').getByRole('checkbox').check();
        await card('S-02').getByRole('checkbox').check();
        await expect(card('S-03').locator('.bx-sc-pick')).toHaveText('1');
        await expect(card('S-02').locator('.bx-sc-pick')).toHaveText('2');
        await expect(card('S-02').getByRole('checkbox')).toHaveAccessibleName(
          'Select S-02 Build core, picked as 2',
        );
        await expect(card('S-04').getByRole('checkbox')).toHaveCount(0);
        await expect(card('S-04').getByRole('button', { name: /More actions/ })).toHaveCount(0);
        await card('S-04')
          .locator('.bx-wg-node-meta')
          .click({ modifiers: ['ControlOrMeta'] });
        await expect(graph.locator('.bx-sc-pick')).toHaveCount(2);
        for (const width of [1440, 390]) {
          await page.setViewportSize({ width, height: 900 });
          await card('S-02').scrollIntoViewIfNeeded();
          // The number widens the card's corner bar: no word of the card may run under it.
          const covered = await card('S-02').evaluate((el) => {
            const bar = el.querySelector('.bx-sc-bar')!.getBoundingClientRect();
            const words = document.createTreeWalker(
              el.querySelector('.bx-wg-title')!,
              NodeFilter.SHOW_TEXT,
            );
            const under: string[] = [];
            for (let n = words.nextNode(); n; n = words.nextNode()) {
              const range = document.createRange();
              range.selectNodeContents(n);
              for (const r of range.getClientRects())
                if (
                  r.width &&
                  r.right > bar.left &&
                  r.left < bar.right &&
                  r.bottom > bar.top + 1 &&
                  r.top < bar.bottom - 1
                )
                  under.push(n.textContent!.trim());
            }
            return under;
          });
          expect(covered, `${theme} at ${width}`).toEqual([]);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] .bx-wg-node[data-node-id="S-02"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${width}`).toEqual([]);
        }
      });
  });

  // B-051, B-051-T03: one test per width and theme, so the axe passes stay under half the budget.
  test.describe('bx-work-graph (F-017-T27)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`a host card body wraps its title in a taller card, the move buttons clear of the meta, short names, order lines dotted; axe clean in ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 900 });
          await openTheme(page, theme, 'work-graph');
          const graph = page.locator(
            `section[data-bx-theme="${theme}"] [data-testid="work-graph-sitting"]`,
          );
          const card = graph.locator('.bx-wg-node[data-node-id="alpha:F-001-T01"]');
          await card.scrollIntoViewIfNeeded();
          const fit = await card.evaluate((el) => {
            const title = el.querySelector<HTMLElement>('.wg-host-title')!;
            const meta = el.querySelector('.bx-wg-node-meta')!.getBoundingClientRect();
            const move = el.querySelector('.bx-wg-move')!.getBoundingClientRect();
            const box = el.querySelector('.bx-sc')!.getBoundingClientRect();
            const node = el.getBoundingClientRect();
            const line = parseFloat(getComputedStyle(title).lineHeight);
            return {
              lines: Math.round(title.getBoundingClientRect().height / line),
              cutSideways: title.scrollWidth > title.clientWidth + 1,
              overlap:
                meta.left < move.right &&
                move.left < meta.right &&
                meta.top < move.bottom &&
                move.top < meta.bottom,
              inside: box.bottom <= node.bottom + 1 && move.bottom <= node.bottom + 1,
            };
          });
          expect(fit.lines).toBe(3);
          expect(fit.cutSideways).toBe(false);
          expect(fit.overlap).toBe(false);
          expect(fit.inside).toBe(true);
          await expect(card.locator('.bx-wg-node-meta')).toHaveText('ready · 1h');
          await expect(graph.getByRole('button', { name: 'Move later F-001-T01' })).toBeVisible();
          const order = graph.locator('.bx-wg-line[data-edge-kind="flow"]');
          await expect(order).toHaveAttribute('aria-label', 'Line from F-001-T01 to F-001-T02');
          await expect(order.locator('.bx-wg-edge')).toHaveCSS('stroke-dasharray', '2px, 4px');
          await expect(graph.locator('.bx-wg-line:not([data-edge-kind]) .bx-wg-edge')).toHaveCSS(
            'stroke-dasharray',
            'none',
          );
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-sitting"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} at ${width}`).toEqual([]);
        });
  });

  // B-072: bx-work-graph draws only the lines near the part of it on screen, measured on a scroll or a resize. A graph
  // that moves into view with no scroll (content above it shrinks) kept its old window and drew no line, as on CI.
  test('bx-work-graph (B-072): a graph that moves into view without a scroll draws its lines', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'work-graph');
    const graph = page.locator('section[data-bx-theme="base"] [data-testid="work-graph-tones"]');
    const decision = graph.locator('.bx-wg-line[data-tone="decision"]');
    await graph.scrollIntoViewIfNeeded();
    await expect(decision).toHaveCount(1);
    // 3000 px above the graph puts it far below the screen, measured there; taking them away brings it back, no scroll.
    await graph.evaluate((g) => {
      const spacer = document.createElement('div');
      spacer.id = 'b072-spacer';
      spacer.style.height = '3000px';
      g.before(spacer);
    });
    await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
    await expect(decision).toHaveCount(0);
    await page.evaluate(() => document.getElementById('b072-spacer')!.remove());
    await expect(decision).toHaveCount(1);
  });

  // F-017-T29 (for 𖣂 NERV:F-130-T07, the Sephirot routes): one test per theme, light and dark, axe on each.
  test.describe('bx-work-graph edge tones (F-017-T29)', () => {
    for (const theme of THEMES)
      test(`each tone has its own weight or dash and its word in the line name; axe clean in ${theme}, light and dark @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'work-graph');
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const graph = section.locator('[data-testid="work-graph-tones"]');
        await graph.scrollIntoViewIfNeeded();
        const edge = (tone: string) =>
          graph.locator(`.bx-wg-line[data-tone="${tone}"] .bx-wg-edge`);
        const plain = graph.locator('.bx-wg-line:not([data-tone]) .bx-wg-edge');
        // CI run 50258177990: with five themes the page is large enough that the lines of a graph scrolled into view
        // were drawn 7 s later (a trace shows them at the first moment after the default 5 s), so the first wait is longer.
        await expect(graph.locator('.bx-wg-line[data-tone="decision"]')).toHaveAttribute(
          'aria-label',
          'Line from Apartment to Debrief, decision',
          { timeout: 20_000 },
        );
        await expect(graph.locator('.bx-wg-line[data-tone="ok"]').first()).toHaveAttribute(
          'aria-label',
          /, taken$/,
        );
        await expect(graph.locator('.bx-wg-line[data-tone="dim"]').first()).toHaveAttribute(
          'aria-label',
          /, conditional$/,
        );
        await expect(graph.locator('.bx-wg-line[data-tone="faded"]').first()).toHaveAttribute(
          'aria-label',
          /, not taken$/,
        );
        for (const mode of ['light', 'dark']) {
          await section.evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
          const look = (l: ReturnType<typeof edge>) =>
            l.first().evaluate((p) => {
              const s = getComputedStyle(p);
              return `${s.stroke}|${s.strokeWidth}|${s.strokeDasharray}`;
            });
          const looks = {
            ok: await look(edge('ok')),
            decision: await look(edge('decision')),
            dim: await look(edge('dim')),
            faded: await look(edge('faded')),
            plain: await look(plain),
          };
          // Not colour alone: weight and dash differ between every pair, colours aside.
          const shapes = Object.values(looks).map((v) => v.split('|').slice(1).join('|'));
          expect(new Set(shapes).size, `${theme} ${mode}: ${JSON.stringify(looks)}`).toBe(5);
          const token = (name: string) =>
            section.evaluate((el, n) => {
              const probe = document.createElement('span');
              probe.style.color = `var(${n})`;
              el.append(probe);
              const c = getComputedStyle(probe).color;
              probe.remove();
              return c;
            }, name);
          expect(looks.ok.split('|')[0]).toBe(await token('--bx-ok'));
          expect(looks.decision.split('|')[0]).toBe(await token('--bx-warn'));
          expect(looks.dim.split('|')[0]).toBe(await token('--bx-text-muted'));
          expect(looks.faded.split('|')[0]).toBe(await token('--bx-border'));
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-tones"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations, `${theme} ${mode}`).toEqual([]);
        }
      });
  });

  test('bx-work-graph lays cards out in queue order, navigates by keyboard, toggles the text list, and uses one column on phone width (F-017) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'work-graph');
    const graph = page.locator('section[data-bx-theme="base"] bx-work-graph:not([data-testid])');
    const firstNode = graph.locator('.bx-wg-title').first();
    await firstNode.focus();
    await firstNode.press('ArrowRight');
    await expect(graph.locator('.bx-wg-title').nth(1)).toBeFocused();
    await graph.locator('[data-testid="bx-wg-view-text"]').click();
    await expect(graph.locator('[data-testid="bx-wg-text-list"] li')).toHaveCount(4);
    await graph.locator('[data-testid="bx-wg-view-draw"]').click();

    await expect(graph.locator('.bx-wg-node .bx-wg-rank')).toHaveText(['1', '2', '3', '4']);

    // The Workshop v2 card (F-017-T06): the title opens, the checkbox selects, ⋯ asks for the menu.
    const section = page.locator('section[data-bx-theme="base"]');
    const events = section.locator('[data-testid="work-graph-events"]');
    const card = graph.locator('.bx-wg-node[data-node-id="S-02"]');
    await card.getByRole('button', { name: /^2 S-02/ }).click();
    await expect(events).toHaveText('nodeOpen: S-02');
    await card.getByRole('checkbox', { name: 'Select S-02 Build core' }).check();
    await expect(card).toHaveClass(/selected/);
    await card.getByRole('button', { name: 'More actions for S-02 Build core' }).click();
    await expect(events).toHaveText('menuRequest: S-02');
    await card.locator('.bx-wg-title').press('Shift+F10');
    await expect(events).toHaveText('menuRequest: S-02');
    await expect(card.locator('.bx-wg-glyph')).toHaveAttribute('data-glyph', 'available');
    // F-017-T08: a line is a button naming both ends, by pointer and by key, in both line modes.
    const mid = await graph
      .getByRole('button', { name: 'Line from S-02 to S-04' })
      .locator('.bx-wg-hit')
      .evaluate((path: SVGPathElement) => {
        const p = path.getPointAtLength(path.getTotalLength() / 2);
        const m = path.getScreenCTM()!;
        return { x: p.x * m.a + m.e + 5, y: p.y * m.d + m.f + 5 };
      });
    await page.mouse.click(mid.x, mid.y);
    await expect(events).toHaveText('lineSelect: S-02 -> S-04');
    await graph.getByRole('button', { name: 'Line from S-01 to S-03' }).press('Enter');
    await expect(events).toHaveText('lineSelect: S-01 -> S-03');
    await section.locator('[data-testid="work-graph-lines"]').click();
    await section.locator('[data-testid="work-graph-shape"]').click();
    await expect(
      graph.locator('.bx-wg-svg').nth(1).locator('.bx-wg-line.bx-dependency-lines-lit'),
    ).not.toHaveCount(0);
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] bx-work-graph:not([data-testid])')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);

    await page.setViewportSize({ width: 320, height: 740 });
    await expect(graph.locator('[data-testid="bx-wg-canvas"]')).toBeVisible();
    await expect
      .poll(() =>
        graph
          .locator('.bx-wg-node')
          .evaluateAll((cards) => new Set(cards.map((c) => (c as HTMLElement).style.left)).size),
      )
      .toBe(1);
  });

  test('bx-work-graph (F-017-T15): Ctrl/Cmd-click toggles a card, a lasso on the empty stage selects the cards it touches', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'work-graph');
    const section = page.locator('section[data-bx-theme="base"]');
    const graph = section.locator('bx-work-graph:not([data-testid])');
    const events = section.locator('[data-testid="work-graph-events"]');
    const card = (id: string) => graph.locator(`.bx-wg-node[data-node-id="${id}"]`);
    await card('S-03')
      .locator('.bx-wg-title')
      .click({ modifiers: ['ControlOrMeta'] });
    await expect(card('S-03')).toHaveClass(/selected/);
    await expect(events).not.toHaveText('nodeOpen: S-03');
    await card('S-03')
      .locator('.bx-wg-title')
      .click({ modifiers: ['ControlOrMeta'] });
    await expect(card('S-03')).not.toHaveClass(/selected/);

    const stage = (await graph.locator('.bx-wg-stage').boundingBox())!;
    const first = (await card('S-01').boundingBox())!;
    expect(first.x).toBeGreaterThan(stage.x + 2);
    await page.mouse.move(stage.x + 1, stage.y + 1);
    await page.mouse.down();
    await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2, { steps: 5 });
    await expect(graph.locator('.bx-wg-lasso')).toBeVisible();
    await page.mouse.up();
    await expect(graph.locator('.bx-wg-lasso')).toHaveCount(0);
    await expect(events).toHaveText('lassoSelect: S-01');
    await expect(card('S-01')).toHaveClass(/selected/);
    await expect(card('S-02')).not.toHaveClass(/selected/);
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] bx-work-graph:not([data-testid])')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-sortable-list reorders by button, keyboard grab, pointer drag and touch, and emits the new order (F-015) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'sortable-list,surfaces');
    const section = page.locator('section[data-bx-theme="base"]');
    // the demo list, not the one inside the order surface sample (F-021-T03)
    const list = section
      .locator('bx-sortable-list')
      .filter({ has: page.getByRole('list', { name: 'Build order (base)' }) });
    const emitted = section.locator('[data-testid="sortable-order"]');
    const ids = () =>
      list
        .locator('.bx-sortable-list-item')
        .evaluateAll((rows) => rows.map((r) => r.getAttribute('data-item-id')));
    const row = (id: string) => list.locator(`.bx-sortable-list-item[data-item-id="${id}"]`);
    const handle = (id: string) => row(id).locator('.bx-sortable-list-handle');
    await expect(list.getByRole('list', { name: 'Build order (base)' })).toBeVisible();
    await expect.poll(ids).toEqual(['survey', 'mount', 'cable', 'test']);

    // A move button commits at once and the demo shows the emitted ids.
    await list.getByRole('button', { name: 'Move Site survey down' }).click();
    await expect.poll(ids).toEqual(['mount', 'survey', 'cable', 'test']);
    await expect(emitted).toHaveText('orderChange: mount, survey, cable, test');
    await expect(list.locator('[role="status"]')).toContainText(
      'Site survey moved to position 2 of 4',
    );

    // Keyboard: Space grabs, arrows move without emitting, Space drops and emits.
    await handle('survey').focus();
    await page.keyboard.press('Space');
    await expect(handle('survey')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowDown');
    await expect.poll(ids).toEqual(['mount', 'cable', 'survey', 'test']);
    await expect(handle('survey')).toBeFocused();
    await expect(emitted).toHaveText('orderChange: mount, survey, cable, test');
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] bx-sortable-list')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press('Space');
    await expect(handle('survey')).toHaveAttribute('aria-pressed', 'false');
    await expect(emitted).toHaveText('orderChange: mount, cable, survey, test');

    // Escape cancels the grab: the order returns and nothing is emitted.
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowUp');
    await expect.poll(ids).toEqual(['mount', 'survey', 'cable', 'test']);
    await expect(handle('survey')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect.poll(ids).toEqual(['mount', 'cable', 'survey', 'test']);
    await expect(emitted).toHaveText('orderChange: mount, cable, survey, test');
    await expect(list.locator('[role="status"]')).toContainText('Reorder cancelled');

    // Pointer drag: the dragged row follows the pointer past the other rows' midpoints; the order moves on the drop.
    const grip = await handle('mount').boundingBox();
    const last = await row('test').boundingBox();
    await page.mouse.move(grip!.x + grip!.width / 2, grip!.y + grip!.height / 2);
    await page.mouse.down();
    await page.mouse.move(grip!.x + grip!.width / 2, last!.y + last!.height - 2, { steps: 8 });
    await page.mouse.up();
    await expect.poll(ids).toEqual(['cable', 'survey', 'test', 'mount']);
    await expect(emitted).toHaveText('orderChange: cable, survey, test, mount');

    // Touch drag: the handle keeps the browser from scrolling (touch-action) and reorders on touch moves.
    expect(await handle('cable').evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');
    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    const touchGrip = await handle('cable').boundingBox();
    const below = await row('survey').boundingBox();
    const x = touchGrip!.x + touchGrip!.width / 2;
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y: touchGrip!.y + touchGrip!.height / 2 }],
    });
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: below!.y + below!.height * 0.75 }],
    });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();
    await expect.poll(ids).toEqual(['survey', 'cable', 'test', 'mount']);
    await expect(emitted).toHaveText('orderChange: survey, cable, test, mount');
  });

  test('column charts show category icons unrotated, the name on hover and in the table, axe in every theme (F-023-T01) @one-theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      await openTheme(page, theme, 'charts');
      const pair = page.locator(`section[data-bx-theme="${theme}"] [data-testid="icon-charts"]`);
      const icons = pair.locator('text.bx-chart-icon');
      await expect(icons).toHaveCount(6);
      for (const t of await icons.all()) expect(await t.getAttribute('transform')).toBeNull();
      await expect(icons.first().locator('title')).toHaveText('relay');
      await expect(pair.locator('text.bx-chart-cat')).toHaveCount(0);
      // B-007-T01: every category icon takes the chart text colour (--bx-chart-fg), not SVG's default black.
      for (const t of await icons.all()) {
        const fills = await t.evaluate((el) => {
          const probe = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          probe.style.fill = 'var(--bx-chart-fg)';
          el.parentElement!.appendChild(probe);
          const expected = getComputedStyle(probe).fill;
          probe.remove();
          return { actual: getComputedStyle(el).fill, expected };
        });
        expect(fills.actual, theme).toBe(fills.expected);
      }
      expect(await pair.evaluate(contrastFailures), theme).toEqual([]);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="icon-charts"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });

  test('bx-sortable-list drag: the row follows the pointer, passed rows slide once, a placeholder marks the landing (F-022-T01) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'sortable-list');
    const section = page.locator('section[data-bx-theme="base"]');
    const list = section
      .locator('bx-sortable-list')
      .filter({ has: page.getByRole('list', { name: 'Build order (base)' }) });
    const ids = () =>
      list
        .locator('.bx-sortable-list-item')
        .evaluateAll((rows) => rows.map((r) => r.getAttribute('data-item-id')));
    const row = (id: string) => list.locator(`.bx-sortable-list-item[data-item-id="${id}"]`);
    await list.scrollIntoViewIfNeeded();
    const grip = (await row('survey').locator('.bx-sortable-list-handle').boundingBox())!;
    const start = (await row('survey').boundingBox())!;
    const mount = (await row('mount').boundingBox())!;
    const x = grip.x + grip.width / 2;
    const y0 = grip.y + grip.height / 2;
    await page.mouse.move(x, y0);
    await page.mouse.down();
    // Down through the mount row's slot, 2 px at a time: mount slides up once and never back.
    const seen: string[] = [];
    let y = y0;
    for (; y <= mount.y + mount.height * 0.9; y += 2) {
      await page.mouse.move(x, y);
      seen.push(await row('mount').evaluate((el) => (el as HTMLElement).style.transform));
    }
    const changes = seen.filter((t, i) => i > 0 && t !== seen[i - 1]).length;
    expect(changes).toBe(1);
    expect(seen.at(-1)).toMatch(/^translateY\(-\d/);
    // The dragged row stays under the pointer; the order is unchanged until the drop.
    const now = (await row('survey').boundingBox())!;
    expect(Math.abs(now.y - (start.y + (y - 2 - y0)))).toBeLessThan(2);
    await expect.poll(ids).toEqual(['survey', 'mount', 'cable', 'test']);
    // A dashed placeholder the size of the dragged row, where it will land (the mount row's old place).
    const slot = list.locator('.bx-sortable-list-placeholder');
    const box = (await slot.boundingBox())!;
    expect(Math.abs(box.height - start.height)).toBeLessThan(1);
    expect(Math.abs(box.y - (mount.y + mount.height - start.height))).toBeLessThan(1);
    expect(await slot.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
    await page.mouse.up();
    await expect.poll(ids).toEqual(['mount', 'survey', 'cable', 'test']);
    await expect(slot).toHaveCount(0);
  });

  test('bx-sortable-list stops its transitions under reduced motion and still reorders (F-015)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'sortable-list');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const list = page.locator('section[data-bx-theme="base"] bx-sortable-list');
    const duration = await list
      .locator('.bx-sortable-list-item')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    // Foundations stop motion at 0.01 ms under reduced motion (transition-duration !important).
    expect(duration).toBeLessThanOrEqual(0.0001);
    await list.getByRole('button', { name: 'Move Site survey down' }).click();
    await expect(list.locator('.bx-sortable-list-item').first()).toHaveAttribute(
      'data-item-id',
      'mount',
    );
  });

  test('F-064-T02: bx-app-header puts the brand left and the links right, Tab and Enter select a link, wraps at 320 px; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await page.setViewportSize({ width: 1280, height: 720 });
      await openTheme(page, theme, 'app-header');
      const header = page.locator(`section[data-bx-theme="${theme}"] [data-testid="app-header"]`);
      await header.scrollIntoViewIfNeeded();
      const nav = header.getByRole('navigation', { name: `Main navigation (${theme})` });
      const brand = header.getByRole('link', { name: 'Atlas' });
      const places = nav.getByRole('link', { name: 'Places' });
      const trips = nav.getByRole('link', { name: 'Trips' });
      // Brand at the start, the links at the end, a gap between them.
      const b = (await brand.boundingBox())!;
      const p = (await places.boundingBox())!;
      const t = (await trips.boundingBox())!;
      const box = (await header.boundingBox())!;
      expect(b.x - box.x).toBeLessThan(40);
      expect(box.x + box.width - (t.x + t.width)).toBeLessThan(40);
      expect(t.x).toBeGreaterThan(p.x + p.width);
      await expect(places).toHaveAttribute('aria-current', 'page');
      // Tab goes brand, then the links; Enter selects without leaving the page.
      await brand.focus();
      await page.keyboard.press('Tab');
      await expect(places).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(trips).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(trips).toHaveAttribute('aria-current', 'page');
      await expect(places).not.toHaveAttribute('aria-current', 'page');
      expect(new URL(page.url()).hash).toBe('');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="app-header"]`)
        .include(`section[data-bx-theme="${theme}"] [data-testid="app-header-places"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await places.click();
      // At 320 px brand and links stay inside the header and the page does not widen (B-084-T02: each theme's page).
      await page.setViewportSize({ width: 320, height: 800 });
      await header.scrollIntoViewIfNeeded();
      const narrow = (await header.boundingBox())!;
      for (const a of await header.getByRole('link').all()) {
        const r = (await a.boundingBox())!;
        expect(r.x + r.width, theme).toBeLessThanOrEqual(narrow.x + narrow.width + 0.5);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        theme,
      ).toBe(true);
    }
  });

  test('F-007-T04: bx-sortable-list trailing actions sit after the move buttons, take Tab and Enter, never grab the row, fit 320 px; axe in every theme @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await page.setViewportSize({ width: 1280, height: 720 });
      await openTheme(page, theme, 'sortable-list');
      const list = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="sortable-actions"]`,
      );
      await list.scrollIntoViewIfNeeded();
      const row = list.locator('.bx-sortable-list-item[data-item-id="market"]');
      const remove = row.getByRole('button', { name: 'Remove Covered market' });
      await expect(remove).toBeVisible();
      // After the move buttons, at the row's trailing end.
      const down = (await row.locator('.bx-sortable-list-move-down').boundingBox())!;
      const action = (await remove.boundingBox())!;
      expect(action.x).toBeGreaterThanOrEqual(down.x + down.width);
      // Tab from the move-down button reaches the row's action; the grab stays on the handle.
      await row.locator('.bx-sortable-list-move-down').focus();
      await page.keyboard.press('Tab');
      await expect(remove).toBeFocused();
      await expect(list.locator('.bx-sortable-list-handle[aria-pressed="true"]')).toHaveCount(0);
      await row.locator('.bx-sortable-list-handle').focus();
      await page.keyboard.press('Space');
      await expect(row.locator('.bx-sortable-list-handle')).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Escape');
      await expect(row.locator('.bx-sortable-list-handle')).toHaveAttribute(
        'aria-pressed',
        'false',
      );
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="sortable-actions"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      // B-084-T02: the page at 320 px, each theme on its own page.
      await page.setViewportSize({ width: 320, height: 800 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
        theme,
      ).toBeLessThanOrEqual(0);
    }
    // At 320 px every row keeps its action inside the list and the page does not widen.
    await page.setViewportSize({ width: 320, height: 800 });
    await openTheme(page, 'base', 'sortable-list');
    const list = page.locator('section[data-bx-theme="base"] [data-testid="sortable-actions"]');
    await list.scrollIntoViewIfNeeded();
    const box = (await list.boundingBox())!;
    for (const b of await list.getByRole('button', { name: /^Remove / }).all()) {
      const r = (await b.boundingBox())!;
      expect(r.x + r.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    // Enter on an action runs it and leaves the order alone.
    const ids = () =>
      list
        .locator('.bx-sortable-list-item')
        .evaluateAll((rows) => rows.map((r) => r.getAttribute('data-item-id')));
    await list.getByRole('button', { name: 'Remove Covered market' }).focus();
    await page.keyboard.press('Enter');
    await expect.poll(ids).toEqual(['harbour', 'tower']);
  });

  test('bx-form-field wires label, hint, error and required to its control in every theme (F-003) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'form-field');
      const fields = page.locator(`section[data-bx-theme="${theme}"] [data-testid="form-fields"]`);
      await expect(fields.getByRole('textbox', { name: 'Station code' })).toBeVisible();
      await expect(fields.getByRole('textbox', { name: 'Port' })).toBeVisible();
      await expect(fields.getByRole('combobox', { name: 'Channel' })).toBeVisible();
      const hinted = fields.locator('bx-form-field').nth(0).locator('input');
      const hintId = await fields
        .locator('bx-form-field .bx-form-field-hint')
        .first()
        .getAttribute('id');
      await expect(hinted).toHaveAttribute('aria-describedby', hintId!);
      const invalid = fields.locator('bx-form-field').nth(1);
      const bad = invalid.locator('input');
      await expect(bad).toHaveAttribute('aria-invalid', 'true');
      await expect(bad).toHaveAttribute('aria-required', 'true');
      const error = invalid.locator('.bx-form-field-error');
      await expect(error).toHaveAttribute('role', 'alert');
      await expect(bad).toHaveAttribute('aria-describedby', (await error.getAttribute('id'))!);
      await expect(invalid.locator('.bx-form-field-required')).toHaveAttribute(
        'aria-hidden',
        'true',
      );
    }

    await openTheme(page, 'eva', 'form-field');
    const input = page
      .locator('section[data-bx-theme="eva"] [data-testid="form-fields"] bx-form-field input')
      .first();
    await input.focus();
    await input.fill('relay-09');
    await expect(input).toHaveValue('relay-09');
    expect(await input.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
  });

  test('F-003-T11: a select and an input in form fields share one control height, in every theme at 1440 and 390 px @one-theme', async ({
    page,
  }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of THEMES) {
        await openTheme(page, theme, 'form-field');
        const fields = page.locator(
          `section[data-bx-theme="${theme}"] [data-testid="form-fields"]`,
        );
        const input = await fields.getByRole('textbox', { name: 'Station code' }).boundingBox();
        const select = await fields.getByRole('combobox', { name: 'Channel' }).boundingBox();
        expect(select!.height, `${theme} ${width}`).toBe(input!.height);
        // B-123: eva has the old EVA dashboard's height on a wide screen.
        const height = theme === 'eva' && width > 720 ? 26 : 36;
        expect(input!.height, `${theme} ${width}`).toBe(height);
      }
    }
  });

  test('bx-list-row selects by click and keyboard, keeps trailing actions separate, axe while selected (F-003) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'list-row');
    const section = page.locator('section[data-bx-theme="base"]');
    const rows = section.locator('[data-testid="list-rows"]');
    const emitted = section.locator('[data-testid="list-row-selected"]');
    await expect(emitted).toHaveText('rowSelect: none');
    const north = rows.locator('bx-list-row').nth(0);
    const south = rows.locator('bx-list-row').nth(1);
    await expect(north.locator('button.bx-list-row-main')).toHaveAttribute('aria-pressed', 'false');
    await expect(rows.locator('bx-list-row').nth(2).locator('button')).toHaveCount(0);
    await south.locator('button.bx-list-row-main').click();
    await expect(emitted).toHaveText('rowSelect: south');
    await expect(south.locator('button.bx-list-row-main')).toHaveAttribute('aria-pressed', 'true');

    await north.locator('button.bx-list-row-main').focus();
    await page.keyboard.press('Enter');
    await expect(emitted).toHaveText('rowSelect: north');
    await expect(north.locator('button.bx-list-row-main')).toBeFocused();
    expect(
      await north
        .locator('button.bx-list-row-main')
        .evaluate((el) => getComputedStyle(el).outlineStyle),
    ).not.toBe('none');
    await north.locator('.bx-list-row-trailing button').click();
    await expect(emitted).toHaveText('rowSelect: north');

    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="list-rows"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-tabs: roving tabindex, automatic activation and labelled panels, axe while interacting (F-003) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'eva', 'tabs');
    const section = page.locator('section[data-bx-theme="eva"]');
    const tabs = section.locator('[data-testid="tabs"]');
    const tablist = tabs.getByRole('tablist', { name: 'Relay views (eva)' });
    const status = tablist.getByRole('tab', { name: 'Status' });
    const queue = tablist.getByRole('tab', { name: 'Queue' });
    const log = tablist.getByRole('tab', { name: 'Log' });
    await expect(status).toHaveAttribute('aria-selected', 'true');
    await expect(status).toHaveAttribute('tabindex', '0');
    await expect(queue).toHaveAttribute('tabindex', '-1');
    await expect(log).toBeDisabled();
    await expect(tabs.getByRole('tabpanel')).toHaveAttribute(
      'aria-labelledby',
      (await status.getAttribute('id'))!,
    );
    await expect(tabs.getByRole('tabpanel')).toContainText('Three relays online');
    await expect(tabs.locator('[role="tabpanel"][hidden]')).toHaveCount(2);

    await status.focus();
    await page.keyboard.press('ArrowRight');
    await expect(queue).toBeFocused();
    await expect(queue).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.getByRole('tabpanel')).toContainText('Four messages waiting');
    await expect(tabs.getByRole('tabpanel')).toHaveAttribute(
      'aria-labelledby',
      (await queue.getAttribute('id'))!,
    );
    // ArrowRight past the disabled Log wraps to Status; End and Home stay on enabled tabs.
    await page.keyboard.press('ArrowRight');
    await expect(status).toBeFocused();
    await expect(status).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(queue).toBeFocused();
    await page.keyboard.press('Home');
    await expect(status).toBeFocused();
    await queue.click();
    await expect(queue).toHaveAttribute('aria-selected', 'true');

    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="eva"] [data-testid="tabs"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  for (const theme of LAYOUT_THEMES) {
    test(`bx-tabs tablist only on a title line, title left and tabs right, keyboard and axe in ${theme} (F-003-T10) @one-theme`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'tabs-on-a-title-line');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      for (const [lang, title, name, tabNames] of [
        ['en', 'Workshop', 'Workshop views', ['River', 'Board', 'List']],
        ['it', 'Officina', "Viste dell'officina", ['Fiume', 'Bacheca', 'Elenco']],
      ] as const) {
        const line = section.getByTestId(`title-line-${lang}`);
        const tablist = line.getByRole('tablist', { name: `${name} (${theme})` });
        await expect(tablist.getByRole('tab')).toHaveCount(3);
        await expect(tablist.locator('[role="tabpanel"]')).toHaveCount(0);
        const heading = line.getByRole('heading', { name: title });
        const titleBox = (await heading.boundingBox())!;
        const tabsBox = (await tablist.boundingBox())!;
        // One line: the title on the left, the tabs at the right end.
        expect(
          Math.abs(titleBox.y + titleBox.height / 2 - (tabsBox.y + tabsBox.height / 2)),
        ).toBeLessThan(4);
        expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(tabsBox.x);
        const lineBox = (await line.boundingBox())!;
        expect(lineBox.x + lineBox.width - (tabsBox.x + tabsBox.width)).toBeLessThan(24);

        const first = line.getByTestId(`title-line-${lang}-tab-river`);
        const second = line.getByTestId(`title-line-${lang}-tab-board`);
        const third = line.getByTestId(`title-line-${lang}-tab-list`);
        await first.click();
        await expect(first).toHaveAccessibleName(tabNames[0]);
        await expect(first).toHaveAttribute('aria-selected', 'true');
        await expect(first).toHaveAttribute('tabindex', '0');
        await expect(second).toHaveAttribute('tabindex', '-1');
        const view = page.locator(`#${(await first.getAttribute('aria-controls'))!}`);
        await expect(view).toBeVisible();
        await expect(view).toHaveAttribute('aria-labelledby', (await first.getAttribute('id'))!);
        await page.keyboard.press('ArrowRight');
        await expect(second).toBeFocused();
        await expect(second).toHaveAttribute('aria-selected', 'true');
        await expect(
          page.locator(`#${(await second.getAttribute('aria-controls'))!}`),
        ).toBeVisible();
        await expect(view).toBeHidden();
        await page.keyboard.press('End');
        await expect(third).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(first).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(third).toBeFocused();
        await page.keyboard.press('Home');
        await expect(first).toBeFocused();
        await expect(first).toHaveAttribute('aria-selected', 'true');
      }
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid^="title-line-"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
  }

  test('bx-language-switch: a named radio group, arrow keys choose, the host reads the value, axe (F-070-T01) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'eva', 'language-switch');
    const section = page.locator('section[data-bx-theme="eva"]');
    const group = section.getByTestId('language-switch');
    const english = group.getByRole('radio', { name: 'English' });
    const italian = group.getByRole('radio', { name: 'Italiano' });
    await expect(section.getByRole('radiogroup', { name: 'Language' })).toBeVisible();
    await expect(english).toBeChecked();
    await english.focus();
    await page.keyboard.press('ArrowRight');
    await expect(italian).toBeFocused();
    await expect(italian).toBeChecked();
    await expect(section.getByTestId('language-switch-value')).toHaveText(
      'Lingua scelta: italiano',
    );
    await expect(section.getByRole('radiogroup', { name: 'Lingua' })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="eva"] [data-testid="language-switch"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-tool-palette: one tool active, arrow keys and shortcuts choose, tooltip with name and key, axe (F-056-T02) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'eva', 'tool-palette,window-layout');
    const section = page.locator('section[data-bx-theme="eva"]');
    const strip = section.getByRole('radiogroup', { name: 'Tools', exact: true });
    const select = strip.getByRole('radio', { name: 'Select' });
    const line = strip.getByRole('radio', { name: 'Line' });
    await expect(strip).toHaveAttribute('aria-orientation', 'vertical');
    await expect(select).toBeChecked();
    // The strip is a column: its second tool sits under the first.
    const first = (await select.boundingBox())!;
    const second = (await line.boundingBox())!;
    expect(second.y).toBeGreaterThan(first.y);
    expect(Math.abs(second.x - first.x)).toBeLessThan(1);
    await select.focus();
    await expect(section.getByRole('tooltip').filter({ hasText: 'Select' })).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(line).toBeFocused();
    await expect(line).toBeChecked();
    await expect(section.getByTestId('tool-palette-value')).toHaveText('Active tool: line');
    await page.keyboard.press('r');
    await expect(strip.getByRole('radio', { name: 'Rectangle' })).toBeChecked();
    // A letter typed in a text field stays a letter.
    const field = section.locator('input[type="text"]').first();
    await field.focus();
    await page.keyboard.press('z');
    await expect(section.getByTestId('tool-palette-value')).toHaveText('Active tool: rectangle');
    await strip.getByRole('radio', { name: 'Zoom' }).hover();
    await expect(section.getByRole('tooltip').filter({ hasText: 'Zoom' }).first()).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="eva"] cat-tool-palette-section')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-tool-palette fits in a bx-floating-panel: the whole strip inside the panel and its area, a tool chosen there, axe (F-056-T02) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'eva', 'tool-palette');
    const section = page.locator('section[data-bx-theme="eva"]');
    const stage = section.getByTestId('tool-palette-panel-stage');
    const panel = stage.locator('bx-floating-panel');
    const strip = panel.getByRole('radiogroup', { name: 'Panel tools', exact: true });
    await panel.scrollIntoViewIfNeeded();
    const [p, s, g] = await Promise.all([
      panel.evaluate((el) => el.getBoundingClientRect().toJSON()),
      stage.evaluate((el) => el.getBoundingClientRect().toJSON()),
      strip.evaluate((el) => el.getBoundingClientRect().toJSON()),
    ]);
    // The strip sits inside the panel, and the panel inside its area.
    expect(g.left).toBeGreaterThanOrEqual(p.left);
    expect(g.right).toBeLessThanOrEqual(p.right);
    expect(g.bottom).toBeLessThanOrEqual(p.bottom);
    expect(p.bottom).toBeLessThanOrEqual(s.bottom);
    expect(p.right).toBeLessThanOrEqual(s.right);
    await expect(strip).toHaveAttribute('aria-orientation', 'vertical');
    await strip.getByRole('radio', { name: 'Ellipse' }).click();
    await expect(strip.getByRole('radio', { name: 'Ellipse' })).toBeChecked();
    await expect(section.getByTestId('tool-palette-value')).toHaveText('Active tool: ellipse');
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="eva"] [data-testid="tool-palette-panel"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-tool-palette tooltip: a vertical strip at the end of a clipping container shows it inside, at the strip start (F-056-T02)', async ({
    page,
  }) => {
    await openTheme(page, 'eva', 'tool-palette');
    const section = page.locator('section[data-bx-theme="eva"]');
    const palette = section.getByTestId('tool-palette');
    // The strip sits at the inline end of a 400 px box that clips, as on a drawing board's right edge.
    await palette.evaluate((el) => {
      const box = el.parentElement!;
      box.style.cssText = 'display:flex;justify-content:flex-end;overflow:hidden;inline-size:400px';
      for (const sibling of Array.from(box.children)) {
        if (sibling !== el) (sibling as HTMLElement).style.display = 'none';
      }
    });
    await palette.getByRole('radio', { name: 'Rectangle' }).focus();
    const tip = palette.getByRole('tooltip').filter({ hasText: 'Rectangle' });
    await expect(tip).toBeVisible();
    const [box, strip, rect] = await Promise.all([
      palette.evaluate((el) => el.parentElement!.getBoundingClientRect().toJSON()),
      palette.locator('[role="radiogroup"]').evaluate((el) => el.getBoundingClientRect().toJSON()),
      tip.evaluate((el) => el.getBoundingClientRect().toJSON()),
    ]);
    expect(rect.left).toBeGreaterThanOrEqual(box.left);
    expect(rect.right).toBeLessThanOrEqual(box.right);
    expect(rect.right).toBeLessThanOrEqual(strip.left);
    // In open room it stays beside the strip at the inline end.
    await palette.evaluate((el) => (el.parentElement!.style.cssText = ''));
    await palette.getByRole('radio', { name: 'Select' }).focus();
    const open = palette.getByRole('tooltip').filter({ hasText: 'Select' });
    await expect(open).toBeVisible();
    const [strip2, rect2] = await Promise.all([
      palette.locator('[role="radiogroup"]').evaluate((el) => el.getBoundingClientRect().toJSON()),
      open.evaluate((el) => el.getBoundingClientRect().toJSON()),
    ]);
    expect(rect2.left).toBeGreaterThanOrEqual(strip2.right);
  });

  test('F-009-T04: bx-nav-bar is a named nav of route links, marks the current one, takes Italian words; axe in every theme and at 320 px @one-theme', async ({
    page,
  }) => {
    const axe = (selector: string) =>
      new AxeBuilder({ page })
        .include(selector)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
    for (const theme of LAYOUT_THEMES) {
      await page.setViewportSize({ width: 1280, height: 720 });
      await openTheme(page, theme, 'nav-bar,language-switch');
      const selector = `section[data-bx-theme="${theme}"] [data-testid="nav-bar"]`;
      const nav = page.locator(selector).getByRole('navigation', { name: 'Main' });
      await expect(nav.getByRole('link')).toHaveCount(3);
      await expect(nav.getByRole('link', { name: 'Flights' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await nav.getByRole('link', { name: 'Calendar' }).focus();
      await page.keyboard.press('Enter');
      await expect(nav.getByRole('link', { name: 'Calendar' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect((await axe(selector)).violations.map((v) => v.id)).toEqual([]);
      await nav.getByRole('link', { name: 'Flights' }).click();
      // B-084-T02: the page at 320 px, each theme on its own page.
      await page.setViewportSize({ width: 320, height: 800 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
        theme,
      ).toBeLessThanOrEqual(0);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await openTheme(page, 'base', 'nav-bar,language-switch');
    const section = page.locator('section[data-bx-theme="base"]');
    await section.getByTestId('language-switch').getByRole('radio', { name: 'Italiano' }).check();
    const nav = section.getByRole('navigation', { name: 'Principale' });
    await expect(nav.getByRole('link', { name: 'Voli' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link', { name: 'Calendario' })).toBeVisible();
    await page.setViewportSize({ width: 320, height: 800 });
    const widths = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth,
      window: window.innerWidth,
    }));
    expect(widths.page).toBeLessThanOrEqual(widths.window);
    // One section: the catalogue draws a nav per theme, and an app has one (landmark-unique).
    expect(
      (await axe('section[data-bx-theme="base"] [data-testid="nav-bar"]')).violations.map(
        (v) => v.id,
      ),
    ).toEqual([]);
  });

  test('bx-tabs and bx-list-row stop transitions under reduced motion and still work (F-003)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'list-row,tabs');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const section = page.locator('section[data-bx-theme="base"]');
    const tab = section.locator('[data-testid="tabs"] [role="tab"]').first();
    expect(
      await tab.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration)),
    ).toBeLessThanOrEqual(0.0001);
    const row = section.locator('[data-testid="list-rows"] .bx-list-row-row').first();
    expect(
      await row.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration)),
    ).toBeLessThanOrEqual(0.0001);
    await tab.focus();
    await page.keyboard.press('ArrowRight');
    await expect(section.locator('[data-testid="tabs"] [role="tab"]').nth(1)).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await section.locator('[data-testid="list-rows"] button.bx-list-row-main').first().click();
    await expect(section.locator('[data-testid="list-row-selected"]')).toHaveText(
      'rowSelect: north',
    );
  });

  test.describe('bx-dialog opens modally, traps focus, returns it to the opener, closes on Escape, axe while open (F-003)', () => {
    for (const theme of LAYOUT_THEMES)
      test(`in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'dialog');
        const inDialog = () =>
          page.evaluate(() => document.activeElement?.closest('dialog') !== null);
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const demo = section.locator('[data-testid="dialog-demo"]');
        const opener = demo.getByRole('button', { name: `Open dialog (${theme})` });
        const dialog = demo.locator('dialog');
        await expect(dialog).not.toHaveAttribute('open', '');

        await opener.focus();
        await opener.click();
        await expect(dialog).toHaveAttribute('open', '');
        const heading = dialog.locator('.bx-dialog-heading');
        await expect(heading).toHaveText(`Reset relay (${theme})`);
        await expect(dialog).toHaveAttribute(
          'aria-labelledby',
          (await heading.getAttribute('id'))!,
        );
        await expect(dialog.getByRole('button', { name: 'Confirm' })).toBeVisible();
        await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeVisible();

        // showModal puts focus in the dialog and the Tab cycle stays inside it (the native trap).
        expect(await inDialog()).toBe(true);
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        expect(await inDialog()).toBe(true);

        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="dialog-demo"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
          ),
          theme,
        ).toEqual([]);

        // A backdrop click does not close it: the consumer did not opt in (dismissible defaults to false).
        await page.mouse.click(5, 5);
        await expect(dialog).toHaveAttribute('open', '');

        // Escape closes it and focus returns to the opener.
        await page.keyboard.press('Escape');
        await expect(dialog).not.toHaveAttribute('open', '');
        await expect(opener).toBeFocused();
      });
  });

  test('bx-dialog side sheet: non-modal beside the page, resizable, Escape closes it, full width on a phone, axe while open (F-006-T21) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'side-sheet');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="side-sheet-demo"]`,
      );
      const north = demo.getByRole('button', { name: `Relay north (${theme})` });
      const sheet = demo.getByRole('dialog');
      await expect(sheet).toHaveCount(0);

      await north.click();
      await expect(sheet).toBeVisible();
      await expect(sheet).toHaveAccessibleName(`Relay north (${theme})`);
      // Docked to the inline end of its box.
      const [s, b] = [await sheet.boundingBox(), await demo.boundingBox()];
      expect(Math.abs(s!.x + s!.width - (b!.x + b!.width))).toBeLessThanOrEqual(2);
      expect(s!.width).toBeLessThan(b!.width);

      // Non-modal: the page beside it still takes clicks, and the sheet shows what was clicked.
      await demo.getByRole('button', { name: `Relay south (${theme})` }).click();
      await expect(sheet).toHaveAccessibleName(`Relay south (${theme})`);

      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="side-sheet-demo"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);

      // The resize handle widens the sheet from the keyboard.
      const handle = sheet.getByRole('separator', { name: 'Resize the detail' });
      await handle.focus();
      const before = (await sheet.boundingBox())!.width;
      await page.keyboard.press('ArrowLeft');
      await expect
        .poll(async () => Math.round((await sheet.boundingBox())!.width))
        .toBe(Math.round(before + 16));

      // Escape closes it and focus returns to the opener.
      await page.keyboard.press('Escape');
      await expect(sheet).toHaveCount(0);
      await expect(north).toBeFocused();
    }

    await openTheme(page, 'base', 'side-sheet');
    // On a phone the sheet covers its box and has no resize handle.
    await page.setViewportSize({ width: 320, height: 800 });
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="side-sheet-demo"]');
    await demo.getByRole('button', { name: 'Relay north (base)' }).click();
    const sheet = demo.getByRole('dialog');
    await expect(sheet).toBeVisible();
    const [s, b] = [await sheet.boundingBox(), await demo.boundingBox()];
    expect(Math.abs(s!.width - b!.width)).toBeLessThanOrEqual(2);
    await expect(sheet.getByRole('separator')).toHaveCount(0);
  });

  test('F-006-T26: a side sheet tells its host its width when it opens and when it is resized', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'side-sheet');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="side-sheet-demo"]');
    await demo.getByRole('button', { name: 'Relay north (base)' }).click();
    const sheet = demo.getByRole('dialog');
    const handle = sheet.getByRole('separator');
    const width = sheet.getByTestId('side-sheet-width');
    const start = Number(await handle.getAttribute('aria-valuenow'));
    await expect(width).toHaveText(`Width ${start} px`);
    expect(Math.abs((await sheet.boundingBox())!.width - start)).toBeLessThanOrEqual(1);
    await handle.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(width).toHaveText(`Width ${start + 16} px`);
    expect(Math.abs((await sheet.boundingBox())!.width - (start + 16))).toBeLessThanOrEqual(1);
  });

  test('bx-toast is a polite live region, dismisses without stealing focus and auto-dismisses (F-003) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'toast');
      const toasts = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="toasts"] bx-toast`,
      );
      await expect(toasts).toHaveCount(4);
      expect(
        await toasts.evaluateAll((els) =>
          els.map((el) => [el.getAttribute('role'), el.getAttribute('aria-live')]),
        ),
      ).toEqual([
        ['status', 'polite'],
        ['status', 'polite'],
        ['status', 'polite'],
        ['status', 'polite'],
      ]);
    }

    await openTheme(page, 'base', 'toast');
    const section = page.locator('section[data-bx-theme="base"]');
    const trigger = section.locator('[data-testid="timed-toast-demo"]').getByRole('button');
    const first = section.locator('[data-testid="toasts"] bx-toast').first();
    await first.locator('.bx-toast-dismiss').click();
    await expect(first).toBeHidden();

    // A toast appearing (and auto-dismissing) never takes focus from where the reader is.
    await trigger.focus();
    await trigger.click();
    // One check: the 600 ms toast may be gone before a second wait on a slow runner (B-012).
    const timed = section.locator('[data-testid="timed-toast"]', {
      hasText: 'Saved the relay settings.',
    });
    await expect(timed).toBeVisible();
    await expect(trigger).toBeFocused();
    await expect(timed).toBeHidden({ timeout: 5000 });
    await expect(trigger).toBeFocused();

    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] cat-toast-section')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-dialog and bx-toast stop motion under reduced motion and still work (F-003)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'dialog,toast');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const section = page.locator('section[data-bx-theme="base"]');
    const toast = section.locator('[data-testid="toasts"] bx-toast').first();
    expect(
      await toast.evaluate((el) => parseFloat(getComputedStyle(el).animationDuration)),
    ).toBeLessThanOrEqual(0.0001);

    const demo = section.locator('[data-testid="dialog-demo"]');
    const opener = demo.getByRole('button', { name: 'Open dialog (base)' });
    const dialog = demo.locator('dialog');
    await opener.click();
    await expect(dialog).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');
    await expect(dialog).not.toHaveAttribute('open', '');
    await expect(opener).toBeFocused();
  });

  test('bx-status-row names a thing with a status badge, meta and actions in every theme (F-003) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'status-row');
      const rows = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="status-rows"] bx-status-row`,
      );
      await expect(rows).toHaveCount(3);
      const first = rows.nth(0);
      await expect(first.locator('.bx-list-row-label')).toHaveText('Relay north');
      await expect(first.locator('.bx-list-row-detail')).toHaveText('online · 12 ms');
      await expect(first.locator('bx-badge')).toHaveAttribute('data-tone', 'ok');
      await expect(first.locator('bx-badge .bx-badge')).toHaveText('ok');
      await expect(first.locator('[bx-status-row-actions] button')).toBeVisible();
      await expect(rows.nth(1).locator('bx-badge')).toHaveAttribute('data-tone', 'danger');
      await expect(rows.nth(1).locator('bx-badge .bx-badge')).toHaveText('offline');
      await expect(rows.nth(2).locator('.bx-list-row-detail')).toHaveCount(0);
      await expect(rows.nth(2).locator('[bx-status-row-actions]')).toHaveCount(0);
    }
    await openTheme(page, 'base', 'status-row');
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="status-rows"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-approval-card emits approved/rejected by keyboard and never acts itself (F-003) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'approval-card');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const card = section.locator('[data-testid="approval-card"]');
      await expect(
        card.getByRole('region', { name: `Clear relay queue (${theme})` }),
      ).toBeVisible();
      await expect(card.locator('.bx-card-body')).toContainText('Relay south asks to reset');
      await expect(card.locator('.bx-approval-card-effect')).toHaveText(
        "This clears the relay's queue and pairings.",
      );
      const approve = card.getByRole('button', { name: 'Approve' });
      const reject = card.getByRole('button', { name: 'Reject' });
      const result = section.locator('[data-testid="approval-result"]');

      await approve.focus();
      expect(await approve.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
      await page.keyboard.press('Enter');
      await expect(result).toHaveText(`${theme}: approved`);
      await reject.focus();
      await page.keyboard.press('Space');
      await expect(result).toHaveText(`${theme}: rejected`);

      // It never acts itself: the card, its text and both enabled buttons stay after a decision.
      await expect(card).toBeVisible();
      await expect(approve).toBeEnabled();
      await expect(reject).toBeEnabled();
      await expect(card.locator('.bx-approval-card-effect')).toBeVisible();
    }
    await openTheme(page, 'base', 'approval-card');
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="approval-card"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-empty-state shows icon slot, title, hint and optional action in every theme (F-003) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'empty-state');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const states = section.locator('[data-testid="empty-states"] bx-empty-state');
      await expect(states).toHaveCount(2);
      const first = states.nth(0);
      await expect(first.locator('.bx-empty-state-title')).toHaveText('No relays yet');
      await expect(first.locator('.bx-empty-state-hint')).toHaveText(
        'Pair a relay to see it here.',
      );
      await expect(first.locator('.bx-empty-state-icon bx-icon svg')).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      await first.getByRole('button', { name: 'Pair a relay' }).click();
      await expect(section.locator('[data-testid="empty-action"]')).toHaveText(`action: ${theme}`);
      const second = states.nth(1);
      await expect(second.locator('.bx-empty-state-title')).toHaveText('Nothing waits');
      await expect(second.locator('button')).toHaveCount(0);
      await expect(second.locator('.bx-empty-state-icon')).toBeHidden();
    }
    await openTheme(page, 'base', 'empty-state');
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="empty-states"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('the patterns stop motion under reduced motion and still work (F-003)', async ({ page }) => {
    await openTheme(page, 'base', 'approval-card,status-row');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const section = page.locator('section[data-bx-theme="base"]');
    const row = section.locator('[data-testid="status-rows"] .bx-list-row-row').first();
    expect(
      await row.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration)),
    ).toBeLessThanOrEqual(0.0001);
    const approve = section
      .locator('[data-testid="approval-card"]')
      .getByRole('button', { name: 'Approve' });
    expect(
      await approve.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration)),
    ).toBeLessThanOrEqual(0.0001);
    await approve.focus();
    await page.keyboard.press('Enter');
    await expect(section.locator('[data-testid="approval-result"]')).toHaveText('base: approved');
  });

  test('bx-filter-bar filters the data table by text and select, bound by inputs and outputs (F-003) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'filter-bar-and-data-table');
      const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="table-demo"]`);
      await expect(demo.locator('bx-filter-bar bx-form-field')).toHaveCount(2);
      await expect(demo.getByRole('textbox', { name: 'Search relays' })).toBeVisible();
      await expect(demo.getByRole('combobox', { name: 'Channel' })).toBeVisible();
      await expect(demo.locator('bx-data-table table')).toHaveAttribute(
        'aria-label',
        `Relays (${theme})`,
      );
      await expect(demo.locator('bx-data-table tbody tr')).toHaveCount(4);
    }

    await openTheme(page, 'base', 'filter-bar-and-data-table');
    const section = page.locator('section[data-bx-theme="base"]');
    const demo = section.locator('[data-testid="table-demo"]');
    const search = demo.getByRole('textbox', { name: 'Search relays' });
    const channel = demo.getByRole('combobox', { name: 'Channel' });
    await search.fill('north');
    await expect(demo.locator('bx-data-table tbody tr')).toHaveCount(1);
    await expect(demo.locator('bx-data-table tbody tr').first()).toContainText('Relay north');
    await search.fill('');
    await channel.selectOption('ch-2');
    await expect(demo.locator('bx-data-table tbody tr')).toHaveCount(2);
    // The values model round-trips: the controls keep what the consumer bound.
    await expect(search).toHaveValue('');
    await expect(channel).toHaveValue('ch-2');
    await channel.selectOption('');
    await expect(demo.locator('bx-data-table tbody tr')).toHaveCount(4);

    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="table-demo"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-data-table cycles aria-sort by keyboard, sorts rows, emits sortChange and rowSelect (F-003) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'filter-bar-and-data-table');
    const section = page.locator('section[data-bx-theme="base"]');
    const demo = section.locator('[data-testid="table-demo"]');
    const table = demo.locator('bx-data-table');
    const sortHint = section.locator('[data-testid="table-sort"]');
    const selectHint = section.locator('[data-testid="table-selected"]');
    const queueTh = table.locator('thead th').filter({ hasText: 'Queue' });
    const nameTh = table.locator('thead th').filter({ hasText: 'Relay' });
    const queueSort = table.getByRole('button', { name: 'Queue' });
    const names = () =>
      table
        .locator('tbody tr td:first-child')
        .evaluateAll((tds) => tds.map((td) => td.textContent!.trim()));

    await expect(sortHint).toHaveText('sortChange: none');
    await expect(table.locator('th[aria-sort="none"]')).toHaveCount(2);
    await expect(selectHint).toHaveText('rowSelect: none');

    // Keyboard: Enter and Space on the native header button cycle ascending, descending, none.
    await queueSort.focus();
    expect(await queueSort.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(queueTh).toHaveAttribute('aria-sort', 'ascending');
    await expect(sortHint).toHaveText('sortChange: queue ascending');
    await expect.poll(names).toEqual(['Relay west', 'Relay south', 'Relay east', 'Relay north']);
    await page.keyboard.press('Enter');
    await expect(queueTh).toHaveAttribute('aria-sort', 'descending');
    await expect(sortHint).toHaveText('sortChange: queue descending');
    await expect.poll(names).toEqual(['Relay north', 'Relay east', 'Relay south', 'Relay west']);
    await page.keyboard.press('Space');
    await expect(queueTh).toHaveAttribute('aria-sort', 'none');
    await expect(sortHint).toHaveText('sortChange: none');
    await expect.poll(names).toEqual(['Relay north', 'Relay south', 'Relay east', 'Relay west']);

    // Another column starts at ascending and clears the first; a click works too.
    await table.getByRole('button', { name: 'Relay', exact: true }).click();
    await expect(nameTh).toHaveAttribute('aria-sort', 'ascending');
    await expect(queueTh).toHaveAttribute('aria-sort', 'none');
    await expect.poll(names).toEqual(['Relay east', 'Relay north', 'Relay south', 'Relay west']);

    // rowSelect: the first cell is a button, operable by keyboard, emitting the row id.
    const firstRowButton = table.locator('tbody tr').first().locator('button');
    await firstRowButton.focus();
    await page.keyboard.press('Enter');
    await expect(selectHint).toHaveText('rowSelect: east');

    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="table-demo"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('bx-data-table fits a 320 px phone: it scrolls in its own container, not the page (F-003)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'filter-bar-and-data-table');
    await page.setViewportSize({ width: 320, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="table-demo"]');
    const scroll = demo.locator('bx-data-table .bx-data-table-scroll');
    await expect(scroll).toBeVisible();
    const box = await scroll.evaluate((el) => ({
      client: el.clientWidth,
      scroll: el.scrollWidth,
    }));
    expect(box.scroll).toBeGreaterThanOrEqual(box.client);
    const columns = await demo
      .locator('bx-filter-bar .bx-filter-bar-filters')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(1);
  });

  test('bx-data-table stops motion under reduced motion and still sorts (F-003)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'filter-bar-and-data-table');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const table = page.locator(
      'section[data-bx-theme="base"] [data-testid="table-demo"] bx-data-table',
    );
    const queueSort = table.getByRole('button', { name: 'Queue' });
    expect(
      await queueSort.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration)),
    ).toBeLessThanOrEqual(0.0001);
    await queueSort.focus();
    await page.keyboard.press('Enter');
    await expect(table.locator('thead th').filter({ hasText: 'Queue' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
  });

  test('bx-image-choice-card picks one image by keyboard and click and emits chosen (F-013) @one-theme', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'surfaces');
    const section = page.locator('section[data-bx-theme="base"]');
    const card = section.locator('bx-image-choice-card');
    const hint = section.locator('[data-testid="image-choice-result"]');
    const radio = (key: string) => card.locator(`[data-key="${key}"]`);
    await expect(card).toBeVisible();
    await expect(card.locator('[role=radiogroup]')).toHaveAttribute(
      'aria-label',
      'Recipe photo (base)',
    );
    await expect(card.locator('[role=radio]')).toHaveCount(4);
    await expect(hint).toHaveText('chosen: none yet');

    // Arrows move focus without selecting; Space/Enter selects and emits.
    await radio('soup-base').focus();
    expect(await radio('soup-base').evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe(
      'none',
    );
    await page.keyboard.press('ArrowRight');
    await expect(radio('basil-base')).toBeFocused();
    await expect(hint).toHaveText('chosen: none yet');
    await page.keyboard.press('Enter');
    await expect(hint).toHaveText('chosen: base: basil-base');
    await expect(radio('basil-base')).toHaveAttribute('aria-checked', 'true');

    await page.keyboard.press('ArrowDown');
    await expect(radio('tomato-base')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(hint).toHaveText('chosen: base: tomato-base');

    // "none of these" emits candidateId null.
    await page.keyboard.press('ArrowDown');
    await expect(radio('none-of-these')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(hint).toHaveText('chosen: base: none');
    await expect(radio('none-of-these')).toHaveAttribute('aria-checked', 'true');

    // A click selects too; Home and End jump to the first and last radio.
    await radio('soup-base').click();
    await expect(hint).toHaveText('chosen: base: soup-base');
    await radio('soup-base').focus();
    await page.keyboard.press('End');
    await expect(radio('none-of-these')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(radio('soup-base')).toBeFocused();

    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] bx-image-choice-card')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  // B-051: one test per theme; axe on a whole theme section passed the default 30 s for four themes on CI (#287).
  test.describe('bx-image-choice-card', () => {
    for (const theme of LAYOUT_THEMES)
      test(`passes axe in theme ${theme} with a candidate selected (F-013) @one-theme`, async ({
        page,
      }) => {
        await openTheme(page, theme, 'surfaces');
        const section = page.locator(`section[data-bx-theme="${theme}"]`);
        const card = section.locator('bx-image-choice-card');
        await expect(card).toBeVisible();
        await expect(card.locator('[role=radio]')).toHaveCount(4);
        await expect(card.locator('img').first()).toHaveAttribute('alt', 'A bowl of tomato soup');
        await card.locator(`[data-key="basil-${theme}"]`).click();
        await expect(card.locator(`[data-key="basil-${theme}"]`)).toHaveAttribute(
          'aria-checked',
          'true',
        );
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] bx-image-choice-card`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
      });
  });

  test('bx-image-choice-card stops motion under reduced motion and still selects (F-013)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'surfaces');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const card = page.locator('section[data-bx-theme="base"] bx-image-choice-card');
    const duration = await card
      .locator('.bx-image-choice-card-candidate')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(duration).toBeLessThanOrEqual(0.0001);
    await card.locator('[data-key="basil-base"]').click();
    await expect(
      page.locator('section[data-bx-theme="base"] [data-testid="image-choice-result"]'),
    ).toHaveText('chosen: base: basil-base');
  });

  test('bx-image-choice-card fits a 320 px phone and stays keyboard operable (F-013)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'surfaces');
    await page.setViewportSize({ width: 320, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const card = page.locator('section[data-bx-theme="base"] bx-image-choice-card');
    const choices = card.locator('.bx-image-choice-card-choices');
    const box = await choices.evaluate((el) => ({
      client: el.clientWidth,
      scroll: el.scrollWidth,
    }));
    expect(box.scroll).toBeLessThanOrEqual(box.client);
    await card.locator('[data-key="soup-base"]').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(
      page.locator('section[data-bx-theme="base"] [data-testid="image-choice-result"]'),
    ).toHaveText('chosen: base: basil-base');
  });

  test('bx-gantt renders grouped bars, collapses to summary bar, switches zoom/table and passes axe in every theme (F-024-T01) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'gantt-timeline');
      const gantt = page.locator(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`);
      await expect(gantt.locator('[data-testid="bx-gantt-bar"]')).toHaveCount(3);
      await gantt.locator('[data-gantt-group="Library"]').click();
      await expect(gantt.locator('[data-testid="bx-gantt-summary"]')).toHaveCount(1);
      await gantt.locator('[data-gantt-group="Library"]').click();
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test('bx-gantt: compact rows, a placeholder for a title that does not fit, details by pointer and keyboard, axe in every theme (F-029-T02) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'gantt-timeline');
      const gantt = page.locator(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`);
      await expect(gantt.locator('.bx-gantt-item-label')).toHaveText([
        'G-01',
        '🧱 G-02',
        'Guide review',
      ]);
      const [first, second] = [0, 1].map((i) =>
        gantt.locator('[data-testid="bx-gantt-bar"]').nth(i),
      );
      await expect(first!.locator('[data-testid="bx-sc-bar-placeholder"]')).toHaveCount(0);
      await expect(second!.locator('[data-testid="bx-sc-bar-placeholder"]')).toBeVisible();
      const popover = gantt.locator('[data-testid="bx-gantt-popover"]');
      // Pointer: hover opens the details, leaving closes them.
      await first!.hover();
      await expect(popover).toBeVisible();
      await expect(popover).toContainText(
        'Core tokens for every theme, with their contrast checks',
      );
      await expect(popover).toContainText('7 Dec 2026, 09:00 – 10 Dec 2026');
      await page.mouse.move(0, 0);
      await expect(popover).toHaveCount(0);
      // Keyboard: focus opens them, Escape closes them and focus stays on the bar.
      await second!.focus();
      await expect(popover).toContainText(
        'Weekend build: the catalogue, the package and the release notes for every theme',
      );
      await expect(second!).toHaveAttribute(
        'aria-describedby',
        (await popover.getAttribute('id'))!,
      );
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(popover).toHaveCount(0);
      await expect(second!).toBeFocused();
      await second!.blur();
    }
  });

  // B-051: one test per width and theme; the eight passes together timed out at the default 30 s on CI (#289).
  test.describe('bx-gantt (F-029-T09)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`a collapsed group shows its end as a marker named in words, axe in theme ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'gantt-timeline');
          await page.setViewportSize({ width, height: 900 });
          const gantt = page.locator(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`);
          await gantt.locator('[data-gantt-group="Library"]').click();
          const end = gantt.getByRole('img', { name: 'Library ends 14 Dec 2026' });
          await expect(end).toBeVisible();
          await expect(end).toHaveAttribute('title', 'Library ends 14 Dec 2026');
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
          await gantt.locator('[data-gantt-group="Library"]').click();
          await expect(end).toHaveCount(0);
        });
  });

  test.describe('bx-gantt: bars and groups take their area colour and pattern as the work graph does, axe in every theme (F-029-T04)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`in ${theme} at ${width} px @one-theme`, async ({ page }) => {
          await openTheme(page, theme, 'gantt-timeline');
          await page.setViewportSize({ width, height: 900 });
          const gantt = page.locator(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`);
          // Library is the second area (its colour, solid), Docs the seventh (the first colour again, striped)
          await expect(gantt.locator('[data-testid="bx-gantt-swatch"]')).toHaveCount(2);
          await expect(
            gantt.locator('.bx-sc[data-size="bar"][data-area-pattern="solid"]'),
          ).toHaveCount(2);
          await expect(
            gantt.locator('.bx-sc[data-size="bar"][data-area-pattern="stripe"]'),
          ).toHaveCount(1);
          for (const g of ['Library', 'Docs'])
            await gantt.locator(`[data-gantt-group="${g}"]`).click();
          await expect(
            gantt.locator('[data-testid="bx-gantt-summary"][data-area-pattern="stripe"]'),
          ).toHaveCount(1);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
          for (const g of ['Library', 'Docs'])
            await gantt.locator(`[data-gantt-group="${g}"]`).click();
        });
  });

  test.describe("bx-gantt (F-049-T01): the host's controls in its bar, wrapping with it at 320 px, axe in every theme", () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`in ${theme} at ${width} px @one-theme`, async ({ page }) => {
          await openTheme(page, theme, 'gantt-timeline');
          await page.setViewportSize({ width, height: 900 });
          const gantt = page.locator(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`);
          const filter = gantt.locator('.bx-gantt-controls > [bx-gantt-actions]');
          await expect(filter).toBeVisible();
          await filter.click();
          await expect(
            page.locator(`section[data-bx-theme="${theme}"] [data-testid="gantt-selected"]`),
          ).toHaveText('itemSelect: host filter');
          const head = await gantt.locator('.bx-gantt-head').evaluate((h) => ({
            overflow: h.scrollWidth - h.clientWidth,
            right: h.getBoundingClientRect().right,
            filter: h.querySelector('[bx-gantt-actions]')!.getBoundingClientRect().right,
          }));
          expect(head.overflow, `${theme} at ${width}`).toBeLessThanOrEqual(0);
          expect(head.filter, `${theme} at ${width}`).toBeLessThanOrEqual(head.right + 0.5);
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(
            results.violations.map((v) => v.id),
            `${theme} at ${width}`,
          ).toEqual([]);
        });
  });

  test('bx-gantt in Italian: no English word, dates in words, a swatch only on the area row, axe in every theme (F-029-T12) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'gantt-timeline');
      const gantt = page.locator(`section[data-bx-theme="${theme}"] bx-gantt[lang="it"]`);
      await expect(gantt.locator('[data-gantt-zoom]')).toHaveText([
        'Giorno',
        'Settimana',
        'Mese',
        '3 mesi',
        '6 mesi',
        'Tutto',
      ]);
      await expect(gantt.locator('.bx-gantt-axis-label')).toHaveText('Gruppo / Voce');
      await expect(gantt.locator('[data-testid="bx-gantt-swatch"]')).toHaveCount(1);
      await expect(
        gantt.locator('[data-gantt-group="Library"] [data-testid="bx-gantt-swatch"]'),
      ).toHaveCount(1);
      await gantt.locator('[data-testid="bx-gantt-bar"]').first().hover();
      await expect(gantt.locator('[data-testid="bx-gantt-popover"]')).toContainText(
        '7 dic 2026, 09:00 – 10 dic 2026',
      );
      await page.mouse.move(0, 0);
      await gantt.locator('[data-gantt-zoom="week"]').click();
      await expect(gantt.getByRole('button', { name: 'Oggi' })).toBeVisible();
      const text = await gantt.innerText();
      for (const word of ['Group', 'Item', 'Timeline', 'Table', 'Week', 'Today', 'Next', '2026-12'])
        expect(text, `${theme}: ${word}`).not.toContain(word);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-gantt[lang="it"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await gantt.locator('[data-testid="bx-gantt-view-table"]').click();
      await expect(gantt.locator('th')).toHaveText(['Gruppo', 'Voce', 'Inizio', 'Fine']);
      await gantt.locator('[data-gantt-zoom="all"]').click();
      await gantt.locator('[data-testid="bx-gantt-view-chart"]').click();
    }
  });

  test('bx-gantt: readable ticks, Previous/Today/Next, a sticky date header and label column, axe in every theme (F-029-T01) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await openTheme(page, theme, 'gantt-timeline');
      const gantt = page.locator(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`);
      const ticks = gantt.locator('.bx-gantt-tick');
      await gantt.locator('[data-gantt-zoom="week"]').click();
      await expect(ticks.first()).toHaveText('Mon 7');
      await expect(ticks).toHaveCount(7);
      await gantt.locator('[data-gantt-nav="next"]').focus();
      await page.keyboard.press('Enter');
      await expect(ticks.first()).toHaveText('Mon 14');
      await gantt.getByRole('button', { name: 'Previous' }).click();
      await expect(ticks.first()).toHaveText('Mon 7');
      await gantt.locator('[data-gantt-nav="next"]').click();
      await gantt.getByRole('button', { name: 'Today' }).click();
      await expect(ticks.first()).toHaveText('Mon 7');
      // The week fits the box: nothing scrolls sideways at this width.
      const box = gantt.locator('.bx-gantt-scroll');
      expect(await box.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      // Months: their names, never a raw date.
      await gantt.locator('[data-gantt-zoom="3m"]').click();
      await expect(ticks.first()).toHaveText('Jan 2027');
      await gantt.locator('[data-gantt-zoom="all"]').click();
      await expect(gantt.locator('[data-gantt-nav]')).toHaveCount(0);
      // B-084-T02: the page at 320 px, each theme on its own page.
      await page.setViewportSize({ width: 320, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, theme).toBeLessThanOrEqual(0);
    }
    // The date header stays at the top of the box while the rows scroll under it.
    await page.setViewportSize({ width: 1440, height: 900 });
    await openTheme(page, 'base', 'gantt-timeline');
    const gantt = page.locator('section[data-bx-theme="base"] bx-gantt:not([lang])');
    await gantt.locator('[data-gantt-zoom="all"]').click();
    const box = gantt.locator('.bx-gantt-scroll');
    await gantt.evaluate((el) =>
      (el as HTMLElement).style.setProperty('--bx-gantt-max-height', '90px'),
    );
    await box.evaluate((el) => (el.scrollTop = 60));
    const [boxTop, axisTop] = await Promise.all([
      box.evaluate((el) => el.getBoundingClientRect().top),
      gantt.locator('.bx-gantt-axis').evaluate((el) => el.getBoundingClientRect().top),
    ]);
    expect(await box.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(Math.abs(axisTop - boxTop)).toBeLessThanOrEqual(2);
    // On a phone the box scrolls sideways and the labels stay at its left edge.
    await page.setViewportSize({ width: 320, height: 800 });
    await gantt.evaluate((el) => (el as HTMLElement).style.removeProperty('--bx-gantt-max-height'));
    await box.evaluate((el) => (el.scrollLeft = 200));
    const [boxLeft, labelLeft] = await Promise.all([
      box.evaluate((el) => el.getBoundingClientRect().left),
      gantt
        .locator('.bx-gantt-item-label')
        .first()
        .evaluate((el) => el.getBoundingClientRect().left),
    ]);
    expect(await box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(Math.abs(labelLeft - boxLeft)).toBeLessThanOrEqual(2);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('bx-gantt: a Day view with hour ticks places an item at its time, axe in every theme (F-029-T03) @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'gantt-timeline');
      const gantt = page.locator(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`);
      const ticks = gantt.locator('.bx-gantt-tick');
      await gantt.locator('[data-gantt-zoom="day"]').click();
      await gantt.getByRole('button', { name: 'Today' }).click();
      await expect(ticks).toHaveCount(8);
      await expect(ticks.first()).toHaveText('00:00');
      await expect(ticks.nth(3)).toHaveText('09:00');
      // Core tokens starts at 09:00 on 7 Dec: its bar starts 9/24 along the track.
      const bar = gantt.locator('.bx-gantt-bar-host').first();
      const left = await bar.evaluate((el) => parseFloat((el as HTMLElement).style.left));
      expect(left).toBeCloseTo(37.5, 1);
      await gantt.locator('[data-gantt-nav="next"]').focus();
      await page.keyboard.press('Enter');
      await expect(gantt.locator('.bx-gantt-bar-host').first()).toHaveAttribute(
        'style',
        /left: 0%/,
      );
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-gantt:not([lang])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await gantt.locator('[data-gantt-zoom="all"]').click();
    }
  });

  test.describe('bx-gantt: drag a bar or a group row, a keyboard path, a draft the host confirms (F-029-T05)', () => {
    const order = (gantt: Locator) =>
      gantt
        .locator('[data-gantt-row]')
        .evaluateAll((rows) => rows.map((r) => r.getAttribute('data-gantt-row')));
    const START = ['group:Library', 'G-01', 'G-02', 'group:Docs', 'G-03'];
    /** Drags from the middle of `from` to the upper part of `to`, in steps, with the mouse. */
    const drag = async (page: Page, from: Locator, to: Locator) => {
      await from.scrollIntoViewIfNeeded();
      const a = (await from.boundingBox())!;
      const b = (await to.boundingBox())!;
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(a.x + a.width / 2, b.y + b.height / 3, { steps: 8 });
      await page.mouse.up();
    };

    test('a pointer drag moves a bar and a group row into a draft; Discard and Confirm', async ({
      page,
    }) => {
      await openTheme(page, 'base', 'gantt-timeline');
      await page.setViewportSize({ width: 1440, height: 900 });
      const section = page.locator('section[data-bx-theme="base"]');
      const gantt = section.locator('bx-gantt:not([lang])');
      await expect.poll(() => order(gantt)).toEqual(START);
      // G-02's bar over G-01's row: it lands before G-01, marked as a draft in words; the drop opens nothing.
      await drag(
        page,
        gantt.locator('[data-gantt-row="G-02"] [data-testid="bx-gantt-bar"]'),
        gantt.locator('[data-gantt-row="G-01"]'),
      );
      await expect
        .poll(() => order(gantt))
        .toEqual(['group:Library', 'G-02', 'G-01', 'group:Docs', 'G-03']);
      await expect(gantt.locator('.bx-gantt-draft')).toHaveAttribute('data-gantt-row', 'G-02');
      await expect(gantt.locator('[data-gantt-row="G-02"] .bx-gantt-draft-word')).toHaveText(
        'Draft',
      );
      await expect(section.getByTestId('gantt-selected')).toHaveText('itemSelect: none');
      await section.getByTestId('gantt-discard').click();
      await expect.poll(() => order(gantt)).toEqual(START);
      await expect(gantt.locator('.bx-gantt-draft')).toHaveCount(0);
      // The Docs row over Library's: Docs goes first with its bar, and stays open.
      await drag(
        page,
        gantt.locator('[data-gantt-group="Docs"]'),
        gantt.locator('[data-gantt-row="group:Library"]'),
      );
      await expect
        .poll(() => order(gantt))
        .toEqual(['group:Docs', 'G-03', 'group:Library', 'G-01', 'G-02']);
      await expect(gantt.locator('[data-gantt-group="Docs"]')).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      await section.getByTestId('gantt-confirm').click();
      await expect(gantt.locator('.bx-gantt-draft')).toHaveCount(0);
      await expect
        .poll(() => order(gantt))
        .toEqual(['group:Docs', 'G-03', 'group:Library', 'G-01', 'G-02']);
      // A press without travel is still a click: the bar opens.
      await gantt.locator('[data-gantt-row="G-01"] [data-testid="bx-gantt-bar"]').click();
      await expect(section.getByTestId('gantt-selected')).toHaveText('itemSelect: G-01');
    });

    const keyboardMove = async (page: Page, gantt: Locator, where: string) => {
      const handle = gantt.locator('[data-gantt-handle="G-03"]');
      await expect(handle).toHaveAccessibleName('Move Guide review');
      await handle.focus();
      await page.keyboard.press('Space');
      await expect(handle).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('ArrowUp');
      await expect
        .poll(() => order(gantt), { message: where })
        .toEqual(['group:Library', 'G-01', 'G-03', 'G-02', 'group:Docs']);
      await expect(gantt.getByTestId('bx-gantt-live')).toHaveText(
        'Guide review before Weekend build: the catalogue, the package and the release notes for every theme.',
      );
      // Escape puts it back; picked up again and dropped, it goes into the draft and keeps the focus.
      await page.keyboard.press('Escape');
      await expect.poll(() => order(gantt), { message: where }).toEqual(START);
      await page.keyboard.press('Space');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Space');
      await expect(gantt.locator('.bx-gantt-draft')).toHaveAttribute('data-gantt-row', 'G-03');
      await expect
        .poll(() => order(gantt), { message: where })
        .toEqual(['group:Library', 'G-01', 'G-02', 'G-03']);
      // Docs, left with no bar in the host's draft, is gone; the handle keeps the focus.
      await expect(gantt.locator('[data-gantt-handle="G-03"]')).toBeFocused();
      const results = await new AxeBuilder({ page })
        .include(`${where} bx-gantt:not([lang])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        where,
      ).toEqual([]);
    };

    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`the keyboard path and a draft pass axe in theme ${theme} at ${width} px @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, theme, 'gantt-timeline');
          await page.setViewportSize({ width, height: 900 });
          const where = `section[data-bx-theme="${theme}"]`;
          await keyboardMove(page, page.locator(`${where} bx-gantt:not([lang])`), where);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
        });

    for (const theme of LAYOUT_THEMES)
      for (const mode of ['light', 'dark'])
        test(`the keyboard path and a draft pass axe in ${theme} ${mode} @one-theme`, async ({
          page,
        }) => {
          await openTheme(page, 'variant', 'gantt-timeline');
          await page.setViewportSize({ width: 1440, height: 900 });
          const preview = page.locator('[data-testid="variant-preview"]');
          await page.selectOption('#variant-theme', theme);
          await page.selectOption('#variant-mode', mode);
          await expect(preview).toHaveAttribute('data-bx-mode', mode);
          await preview.evaluate((el) =>
            Promise.all(
              el
                .getAnimations({ subtree: true })
                .filter((a) => a instanceof CSSTransition)
                .map((a) => a.finished.catch(() => undefined)),
            ),
          );
          await keyboardMove(
            page,
            preview.locator('bx-gantt:not([lang])'),
            '[data-testid="variant-preview"]',
          );
        });
  });

  test('bx-skeleton and bx-spinner: one polite status each, axe in every theme, still under reduced motion, 320 px (F-039-T01) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await page.setViewportSize({ width: 1280, height: 720 });
      await openTheme(page, theme, 'loading');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      await expect(
        section.getByRole('status').filter({ hasText: 'Loading the queue' }),
      ).toHaveCount(1);
      await expect(section.locator('bx-spinner').getByRole('status')).toHaveText('Refreshing');
      for (const selector of ['bx-skeleton', 'bx-spinner']) {
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] ${selector}`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          `${theme} ${selector}`,
        ).toEqual([]);
      }
      // B-084-T02: the page at 320 px, each theme on its own page.
      await page.setViewportSize({ width: 320, height: 800 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
        theme,
      ).toBeLessThanOrEqual(0);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await openTheme(page, 'base', 'loading');
    const ring = page.locator('bx-spinner .bx-spinner-ring').first();
    const bone = page.locator('bx-skeleton .bx-skeleton-bone').first();
    expect(await ring.evaluate((el) => getComputedStyle(el).animationName)).toContain(
      'bx-spinner-turn',
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await ring.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    expect(await bone.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await page.setViewportSize({ width: 320, height: 800 });
    await expect(page.locator('bx-skeleton').first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('bx-calendar places sessions and night slots, moves by keyboard and passes axe in every theme (F-024-T02) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'calendar');
      const cal = page.locator(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`);
      await expect(cal.locator('[data-cal-day]')).toHaveCount(7);
      // B-010-T01: a session's name holds what it shows (the best-practice rule NERV runs is on here too).
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      const names = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`)
        .withRules(['label-content-name-mismatch'])
        .analyze();
      expect(names.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test('bx-calendar item cards emit itemSelect, a day shows two lanes, long labels stay in their day (F-029-T08, B-023-T01) @one-theme', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'calendar');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const cal = section.locator('bx-calendar:not([data-testid])');
      const sunday = cal.locator('[data-cal-day="2026-12-13"]');
      await expect(sunday.locator('.bx-cal-lane-head')).toHaveText(['You', 'Night']);
      const item = cal.locator('[data-cal-item="I-1"] button');
      await expect(item).toContainText('📡');
      await expect(item).toContainText('45 min');
      await item.focus();
      await page.keyboard.press('Enter');
      await expect(section.locator('[data-testid="calendar-events"]')).toHaveText('item: I-1');
      // B-023-T01: every text of each card ends inside its day; a cut line ends in an ellipsis; the title holds it all.
      const spill = await cal.evaluate((root) => {
        const out: string[] = [];
        for (const card of root.querySelectorAll(
          '[data-cal-session], [data-cal-night], [data-cal-item]',
        )) {
          const name = ['data-cal-session', 'data-cal-night', 'data-cal-item']
            .map((a) => card.getAttribute(a))
            .find(Boolean)!;
          // F-029-T11: a timed card sits in its day's part of the hour axis.
          const day = card.closest('.bx-cal-day, .bx-cal-seg')!.getBoundingClientRect();
          const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
          for (let t = walker.nextNode(); t; t = walker.nextNode()) {
            if (!t.textContent!.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(t);
            let right = range.getBoundingClientRect().right;
            for (let el = t.parentElement; el && el !== card.parentElement; el = el.parentElement) {
              const style = getComputedStyle(el);
              if (style.overflowX === 'visible') continue;
              right = Math.min(right, el.getBoundingClientRect().right);
              if (
                el === t.parentElement &&
                el.scrollWidth > el.clientWidth + 1 &&
                style.textOverflow !== 'ellipsis'
              )
                out.push(`${name}: cut without an ellipsis`);
            }
            if (right > day.right + 1)
              out.push(`${name}: text past its day by ${Math.round(right - day.right)} px`);
          }
          const title = card.querySelector('button')?.getAttribute('title') ?? '';
          const label = card.querySelector('.bx-sc-id')?.textContent!.trim() ?? '';
          if (!title.includes(label)) out.push(`${name}: no tooltip with the whole label`);
        }
        return out;
      });
      expect(spill).toEqual([]);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test('bx-calendar places timed items on an hour axis; a night runs into the next morning (F-029-T11) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await openTheme(page, theme, 'calendar');
      const cal = page.locator(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`);
      const hour = (h: string) => cal.locator(`[data-cal-hour="${h}"]`);
      // The session 19:00–20:30 starts on the 19:00 row of Monday's column.
      const session = cal.locator('[data-cal-at="2026-12-07"]:has([data-cal-session="SES-1"])');
      const [row19, seg, monday] = await Promise.all([
        hour('19').boundingBox(),
        session.boundingBox(),
        cal.locator('[data-cal-day="2026-12-07"]').boundingBox(),
      ]);
      expect(Math.abs(seg!.y - row19!.y)).toBeLessThanOrEqual(1);
      expect(seg!.x).toBeGreaterThanOrEqual(monday!.x - 1);
      expect(seg!.x + seg!.width).toBeLessThanOrEqual(monday!.x + monday!.width + 1);
      await expect(session.locator('button')).toHaveAttribute('aria-label', /19:00–20:30/);
      // The night 23:00–05:00 starts on Tuesday's 23:00 row and goes on from Wednesday's 00:00 row.
      const night = cal.locator('[data-cal-at="2026-12-08"]:has([data-cal-night="N-1"])');
      const cont = cal.locator('[data-cal-cont="N-1"]');
      await expect(cont).toHaveAttribute('data-cal-at', '2026-12-09');
      await expect(cont).toContainText('05:00');
      const [row23, nightBox, row0, contBox] = await Promise.all([
        hour('23').boundingBox(),
        night.boundingBox(),
        hour('0').boundingBox(),
        cont.boundingBox(),
      ]);
      expect(Math.abs(nightBox!.y - row23!.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(contBox!.y - row0!.y)).toBeLessThanOrEqual(1);
      await expect(night.locator('button')).toHaveAttribute('aria-label', /23:00–05:00/);
      // Keyboard moves work on a timed card.
      await session.locator('button').focus();
      await page.keyboard.press('ArrowRight');
      await expect(
        cal.locator('[data-cal-at="2026-12-08"] [data-cal-session="SES-1"]'),
      ).toHaveCount(1);
      await cal.locator('[data-cal-session="SES-1"] button').focus();
      await page.keyboard.press('ArrowLeft');
      await expect(
        cal.locator('[data-cal-at="2026-12-07"] [data-cal-session="SES-1"]'),
      ).toHaveCount(1);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      // 320 px: the week scrolls inside its box, never the page.
      await page.setViewportSize({ width: 320, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, theme).toBeLessThanOrEqual(0);
    }
  });

  test.describe("bx-calendar shows a night's free hours as a slot to fill; Enter emits slotSelect (F-029-T10)", () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`in ${theme} at ${width} px @one-theme`, async ({ page }) => {
          await openTheme(page, theme, 'calendar');
          await page.setViewportSize({ width, height: 900 });
          const section = page.locator(`section[data-bx-theme="${theme}"]`);
          const lane = section.locator('[data-cal-day="2026-12-13"] [data-cal-lane="nights"]');
          const slot = lane.locator('[data-cal-free="N-2"]');
          await expect(slot).toHaveText('2 h free');
          // After the night's item cards.
          await expect(lane.locator('[data-cal-item], [data-cal-free]').last()).toHaveAttribute(
            'data-cal-free',
            'N-2',
          );
          await slot.focus();
          await page.keyboard.press('Enter');
          await expect(section.locator('[data-testid="calendar-events"]')).toHaveText('free: N-2');
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations.map((v) => v.id)).toEqual([]);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
        });
  });

  test.describe('bx-calendar draws a draft step in a night dashed and in words, English and Italian (F-029-T14)', () => {
    for (const width of [1440, 320])
      for (const theme of LAYOUT_THEMES)
        test(`in ${theme} at ${width} px @one-theme`, async ({ page }) => {
          await openTheme(page, theme, 'calendar');
          await page.setViewportSize({ width, height: 900 });
          const section = page.locator(`section[data-bx-theme="${theme}"]`);
          const draft = section.locator(
            'bx-calendar:not([data-testid]) [data-cal-item="I-3"] .bx-sc',
          );
          await expect(draft).toHaveAttribute('data-draft', '');
          await expect(draft.locator('.bx-sc-draft')).toHaveText('Draft');
          await expect(draft.getByRole('button')).toHaveAccessibleName(/^Draft, Tidy the logs/);
          expect(await draft.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
          const confirmed = section.locator(
            'bx-calendar:not([data-testid]) [data-cal-item="I-2"] .bx-sc',
          );
          expect(await confirmed.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe(
            'solid',
          );
          const it = section.locator(
            '[data-testid="calendar-drafts-it"] [data-cal-item="IT-1"] .bx-sc',
          );
          await expect(it.locator('.bx-sc-draft')).toHaveText('Bozza');
          await expect(it.getByRole('button')).toHaveAccessibleName(/^Bozza, Riordina i log/);
          // F-029-T15: the view buttons and their group in Italian.
          const itCal = section.locator('[data-testid="calendar-drafts-it"]');
          await expect(itCal.getByRole('group', { name: 'Vista delle notti' })).toBeVisible();
          await expect(itCal.getByRole('button', { name: 'Settimana' })).toBeVisible();
          await expect(itCal.getByRole('button', { name: 'Mese' })).toBeVisible();
          for (const cal of [
            'bx-calendar:not([data-testid])',
            '[data-testid="calendar-drafts-it"]',
          ]) {
            const results = await new AxeBuilder({ page })
              .include(`section[data-bx-theme="${theme}"] ${cal}`)
              .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
              .analyze();
            expect(results.violations.map((v) => v.id)).toEqual([]);
          }
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
        });
  });

  test('bx-calendar marks days off and holidays with an icon and words, toggles a day by keyboard and passes axe in every theme (F-034-T01) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'calendar');
      const cal = page.locator(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`);
      await expect(
        cal.locator('[data-cal-day="2026-12-08"] [data-cal-mark="holiday"]'),
      ).toContainText('Holiday: Immaculate Conception');
      await expect(cal.locator('[data-cal-day="2026-12-12"] [data-cal-mark="off"]')).toContainText(
        'Day off',
      );
      const mode = cal.locator('[data-cal-mark-mode="off"]');
      await mode.click();
      await expect(mode).toHaveAttribute('aria-pressed', 'true');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-calendar:not([data-testid])`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      const wed = cal.locator('[data-cal-toggle="2026-12-09"]');
      await wed.focus();
      await page.keyboard.press('Enter');
      await expect(cal.locator('[data-cal-day="2026-12-09"]')).toHaveAttribute(
        'data-cal-marks',
        'off',
      );
      // The themes share the catalogue's state: the same toggle removes the mark again.
      await page.keyboard.press('Enter');
      await expect(cal.locator('[data-cal-day="2026-12-09"]')).not.toHaveAttribute(
        'data-cal-marks',
        /off/,
      );
      await mode.click();
      await expect(cal.locator('[data-cal-toggle]')).toHaveCount(0);
    }
  });

  test('bx-calendar chips (B-039-T01): a narrow chip shows its icon and time, never a cut word; wide month chips wrap; the month fills its box @one-theme', async ({
    page,
  }) => {
    // Every visible text in a chip is whole: no ellipsis, nothing clipped sideways or below.
    const cut = (chip: Locator) =>
      chip.evaluate((el) =>
        [el, ...Array.from(el.querySelectorAll('span:not(.bx-sr-only)'))]
          .filter((e) => (e as HTMLElement).offsetParent !== null)
          .filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)
          .map((e) => e.textContent!.trim()),
      );
    await page.setViewportSize({ width: 320, height: 800 });
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'calendar');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const planner = section.locator('[data-testid="calendar-planner"]');
      const session = planner.locator('[data-cal-session="P-S1"]');
      const night = planner.locator('[data-cal-night="P-N1"]');
      for (const chip of [session, night]) {
        await expect(chip.locator('.bx-cal-chip-words')).toBeHidden();
        expect(await cut(chip), theme).toEqual([]);
      }
      // F-033-T25 (deliberate change, was B-044-T01's time alone): a planner chip beside the other, too narrow for its
      // time, shows its icon alone; the time stays in its name and title
      await expect(session.locator('bx-icon')).toBeVisible();
      await expect(night.locator('bx-icon')).toBeVisible();
      await expect(session.locator('.bx-cal-chip-time')).toBeHidden();
      await expect(session).toHaveAttribute('title', '19:00 Review');
      await expect(session).toHaveAccessibleName(/19:00 Review, 2026-12-08/);
      await expect(night).toHaveAttribute('title', '6 h · night');
      await expect(night).toHaveAccessibleName(/6 h · night/);
      const cal = section.locator('bx-calendar:not([data-testid])');
      await cal.locator('[data-cal-view="month"]').click();
      const owner = cal.locator('.bx-cal-chip', { hasText: 'Owner check' });
      await expect(owner.locator('.bx-cal-chip-time')).toBeVisible();
      await expect(owner.locator('.bx-cal-chip-words')).toBeHidden();
      await expect(owner).toHaveAttribute('title', '19:00 Owner check');
      expect(await cut(owner), theme).toEqual([]);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-calendar`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await cal.locator('[data-cal-view="week"]').click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, theme).toBeLessThanOrEqual(0);
    }

    // A wide month: the grid fills its box, and every chip shows its whole words, wrapped.
    await page.setViewportSize({ width: 1200, height: 900 });
    await openTheme(page, 'base', 'calendar');
    const cal = page.locator('section[data-bx-theme="base"] bx-calendar:not([data-testid])');
    await cal.locator('[data-cal-view="month"]').click();
    const [grid, box] = await Promise.all([
      cal.locator('.bx-cal-grid').evaluate((el) => el.getBoundingClientRect().width),
      cal.locator('.bx-cal-scroll').evaluate((el) => el.clientWidth),
    ]);
    expect(grid).toBeGreaterThanOrEqual(box - 1);
    const chips = cal.locator('.bx-cal-chip');
    for (let i = 0; i < (await chips.count()); i++) {
      await expect(chips.nth(i).locator('.bx-cal-chip-words')).toBeVisible();
      expect(await cut(chips.nth(i))).toEqual([]);
    }
    await cal.locator('[data-cal-view="week"]').click();
  });

  test('bx-calendar month view: small day squares fit a 320 px phone and pass axe (F-034-T01)', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'calendar');
    await page.setViewportSize({ width: 320, height: 800 });
    const cal = page.locator('section[data-bx-theme="base"] bx-calendar:not([data-testid])');
    await cal.locator('[data-cal-view="month"]').click();
    await expect(cal.locator('.bx-cal-grid.bx-calendar-squares [data-cal-day]')).toHaveCount(35);
    await expect(cal.locator('[data-cal-day="2026-12-08"] .bx-cal-num')).toHaveText('8');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] bx-calendar:not([data-testid])')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await cal.locator('[data-cal-view="week"]').click();
  });

  test('date, time and checkbox inputs operate by keyboard and pass axe in every theme (F-008-T03) @one-theme', async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'date-time-and-checkbox');
      const group = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="date-time-checkbox"]`,
      );
      await expect(group.locator('bx-input input[type="date"]')).toHaveValue('2026-06-15');
      await expect(group.locator('bx-input input[type="time"]')).toHaveValue('08:30');
      await expect(group.locator('bx-checkbox input[type="checkbox"]')).toHaveCount(3);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="date-time-checkbox"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    }

    await openTheme(page, 'eva', 'date-time-and-checkbox');
    const box = page
      .locator(
        'section[data-bx-theme="eva"] [data-testid="date-time-checkbox"] bx-checkbox input[type="checkbox"]',
      )
      .first();
    await expect(box).not.toBeChecked();
    await box.focus();
    await page.keyboard.press('Space');
    await expect(box).toBeChecked();
  });

  test('sunburst zooms with distinct child colours and interactive legends toggle series cleanly across themes (F-028)', async ({
    page,
  }) => {
    await openTheme(page, 'eva', 'charts');
    const eva = page.locator('section[data-bx-theme="eva"]');
    const sunburst = eva.locator('bx-sunburst-chart').first();
    // Zoom into the first branch with children and verify distinct inner fills
    await sunburst.locator('g.bx-chart-datum').first().focus();
    await page.keyboard.press('Enter');
    const fills = await sunburst
      .locator('g.bx-chart-datum path.bx-chart-arc')
      .evaluateAll((els) => new Set(els.map((e) => (e as SVGPathElement).style.fill)).size);
    expect(fills).toBeGreaterThan(1);
    // Toggle a legend item off and back on, verifying axe stays clean in hidden state
    const firstLegend = sunburst.locator('.bx-chart-frame-legend-btn').first();
    await firstLegend.click();
    await expect(firstLegend).toHaveAttribute('aria-pressed', 'false');
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="eva"] bx-sunburst-chart')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await firstLegend.click();
    await expect(firstLegend).toHaveAttribute('aria-pressed', 'true');
  });

  test('hovering or focusing a datum in any chart does not shift the legend or content below (B-008-T01)', async ({
    page,
  }) => {
    await openTheme(page, 'eva', 'charts');
    const eva = page.locator('section[data-bx-theme="eva"]');
    const charts = [
      { name: 'bar', loc: eva.locator('bx-bar-chart').first(), datum: 'g.bx-chart-datum' },
      {
        name: 'stacked-bar',
        loc: eva.locator('bx-stacked-bar-chart').first(),
        datum: 'g.bx-chart-datum',
      },
      { name: 'donut', loc: eva.locator('bx-donut-chart').first(), datum: 'g.bx-chart-datum' },
      { name: 'line', loc: eva.locator('bx-line-chart').first(), datum: 'g.bx-chart-datum' },
      {
        name: 'sunburst',
        loc: eva.locator('bx-sunburst-chart').first(),
        datum: 'g.bx-chart-datum',
      },
    ];
    for (const c of charts) {
      const measure = () =>
        c.loc.evaluate((chart) => {
          const disc = chart.querySelector('bx-disclosure')!;
          const cr = chart.getBoundingClientRect();
          const dr = disc.getBoundingClientRect();
          return {
            offsetTop: Math.round((dr.top - cr.top) * 10) / 10,
            height: Math.round(cr.height * 10) / 10,
          };
        });
      // Drawn in its own width first: until it is measured a chart stands in 800 px, and is taller.
      await expect
        .poll(() =>
          c.loc.evaluate((chart) => {
            const svg = chart.querySelector<SVGSVGElement>('svg.bx-chart-svg')!;
            const own = svg.viewBox.baseVal.width;
            return chart.matches('bx-donut-chart, bx-sunburst-chart') || own === svg.clientWidth;
          }),
        )
        .toBe(true);
      const before = await measure();
      await c.loc.locator(c.datum).first().focus();
      await expect(c.loc.locator('.bx-chart-frame-readout')).not.toHaveText('');
      const after = await measure();
      expect(after.offsetTop, `${c.name} disclosure offset`).toBe(before.offsetTop);
      expect(after.height, `${c.name} chart height`).toBe(before.height);
      await c.loc.locator(c.datum).first().blur();
    }
  });

  // B-084-T22: one page per theme, each with its own count of confirmations.
  test.describe('bx-swipe-confirm (F-046-T01)', () => {
    const confirmed = (page: Page, theme: string) =>
      page.locator(`section[data-bx-theme="${theme}"] .swipe-demo p`);
    /** Drags the thumb of `swipe` by `by` px with the mouse, from its centre. */
    const drag = async (page: Page, swipe: Locator, by: number) => {
      await swipe.scrollIntoViewIfNeeded();
      const box = (await swipe.locator('.bx-swipe-thumb').boundingBox())!;
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + by / 2, y, { steps: 4 });
      await page.mouse.move(x + by, y, { steps: 4 });
      await page.mouse.up();
    };
    // Axe on the samples only: section-wide runs are slow under load (B-036).
    const violations = async (page: Page, theme: string) =>
      (
        await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] .swipe-demo`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze()
      ).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);

    test('a drag to the end confirms once, a partial drag springs back; axe @one-theme', async ({
      page,
    }) => {
      await openTheme(page, 'base', 'swipe-to-confirm');
      const base = page.locator('section[data-bx-theme="base"] bx-swipe-confirm').first();
      const thumb = base.locator('.bx-swipe-thumb');
      await expect(base.locator('.bx-swipe-track')).toHaveAttribute('aria-hidden', 'true');
      await base.scrollIntoViewIfNeeded();
      const start = (await thumb.boundingBox())!;
      await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
      await page.mouse.down();
      await page.mouse.move(start.x + start.width / 2 + 60, start.y + start.height / 2, {
        steps: 4,
      });
      await expect(thumb).toHaveAttribute('style', /translateX\(60px\)/);
      await page.mouse.up();
      await expect(thumb).toHaveAttribute('style', /translateX\(0px\)/);
      await expect(confirmed(page, 'base')).toHaveText('Confirmations: 0');
      const track = (await base.locator('.bx-swipe-track').boundingBox())!;
      await drag(page, base, track.width + 40);
      await expect(confirmed(page, 'base')).toHaveText('Confirmations: 1');
      await expect(base.getByRole('button', { name: 'Land #12' })).toBeDisabled();
      await drag(page, base, track.width + 40);
      await expect(confirmed(page, 'base')).toHaveText('Confirmations: 1');

      expect(await violations(page, 'base')).toEqual([]);
    });

    test('the button confirms by key @one-theme', async ({ page }) => {
      await openTheme(page, 'plain', 'swipe-to-confirm');
      const plain = page.locator('section[data-bx-theme="plain"] bx-swipe-confirm').first();
      await plain.getByRole('button', { name: 'Land #12' }).focus();
      await page.keyboard.press('Enter');
      await expect(confirmed(page, 'plain')).toHaveText('Confirmations: 1');
    });

    test('disabled, neither a drag nor the button confirms; axe @one-theme', async ({ page }) => {
      await openTheme(page, 'eva', 'swipe-to-confirm');
      const off = page.locator('section[data-bx-theme="eva"] bx-swipe-confirm').nth(1);
      await expect(off.getByRole('button', { name: 'Land #13' })).toBeDisabled();
      const track = (await off.locator('.bx-swipe-track').boundingBox())!;
      await drag(page, off, track.width + 40);
      await expect(off.locator('.bx-swipe-thumb')).toHaveAttribute('style', /translateX\(0px\)/);
      await expect(confirmed(page, 'eva')).toHaveText('Confirmations: 0');
      expect(await violations(page, 'eva')).toEqual([]);
    });

    for (const theme of LAYOUT_THEMES.filter((t) => t !== 'base' && t !== 'eva'))
      test(`axe in ${theme} @one-theme`, async ({ page }) => {
        await openTheme(page, theme, 'swipe-to-confirm');
        expect(await violations(page, theme)).toEqual([]);
      });
  });

  test('bx-swipe-confirm: a touch drag to the end confirms; still under reduced motion; fits 320 px (F-046-T01)', async ({
    browser,
    baseURL,
  }) => {
    test.info().annotations.push(OWN_CONTEXT);
    const context = await browser.newContext({
      baseURL,
      hasTouch: true,
      reducedMotion: 'reduce',
      viewport: { width: 320, height: 800 },
    });
    const page = await context.newPage();
    await openTheme(page, 'simple', 'swipe-to-confirm');
    const swipe = page.locator('section[data-bx-theme="simple"] bx-swipe-confirm').first();
    await swipe.scrollIntoViewIfNeeded();
    const thumb = swipe.locator('.bx-swipe-thumb');
    expect(
      await thumb.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration)),
    ).toBeLessThan(0.001);
    const fits = await swipe.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const parts = [...el.querySelectorAll('.bx-swipe-track, .bx-swipe-tap')].map((p) =>
        p.getBoundingClientRect(),
      );
      return parts.every(
        (p) => p.left >= box.left - 1 && p.right <= box.right + 1 && p.height >= 44,
      );
    });
    expect(fits, 'track and button inside the control and 44 px tall at 320 px').toBe(true);
    const box = (await thumb.boundingBox())!;
    const track = (await swipe.locator('.bx-swipe-track').boundingBox())!;
    const y = box.y + box.height / 2;
    const cdp = await context.newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
      });
    await touch('touchStart', box.x + box.width / 2);
    for (let x = box.x + box.width / 2; x < track.x + track.width + 20; x += 20)
      await touch('touchMove', x);
    await touch('touchEnd', 0);
    await expect(page.locator('section[data-bx-theme="simple"] .swipe-demo p')).toHaveText(
      'Confirmations: 1',
    );
    await context.close();
  });
});
