import { Component, ElementRef, afterRenderEffect, inject, input } from '@angular/core';

let nextFieldId = 0;

/**
 * A labelled wrapper for one control (`bx-input`, `bx-select` or a native input, select or textarea): the label wraps
 * the control, `hint` and `error` are linked with `aria-describedby`, an error marks the control `aria-invalid`
 * and is announced (`role="alert"`), and `required` marks it `aria-required` with a visual marker. The wiring is
 * written on the projected control after each render, so the field owns it: do not also bind `ariaDescribedBy`
 * or `invalid` on the control inside.
 */
@Component({
  selector: 'bx-form-field',
  template: `
    <div class="bx-form-field-field">
      <label class="bx-form-field-label">
        <span class="bx-form-field-text">
          {{ label() }}
          @if (required()) {
            <span class="bx-form-field-required" aria-hidden="true">*</span>
          }
        </span>
        <ng-content />
      </label>
      @if (hint()) {
        <p class="bx-form-field-hint" [id]="hintId">{{ hint() }}</p>
      }
      @if (error()) {
        <p class="bx-form-field-error" [id]="errorId" role="alert">{{ error() }}</p>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-inline-size: 0;
    }
    .bx-form-field-field,
    .bx-form-field-label {
      display: flex;
      flex-direction: column;
      flex-grow: 1;
      gap: var(--bx-form-field-gap);
      min-inline-size: 0;
    }
    .bx-form-field-label {
      justify-content: space-between;
    }
    .bx-form-field-text {
      color: var(--bx-form-field-label);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-form-field-required {
      color: var(--bx-form-field-required);
    }
    .bx-form-field-hint,
    .bx-form-field-error {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-form-field-hint {
      color: var(--bx-form-field-hint);
    }
    .bx-form-field-error {
      color: var(--bx-form-field-error);
    }
  `,
})
export class BxFormField {
  readonly label = input.required<string>();
  readonly hint = input('');
  readonly error = input('');
  readonly required = input(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly uid = nextFieldId++;
  protected readonly hintId = `bx-form-field-${this.uid}-hint`;
  protected readonly errorId = `bx-form-field-${this.uid}-error`;

  constructor() {
    afterRenderEffect({
      write: () => {
        const hint = this.hint();
        const error = this.error();
        const required = this.required();
        const control = this.host.querySelector('input, select, textarea');
        if (!control) return;
        const describedBy = [hint ? this.hintId : null, error ? this.errorId : null]
          .filter(Boolean)
          .join(' ');
        if (describedBy) control.setAttribute('aria-describedby', describedBy);
        else control.removeAttribute('aria-describedby');
        if (error) control.setAttribute('aria-invalid', 'true');
        else control.removeAttribute('aria-invalid');
        if (required) control.setAttribute('aria-required', 'true');
        else control.removeAttribute('aria-required');
      },
    });
  }
}
