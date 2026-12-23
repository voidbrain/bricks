import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxDataTable,
  type TableCell,
  type TableColumn,
  type TableRow,
  type TableSort,
} from './data-table';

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
  it('B-009: the scroll region takes keyboard focus and carries the table label', () => {
    const { el } = setup();
    const scroll = el.querySelector<HTMLElement>('.bx-data-table-scroll')!;
    expect(scroll.getAttribute('tabindex')).toBe('0');
    expect(scroll.getAttribute('role')).toBe('region');
    expect(scroll.getAttribute('aria-label')).toBe('Relays');
  });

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

@Component({
  imports: [BxDataTable],
  template: `
    <bx-data-table
      label="Solution checks"
      [columns]="cols"
      [rows]="rows"
      [rowPanel]="panel"
      (cellAction)="actions.push($event)"
    />
    <ng-template #panel let-row let-col="columnId">
      <div class="detail-body">
        Panel for {{ row.id }} ({{ col }})
        <button type="button" class="inside-btn">Inside</button>
      </div>
    </ng-template>
  `,
})
class RichHost {
  readonly actions: { rowId: string; columnId: string; actionId: string }[] = [];
  readonly cols: TableColumn[] = [
    { id: 'proj', label: 'Project', hint: 'Repository icon and name', sortable: true },
    { id: 'audit', label: 'Audit', hint: 'Weekly audit freshness', sortable: true },
    { id: 'doc', label: 'Link', sortable: true },
    { id: 'act', label: 'Actions', sortable: true },
  ];
  readonly rows: TableRow[] = [
    {
      id: 'bricks',
      cells: {
        proj: { kind: 'icon', icon: '🧱', name: 'Bricks' },
        audit: { kind: 'mark', state: 'fine', hint: 'Last run 2026-12-05', expandable: true },
        doc: { kind: 'link', label: 'Open', href: '#bricks' },
        act: { kind: 'actions', actions: [{ id: 'accept', label: 'Accept' }] },
      },
    },
    {
      id: 'grover',
      cells: {
        proj: { kind: 'icon', icon: '🪴', name: 'Grover' },
        audit: { kind: 'mark', state: 'overdue', label: 'Overdue', expandable: true },
        doc: { kind: 'link', label: 'Open', href: '#grover' },
        act: { kind: 'actions', actions: [{ id: 'dismiss', label: 'Dismiss', tone: 'danger' }] },
      },
    },
  ];
}

describe('BxDataTable rich cells, header hints and in-place row panel (F-006-T15)', () => {
  it('renders header hints, icon/mark/link/action cells, emits cellAction and manages one in-place panel with Escape focus return', () => {
    const f = TestBed.createComponent(RichHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;

    // Header hints: title + screen-reader aria-describedby
    const projBtn = el.querySelector<HTMLElement>('thead th:first-child button')!;
    expect(projBtn.getAttribute('title')).toBe('Repository icon and name');
    const descId = projBtn.getAttribute('aria-describedby')!;
    expect(descId).toBeTruthy();
    expect(el.querySelector(`#${CSS.escape(descId)}`)?.textContent).toContain(
      'Repository icon and name',
    );

    // Icon cell: icon + accessible name + hover title
    const iconCell = el.querySelector<HTMLElement>('.bx-data-table-icon-cell')!;
    expect(iconCell.getAttribute('title')).toBe('Bricks');
    expect(iconCell.textContent).toContain('Bricks');

    // Mark cell: ✓ for fine, ✗ for overdue, with accessible word
    const marks = [...el.querySelectorAll<HTMLButtonElement>('.bx-data-table-mark-btn')];
    expect(marks[0].textContent).toContain('✓');
    expect(marks[0].textContent).toContain('fine');
    expect(marks[1].textContent).toContain('✗');
    expect(marks[1].textContent).toContain('Overdue');

    // Link cell
    expect(el.querySelector<HTMLAnchorElement>('a.bx-data-table-link')?.getAttribute('href')).toBe(
      '#bricks',
    );

    // Action cell emits { rowId, columnId, actionId }
    el.querySelector<HTMLButtonElement>('.bx-data-table-action')!.click();
    expect(f.componentInstance.actions).toEqual([
      { rowId: 'bricks', columnId: 'act', actionId: 'accept' },
    ]);

    // In-place row panel: aria-expanded, only one open at a time, Escape closes and returns focus
    expect(marks[0].getAttribute('aria-expanded')).toBe('false');
    marks[0].click();
    f.detectChanges();
    expect(marks[0].getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelectorAll('[data-testid="bx-dt-panel"]').length).toBe(1);
    expect(el.querySelector('[data-testid="bx-dt-panel"]')!.textContent).toContain(
      'Panel for bricks (audit)',
    );

    // Opening second row closes first
    marks[1].click();
    f.detectChanges();
    expect(marks[0].getAttribute('aria-expanded')).toBe('false');
    expect(marks[1].getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelectorAll('[data-testid="bx-dt-panel"]').length).toBe(1);

    // Escape closes panel and returns focus to marks[1]
    const inside = el.querySelector<HTMLButtonElement>('.inside-btn')!;
    inside.focus();
    inside.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-dt-panel"]')).toBeNull();
    expect(marks[1].getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(marks[1]);

    // Toggling the same mark twice closes it; sorting on icon column works by name
    marks[0].click();
    f.detectChanges();
    marks[0].click();
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-dt-panel"]')).toBeNull();
    el.querySelector<HTMLButtonElement>('thead th:first-child button')!.click();
    f.detectChanges();
    expect(el.querySelector('.bx-data-table-icon-cell')?.getAttribute('title')).toBe('Bricks');
    // Cover sorting on mark, link, actions columns
    for (const i of [2, 3, 4]) {
      el.querySelector<HTMLButtonElement>(`thead th:nth-child(${i}) button`)!.click();
      f.detectChanges();
    }
    // Static (non-expandable) mark, external link, and row-level expandable first cell
    @Component({
      imports: [BxDataTable],
      template: `<bx-data-table label="Extra" [columns]="c" [rows]="r" [rowPanel]="p" />
        <ng-template #p let-row><span>{{ row.id }}</span></ng-template>`,
    })
    class ExtraHost {
      readonly c: TableColumn[] = [
        { id: 'n', label: 'Name', hint: 'Plain hinted header' },
        { id: 'm', label: 'Mark' },
        { id: 'l', label: 'Ext' },
      ];
      readonly r: TableRow[] = [
        {
          id: 'r1',
          expandable: true,
          cells: {
            n: 'Row 1',
            m: { kind: 'mark', state: 'due' },
            l: { kind: 'link', label: 'Docs', href: 'https://example.invalid', external: true },
          },
        },
        {
          id: 'r2',
          cells: {
            n: 'Row 2',
            m: { kind: 'mark', state: 'unknown' },
            l: { kind: 'link', label: 'Local', href: '#local' },
          },
        },
      ];
    }
    const ef = TestBed.createComponent(ExtraHost);
    ef.detectChanges();
    const eel: HTMLElement = ef.nativeElement;
    expect(eel.querySelector('.bx-data-table-hint-head')?.getAttribute('title')).toBe(
      'Plain hinted header',
    );
    expect(eel.querySelector('.bx-data-table-mark')?.textContent).toContain('?');
    expect(eel.querySelector('.bx-data-table-mark-btn')?.textContent).toContain('•');
    expect(eel.querySelector('a.bx-data-table-link')?.getAttribute('target')).toBe('_blank');
    eel.querySelector<HTMLButtonElement>('button.bx-data-table-select')!.click();
    ef.detectChanges();
    expect(eel.querySelector('[data-testid="bx-dt-panel"]')?.textContent).toContain('r1');
  });
});

@Component({
  imports: [BxDataTable],
  template: `<bx-data-table label="Projects" [columns]="c" [rows]="r" [rowPanel]="p" />
    <ng-template #p let-row><span>{{ row.id }} panel</span></ng-template>`,
})
class IconPanelHost {
  readonly c: TableColumn[] = [
    { id: 'project', label: 'Project' },
    { id: 'steps', label: 'Steps' },
  ];
  readonly r: TableRow[] = [
    {
      id: 'p1',
      expandable: true,
      cells: { project: { kind: 'icon', icon: '🛰', name: 'Relay' }, steps: '3' },
    },
    { id: 'p2', cells: { project: { kind: 'icon', icon: '📡', name: 'Antenna' }, steps: '1' } },
  ];
}

describe('BxDataTable icon first cell opens the row panel (F-006-T16)', () => {
  it('an expandable row with a first-column icon cell is a named button that opens and closes the panel', () => {
    const f = TestBed.createComponent(IconPanelHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const rows = el.querySelectorAll('tbody tr');
    const button = rows[0].querySelector<HTMLButtonElement>('td button')!;
    expect(button).not.toBeNull();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('title')).toBe('Relay');
    expect(button.querySelector('.bx-data-table-sr-only')!.textContent!.trim()).toBe('Relay');
    expect(button.querySelector('[aria-hidden="true"]')!.textContent).toBe('🛰');
    button.click();
    f.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('[data-testid="bx-dt-panel"]')!.textContent).toContain('p1 panel');
    button.click();
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-dt-panel"]')).toBeNull();
    // A row that is not expandable keeps its icon cell plain.
    expect(rows[1].querySelector('td button')).toBeNull();
    expect(rows[1].querySelector('.bx-data-table-icon-cell')).not.toBeNull();
  });
});

describe('BxDataTable cell sort value (F-003-T08)', () => {
  it('a row sort value sorts its column instead of the cell text; rows without one sort by text', () => {
    const { fixture, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: 'A', queue: '11 Dec' }, sort: { queue: '2026-12-11' } },
      { id: 'b', cells: { name: 'B', queue: '1 Jan' }, sort: { queue: '2027-01-01' } },
      { id: 'c', cells: { name: 'C', queue: '3 Dec' }, sort: { queue: '2026-12-03' } },
    ]);
    fixture.detectChanges();
    headerButton('Queue').click();
    fixture.detectChanges();
    expect(names()).toEqual(['C', 'A', 'B']);
    headerButton('Queue').click();
    fixture.detectChanges();
    expect(names()).toEqual(['B', 'A', 'C']);
    // Another column has no sort value: it sorts by text as before.
    headerButton('Relay').click();
    fixture.detectChanges();
    expect(names()).toEqual(['A', 'B', 'C']);
  });

  it('number sort values compare as numbers', () => {
    const { fixture, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: 'A', queue: 'about 2 days' }, sort: { queue: 48 } },
      { id: 'b', cells: { name: 'B', queue: 'half an hour' }, sort: { queue: 0.5 } },
      { id: 'c', cells: { name: 'C', queue: 'a week' }, sort: { queue: 168 } },
    ]);
    fixture.detectChanges();
    headerButton('Queue').click();
    fixture.detectChanges();
    expect(names()).toEqual(['B', 'A', 'C']);
  });
});

describe('BxDataTable area cell (F-044-T01)', () => {
  it('draws a square in the area colour slot before its text; the text names the cell and sorts it', () => {
    const { fixture, el, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      {
        id: 'a',
        cells: { name: { kind: 'area', label: 'Web', colorSlot: 'series-orange' }, queue: '1' },
      },
      {
        id: 'b',
        cells: { name: { kind: 'area', label: 'Core', colorSlot: 'series-blue' }, queue: '2' },
      },
    ]);
    fixture.detectChanges();
    const cell = el.querySelector('tbody tr td')!;
    const square = cell.querySelector<HTMLElement>('.bx-data-table-area-square')!;
    expect(square).not.toBeNull();
    expect(square.getAttribute('aria-hidden')).toBe('true');
    expect(square.style.background).toContain('--bx-series-orange');
    expect(cell.textContent!.trim()).toBe('Web');
    // The square comes before the text.
    expect(cell.firstElementChild?.classList.contains('bx-data-table-area-cell')).toBe(true);
    expect(cell.querySelector('.bx-data-table-area-cell')!.firstElementChild).toBe(square);
    headerButton('Relay').click();
    fixture.detectChanges();
    expect(names()).toEqual(['Core', 'Web']);
    // Other cells stay plain text.
    expect(el.querySelectorAll('tbody .bx-data-table-area-square').length).toBe(2);
    expect(el.querySelector('tbody tr td:nth-child(3)')!.textContent!.trim()).toBe('2');
  });
});

@Component({
  imports: [BxDataTable],
  template: `
    <bx-data-table label="Stations" [columns]="columns" [rows]="rows()" [(folded)]="folded" />
  `,
})
class GroupHost {
  readonly columns = COLUMNS;
  readonly rows = signal<readonly TableRow[]>([
    { id: 'g:hill', cells: { name: 'Hill', queue: '21' } },
    { id: 'pine', group: 'g:hill', cells: { name: 'Pine', queue: '12' } },
    { id: 'oak', group: 'g:hill', cells: { name: 'Oak', queue: '9' } },
    { id: 'g:lake', cells: { name: 'Lake', queue: '4' } },
    { id: 'reed', group: 'g:lake', cells: { name: 'Reed', queue: '4' } },
    { id: 'alone', cells: { name: 'Alone', queue: '30' } },
  ]);
  readonly folded = signal<readonly string[]>([]);
}

describe('BxDataTable group rows that fold (F-003-T09)', () => {
  function setupGroups() {
    const fixture = TestBed.createComponent(GroupHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const names = () =>
      [...el.querySelectorAll('tbody tr')].map((tr) => tr.querySelector('td')!.textContent!.trim());
    const chevron = (name: string) =>
      el.querySelector<HTMLButtonElement>(`tbody button.bx-data-table-fold[aria-label="${name}"]`)!;
    const headerButton = (label: string) =>
      [...el.querySelectorAll<HTMLButtonElement>('thead button')].find((b) =>
        b.textContent!.includes(label),
      )!;
    return { fixture, el, names, chevron, headerButton };
  }

  it('a group row gets a named chevron button with aria-expanded; other rows get none', () => {
    const { el, chevron } = setupGroups();
    expect(el.querySelectorAll('tbody button.bx-data-table-fold').length).toBe(2);
    const hill = chevron('Hill');
    expect(hill.getAttribute('type')).toBe('button');
    expect(hill.getAttribute('aria-expanded')).toBe('true');
    expect(hill.querySelector('bx-icon')).not.toBeNull();
    expect(hill.closest('td')).toBe(hill.closest('tr')!.querySelector('td'));
    expect(chevron('Lake').getAttribute('aria-expanded')).toBe('true');
  });

  it('the chevron folds and unfolds the rows under it and writes the folded ids back', () => {
    const { fixture, names, chevron } = setupGroups();
    expect(names()).toEqual(['Hill', 'Pine', 'Oak', 'Lake', 'Reed', 'Alone']);
    chevron('Hill').click();
    fixture.detectChanges();
    expect(names()).toEqual(['Hill', 'Lake', 'Reed', 'Alone']);
    expect(fixture.componentInstance.folded()).toEqual(['g:hill']);
    expect(chevron('Hill').getAttribute('aria-expanded')).toBe('false');
    chevron('Hill').click();
    fixture.detectChanges();
    expect(names()).toEqual(['Hill', 'Pine', 'Oak', 'Lake', 'Reed', 'Alone']);
    expect(fixture.componentInstance.folded()).toEqual([]);
  });

  it('folds set by the consumer apply, so it can keep them and offer Expand all and Collapse all', () => {
    const { fixture, names, chevron } = setupGroups();
    fixture.componentInstance.folded.set(['g:hill', 'g:lake']);
    fixture.detectChanges();
    expect(names()).toEqual(['Hill', 'Lake', 'Alone']);
    expect(chevron('Lake').getAttribute('aria-expanded')).toBe('false');
    fixture.componentInstance.folded.set([]);
    fixture.detectChanges();
    expect(names()).toEqual(['Hill', 'Pine', 'Oak', 'Lake', 'Reed', 'Alone']);
  });

  it('a sort orders the group rows among themselves and keeps each row under its group row', () => {
    const { fixture, names, headerButton } = setupGroups();
    headerButton('Queue').click();
    fixture.detectChanges();
    expect(names()).toEqual(['Lake', 'Reed', 'Hill', 'Oak', 'Pine', 'Alone']);
    headerButton('Queue').click();
    fixture.detectChanges();
    expect(names()).toEqual(['Alone', 'Hill', 'Pine', 'Oak', 'Lake', 'Reed']);
  });
});

@Component({
  imports: [BxDataTable],
  template: `
    <bx-data-table
      label="Subtotals"
      [columns]="columns"
      [rows]="rows()"
      [groupLabelColumn]="labelColumn()"
    />
  `,
})
class GroupLabelHost {
  readonly columns = COLUMNS;
  readonly labelColumn = signal<string | null>('channel');
  readonly rows = signal<readonly TableRow[]>([
    { id: 'g:north', cells: { name: '', channel: 'North', queue: '7' } },
    { id: 'pine', group: 'g:north', cells: { name: 'Pine', channel: 'A', queue: '7' } },
    { id: 'g:south', groupLabel: 'South total', cells: { name: '', channel: 'South' } },
    { id: 'reed', group: 'g:south', cells: { name: 'Reed', channel: 'B', queue: '2' } },
    { id: 'g:west', cells: { name: 'West', channel: '' } },
    { id: 'oak', group: 'g:west', cells: { name: 'Oak' } },
    { id: 'g:east', cells: {} },
    { id: 'elm', group: 'g:east', cells: { name: 'Elm' } },
  ]);
}

describe('BxDataTable group row fold names (B-071-T01)', () => {
  function folds() {
    const fixture = TestBed.createComponent(GroupLabelHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const names = () =>
      [...el.querySelectorAll('tbody button.bx-data-table-fold')].map((b) =>
        b.getAttribute('aria-label'),
      );
    return { fixture, names };
  }

  it('a group row with an empty first cell is named from groupLabel, else the configured column, else the first cell, never unnamed', () => {
    const { names } = folds();
    expect(names()).toEqual(['North', 'South total', 'West', 'g:east']);
  });

  it('without a configured column the first cell names it, groupLabel still wins, and the row id is the last resort', () => {
    const { fixture, names } = folds();
    fixture.componentInstance.labelColumn.set(null);
    fixture.detectChanges();
    expect(names()).toEqual(['g:north', 'South total', 'West', 'g:east']);
  });
});

describe('BxDataTable area cell colour token (F-044-T02)', () => {
  it('an area cell may name any CSS colour token instead of a slot; a name that is not a custom property draws no colour', () => {
    const { fixture, el, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: { kind: 'area', label: 'Web', colorToken: '--app-area-3' } } },
      { id: 'b', cells: { name: { kind: 'area', label: 'Core', colorSlot: 'series-blue' } } },
      { id: 'c', cells: { name: { kind: 'area', label: 'Bad', colorToken: 'red; x: y' } } },
    ]);
    fixture.detectChanges();
    const squares = [...el.querySelectorAll<HTMLElement>('tbody .bx-data-table-area-square')];
    expect(squares.length).toBe(3);
    expect(squares[0]!.style.background).toBe('var(--app-area-3)');
    expect(squares[1]!.style.background).toContain('--bx-series-blue');
    expect(squares[2]!.style.background).toBe('');
    headerButton('Relay').click();
    fixture.detectChanges();
    expect(names()).toEqual(['Bad', 'Core', 'Web']);
  });
});

describe('BxDataTable meter cell (F-044-T03)', () => {
  it('draws a named bx-meter beside its number and sorts the column by value', () => {
    const { fixture, el, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      {
        id: 'a',
        cells: {
          name: 'A',
          queue: { kind: 'meter', value: 9, max: 10, label: '90 %', words: 'A: 9 of 10 done' },
        },
      },
      {
        id: 'b',
        cells: {
          name: 'B',
          queue: { kind: 'meter', value: 1, max: 10, label: '10 %', words: 'B: 1 of 10 done' },
        },
      },
      {
        id: 'c',
        cells: {
          name: 'C',
          queue: {
            kind: 'meter',
            value: 30,
            max: 100,
            label: '30 %',
            words: 'C: 30 of 100 done',
            colorToken: '--app-area-2',
          },
        },
      },
    ]);
    fixture.detectChanges();
    const cell = el.querySelector('tbody tr td:nth-child(3)')!;
    const meter = cell.querySelector<HTMLElement>('bx-meter')!;
    expect(meter.getAttribute('role')).toBe('meter');
    expect(meter.getAttribute('aria-label')).toBe('A: 9 of 10 done');
    expect(meter.getAttribute('aria-valuenow')).toBe('9');
    expect(meter.getAttribute('aria-valuemax')).toBe('10');
    expect(cell.textContent!.trim()).toBe('90 %');
    // The number comes after the bar, as text.
    expect(
      cell.querySelector('.bx-data-table-meter-cell')!.lastElementChild!.textContent!.trim(),
    ).toBe('90 %');
    const colored = el.querySelectorAll<HTMLElement>('tbody bx-meter')[2]!;
    expect(colored.style.getPropertyValue('--tone')).toBe('var(--app-area-2)');
    expect(
      el.querySelectorAll<HTMLElement>('tbody bx-meter')[0]!.style.getPropertyValue('--tone'),
    ).toBe('');
    // Sorted by value (9/10 is 0.9 of the bar, but the column sorts by value: 1, 9, 30).
    headerButton('Queue').click();
    fixture.detectChanges();
    expect(names()).toEqual(['B', 'A', 'C']);
  });

  it('a group row can carry a meter cell beside its fold button', () => {
    const fixture = TestBed.createComponent(GroupHost);
    fixture.componentInstance.rows.set([
      {
        id: 'g:hill',
        cells: {
          name: 'Hill',
          queue: { kind: 'meter', value: 2, max: 4, label: '2 of 4', words: 'Hill: 2 of 4 done' },
        },
      },
      { id: 'pine', group: 'g:hill', cells: { name: 'Pine', queue: '1' } },
    ]);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const groupRow = el.querySelector('tbody tr')!;
    expect(groupRow.querySelector('button.bx-data-table-fold')).not.toBeNull();
    expect(groupRow.querySelector('bx-meter')!.getAttribute('aria-label')).toBe(
      'Hill: 2 of 4 done',
    );
  });
});

describe('BxDataTable short cells stay on one line (B-046-T01)', () => {
  const RECORD_COLUMNS: readonly TableColumn[] = [
    { id: 'id', label: 'ID' },
    { id: 'title', label: 'Title', wrap: true },
    { id: 'steps', label: 'Steps', align: 'end' },
    { id: 'updated', label: 'Updated' },
    { id: 'act', label: 'Actions' },
  ];
  const RECORD_ROWS: readonly TableRow[] = [
    {
      id: 'f-141',
      cells: {
        id: '🧱 F-141',
        title: 'A long title that may take several lines when the table is narrow',
        steps: '4 of 5 steps',
        updated: '13 Dec',
        act: {
          kind: 'actions',
          actions: [
            { id: 'open', label: 'Open' },
            { id: 'check', label: 'Check' },
          ],
        },
      },
    },
  ];

  function setupRecords() {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.columns.set(RECORD_COLUMNS);
    fixture.componentInstance.rows.set(RECORD_ROWS);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    return { el, cells: [...el.querySelectorAll<HTMLElement>('tbody td')] };
  }

  it('only the column marked wrap wraps and takes the remaining width; ID, count, date and action cells stay on one line', () => {
    const { el, cells } = setupRecords();
    expect(cells.map((td) => td.hasAttribute('data-wrap'))).toEqual([
      false,
      true,
      false,
      false,
      false,
    ]);
    expect(el.querySelector('thead th:nth-child(2)')!.hasAttribute('data-wrap')).toBe(true);
    const space = cells.map((td) => getComputedStyle(td).whiteSpace);
    expect(space).toEqual(['nowrap', 'normal', 'nowrap', 'nowrap', 'nowrap']);
    expect(getComputedStyle(cells[1]!).inlineSize).toBe('100%');
    expect(getComputedStyle(el.querySelector('.bx-data-table-actions')!).flexWrap).toBe('nowrap');
  });
});

describe('BxDataTable column options: nowrap, emphasis, muted (F-003-T12)', () => {
  const OPTION_COLUMNS = [
    { id: 'id', label: 'ID', nowrap: true },
    { id: 'title', label: 'Title', emphasis: true },
    { id: 'note', label: 'Note', muted: true },
    { id: 'act', label: 'Actions', nowrap: true },
  ] as readonly TableColumn[];
  const OPTION_ROWS: readonly TableRow[] = [
    {
      id: 'r1',
      cells: {
        id: 'F-181',
        title: 'Gap in the summary',
        note: 'seen twice',
        act: { kind: 'actions', actions: [{ id: 'open', label: 'Open the full gap record' }] },
      },
    },
  ];

  function setupOptions() {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.columns.set(OPTION_COLUMNS);
    fixture.componentInstance.rows.set(OPTION_ROWS);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    return { el, cells: [...el.querySelectorAll<HTMLElement>('tbody td')] };
  }

  it('a column takes nowrap, emphasis and muted, marked on its head and its cells', () => {
    const { el, cells } = setupOptions();
    expect(cells.map((td) => td.hasAttribute('data-nowrap'))).toEqual([true, false, false, true]);
    expect(cells.map((td) => td.hasAttribute('data-emphasis'))).toEqual([
      false,
      true,
      false,
      false,
    ]);
    expect(cells.map((td) => td.hasAttribute('data-muted'))).toEqual([false, false, true, false]);
    const heads = [...el.querySelectorAll<HTMLElement>('thead th')];
    expect(heads.map((th) => th.hasAttribute('data-emphasis'))).toEqual([
      false,
      true,
      false,
      false,
    ]);
  });

  it('a nowrap cell never breaks, and an action button keeps its label on one line', () => {
    const { cells } = setupOptions();
    expect(getComputedStyle(cells[0]!).whiteSpace).toBe('nowrap');
    const button = cells[3]!.querySelector<HTMLElement>('.bx-data-table-action')!;
    expect(getComputedStyle(button).whiteSpace).toBe('nowrap');
  });
});

describe('BxDataTable order column and the default order (B-047-T01)', () => {
  const ORDER_COLUMNS: readonly TableColumn[] = [
    { id: 'rank', label: '#', order: true, align: 'end' },
    { id: 'name', label: 'Relay', sortable: true },
    { id: 'queue', label: 'Queue', sortable: true, align: 'end' },
  ];
  const ORDER_ROWS: readonly TableRow[] = [
    { id: 'north', cells: { rank: '1', name: 'Relay north', queue: '12' } },
    { id: 'south', cells: { rank: '2', name: 'Relay south', queue: '4' } },
    { id: 'east', cells: { rank: '10', name: 'Relay east', queue: '9' } },
  ];

  function setupOrder() {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.columns.set(ORDER_COLUMNS);
    fixture.componentInstance.rows.set(ORDER_ROWS);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const th = (i: number) => el.querySelectorAll<HTMLElement>('thead th')[i]!;
    const button = (i: number) => th(i).querySelector('button')!;
    const names = () =>
      [...el.querySelectorAll('tbody tr')].map((tr) =>
        tr.querySelectorAll('td')[1]!.textContent!.trim(),
      );
    const click = (i: number) => {
      button(i).click();
      fixture.detectChanges();
    };
    return { fixture, th, button, names, click };
  }

  it('the order column is shown, sortable and the default sort: ascending on it before any click', () => {
    const { th, button, names } = setupOrder();
    expect(button(0)).not.toBeNull();
    expect(th(0).getAttribute('aria-sort')).toBe('ascending');
    expect(button(0).querySelector('bx-icon')).not.toBeNull();
    expect(th(1).getAttribute('aria-sort')).toBe('none');
    expect(names()).toEqual(['Relay north', 'Relay south', 'Relay east']);
  });

  it("another column's third click returns to the default order, and aria-sort says the order column again", () => {
    const { fixture, th, names, click } = setupOrder();
    click(2);
    expect(th(0).getAttribute('aria-sort')).toBe('none');
    expect(th(2).getAttribute('aria-sort')).toBe('ascending');
    expect(names()).toEqual(['Relay south', 'Relay east', 'Relay north']);
    click(2);
    expect(th(2).getAttribute('aria-sort')).toBe('descending');
    click(2);
    expect(th(2).getAttribute('aria-sort')).toBe('none');
    expect(th(0).getAttribute('aria-sort')).toBe('ascending');
    expect(names()).toEqual(['Relay north', 'Relay south', 'Relay east']);
    expect(fixture.componentInstance.sorts().at(-1)).toBeNull();
  });

  it('a click on the order column reverses it (ranks compare as numbers); the next click returns to the default order', () => {
    const { fixture, th, names, click } = setupOrder();
    click(0);
    expect(th(0).getAttribute('aria-sort')).toBe('descending');
    expect(names()).toEqual(['Relay east', 'Relay south', 'Relay north']);
    click(0);
    expect(th(0).getAttribute('aria-sort')).toBe('ascending');
    expect(names()).toEqual(['Relay north', 'Relay south', 'Relay east']);
    expect(fixture.componentInstance.sorts()).toEqual([
      { column: 'rank', direction: 'descending' },
      null,
    ]);
  });
});

describe('BxDataTable action accessible name (F-044-T04)', () => {
  it('an action with a name keeps its label as the visible text and takes the name as its accessible name; without one nothing changes', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.rows.set([
      {
        id: 'radio',
        cells: {
          name: 'Radio',
          queue: {
            kind: 'actions',
            actions: [
              { id: 'open', label: 'Open', name: 'Open Radio' },
              { id: 'check', label: 'Check' },
            ],
          },
        },
      },
    ]);
    fixture.detectChanges();
    const [open, check] = [
      ...el.querySelectorAll<HTMLButtonElement>('tbody .bx-data-table-action'),
    ];
    expect(open!.textContent!.trim()).toBe('Open');
    expect(open!.getAttribute('aria-label')).toBe('Open Radio');
    expect(check!.textContent!.trim()).toBe('Check');
    expect(check!.hasAttribute('aria-label')).toBe(false);
  });
});

describe('BxDataTable text cell with a hint and marks (F-044-T05)', () => {
  it('shows its label, keeps the hint as its title and a hidden line, and names each mark after the text', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.rows.set([
      {
        id: 'radio',
        cells: {
          name: 'Radio',
          channel: {
            kind: 'text',
            label: 'late Dec – early Jan',
            hint: '28 Dec 2026 – 3 Jan 2027, 7 days',
            marks: [{ glyph: '🧑', name: 'waits on the owner' }],
          },
          queue: '1',
        },
      },
    ]);
    fixture.detectChanges();
    const cell = el.querySelector<HTMLElement>('tbody tr td:nth-child(2)')!;
    const text = cell.querySelector<HTMLElement>('.bx-data-table-text-cell')!;
    expect(text.getAttribute('title')).toBe('28 Dec 2026 – 3 Jan 2027, 7 days');
    const hidden = [...cell.querySelectorAll('.bx-data-table-sr-only')].map((s) =>
      s.textContent!.trim(),
    );
    expect(hidden).toEqual(['28 Dec 2026 – 3 Jan 2027, 7 days', 'waits on the owner']);
    const mark = cell.querySelector<HTMLElement>('.bx-data-table-text-mark')!;
    expect(mark.getAttribute('title')).toBe('waits on the owner');
    expect(mark.querySelector('[aria-hidden="true"]')!.textContent!.trim()).toBe('🧑');
    // The mark comes after the text, not inside the date.
    expect(text.textContent!.trim().startsWith('late Dec – early Jan')).toBe(true);
    expect(text.lastElementChild).toBe(mark);
  });

  it('without a hint or marks draws as a string cell does', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.selectable.set(true);
    fixture.componentInstance.rows.set([
      {
        id: 'a',
        cells: { name: { kind: 'text', label: 'Pine' }, channel: { kind: 'text', label: 'ch-1' } },
      },
      { id: 'b', cells: { name: 'Pine', channel: 'ch-1' } },
    ]);
    fixture.detectChanges();
    const [a, b] = [...el.querySelectorAll('tbody tr')];
    expect(a!.innerHTML).toBe(b!.innerHTML);
  });

  it('sorts by its label unless the row sort says otherwise', () => {
    const { fixture, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: { kind: 'text', label: 'early Jan' } } },
      {
        id: 'b',
        cells: { name: { kind: 'text', label: 'late Dec' } },
        sort: { name: '2026-12-28' },
      },
      { id: 'c', cells: { name: { kind: 'text', label: 'mid Dec', hint: '14 Dec' } } },
    ]);
    fixture.detectChanges();
    headerButton('Relay').click();
    fixture.detectChanges();
    // The hidden hint follows the label in the cell's text.
    expect(names()).toEqual(['late Dec', 'early Jan', 'mid Dec 14 Dec']);
  });
});

describe('BxDataTable text cell with an icon and a tip (F-044-T08, F-044-T09)', () => {
  const failed = {
    kind: 'text',
    label: 'Failed',
    icon: 'error',
    tone: 'danger',
    hint: 'The build stops on a type error.',
    tip: true,
  } as const;
  function setupCell(cell: TableCell) {
    const all = setup();
    all.fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: 'Relay', channel: cell, queue: '1' } },
    ]);
    all.fixture.detectChanges();
    const text = () => all.el.querySelector<HTMLElement>('.bx-data-table-text-cell')!;
    const tip = () => all.el.querySelector<HTMLElement>('.bx-data-table-tip');
    const send = (event: Event) => {
      text().dispatchEvent(event);
      all.fixture.detectChanges();
    };
    return { ...all, text, tip, send };
  }

  it('draws the icon in its tone before the word, hidden from screen readers; the word stays', () => {
    const { text } = setupCell({ kind: 'text', label: 'Failed', icon: 'error', tone: 'danger' });
    const icon = text().firstElementChild!;
    expect(icon.matches('bx-icon[data-tone="danger"]')).toBe(true);
    expect(icon.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(text().textContent!.trim()).toBe('Failed');
    expect(text().hasAttribute('tabindex')).toBe(false);
  });

  it('an icon with no tone is muted, and the cell sorts by its word', () => {
    const { fixture, headerButton, names } = setup();
    fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: { kind: 'text', label: 'Stopped', icon: 'stop' } } },
      { id: 'b', cells: { name: { kind: 'text', label: 'Finished', icon: 'check', tone: 'ok' } } },
    ]);
    fixture.detectChanges();
    headerButton('Relay').click();
    fixture.detectChanges();
    expect(names()).toEqual(['Finished', 'Stopped']);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('tbody tr:last-child bx-icon')!.getAttribute('data-tone')).toBe(
      'muted',
    );
  });

  it('a tip shows its hint on focus and on hover, in place of a title; the hidden line stays', () => {
    const { text, tip, send } = setupCell(failed);
    expect(text().hasAttribute('title')).toBe(false);
    expect(text().getAttribute('tabindex')).toBe('0');
    expect(text().querySelector('.bx-data-table-sr-only')!.textContent!.trim()).toBe(failed.hint);
    expect(tip()).toBeNull();
    send(new FocusEvent('focus'));
    expect(tip()!.textContent!.trim()).toBe(failed.hint);
    expect(tip()!.getAttribute('aria-hidden')).toBe('true');
    send(new FocusEvent('blur'));
    expect(tip()).toBeNull();
    send(new MouseEvent('mouseenter'));
    expect(tip()).not.toBeNull();
    // The pointer can go on to the tip itself (WCAG 1.4.13).
    send(new MouseEvent('mouseleave', { relatedTarget: tip() }));
    expect(tip()).not.toBeNull();
    send(new MouseEvent('mouseleave', { relatedTarget: document.body }));
    expect(tip()).toBeNull();
  });

  it('an open tip says what its row says now, and closes when the row has no reason any more', () => {
    const { fixture, tip, send } = setupCell(failed);
    const now = (cell: TableCell) => {
      fixture.componentInstance.rows.set([
        { id: 'a', cells: { name: 'Relay', channel: cell, queue: '1' } },
      ]);
      fixture.detectChanges();
    };
    send(new FocusEvent('focus'));
    now({ ...failed, hint: 'One test fails.' });
    expect(tip()!.textContent!.trim()).toBe('One test fails.');
    now({ kind: 'text', label: 'Finished', icon: 'check', tone: 'ok' });
    expect(tip()).toBeNull();
  });

  /** Two rows with a reason each, and one with only an icon. */
  const threeCells = () => {
    const { fixture, el, tip } = setupCell(failed);
    fixture.componentInstance.rows.set([
      { id: 'a', cells: { name: 'Relay', channel: failed, queue: '1' } },
      { id: 'b', cells: { name: 'Mast', channel: { ...failed, hint: 'No signal.' }, queue: '2' } },
      {
        id: 'c',
        cells: {
          name: 'Tent',
          channel: { kind: 'text', label: 'Finished', icon: 'check', tone: 'ok' },
          queue: '3',
        },
      },
    ]);
    fixture.detectChanges();
    const [one, two, plain] = [...el.querySelectorAll<HTMLElement>('.bx-data-table-text-cell')];
    const send = (to: HTMLElement, event: Event) => {
      to.dispatchEvent(event);
      fixture.detectChanges();
    };
    return { one, two, plain, tip, send };
  };

  it('a pointer resting on a cell with no reason leaves the focused cell its tip', () => {
    const { one, two, plain, tip, send } = threeCells();
    send(one!, new FocusEvent('focus'));
    send(plain!, new MouseEvent('mouseenter'));
    expect(tip()!.textContent!.trim()).toBe(failed.hint);
    send(one!, new FocusEvent('blur'));
    expect(tip()).toBeNull();
    send(two!, new FocusEvent('focus'));
    expect(tip()!.textContent!.trim()).toBe('No signal.');
  });

  it('the cell reached last shows its tip, by pointer or by focus', () => {
    const { one, two, tip, send } = threeCells();
    send(one!, new MouseEvent('mouseenter'));
    send(two!, new FocusEvent('focus'));
    expect(tip()!.textContent!.trim()).toBe('No signal.');
    send(two!, new FocusEvent('blur'));
    expect(tip()!.textContent!.trim()).toBe(failed.hint);
  });

  it("when the pointer leaves, the focused cell's tip is back", () => {
    const { one, two, tip, send } = threeCells();
    send(two!, new FocusEvent('focus'));
    send(one!, new MouseEvent('mouseenter'));
    expect(tip()!.textContent!.trim()).toBe(failed.hint);
    send(one!, new MouseEvent('mouseleave', { relatedTarget: document.body }));
    expect(tip()!.textContent!.trim()).toBe('No signal.');
  });

  it('Escape anywhere and the row going away each close the tip', () => {
    const { fixture, tip, send } = setupCell(failed);
    send(new FocusEvent('focus'));
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(tip()).toBeNull();
    send(new FocusEvent('focus'));
    fixture.componentInstance.rows.set([]);
    fixture.detectChanges();
    fixture.detectChanges();
    expect(tip()).toBeNull();
  });
});

describe('BxDataTable icon cell tone (F-042-T02)', () => {
  it('an icon cell with a chart tone draws a hidden swatch before the icon; the name stays its words', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.rows.set([
      {
        id: 'a',
        cells: { name: { kind: 'icon', icon: '🛰', name: 'Relay', tone: 'neutral' }, queue: '1' },
      },
      { id: 'b', cells: { name: { kind: 'icon', icon: '📡', name: 'Antenna' }, queue: '2' } },
    ]);
    fixture.detectChanges();
    const [toned, plain] = [
      ...el.querySelectorAll('tbody tr td:first-child .bx-data-table-icon-cell'),
    ];
    const swatch = toned!.querySelector<HTMLElement>('.bx-data-table-icon-tone')!;
    expect(swatch).not.toBeNull();
    expect(swatch.getAttribute('aria-hidden')).toBe('true');
    expect(swatch.style.background).toBe('var(--bx-series-neutral)');
    expect(toned!.firstElementChild).toBe(swatch);
    expect(toned!.textContent!.replace('🛰', '').trim()).toBe('Relay');
    expect(plain!.querySelector('.bx-data-table-icon-tone')).toBeNull();
  });
});

const ICON_COLUMNS: readonly TableColumn[] = [
  { id: 'name', label: 'Project', sortable: true },
  {
    id: 'rules',
    label: 'Keep the rules working',
    hint: "Whether the project's rules and checks still catch what they should",
    icon: 'check',
    align: 'center',
    sortable: true,
  },
  { id: 'ci', label: 'CI', hint: 'The last run on main', icon: '⚙', align: 'center' },
];

const ICON_ROWS: readonly TableRow[] = [
  {
    id: 'relay',
    cells: {
      name: 'Relay',
      rules: { kind: 'mark', state: 'overdue', label: 'No' },
      ci: { kind: 'mark', state: 'fine', label: 'Green' },
    },
  },
  {
    id: 'antenna',
    cells: {
      name: 'Antenna',
      rules: { kind: 'mark', state: 'fine', label: 'Yes' },
      ci: { kind: 'mark', state: 'fine', label: 'Green' },
    },
  },
];

@Component({
  imports: [BxDataTable],
  template: `<bx-data-table label="Projects" [columns]="columns" [rows]="rows" />`,
})
class IconHost {
  columns: readonly TableColumn[] = ICON_COLUMNS;
  readonly rows = ICON_ROWS;
}

describe('BxDataTable icon column heads and centred marks (F-044-T06)', () => {
  function setupIcons() {
    const fixture = TestBed.createComponent(IconHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const th = (i: number) => el.querySelectorAll<HTMLElement>('thead th')[i]!;
    return { fixture, el, th };
  }

  it('an icon head draws the bx-icon or the symbol alone; its label is read, not shown', () => {
    const { th } = setupIcons();
    const rules = th(1);
    expect(rules.querySelector('bx-icon svg')).not.toBeNull();
    expect(rules.querySelector('.bx-data-table-sr-only')!.textContent!.trim()).toBe(
      'Keep the rules working',
    );
    const ci = th(2);
    expect(ci.querySelector('bx-icon')).toBeNull();
    expect(ci.querySelector('.bx-data-table-head-icon')!.textContent!.trim()).toBe('⚙');
    expect(ci.querySelector('.bx-data-table-head-icon')!.getAttribute('aria-hidden')).toBe('true');
    // No visible label text outside the screen-reader and tooltip parts.
    for (const head of [rules, ci]) {
      const shown = [...head.querySelectorAll('*')]
        .filter(
          (n) =>
            !n.closest('.bx-data-table-sr-only, .bx-data-table-head-tip, [aria-hidden="true"]'),
        )
        .flatMap((n) => [...n.childNodes].filter((c) => c.nodeType === 3))
        .map((t) => t.textContent!.trim())
        .join('');
      expect(shown).toBe('');
    }
  });

  it("the head's name and hint show in a tooltip on hover and focus, and the hint describes it", () => {
    const { el, th } = setupIcons();
    const tip = th(1).querySelector<HTMLElement>('.bx-data-table-head-tip')!;
    expect(tip.getAttribute('aria-hidden')).toBe('true');
    expect(tip.textContent).toContain('Keep the rules working');
    expect(tip.textContent).toContain('still catch what they should');
    const button = th(1).querySelector<HTMLButtonElement>('button.bx-data-table-sort')!;
    const hint = el.querySelector(`#${button.getAttribute('aria-describedby')}`)!;
    expect(hint.textContent!.trim()).toContain('still catch what they should');
    // A head that does not sort takes focus itself, so the tooltip shows from the keyboard too.
    const ciHead = th(2).querySelector<HTMLElement>('.bx-data-table-hint-head')!;
    expect(ciHead.getAttribute('tabindex')).toBe('0');
    expect(ciHead.querySelector('.bx-data-table-head-tip')!.textContent).toContain(
      'The last run on main',
    );
  });

  it('Escape anywhere hides a shown tooltip until the head loses focus or the pointer leaves', () => {
    const { fixture, th } = setupIcons();
    const head = th(1);
    head.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    // Escape anywhere, with focus outside the head (WCAG 1.4.13).
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(head.hasAttribute('data-tip-hidden')).toBe(true);
    head.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(head.hasAttribute('data-tip-hidden')).toBe(false);
  });

  it('an icon head with no hint and no sort still takes focus for its tooltip', () => {
    const fixture = TestBed.createComponent(IconHost);
    fixture.componentInstance.columns = [{ id: 'name', label: 'Project', icon: 'record' }];
    fixture.detectChanges();
    const head = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      'thead .bx-data-table-hint-head',
    )!;
    expect(head.getAttribute('tabindex')).toBe('0');
    expect(head.hasAttribute('aria-describedby')).toBe(false);
    expect(head.querySelector('.bx-data-table-head-tip')!.textContent!.trim()).toBe('Project');
  });

  it('an icon head still sorts', () => {
    const { fixture, el, th } = setupIcons();
    th(1).querySelector<HTMLButtonElement>('button.bx-data-table-sort')!.click();
    fixture.detectChanges();
    expect(th(1).getAttribute('aria-sort')).toBe('ascending');
    const names = [...el.querySelectorAll('tbody tr')].map((tr) =>
      tr.querySelector('td')!.textContent!.trim(),
    );
    expect(names).toEqual(['Relay', 'Antenna']);
  });

  it('a centred column centres its head and its cells', () => {
    const { el, th } = setupIcons();
    expect(th(1).style.textAlign).toBe('center');
    for (const tr of el.querySelectorAll('tbody tr'))
      expect(tr.querySelectorAll<HTMLElement>('td')[2]!.style.textAlign).toBe('center');
  });
});

@Component({
  imports: [BxDataTable],
  template: `
    <bx-data-table
      label="Relays"
      [columns]="columns"
      [rows]="rows"
      [selectedRow]="selected()"
    />
  `,
})
class SelectedHost {
  readonly columns = COLUMNS;
  readonly rows = ROWS;
  readonly selected = signal<string | null>(null);
}

describe('BxDataTable selected row (F-044-T07)', () => {
  function setupSelected() {
    const fixture = TestBed.createComponent(SelectedHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const rows = () => [...el.querySelectorAll<HTMLElement>('tbody tr')];
    const state = () =>
      rows().map((tr) => [
        tr.querySelector('td')!.textContent!.trim(),
        tr.getAttribute('aria-current'),
      ]);
    return { fixture, el, rows, state };
  }

  it('no row is selected by default and no row carries aria-current', () => {
    const { state } = setupSelected();
    expect(state()).toEqual([
      ['Relay north', null],
      ['Relay south', null],
      ['Relay east', null],
    ]);
  });

  it('the row the host names is aria-current; the others carry nothing', () => {
    const { fixture, state } = setupSelected();
    fixture.componentInstance.selected.set('south');
    fixture.detectChanges();
    expect(state()).toEqual([
      ['Relay north', null],
      ['Relay south', 'true'],
      ['Relay east', null],
    ]);
  });

  it('sorting keeps the selected row', () => {
    const { fixture, el, state } = setupSelected();
    fixture.componentInstance.selected.set('south');
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('thead button')!.click();
    fixture.detectChanges();
    expect(state()).toEqual([
      ['Relay east', null],
      ['Relay north', null],
      ['Relay south', 'true'],
    ]);
  });
});
