import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

// F-100-T01 and F-017-T36: a step among the search results is a step card row, the typed words marked.
test.describe('F-100-T01: a step in the search is a step card row', () => {
  for (const theme of THEMES)
    test(`in the ${theme} theme`, async ({ page }) => {
      await openTheme(page, theme, 'search-popover,step-card-five-sizes');
      const section = page.locator(`section.theme[data-bx-theme="${theme}"]`);
      const popover = section.locator('[data-testid="search-popover"]');
      const box = popover.getByRole('combobox');
      for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 900 });
        // Emptied first: the same words typed again keep the active option.
        await box.fill('');
        await box.fill('river');
        const steps = popover.getByRole('group', { name: 'Steps (3)' }).getByRole('option');
        await expect(steps).toHaveCount(3);
        await expect(steps.nth(0).locator('bx-step-card mark')).toHaveText(['River']);
        await expect(steps.nth(2)).toHaveText('1 more');
        await expect(popover.getByRole('option').locator('button')).toHaveCount(0);
        const wide = await popover
          .locator('.bx-sp-popup')
          .evaluate((e) => e.scrollWidth - e.clientWidth);
        expect(wide, `no sideways scroll at ${width} px`).toBeLessThanOrEqual(0);
        const axe = await new AxeBuilder({ page })
          .include('[data-testid="search-popover"]')
          .include('[data-testid="step-card-marked"]')
          .analyze();
        expect(axe.violations).toEqual([]);
        // Down to the first step, and Enter opens it.
        for (let n = 0; n < 3; n++) await box.press('ArrowDown');
        await expect(steps.nth(0)).toHaveAttribute('aria-selected', 'true');
        await box.press('Enter');
        await expect(section.getByTestId('search-events')).toHaveText('open: step R-1-T01');
      }
      await expect(section.locator('[data-testid="step-card-marked"] mark')).toHaveText([
        'core',
        'core',
        'core',
      ]);
    });
});
