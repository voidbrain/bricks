import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

const box = (el: Element) => {
  const { x, y, width, height, bottom } = el.getBoundingClientRect();
  return { x, y, width, height, bottom };
};

for (const theme of THEMES)
  test(`small cards of one row are equally high with their buttons at the bottom, and wrap at 320 px; axe clean (F-006-T27) in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openTheme(page, theme, 'card');
    const section = page.locator(`section[data-bx-theme="${theme}"]`);
    const row = section.getByTestId('card-compact');
    const panels = row.locator('bx-card > section');
    await expect(panels).toHaveCount(3);
    const rows = new Map<number, Set<number>>();
    for (const panel of await panels.all()) {
      const { y, height } = await panel.evaluate(box);
      rows.set(y, (rows.get(y) ?? new Set()).add(Math.round(height)));
    }
    for (const heights of rows.values()) expect(heights.size).toBe(1);
    expect(rows.size, 'two cards or more share a row').toBeLessThan(3);
    for (const at of [0, 2]) {
      const card = await panels.nth(at).evaluate(box);
      const button = await panels.nth(at).getByRole('button').first().evaluate(box);
      expect(card.bottom - button.bottom).toBeLessThan(14);
    }

    for (const button of await section.getByTestId('touch-buttons').getByRole('button').all()) {
      const { width, height } = await button.evaluate(box);
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
    }

    // One card a row: each its own height, the first about 118 px in the Plain theme (226 px without `compact`).
    await page.setViewportSize({ width: 320, height: 844 });
    if (theme === 'plain') {
      const { height } = await panels.first().evaluate(box);
      expect(height).toBeGreaterThan(105);
      expect(height).toBeLessThan(125);
    }
    for (const panel of await panels.all())
      expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);

    const results = await new AxeBuilder({ page })
      .include(`section[data-bx-theme="${theme}"] [data-testid="card-compact"]`)
      .include(`section[data-bx-theme="${theme}"] [data-testid="touch-buttons"]`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
