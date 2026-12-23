import { expect, test, type Page } from '@playwright/test';
import { openTheme } from './open-theme';

/**
 * NERV:B-405: theme eva is NERV's old EVA dashboard: its type scale, corners, spacing and letters. The values are the
 * old page's own computed ones (web/public/dashboard/index.html, measured on 2026-12-23).
 */
const styles = (page: Page, selector: string, names: readonly string[]) =>
  page
    .locator(`section.theme[data-bx-theme="eva"] ${selector}`)
    .first()
    .evaluate(
      (el, props) =>
        Object.fromEntries(props.map((p) => [p, getComputedStyle(el).getPropertyValue(p)])),
      names,
    );

for (const mode of ['dark', 'light'] as const)
  test(`eva ${mode} has the old EVA dashboard's sizes, corners and spacing (NERV:B-405) @one-theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openTheme(page, 'eva');
    await page
      .locator('section.theme[data-bx-theme="eva"]')
      .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);

    expect(await styles(page, '.bx-card-head', ['padding'])).toEqual({ padding: '5px 10px' });
    expect(
      await styles(page, '.bx-card-title', ['font-size', 'letter-spacing', 'line-height']),
    ).toEqual({ 'font-size': '10px', 'letter-spacing': '1.2px', 'line-height': '14px' });
    expect(await styles(page, 'bx-card:not(.bx-card-compact) .bx-card-body', ['padding'])).toEqual({
      padding: '8px',
    });

    const button = ['font-size', 'padding', 'letter-spacing', 'border-radius'];
    expect(
      await styles(page, '.bx-button[data-variant="secondary"][data-size="md"]', button),
    ).toEqual({
      'font-size': '11px',
      padding: '4px 8px',
      'letter-spacing': '0.44px',
      'border-radius': '0px',
    });
    expect(await styles(page, '.bx-button[data-size="sm"]', button)).toEqual({
      'font-size': '10px',
      padding: '2px 6px',
      'letter-spacing': '0.4px',
      'border-radius': '0px',
    });

    expect(
      await styles(page, 'bx-input input', ['font-size', 'padding', 'background-color', 'height']),
    ).toEqual({
      'font-size': '11px',
      padding: '4px 8px',
      'background-color': mode === 'dark' ? 'rgb(5, 5, 8)' : 'rgb(243, 241, 236)',
      height: '26px',
    });

    expect(await styles(page, '.bx-badge', ['font-size', 'padding', 'border-radius'])).toEqual({
      'font-size': '9px',
      padding: '1px 6px',
      'border-radius': '1px',
    });

    expect(await styles(page, 'bx-stat', ['padding'])).toEqual({ padding: '8px 10px' });
    expect(
      await styles(page, '.bx-stat-label', ['font-size', 'letter-spacing', 'text-transform']),
    ).toEqual({ 'font-size': '9px', 'letter-spacing': '1.08px', 'text-transform': 'uppercase' });
    expect(await styles(page, '.bx-stat-value', ['font-size', 'letter-spacing'])).toEqual({
      'font-size': '18px',
      'letter-spacing': '0.72px',
    });
    expect(await styles(page, '.bx-stat-detail', ['font-size'])).toEqual({ 'font-size': '10px' });
  });

test('eva on a phone keeps fields at 16 px, so iOS does not zoom, and controls 36 px high (NERV:B-405) @one-theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTheme(page, 'eva');
  for (const field of ['bx-input input', 'bx-select select', 'bx-composer :is(input, textarea)'])
    expect(await styles(page, field, ['font-size']), field).toEqual({ 'font-size': '16px' });
  const height = await styles(page, '.bx-button[data-variant="secondary"][data-size="md"]', [
    'min-height',
  ]);
  expect(height).toEqual({ 'min-height': '36px' });
});

test('base keeps its own sizes (NERV:B-405) @one-theme', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTheme(page, 'base');
  const base = (selector: string, name: string) =>
    page
      .locator(`section.theme[data-bx-theme="base"] ${selector}`)
      .first()
      .evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), name);
  expect(await base('bx-input input', 'font-size')).toBe('14px');
  expect(await base('bx-input input', 'height')).toBe('36px');
  expect(await base('.bx-stat-label', 'text-transform')).toBe('none');
  expect(await base('.bx-card-title', 'letter-spacing')).toBe('0.96px');
});

/** Each control's and badge's size, one of each kind: what a wrapper must not change. */
const SIZED = [
  'bx-input input',
  'bx-select select',
  'bx-composer :is(input, textarea)',
  '.bx-button[data-variant="secondary"][data-size="md"]',
  '.bx-button[data-size="sm"]',
  '.bx-badge',
  '.bx-card-head',
  '.bx-card-title',
  '.bx-stat-label',
  'bx-stat',
] as const;
const SIZES = ['font-size', 'padding', 'min-height', 'letter-spacing', 'text-transform'] as const;
const sizes = async (page: Page, root: string) =>
  Object.fromEntries(
    await Promise.all(
      SIZED.map(async (selector) => [
        selector,
        await page
          .locator(`${root} ${selector}`)
          .first()
          .evaluate(
            (el, props) => props.map((p) => getComputedStyle(el).getPropertyValue(p)).join(' | '),
            SIZES,
          ),
      ]),
    ),
  ) as Record<(typeof SIZED)[number], string>;
/** Moves a theme section's content into a host wrapper (B-037), as NERV's River and work graph do. */
const wrap = (page: Page, theme: string) =>
  page.locator(`section.theme[data-bx-theme="${theme}"]`).evaluate((section) => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-bx-host', '');
    wrapper.append(...Array.from(section.childNodes));
    section.append(wrapper);
  });

for (const [width, field, height] of [
  [1440, '11px', '26px'],
  [390, '16px', '36px'],
] as const)
  test(`eva at ${width} px has the same sizes inside a host wrapper (data-bx-host) as outside (NERV:B-405) @one-theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openTheme(page, 'eva');
    const section = 'section.theme[data-bx-theme="eva"]';
    const outside = await sizes(page, section);
    await wrap(page, 'eva');
    const inside = await sizes(page, `${section} > [data-bx-host]`);
    expect(inside).toEqual(outside);
    expect(inside['bx-input input']).toContain(`${field} |`);
    expect(inside['.bx-button[data-variant="secondary"][data-size="md"]']).toContain(
      `| ${height} |`,
    );
  });

test("a host wrapper keeps its own theme's sizes: base's, also inside a base root nested in eva (NERV:B-405) @one-theme", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTheme(page, 'base');
  const section = 'section.theme[data-bx-theme="base"]';
  const control = () =>
    page
      .locator(`${section} > [data-bx-host]`)
      .evaluate((el) =>
        ['--bx-control-height', '--bx-control-padding', '--bx-badge-padding'].map((t) =>
          getComputedStyle(el).getPropertyValue(t),
        ),
      );
  await wrap(page, 'base');
  const alone = await control();
  expect(alone[0]).toBe('36px');
  await page.locator('main').evaluate((el) => el.setAttribute('data-bx-theme', 'eva'));
  expect(await control()).toEqual(alone);
});

test('a field follows the text size a host sets around it, 16 px on a phone, in base and in eva (NERV:B-405) @one-theme', async ({
  page,
}) => {
  // NERV's panels set --bx-font-size-md on their own element, with no theme there and no data-bx-host.
  await page.setViewportSize({ width: 800, height: 900 });
  for (const theme of ['base', 'eva'] as const) {
    await openTheme(page, theme);
    const field = page.locator(`section.theme[data-bx-theme="${theme}"] bx-input`).first();
    await field.evaluate((el) => el.parentElement?.style.setProperty('--bx-font-size-md', '16px'));
    await expect(field.locator('input'), theme).toHaveCSS('font-size', '16px');
  }
});
