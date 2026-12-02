import { Component, computed, input, output, signal } from '@angular/core';
import { BxIcon } from '@voidbrain/bricks/components';

export type TableAlignment = 'start' | 'end';
export type SortDirection = 'ascending' | 'descending';

/** One column: its `id` keys the cells, `label` heads it; `sortable` adds a sort button, `align` places the text. */
export interface TableColumn {
  readonly id: string;
  readonly label: string;
  readonly sortable?: boolean;
  readonly align?: TableAlignment;
}

/** One row, keyed by `id`; `cells` holds the text value per column id (a missing cell reads as empty). */
export interface TableRow {
  readonly id: string;
  readonly cells: Readonly<Record<string, string>>;
}

/** The active sort: a column id and a direction. */
export interface TableSort {
  readonly column: string;
  readonly direction: SortDirection;
}

/**
 * A data table with keyed rows (`track row.id`) and sortable headers. A sortable header is a button cycling
 * none → ascending → descending → none, reported with `aria-sort` and a chevron; the table sorts its rows by the
 * active column's cell text (numbers in text compare numerically) and emits `sortChange` with the new state, or
 * null when the sort clears. With `selectable` the first cell of every row is a button emitting `rowSelect` with
 * the row id. Cells are text, never markup; the consumer decides what a select does and shows its own empty state.
 */
@Component({
  selector: 'bx-data-table',
  imports: [BxIcon],
  template: `
    <div class="scroll">
      <table class="table" [attr.aria-label]="label()">
        <thead>
          <tr>
            @for (column of columns(); track column.id) {
              <th
                scope="col"
                [attr.aria-sort]="ariaSort(column)"
                [style.text-align]="column.align ?? 'start'"
              >
                @if (column.sortable) {
                  <button type="button" class="sort" (click)="cycleSort(column)">
                    {{ column.label }}
                    @if (sort()?.column === column.id) {
                      <bx-icon
                        [name]="sort()!.direction === 'ascending' ? 'chevron-up' : 'chevron-down'"
                      />
                    }
                  </button>
                } @else {
                  {{ column.label }}
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of sortedRows(); track row.id) {
            <tr>
              @for (column of columns(); track column.id) {
                <td [style.text-align]="column.align ?? 'start'">
                  @if (selectable() && $first) {
                    <button type="button" class="select" (click)="rowSelect.emit(row.id)">
                      {{ row.cells[column.id] ?? '' }}
                    </button>
                  } @else {
                    {{ row.cells[column.id] ?? '' }}
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .scroll {
      overflow-x: auto;
    }
    .table {
      inline-size: 100%;
      border-collapse: collapse;
      background: var(--bx-data-table-bg);
      color: var(--bx-data-table-fg);
    }
    th,
    td {
      padding: var(--bx-data-table-padding);
      border-bottom: var(--bx-line-width) solid var(--bx-data-table-border);
      text-align: start;
      overflow-wrap: anywhere;
    }
    thead th {
      color: var(--bx-data-table-header-fg);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
    }
    .sort {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      cursor: pointer;
      transition: color var(--bx-duration-fast) var(--bx-easing-standard);
    }
    th[aria-sort='ascending'] .sort,
    th[aria-sort='descending'] .sort {
      color: var(--bx-data-table-sort);
    }
    .select {
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    @media (prefers-reduced-motion: reduce) {
      .sort {
        transition: none;
      }
    }
  `,
})
export class BxDataTable {
  /** Names the table. */
  readonly label = input.required<string>();
  readonly columns = input.required<readonly TableColumn[]>();
  readonly rows = input.required<readonly TableRow[]>();
  /** The first cell of every row becomes a button that emits `rowSelect` with the row id. */
  readonly selectable = input(false);
  readonly rowSelect = output<string>();
  /** The new sort after a header cycle, or null when the sort clears. */
  readonly sortChange = output<TableSort | null>();

  protected readonly sort = signal<TableSort | null>(null);

  protected readonly sortedRows = computed<readonly TableRow[]>(() => {
    const active = this.sort();
    const rows = this.rows();
    if (!active) return rows;
    const direction = active.direction === 'ascending' ? 1 : -1;
    return [...rows].sort(
      (a, b) =>
        direction *
        (a.cells[active.column] ?? '').localeCompare(b.cells[active.column] ?? '', undefined, {
          numeric: true,
        }),
    );
  });

  /** `aria-sort` for a sortable column: its direction when active, `none` otherwise; null when not sortable. */
  protected ariaSort(column: TableColumn): SortDirection | 'none' | null {
    if (!column.sortable) return null;
    const active = this.sort();
    return active?.column === column.id ? active.direction : 'none';
  }

  /** Cycle none → ascending → descending → none on this column and emit the new state. */
  protected cycleSort(column: TableColumn): void {
    const current = this.sort();
    const next: TableSort | null =
      current?.column !== column.id
        ? { column: column.id, direction: 'ascending' }
        : current.direction === 'ascending'
          ? { column: column.id, direction: 'descending' }
          : null;
    this.sort.set(next);
    this.sortChange.emit(next);
  }
}
