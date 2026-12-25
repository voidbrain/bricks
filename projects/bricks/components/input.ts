import { Component, input, model, output } from '@angular/core';
import type { ButtonSize } from './button';

export const INPUT_TYPES = [
  'text',
  'search',
  'email',
  'url',
  'tel',
  'password',
  'number',
  'date',
  'time',
] as const;
export type InputType = (typeof INPUT_TYPES)[number];

/** F-077-T01: the keypad a phone shows (the `inputmode` attribute). */
export const INPUT_MODES = [
  'text',
  'decimal',
  'numeric',
  'tel',
  'search',
  'email',
  'url',
  'none',
] as const;
export type InputMode = (typeof INPUT_MODES)[number];

/** F-077-T01: what `bx-input` holds: text, or a number and null (empty) for a number field. */
export type InputValue = string | number | null;

/**
 * Single-line text control bound with `[(value)]`, `[formField]` or a reactive form control. Pair with a
 * `<label [for]="inputId">` or `ariaLabel`. F-077-T01: a `number` input bound to a number or null gives a number, or
 * null when emptied; bound to a string it keeps giving strings. A null value shows as empty.
 */
@Component({
  selector: 'bx-input',
  template: `
    <input
      class="bx-input"
      [type]="type()"
      [attr.data-size]="size()"
      [value]="value() ?? ''"
      [placeholder]="placeholder()"
      [disabled]="disabled()"
      [readOnly]="readonly()"
      [attr.id]="inputId() || null"
      [attr.name]="name() || null"
      [attr.inputmode]="inputMode() || null"
      [attr.min]="min() ?? null"
      [attr.max]="max() ?? null"
      [attr.step]="step() ?? null"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-describedby]="ariaDescribedBy() || null"
      [attr.aria-invalid]="invalid() ? 'true' : null"
      (input)="onInput($event)"
      (blur)="touch.emit()"
    />
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
      max-inline-size: 100%;
    }
    .bx-input {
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
    }
    .bx-input[data-size='sm'] {
      display: block;
      block-size: var(--bx-control-height-sm);
      padding: var(--bx-control-padding-sm);
      font-size: var(--bx-font-size-sm);
    }
    .bx-input::placeholder {
      color: var(--bx-text-muted);
      opacity: 1;
    }
    .bx-input[aria-invalid='true'] {
      border-color: var(--bx-danger);
    }
    .bx-input:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class BxInput<T extends InputValue = string> {
  readonly value = model<T>('' as T);
  readonly type = input<InputType>('text');
  /** `sm` is the compact size for dense side panels; use `md` on touch screens (F-094-T03). */
  readonly size = input<ButtonSize>('md');
  readonly placeholder = input<string>('');
  /** F-077-T01: the phone keypad, such as `decimal` for doses and thresholds. */
  readonly inputMode = input<InputMode | ''>('');
  readonly inputId = input<string>('');
  readonly name = input<string>('');
  readonly min = input<string | number | null | undefined>(null);
  readonly max = input<string | number | null | undefined>(null);
  readonly step = input<string | number | null | undefined>(null);
  readonly ariaLabel = input<string>('');
  readonly ariaDescribedBy = input<string>('');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly invalid = input(false);
  /** Emitted on blur; Angular forms mark the bound field touched. */
  readonly touch = output<void>();

  protected onInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    if (this.type() === 'number' && typeof this.value() !== 'string') {
      this.value.set(
        (el.value === '' || Number.isNaN(el.valueAsNumber) ? null : el.valueAsNumber) as T,
      );
      return;
    }
    this.value.set(el.value as T);
  }
}
