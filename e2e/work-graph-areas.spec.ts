import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

test.describe('bx-work-graph area folds (F-017-T28)', () => {
  test('an area folds into one head that keeps its steps counted and opens again, by click and keyboard', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'work-graph');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="work-graph-areas"]');
    await demo.scrollIntoViewIfNeeded();
    const bar = demo.getByRole('group', { name: 'Areas' });
    const library = bar.getByRole('button', { name: 'Library · 2 steps' });
    await expect(library).toHaveAttribute('aria-expanded', 'true');
    await expect(demo.locator('.bx-wg-node[data-node-id="A-01"]')).toBeVisible();

    await library.click();
    await expect(library).toHaveAttribute('aria-expanded', 'false');
    await expect(demo.locator('.bx-wg-node[data-node-id="A-01"]')).toHaveCount(0);
    await expect(demo.locator('.bx-wg-node[data-node-id="A-02"]')).toHaveCount(0);
    const head = demo.locator('.bx-wg-stage').getByRole('button', { name: 'Library · 2 steps' });
    await expect(head).toHaveAttribute('aria-expanded', 'false');
    // the other areas' cards and the lines into the folded area stay
    await expect(demo.locator('.bx-wg-node[data-node-id="B-01"]')).toBeVisible();

    await head.focus();
    await page.keyboard.press('Enter');
    await expect(library).toHaveAttribute('aria-expanded', 'true');
    await expect(demo.locator('.bx-wg-node[data-node-id="A-01"]')).toBeVisible();
    // The head is gone: focus is on the area's first step, not lost to the page.
    await expect(demo.locator('.bx-wg-node[data-node-id="A-01"] .bx-wg-title')).toBeFocused();
  });

  test("the host's Collapse all folds every area and Expand all opens them, no step hidden; axe in every layout theme", async ({
    page,
  }) => {
    for (const theme of LAYOUT_THEMES) {
      await openTheme(page, theme, 'work-graph');
      const demo = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="work-graph-areas"]`,
      );
      await demo.scrollIntoViewIfNeeded();
      await demo.getByRole('button', { name: 'Collapse all' }).click();
      const heads = demo.locator('.bx-wg-stage .bx-wg-fold-head');
      await expect(heads).toHaveCount(3);
      await expect(demo.locator('.bx-wg-stage bx-step-card')).toHaveCount(0);
      const counted = await heads.evaluateAll((els) =>
        els.reduce((sum, el) => sum + Number(el.getAttribute('data-count')), 0),
      );
      expect(counted, theme).toBe(5);
      const folded = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-areas"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        folded.violations.map((v) => v.id),
        theme,
      ).toEqual([]);
      await demo.getByRole('button', { name: 'Expand all' }).click();
      await expect(heads).toHaveCount(0);
      await expect(demo.locator('.bx-wg-stage bx-step-card')).toHaveCount(5);
    }
  });
});
