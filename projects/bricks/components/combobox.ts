import {
  Component,
  computed,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { BxListbox, type ListboxOption } from './listbox';

export const COMBOBOX_SORTS = ['given', 'alpha', 'rank'] as const;
export type ComboboxSort = (typeof COMBOBOX_SORTS)[number];

export interface ComboboxOption {
  readonly value: string;
  readonly label: string;
  readonly group?: string;
  /** Higher numbers sort first when `sort` is `'rank'`; options without a rank follow ranked ones. */
  readonly rank?: number;
  readonly hint?: string;
  readonly disabled?: boolean;
}

let nextComboboxId = 0;

function sortBucket(
  items: readonly ComboboxOption[],
  sort: ComboboxSort,
): readonly ComboboxOption[] {
  if (sort === 'given') return items;
  return [...items].sort((a, b) => {
    if (sort === 'rank') {
      const aHas = typeof a.rank === 'number' && Number.isFinite(a.rank);
      const bHas = typeof b.rank === 'number' && Number.isFinite(b.rank);
      if (aHas && bHas && a.rank !== b.rank) return b.rank! - a.rank!;
      if (aHas !== bHas) return aHas ? -1 : 1;
    }
    return a.label.localeCompare(b.label, undefined, { sensitivity: 'base' });
  });
}

/**
 * Filterable WAI-ARIA combobox form control built on `bx-listbox` (F-018-T02).
 * Supports option groups (skipped by keyboard navigation), type-to-filter by label, hint and group
 * (the match highlighted in label and hint; F-018-T03),
 * caller- or user-switched sort (`given`, `alpha`, `rank`), hints, and `[(value)]` / `[formField]` /
 * reactive form binding.
 */
@Component({
  selector: 'bx-combobox',
  imports: [BxListbox],
  template: `
    <div class="bx-combobox-field">
      <input
        class="bx-combobox-input"
        type="text"
        role="combobox"
        autocomplete="off"
        [attr.id]="resolvedInputId()"
        [attr.name]="name() || null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        aria-autocomplete="list"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="open() && listboxOptions().length ? listbox()?.id ?? null : null"
        [attr.aria-activedescendant]="activeId()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [value]="displayText()"
        (focus)="onFocus()"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
        (blur)="onBlur()"
      />
      @if (open()) {
        <div class="bx-combobox-popup">
          @if (sortable()) {
            <div class="bx-combobox-sort-bar" role="group" [attr.aria-label]="sortLabel()">
              <button
                type="button"
                class="bx-combobox-sort-btn"
                [attr.aria-pressed]="sort() === 'given'"
                (pointerdown)="$event.preventDefault()"
                (click)="setSort('given')"
              >
                {{ sortGivenLabel() }}
              </button>
              <button
                type="button"
                class="bx-combobox-sort-btn"
                [attr.aria-pressed]="sort() === 'alpha'"
                (pointerdown)="$event.preventDefault()"
                (click)="setSort('alpha')"
              >
                {{ sortAlphaLabel() }}
              </button>
              @if (hasRanks()) {
                <button
                  type="button"
                  class="bx-combobox-sort-btn"
                  [attr.aria-pressed]="sort() === 'rank'"
                  (pointerdown)="$event.preventDefault()"
                  (click)="setSort('rank')"
                >
                  {{ sortRankLabel() }}
                </button>
              }
            </div>
          }
          @if (listboxOptions().length) {
            <bx-listbox
              [options]="listboxOptions()"
              [label]="listboxLabel()"
              [highlight]="filtering() ? query().trim() : ''"
              [(active)]="active"
              (pick)="pickOption($event)"
            />
          } @else {
            <p class="bx-combobox-empty" role="status">{{ emptyText() }}</p>
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
      max-inline-size: 100%;
    }
    .bx-combobox-field {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
      min-inline-size: 0;
    }
    .bx-combobox-input {
      box-sizing: border-box;
      inline-size: 100%;
      max-inline-size: 100%;
      min-block-size: var(--bx-control-height);
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
      font-size: var(--bx-control-font-size, var(--bx-font-size-md));
      line-height: var(--bx-line-height-tight);
    }
    .bx-combobox-input::placeholder {
      color: var(--bx-text-muted);
      opacity: 1;
    }
    .bx-combobox-input[aria-invalid='true'] {
      border-color: var(--bx-danger);
    }
    .bx-combobox-input:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    /* An overlay, never in flow: opening the popup moves nothing below it (B-002). */
    .bx-combobox-popup {
      position: absolute;
      inset-block-start: calc(100% + var(--bx-space-1));
      inset-inline: 0;
      z-index: var(--bx-combobox-popover-z);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
      min-inline-size: 0;
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-listbox-border);
      border-radius: var(--bx-radius);
      background: var(--bx-listbox-bg);
    }
    .bx-combobox-sort-bar {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
    }
    .bx-combobox-sort-btn {
      min-block-size: 24px;
      padding: var(--bx-control-padding-sm);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
      font-size: var(--bx-font-size-xs);
      line-height: var(--bx-line-height-tight);
      cursor: pointer;
    }
    .bx-combobox-sort-btn[aria-pressed='true'] {
      border-color: var(--bx-accent);
      background: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-combobox-empty {
      margin: 0;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-listbox-border);
      border-radius: var(--bx-radius);
      background: var(--bx-listbox-bg);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxCombobox {
  readonly options = input.required<readonly ComboboxOption[]>();
  readonly value = model<string>('');
  readonly sort = model<ComboboxSort>('given');
  readonly inputId = input<string>('');
  readonly name = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly listboxLabel = input<string>('Options');
  readonly placeholder = input<string>('');
  readonly emptyText = input<string>('No matching options');
  readonly sortable = input(true);
  readonly sortLabel = input<string>('Sort options');
  readonly sortGivenLabel = input<string>('Default');
  readonly sortAlphaLabel = input<string>('A–Z');
  readonly sortRankLabel = input<string>('Strongest');
  readonly disabled = input(false);
  readonly invalid = input(false);
  /** Emitted on blur; Angular forms mark the bound field touched. */
  readonly touch = output<void>();

  private readonly fallbackId = `bx-combobox-${nextComboboxId++}`;
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackId);
  protected readonly listbox = viewChild(BxListbox);

  protected readonly open = signal(false);
  protected readonly filtering = signal(false);
  protected readonly query = signal('');

  protected readonly hasRanks = computed(() =>
    this.options().some(
      (option) => typeof option.rank === 'number' && Number.isFinite(option.rank),
    ),
  );

  private readonly selectedOption = computed(() =>
    this.options().find((option) => option.value === this.value()),
  );

  protected readonly displayText = computed(() => {
    if (this.open() && this.filtering()) return this.query();
    return this.selectedOption()?.label ?? this.value();
  });

  protected readonly filteredAndSorted = computed<readonly ComboboxOption[]>(() => {
    const rawQuery = this.filtering() ? this.query().trim().toLowerCase() : '';
    const matched = rawQuery
      ? this.options().filter(
          (option) =>
            option.label.toLowerCase().includes(rawQuery) ||
            (option.hint?.toLowerCase().includes(rawQuery) ?? false) ||
            (option.group?.toLowerCase().includes(rawQuery) ?? false),
        )
      : this.options();

    const mode = this.sort();
    const hasGroups = matched.some((option) => Boolean(option.group?.trim()));
    if (!hasGroups) return sortBucket(matched, mode);

    const groupOrder: string[] = [];
    const grouped = new Map<string, ComboboxOption[]>();
    const ungrouped: ComboboxOption[] = [];
    for (const option of matched) {
      const group = option.group?.trim();
      if (group) {
        let bucket = grouped.get(group);
        if (!bucket) {
          bucket = [];
          grouped.set(group, bucket);
          groupOrder.push(group);
        }
        bucket.push(option);
      } else {
        ungrouped.push(option);
      }
    }
    const out: ComboboxOption[] = [];
    for (const group of groupOrder) {
      out.push(...sortBucket(grouped.get(group)!, mode));
    }
    if (ungrouped.length) out.push(...sortBucket(ungrouped, mode));
    return out;
  });

  protected readonly listboxOptions = computed<readonly ListboxOption[]>(() =>
    this.filteredAndSorted().map((option) => ({
      value: option.value,
      label: option.label,
      description: option.hint,
      group: option.group,
      disabled: option.disabled,
    })),
  );

  /** F-006-T20: while the list is open, a new list (a filter typed) makes its first enabled option active. */
  protected readonly active = linkedSignal({
    source: this.listboxOptions,
    computation: (list) => (untracked(this.open) ? this.startIndex(list) : -1),
  });

  protected readonly activeId = computed(() => {
    const listbox = this.listbox();
    const index = this.active();
    return this.open() && listbox && index >= 0 ? listbox.optionId(index) : null;
  });

  protected onFocus(): void {
    if (this.disabled()) return;
    this.open.set(true);
    this.filtering.set(false);
    this.query.set('');
    this.active.set(this.startIndex(this.listboxOptions()));
  }

  /** F-006-T20: the option active when the list opens: the chosen one unless filtering, else the first enabled one. */
  private startIndex(list: readonly ListboxOption[]): number {
    const value = untracked(this.value);
    const chosen = untracked(this.filtering)
      ? -1
      : list.findIndex((o) => o.value === value && !o.disabled);
    return chosen >= 0 ? chosen : list.findIndex((o) => !o.disabled);
  }

  protected onInput(event: Event): void {
    if (this.disabled()) return;
    const text = (event.target as HTMLInputElement).value;
    this.open.set(true);
    this.filtering.set(true);
    this.query.set(text);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    if (event.key === 'Escape') {
      if (this.open()) {
        this.close();
        event.preventDefault();
      }
      return;
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !this.open()) {
      this.open.set(true);
      this.filtering.set(false);
      this.query.set('');
      const list = this.listboxOptions();
      const firstEnabled =
        event.key === 'ArrowDown'
          ? list.findIndex((opt) => !opt.disabled)
          : list.length - 1 - [...list].reverse().findIndex((opt) => !opt.disabled);
      if (firstEnabled >= 0 && firstEnabled < list.length && !list[firstEnabled]?.disabled) {
        this.active.set(firstEnabled);
      }
      event.preventDefault();
      return;
    }
    // Enter reads the combobox's own list, not the rendered listbox's: typing then Enter before a render
    // would otherwise pick from the list as it was before the words typed (B-132-T01).
    if (event.key === 'Enter' && this.open()) {
      const index = this.active();
      const option = this.listboxOptions()[index];
      if (index < 0) return;
      if (option && !option.disabled) this.pickOption(option);
      event.preventDefault();
      return;
    }
    if (this.open() && this.listbox()?.handleKey(event.key)) {
      event.preventDefault();
    }
  }

  protected onBlur(): void {
    this.close();
    this.touch.emit();
  }

  protected setSort(next: ComboboxSort): void {
    this.sort.set(next);
  }

  protected pickOption(option: ListboxOption): void {
    this.value.set(option.value);
    this.close();
  }

  private close(): void {
    this.open.set(false);
    this.filtering.set(false);
    this.query.set('');
    this.active.set(-1);
  }
}
