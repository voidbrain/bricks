import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

test.describe('bx-menu tells its button it is open, and closes by keyboard with nothing to choose (B-097-T01)', () => {
  for (const theme of LAYOUT_THEMES)
    test(`in ${theme}`, async ({ page }) => {
      await openTheme(page, theme, 'menu');
      const section = page.locator(`section[data-bx-theme="${theme}"]`);

      // Every item disabled: the menu itself has the focus, so its keys work.
      const off = section.locator('[data-testid="menu-off-demo"]');
      const moves = off.getByRole('button', { name: 'Moves' });
      await expect(moves).toHaveAttribute('aria-haspopup', 'menu');
      await expect(moves).toHaveAttribute('aria-expanded', 'false');
      for (const key of ['Escape', 'Tab']) {
        await moves.focus();
        await page.keyboard.press('Enter');
        const menu = off.getByRole('menu', { name: 'Moves' });
        await expect(menu).toBeFocused();
        await expect(moves).toHaveAttribute('aria-expanded', 'true');
        if (key === 'Escape') {
          const results = await new AxeBuilder({ page })
            .include(`section[data-bx-theme="${theme}"] [data-testid="menu-off-demo"]`)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
            .analyze();
          expect(results.violations.map((v) => v.id)).toEqual([]);
        }
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await expect(menu).toBeFocused();
        await page.keyboard.press(key);
        await expect(menu).toBeHidden();
        await expect(moves).toBeFocused();
        await expect(moves).toHaveAttribute('aria-expanded', 'false');
      }

      // A right click opens the same menu at the pointer: its button did not open it.
      const demo = section.locator('[data-testid="menu-demo"]');
      const opener = demo.getByRole('button', { name: 'Step actions' });
      await opener.click();
      await expect(opener).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(opener).toHaveAttribute('aria-expanded', 'false');
      await demo.getByTestId('menu-area').click({ button: 'right' });
      await expect(demo.getByRole('menu')).toBeVisible();
      await expect(opener).toHaveAttribute('aria-expanded', 'false');
    });
});
