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

/** A paste as a spreadsheet's copy gives it: tab-separated text on the clipboard event. */
async function paste(cell: Locator, text: string): Promise<void> {
  await cell.evaluate((el, t) => {
    const data = new DataTransfer();
    data.setData('text/plain', t);
    el.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  }, text);
}

test.describe('bx-edit-table (F-067-T01)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
  });

  test('edits, adds and removes rows by keyboard, pastes spreadsheet rows and names a bad cell; axe in every theme', async ({
    page,
  }) => {
    const table = page.locator('section[data-bx-theme="base"] [data-testid="edit-table"]').first();
    const part = (n: number) => table.getByRole('textbox', { name: `Part, row ${n}`, exact: true });
    await expect(table.getByRole('table', { name: 'Bill of materials' })).toBeVisible();
    await expect(table.getByRole('row')).toHaveCount(3);

    await part(1).focus();
    await page.keyboard.press('ArrowDown');
    await expect(part(2)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(table.getByRole('spinbutton', { name: 'Quantity, row 2' })).toBeFocused();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('12');
    await page.keyboard.press('Shift+Enter');
    await expect(table.getByRole('spinbutton', { name: 'Quantity, row 1' })).toBeFocused();
    await expect(table.getByRole('spinbutton', { name: 'Quantity, row 2' })).toHaveValue('12');

    await table.getByRole('button', { name: 'Add row' }).focus();
    await page.keyboard.press('Enter');
    await expect(part(3)).toBeFocused();
    await page.keyboard.type('Gasket');
    await expect(table.getByText('Rows: 3')).toBeVisible();

    await paste(
      part(3),
      'Part\tQuantity\tSource\tPrinted\nSpring\t4\t\tno\nFoot\t1,5\thttps://parts.example/foot\tyes\n',
    );
    await expect(table.getByRole('row')).toHaveCount(6);
    await expect(part(5)).toHaveValue('Foot');
    await expect(table.getByRole('checkbox', { name: 'Printed, row 5' })).toBeChecked();
    await expect(table.getByRole('status')).toHaveText('2 rows pasted');

    await paste(part(1), 'Bad\tfour\tftp://x\tmaybe');
    await expect(table.getByRole('row')).toHaveCount(6);
    await expect(table.getByRole('alert')).toContainText('Row 1, Quantity: not a number');
    await expect(table.getByRole('alert')).toContainText(
      'Row 1, Source: not an http or https link',
    );

    await table.getByRole('button', { name: 'Remove row 5' }).focus();
    await page.keyboard.press('Enter');
    await expect(table.getByRole('row')).toHaveCount(5);
    await expect(table.getByRole('button', { name: 'Remove row 4' })).toBeFocused();

    for (const theme of LAYOUT_THEMES)
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="edit-table"]`),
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
          await axe(page, '[data-testid="variant-preview"] [data-testid="edit-table"]'),
          `${theme}·${mode}`,
        ).toEqual([]);
      }
  });

  test('fits a 320 px phone: the table scrolls inside its box', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.locator('[data-testid="edit-table"]').first().scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
