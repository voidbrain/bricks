import { booleanAttribute, Component, input, model, output } from '@angular/core';

export const BUTTON_VARIANTS = ['primary', 'secondary', 'danger', 'ghost'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];
export type ButtonType = 'button' | 'submit' | 'reset';
export const BUTTON_SIZES = ['md', 'sm'] as const;
export type ButtonSize = (typeof BUTTON_SIZES)[number];

/**
 * Action button on semantic and component tokens, in three sizes (`md`, compact `sm`, `lg` for a finger). Bound with `[(on)]` it is a
 * pressed toggle (F-061-T03): `aria-pressed`, a click flips it, and the on state shows as a filled box with a bar
 * under the text, not by colour alone; its text is its name (an icon beside it is `aria-hidden`, B-024).
 */
@Component({
  selector: 'bx-button',
  template: `
    <button
      class="bx-button"
      [type]="type()"
      [disabled]="disabled()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-expanded]="expanded() ?? null"
      [attr.aria-controls]="controls() || null"
      [attr.aria-pressed]="on() ?? null"
      [attr.data-on]="on() ? '' : null"
      (click)="onClick($event)"
    >
      <ng-content />
    </button>
  `,
  host: { '[attr.data-block]': "block() ? '' : null" },
  styles: `
    :host {
      display: inline-block;
    }
    /* F-009-T03: a block button takes its container's width, host and button both. */
    :host([data-block]) {
      display: block;
    }
    :host([data-block]) .bx-button {
      inline-size: 100%;
    }
    .bx-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--bx-space-2);
      min-inline-size: 24px;
      min-block-size: var(--bx-control-height);
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-button-bg, var(--bx-surface-raised));
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-md);
      letter-spacing: var(--bx-control-letter-spacing);
      font-weight: var(--bx-font-weight-medium);
      line-height: var(--bx-line-height-tight);
      cursor: pointer;
    }
    /* F-094-T01: the plain button only; the --bx-button-* tokens are a page's to set, unset nothing changes. */
    @media (hover: hover) {
      .bx-button[data-variant='secondary']:not([data-on]):hover:not(:disabled) {
        background: var(--bx-button-bg-hover, var(--bx-button-bg, var(--bx-surface-raised)));
      }
    }
    .bx-button[data-size='sm'] {
      gap: var(--bx-space-1);
      min-block-size: var(--bx-control-height-sm);
      padding: var(--bx-control-padding-sm);
      font-size: var(--bx-font-size-sm);
    }
    .bx-button[data-size='lg'] {
      min-inline-size: 44px;
      min-block-size: 44px;
    }
    .bx-button[data-variant='primary'] {
      background: var(--bx-accent);
      border-color: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-button[data-variant='danger'] {
      background: var(--bx-button-danger-bg, var(--bx-danger));
      border-color: var(--bx-button-danger-border, var(--bx-danger));
      color: var(--bx-button-danger-fg, var(--bx-on-status));
    }
    .bx-button[data-variant='ghost'] {
      background: none;
      border-color: var(--bx-border);
      color: var(--bx-text);
    }
    .bx-button[data-on] {
      position: relative;
      background: var(--bx-accent);
      border-color: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-button[data-on]::after {
      content: '';
      position: absolute;
      inset-inline: 25%;
      inset-block-end: 1px;
      block-size: 2px;
      border-radius: 1px;
      background: currentColor;
    }
    /* Fades only into the disabled state: an enabled button reads at full contrast at once (B-026). */
    .bx-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transition: opacity var(--bx-duration-fast) var(--bx-easing-standard);
    }
  `,
})
export class BxButton {
  readonly variant = input<ButtonVariant>('secondary');
  readonly type = input<ButtonType>('button');
  /** `sm` is the compact size for dense rows and table cells; it keeps a 24 px target. `lg` is a 44 px target for
   * phones (F-006-T27). */
  readonly size = input<ButtonSize | 'lg'>('md');
  /** F-009-T03: the host and its button take the container's width. Unset: sized to its content, as before. */
  readonly block = input(false, { transform: booleanAttribute });
  readonly disabled = input(false);
  readonly ariaLabel = input<string>('');
  /** F-006-T13: for a button that shows or hides a panel: its state as aria-expanded (unset: not rendered). */
  readonly expanded = input<boolean | undefined>(undefined);
  /** F-006-T13: the id of the panel the button shows or hides, as aria-controls (unset: not rendered). */
  readonly controls = input<string>('');
  /** F-061-T03: pressed or not, as aria-pressed; a click flips it. Unset: a plain button, not rendered. */
  readonly on = model<boolean | undefined>(undefined);
  readonly pressed = output<MouseEvent>();

  protected onClick(event: MouseEvent): void {
    if (!this.disabled()) {
      if (this.on() !== undefined) this.on.update((on) => !on);
      this.pressed.emit(event);
    }
  }
}
