import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

for (const theme of THEMES)
  test(`B-135: a week without items, narrower than its days, scrolls by keyboard; axe in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openTheme(page, theme, 'calendar');
    const scope = `section[data-bx-theme="${theme}"] [data-testid="calendar-empty"]`;
    const calendar = page.locator(scope);
    const days = calendar.locator('.bx-cal-scroll');
    const month = calendar.locator('[data-cal-view="month"]');
    expect(await days.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);

    const results = await new AxeBuilder({ page })
      .include(scope)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);

    // The days follow the view buttons in the tab order, are named and show the focus.
    await month.focus();
    await page.keyboard.press('Tab');
    await expect(days).toBeFocused();
    await expect(days).toHaveAccessibleName(`Empty week (${theme})`);
    expect(await days.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => days.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

    // Where nothing is hidden there is no stop: the month's squares, then a wide page.
    await month.click();
    await expect(days).not.toHaveAttribute('tabindex');
    await calendar.locator('[data-cal-view="week"]').click();
    await expect(days).toHaveAttribute('tabindex', '0');
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(days).not.toHaveAttribute('tabindex');
  });
