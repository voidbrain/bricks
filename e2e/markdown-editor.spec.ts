import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { LAYOUT_THEMES } from './layout-themes';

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
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
  });

  test('typed by keyboard into a labelled text area, rendered in the preview, raw HTML shown as text; axe in every theme', async ({
    page,
  }) => {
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

    for (const theme of LAYOUT_THEMES)
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="markdown-editor"]`),
        theme,
      ).toEqual([]);
  });

  test('axe passes in every theme, light and dark', async ({ page }) => {
    // Eight axe runs: about 16 s locally, so CI's 90 s budget (B-073-T02), as the catalogue's every-theme groups.
    test.setTimeout(process.env['CI'] ? 120_000 : 90_000); // B-073-T03
    // The variant preview alone (B-084-T02): on the whole page these eight runs pass CI's 120 s budget only some of
    // the time (edit-table and file-drop timed out on main and queue runs, 2026-12-17/19); the samples checked are the same.
    await page.goto('/?theme=variant');
    for (const theme of LAYOUT_THEMES)
      for (const mode of ['light', 'dark']) {
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        expect(
          await axe(page, '[data-testid="variant-preview"] [data-testid="markdown-editor"]'),
          `${theme}·${mode}`,
        ).toEqual([]);
      }
  });

  test('fits a 320 px phone: the preview goes below the text area', async ({ page }) => {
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
