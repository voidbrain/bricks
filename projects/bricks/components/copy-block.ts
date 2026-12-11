import { Component, input, linkedSignal } from '@angular/core';
import { BxIconButton } from './icon-button';

/**
 * F-047-T01 (for 𖣂 NERV F-207-T01): a command or a chat text to paste, in a monospace block on the sunken surface,
 * with a copy button named in the host's words. The button puts exactly `text` on the clipboard and a polite status
 * says `copiedLabel`; a refused clipboard claims nothing. Long lines scroll inside the block, which takes focus so
 * a keyboard can scroll it.
 */
@Component({
  selector: 'bx-copy-block',
  imports: [BxIconButton],
  template: `
    <pre class="bx-copy-text" tabindex="0"><code>{{ text() }}</code></pre>
    <div class="bx-copy-actions">
      <bx-icon-button icon="copy" size="sm" [label]="copyLabel()" (pressed)="copy()" />
      <span class="bx-copy-note" role="status">{{ copied() ? copiedLabel() : '' }}</span>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: start;
      gap: var(--bx-space-2);
      min-inline-size: 0;
    }
    .bx-copy-text {
      margin: 0;
      padding: var(--bx-space-2) var(--bx-space-3);
      overflow-x: auto;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-body);
      white-space: pre;
    }
    .bx-copy-actions {
      display: grid;
      justify-items: center;
      gap: var(--bx-space-1);
    }
    .bx-copy-note {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
  `,
})
export class BxCopyBlock {
  /** The exact text to show and copy; lines are kept. */
  readonly text = input.required<string>();
  /** The copy button's name and tooltip, in the host's words. */
  readonly copyLabel = input('Copy');
  /** What the status says once the text is on the clipboard. */
  readonly copiedLabel = input('Copied');

  /** Set once the clipboard took the text; a new text clears it. */
  protected readonly copied = linkedSignal({ source: this.text, computation: () => false });

  protected copy(): void {
    navigator.clipboard.writeText(this.text()).then(
      () => this.copied.set(true),
      () => this.copied.set(false),
    );
  }
}
