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
  const demo = (page: Page, theme: string) =>
    page.locator(`section[data-bx-theme="${theme}"] [data-testid="file-drop"]`);

  test('the picker opens from the keyboard, refuses a wrong type and a large file with a reason; axe', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'file-drop');
    const base = demo(page, 'base');
    const taken = base.locator('p.hint');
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
    await expect(taken).toHaveText('Taken: bracket.stl');
    await expect(base.getByRole('alert').getByRole('listitem')).toHaveText([
      'notes.txt: not an accepted type',
      'huge.glb: larger than the limit',
    ]);

    // Listen first: the interception starts before the key, or the native picker opens unseen.
    const againOpened = page.waitForEvent('filechooser');
    await base.getByRole('button', { name: 'Choose files', exact: true }).focus();
    await page.keyboard.press(' ');
    const again = await againOpened;
    await again.setFiles({ name: 'PLATE.3MF', mimeType: '', buffer: Buffer.from('zip') });
    await expect(taken).toHaveText('Taken: PLATE.3MF');

    expect(await axe(page, 'section[data-bx-theme="base"] [data-testid="file-drop"]')).toEqual([]);
  });

  test('takes a drop, refuses a wrong type in it; axe', async ({ page }) => {
    await openTheme(page, 'simple', 'file-drop');
    const sample = demo(page, 'simple');
    const zone = sample.locator('.bx-file-drop').first();
    await zone.evaluate((el) =>
      el.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true })),
    );
    await expect(zone).toHaveClass(/bx-dragging/);
    await drop(zone, ['rover.glb', 'photo.png']);
    await expect(zone).not.toHaveClass(/bx-dragging/);
    await expect(sample.locator('p.hint')).toHaveText('Taken: rover.glb');
    await expect(sample.getByRole('alert').first()).toHaveText('photo.png: not an accepted type');

    expect(await axe(page, 'section[data-bx-theme="simple"] [data-testid="file-drop"]')).toEqual(
      [],
    );
  });

  test('a disabled zone takes nothing; axe', async ({ page }) => {
    await openTheme(page, 'eva', 'file-drop');
    const sample = demo(page, 'eva');
    await drop(sample.locator('.bx-file-drop').first(), ['rover.glb']);
    await expect(sample.locator('p.hint')).toHaveText('Taken: rover.glb');
    const off = sample.getByRole('button', { name: 'Choose files (disabled)' });
    await expect(off).toHaveAttribute('aria-disabled', 'true');
    await drop(sample.locator('.bx-file-drop').nth(1), ['part.stl']);
    await expect(sample.locator('p.hint')).toHaveText('Taken: rover.glb');

    expect(await axe(page, 'section[data-bx-theme="eva"] [data-testid="file-drop"]')).toEqual([]);
  });

  // B-084-T22: one test and one page per theme; the others are checked above, after a drop or a refusal.
  for (const theme of LAYOUT_THEMES.filter((t) => !['base', 'simple', 'eva'].includes(t)))
    test(`axe passes in ${theme}`, async ({ page }) => {
      await openTheme(page, theme, 'file-drop');
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="file-drop"]`),
      ).toEqual([]);
    });

  for (const theme of LAYOUT_THEMES)
    test(`axe passes in ${theme}, light and dark`, async ({ page }) => {
      await openTheme(page, 'variant', 'file-drop');
      await page.selectOption('#variant-theme', theme);
      for (const mode of ['light', 'dark']) {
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
          mode,
        ).toEqual([]);
      }
    });

  test('fits a 320 px phone', async ({ page }) => {
    await openTheme(page, 'base', 'file-drop');
    await page.setViewportSize({ width: 320, height: 800 });
    const zone = page.locator('[data-testid="file-drop"] .bx-file-drop').first();
    await zone.scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
