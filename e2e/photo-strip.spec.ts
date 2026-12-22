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

/** A 1×1 PNG, invented. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

test.describe('bx-photo-strip (F-063-T01)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
  });

  test('adds photos from the keyboard picker, removes one by key with focus kept in the strip, shows busy and error; axe in every theme', async ({
    page,
  }) => {
    const strip = page
      .locator('section[data-bx-theme="base"] [data-testid="photo-strip"] bx-photo-strip')
      .first();
    await expect(strip.locator('li img')).toHaveCount(3);
    // Listen first: the interception starts before the key, or the native picker opens unseen.
    const chooserOpened = page.waitForEvent('filechooser');
    await strip.getByRole('button', { name: 'Add photos', exact: true }).focus();
    await page.keyboard.press('Enter');
    const chooser = await chooserOpened;
    expect(await chooser.element().getAttribute('accept')).toBe('image/*');
    await chooser.setFiles([
      { name: 'lake.png', mimeType: 'image/png', buffer: PNG },
      { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('invented') },
    ]);
    await expect(strip.locator('li img')).toHaveCount(4);
    await expect(strip.locator('li img').last()).toHaveAttribute('alt', 'lake.png');
    await expect
      .poll(() =>
        strip
          .locator('li img')
          .last()
          .evaluate((i: HTMLImageElement) => i.naturalWidth),
      )
      .toBe(1);
    await expect(strip.locator('bx-file-drop').getByRole('alert')).toHaveText(
      'notes.txt: not an accepted image type',
    );

    await strip.getByRole('button', { name: 'Remove Lantern Hill photo 2' }).focus();
    await page.keyboard.press('Enter');
    await expect(strip.locator('li img')).toHaveCount(3);
    await expect(strip.getByRole('button', { name: 'Remove Lantern Hill photo 3' })).toBeFocused();
    await page.keyboard.press('Space');
    await expect(strip.getByRole('button', { name: 'Remove lake.png' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(strip.getByRole('button', { name: 'Remove Lantern Hill photo 1' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(strip.locator('li img')).toHaveCount(0);
    await expect(strip.getByRole('button', { name: 'Add photos', exact: true })).toBeFocused();

    await page.reload();
    const busy = page
      .locator('section[data-bx-theme="eva"] [data-testid="photo-strip"] bx-photo-strip')
      .nth(1);
    await expect(busy.getByRole('status')).toHaveText('Uploading');
    await expect(
      busy.getByRole('alert').filter({ hasText: 'Could not remove the photo. Try again.' }),
    ).toHaveCount(1);
    await expect(busy.getByRole('button', { name: 'Remove Lantern Hill photo 1' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expect(busy.getByRole('button', { name: 'Add photos (busy)' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    for (const theme of LAYOUT_THEMES)
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="photo-strip"]`),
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
          await axe(page, '[data-testid="variant-preview"] [data-testid="photo-strip"]'),
          `${theme}·${mode}`,
        ).toEqual([]);
      }
  });

  test('fits a 320 px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.locator('[data-testid="photo-strip"]').first().scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
