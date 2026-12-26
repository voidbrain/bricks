import { Component, input } from '@angular/core';

/**
 * The turning ring of `bx-spinner`, alone and without words: `bx-button`, `bx-icon-button` and `bx-menu` draw the same
 * one while busy (F-006-T28). Hidden from screen readers: its owner says what runs. The owner may set its colours with
 * `--bx-spinner-track` and `--bx-spinner-head`.
 */
@Component({
  selector: 'bx-spinner-ring',
  template: '',
  host: { class: 'bx-spinner-ring', 'aria-hidden': 'true' },
  styles: `
    :host {
      box-sizing: border-box;
      display: inline-block;
      flex: none;
      inline-size: 1em;
      block-size: 1em;
      border: 0.15em solid var(--bx-spinner-track, var(--bx-border));
      border-block-start-color: var(--bx-spinner-head, var(--bx-accent));
      border-radius: 50%;
      animation: bx-spinner-turn 0.9s linear infinite;
    }
    @keyframes bx-spinner-turn {
      to {
        transform: rotate(1turn);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none;
      }
    }
  `,
})
export class BxSpinnerRing {}

/**
 * F-039-T01: a small inline spinner for a refresh, beside its label and sized by the font. The label is announced once
 * as a polite status; the host marks the region it refreshes `aria-busy`. Still under `prefers-reduced-motion`.
 */
@Component({
  selector: 'bx-spinner',
  imports: [BxSpinnerRing],
  template: `
    <bx-spinner-ring />
    <span role="status" aria-live="polite">{{ label() }}</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      color: var(--bx-text-muted);
    }
  `,
})
export class BxSpinner {
  /** What is refreshing (e.g. "Refreshing"), shown beside the spinner. */
  readonly label = input.required<string>();
}
