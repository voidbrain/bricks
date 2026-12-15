import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';

/** Axe on one sample only: section-wide runs are slow under load (B-036). */
async function axe(page: Page, selector: string): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include(selector)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
}

test.describe('bx-sortable-list trailing actions (F-078-T01)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
  });

  test('each row carries the host action in a named group, reached by Tab without moving the row; axe in every theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="sortable-actions"]`),
      ).toEqual([]);
    }
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="sortable-actions"]');
    const ids = () =>
      demo.locator('.item').evaluateAll((rows) => rows.map((r) => r.getAttribute('data-item-id')));
    await expect.poll(ids).toEqual(['tent', 'stove', 'map']);
    const group = demo.getByRole('group', { name: 'Actions for Stove' });
    await expect(group).toBeVisible();

    // From the handle, Tab passes the move buttons and lands on the action; the order is unchanged.
    await demo.getByRole('button', { name: 'Reorder Stove' }).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const remove = group.getByRole('button', { name: 'Remove Stove' });
    await expect(remove).toBeFocused();
    await expect.poll(ids).toEqual(['tent', 'stove', 'map']);

    // The action sits at the end of the row, after the move buttons.
    const boxes = await demo.locator('.item[data-item-id="stove"]').evaluate((row) => {
      const down = row.querySelector('.move-down')!.getBoundingClientRect();
      const actions = row.querySelector('.actions')!.getBoundingClientRect();
      return { downRight: down.right, actionsLeft: actions.left };
    });
    expect(boxes.actionsLeft).toBeGreaterThanOrEqual(boxes.downRight);

    // Enter on the action runs the host's handler: the row goes, and no reorder happens.
    await page.keyboard.press('Enter');
    await expect.poll(ids).toEqual(['tent', 'map']);
  });
});
