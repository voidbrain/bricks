import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

test.describe('bx-popover inside the screen (B-133)', () => {
  for (const width of [390, 320])
    test(`toolbar overflow at the start and end edges stays in view at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await openTheme(page, 'base', 'toolbar');
      const demo = page.getByTestId('toolbar-overflow-edges');
      await demo.scrollIntoViewIfNeeded();
      await demo.evaluate((el) => el.scrollIntoView({ block: 'center' }));

      for (const [name, side] of [
        ['More tools at start', 'start'],
        ['More tools at end', 'end'],
      ] as const) {
        const button = demo.getByRole('button', { name });
        const btnBox = (await button.boundingBox())!;
        if (side === 'start') expect(btnBox.x).toBeLessThan(width / 4);
        else expect(btnBox.x + btnBox.width).toBeGreaterThan((width * 3) / 4);

        await button.click();
        const panel = demo.getByRole('group', { name });
        await expect(panel).toBeVisible();
        await expect(panel).toBeInViewport({ ratio: 1 });
        const panelBox = (await panel.boundingBox())!;
        expect(panelBox.x).toBeGreaterThanOrEqual(0);
        expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(width);

        const first = panel.getByRole('button', { name: 'Stack all' });
        await expect(first).toBeInViewport({ ratio: 1 });
        const firstBox = (await first.boundingBox())!;
        expect(firstBox.x).toBeGreaterThanOrEqual(0);
        expect(firstBox.x + firstBox.width).toBeLessThanOrEqual(width);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);

        await first.focus();
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
        await expect(button).toBeFocused();
      }
    });

  test('a resize while open keeps the panel inside the screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openTheme(page, 'base', 'toolbar');
    const demo = page.getByTestId('toolbar-overflow-edges');
    await demo.scrollIntoViewIfNeeded();
    await demo.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await demo.getByRole('button', { name: 'More tools at start' }).click();
    const panel = demo.getByRole('group', { name: 'More tools at start' });
    await expect(panel).toBeVisible();

    await page.setViewportSize({ width: 320, height: 844 });
    await demo.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await expect(panel).toBeInViewport({ ratio: 1 });
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  for (const theme of LAYOUT_THEMES)
    test(`axe on the open overflow popovers in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openTheme(page, theme, 'toolbar');
      const demo = page.getByTestId('toolbar-overflow-edges');
      await demo.scrollIntoViewIfNeeded();
      await demo.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      for (const name of ['More tools at start', 'More tools at end']) {
        const button = demo.getByRole('button', { name });
        await button.click();
        const panel = demo.getByRole('group', { name });
        await expect(panel).toBeVisible();
        await expect(panel).toBeInViewport({ ratio: 1 });
        const results = await new AxeBuilder({ page })
          .include('[data-testid="toolbar-overflow-edges"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
      }
    });
});
