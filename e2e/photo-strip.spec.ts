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

/** A 1×1 PNG, invented. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

test.describe('bx-photo-strip (F-063-T01)', () => {
  test('adds photos from the keyboard picker, removes one by key with focus kept in the strip; axe', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'photo-strip');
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

    expect(await axe(page, 'section[data-bx-theme="base"] [data-testid="photo-strip"]')).toEqual(
      [],
    );
  });

  test('shows busy and error; axe', async ({ page }) => {
    await openTheme(page, 'eva', 'photo-strip');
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

    expect(await axe(page, 'section[data-bx-theme="eva"] [data-testid="photo-strip"]')).toEqual([]);
  });

  // B-084-T22: one test and one page per theme; base and eva are checked above, after the edits and busy.
  for (const theme of LAYOUT_THEMES.filter((t) => t !== 'base' && t !== 'eva'))
    test(`axe passes in ${theme}`, async ({ page }) => {
      await openTheme(page, theme, 'photo-strip');
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="photo-strip"]`),
      ).toEqual([]);
    });

  for (const theme of LAYOUT_THEMES)
    test(`axe passes in ${theme}, light and dark`, async ({ page }) => {
      await openTheme(page, 'variant', 'photo-strip');
      await page.selectOption('#variant-theme', theme);
      for (const mode of ['light', 'dark']) {
        await page.selectOption('#variant-mode', mode);
        expect(
          await axe(page, '[data-testid="variant-preview"] [data-testid="photo-strip"]'),
          mode,
        ).toEqual([]);
      }
    });

  test('fits a 320 px phone', async ({ page }) => {
    await openTheme(page, 'base', 'photo-strip');
    await page.setViewportSize({ width: 320, height: 800 });
    await page.locator('[data-testid="photo-strip"]').first().scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
