import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

for (const theme of LAYOUT_THEMES)
  test(`F-006-T29: a file tree row asks for its menu by right click, keys and long press, axe clean in theme ${theme}`, async ({
    page,
  }) => {
    await openTheme(page, theme);
    const at = `section[data-bx-theme="${theme}"] [data-testid="file-tree-demo"]`;
    const demo = page.locator(at);
    const docs = demo.getByRole('treeitem', { name: 'docs' });
    const readme = demo.getByRole('treeitem', { name: 'README.md' });
    const menu = demo.getByRole('menu');

    await docs.click({ button: 'right' });
    await expect(menu).toBeVisible();
    await expect(docs).toHaveAttribute('aria-selected', 'true');
    await expect(docs).toHaveAttribute('aria-expanded', 'false');
    const results = await new AxeBuilder({ page })
      .include(at)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(docs).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(readme).toBeFocused();
    await page.keyboard.press('Shift+F10');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(demo.getByTestId('file-tree-chosen')).toHaveText('chosen: rename README.md');
    await expect(readme).toBeFocused();

    // A long press at 320 px: the menu stays inside the screen.
    await page.setViewportSize({ width: 320, height: 800 });
    await docs.scrollIntoViewIfNeeded();
    const row = (await docs.boundingBox())!;
    const touch = {
      pointerType: 'touch',
      pointerId: 3,
      clientX: row.x + row.width - 4,
      clientY: row.y + row.height / 2,
    };
    await docs.dispatchEvent('pointerdown', touch);
    await expect(menu).toBeVisible();
    await docs.dispatchEvent('pointerup', touch);
    await expect(docs).toHaveAttribute('aria-expanded', 'false');
    const box = (await menu.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await page.keyboard.press('Escape');
    await expect(docs).toBeFocused();
  });
