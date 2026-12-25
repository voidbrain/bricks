import { Component, computed, input, model, output } from '@angular/core';
import type { ButtonSize } from './button';

/** F-077-T01: an option's value: text, a number, or null (such as "none"). */
export type SelectValue = string | number | null;

export interface SelectOption<T extends SelectValue = string> {
  readonly value: T;
  readonly label: string;
  readonly group?: string;
  readonly disabled?: boolean;
}

interface SelectSection<T extends SelectValue> {
  readonly key: string;
  readonly group?: string;
  readonly options: readonly SelectOption<T>[];
}

/** F-077-T01: the native option's value; text stays as it is, a number or null gets a key of its own. */
function optionKey(value: SelectValue | undefined): string {
  if (typeof value === 'string') return value;
  return value === null || value === undefined ? '#null' : `#n:${value}`;
}

/**
 * Native select control bound with `[(value)]`, `[formField]` or a reactive form control. Pair with a
 * `<label [for]="selectId">` or `ariaLabel`. F-077-T01: option values may be numbers or null; the value given back is
 * the chosen option's own.
 */
@Component({
  selector: 'bx-select',
  template: `
    <select
      class="bx-select"
      [attr.data-size]="size()"
      [value]="key(value())"
      [disabled]="disabled()"
      [attr.id]="selectId() || null"
      [attr.name]="name() || null"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-invalid]="invalid() ? 'true' : null"
      (change)="onChange($event)"
      (blur)="touch.emit()"
    >
      @if (hasGroups()) {
        @for (section of sections(); track section.key) {
          @if (section.group !== undefined) {
            <optgroup [label]="section.group">
              @for (option of section.options; track option.value) {
                <option
                  [value]="key(option.value)"
                  [disabled]="option.disabled ?? false"
                  [selected]="key(option.value) === key(value())"
                >
                  {{ option.label }}
                </option>
              }
            </optgroup>
          } @else {
            @for (option of section.options; track option.value) {
              <option
                [value]="key(option.value)"
                [disabled]="option.disabled ?? false"
                [selected]="key(option.value) === key(value())"
              >
                {{ option.label }}
              </option>
            }
          }
        }
      } @else {
        @for (option of options(); track option.value) {
          <option [value]="key(option.value)" [disabled]="option.disabled ?? false" [selected]="key(option.value) === key(value())">
            {{ option.label }}
          </option>
        }
      }
    </select>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
      max-inline-size: 100%;
    }
    .bx-select {
      box-sizing: border-box;
      inline-size: 100%;
      max-inline-size: 100%;
      block-size: var(--bx-control-height);
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
      font-size: var(--bx-control-font-size, var(--bx-font-size-md));
      line-height: var(--bx-line-height-tight);
      cursor: pointer;
    }
    .bx-select[data-size='sm'] {
      display: block;
      block-size: var(--bx-control-height-sm);
      padding: var(--bx-control-padding-sm);
      font-size: var(--bx-font-size-sm);
    }
    .bx-select[aria-invalid='true'] {
      border-color: var(--bx-danger);
    }
    .bx-select:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class BxSelect<T extends SelectValue = string> {
  readonly options = input.required<readonly SelectOption<T>[]>();
  readonly value = model<T>('' as T);
  /** `sm` is the compact size for dense side panels; use `md` on touch screens (F-094-T03). */
  readonly size = input<ButtonSize>('md');
  readonly selectId = input<string>('');
  readonly name = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly disabled = input(false);
  readonly invalid = input(false);
  /** Emitted on blur; Angular forms mark the bound field touched. */
  readonly touch = output<void>();

  protected readonly hasGroups = computed(() =>
    this.options().some((option) => Boolean(option.group?.trim())),
  );

  protected readonly key = optionKey;

  protected readonly sections = computed<readonly SelectSection<T>[]>(() => {
    const out: SelectSection<T>[] = [];
    const byGroup = new Map<string, SelectOption<T>[]>();
    let ungroupedIndex = 0;
    for (const option of this.options()) {
      const group = option.group?.trim();
      if (group) {
        let list = byGroup.get(group);
        if (!list) {
          list = [];
          byGroup.set(group, list);
          out.push({ key: `group:${group}`, group, options: list });
        }
        list.push(option);
      } else {
        out.push({ key: `item:${ungroupedIndex++}:${option.value}`, options: [option] });
      }
    }
    return out;
  });

  protected onChange(event: Event): void {
    const key = (event.target as HTMLSelectElement).value;
    const option = this.options().find((o) => optionKey(o.value) === key);
    this.value.set(option ? option.value : (key as T));
  }
}
