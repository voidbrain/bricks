import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

async function axe(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include('[data-testid="figure"]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
}

test.describe('bx-figure and bx-figure-group (F-111-T01)', () => {
  test('Enter opens a picture large, the arrow keys step, Escape gives the focus back', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'figure');
    const demo = page.getByTestId('figure');
    const opener = demo.getByRole('button', { name: 'Open larger: The lantern from the side' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'The lantern from the side' });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('figcaption')).toContainText('2 of 3');
    // A click on the picture takes the focus off the buttons; the keys still step.
    await dialog.locator('img').click();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('dialog', { name: 'The lantern from above' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test('goes on when the open picture fails, closes after the last, and keeps the focus in the page', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'figure');
    const demo = page.getByTestId('figure');
    await demo.getByRole('button').first().click();
    const large = page.getByRole('dialog').locator('img');
    for (const alt of [
      'A lantern from the front, with its flame lit',
      'The lantern from the side',
      'The lantern from above',
    ]) {
      await expect(large).toHaveAttribute('alt', alt);
      await large.dispatchEvent('error');
    }
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(demo.locator('.bx-figure-failed').first()).toBeFocused();
  });

  for (const theme of LAYOUT_THEMES) {
    test(`fits a 320 px screen and is axe clean, closed and large, in ${theme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await openTheme(page, theme, 'figure');
      const demo = page.getByTestId('figure');
      const fits = () =>
        page.evaluate(() => {
          const root = document.documentElement;
          return root.scrollWidth <= root.clientWidth;
        });
      await expect(demo.locator('img')).toHaveCount(4);
      expect(await fits()).toBe(true);
      expect(await axe(page)).toEqual([]);
      await demo.getByRole('button').first().click();
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 });
      expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
      expect(await axe(page)).toEqual([]);
    });
  }
});
