import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
  type TemplateRef,
} from '@angular/core';
import { BxListbox, type ListboxOption } from './listbox';
import { BxStepCard, type StepCardItem } from './step-card';

/** A group of results, in the order given: for example Records, Steps, Areas, Ideas. */
export interface SearchKind {
  readonly id: string;
  readonly label: string;
}

/** One match the app found; the popover lists it under its kind and marks the typed words in it. */
export interface SearchResult {
  readonly kind: string;
  readonly id: string;
  readonly title: string;
  /** A short mark before the ID, such as a project icon. */
  readonly icon?: string;
  readonly detail?: string;
  /** F-100-T01: a step's own item: the result is drawn as a `bx-step-card` row with it, in place of icon, ID and title. */
  readonly item?: StepCardItem;
}

/** A field or project the search can include; `icon` replaces the label on the button, which keeps it as its name. */
export interface SearchToggle {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
}

export interface SearchResultRef {
  readonly kind: string;
  readonly id: string;
}

let nextPopupId = 0;

type Row = { readonly more: string } | { readonly result: SearchResult };

/**
 * A search box whose popover lists results by kind (F-035-T01; NERV's Workshop search). Typing opens it under the
 * box (WAI-ARIA combobox on `bx-listbox`: arrows move, Enter opens, Escape closes, focus stays in the box). Each
 * kind is a group headed with its count, listing its first `limit` matches (icon, ID, title and detail, the typed
 * words marked; a step as a `bx-step-card` row) and a "more" row that shows the rest. Enter or a click emits `resultOpen` with the kind and id; the
 * app decides the page. Inside the popover, field toggles and project icon toggles (`aria-pressed`, the name on
 * hover) report their state through `[(fieldsOn)]` and `[(projectsOn)]`; the app filters `results`. Every word is an
 * input.
 */
@Component({
  selector: 'bx-search-popover',
  imports: [BxListbox, BxStepCard],
  template: `
    <ng-template #step let-option>
      @if (itemOf(option); as item) {
        <bx-step-card size="row" plain [item]="item" [mark]="query().trim()" />
      }
    </ng-template>
    <div class="bx-sp" (focusout)="onFocusOut($event)">
      <input
        class="bx-sp-input"
        type="search"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="controls()"
        [attr.aria-activedescendant]="activeId()"
        [placeholder]="placeholder()"
        [value]="query()"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
      />
      @if (open()) {
        <div class="bx-sp-popup" [id]="popupId">
          @if (fields().length) {
            <div class="bx-sp-toggles" role="group" [attr.aria-label]="fieldsLabel()">
              @for (f of fields(); track f.id) {
                <button
                  type="button"
                  class="bx-sp-toggle"
                  [attr.aria-pressed]="fieldsOn().includes(f.id)"
                  (pointerdown)="$event.preventDefault()"
                  (click)="fieldsOn.set(flip(fieldsOn(), f.id))"
                >
                  {{ f.label }}
                </button>
              }
            </div>
          }
          @if (projects().length) {
            <div class="bx-sp-toggles" role="group" [attr.aria-label]="projectsLabel()">
              @for (p of projects(); track p.id) {
                <button
                  type="button"
                  class="bx-sp-toggle"
                  [attr.aria-pressed]="projectsOn().includes(p.id)"
                  [attr.title]="p.label"
                  (pointerdown)="$event.preventDefault()"
                  (click)="projectsOn.set(flip(projectsOn(), p.id))"
                >
                  <!-- B-024-T01: the icon is hidden and the name is text, so the name holds what is read. -->
                  @if (p.icon) {
                    <span aria-hidden="true">{{ p.icon }}</span>
                    <span class="bx-sr-only">{{ p.label }}</span>
                  } @else {
                    {{ p.label }}
                  }
                </button>
              }
            </div>
          }
          @if (options().length) {
            <bx-listbox
              [options]="options()"
              [label]="listboxLabel()"
              [highlight]="query().trim()"
              [(active)]="active"
              (pick)="pick($event)"
            />
          } @else {
            <p class="bx-sp-empty" role="status">{{ emptyText() }}</p>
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
    .bx-sp {
      position: relative;
      min-inline-size: 0;
    }
    .bx-sp-input {
      box-sizing: border-box;
      inline-size: 100%;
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
    .bx-sp-input::placeholder {
      color: var(--bx-text-muted);
      opacity: 1;
    }
    /* An overlay, never in flow: opening it moves nothing below the box. */
    .bx-sp-popup {
      position: absolute;
      inset-block-start: calc(100% + var(--bx-space-1));
      inset-inline: 0;
      z-index: var(--bx-combobox-popover-z);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
      max-block-size: 70vh;
      overflow-y: auto;
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-listbox-border);
      border-radius: var(--bx-radius);
      background: var(--bx-listbox-bg);
    }
    .bx-sp-toggles {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
    }
    .bx-sp-toggle {
      min-block-size: 24px;
      min-inline-size: 24px;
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
    .bx-sp-toggle[aria-pressed='true'] {
      border-color: var(--bx-accent);
      background: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-sp-toggle:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 2px;
    }
    .bx-sp-empty {
      margin: 0;
      padding: var(--bx-space-2);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxSearchPopover {
  readonly kinds = input.required<readonly SearchKind[]>();
  readonly results = input.required<readonly SearchResult[]>();
  readonly query = model('');
  /** How many results of a kind show before its "more" row. */
  readonly limit = input(5);
  readonly fields = input<readonly SearchToggle[]>([]);
  readonly fieldsOn = model<readonly string[]>([]);
  readonly projects = input<readonly SearchToggle[]>([]);
  readonly projectsOn = model<readonly string[]>([]);
  readonly ariaLabel = input('Search');
  readonly placeholder = input('');
  readonly listboxLabel = input('Results');
  readonly fieldsLabel = input('Search in');
  readonly projectsLabel = input('Projects');
  readonly moreLabel = input('more');
  readonly emptyText = input('No results');

  readonly resultOpen = output<SearchResultRef>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly listbox = viewChild(BxListbox);
  private readonly stepTemplate =
    viewChild.required<TemplateRef<{ $implicit: ListboxOption }>>('step');
  protected readonly open = signal(false);
  /** Kinds whose "more" row was opened; typing again folds them. */
  private readonly expanded = linkedSignal<string, ReadonlySet<string>>({
    source: this.query,
    computation: () => new Set(),
  });

  private readonly rows = computed(() => {
    const rows = new Map<string, Row>();
    const options: ListboxOption[] = [];
    for (const kind of this.kinds()) {
      const all = this.results().filter((r) => r.kind === kind.id);
      if (!all.length) continue;
      const group = `${kind.label} (${all.length})`;
      const shown = this.expanded().has(kind.id) ? all : all.slice(0, this.limit());
      for (const result of shown) {
        const value = `result:${kind.id}:${result.id}`;
        rows.set(value, { result });
        options.push({
          value,
          label: [result.icon, result.id, result.title].filter(Boolean).join(' '),
          description: result.detail,
          group,
          template: result.item && this.stepTemplate(),
        });
      }
      if (shown.length < all.length) {
        const value = `more:${kind.id}`;
        rows.set(value, { more: kind.id });
        options.push({ value, label: `${all.length - shown.length} ${this.moreLabel()}`, group });
      }
    }
    return { rows, options };
  });
  protected readonly options = computed(() => this.rows().options);

  protected readonly active = linkedSignal({ source: this.options, computation: () => -1 });
  protected readonly popupId = `bx-sp-popup-${nextPopupId++}`;
  /** The listbox when there are options, else the popup holding the empty text: an open combobox always controls something. */
  protected readonly controls = computed(() =>
    this.open()
      ? this.options().length
        ? (this.listbox()?.id ?? this.popupId)
        : this.popupId
      : null,
  );
  protected readonly activeId = computed(() => {
    const listbox = this.listbox();
    const i = this.active();
    return this.open() && listbox && i >= 0 ? listbox.optionId(i) : null;
  });

  protected itemOf(option: ListboxOption): StepCardItem | undefined {
    const row = this.rows().rows.get(option.value);
    return row && 'result' in row ? row.result.item : undefined;
  }

  protected flip(on: readonly string[], id: string): readonly string[] {
    return on.includes(id) ? on.filter((x) => x !== id) : [...on, id];
  }

  protected onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.query.set(text);
    this.open.set(text.trim().length > 0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.open()) {
        this.open.set(false);
        event.preventDefault();
      }
      return;
    }
    if (this.open() && this.listbox()?.handleKey(event.key)) event.preventDefault();
  }

  /** Closes when focus leaves the box and its popover, not when it moves to a toggle. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.contains(next)) this.open.set(false);
  }

  protected pick(option: ListboxOption): void {
    const row = this.rows().rows.get(option.value);
    if (!row) return;
    if ('more' in row) {
      this.expanded.set(new Set([...this.expanded(), row.more]));
      return;
    }
    this.open.set(false);
    this.resultOpen.emit({ kind: row.result.kind, id: row.result.id });
  }
}
