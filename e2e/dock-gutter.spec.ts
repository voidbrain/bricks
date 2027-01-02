import { expect, test, type Locator } from '@playwright/test';
import { openTheme } from './open-theme';

const box = async (l: Locator) => (await l.boundingBox())!;

test('bx-dock: the gutter and its handle are 16 px wide, or as wide as --bx-dock-gutter says (F-107-T03)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTheme(page, 'simple', 'dock');
  const stage = page.locator('[data-testid="dock-stage"]');
  await expect(stage.locator('[data-panel]')).toHaveCount(5);
  const handle = stage.locator('.bx-dock-width');
  const panel = stage.locator('[data-panel="run"]');
  const host = stage.locator('bx-dock');
  const panelHandle = await panel.elementHandle();
  /** The handle's width, and how far its end is from where the panels begin: it fills the gutter. */
  const measure = () =>
    handle.evaluate((el, run) => {
      const h = el.getBoundingClientRect();
      return [Math.round(h.width), Math.round(h.right - run!.getBoundingClientRect().left)];
    }, panelHandle);
  const wide = (await box(host)).width;
  expect(await measure()).toEqual([16, 0]);
  await stage.evaluate((el) => (el as HTMLElement).style.setProperty('--bx-dock-gutter', '14px'));
  await expect.poll(measure).toEqual([14, 0]);
  expect((await box(host)).width).toBe(wide - 2);
  expect((await box(panel)).width).toBe(320);
});
