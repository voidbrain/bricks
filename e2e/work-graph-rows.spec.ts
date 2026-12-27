import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

test.describe('bx-work-graph tree and list rows (F-017-T22)', () => {
  for (const mode of ['list', 'tree'])
    test(`${mode} rows show the host's words, a menu and, on an open step, the move buttons`, async ({
      page,
    }) => {
      await openTheme(page, 'base', 'work-graph');
      const section = page.locator('section[data-bx-theme="base"]');
      const graph = section.locator('[data-testid="work-graph-board"]');
      const events = section.locator('[data-testid="work-graph-board-events"]');
      await graph.locator('[data-testid="bx-wg-layout-select"]').selectOption(mode);
      const row = graph.locator('.bx-work-graph-shown [data-node-id="K-03"]');
      await expect(row.locator('.bx-wg-item-meta')).toContainText('2 h left');
      await row.getByRole('button', { name: 'More actions for K-03 Name the colours' }).click();
      await expect(events).toHaveText('menuRequest: K-03');
      const later = row.getByRole('button', { name: 'Move later K-03' });
      await later.focus();
      await later.press('Enter');
      await expect(events).toHaveText('move: K-03 later');
      const done = graph.locator('.bx-work-graph-shown [data-node-id="K-05"]');
      await expect(done.getByRole('button', { name: /^More actions/ })).toBeVisible();
      await expect(done.getByRole('button', { name: /^Move/ })).toHaveCount(0);
    });

  for (const width of [1280, 320])
    for (const theme of LAYOUT_THEMES)
      test(`list rows are axe clean and stay inside the list in ${theme} at ${width} px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await openTheme(page, theme, 'work-graph');
        const graph = page.locator(
          `section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`,
        );
        await graph.locator('[data-testid="bx-wg-layout-select"]').selectOption('list');
        const list = graph.locator('[data-testid="bx-wg-text-list"]');
        await expect(list.locator('.bx-wg-row-more').first()).toBeVisible();
        expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] [data-testid="work-graph-board"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations, `${theme} at ${width}`).toEqual([]);
      });
});
