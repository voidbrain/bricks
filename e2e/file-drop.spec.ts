import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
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

/** Drops invented files on a zone with a real DataTransfer, after a dragover. */
async function drop(zone: Locator, names: string[]): Promise<void> {
  await zone.evaluate((el, files) => {
    const data = new DataTransfer();
    for (const name of files) data.items.add(new File(['solid part'], name));
    el.dispatchEvent(
      new DragEvent('dragover', { dataTransfer: data, bubbles: true, cancelable: true }),
    );
    el.dispatchEvent(
      new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }),
    );
  }, names);
}

test.describe('bx-file-drop (F-043-T01)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
  });

  test('the picker opens from the keyboard, refuses a wrong type and a large file with a reason, takes a drop; axe in every theme', async ({
    page,
  }) => {
    const demo = (theme: string) =>
      page.locator(`section[data-bx-theme="${theme}"] [data-testid="file-drop"]`);
    const taken = (theme: string) => demo(theme).locator('p.hint');

    const base = demo('base');
    // Listen first: the interception starts before the key, or the native picker opens unseen.
    const chooserOpened = page.waitForEvent('filechooser');
    await base.getByRole('button', { name: 'Choose files', exact: true }).focus();
    await page.keyboard.press('Enter');
    const chooser = await chooserOpened;
    expect(chooser.isMultiple()).toBe(true);
    await chooser.setFiles([
      { name: 'bracket.stl', mimeType: 'application/octet-stream', buffer: Buffer.from('solid') },
      { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('invented') },
      { name: 'huge.glb', mimeType: 'model/gltf-binary', buffer: Buffer.alloc(1_048_577) },
    ]);
    await expect(taken('base')).toHaveText('Taken: bracket.stl');
    await expect(base.getByRole('alert').getByRole('listitem')).toHaveText([
      'notes.txt: not an accepted type',
      'huge.glb: larger than the limit',
    ]);

    const plain = demo('plain');
    // Listen first: the interception starts before the key, or the native picker opens unseen.
    const againOpened = page.waitForEvent('filechooser');
    await plain.getByRole('button', { name: 'Choose files', exact: true }).focus();
    await page.keyboard.press(' ');
    const again = await againOpened;
    await again.setFiles({ name: 'PLATE.3MF', mimeType: '', buffer: Buffer.from('zip') });
    await expect(taken('plain')).toHaveText('Taken: PLATE.3MF');

    const zone = demo('simple').locator('.bx-file-drop').first();
    await zone.evaluate((el) =>
      el.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true })),
    );
    await expect(zone).toHaveClass(/bx-dragging/);
    await drop(zone, ['rover.glb', 'photo.png']);
    await expect(zone).not.toHaveClass(/bx-dragging/);
    await expect(taken('simple')).toHaveText('Taken: rover.glb');
    await expect(demo('simple').getByRole('alert').first()).toHaveText(
      'photo.png: not an accepted type',
    );

    const off = demo('eva').getByRole('button', { name: 'Choose files (disabled)' });
    await expect(off).toHaveAttribute('aria-disabled', 'true');
    await drop(demo('eva').locator('.bx-file-drop').nth(1), ['part.stl']);
    await expect(taken('eva')).toHaveText('Taken: rover.glb');

    for (const theme of LAYOUT_THEMES)
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="file-drop"]`),
        theme,
      ).toEqual([]);
  });

  test('axe passes in every theme, light and dark', async ({ page }) => {
    // Eight axe runs: about 16 s locally, so CI's 90 s budget (B-073-T02), as the catalogue's every-theme groups.
    test.setTimeout(process.env['CI'] ? 120_000 : 90_000); // B-073-T03
    // The variant preview alone (B-084-T02): on the whole page, with each section its own lazy component (B-020), the
    // eight runs passed CI's 120 s once; the samples checked are the same.
    await page.goto('/?theme=variant');
    for (const theme of LAYOUT_THEMES)
      for (const mode of ['light', 'dark']) {
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        // A refusal shown, so its --bx-danger text is checked too.
        await drop(
          page
            .locator('[data-testid="variant-preview"] [data-testid="file-drop"] .bx-file-drop')
            .first(),
          ['notes.txt'],
        );
        expect(
          await axe(page, '[data-testid="variant-preview"] [data-testid="file-drop"]'),
          `${theme}·${mode}`,
        ).toEqual([]);
      }
  });

  test('fits a 320 px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const zone = page.locator('[data-testid="file-drop"] .bx-file-drop').first();
    await zone.scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
