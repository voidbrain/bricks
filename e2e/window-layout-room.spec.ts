import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { MODES, THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** F-095-T03: the catalogue's windows that maximize and minimize. */
const demoOf = (page: Page, theme: string) =>
  page.locator(`section[data-bx-theme="${theme}"] [data-testid="window-layout-room"]`);
const winOf = (demo: Locator, id: string) => demo.locator(`.bx-wl-window[data-window-id="${id}"]`);
const boxOf = async (at: Locator) => (await at.boundingBox())!;

const axe = async (page: Page, theme: string) => {
  const results = await new AxeBuilder({ page })
    .include(`section[data-bx-theme="${theme}"] [data-testid="window-layout-room"]`)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
};

for (const theme of THEMES)
  test(`F-095-T03: a window maximizes, minimizes to the bar and comes back, axe clean, in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openTheme(page, theme, 'window-layout');
    const demo = demoOf(page, theme);
    await demo.scrollIntoViewIfNeeded();
    const host = await boxOf(demo.locator('bx-window-layout'));
    const [draft, checks] = [winOf(demo, 'draft'), winOf(demo, 'checks')];
    const before = await boxOf(draft);

    await draft.getByRole('button', { name: 'Maximize' }).click();
    await expect.poll(() => boxOf(draft)).toEqual(host);
    await expect(checks).toBeHidden();
    for (const mode of MODES) {
      await page
        .locator(`section[data-bx-theme="${theme}"]`)
        .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      expect(await axe(page, theme), `maximized, ${mode}`).toEqual([]);
    }
    await draft.focus();
    await page.keyboard.press('Escape');
    await expect.poll(() => boxOf(draft)).toEqual(before);
    await expect(checks).toBeVisible();

    const note = draft.getByRole('textbox');
    await note.fill('half a line');
    const area = await boxOf(demo.locator('.bx-wl-area'));
    await draft.getByRole('button', { name: 'Minimize' }).click();
    await expect(draft).toBeHidden();
    const chip = demo.getByRole('button', { name: 'Restore Draft not saved' });
    await expect(chip).toBeFocused();
    await expect(demo.getByRole('status')).toHaveText('Draft minimized');
    // The bar stands under the area, inside the layout's own box.
    const [bar, less] = [await boxOf(demo.locator('.bx-wl-bar')), demo.locator('.bx-wl-area')];
    await expect
      .poll(async () => Math.round((await boxOf(less)).height + bar.height))
      .toBe(Math.round(area.height));
    expect(bar.y + bar.height).toBeLessThanOrEqual(host.y + host.height + 0.5);
    for (const mode of MODES) {
      await page
        .locator(`section[data-bx-theme="${theme}"]`)
        .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      expect(await axe(page, theme), `minimized, ${mode}`).toEqual([]);
    }

    await page.keyboard.press('Enter');
    await expect(draft).toBeVisible();
    await expect(note).toHaveValue('half a line');
    await expect(demo.locator('.bx-wl-bar')).toHaveCount(0);
    await expect.poll(() => boxOf(draft)).toEqual(before);
    expect(await draft.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  });

test('F-095-T03: at 320 px every window has its tab and there are no buttons to maximize or minimize', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openTheme(page, 'base', 'window-layout');
  const demo = demoOf(page, 'base');
  await expect(demo.getByRole('tab')).toHaveText(['Draft', 'Checks', 'Visits']);
  await expect(demo.getByRole('button', { name: /Maximize|Minimize/ })).toHaveCount(0);
  expect(await axe(page, 'base')).toEqual([]);
});
