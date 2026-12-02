import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxDataTable, type TableColumn, type TableRow, type TableSort } from './data-table';

const COLUMNS: readonly TableColumn[] = [
  { id: 'name', label: 'Relay', sortable: true },
  { id: 'channel', label: 'Channel' },
  { id: 'queue', label: 'Queue', sortable: true, align: 'end' },
];

const ROWS: readonly TableRow[] = [
  { id: 'north', cells: { name: 'Relay north', channel: 'ch-1', queue: '12' } },
  { id: 'south', cells: { name: 'Relay south', channel: 'ch-2', queue: '4' } },
  { id: 'east', cells: { name: 'Relay east', channel: 'ch-1', queue: '9' } },
];

@Component({
  imports: [BxDataTable],
  template: `
    <bx-data-table
      label="Relays"
      [columns]="columns()"
      [rows]="rows()"
      [selectable]="selectable()"
      (rowSelect)="selected.set($event)"
      (sortChange)="sorts.set([...sorts(), $event])"
    />
  `,
})
class Host {
  readonly columns = signal<readonly TableColumn[]>(COLUMNS);
  readonly rows = signal<readonly TableRow[]>(ROWS);
  readonly selectable = signal(false);
  readonly selected = signal('');
  readonly sorts = signal<(TableSort | null)[]>([]);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const headerButton = (label: string) =>
    [...el.querySelectorAll<HTMLButtonElement>('thead button')].find((b) =>
      b.textContent!.includes(label),
    )!;
  const header = (label: string) =>
    [...el.querySelectorAll<HTMLElement>('thead th')].find((th) =>
      th.textContent!.includes(label),
    )!;
  const names = () =>
    [...el.querySelectorAll('tbody tr')].map((tr) => tr.querySelector('td')!.textContent!.trim());
  return { fixture, el, headerButton, header, names };
}

describe('BxDataTable (F-003-T06)', () => {
  it('renders a named table with a header per column and a row per record, cells as text', () => {
    const { el } = setup();
    const table = el.querySelector('table')!;
    expect(table.getAttribute('aria-label')).toBe('Relays');
    const headers = [...el.querySelectorAll('thead th')];
    expect(headers.map((th) => th.textContent!.trim())).toEqual(['Relay', 'Channel', 'Queue']);
    for (const th of headers) expect(th.getAttribute('scope')).toBe('col');
    const rows = [...el.querySelectorAll('tbody tr')];
    expect(rows.length).toBe(3);
    expect([...rows[0]!.querySelectorAll('td')].map((td) => td.textContent!.trim())).toEqual([
      'Relay north',
      'ch-1',
      '12',
    ]);
    expect((rows[0]!.querySelectorAll('td')[2] as HTMLElement).style.textAlign).toBe('end');
    expect((rows[0]!.querySelectorAll('td')[0] as HTMLElement).style.textAlign).toBe('start');
  });

  it('sortable columns are header buttons with aria-sort none; plain columns are neither', () => {
    const { el, header } = setup();
    expect(el.querySelectorAll('thead button').length).toBe(2);
    expect(header('Relay').getAttribute('aria-sort')).toBe('none');
    expect(header('Queue').getAttribute('aria-sort')).toBe('none');
    expect(header('Channel').getAttribute('aria-sort')).toBeNull();
    expect(header('Channel').querySelector('button')).toBeNull();
  });

  it('a header click cycles ascending, descending, none, reorders the rows and emits sortChange', () => {
    const { fixture, headerButton, header, names } = setup();
    const queue = headerButton('Queue');
    queue.click();
    fixture.detectChanges();
    expect(header('Queue').getAttribute('aria-sort')).toBe('ascending');
    expect(names()).toEqual(['Relay south', 'Relay east', 'Relay north']);
    expect(queue.querySelector('bx-icon svg')).not.toBeNull();
    queue.click();
    fixture.detectChanges();
    expect(header('Queue').getAttribute('aria-sort')).toBe('descending');
    expect(names()).toEqual(['Relay north', 'Relay east', 'Relay south']);
    queue.click();
    fixture.detectChanges();
    expect(header('Queue').getAttribute('aria-sort')).toBe('none');
    expect(names()).toEqual(['Relay north', 'Relay south', 'Relay east']);
    expect(queue.querySelector('bx-icon')).toBeNull();
    expect(fixture.componentInstance.sorts()).toEqual([
      { column: 'queue', direction: 'ascending' },
      { column: 'queue', direction: 'descending' },
      null,
    ]);
  });

  it('sorting another column starts at ascending on it and clears the first', () => {
    const { fixture, headerButton, header, names } = setup();
    headerButton('Queue').click();
    fixture.detectChanges();
    headerButton('Relay').click();
    fixture.detectChanges();
    expect(header('Relay').getAttribute('aria-sort')).toBe('ascending');
    expect(header('Queue').getAttribute('aria-sort')).toBe('none');
    expect(names()).toEqual(['Relay east', 'Relay north', 'Relay south']);
    expect(fixture.componentInstance.sorts()).toEqual([
      { column: 'queue', direction: 'ascending' },
      { column: 'name', direction: 'ascending' },
    ]);
  });

  it('sorts numbers in cell text numerically, not lexically', () => {
    const { fixture, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: 'A', queue: '100' } },
      { id: 'b', cells: { name: 'B', queue: '20' } },
      { id: 'c', cells: { name: 'C', queue: '3' } },
    ]);
    fixture.detectChanges();
    headerButton('Queue').click();
    fixture.detectChanges();
    expect(names()).toEqual(['C', 'B', 'A']);
  });

  it('a missing cell sorts as empty text and renders empty', () => {
    const { fixture, el, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: 'A', queue: '2' } },
      { id: 'b', cells: { name: 'B' } },
    ]);
    fixture.detectChanges();
    headerButton('Queue').click();
    fixture.detectChanges();
    expect(names()).toEqual(['B', 'A']);
    const firstRow = el.querySelector('tbody tr')!;
    expect(firstRow.querySelectorAll('td')[2]!.textContent!.trim()).toBe('');
  });

  it('keeps row DOM nodes when the rows input changes (keyed by id)', () => {
    const { fixture, el } = setup();
    const before = [...el.querySelectorAll('tbody tr')];
    const [north, south, east] = before;
    fixture.componentInstance.rows.set([ROWS[2]!, ROWS[0]!, ROWS[1]!]);
    fixture.detectChanges();
    const after = [...el.querySelectorAll('tbody tr')];
    expect(after[0]).toBe(east);
    expect(after[1]).toBe(north);
    expect(after[2]).toBe(south);
    fixture.componentInstance.rows.set([...ROWS, { id: 'west', cells: { name: 'Relay west' } }]);
    fixture.detectChanges();
    const grown = [...el.querySelectorAll('tbody tr')];
    expect(grown.length).toBe(4);
    expect(grown[0]).toBe(north);
    expect(grown[3]!.textContent).toContain('Relay west');
  });

  it('selectable makes the first cell a button emitting rowSelect with the row id', () => {
    const { fixture, el } = setup();
    expect(el.querySelectorAll('tbody button').length).toBe(0);
    fixture.componentInstance.selectable.set(true);
    fixture.detectChanges();
    const buttons = [...el.querySelectorAll<HTMLButtonElement>('tbody button')];
    expect(buttons.length).toBe(3);
    buttons[1]!.focus();
    expect(document.activeElement).toBe(buttons[1]);
    buttons[1]!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe('south');
    expect(buttons[1]!.textContent!.trim()).toBe('Relay south');
    fixture.componentInstance.rows.set([{ id: 'empty', cells: {} }]);
    fixture.detectChanges();
    expect(el.querySelector<HTMLButtonElement>('tbody button')!.textContent!.trim()).toBe('');
  });

  it('renders column labels and cell values as text, never markup', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.columns.set([
      { id: 'name', label: '<img src=x onerror=alert(1)>', sortable: true },
    ]);
    fixture.componentInstance.rows.set([{ id: 'a', cells: { name: '<b>bold</b>' } }]);
    fixture.detectChanges();
    expect(el.querySelector('thead img')).toBeNull();
    expect(el.querySelector('thead th')!.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(el.querySelector('tbody b')).toBeNull();
    expect(el.querySelector('tbody td')!.textContent).toContain('<b>bold</b>');
  });

  it('an empty rows list keeps the headers and renders no rows', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.rows.set([]);
    fixture.detectChanges();
    expect(el.querySelectorAll('thead th').length).toBe(3);
    expect(el.querySelectorAll('tbody tr').length).toBe(0);
  });
});
