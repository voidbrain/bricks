import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

test.describe('bx-work-graph tree groups (F-017-T35)', () => {
  test('a queue moves whole, and a step is dragged or carried by keyboard to another queue', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'work-graph');
    const section = page.locator('section[data-bx-theme="base"]');
    const graph = section.getByTestId('work-graph-tree-groups');
    const events = section.getByTestId('work-graph-tree-groups-events');
    const tree = graph.getByTestId('bx-wg-tree');
    const order = () =>
      tree
        .locator('> li')
        .evaluateAll((items) =>
          items.map((li) => li.getAttribute('data-node-id') ?? li.getAttribute('data-tree-group')),
        );

    const later = tree.getByRole('button', { name: 'Move later Morning queue' });
    await later.focus();
    await later.press('Enter');
    await expect(events).toHaveText('groupMove: Morning queue later');
    await expect(later).toBeFocused();
    expect((await order()).slice(0, 4)).toEqual(['Evening queue', 'K-13', 'K-14', 'Morning queue']);

    const handle = tree.getByRole('button', { name: 'Move K-13', exact: true });
    await handle.scrollIntoViewIfNeeded();
    await handle.hover();
    await page.mouse.down();
    const head = tree.locator('[data-tree-group="Weekend queue"]');
    await head.hover();
    await expect(head).toHaveCSS('outline-style', 'dashed');
    await page.mouse.up();
    await expect(events).toHaveText('rowMove: K-13 to Weekend queue before the end');
    expect((await order()).slice(-3)).toEqual(['Weekend queue', 'K-15', 'K-13']);

    await handle.focus();
    await handle.press('Space');
    await handle.press('ArrowUp');
    await expect(graph.getByTestId('bx-wg-drag-status')).toHaveText(
      'K-13: before K-15, in Weekend queue.',
    );
    await handle.press('Space');
    await expect(events).toHaveText('rowMove: K-13 to Weekend queue before K-15');
    await expect(handle).toBeFocused();
  });

  for (const width of [1280, 320])
    for (const theme of LAYOUT_THEMES)
      test(`the tree with a carried step is axe clean and fits in ${theme} at ${width} px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await openTheme(page, theme, 'work-graph');
        const at = `section[data-bx-theme="${theme}"] [data-testid="work-graph-tree-groups"]`;
        const tree = page.locator(at).getByTestId('bx-wg-tree');
        const handle = tree.getByRole('button', { name: 'Move K-13', exact: true });
        await handle.focus();
        await handle.press('Space');
        await handle.press('ArrowUp');
        expect(await tree.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
        const results = await new AxeBuilder({ page })
          .include(at)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations, `${theme} at ${width}`).toEqual([]);
      });
});
