import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

export interface ListboxOption {
  readonly value: string;
  readonly label: string;
  readonly description?: string;
  readonly group?: string;
  readonly disabled?: boolean;
}

interface TextPart {
  readonly text: string;
  readonly match: boolean;
}

/** `text` cut into parts, each occurrence of `query` (ignoring case) marked as a match. */
function highlightParts(text: string, query: string): readonly TextPart[] {
  const q = query.toLowerCase();
  if (!q) return [{ text, match: false }];
  const parts: TextPart[] = [];
  const lower = text.toLowerCase();
  let from = 0;
  for (let at = lower.indexOf(q); at >= 0; at = lower.indexOf(q, from)) {
    if (at > from) parts.push({ text: text.slice(from, at), match: false });
    parts.push({ text: text.slice(at, at + q.length), match: true });
    from = at + q.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), match: false });
  return parts;
}

interface ListboxEntry {
  readonly option: ListboxOption;
  readonly index: number;
}

interface ListboxSection {
  readonly key: string;
  readonly group?: string;
  readonly items: readonly ListboxEntry[];
}

let nextListboxId = 0;

/**
 * The popup list of a combobox (WAI-ARIA combobox pattern, list autocomplete): `role="listbox"` with one
 * `role="option"` per entry. Focus stays in the combobox's input, which points at the `active` option with
 * `aria-activedescendant` (`optionId(i)`) and passes its keys to `handleKey`. A click picks an option without
 * taking focus from the input. `bx-composer` wires it for slash commands.
 */
@Component({
  selector: 'bx-listbox',
  host: { role: 'listbox', '[attr.id]': 'id', '[attr.aria-label]': 'label()' },
  imports: [NgTemplateOutlet],
  template: `
    <!-- One line: whitespace between the parts would show inside the option text. -->
    <ng-template #marked let-text
      >@for (part of parts(text); track $index) {@if (part.match) {<mark>{{ part.text }}</mark>} @else {{{ part.text }}}}</ng-template
    >
    @if (hasGroups()) {
      @for (section of sections(); track section.key; let s = $index) {
        @if (section.group !== undefined) {
          <div class="bx-listbox-group" role="group" [attr.aria-labelledby]="groupLabelId(s)">
            <div class="bx-listbox-group-heading" role="presentation" [id]="groupLabelId(s)">
              {{ section.group }}
            </div>
            @for (entry of section.items; track entry.option.value) {
              <div
                class="bx-listbox-option"
                role="option"
                [id]="optionId(entry.index)"
                [attr.aria-selected]="entry.index === active()"
                [attr.aria-disabled]="entry.option.disabled || null"
                (pointerdown)="$event.preventDefault()"
                (click)="choose(entry.index)"
              >
                <span class="bx-listbox-label"><ng-container *ngTemplateOutlet="marked; context: { $implicit: entry.option.label }" /></span>
                @if (entry.option.description) {
                  <span class="bx-listbox-description"><ng-container *ngTemplateOutlet="marked; context: { $implicit: entry.option.description }" /></span>
                }
              </div>
            }
          </div>
        } @else {
          @for (entry of section.items; track entry.option.value) {
            <div
              class="bx-listbox-option"
              role="option"
              [id]="optionId(entry.index)"
              [attr.aria-selected]="entry.index === active()"
              [attr.aria-disabled]="entry.option.disabled || null"
              (pointerdown)="$event.preventDefault()"
              (click)="choose(entry.index)"
            >
              <span class="bx-listbox-label"><ng-container *ngTemplateOutlet="marked; context: { $implicit: entry.option.label }" /></span>
              @if (entry.option.description) {
                <span class="bx-listbox-description"><ng-container *ngTemplateOutlet="marked; context: { $implicit: entry.option.description }" /></span>
              }
            </div>
          }
        }
      }
    } @else {
      @for (option of options(); track option.value; let i = $index) {
        <div
          class="bx-listbox-option"
          role="option"
          [id]="optionId(i)"
          [attr.aria-selected]="i === active()"
          [attr.aria-disabled]="option.disabled || null"
          (pointerdown)="$event.preventDefault()"
          (click)="choose(i)"
        >
          <span class="bx-listbox-label"><ng-container *ngTemplateOutlet="marked; context: { $implicit: option.label }" /></span>
          @if (option.description) {
            <span class="bx-listbox-description"><ng-container *ngTemplateOutlet="marked; context: { $implicit: option.description }" /></span>
          }
        </div>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 2px;
      box-sizing: border-box;
      min-inline-size: 0;
      max-block-size: var(--bx-listbox-max-height);
      overflow-y: auto;
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-listbox-border);
      border-radius: var(--bx-radius);
      background: var(--bx-listbox-bg);
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
    }
    /* An option never shrinks below its content (the list scrolls instead); the description on its own line. */
    .bx-listbox-option {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      min-block-size: 24px;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: var(--bx-line-width) solid transparent;
      border-radius: var(--bx-radius);
      cursor: pointer;
    }
    .bx-listbox-option:hover,
    .bx-listbox-option[aria-selected='true'] {
      border-color: var(--bx-listbox-active);
    }
    .bx-listbox-option[aria-selected='true'] {
      background: color-mix(in srgb, var(--bx-listbox-active) 12%, var(--bx-listbox-bg));
    }
    .bx-listbox-option[aria-disabled='true'] {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .bx-listbox-label {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-listbox-description {
      color: var(--bx-text-muted);
    }
    mark {
      background: none;
      color: inherit;
      font-weight: var(--bx-font-weight-bold);
      text-decoration: underline;
    }
    .bx-listbox-group {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .bx-listbox-group-heading {
      padding: var(--bx-space-1) var(--bx-space-2) 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
  `,
})
export class BxListbox {
  readonly options = input.required<readonly ListboxOption[]>();
  readonly label = input.required<string>();
  /** The active option's index, or -1 for none. */
  /** Text to mark in each option's label and description (F-018-T03); empty marks nothing. */
  readonly highlight = input('');
  readonly active = model(-1);
  readonly pick = output<ListboxOption>();

  readonly id = `bx-listbox-${nextListboxId++}`;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected parts(text: string): readonly TextPart[] {
    return highlightParts(text, this.highlight());
  }

  protected readonly hasGroups = computed(() =>
    this.options().some((option) => Boolean(option.group?.trim())),
  );

  protected readonly sections = computed<readonly ListboxSection[]>(() => {
    const out: ListboxSection[] = [];
    const byGroup = new Map<string, ListboxEntry[]>();
    let ungroupedIndex = 0;
    const list = this.options();
    for (let i = 0; i < list.length; i++) {
      const option = list[i]!;
      const group = option.group?.trim();
      if (group) {
        let bucket = byGroup.get(group);
        if (!bucket) {
          bucket = [];
          byGroup.set(group, bucket);
          out.push({ key: `group:${group}`, group, items: bucket });
        }
        bucket.push({ option, index: i });
      } else {
        out.push({
          key: `item:${ungroupedIndex++}:${option.value}`,
          items: [{ option, index: i }],
        });
      }
    }
    return out;
  });

  constructor() {
    afterRenderEffect({
      write: () => {
        const i = this.active();
        const el = i < 0 ? null : this.host.querySelector<HTMLElement>(`#${this.optionId(i)}`);
        el?.scrollIntoView?.({ block: 'nearest' });
      },
    });
  }

  optionId(index: number): string {
    return `${this.id}-option-${index}`;
  }

  protected groupLabelId(index: number): string {
    return `${this.id}-group-${index}`;
  }

  /**
   * Handles a key pressed in the combobox's input: ArrowDown and ArrowUp move the active option (wrapping, past
   * disabled ones) and Enter picks it. Returns whether it used the key, so the caller prevents its default.
   */
  handleKey(key: string): boolean {
    const options = this.options();
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const step = key === 'ArrowDown' ? 1 : -1;
      let i = this.active();
      for (let n = 0; n < options.length; n++) {
        i = (i + step + options.length + (i < 0 && step < 0 ? 1 : 0)) % options.length;
        if (!options[i]?.disabled) {
          this.active.set(i);
          return true;
        }
      }
      return options.length > 0;
    }
    if (key === 'Enter' && this.active() >= 0) {
      this.choose(this.active());
      return true;
    }
    return false;
  }

  protected choose(index: number): void {
    const option = this.options()[index];
    if (!option || option.disabled) return;
    this.active.set(index);
    this.pick.emit(option);
  }
}
