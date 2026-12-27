import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { MODES, THEMES, VARIANT_THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

const size = (button: Locator) =>
  button.evaluate((el) => {
    const { width, height } = el.getBoundingClientRect();
    return [width, height];
  });

/** The contrast of the ring's moving part with the ground it is drawn on, as painted. */
const ringContrast = (button: Locator) =>
  button.evaluate((el) => {
    const context = document
      .createElement('canvas')
      .getContext('2d', { willReadFrequently: true })!;
    const grounds: string[] = [];
    for (let at: Element | null = el; at; at = at.parentElement)
      grounds.unshift(getComputedStyle(at).backgroundColor);
    const light = (colors: string[]) => {
      context.clearRect(0, 0, 1, 1);
      for (const color of colors) {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
      }
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const ring = getComputedStyle(el.querySelector('.bx-spinner-ring')!).borderTopColor;
    const [a, b] = [light(grounds), light([...grounds, ring])];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });

const axe = async (page: Page, selector: string) => {
  const results = await new AxeBuilder({ page })
    .include(selector)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return results.violations.map((v) => v.id);
};

/** Every busy sample: same size as before, a ring that stands out, axe clean. */
async function checkBusy(page: Page, root: Locator, selector: string, at: string): Promise<void> {
  const demo = root.getByTestId('busy-buttons');
  const buttons = demo.locator('[data-testid="busy-samples"] button');
  const count = await buttons.count();
  expect(count, at).toBe(7);
  const before = [];
  for (const button of await buttons.all()) before.push(await size(button));

  await demo.getByRole('switch', { name: 'Run the actions' }).click();
  await expect(demo.locator('.bx-spinner-ring'), at).toHaveCount(count);
  for (const [i, button] of (await buttons.all()).entries()) {
    expect(await size(button), `${at}, button ${i}`).toEqual(before[i]);
    expect(await ringContrast(button), `${at}, button ${i}`).toBeGreaterThanOrEqual(3);
  }
  expect(await axe(page, `${selector} [data-testid="busy-buttons"]`), at).toEqual([]);
}

for (const theme of THEMES)
  test(`F-006-T28: busy buttons keep their size and show their ring in ${theme}, axe clean`, async ({
    page,
  }) => {
    await openTheme(page, theme, 'button');
    const selector = `section[data-bx-theme="${theme}"]`;
    await checkBusy(page, page.locator(selector), selector, theme);
  });

for (const theme of VARIANT_THEMES)
  for (const mode of MODES)
    test(`F-006-T28: busy buttons keep their size and show their ring in ${theme} ${mode}, axe clean`, async ({
      page,
    }) => {
      await openTheme(page, 'variant', 'button');
      const selector = '[data-testid="variant-preview"]';
      const preview = page.locator(selector);
      await page.selectOption('#variant-theme', theme);
      await page.selectOption('#variant-mode', mode);
      await expect(preview).toHaveAttribute('data-bx-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-mode', mode);
      await checkBusy(page, preview, selector, `${theme} ${mode}`);
    });

test('F-006-T28: a busy button keeps the focus and its tab stop, its ring stands still under reduced motion, and a busy menu item fits 320 px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openTheme(page, 'base', 'button,menu');
  const section = page.locator('section[data-bx-theme="base"]');
  const demo = section.getByTestId('busy-buttons');
  await demo.getByRole('switch', { name: 'Run the actions' }).click();
  const first = demo.locator('[data-testid="busy-samples"] button').first();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(first).toBeFocused();

  const motion = () =>
    first.locator('.bx-spinner-ring').evaluate((el) => getComputedStyle(el).animationName);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await motion()).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await motion()).toBe('none');
  await expect(first.locator('.bx-spinner-ring')).toBeVisible();

  const menuDemo = section.getByTestId('menu-busy-demo');
  await menuDemo.getByRole('button', { name: 'File actions' }).click();
  const item = menuDemo.getByRole('menuitem', { name: 'Export as PDF' });
  await expect(item).toHaveAttribute('aria-busy', 'true');
  await expect(item.locator('.bx-spinner-ring')).toBeVisible();
  await expect(menuDemo.getByRole('menuitem', { name: 'Print' })).toBeFocused();
  const box = (await menuDemo.getByRole('menu').boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(await axe(page, 'section[data-bx-theme="base"] [data-testid="menu-busy-demo"]')).toEqual(
    [],
  );
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
