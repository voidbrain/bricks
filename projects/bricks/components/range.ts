import { Component, computed, input, model, numberAttribute, output } from '@angular/core';

type RangeBound = number | string | null | undefined;
const rangeNumber = (fallback: number) => (v: RangeBound) => numberAttribute(v, fallback);

/**
 * F-094-T05 (for 🏚️ OpenBando:F-060-T04): a labelled slider over the native range input, with `min`, `max`, `step`,
 * and its value shown beside it with an optional `unit` (the same words go in `aria-valuetext`). Bound with
 * `[(value)]`, `[formField]` or a reactive form control: `value` updates while sliding (`input`), and `committed`
 * emits the final value once when sliding ends (`change`).
 */
@Component({
  selector: 'bx-range',
  template: `
    <label class="bx-range" [class.bx-range-disabled]="disabled()">
      <span class="bx-range-label">{{ label() }}</span>
      <input
        type="range"
        class="bx-range-input"
        [attr.id]="inputId() || null"
        [attr.name]="name() || null"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [value]="value()"
        [disabled]="disabled()"
        [attr.aria-valuetext]="valueText()"
        [attr.aria-describedby]="ariaDescribedBy() || null"
        (input)="onInput($event)"
        (change)="onChange($event)"
        (blur)="touch.emit()"
      />
      <span class="bx-range-value" aria-hidden="true">{{ displayValue() }}</span>
    </label>
  `,
  styles: `
    :host {
      display: inline-block;
      min-inline-size: 0;
      max-inline-size: 100%;
    }
    .bx-range {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
      inline-size: 100%;
      max-inline-size: 100%;
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-tight);
      cursor: pointer;
    }
    .bx-range.bx-range-disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .bx-range-label {
      overflow-wrap: anywhere;
    }
    .bx-range-input {
      box-sizing: border-box;
      flex: 1 1 10rem;
      inline-size: 10rem;
      min-inline-size: 0;
      max-inline-size: 100%;
      block-size: 24px;
      min-block-size: 24px;
      margin: 0;
      accent-color: var(--bx-accent);
      cursor: inherit;
    }
    .bx-range-input:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-range-input:disabled {
      cursor: not-allowed;
    }
    .bx-range-value {
      min-inline-size: 3.5em;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class BxRange {
  readonly label = input.required<string>();
  readonly value = model(0);
  readonly min = input(0, { transform: rangeNumber(0) });
  readonly max = input(100, { transform: rangeNumber(100) });
  readonly step = input(1, { transform: rangeNumber(1) });
  /** Unit shown beside the value and announced via `aria-valuetext` (such as `%`, `°`, `ms`). */
  readonly unit = input<string>('');
  readonly disabled = input(false);
  readonly inputId = input<string>('');
  readonly name = input<string>('');
  readonly ariaDescribedBy = input<string>('');
  /** Emitted once with the final value when sliding ends, so a page can wait for the end. */
  readonly committed = output<number>();
  /** Emitted on blur; Angular forms mark the bound field touched. */
  readonly touch = output<void>();

  protected readonly valueText = computed(() => {
    const unit = this.unit().trim();
    return unit ? `${this.value()} ${unit}` : null;
  });

  protected readonly displayValue = computed(() => this.valueText() ?? `${this.value()}`);

  protected onInput(event: Event): void {
    if (this.disabled()) return;
    this.value.set(Number((event.target as HTMLInputElement).value));
  }

  protected onChange(event: Event): void {
    if (this.disabled()) return;
    const next = Number((event.target as HTMLInputElement).value);
    if (this.value() !== next) this.value.set(next);
    this.committed.emit(next);
  }
}
