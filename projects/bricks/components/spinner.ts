import { Component, input } from '@angular/core';

/**
 * F-039-T01: a small inline spinner for a refresh, beside its label and sized by the font. The label is announced once
 * as a polite status; the host marks the region it refreshes `aria-busy`. Still under `prefers-reduced-motion`.
 */
@Component({
  selector: 'bx-spinner',
  template: `
    <span class="bx-spinner-ring" aria-hidden="true"></span>
    <span role="status" aria-live="polite">{{ label() }}</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      color: var(--bx-text-muted);
    }
    .bx-spinner-ring {
      box-sizing: border-box;
      inline-size: 1em;
      block-size: 1em;
      border: 0.15em solid var(--bx-border);
      border-block-start-color: var(--bx-accent);
      border-radius: 50%;
      animation: bx-spinner-turn 0.9s linear infinite;
    }
    @keyframes bx-spinner-turn {
      to {
        transform: rotate(1turn);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-spinner-ring {
        animation: none;
      }
    }
  `,
})
export class BxSpinner {
  /** What is refreshing (e.g. "Refreshing"), shown beside the spinner. */
  readonly label = input.required<string>();
}
