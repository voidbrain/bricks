import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxEditTable,
  isLink,
  parsePastedRows,
  type EditChoiceOption,
  type EditColumn,
  type EditRow,
  type EditTableLabels,
} from './edit-table';

const COLUMNS: EditColumn[] = [
  { key: 'part', label: 'Part', type: 'text' },
  { key: 'qty', label: 'Quantity', type: 'number' },
  { key: 'url', label: 'Link', type: 'link' },
  { key: 'printed', label: 'Printed', type: 'yes-no' },
];

const ROWS: EditRow[] = [
  { part: 'Hinge', qty: 2, url: 'https://parts.example/hinge', printed: true },
  { part: 'Bolt M3', qty: 8, url: '', printed: false },
];

@Component({
  imports: [BxEditTable],
  template: `<bx-edit-table caption="Parts" [columns]="columns" [(rows)]="rows" [labels]="labels()" />`,
})
class Host {
  readonly columns = COLUMNS;
  readonly rows = signal<readonly EditRow[]>(ROWS);
  readonly labels = signal<Partial<EditTableLabels>>({});
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const cell = (r: number, c: number) =>
    el.querySelector<HTMLInputElement>(`[data-row="${r}"][data-col="${c}"]`)!;
  return { fixture, el, host: fixture.componentInstance, cell };
}

function paste(target: HTMLElement, text: string): ClipboardEvent {
  const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });
  target.dispatchEvent(event);
  return event;
}

describe('parsePastedRows (F-067-T01)', () => {
  it('reads tab-separated rows by column type, skips a header line, takes a decimal comma', () => {
    const text =
      'Part\tQuantity\tLink\tPrinted\r\nHinge\t2\thttps://parts.example/h\tyes\r\nNut\t1,5\t\tFALSE\r\nPin\r\n';
    expect(parsePastedRows(text, COLUMNS)).toEqual({
      rows: [
        { part: 'Hinge', qty: 2, url: 'https://parts.example/h', printed: true },
        { part: 'Nut', qty: 1.5, url: '', printed: false },
        { part: 'Pin', qty: null, url: '', printed: false },
      ],
      errors: [],
    });
  });

  it('names every bad cell with its row and column and returns no row', () => {
    const text = 'Hinge\ttwo\tjavascript:alert(1)\tmaybe\nOk\t1\nToo\t1\t\tno\textra';
    expect(parsePastedRows(text, COLUMNS)).toEqual({
      rows: [],
      errors: [
        'Row 1, Quantity: not a number',
        'Row 1, Link: not an http or https link',
        'Row 1, Printed: not yes or no',
        'Row 3: too many cells',
      ],
    });
  });

  it('speaks the host language and takes its yes and no words', () => {
    const it_: Partial<EditTableLabels> = {
      row: 'riga',
      notNumber: 'non è un numero',
      yes: 'sì',
      no: 'no',
    };
    expect(parsePastedRows('A\t1\t\tSì', COLUMNS, it_).rows[0]!['printed']).toBe(true);
    expect(parsePastedRows('A\tx', COLUMNS, it_).errors).toEqual([
      'Riga 1, Quantity: non è un numero',
    ]);
  });
});

describe('bx-edit-table (F-067-T01)', () => {
  it('draws a captioned table with a typed, named control per cell', async () => {
    const { el, cell } = await render();
    expect(el.querySelector('caption')?.textContent?.trim()).toBe('Parts');
    expect([...el.querySelectorAll('th')].map((t) => t.textContent?.trim())).toEqual([
      'Part',
      'Quantity',
      'Link',
      'Printed',
      'Remove',
    ]);
    expect(cell(0, 0).value).toBe('Hinge');
    expect(cell(0, 1).type).toBe('number');
    expect(cell(0, 2).type).toBe('url');
    expect(cell(0, 3).checked).toBe(true);
    expect(cell(1, 1).getAttribute('aria-label')).toBe('Quantity, row 2');
    expect(el.querySelector('[data-remove="1"] button')?.getAttribute('aria-label')).toBe(
      'Remove row 2',
    );
  });

  it('edits cells in place into the bound rows; a half-typed number keeps the last one', async () => {
    const { fixture, host, cell } = await render();
    cell(1, 0).value = 'Bolt M4';
    cell(1, 0).dispatchEvent(new Event('input'));
    cell(0, 1).value = '5';
    cell(0, 1).dispatchEvent(new Event('input'));
    cell(1, 3).click();
    cell(1, 2).value = 'not a link';
    cell(1, 2).dispatchEvent(new Event('input'));
    await fixture.whenStable();
    // #432 review: a typed value that is not an http or https link never reaches the rows.
    expect(host.rows()[1]).toEqual({ part: 'Bolt M4', qty: 8, url: '', printed: true });
    expect(host.rows()[0]!['qty']).toBe(5);
    expect(cell(1, 2).getAttribute('aria-invalid')).toBe('true');
    expect(cell(0, 2).getAttribute('aria-invalid')).toBeNull();
    cell(0, 1).value = '';
    cell(0, 1).dispatchEvent(new Event('input'));
    expect(host.rows()[0]!['qty']).toBeNull();
  });

  it('adds an empty row and focuses its first cell; removes one and moves focus to the next Remove', async () => {
    const { fixture, el, host, cell } = await render();
    el.querySelector<HTMLButtonElement>('.bx-edit-table-add button')!.click();
    await fixture.whenStable();
    expect(host.rows()[2]).toEqual({ part: '', qty: null, url: '', printed: false });
    expect(document.activeElement).toBe(cell(2, 0));
    el.querySelector<HTMLButtonElement>('[data-remove="0"] button')!.click();
    await fixture.whenStable();
    expect(host.rows().map((r) => r['part'])).toEqual(['Bolt M3', '']);
    expect(document.activeElement).toBe(el.querySelector('[data-remove="0"] button'));
    for (const _ of [1, 2]) {
      el.querySelector<HTMLButtonElement>('[data-remove="0"] button')!.click();
      await fixture.whenStable();
    }
    expect(host.rows()).toEqual([]);
    expect(document.activeElement).toBe(el.querySelector('.bx-edit-table-add button'));
  });

  it('moves between rows with the arrows and Enter, in the same column', async () => {
    const { cell } = await render();
    const key = (target: HTMLElement, key: string, shiftKey = false) => {
      const e = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
      target.dispatchEvent(e);
      return e;
    };
    // #432 review: arrows move from text cells; a number cell keeps them for stepping (tested below).
    cell(0, 0).focus();
    expect(key(cell(0, 0), 'ArrowDown').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(cell(1, 0));
    key(cell(1, 0), 'ArrowDown');
    expect(document.activeElement).toBe(cell(1, 0));
    cell(1, 1).focus();
    key(cell(1, 1), 'Enter', true);
    expect(document.activeElement).toBe(cell(0, 1));
    key(cell(0, 1), 'Enter');
    expect(document.activeElement).toBe(cell(1, 1));
    expect(key(cell(1, 1), 'ArrowLeft').defaultPrevented).toBe(false);
  });

  it('adds pasted spreadsheet rows at the end and says how many', async () => {
    const { fixture, el, host, cell } = await render();
    const event = paste(cell(0, 0), 'Spring\t4\t\tno\nWasher\t12\t\t1\n');
    await fixture.whenStable();
    expect(event.defaultPrevented).toBe(true);
    expect(host.rows().map((r) => r['part'])).toEqual(['Hinge', 'Bolt M3', 'Spring', 'Washer']);
    expect(el.querySelector('[role="status"]')?.textContent).toBe('2 rows pasted');
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe('');
  });

  it('refuses a paste with a bad cell, naming it in an alert, and leaves one-cell pastes to the cell', async () => {
    const { fixture, el, host, cell } = await render();
    paste(cell(0, 0), 'Spring\tfour\nWasher\t12');
    await fixture.whenStable();
    expect(host.rows()).toEqual(ROWS);
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Row 1, Quantity: not a number',
    );
    expect(paste(cell(0, 0), 'just text\n').defaultPrevented).toBe(false);
  });
});

describe('bx-edit-table review fixes (F-067-T01, #432 security review)', () => {
  it('leaves Up and Down to a number cell (native stepping); Enter still moves', async () => {
    const { cell } = await render();
    const key = (target: HTMLElement, key: string) => {
      const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      target.dispatchEvent(e);
      return e;
    };
    cell(0, 1).focus();
    expect(key(cell(0, 1), 'ArrowDown').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(cell(0, 1));
    key(cell(0, 1), 'Enter');
    expect(document.activeElement).toBe(cell(1, 1));
    cell(0, 0).focus();
    key(cell(0, 0), 'ArrowDown');
    expect(document.activeElement).toBe(cell(1, 0));
  });

  it('never puts a typed non-http link into the rows: the cell stays invalid and is named on change', async () => {
    const { fixture, el, host, cell } = await render();
    cell(0, 2).value = 'javascript:alert(1)';
    cell(0, 2).dispatchEvent(new Event('input'));
    cell(0, 2).dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.rows()[0]!['url']).toBe('https://parts.example/hinge');
    expect(cell(0, 2).getAttribute('aria-invalid')).toBe('true');
    expect(cell(0, 2).value).toBe('javascript:alert(1)');
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Row 1, Link: not an http or https link',
    );
    cell(0, 2).value = 'https://parts.example/new';
    cell(0, 2).dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(host.rows()[0]!['url']).toBe('https://parts.example/new');
    expect(cell(0, 2).getAttribute('aria-invalid')).toBeNull();
    expect(isLink('javascript:alert(1)')).toBe(false);
    expect(isLink('https://parts.example')).toBe(true);
  });

  it('skips blank lines in a paste and reads only plain decimals as numbers', () => {
    expect(parsePastedRows('A\t1\n\n\t\t\t\nB\t2', COLUMNS).rows.map((r) => r['part'])).toEqual([
      'A',
      'B',
    ]);
    expect(parsePastedRows('A\t0x10\nB\t1e3\nC\tInfinity', COLUMNS).errors).toEqual([
      'Row 1, Quantity: not a number',
      'Row 2, Quantity: not a number',
      'Row 3, Quantity: not a number',
    ]);
  });

  it('refuses a thousands-separator number as ambiguous and keeps 1,5 and 1.5 as decimals', () => {
    expect(parsePastedRows('A\t1,000\nB\t12.345\nC\t1,234,567', COLUMNS).errors).toEqual([
      'Row 1, Quantity: ambiguous: a thousands separator or a decimal? Write 1000 or 1.5',
      'Row 2, Quantity: ambiguous: a thousands separator or a decimal? Write 1000 or 1.5',
      'Row 3, Quantity: ambiguous: a thousands separator or a decimal? Write 1000 or 1.5',
    ]);
    expect(
      parsePastedRows('A\t1,5\nB\t1.5\nC\t1000\nD\t-0,25', COLUMNS).rows.map((r) => r['qty']),
    ).toEqual([1.5, 1.5, 1000, -0.25]);
  });

  it('adds at most 1,000 pasted rows and says how many were left out', async () => {
    const { fixture, el, host, cell } = await render();
    paste(cell(0, 0), Array.from({ length: 1003 }, (_, i) => `P${i}\t${i}`).join('\n'));
    await fixture.whenStable();
    expect(host.rows().length).toBe(2 + 1000);
    expect(el.querySelector('[role="status"]')?.textContent).toBe(
      '1000 rows pasted, 3 left out (1000 at most per paste)',
    );
  });
});

const SHELVES: readonly EditChoiceOption[] = [
  { value: 'north', label: 'North bay' },
  { value: 'south', label: 'South bay' },
  { value: 'spare', label: 'Spare bin' },
];

const CHOICE_COLUMNS: EditColumn[] = [
  { key: 'item', label: 'Item', type: 'text' },
  {
    key: 'shelf',
    label: 'Shelf',
    type: 'choice',
    options: SHELVES,
    editable: (row) => row['made'] !== true,
    notEditableText: '—',
  },
  { key: 'made', label: 'Made in house', type: 'yes-no' },
];

const CHOICE_ROWS: EditRow[] = [
  { item: 'Bracket', shelf: 'north', made: false },
  { item: 'Housing', shelf: '', made: true },
  { item: 'Foot', shelf: '', made: false },
];

@Component({
  imports: [BxEditTable],
  template: `<bx-edit-table
    caption="Kit list"
    [columns]="columns()"
    [(rows)]="rows"
    [labels]="labels()"
  />`,
})
class ChoiceHost {
  readonly columns = signal<readonly EditColumn[]>(CHOICE_COLUMNS);
  readonly rows = signal<readonly EditRow[]>(CHOICE_ROWS);
  readonly labels = signal<Partial<EditTableLabels>>({});
}

async function renderChoice(
  columns: readonly EditColumn[] = CHOICE_COLUMNS,
  rows: readonly EditRow[] = CHOICE_ROWS,
) {
  const fixture = TestBed.createComponent(ChoiceHost);
  fixture.componentInstance.columns.set(columns);
  fixture.componentInstance.rows.set(rows);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const control = <T extends HTMLElement = HTMLElement>(r: number, c: number) =>
    el.querySelector<T>(`[data-row="${r}"][data-col="${c}"]`);
  return { fixture, el, host: fixture.componentInstance, control };
}

describe('parsePastedRows choice column (F-067-T05)', () => {
  it('matches choice value or label ignoring case, writes value, accepts empty', () => {
    const text =
      'Item\tShelf\tMade in house\nClip\tNORTH\tno\nPin\tsouth bay\tno\nRing\t\tno\nCover\t\tyes\n';
    expect(parsePastedRows(text, CHOICE_COLUMNS)).toEqual({
      rows: [
        { item: 'Clip', shelf: 'north', made: false },
        { item: 'Pin', shelf: 'south', made: false },
        { item: 'Ring', shelf: '', made: false },
        { item: 'Cover', shelf: '', made: true },
      ],
      errors: [],
    });
  });

  it('refuses unknown choices and values in non-editable cells with row and column', () => {
    const text = 'Clip\tattic\tno\nCover\tnorth\tyes\nLid\tSouth bay\tyes';
    expect(parsePastedRows(text, CHOICE_COLUMNS)).toEqual({
      rows: [],
      errors: [
        'Row 1, Shelf: not one of the choices: attic',
        'Row 2, Shelf: not applicable: north',
        'Row 3, Shelf: not applicable: South bay',
      ],
    });
  });

  it('uses custom labels for unknown choices and non-editable cells', () => {
    const it_: Partial<EditTableLabels> = {
      row: 'riga',
      notChoice: 'non è una scelta',
      notApplicable: 'non applicabile',
      yes: 'sì',
      no: 'no',
    };
    const cols: EditColumn[] = [
      { key: 'item', label: 'Pezzo', type: 'text' },
      {
        key: 'shelf',
        label: 'Ripiano',
        type: 'choice',
        options: SHELVES,
        editable: (row) => row['made'] !== true,
      },
      { key: 'made', label: 'Interno', type: 'yes-no' },
    ];
    expect(parsePastedRows('A\tcantina\tno\nB\tnorth\tsì', cols, it_).errors).toEqual([
      'Riga 1, Ripiano: non è una scelta: cantina',
      'Riga 2, Ripiano: non applicabile: north',
    ]);
  });
});

describe('bx-edit-table choice column (F-067-T05)', () => {
  it('draws a named select with an empty option and writes value, never label', async () => {
    const { fixture, el, host, control } = await renderChoice();
    const first = control<HTMLSelectElement>(0, 1)!;
    const third = control<HTMLSelectElement>(2, 1)!;
    expect(first.tagName).toBe('SELECT');
    expect(first.getAttribute('aria-label')).toBe('Shelf, row 1');
    expect(first.value).toBe('north');
    expect([...first.options].map((o) => [o.value, o.textContent?.trim()])).toEqual([
      ['', ''],
      ['north', 'North bay'],
      ['south', 'South bay'],
      ['spare', 'Spare bin'],
    ]);
    expect(third.value).toBe('');

    third.value = 'south';
    third.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.rows()[2]!['shelf']).toBe('south');

    first.value = '';
    first.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.rows()[0]!['shelf']).toBe('');

    el.querySelector<HTMLButtonElement>('.bx-edit-table-add button')!.click();
    await fixture.whenStable();
    expect(host.rows()[3]!['shelf']).toBe('');
    expect(control<HTMLSelectElement>(3, 1)?.value).toBe('');
  });

  it('does not add a second empty option when the host already lists one', async () => {
    const cols: EditColumn[] = [
      { key: 'item', label: 'Item', type: 'text' },
      {
        key: 'shelf',
        label: 'Shelf',
        type: 'choice',
        options: [{ value: '', label: 'None' }, ...SHELVES],
      },
    ];
    const { control } = await renderChoice(cols, [{ item: 'Clip', shelf: '' }]);
    const select = control<HTMLSelectElement>(0, 1)!;
    expect([...select.options].map((o) => [o.value, o.textContent?.trim()])).toEqual([
      ['', 'None'],
      ['north', 'North bay'],
      ['south', 'South bay'],
      ['spare', 'Spare bin'],
    ]);
    expect(select.value).toBe('');
  });

  it('renders a non-editable cell without a select and announces not applicable', async () => {
    const { fixture, el, host, control } = await renderChoice();
    expect(control(1, 1)).toBeNull();
    const cell = el.querySelectorAll('tbody tr')[1]!.querySelector('td[data-type="choice"]')!;
    expect(cell.querySelector('select')).toBeNull();
    expect(cell.querySelector('[aria-hidden="true"]')?.textContent).toBe('—');
    expect(cell.querySelector('.bx-sr-only')?.textContent?.trim()).toBe('Not applicable');

    host.labels.set({ notApplicable: 'non applicabile' });
    await fixture.whenStable();
    expect(cell.querySelector('.bx-sr-only')?.textContent?.trim()).toBe('Non applicabile');

    // Without notEditableText, the cell stays visually empty but still announces to screen readers.
    host.columns.set([
      { key: 'item', label: 'Item', type: 'text' },
      {
        key: 'shelf',
        label: 'Shelf',
        type: 'choice',
        options: SHELVES,
        editable: (row) => row['made'] !== true,
      },
      { key: 'made', label: 'Made in house', type: 'yes-no' },
    ]);
    await fixture.whenStable();
    const emptyCell = el.querySelectorAll('tbody tr')[1]!.querySelector('td[data-type="choice"]')!;
    expect(emptyCell.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(emptyCell.querySelector('.bx-sr-only')?.textContent?.trim()).toBe('Non applicabile');
  });

  it('keeps Up and Down in the select while Enter skips non-editable rows', async () => {
    const { control } = await renderChoice();
    const press = (target: HTMLElement, key: string, shiftKey = false) => {
      const e = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
      target.dispatchEvent(e);
      return e;
    };
    const row0 = control<HTMLSelectElement>(0, 1)!;
    const row2 = control<HTMLSelectElement>(2, 1)!;
    row0.focus();
    expect(press(row0, 'ArrowDown').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(row0);
    expect(press(row0, 'ArrowUp').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(row0);

    expect(press(row0, 'Enter').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(row2);
    expect(press(row2, 'Enter', true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(row0);
  });

  it('pastes choice rows and alerts on unknown words or non-editable cells', async () => {
    const { fixture, el, host, control } = await renderChoice();
    const input0 = control<HTMLInputElement>(0, 0)!;
    paste(input0, 'Clip\tSpare bin\tno\nCover\t\tyes\n');
    await fixture.whenStable();
    expect(host.rows().length).toBe(5);
    expect(host.rows()[3]).toEqual({ item: 'Clip', shelf: 'spare', made: false });
    expect(host.rows()[4]).toEqual({ item: 'Cover', shelf: '', made: true });
    expect(el.querySelector('[role="status"]')?.textContent).toBe('2 rows pasted');

    paste(input0, 'Pin\tattic\tno\nLid\tnorth\tyes');
    await fixture.whenStable();
    expect(host.rows().length).toBe(5);
    const alert = el.querySelector('[role="alert"]')?.textContent ?? '';
    expect(alert).toContain('Row 1, Shelf: not one of the choices: attic');
    expect(alert).toContain('Row 2, Shelf: not applicable: north');
  });

  it('shows a value that is no longer in the list instead of an empty cell, and leaves it in rows', async () => {
    const { fixture, host, control } = await renderChoice();
    host.rows.set([{ item: 'Clip', shelf: 'attic', made: false }]);
    await fixture.whenStable();
    const select = control<HTMLSelectElement>(0, 1)!;
    expect(select.value).toBe('attic');
    expect(select.selectedOptions[0]?.textContent?.trim()).toBe('attic');
    expect(host.rows()[0]?.['shelf']).toBe('attic');
  });
});
