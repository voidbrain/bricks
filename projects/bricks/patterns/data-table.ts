import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  type TemplateRef,
} from '@angular/core';
import { isIconName, type IconName } from '@voidbrain/bricks/foundations';
import {
  AREA_COLOR_TOKEN,
  BxIcon,
  BxMeter,
  chartToneColor,
  type ChartTone,
  type WorkGraphAreaColor,
} from '@voidbrain/bricks/components';

export type TableAlignment = 'start' | 'center' | 'end';
export type SortDirection = 'ascending' | 'descending';
export type TableMarkState = 'fine' | 'due' | 'overdue' | 'unknown';

export interface TableIconCell {
  readonly kind: 'icon';
  readonly icon: string;
  readonly name: string;
  /** F-042-T02: an optional chart tone, drawn as a small swatch before the icon (a project's fixed colour). */
  readonly tone?: ChartTone;
}

export interface TableMarkCell {
  readonly kind: 'mark';
  readonly state: TableMarkState;
  readonly label?: string;
  readonly hint?: string;
  readonly expandable?: boolean;
}

export interface TableLinkCell {
  readonly kind: 'link';
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

export interface TableActionItem {
  readonly id: string;
  /** The button's visible text, and its accessible name unless `name` gives one. */
  readonly label: string;
  /** F-044-T04: the button's accessible name when the short `label` does not say what it acts on ("Open Local core"); start it with the label. */
  readonly name?: string;
  readonly tone?: 'accent' | 'danger' | 'neutral';
}

export interface TableActionsCell {
  readonly kind: 'actions';
  readonly actions: readonly TableActionItem[];
}

/**
 * F-044-T01: a text cell with a square in an area colour before it; the text names and sorts the cell.
 * The colour is one of Bricks' area slots (`colorSlot`) or, F-044-T02, any CSS colour custom property
 * (`colorToken`, such as `--app-area-3`), so a consumer draws its own area colours.
 */
export type TableAreaCell = {
  readonly kind: 'area';
  readonly label: string;
} & (
  | { readonly colorSlot: WorkGraphAreaColor; readonly colorToken?: never }
  | { readonly colorToken: string; readonly colorSlot?: never }
);

const CUSTOM_PROPERTY = /^--[A-Za-z0-9_-]+$/;

/**
 * F-044-T03: completion as a bar (`bx-meter`, `value` of `max`, named by `words` for screen readers) beside its
 * number (`label`); the column sorts by `value`. An optional `colorToken` (a CSS colour custom property) colours the bar.
 */
export interface TableMeterCell {
  readonly kind: 'meter';
  readonly value: number;
  readonly max: number;
  readonly label: string;
  readonly words: string;
  readonly colorToken?: string;
}

/** F-044-T05: a mark after a text cell's text: a short glyph or word, named by `name` for screen readers and on hover. */
export interface TableTextMark {
  readonly glyph: string;
  readonly name: string;
}

/**
 * F-044-T05: text that keeps a longer form: `label` is the visible text (it sorts the cell unless the row's `sort`
 * says otherwise), `hint` the full form as its title and a visually hidden line, `marks` follow the text, each
 * named. Without a hint, marks or an icon it draws as a string cell does.
 */
export interface TableTextCell {
  readonly kind: 'text';
  readonly label: string;
  /** F-044-T08: an icon before the text, hidden from screen readers: the word says the same. */
  readonly icon?: IconName;
  /** The icon's status colour, muted by default. */
  readonly tone?: 'ok' | 'danger' | 'warn' | 'accent' | 'muted';
  readonly hint?: string;
  /** F-044-T09: the cell takes focus and shows its `hint` in a tip on hover and focus, instead of as its title. */
  readonly tip?: boolean;
  readonly marks?: readonly TableTextMark[];
}

export type TableCell =
  | string
  | TableTextCell
  | TableIconCell
  | TableMarkCell
  | TableLinkCell
  | TableActionsCell
  | TableAreaCell
  | TableMeterCell;

/** One column: its `id` keys the cells, `label` heads it; `sortable` adds a sort button, `align` places the text, `hint` explains the column on hover/focus and for screen readers. */
export interface TableColumn {
  readonly id: string;
  readonly label: string;
  readonly sortable?: boolean;
  readonly align?: TableAlignment;
  readonly hint?: string;
  /** B-046-T01: the one column whose text wraps (a title or description) and takes the remaining width; every other cell stays on one line. */
  readonly wrap?: boolean;
  /** F-003-T12: the column's cells and action labels never break, whatever the table's width; a narrow table scrolls. */
  readonly nowrap?: boolean;
  /** F-003-T12: the column is the row's title: its cells draw in primary text at a medium weight. */
  readonly emphasis?: boolean;
  /** F-003-T12: the column is secondary: its cells draw in muted text. */
  readonly muted?: boolean;
  /** B-047-T01: the column holding the host's own order (a rank number): shown, sortable, and the default sort, ascending before any click and after a header's third click. */
  readonly order?: boolean;
  /**
   * F-044-T06: the head draws this icon alone (a bx-icon name, or a short symbol such as ✓); `label` and `hint` show in a
   * tooltip on hover and focus, and `label` stays the head's accessible name.
   */
  readonly icon?: string;
}

/** One row, keyed by `id`; `cells` holds a string or structured cell per column id; `sort` (F-003-T08) gives a column a value to sort by instead of its cell's text, such as a day for a date written in words; `group` (F-003-T09) names the id of the group row it draws under and folds with; `groupLabel` (B-071-T01) names a group row's fold button. */
export interface TableRow {
  readonly id: string;
  readonly cells: Readonly<Record<string, TableCell>>;
  readonly sort?: Readonly<Record<string, string | number>>;
  readonly expandable?: boolean;
  readonly group?: string;
  readonly groupLabel?: string;
}

/** The active sort: a column id and a direction. */
export interface TableSort {
  readonly column: string;
  readonly direction: SortDirection;
}

export interface TableCellActionEvent {
  readonly rowId: string;
  readonly columnId: string;
  readonly actionId: string;
}

/** F-044-T09: a text cell on the page. */
interface CellAt {
  readonly by: 'pointer' | 'focus';
  readonly cell: HTMLElement;
  readonly rowId: string;
  readonly columnId: string;
}

const MARK_GLYPHS: Readonly<Record<TableMarkState, string>> = {
  fine: '✓',
  due: '•',
  overdue: '✗',
  unknown: '?',
};

let nextTableId = 0;

function cellSortText(cell: TableCell | undefined): string {
  if (cell === undefined) return '';
  if (typeof cell === 'string') return cell;
  if (cell.kind === 'icon') return cell.name;
  if (cell.kind === 'mark') return cell.label ?? cell.state;
  if (cell.kind === 'link' || cell.kind === 'area' || cell.kind === 'meter' || cell.kind === 'text')
    return cell.label;
  return cell.actions.map((a) => a.label).join(' ');
}

function cellSortKey(cell: TableCell | undefined): string | number {
  return typeof cell === 'object' && cell.kind === 'meter' ? cell.value : cellSortText(cell);
}

/** The text of a cell that draws as a string: a string, or a text cell with no hint, marks or icon; else null. */
function plainText(cell: TableCell | undefined): string | null {
  if (cell === undefined || typeof cell === 'string') return cell ?? '';
  return cell.kind === 'text' && cell.hint === undefined && !cell.marks?.length && !cell.icon
    ? cell.label
    : null;
}

function tokenColor(token: string | undefined): string | null {
  return token !== undefined && CUSTOM_PROPERTY.test(token) ? `var(${token})` : null;
}

/**
 * A data table with keyed rows (`track row.id`), sortable headers, optional header hints, rich cell
 * kinds (icon, mark, link, actions), and an optional in-place row panel projected by the consumer
 * (one open at a time, Escape closes and returns focus).
 */
@Component({
  selector: 'bx-data-table',
  host: { '(document:keydown.escape)': 'hideTip($event)' },
  imports: [BxIcon, BxMeter, NgTemplateOutlet],
  template: `
    <!-- B-009: focusable so a keyboard user can scroll a table wider than its box -->
    <div class="bx-data-table-scroll" tabindex="0" role="region" [attr.aria-label]="label()">
      <table class="bx-data-table-table" [attr.aria-label]="label()">
        <thead>
          <tr>
            @for (column of columns(); track column.id) {
              <th
                scope="col"
                [attr.aria-sort]="ariaSort(column)"
                [attr.data-wrap]="column.wrap ? '' : null"
                [attr.data-emphasis]="column.emphasis ? '' : null"
                [attr.data-tip-hidden]="tipHidden() === column.id ? '' : null"
                [style.text-align]="column.align ?? 'start'"
                (mouseenter)="tipOpen.set(column.icon ? column.id : null)"
                (focusin)="tipOpen.set(column.icon ? column.id : null)"
                (focusout)="closeTip()"
                (mouseleave)="closeTip()"
              >
                @if (column.sortable || column.order) {
                  <button
                    type="button"
                    class="bx-data-table-sort"
                    [attr.title]="column.icon ? null : (column.hint ?? null)"
                    [attr.aria-describedby]="column.hint ? hintId(column.id) : null"
                    (click)="cycleSort(column)"
                  >
                    <ng-container *ngTemplateOutlet="headLabel; context: { $implicit: column }" />
                    @if (shownSort()?.column === column.id) {
                      <bx-icon
                        [name]="
                          shownSort()!.direction === 'ascending' ? 'chevron-up' : 'chevron-down'
                        "
                      />
                    }
                  </button>
                } @else if (column.hint || column.icon) {
                  <!-- F-044-T06: an icon head takes focus, so its tooltip shows from the keyboard too. -->
                  <span
                    class="bx-data-table-hint-head"
                    tabindex="0"
                    [attr.title]="column.icon ? null : column.hint"
                    [attr.aria-describedby]="column.hint ? hintId(column.id) : null"
                  >
                    <ng-container *ngTemplateOutlet="headLabel; context: { $implicit: column }" />
                  </span>
                } @else {
                  <ng-container *ngTemplateOutlet="headLabel; context: { $implicit: column }" />
                }
                @if (column.hint) {
                  <span class="bx-data-table-sr-only" [id]="hintId(column.id)">{{ column.hint }}</span>
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of sortedRows(); track row.id) {
            <tr [attr.aria-current]="selectedRow() === row.id ? 'true' : null">
              @for (column of columns(); track column.id) {
                <td
                  [attr.data-wrap]="column.wrap ? '' : null"
                  [attr.data-nowrap]="column.nowrap ? '' : null"
                  [attr.data-emphasis]="column.emphasis ? '' : null"
                  [attr.data-muted]="column.muted ? '' : null"
                  [style.text-align]="column.align ?? 'start'"
                >
                  @let cell = row.cells[column.id];
                  @if ($first && groupIds().has(row.id)) {
                    <!-- F-003-T09: a group row folds the rows under it. -->
                    <button
                      type="button"
                      class="bx-data-table-fold"
                      [attr.aria-label]="foldName(row)"
                      [attr.aria-expanded]="!isFolded(row.id)"
                      (click)="toggleFold(row.id)"
                    >
                      <bx-icon [name]="isFolded(row.id) ? 'chevron-right' : 'chevron-down'" />
                    </button>
                  }
                  @let plain = plainText(cell);
                  @if (cell && typeof cell !== 'string' && plain === null) {
                    @switch (cell.kind) {
                      @case ('text') {
                        <span
                          class="bx-data-table-text-cell"
                          [attr.title]="cell.tip ? null : (cell.hint ?? null)"
                          [attr.tabindex]="cell.tip && cell.hint ? 0 : null"
                          (mouseenter)="reachCell('pointer', $event, row.id, column.id)"
                          (focus)="reachCell('focus', $event, row.id, column.id)"
                          (mouseleave)="leaveCellTip($event)"
                          (blur)="leaveCell('focus')"
                        >
                          @if (cell.icon) {
                            <bx-icon [name]="cell.icon" [attr.data-tone]="cell.tone ?? 'muted'" />
                          }
                          {{ cell.label }}
                          @if (cell.hint) {
                            <span class="bx-data-table-sr-only">{{ cell.hint }}</span>
                          }
                          @for (m of cell.marks ?? []; track $index) {
                            <span class="bx-data-table-text-mark" [attr.title]="m.name">
                              <span aria-hidden="true">{{ m.glyph }}</span>
                              <span class="bx-data-table-sr-only">{{ m.name }}</span>
                            </span>
                          }
                        </span>
                      }
                      @case ('icon') {
                        @if (row.expandable && $first && rowPanel()) {
                          <!-- F-006-T16: a first-column icon opens the row panel, as a text first cell does. -->
                          <button
                            type="button"
                            class="bx-data-table-select bx-data-table-icon-cell"
                            [attr.title]="cell.name"
                            [attr.aria-expanded]="isPanelOpen(row.id, null)"
                            (click)="togglePanel(row.id, null, $event)"
                          >
                            @if (cell.tone) {
                              <span
                                class="bx-data-table-icon-tone"
                                aria-hidden="true"
                                [style.background]="toneColor(cell.tone)"
                              ></span>
                            }
                            <span aria-hidden="true">{{ cell.icon }}</span>
                            <span class="bx-data-table-sr-only">{{ cell.name }}</span>
                          </button>
                        } @else {
                          <span class="bx-data-table-icon-cell" [attr.title]="cell.name">
                            @if (cell.tone) {
                              <span
                                class="bx-data-table-icon-tone"
                                aria-hidden="true"
                                [style.background]="toneColor(cell.tone)"
                              ></span>
                            }
                            <span aria-hidden="true">{{ cell.icon }}</span>
                            <span class="bx-data-table-sr-only">{{ cell.name }}</span>
                          </span>
                        }
                      }
                      @case ('mark') {
                        @if (cell.expandable || row.expandable) {
                          <button
                            type="button"
                            class="bx-data-table-mark-btn"
                            [attr.data-state]="cell.state"
                            [attr.title]="cell.hint ?? cell.label ?? cell.state"
                            [attr.aria-expanded]="isPanelOpen(row.id, column.id)"
                            (click)="togglePanel(row.id, column.id, $event)"
                          >
                            <span aria-hidden="true">{{ glyph(cell.state) }}</span>
                            <span class="bx-data-table-sr-only">{{ cell.label ?? cell.state }}</span>
                          </button>
                        } @else {
                          <span
                            class="bx-data-table-mark"
                            [attr.data-state]="cell.state"
                            [attr.title]="cell.hint ?? cell.label ?? cell.state"
                          >
                            <span aria-hidden="true">{{ glyph(cell.state) }}</span>
                            <span class="bx-data-table-sr-only">{{ cell.label ?? cell.state }}</span>
                          </span>
                        }
                      }
                      @case ('link') {
                        <a
                          class="bx-data-table-link"
                          [href]="cell.href"
                          [attr.target]="cell.external ? '_blank' : null"
                          [attr.rel]="cell.external ? 'noopener noreferrer' : null"
                        >
                          {{ cell.label }}
                        </a>
                      }
                      @case ('area') {
                        <span class="bx-data-table-area-cell">
                          <span
                            class="bx-data-table-area-square"
                            aria-hidden="true"
                            [style.background]="areaColor(cell)"
                          ></span>
                          {{ cell.label }}
                        </span>
                      }
                      @case ('meter') {
                        <span class="bx-data-table-meter-cell">
                          <bx-meter
                            class="bx-data-table-meter-bar"
                            [label]="cell.words"
                            [value]="cell.value"
                            [max]="cell.max"
                            [style.--tone]="meterColor(cell)"
                          />
                          <span class="bx-data-table-meter-number">{{ cell.label }}</span>
                        </span>
                      }
                      @case ('actions') {
                        <span class="bx-data-table-actions">
                          @for (a of cell.actions; track a.id) {
                            <button
                              type="button"
                              class="bx-data-table-action"
                              [attr.data-tone]="a.tone ?? 'neutral'"
                              [attr.aria-label]="a.name ?? null"
                              (click)="
                                cellAction.emit({
                                  rowId: row.id,
                                  columnId: column.id,
                                  actionId: a.id,
                                })
                              "
                            >
                              {{ a.label }}
                            </button>
                          }
                        </span>
                      }
                    }
                  } @else if (selectable() && $first) {
                    <button type="button" class="bx-data-table-select" (click)="rowSelect.emit(row.id)">
                      {{ plain }}
                    </button>
                  } @else if (row.expandable && $first && rowPanel()) {
                    <button
                      type="button"
                      class="bx-data-table-select"
                      [attr.aria-expanded]="isPanelOpen(row.id, null)"
                      (click)="togglePanel(row.id, null, $event)"
                    >
                      {{ plain }}
                    </button>
                  } @else {
                    {{ plain }}
                  }
                </td>
              }
            </tr>
            @if (rowPanel(); as tpl) {
              @if (panelOpen()?.rowId === row.id) {
                <tr
                  class="bx-data-table-panel-row"
                  data-testid="bx-dt-panel"
                  (keydown.escape)="closePanel()"
                >
                  <td [attr.colspan]="columns().length">
                    <ng-container
                      [ngTemplateOutlet]="tpl"
                      [ngTemplateOutletContext]="{
                        $implicit: row,
                        columnId: panelOpen()!.columnId,
                      }"
                    />
                  </td>
                </tr>
              }
            }
          }
        </tbody>
      </table>
    </div>
    @if (shownTip(); as shown) {
      <div class="bx-data-table-tip" popover="manual" aria-hidden="true" #tip (mouseleave)="leaveCellTip($event)">{{ shown.hint }}</div>
    }
    <!-- F-044-T06: an icon head shows the icon alone; its label is read, and label and hint show in a tooltip. -->
    <ng-template #headLabel let-column>
      @if (column.icon) {
        @if (isIcon(column.icon)) {
          <bx-icon class="bx-data-table-head-icon" [name]="column.icon" />
        } @else {
          <span class="bx-data-table-head-icon" aria-hidden="true">{{ column.icon }}</span>
        }
        <span class="bx-data-table-sr-only">{{ column.label }}</span>
        <span class="bx-data-table-head-tip" aria-hidden="true">
          <strong>{{ column.label }}</strong>
          @if (column.hint) {
            <span>{{ column.hint }}</span>
          }
        </span>
      } @else {
        {{ column.label }}
      }
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-data-table-scroll {
      /* B-011-T01: the box holds the sr-only header hints, so hints of columns past it never widen the page. */
      position: relative;
      overflow-x: auto;
    }
    .bx-data-table-scroll:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-data-table-table {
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
      /* B-046-T01: short cells (IDs, numbers, counts, days, states, actions) never break; a narrow table scrolls. */
      white-space: nowrap;
    }
    /* B-046-T01: the wrap column (a title or description) takes the remaining width and alone wraps. */
    td[data-wrap] {
      inline-size: 100%;
      min-inline-size: 12rem;
      white-space: normal;
      overflow-wrap: anywhere;
    }
    /* F-003-T12: an explicit nowrap column never breaks, even beside a wrap column's rules. */
    td[data-nowrap] {
      white-space: nowrap;
      overflow-wrap: normal;
    }
    /* F-003-T12: the row's title column in primary text at a medium weight; a muted column in muted text. */
    td[data-emphasis] {
      color: var(--bx-text);
      font-weight: var(--bx-font-weight-medium);
    }
    td[data-muted] {
      color: var(--bx-text-muted);
    }
    thead th {
      color: var(--bx-data-table-header-fg);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
      white-space: nowrap;
    }
    /* F-044-T06: the tooltip of an icon head, under it, on hover and focus; Escape hides it (WCAG 1.4.13). */
    th {
      position: relative;
    }
    .bx-data-table-head-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 24px;
      min-block-size: 24px;
    }
    /* A symbol head as large as an icon head. */
    span.bx-data-table-head-icon {
      font-size: var(--bx-icon-size);
    }
    .bx-data-table-head-tip {
      display: none;
      position: absolute;
      inset-block-start: 100%;
      inset-inline-start: 0;
      z-index: 1;
      inline-size: max-content;
      max-inline-size: 16rem;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-weight: var(--bx-font-weight-regular);
      text-align: start;
      white-space: normal;
    }
    .bx-data-table-head-tip strong {
      display: block;
      font-weight: var(--bx-font-weight-medium);
    }
    th:hover .bx-data-table-head-tip,
    th:focus-within .bx-data-table-head-tip {
      display: block;
    }
    th[data-tip-hidden] .bx-data-table-head-tip {
      display: none;
    }
    /* F-044-T07: the selected row: a tinted surface and an accent bar at its start, so colour is never the only cue. */
    tr[aria-current='true'] > td {
      background: var(--bx-surface-sunken);
    }
    tr[aria-current='true'] > td:first-child {
      box-shadow: inset 4px 0 0 var(--bx-accent);
    }
    tr[aria-current='true'] > td:first-child:dir(rtl) {
      box-shadow: inset -4px 0 0 var(--bx-accent);
    }
    /* The last column's tooltip opens towards the start, so it stays inside the table. */
    th:last-child .bx-data-table-head-tip {
      inset-inline-start: auto;
      inset-inline-end: 0;
    }
    .bx-data-table-hint-head {
      text-decoration: underline dotted;
      text-underline-offset: 2px;
      cursor: help;
    }
    .bx-data-table-sort {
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
    th[aria-sort='ascending'] .bx-data-table-sort,
    th[aria-sort='descending'] .bx-data-table-sort {
      color: var(--bx-data-table-sort);
    }
    .bx-data-table-select {
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .bx-data-table-fold {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 24px;
      min-block-size: 24px;
      margin-inline-end: var(--bx-space-1);
      padding: 0;
      border: 0;
      border-radius: var(--bx-radius-sm);
      background: none;
      color: inherit;
      vertical-align: middle;
      cursor: pointer;
    }
    .bx-data-table-fold:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-data-table-icon-cell {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      white-space: nowrap;
    }
    .bx-data-table-text-cell {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-data-table-text-mark {
      flex: none;
    }
    /* The word keeps the line of its row; the icon stands beside its middle. */
    .bx-data-table-text-cell:has(> bx-icon) {
      align-items: baseline;
    }
    .bx-data-table-text-cell bx-icon {
      flex: none;
      align-self: center;
      color: var(--bx-text-muted);
    }
    .bx-data-table-text-cell bx-icon[data-tone='ok'] {
      color: var(--bx-ok);
    }
    .bx-data-table-text-cell bx-icon[data-tone='danger'] {
      color: var(--bx-danger);
    }
    .bx-data-table-text-cell bx-icon[data-tone='warn'] {
      color: var(--bx-warn);
    }
    .bx-data-table-text-cell bx-icon[data-tone='accent'] {
      color: var(--bx-accent);
    }
    .bx-data-table-text-cell:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    /* F-044-T09: in the browser's top layer, so the table's scroll box never cuts it; drawn as an icon head's tip. */
    .bx-data-table-tip {
      position: fixed;
      inset: auto;
      box-sizing: border-box;
      inline-size: max-content;
      max-inline-size: min(22rem, calc(100vw - 2 * var(--bx-space-2)));
      margin: 0;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    /* F-042-T02: a tone swatch before the icon, bordered as the area square so it keeps 3:1 on the surface. */
    .bx-data-table-icon-tone {
      flex: none;
      inline-size: 0.5rem;
      block-size: 0.75rem;
      border: 1px solid var(--bx-text-muted);
      border-radius: 2px;
    }
    .bx-data-table-area-cell {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-2);
    }
    /* F-044-T01: the square's border keeps 3:1 against the table surface whatever the area colour. */
    .bx-data-table-area-square {
      flex: none;
      inline-size: 0.75rem;
      block-size: 0.75rem;
      border: 1px solid var(--bx-text-muted);
      border-radius: 2px;
    }
    /* F-044-T03: at a narrow width the bar shrinks before the number wraps. */
    .bx-data-table-meter-cell {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-data-table-meter-bar {
      flex: 0 1 5rem;
      min-inline-size: 1.5rem;
    }
    .bx-data-table-meter-number {
      flex: none;
      white-space: nowrap;
    }
    .bx-data-table-select.bx-data-table-icon-cell {
      justify-content: center;
      min-inline-size: 24px;
      min-block-size: 24px;
    }
    .bx-data-table-mark,
    .bx-data-table-mark-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 24px;
      min-block-size: 24px;
      white-space: nowrap;
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-data-table-mark-btn {
      border: var(--bx-line-width) solid transparent;
      border-radius: var(--bx-radius-sm);
      background: transparent;
      cursor: pointer;
    }
    .bx-data-table-mark-btn[aria-expanded='true'] {
      border-color: var(--bx-accent);
      background: var(--bx-surface-sunken);
    }
    [data-state='fine'] {
      color: var(--bx-ok);
    }
    [data-state='due'] {
      color: var(--bx-warn);
    }
    [data-state='overdue'] {
      color: var(--bx-danger);
    }
    [data-state='unknown'] {
      color: var(--bx-text-muted);
    }
    .bx-data-table-link {
      color: var(--bx-accent);
      text-decoration: underline;
      white-space: nowrap;
    }
    .bx-data-table-actions {
      display: inline-flex;
      flex-wrap: nowrap;
      gap: var(--bx-space-1);
    }
    .bx-data-table-action {
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: 2px var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      /* F-003-T12: an action's label breaks never; the button wraps as a whole in the cell. */
      white-space: nowrap;
      cursor: pointer;
    }
    .bx-data-table-action[data-tone='accent'] {
      background: var(--bx-accent);
      border-color: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-data-table-action[data-tone='danger'] {
      border-color: var(--bx-danger);
      color: var(--bx-danger);
    }
    .bx-data-table-panel-row td {
      background: var(--bx-surface-sunken);
    }
    .bx-data-table-sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-data-table-sort {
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
  /** Optional consumer-projected panel rendered in place below the expanded row (one open at a time). */
  readonly rowPanel = input<TemplateRef<{
    $implicit: TableRow;
    columnId: string | null;
  }> | null>(null);
  readonly panelOpen = model<{ rowId: string; columnId: string | null } | null>(null);
  /** F-003-T09: ids of the group rows whose rows are folded away; bind two-way to keep them. */
  readonly folded = model<readonly string[]>([]);
  /** B-071-T01: the column whose text names a group row's fold button; a row's `groupLabel` wins, the first cell is the fallback. */
  readonly groupLabelColumn = input<string | null>(null);
  /** F-044-T07: the id of the row the host has selected, marked aria-current (a plain table has no selection pattern) and drawn selected; none by default. */
  readonly selectedRow = input<string | null>(null);
  readonly rowSelect = output<string>();
  /** The new sort after a header cycle, or null when the sort clears. */
  readonly sortChange = output<TableSort | null>();
  /** Emitted when a button in an `actions` cell is clicked. */
  readonly cellAction = output<TableCellActionEvent>();

  protected readonly sort = signal<TableSort | null>(null);
  /** F-044-T06: the column whose head tooltip Escape hid, until focus or the pointer leaves the head. */
  protected readonly tipHidden = signal<string | null>(null);
  /** F-044-T06: the icon head under the pointer or focus, whose tooltip shows. */
  protected readonly tipOpen = signal<string | null>(null);

  protected closeTip(): void {
    this.tipOpen.set(null);
    this.tipHidden.set(null);
  }

  /** WCAG 1.4.13: Escape anywhere hides a shown tooltip without moving the pointer or focus; nothing else hears it. */
  protected hideTip(event: Event): void {
    if (this.shownTip()) {
      this.reached.set([]);
      event.stopPropagation();
      return;
    }
    const open = this.tipOpen();
    if (open === null || this.tipHidden() === open) return;
    this.tipHidden.set(open);
    event.stopPropagation();
  }

  /** F-044-T09: the text cells under the pointer and with the focus, the one reached last first. */
  private readonly reached = signal<readonly CellAt[]>([]);
  /** The first of them whose row gives a reason now, and that reason. */
  protected readonly shownTip = computed(() => {
    for (const at of this.reached()) {
      const cell = this.rows().find((row) => row.id === at.rowId)?.cells[at.columnId];
      if (cell && typeof cell !== 'string' && cell.kind === 'text' && cell.tip && cell.hint)
        return { cell: at.cell, hint: cell.hint };
    }
    return null;
  });
  private readonly tip = viewChild<ElementRef<HTMLElement>>('tip');

  constructor() {
    afterRenderEffect(() => {
      this.sortedRows();
      this.placeTip();
    });
    // Any scroll moves the cell: the page's, the table's, or a box's around it.
    const move = () => this.placeTip();
    document.addEventListener('scroll', move, { capture: true, passive: true });
    inject(DestroyRef).onDestroy(() => document.removeEventListener('scroll', move, true));
  }

  protected reachCell(by: CellAt['by'], event: Event, rowId: string, columnId: string): void {
    const cell = event.currentTarget as HTMLElement;
    this.reached.update((all) => [
      { by, cell, rowId, columnId },
      ...all.filter((at) => at.by !== by),
    ]);
  }

  protected leaveCell(by: CellAt['by']): void {
    this.reached.update((all) => all.filter((at) => at.by !== by));
  }

  /** The pointer may go from the cell to its tip and back. */
  protected leaveCellTip(event: MouseEvent): void {
    const to = event.relatedTarget as Node | null;
    const pointed = this.reached().find((at) => at.by === 'pointer');
    if (pointed?.cell.contains(to) || this.tip()?.nativeElement.contains(to)) return;
    this.leaveCell('pointer');
  }

  /** Under its cell, or above it where there is no room, inside the window; gone with its row. */
  private placeTip(): void {
    if (this.reached().some((at) => !at.cell.isConnected))
      this.reached.update((all) => all.filter((at) => at.cell.isConnected));
    const cell = this.shownTip()?.cell;
    const tip = this.tip()?.nativeElement;
    if (!cell || !tip) return;
    // Without the top layer (a test's page) it stands where it is.
    if (tip.showPopover && !tip.matches(':popover-open')) tip.showPopover();
    const at = cell.getBoundingClientRect();
    // A cell scrolled out of the table's own box takes its tip along.
    const box = cell.closest('.bx-data-table-scroll')!.getBoundingClientRect();
    tip.style.visibility = at.right < box.left || at.left > box.right ? 'hidden' : '';
    const [w, h] = [tip.offsetWidth, tip.offsetHeight];
    tip.style.left = `${Math.max(4, Math.min(at.left, innerWidth - w - 4))}px`;
    tip.style.top = `${at.bottom + h > innerHeight - 4 ? Math.max(4, at.top - h) : at.bottom}px`;
  }

  protected readonly isIcon = isIconName;
  private readonly tableUid = `bx-dt-${++nextTableId}`;
  private panelTrigger: HTMLElement | null = null;

  /** B-047-T01: the sort a header shows: the active one, or ascending on the order column (the host's order). */
  protected readonly shownSort = computed<TableSort | null>(() => {
    const order = this.columns().find((column) => column.order);
    return this.sort() ?? (order ? { column: order.id, direction: 'ascending' } : null);
  });

  /** Ids of the rows that another row names as its group. */
  protected readonly groupIds = computed(() => {
    const ids = new Set(this.rows().map((row) => row.id));
    return new Set(
      this.rows()
        .map((row) => row.group)
        .filter((group): group is string => group !== undefined && ids.has(group)),
    );
  });

  /** The rows in display order: sorted if a sort is active, each row under its group row, folded rows left out. */
  protected readonly sortedRows = computed<readonly TableRow[]>(() => {
    const active = this.sort();
    const groups = this.groupIds();
    const folded = new Set(this.folded());
    let rows = this.rows();
    if (active) {
      const direction = active.direction === 'ascending' ? 1 : -1;
      const key = (row: TableRow) =>
        row.sort?.[active.column] ?? cellSortKey(row.cells[active.column]);
      rows = [...rows].sort((a, b) => {
        const x = key(a);
        const y = key(b);
        if (typeof x === 'number' && typeof y === 'number') return direction * (x - y);
        return direction * String(x).localeCompare(String(y), undefined, { numeric: true });
      });
    }
    if (groups.size === 0) return rows;
    const inGroup = (row: TableRow) => row.group !== undefined && groups.has(row.group);
    return rows
      .filter((row) => !inGroup(row))
      .flatMap((row) =>
        groups.has(row.id) && !folded.has(row.id)
          ? [row, ...rows.filter((child) => inGroup(child) && child.group === row.id)]
          : [row],
      );
  });

  protected cellText(cell: TableCell | undefined): string {
    return cellSortText(cell);
  }

  protected plainText(cell: TableCell | undefined): string | null {
    return plainText(cell);
  }

  /** B-071-T01: never unnamed: groupLabel, the configured column, the first cell, then the row id. */
  protected foldName(row: TableRow): string {
    const column = this.groupLabelColumn();
    const first = this.columns()[0]?.id;
    return (
      row.groupLabel ||
      (column === null ? '' : this.cellText(row.cells[column])) ||
      (first === undefined ? '' : this.cellText(row.cells[first])) ||
      row.id
    );
  }

  protected isFolded(rowId: string): boolean {
    return this.folded().includes(rowId);
  }

  protected toggleFold(rowId: string): void {
    this.folded.update((ids) =>
      ids.includes(rowId) ? ids.filter((id) => id !== rowId) : [...ids, rowId],
    );
  }

  /** The square's colour: the slot's token, or `var(colorToken)` when it names a custom property; else none. */
  protected toneColor(tone: ChartTone): string {
    return chartToneColor(tone);
  }

  protected areaColor(cell: TableAreaCell): string | null {
    return cell.colorSlot ? AREA_COLOR_TOKEN[cell.colorSlot] : tokenColor(cell.colorToken);
  }

  /** The bar's colour from the cell's `colorToken` over bx-meter's tone; none keeps the meter's own. */
  protected meterColor(cell: TableMeterCell): string | null {
    return tokenColor(cell.colorToken);
  }

  protected hintId(columnId: string): string {
    return `${this.tableUid}-hint-${columnId}`;
  }

  protected glyph(state: TableMarkState): string {
    return MARK_GLYPHS[state];
  }

  protected isPanelOpen(rowId: string, columnId: string | null): boolean {
    const cur = this.panelOpen();
    return cur !== null && cur.rowId === rowId && cur.columnId === columnId;
  }

  protected togglePanel(rowId: string, columnId: string | null, ev: MouseEvent): void {
    if (this.isPanelOpen(rowId, columnId)) {
      this.panelOpen.set(null);
      this.panelTrigger = null;
      return;
    }
    this.panelTrigger = ev.currentTarget as HTMLElement | null;
    this.panelOpen.set({ rowId, columnId });
  }

  protected closePanel(): void {
    this.panelOpen.set(null);
    this.panelTrigger?.focus();
    this.panelTrigger = null;
  }

  /** `aria-sort` for a sortable or order column: its direction when shown, `none` otherwise; null when not sortable. */
  protected ariaSort(column: TableColumn): SortDirection | 'none' | null {
    if (!column.sortable && !column.order) return null;
    const active = this.shownSort();
    return active?.column === column.id ? active.direction : 'none';
  }

  /**
   * Cycle none → ascending → descending → none on this column and emit the new state; none is the host's order.
   * B-047-T01: the order column already shows ascending in the host's order, so its first click is descending.
   */
  protected cycleSort(column: TableColumn): void {
    const current = this.sort();
    const next: TableSort | null =
      column.order && current === null
        ? { column: column.id, direction: 'descending' }
        : current?.column !== column.id
          ? { column: column.id, direction: 'ascending' }
          : current.direction === 'ascending'
            ? { column: column.id, direction: 'descending' }
            : null;
    this.sort.set(next);
    this.sortChange.emit(next);
  }
}
