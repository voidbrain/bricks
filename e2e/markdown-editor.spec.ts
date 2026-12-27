import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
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
    await openTheme(page, 'base', 'markdown-editor');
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
      await openTheme(page, theme, 'markdown-editor');
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="markdown-editor"]`),
      ).toEqual([]);
    });

  for (const theme of LAYOUT_THEMES)
    test(`axe passes in ${theme}, light and dark`, async ({ page }) => {
      await openTheme(page, 'variant', 'markdown-editor');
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
    await openTheme(page, 'base', 'markdown-editor');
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

  // B-131: the field was as tall as the preview, with its box at the lower end.
  for (const theme of LAYOUT_THEMES)
    test(`long notes: the box stands under its label and stays in reach along the preview, in ${theme}`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'markdown-editor');
      await page.setViewportSize({ width: 1200, height: 800 });
      const editor = page
        .locator(`section[data-bx-theme="${theme}"] [data-testid="markdown-editor"]`)
        .first();
      // The page's own width of the editor, where the preview stands beside the box.
      await editor.evaluate((el) => {
        (el as HTMLElement).style.maxInlineSize = 'none';
        (el as HTMLElement).style.inlineSize = '1000px';
      });
      const notes = editor.getByRole('textbox', { name: 'Build notes' });
      await notes.fill(Array.from({ length: 100 }, (_, i) => `- invented part ${i}`).join('\n'));
      const preview = editor.getByRole('region', { name: 'Preview' });
      const label = editor.locator('.bx-form-field-text');
      const box = async (of: Locator) => (await of.boundingBox())!;
      const [l, b, p] = [await box(label), await box(notes), await box(preview)];
      expect(p.x, 'the preview is beside the box').toBeGreaterThan(b.x + b.width - 1);
      expect(p.height).toBeGreaterThan(1500);
      expect(b.y - (l.y + l.height), 'the box right under its label').toBeLessThan(24);

      // Scrolled halfway down the preview, the whole box is still in view.
      await preview.evaluate((el) => {
        const r = el.getBoundingClientRect();
        window.scrollBy({ top: r.top + r.height / 2 - 400, behavior: 'instant' });
      });
      await expect(notes).toBeInViewport({ ratio: 1 });
      // At the end it goes away with the preview, and covers nothing after it.
      const [last, end] = [await box(notes), await box(preview)];
      expect(last.y + last.height).toBeLessThanOrEqual(end.y + end.height + 1);
    });

  // B-131, review: one column, so the box scrolls away with its label and covers none of the preview.
  for (const theme of LAYOUT_THEMES)
    test(`long notes at 390 px: the box does not stay over the preview, in ${theme}`, async ({
      page,
    }) => {
      await openTheme(page, theme, 'markdown-editor');
      await page.setViewportSize({ width: 390, height: 800 });
      const editor = page
        .locator(`section[data-bx-theme="${theme}"] [data-testid="markdown-editor"]`)
        .first();
      const notes = editor.getByRole('textbox', { name: 'Build notes' });
      await notes.fill(Array.from({ length: 100 }, (_, i) => `- invented part ${i}`).join('\n'));
      const preview = editor.getByRole('region', { name: 'Preview' });
      const gap = async () => {
        const [b, p] = [(await notes.boundingBox())!, (await preview.boundingBox())!];
        return p.y - (b.y + b.height);
      };
      const before = await gap();
      expect(before).toBeGreaterThan(0);
      await preview.evaluate((el) => {
        const r = el.getBoundingClientRect();
        window.scrollBy({ top: r.top + r.height / 2 - 400, behavior: 'instant' });
      });
      await expect(notes).not.toBeInViewport();
      expect(Math.abs((await gap()) - before), 'the box moved').toBeLessThan(1);
    });

  test('F-067-T06: a Markdown table draws as a real table, scrolls on its own when wide and is reached by keyboard; axe', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'markdown-editor');
    await page.setViewportSize({ width: 390, height: 800 });
    const editor = page
      .locator('section[data-bx-theme="base"] [data-testid="markdown-editor"]')
      .first();
    const preview = editor.getByRole('region', { name: 'Preview' });
    await expect(preview.getByRole('table')).toBeVisible();
    await expect(preview.getByRole('columnheader', { name: 'Part' })).toBeVisible();

    const notes = editor.getByRole('textbox', { name: 'Build notes' });
    await notes.fill(
      [
        '| Component | Material | Specification | Supplier | Tolerance | Notes |',
        '| :--- | :---: | --- | --- | ---: | ---: |',
        '| **Bracket** | `PETG` | 40mm_reinforced_mount | [Parts](https://parts.example/bracket) | 0.2 mm | 12 |',
      ].join('\n'),
    );
    const wrap = preview.locator('.bx-markdown-editor-table');
    await expect(wrap).toHaveAttribute('role', 'region');
    await expect(wrap).toHaveAttribute('tabindex', '0');
    await expect(wrap).toHaveAccessibleName(
      'Component, Material, Specification, Supplier, Tolerance, Notes',
    );
    const box = await wrap.evaluate((el) => ({
      scroll: el.scrollWidth,
      client: el.clientWidth,
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect(box.scroll).toBeGreaterThan(box.client);
    expect(box.page).toBeLessThanOrEqual(0);

    await notes.focus();
    await page.keyboard.press('Tab');
    await expect(wrap).toBeFocused();
    expect(await wrap.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
    expect(
      await axe(page, 'section[data-bx-theme="base"] [data-testid="markdown-editor"]'),
    ).toEqual([]);
  });
});
