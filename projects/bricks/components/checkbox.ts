import { Component, input, model, output } from '@angular/core';

/** Accessible checkbox bound with `[(checked)]`, `[formField]` or a reactive form control. */
@Component({
  selector: 'bx-checkbox',
  template: `
    <label class="bx-checkbox" [class.bx-checkbox-disabled]="disabled()">
      <input
        type="checkbox"
        class="bx-checkbox-box"
        [checked]="checked()"
        [disabled]="disabled()"
        [attr.id]="inputId() || null"
        [attr.name]="name() || null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-describedby]="ariaDescribedBy() || null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        (change)="onChange($event)"
        (blur)="touch.emit()"
      />
      <span class="bx-checkbox-label"><ng-content /></span>
    </label>
  `,
  styles: `
    :host {
      display: inline-block;
      max-inline-size: 100%;
    }
    .bx-checkbox {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-2);
      min-inline-size: 24px;
      min-block-size: 32px;
      padding: var(--bx-space-1) 0;
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-md);
      line-height: var(--bx-line-height-tight);
      cursor: pointer;
    }
    .bx-checkbox.bx-checkbox-disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .bx-checkbox-box {
      position: relative;
      box-sizing: border-box;
      flex-shrink: 0;
      appearance: none;
      margin: 0;
      inline-size: 24px;
      block-size: 24px;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      cursor: inherit;
      transition:
        background var(--bx-duration-fast) var(--bx-easing-standard),
        border-color var(--bx-duration-fast) var(--bx-easing-standard);
    }
    .bx-checkbox-box:checked {
      background: var(--bx-accent);
      border-color: var(--bx-accent);
    }
    .bx-checkbox-box:checked::after {
      content: '';
      position: absolute;
      inset-inline-start: 7px;
      inset-block-start: 3px;
      inline-size: 6px;
      block-size: 11px;
      border-inline-end: 2px solid var(--bx-on-accent);
      border-block-end: 2px solid var(--bx-on-accent);
      transform: rotate(45deg);
    }
    .bx-checkbox-box[aria-invalid='true'] {
      border-color: var(--bx-danger);
    }
    .bx-checkbox-box:disabled {
      cursor: not-allowed;
    }
  `,
})
export class BxCheckbox {
  readonly checked = model(false);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly inputId = input<string>('');
  readonly name = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly ariaDescribedBy = input<string>('');
  /** Emitted on blur; Angular forms mark the bound field touched. */
  readonly touch = output<void>();

  protected onChange(event: Event): void {
    if (!this.disabled()) {
      this.checked.set((event.target as HTMLInputElement).checked);
    }
  }
}
