import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { MODES, THEMES, VARIANT_THEMES } from '../projects/bricks/themes/themes';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

async function expectAxeClean(page: Page, scope: string, context: string) {
  const results = await new AxeBuilder({ page })
    .include(scope)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(
    results.violations.map((v) => v.id),
    context,
  ).toEqual([]);
}

test('F-094-T04: bx-segmented is one tab stop, arrow keys choose and skip a disabled option, the chosen one has a bar, sm matches bx-button, axe clean in every theme', async ({
  page,
}) => {
  for (const theme of THEMES) {
    await openTheme(page, theme, 'segmented');
    const scope = `section[data-bx-theme="${theme}"] [data-testid="segmented-demo"]`;
    const demo = page.locator(scope);
    const mode = demo.getByRole('radiogroup', { name: 'Fan mode' });
    const auto = mode.getByRole('radio', { name: 'Auto' });
    const manual = mode.getByRole('radio', { name: 'Manual' });
    await expect(auto, theme).toBeChecked();
    await expect(mode.getByRole('radio', { name: 'Boost' })).toBeDisabled();

    await auto.focus();
    await page.keyboard.press('ArrowRight');
    await expect(manual, theme).toBeFocused();
    await expect(demo.getByTestId('segmented-value')).toHaveText('Fan mode: manual');
    // Boost, the disabled option between Manual and Off, is passed over.
    await page.keyboard.press('ArrowRight');
    await expect(mode.getByRole('radio', { name: 'Off' }), theme).toBeChecked();
    await page.keyboard.press('ArrowLeft');
    await expect(manual, theme).toBeChecked();

    // One Tab leaves the group: the next stop is the next group's chosen option.
    await page.keyboard.press('Tab');
    const range = demo.getByRole('radiogroup', { name: 'Chart range' });
    await expect(range.getByRole('radio', { name: '7 days' }), theme).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(manual, theme).toBeFocused();

    // The chosen option is told by a bar under its words, not only by its colour.
    const bar = (name: string) =>
      mode
        .locator('label')
        .filter({ hasText: name })
        .evaluate((el) => getComputedStyle(el, '::after').borderBlockEndWidth);
    expect(await bar('Manual'), theme).toBe('2px');
    expect(await bar('Auto'), theme).not.toBe('2px');

    const small = (await range.boundingBox())!;
    const button = (await demo.locator('bx-button button').boundingBox())!;
    expect(Math.round(small.height), theme).toBe(Math.round(button.height));
    for (const option of await range.locator('label').all()) {
      const box = (await option.boundingBox())!;
      expect(box.height, theme).toBeGreaterThanOrEqual(24);
      expect(box.width, theme).toBeGreaterThanOrEqual(24);
    }
    await expectAxeClean(page, scope, theme);
  }
});

test('F-094-T04: bx-segmented passes axe in every theme and mode', async ({ page }) => {
  await openTheme(page, 'variant', 'segmented');
  const preview = page.locator('[data-testid="variant-preview"]');
  await expect(preview.getByTestId('segmented-demo')).toBeVisible();
  for (const theme of VARIANT_THEMES) {
    for (const mode of MODES) {
      await page.selectOption('#variant-theme', theme);
      await page.selectOption('#variant-mode', mode);
      await expect(preview).toHaveAttribute('data-bx-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-mode', mode);
      await expectAxeClean(
        page,
        '[data-testid="variant-preview"] [data-testid="segmented-demo"]',
        `${theme}·${mode}`,
      );
    }
  }
});

test('F-094-T04: options that do not fit wrap inside the control at 320 px, never the page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const theme of LAYOUT_THEMES) {
    await openTheme(page, theme, 'segmented');
    const scope = `section[data-bx-theme="${theme}"] [data-testid="segmented-demo"]`;
    const group = page.locator(scope).getByRole('radiogroup', { name: 'After the check' });
    const frame = (await group.boundingBox())!;
    const tops = new Set<number>();
    for (const option of await group.locator('label').all()) {
      const box = (await option.boundingBox())!;
      tops.add(Math.round(box.y));
      expect(box.x, theme).toBeGreaterThanOrEqual(frame.x - 0.5);
      expect(box.x + box.width, theme).toBeLessThanOrEqual(frame.x + frame.width + 0.5);
    }
    expect(tops.size, `${theme}: the options take more than one line`).toBeGreaterThan(1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, theme).toBeLessThanOrEqual(0);
    await expectAxeClean(page, scope, `${theme} 320px`);
  }
});
