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
  test('edits, adds and removes rows by keyboard, pastes spreadsheet rows and names a bad cell; axe', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'editable-table');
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

    expect(await axe(page, 'section[data-bx-theme="base"] [data-testid="edit-table"]')).toEqual([]);
  });

  // B-084-T22: one test and one page per theme; base is checked above, after the edits.
  for (const theme of LAYOUT_THEMES.filter((t) => t !== 'base'))
    test(`axe passes in ${theme}`, async ({ page }) => {
      await openTheme(page, theme, 'editable-table');
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="edit-table"]`),
      ).toEqual([]);
    });

  for (const theme of LAYOUT_THEMES)
    test(`axe passes in ${theme}, light and dark`, async ({ page }) => {
      await openTheme(page, 'variant', 'editable-table');
      await page.selectOption('#variant-theme', theme);
      for (const mode of ['light', 'dark']) {
        await page.selectOption('#variant-mode', mode);
        expect(
          await axe(page, '[data-testid="variant-preview"] [data-testid="edit-table"]'),
          mode,
        ).toEqual([]);
      }
    });

  test('F-067-T04: text and link columns share the free width, number and yes/no columns stay narrow; a phone scrolls the table, not the page', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'editable-table');
    await page.setViewportSize({ width: 1440, height: 900 });
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="edit-table"]').first();
    // The catalogue gives a sample one narrow column; here it has a page's width, as in a host.
    await demo.evaluate((el) => (el.style.cssText = 'inline-size: 1360px; max-inline-size: none'));
    const link = 'https://parts.example/fasteners/bolts/m3x8-button-head-stainless';
    await demo.getByRole('textbox', { name: 'Source, row 1' }).fill(link);
    await demo.getByRole('spinbutton', { name: 'Quantity, row 1' }).fill('12345');
    const read = () =>
      demo.evaluate((el) => {
        const table = el.querySelector('table')!;
        const box = table.parentElement!;
        const cut = [...table.querySelectorAll<HTMLInputElement>('tbody tr:first-child input')];
        return {
          host: el.getBoundingClientRect().width,
          table: table.getBoundingClientRect().width,
          columns: [...table.querySelectorAll('th')].map((c) => c.getBoundingClientRect().width),
          cut: cut.filter((i) => i.scrollWidth > i.clientWidth).length,
          scrolls: box.scrollWidth > box.clientWidth,
          page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
    const wide = await read();
    expect(wide.host).toBeGreaterThan(1000);
    expect(Math.abs(wide.table - wide.host)).toBeLessThan(2);
    const [part, quantity, source, printed, remove] = wide.columns as [
      number,
      number,
      number,
      number,
      number,
    ];
    expect(Math.max(quantity, printed, remove)).toBeLessThan(120);
    expect(Math.min(part, source)).toBeGreaterThan(300);
    expect(Math.abs(part - source)).toBeLessThan(20);
    expect(wide.cut).toBe(0);
    await demo.evaluate((el) => el.removeAttribute('style'));
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const phone = await read();
      // A name or a link shows some 20 letters.
      expect(Math.min(phone.columns[0]!, phone.columns[2]!), `${width}`).toBeGreaterThan(190);
      expect(phone.scrolls, `${width}`).toBe(true);
      expect(phone.page, `${width}`).toBeLessThanOrEqual(0);
    }
  });

  test('fits a 320 px phone: the table scrolls inside its box', async ({ page }) => {
    await openTheme(page, 'base', 'editable-table');
    await page.setViewportSize({ width: 320, height: 800 });
    await page.locator('[data-testid="edit-table"]').first().scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('bx-edit-table choice column (F-067-T05)', () => {
  test('chooses values by keyboard, skips non-editable cells, pastes and names bad cells; axe', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'editable-table');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="edit-table-choice"]');
    const shelf = (n: number) =>
      demo.getByRole('combobox', { name: `Shelf, row ${n}`, exact: true });
    const made = (n: number) =>
      demo.getByRole('checkbox', { name: `Made in house, row ${n}`, exact: true });
    const values = demo.getByTestId('edit-table-choice-values');

    await expect(demo.getByRole('table', { name: 'Kit list' })).toBeVisible();
    await expect(demo.getByRole('row')).toHaveCount(4);
    await expect(shelf(1)).toHaveValue('north');
    await expect(shelf(3)).toHaveValue('');
    await expect(values).toHaveText('Shelves: north, empty, empty');

    // Row 2 is not editable: no disabled select, shows host text, announces not applicable.
    await expect(shelf(2)).toHaveCount(0);
    const naCell = demo.locator('tbody tr').nth(1).locator('td[data-type="choice"]');
    await expect(naCell.locator('select')).toHaveCount(0);
    await expect(naCell).toContainText('—');
    await expect(demo.getByRole('cell', { name: 'Not applicable' })).toHaveCount(1);

    // Tab reaches the select; Enter and Shift+Enter move between rows, skipping non-editable row 2.
    await made(1).focus();
    await page.keyboard.press('Tab');
    await expect(shelf(1)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(shelf(3)).toBeFocused();
    await page.keyboard.press('Shift+Enter');
    await expect(shelf(1)).toBeFocused();

    // Up and Down arrows stay on the select and do not move between rows.
    await page.keyboard.press('ArrowDown');
    await expect(shelf(1)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(shelf(1)).toBeFocused();
    await page.keyboard.press('Escape');

    // Tab on row 2 skips the non-editable cell and lands on Remove.
    await made(2).focus();
    await page.keyboard.press('Tab');
    await expect(demo.getByRole('button', { name: 'Remove row 2' })).toBeFocused();

    // Typing and choosing write the option's value into rows, never its label.
    await shelf(3).focus();
    await page.keyboard.press('s');
    await expect(shelf(3)).toHaveValue('south');
    await expect(values).toHaveText('Shelves: north, empty, south');
    await shelf(3).selectOption({ label: 'Spare bin' });
    await expect(shelf(3)).toHaveValue('spare');
    await expect(values).toHaveText('Shelves: north, empty, spare');

    // Paste matches value or label without regard to capitals, accepts empty, skips header.
    const item1 = demo.getByRole('textbox', { name: 'Item, row 1', exact: true });
    await paste(
      item1,
      'Item\tQuantity\tMade in house\tShelf\nClip\t6\tno\tNORTH\nGrommet\t2\tno\tsouth bay\nPlate\t1\tyes\t\n',
    );
    await expect(demo.getByRole('row')).toHaveCount(7);
    await expect(shelf(4)).toHaveValue('north');
    await expect(shelf(5)).toHaveValue('south');
    await expect(shelf(6)).toHaveCount(0);
    await expect(values).toHaveText('Shelves: north, empty, spare, north, south, empty');
    await expect(demo.getByRole('status')).toHaveText('3 rows pasted');

    // Unknown word and a value pasted into a non-editable cell are named in the alert; nothing added.
    await paste(item1, 'Loose pin\t1\tno\tattic\nCover\t1\tyes\tnorth');
    await expect(demo.getByRole('row')).toHaveCount(7);
    await expect(demo.getByRole('alert')).toContainText(
      'Row 1, Shelf: not one of the choices: attic',
    );
    await expect(demo.getByRole('alert')).toContainText('Row 2, Shelf: not applicable: north');

    expect(
      await axe(page, 'section[data-bx-theme="base"] [data-testid="edit-table-choice"]'),
    ).toEqual([]);
  });

  test('choice column stays as narrow as its longest option; at 390 and 320 px the select is at least 24 px high and only the table scrolls', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'editable-table');
    await page.setViewportSize({ width: 1440, height: 900 });
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="edit-table-choice"]');
    await demo.evaluate((el) => (el.style.cssText = 'inline-size: 1360px; max-inline-size: none'));
    const read = () =>
      demo.evaluate((el) => {
        const table = el.querySelector('table')!;
        const box = table.parentElement!;
        const select = table.querySelector<HTMLSelectElement>('select')!;
        const selectRect = select.getBoundingClientRect();
        select.style.inlineSize = 'auto';
        const naturalWidth = select.getBoundingClientRect().width;
        select.style.removeProperty('inline-size');
        return {
          host: el.getBoundingClientRect().width,
          table: table.getBoundingClientRect().width,
          columns: [...table.querySelectorAll('th')].map((c) => c.getBoundingClientRect().width),
          selectWidth: selectRect.width,
          selectHeight: selectRect.height,
          naturalWidth,
          scrolls: box.scrollWidth > box.clientWidth,
          page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
    const wide = await read();
    expect(wide.host).toBeGreaterThan(1000);
    expect(Math.abs(wide.table - wide.host)).toBeLessThan(2);
    const [item, , , shelf] = wide.columns as [number, number, number, number, number];
    expect(item).toBeGreaterThan(600);
    expect(shelf).toBeLessThan(180);
    expect(Math.abs(wide.selectWidth - wide.naturalWidth)).toBeLessThan(4);

    await demo.evaluate((el) => el.removeAttribute('style'));
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const phone = await read();
      expect(phone.selectHeight, `${width}`).toBeGreaterThanOrEqual(24);
      expect(phone.scrolls, `${width}`).toBe(true);
      expect(phone.page, `${width}`).toBeLessThanOrEqual(0);
    }
  });

  for (const theme of LAYOUT_THEMES.filter((t) => t !== 'base'))
    test(`axe passes in ${theme}`, async ({ page }) => {
      await openTheme(page, theme, 'editable-table');
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="edit-table-choice"]`),
      ).toEqual([]);
    });

  for (const theme of LAYOUT_THEMES)
    test(`axe passes in ${theme}, light and dark`, async ({ page }) => {
      await openTheme(page, 'variant', 'editable-table');
      await page.selectOption('#variant-theme', theme);
      for (const mode of ['light', 'dark']) {
        await page.selectOption('#variant-mode', mode);
        expect(
          await axe(page, '[data-testid="variant-preview"] [data-testid="edit-table-choice"]'),
          mode,
        ).toEqual([]);
      }
    });
});
