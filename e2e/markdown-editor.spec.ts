import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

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

test.describe('bx-markdown-editor (F-067-T02)', () => {
  test('typed by keyboard into a labelled text area, rendered in the preview, raw HTML shown as text; axe', async ({
    page,
  }) => {
    await openTheme(page, 'base');
    const editor = page
      .locator('section[data-bx-theme="base"] [data-testid="markdown-editor"]')
      .first();
    const preview = editor.getByRole('region', { name: 'Preview' });
    await expect(preview.getByRole('heading', { name: 'Enclosure', level: 3 })).toBeVisible();
    await expect(preview.getByRole('link', { name: 'hinge sheet' })).toHaveAttribute(
      'href',
      'https://parts.example/hinge',
    );

    const notes = editor.getByRole('textbox', { name: 'Build notes' });
    await notes.focus();
    await expect(notes).toBeFocused();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('## Wiring\n<img src=x onerror="window.hit=1"> **red** to VCC\n');
    await expect(preview.getByRole('heading', { name: 'Wiring', level: 4 })).toBeVisible();
    await expect(preview.locator('strong')).toHaveText('red');
    await expect(preview.locator('img')).toHaveCount(0);
    await expect(preview).toContainText('<img src=x onerror="window.hit=1">');
    expect(await page.evaluate(() => (window as { hit?: number }).hit)).toBeUndefined();

    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.press('Delete');
    await expect(preview).toContainText('Nothing to preview yet');

    expect(
      await axe(page, 'section[data-bx-theme="base"] [data-testid="markdown-editor"]'),
    ).toEqual([]);
  });

  // B-084-T22: one test and one page per theme; base is checked above, after the edits.
  for (const theme of LAYOUT_THEMES.filter((t) => t !== 'base'))
    test(`axe passes in ${theme}`, async ({ page }) => {
      await openTheme(page, theme);
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="markdown-editor"]`),
      ).toEqual([]);
    });

  for (const theme of LAYOUT_THEMES)
    test(`axe passes in ${theme}, light and dark`, async ({ page }) => {
      await openTheme(page, 'variant');
      await page.selectOption('#variant-theme', theme);
      for (const mode of ['light', 'dark']) {
        await page.selectOption('#variant-mode', mode);
        expect(
          await axe(page, '[data-testid="variant-preview"] [data-testid="markdown-editor"]'),
          mode,
        ).toEqual([]);
      }
    });

  test('fits a 320 px phone: the preview goes below the text area', async ({ page }) => {
    await openTheme(page, 'base');
    await page.setViewportSize({ width: 320, height: 800 });
    const editor = page.locator('[data-testid="markdown-editor"]').first();
    await editor.scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const area = await editor.locator('textarea').boundingBox();
    const preview = await editor.getByRole('region', { name: 'Preview' }).boundingBox();
    expect(preview!.y).toBeGreaterThan(area!.y + area!.height);
  });
});
