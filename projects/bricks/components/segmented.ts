import { Component, computed, input, model, output } from '@angular/core';
import type { ButtonSize } from './button';
import type { SelectValue } from './select';

export interface SegmentedOption<T extends SelectValue = string> {
  readonly value: T;
  /** The word or two on the option. */
  readonly label: string;
  /** A longer name for a short label (`7 days` for `7 d`): spoken by a screen reader and shown as the tooltip. */
  readonly name?: string;
  readonly disabled?: boolean;
}

let nextSegmentedId = 0;

/**
 * One choice of a few words in one row (F-094-T04): a named radio group on native radio inputs, so Tab and the arrow
 * keys are the browser's. Bound with `[(value)]`, `[formField]` or a reactive form control, as `bx-select`. For views
 * use `bx-tabs`.
 */
@Component({
  selector: 'bx-segmented',
  template: `
    <div
      class="bx-segmented"
      role="radiogroup"
      [attr.data-size]="size()"
      [attr.aria-label]="label()"
      [attr.aria-invalid]="invalid() ? 'true' : null"
      (focusout)="onFocusOut($event)"
    >
      @for (option of options(); track option.value) {
        <label class="bx-segmented-option" [attr.title]="option.name || null">
          <input
            type="radio"
            class="bx-segmented-radio"
            [name]="groupName()"
            [value]="option.value"
            [checked]="option.value === value()"
            [disabled]="disabled() || (option.disabled ?? false)"
            [attr.aria-label]="option.name || null"
            (change)="value.set(option.value)"
          />
          <span class="bx-segmented-label" [attr.aria-hidden]="option.name ? 'true' : null">{{
            option.label
          }}</span>
        </label>
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-flex;
      min-inline-size: 0;
      max-inline-size: 100%;
    }
    .bx-segmented {
      position: relative;
      display: inline-flex;
      flex-wrap: wrap;
      min-inline-size: 0;
      max-inline-size: 100%;
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
    }
    /* The frame is drawn over the options, so each option keeps the control's whole height as its target. */
    .bx-segmented::after {
      content: '';
      position: absolute;
      inset: 0;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: inherit;
      pointer-events: none;
    }
    .bx-segmented[aria-invalid='true']::after {
      border-color: var(--bx-danger);
    }
    .bx-segmented-option {
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: var(--bx-control-height);
      min-block-size: var(--bx-control-height);
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid transparent;
      border-radius: var(--bx-control-radius);
      color: var(--bx-text);
      font-size: var(--bx-font-size-md);
      font-weight: 600;
      line-height: var(--bx-line-height-tight);
      text-align: center;
      cursor: pointer;
    }
    .bx-segmented[data-size='sm'] .bx-segmented-option {
      min-inline-size: var(--bx-control-height-sm);
      min-block-size: var(--bx-control-height-sm);
      padding: var(--bx-control-padding-sm);
      font-size: var(--bx-font-size-sm);
    }
    .bx-segmented-label {
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    .bx-segmented-radio {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      margin: 0;
      opacity: 0;
      cursor: inherit;
    }
    .bx-segmented-option:has(.bx-segmented-radio:checked) {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    /* A border, not a background: forced colours keep it. */
    .bx-segmented-option:has(.bx-segmented-radio:checked)::after {
      content: '';
      position: absolute;
      inset-inline: 25%;
      inset-block-end: 0;
      border-block-end: 2px solid currentColor;
    }
    .bx-segmented-option:has(.bx-segmented-radio:focus-visible) {
      z-index: 1;
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-segmented-option:has(.bx-segmented-radio:disabled) {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class BxSegmented<T extends SelectValue = string> {
  readonly options = input.required<readonly SegmentedOption<T>[]>();
  /** Names the group for assistive technology, in the host's language. */
  readonly label = input.required<string>();
  readonly value = model<T>('' as T);
  /** `sm` is the compact size for dense side panels; use `md` on touch screens. */
  readonly size = input<ButtonSize>('md');
  /** The radios' shared name; one of its own when empty. */
  readonly name = input<string>('');
  readonly disabled = input(false);
  readonly invalid = input(false);
  /** Emitted when focus leaves the group; Angular forms mark the bound field touched. */
  readonly touch = output<void>();

  private readonly ownName = `bx-segmented-${nextSegmentedId++}`;
  protected readonly groupName = computed(() => this.name() || this.ownName);

  protected onFocusOut(event: FocusEvent): void {
    const group = event.currentTarget as HTMLElement;
    if (!group.contains(event.relatedTarget as Node | null)) this.touch.emit();
  }
}
