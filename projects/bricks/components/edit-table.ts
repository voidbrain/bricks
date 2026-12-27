import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { BxButton } from './button';

/** What one `bx-edit-table` column holds: free text, a number, an http(s) link, a yes/no box or a fixed list. */
export type EditColumnType = 'text' | 'number' | 'link' | 'yes-no' | 'choice';

/** One option of a `choice` column: `value` goes into `rows`, `label` is shown. */
export interface EditChoiceOption {
  readonly value: string;
  readonly label: string;
}

/** One column of a `bx-edit-table`: the row field it edits (`key`), its header and its type. */
export interface EditColumn {
  key: string;
  label: string;
  type: EditColumnType;
  /** Options for a `choice` column; empty is also allowed unless an option has `value: ''`. */
  options?: readonly EditChoiceOption[];
  /** For a `choice` column: return false for rows where this cell does not apply. */
  editable?: (row: EditRow) => boolean;
  /** Short text shown in a non-editable `choice` cell; hidden from screen readers, which hear `notApplicable`. */
  notEditableText?: string;
}

/** A cell value: text, links and choices are strings, numbers a number or null when empty, yes/no a boolean. */
export type EditCell = string | number | boolean | null;
/** One row of a `bx-edit-table`, keyed by column `key`. */
export type EditRow = Readonly<Record<string, EditCell>>;

/** Every word `bx-edit-table` shows, in the host's words; English by default. */
export interface EditTableLabels {
  /** The Add row button. */
  add: string;
  /** Each row's Remove button; its name is this word then `row` and the row number ("Remove row 2"). */
  remove: string;
  /** The word before a row number in cell names and errors ("Quantity, row 2"; "Row 3, Quantity: …"). */
  row: string;
  /** Said after a paste ("3 rows pasted"). */
  pasted: string;
  /** Said after a paste over the limit ("1000 rows pasted, 3 left out (1000 at most per paste)"). */
  leftOut: string;
  perPaste: string;
  notNumber: string;
  /** A pasted number shaped like 1,000 or 12.345: a thousands separator or a decimal cannot be told apart. */
  ambiguousNumber: string;
  notLink: string;
  notYesNo: string;
  /** A pasted choice that matches no option's value or label. */
  notChoice: string;
  /** Said to screen readers and in paste alerts when a choice cell does not apply to a row. */
  notApplicable: string;
  /** A pasted row with more cells than the table has columns ("Row 2: too many cells"). */
  tooManyCells: string;
  /** Pasted words read as yes and as no, besides yes, no, true, false, 1 and 0. */
  yes: string;
  no: string;
}

const LABELS: EditTableLabels = {
  add: 'Add row',
  remove: 'Remove',
  row: 'row',
  pasted: 'rows pasted',
  leftOut: 'left out',
  perPaste: 'at most per paste',
  notNumber: 'not a number',
  ambiguousNumber: 'ambiguous: a thousands separator or a decimal? Write 1000 or 1.5',
  notLink: 'not an http or https link',
  notYesNo: 'not yes or no',
  notChoice: 'not one of the choices',
  notApplicable: 'not applicable',
  tooManyCells: 'too many cells',
  yes: 'yes',
  no: 'no',
};

/** The value a new row's cell starts with. */
function emptyCell(type: EditColumnType): EditCell {
  return type === 'number' ? null : type === 'yes-no' ? false : '';
}

/** The most rows one paste adds; the rest are left out and said so. */
const MAX_PASTED_ROWS = 1000;

/** An http or https URL; anything else (javascript:, a bare word) is not a link. A host checks a link with it too. */
export function isLink(text: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(text).protocol);
  } catch {
    return false;
  }
}

function capital(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** Matches a pasted choice against `options` by value or label without regard to capitals. */
function matchChoice(cell: string, options: readonly EditChoiceOption[] = []): string | undefined {
  const want = cell.toLowerCase();
  return (
    options.find((o) => o.value.toLowerCase() === want)?.value ??
    options.find((o) => o.label.toLowerCase() === want)?.value
  );
}

/**
 * Tab-separated rows (as a spreadsheet copies them) read against `columns`, in order. A first line equal to the
 * column headers is skipped; a missing cell is empty; a number takes a decimal comma ("1,5"). Each bad cell is named
 * with its pasted line number and its column ("Row 3, Quantity: not a number"); with any error no row is returned.
 */
export function parsePastedRows(
  text: string,
  columns: readonly EditColumn[],
  labels: Partial<EditTableLabels> = {},
): { rows: EditRow[]; errors: string[] } {
  const words = { ...LABELS, ...labels };
  const yes = new Set(['yes', 'true', '1', words.yes.toLowerCase()]);
  const no = new Set(['no', 'false', '0', '', words.no.toLowerCase()]);
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
  const headers = columns.map((c) => c.label.toLowerCase()).join('\t');
  const rows: EditRow[] = [];
  const errors: string[] = [];
  lines.forEach((line, i) => {
    const cells = line.split('\t').map((c) => c.trim());
    if (cells.every((c) => c === '')) return;
    if (i === 0 && cells.join('\t').toLowerCase() === headers) return;
    const where = `${capital(words.row)} ${i + 1}`;
    if (cells.length > columns.length) {
      errors.push(`${where}: ${words.tooManyCells}`);
      return;
    }
    const row: Record<string, EditCell> = {};
    const rowErrors: (string | undefined)[] = Array(columns.length);
    const bad = (j: number, col: EditColumn, reason: string) => {
      rowErrors[j] = `${where}, ${col.label}: ${reason}`;
    };
    columns.forEach((col, j) => {
      if (col.type === 'choice') return;
      const cell = cells[j] ?? '';
      if (col.type === 'number') {
        // Plain decimals only: 0x10, 1e3 and Infinity are not numbers here.
        if (cell === '') row[col.key] = null;
        else if (/^-?\d{1,3}([.,]\d{3})+$/.test(cell)) bad(j, col, words.ambiguousNumber);
        else if (/^-?\d+([.,]\d+)?$/.test(cell)) row[col.key] = Number(cell.replace(',', '.'));
        else bad(j, col, words.notNumber);
      } else if (col.type === 'yes-no') {
        const w = cell.toLowerCase();
        if (yes.has(w)) row[col.key] = true;
        else if (no.has(w)) row[col.key] = false;
        else bad(j, col, words.notYesNo);
      } else if (col.type === 'link' && cell !== '' && !isLink(cell)) bad(j, col, words.notLink);
      else row[col.key] = cell;
    });
    // Choice columns run second so `editable(row)` sees every other parsed cell of the pasted row.
    columns.forEach((col, j) => {
      if (col.type !== 'choice') return;
      const cell = cells[j] ?? '';
      if (col.editable && !col.editable(row)) {
        if (cell === '') row[col.key] = '';
        else bad(j, col, `${words.notApplicable}: ${cell}`);
        return;
      }
      if (cell === '') {
        row[col.key] = '';
        return;
      }
      const matched = matchChoice(cell, col.options);
      if (matched === undefined) bad(j, col, `${words.notChoice}: ${cell}`);
      else row[col.key] = matched;
    });
    for (const err of rowErrors) if (err) errors.push(err);
    rows.push(row);
  });
  return errors.length ? { rows: [], errors } : { rows, errors };
}

/**
 * F-067-T01 (for 🏗️ Blueprints:F-004-T01, the BOM page): rows edited in place like a small spreadsheet, bound with
 * `[(rows)]`. Typed columns (`text`, `number`, `link`, `yes-no`, `choice`), each cell a native control named with its
 * column and row ("Quantity, row 2"); Add row appends an empty row and focuses its first editable cell; Remove takes a
 * row out and moves focus to the next Remove button, the previous at the end, or Add row. Tab moves through editable
 * cells; the up and down arrows (not in a number cell, which steps, or a choice select, which chooses in its list) and
 * Enter move to the same column in the row above or below. A typed link that is not http or https stays in its cell,
 * marked invalid, and never reaches `rows`. Tab-separated rows pasted into any cell (from a spreadsheet) are added at
 * the end, at most 1,000 per paste; a bad cell is named in an alert and nothing is added.
 */
@Component({
  selector: 'bx-edit-table',
  imports: [BxButton],
  template: `
    <div class="bx-edit-table-scroll">
      <table (paste)="onPaste($event)" (keydown)="onKey($event)">
        <caption>
          {{
            caption()
          }}
        </caption>
        <thead>
          <tr>
            @for (col of columns(); track col.key) {
              <th scope="col" [attr.data-type]="col.type">{{ col.label }}</th>
            }
            <th scope="col"><span class="bx-sr-only">{{ words().remove }}</span></th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track $index; let r = $index) {
            <tr>
              @for (col of columns(); track col.key; let c = $index) {
                <td [attr.data-type]="col.type">
                  @switch (col.type) {
                    @case ('yes-no') {
                      <input
                        type="checkbox"
                        [attr.data-row]="r"
                        [attr.data-col]="c"
                        [checked]="row[col.key] === true"
                        [attr.aria-label]="cellName(col, r)"
                        (change)="setCell(r, col, $any($event.target).checked)"
                      />
                    }
                    @case ('number') {
                      <input
                        type="number"
                        [attr.data-row]="r"
                        [attr.data-col]="c"
                        [value]="row[col.key] ?? ''"
                        [attr.aria-label]="cellName(col, r)"
                        (input)="setNumber(r, col, $any($event.target))"
                      />
                    }
                    @case ('choice') {
                      @if (isEditable(col, row)) {
                        <select
                          [attr.data-row]="r"
                          [attr.data-col]="c"
                          [value]="choiceValue(row[col.key])"
                          [attr.aria-label]="cellName(col, r)"
                          (change)="setCell(r, col, $any($event.target).value)"
                        >
                          @if (!hasEmptyOption(col)) {
                            <option
                              value=""
                              [selected]="choiceValue(row[col.key]) === ''"
                            ></option>
                          }
                          @if (unlisted(col, row); as value) {
                            <option [value]="value" selected>{{ value }}</option>
                          }
                          @for (opt of col.options ?? []; track opt.value) {
                            <option
                              [value]="opt.value"
                              [selected]="choiceValue(row[col.key]) === opt.value"
                            >
                              {{ opt.label }}
                            </option>
                          }
                        </select>
                      } @else {
                        <span class="bx-edit-table-na">
                          @if (col.notEditableText) {
                            <span aria-hidden="true">{{ col.notEditableText }}</span>
                          }
                          <span class="bx-sr-only">{{ notApplicable() }}</span>
                        </span>
                      }
                    }
                    @default {
                      <input
                        [type]="col.type === 'link' ? 'url' : 'text'"
                        [attr.data-row]="r"
                        [attr.data-col]="c"
                        [value]="row[col.key] ?? ''"
                        [attr.aria-label]="cellName(col, r)"
                        [attr.aria-invalid]="
                          col.type === 'link' &&
                            (typedBadLinks().has(r + ' ' + col.key) || badLink(row[col.key]))
                            ? true
                            : null
                        "
                        (input)="setText(r, col, $any($event.target).value)"
                        (change)="namedBadLink(r, col)"
                      />
                    }
                  }
                </td>
              }
              <td>
                <bx-button
                  size="sm"
                  variant="ghost"
                  [attr.data-remove]="r"
                  [ariaLabel]="words().remove + ' ' + words().row + ' ' + (r + 1)"
                  (pressed)="removeRow(r)"
                >
                  {{ words().remove }}
                </bx-button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    <span class="bx-sr-only" role="status">{{ pastedNote() }}</span>
    <div role="alert">
      @if (errors().length) {
        <ul class="bx-edit-table-errors">
          @for (e of errors(); track $index) {
            <li>{{ e }}</li>
          }
        </ul>
      }
    </div>
    <bx-button class="bx-edit-table-add" (pressed)="addRow()">{{ words().add }}</bx-button>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--bx-space-2);
      justify-items: start;
      min-inline-size: 0;
    }
    .bx-edit-table-scroll {
      /* Holds the hidden Remove header inside the scroll box, or it widens the page. */
      position: relative;
      justify-self: stretch;
      min-inline-size: 0;
      max-inline-size: 100%;
      overflow-x: auto;
    }
    table {
      inline-size: 100%;
      border-collapse: collapse;
      background: var(--bx-data-table-bg);
      color: var(--bx-data-table-fg);
      font-size: var(--bx-font-size-sm);
    }
    caption {
      padding-block-end: var(--bx-space-1);
      font-weight: var(--bx-font-weight-medium);
      text-align: start;
    }
    th {
      padding: var(--bx-space-1) var(--bx-space-2);
      border-block-end: var(--bx-line-width) solid var(--bx-data-table-border);
      color: var(--bx-data-table-header-fg);
      font-weight: var(--bx-font-weight-medium);
      text-align: start;
      white-space: nowrap;
    }
    td {
      padding: var(--bx-space-1);
      border-block-end: var(--bx-line-width) solid var(--bx-data-table-border);
    }
    /* F-067-T04, F-067-T05: as narrow as their words and controls; the text and link columns share the rest. */
    [data-type='number'],
    [data-type='yes-no'],
    [data-type='choice'],
    th:last-child,
    td:last-child {
      inline-size: 1px;
    }
    td[data-type='yes-no'] {
      text-align: center;
    }
    input:not([type='checkbox']),
    select {
      box-sizing: border-box;
      inline-size: 100%;
      min-block-size: 32px;
      padding: var(--bx-control-padding-sm);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
    }
    input:not([type='checkbox']) {
      min-inline-size: 12rem;
    }
    input[type='number'] {
      min-inline-size: 5rem;
      text-align: end;
    }
    /* A width in percent counts as nothing in the column's own width: the longest option would be cut. */
    select {
      inline-size: auto;
      min-inline-size: 100%;
      cursor: pointer;
    }
    .bx-edit-table-na {
      position: relative;
      display: block;
      padding: var(--bx-control-padding-sm);
      color: var(--bx-text-muted);
      white-space: nowrap;
    }
    input[aria-invalid='true'] {
      border-color: var(--bx-danger);
    }
    input[type='checkbox'] {
      inline-size: 20px;
      block-size: 20px;
      margin: 0;
      accent-color: var(--bx-accent);
    }
    .bx-edit-table-errors {
      margin: 0;
      padding-inline-start: var(--bx-space-4);
      font-size: var(--bx-font-size-sm);
      color: var(--bx-danger);
    }
  `,
})
export class BxEditTable {
  readonly columns = input.required<readonly EditColumn[]>();
  readonly rows = model.required<readonly EditRow[]>();
  /** The table's name, shown as its caption. */
  readonly caption = input.required<string>();
  readonly labels = input<Partial<EditTableLabels>>({});

  protected readonly words = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly notApplicable = computed(() => capital(this.words().notApplicable));
  protected readonly errors = signal<string[]>([]);
  protected readonly pastedNote = signal('');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  protected cellName(col: EditColumn, r: number): string {
    return `${col.label}, ${this.words().row} ${r + 1}`;
  }

  protected isEditable(col: EditColumn, row: EditRow): boolean {
    return col.editable ? col.editable(row) : true;
  }

  protected hasEmptyOption(col: EditColumn): boolean {
    return col.options?.some((o) => o.value === '') ?? false;
  }

  /** A value that is no longer among the options: shown as it is, never as an empty cell. */
  protected unlisted(col: EditColumn, row: EditRow): string {
    const value = this.choiceValue(row[col.key]);
    return col.options?.some((o) => o.value === value) ? '' : value;
  }

  protected choiceValue(value: EditCell | undefined): string {
    return typeof value === 'string' ? value : '';
  }

  /** Link cells typed with a value that is not an http or https link, by `row key`; never sent to `rows`. */
  protected readonly typedBadLinks = signal<ReadonlySet<string>>(new Set());

  protected badLink(value: EditCell): boolean {
    return typeof value === 'string' && value !== '' && !isLink(value);
  }

  protected setText(r: number, col: EditColumn, value: string): void {
    const id = `${r} ${col.key}`;
    const bad = col.type === 'link' && this.badLink(value);
    this.typedBadLinks.update((set) => {
      const next = new Set(set);
      if (bad) next.add(id);
      else next.delete(id);
      return next;
    });
    if (!bad) this.setCell(r, col, value);
  }

  /** On change, a typed link that is not http or https is named in the alert, as a pasted one is. */
  protected namedBadLink(r: number, col: EditColumn): void {
    if (this.typedBadLinks().has(`${r} ${col.key}`))
      this.errors.set([
        `${capital(this.words().row)} ${r + 1}, ${col.label}: ${this.words().notLink}`,
      ]);
  }

  protected setCell(r: number, col: EditColumn, value: EditCell): void {
    this.rows.update((rows) =>
      rows.map((row, i) => (i === r ? { ...row, [col.key]: value } : row)),
    );
  }

  protected setNumber(r: number, col: EditColumn, el: HTMLInputElement): void {
    // Half-typed ("1.", "-"): keep the last number, or writing it back would clear what is being typed.
    if (el.validity.badInput) return;
    this.setCell(r, col, el.value === '' ? null : el.valueAsNumber);
  }

  protected addRow(): void {
    const row = Object.fromEntries(this.columns().map((c) => [c.key, emptyCell(c.type)]));
    this.rows.update((rows) => [...rows, row]);
    const r = this.rows().length - 1;
    this.focusAfterRender(`[data-row="${r}"]`);
  }

  protected removeRow(r: number): void {
    // Rows shift up, so a kept bad link would mark the wrong cell; the inputs show the bound values again.
    this.typedBadLinks.set(new Set());
    this.rows.update((rows) => rows.filter((_, i) => i !== r));
    const left = this.rows().length;
    this.focusAfterRender(
      left ? `[data-remove="${Math.min(r, left - 1)}"] button` : '.bx-edit-table-add button',
    );
  }

  protected onKey(event: KeyboardEvent): void {
    const el = event.target as HTMLElement;
    const r = el.dataset['row'];
    if (r === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    // A number cell keeps Up and Down for stepping, and a select keeps them for its list; Enter still moves.
    if (
      ((el as HTMLInputElement).type === 'number' || el.tagName === 'SELECT') &&
      event.key.startsWith('Arrow')
    )
      return;
    const step =
      event.key === 'ArrowUp' || (event.key === 'Enter' && event.shiftKey)
        ? -1
        : event.key === 'ArrowDown' || event.key === 'Enter'
          ? 1
          : 0;
    if (!step) return;
    event.preventDefault();
    const count = this.rows().length;
    for (let next = +r + step; next >= 0 && next < count; next += step) {
      const target = this.host.querySelector<HTMLElement>(
        `[data-row="${next}"][data-col="${el.dataset['col']}"]`,
      );
      if (target) {
        target.focus();
        return;
      }
    }
  }

  protected onPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text/plain') ?? '';
    if (!/[\t\n]/.test(text.replace(/\r?\n$/, ''))) return;
    event.preventDefault();
    const { rows, errors } = parsePastedRows(text, this.columns(), this.labels());
    this.errors.set(errors);
    if (errors.length) {
      this.pastedNote.set('');
      return;
    }
    const taken = rows.slice(0, MAX_PASTED_ROWS);
    const left = rows.length - taken.length;
    const w = this.words();
    this.rows.update((old) => [...old, ...taken]);
    this.pastedNote.set(
      `${taken.length} ${w.pasted}` +
        (left ? `, ${left} ${w.leftOut} (${MAX_PASTED_ROWS} ${w.perPaste})` : ''),
    );
  }

  private focusAfterRender(selector: string): void {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}
