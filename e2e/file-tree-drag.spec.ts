import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

for (const theme of LAYOUT_THEMES)
  test(`F-006-T33: a file is dragged out of the tree with the mouse, or put there from its menu, axe clean in theme ${theme}`, async ({
    page,
  }) => {
    await openTheme(page, theme, 'file-tree');
    const at = `section[data-bx-theme="${theme}"] [data-testid="file-tree-demo"]`;
    const demo = page.locator(at);
    const readme = demo.getByRole('treeitem', { name: 'README.md' });
    const box = demo.getByTestId('file-tree-drop');
    await expect(demo.getByRole('treeitem', { name: 'docs' })).not.toHaveAttribute('draggable');

    await readme.hover();
    await page.mouse.down();
    await box.hover();
    await box.hover();
    await expect(readme).toHaveCSS('outline-style', 'dashed');
    const picture = demo.locator('.bx-ft-picture');
    await expect(picture).toHaveText('README.md');
    expect((await picture.boundingBox())!.width).toBeGreaterThan(20);
    const results = await new AxeBuilder({ page })
      .include(at)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await page.mouse.up();
    await expect(box).toHaveText('dropped: /project/README.md');
    await expect(readme).toHaveCSS('outline-style', 'none');
    await expect(readme).toHaveAttribute('aria-selected', 'false');

    // The way without a mouse: the row's menu.
    await demo.getByRole('treeitem', { name: 'docs' }).press('ArrowRight');
    await demo.getByRole('treeitem', { name: 'guide.md' }).press('Shift+F10');
    await demo.getByRole('menuitem', { name: 'Put its path in the box' }).press('Enter');
    await expect(box).toHaveText('dropped: /project/docs/guide.md');
  });
