import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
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

test.describe('bx-file-button (F-094-T06)', () => {
  const demo = (page: Page, theme: string) =>
    page.locator(`section[data-bx-theme="${theme}"] [data-testid="file-button"]`);

  test('picks by key, counts repeats, keeps focus, refuses bad files; axe', async ({ page }) => {
    await openTheme(page, 'base', 'file-button');
    const base = demo(page, 'base');
    const picked = base.getByTestId('file-button-picked');
    const importBtn = base.getByRole('button', { name: 'Import track', exact: true });
    const logsBtn = base.getByRole('button', { name: 'Load logs', exact: true });
    const replaceBtn = base.getByRole('button', { name: 'Replace config', exact: true });
    const defaultBtn = base.getByRole('button', { name: 'Choose file', exact: true });
    const lgBtn = base.getByRole('button', { name: 'Open file (lg)', exact: true });
    const offBtn = base.getByRole('button', { name: 'Disabled', exact: true });

    await expect(importBtn).toHaveAttribute('data-variant', 'primary');
    await expect(importBtn).toHaveAttribute('data-size', 'sm');
    await expect(logsBtn).toHaveAttribute('data-variant', 'ghost');
    await expect(replaceBtn).toHaveAttribute('data-variant', 'danger');
    await expect(defaultBtn).toHaveAttribute('data-variant', 'secondary');
    await expect(defaultBtn).toHaveAttribute('data-size', 'md');
    await expect(lgBtn).toHaveAttribute('data-size', 'lg');
    await expect(offBtn).toBeDisabled();

    // Listen first: the interception starts before the key, or the native picker opens unseen.
    const firstOpened = page.waitForEvent('filechooser');
    await importBtn.focus();
    await page.keyboard.press('Enter');
    const first = await firstOpened;
    expect(first.isMultiple()).toBe(false);
    await first.setFiles({
      name: 'track.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    });
    await expect(picked).toHaveText('Picked (1): track.json');
    await expect(importBtn).toBeFocused();

    // Picking the same file twice in a row counts twice, and focus stays on the button.
    const secondOpened = page.waitForEvent('filechooser');
    await page.keyboard.press(' ');
    const second = await secondOpened;
    await second.setFiles({
      name: 'track.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    });
    await expect(picked).toHaveText('Picked (2): track.json');
    await expect(importBtn).toBeFocused();

    // Refuses a wrong type and a file over the limit with bx-file-drop's words, keeping focus.
    const wrongOpened = page.waitForEvent('filechooser');
    await importBtn.click();
    const wrong = await wrongOpened;
    await wrong.setFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('invented'),
    });
    await expect(base.getByRole('alert').first().getByRole('listitem')).toHaveText([
      'notes.txt: not an accepted type',
    ]);
    await expect(picked).toHaveText('Picked (2): track.json');
    await expect(importBtn).toBeFocused();

    const largeOpened = page.waitForEvent('filechooser');
    await importBtn.click();
    const large = await largeOpened;
    await large.setFiles({
      name: 'huge.json',
      mimeType: 'application/json',
      buffer: Buffer.alloc(1_048_577),
    });
    await expect(base.getByRole('alert').first().getByRole('listitem')).toHaveText([
      'huge.json: larger than the limit',
    ]);
    await expect(importBtn).toBeFocused();

    // Multiple files when `multiple` is on.
    const multiOpened = page.waitForEvent('filechooser');
    await logsBtn.focus();
    await page.keyboard.press('Enter');
    const multi = await multiOpened;
    expect(multi.isMultiple()).toBe(true);
    await multi.setFiles([
      { name: 'run-1.bbl', mimeType: 'application/octet-stream', buffer: Buffer.from('a') },
      { name: 'run-2.bfl', mimeType: 'application/octet-stream', buffer: Buffer.from('b') },
    ]);
    await expect(picked).toHaveText('Picked (3): run-1.bbl, run-2.bfl');
    await expect(logsBtn).toBeFocused();

    expect(await axe(page, 'section[data-bx-theme="base"] [data-testid="file-button"]')).toEqual(
      [],
    );
  });

  for (const theme of THEMES)
    test(`axe passes in ${theme}, light and dark`, async ({ page }) => {
      await openTheme(page, 'variant', 'file-button');
      await page.selectOption('#variant-theme', theme);
      const preview = page.locator('[data-testid="variant-preview"] [data-testid="file-button"]');
      for (const mode of ['light', 'dark']) {
        await page.selectOption('#variant-mode', mode);
        // A refusal shown, so its --bx-danger text is checked too.
        const chooserOpened = page.waitForEvent('filechooser');
        await preview.getByRole('button', { name: 'Import track', exact: true }).click();
        const chooser = await chooserOpened;
        await chooser.setFiles({
          name: 'notes.txt',
          mimeType: 'text/plain',
          buffer: Buffer.from('invented'),
        });
        await expect(preview.getByRole('alert').first().getByRole('listitem')).toHaveText([
          'notes.txt: not an accepted type',
        ]);
        expect(
          await axe(page, '[data-testid="variant-preview"] [data-testid="file-button"]'),
          `${theme} ${mode}`,
        ).toEqual([]);
      }
    });

  test('fits a 320 px phone', async ({ page }) => {
    await openTheme(page, 'base', 'file-button');
    await page.setViewportSize({ width: 320, height: 800 });
    const sample = page.locator('[data-testid="file-button"]').first();
    await sample.scrollIntoViewIfNeeded();
    const chooserOpened = page.waitForEvent('filechooser');
    await sample.getByRole('button', { name: 'Import track', exact: true }).click();
    const chooser = await chooserOpened;
    await chooser.setFiles({
      name: 'very-long-invented-flight-log-recording-name.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('invented'),
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
