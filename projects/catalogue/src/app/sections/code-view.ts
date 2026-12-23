import { Component, ElementRef, afterNextRender, input, signal, viewChild } from '@angular/core';
import { BxCodeView } from '@voidbrain/bricks/code-view';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Code view" section (F-006-T11), loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-code-view-section',
  imports: [BxCodeView],
  styles: [
    ':host { display: contents; }',
    CATALOGUE_STYLES,
    '.code-demo { display: grid; gap: var(--bx-space-3); }',
  ],
  template: `
    <h3 #heading tabindex="-1">Code view</h3>
    <p class="hint">
      Monaco loads when a view first renders. An app using it installs <code>monaco-editor</code> and imports it from
      <code>&#64;voidbrain/bricks/code-view</code>.
    </p>
    <div class="code-demo" data-testid="code-view">
      <bx-code-view [label]="'Relay source (' + key() + ')'" fileName="relay.ts" [code]="codeAfter" />
      <bx-code-view
        [label]="'Relay notes, editable (' + key() + ')'"
        fileName="notes.md"
        editable
        [code]="codeNotes()"
        (codeChange)="codeNotes.set($event)"
      />
      <bx-code-view
        [label]="'Relay change (' + key() + ')'"
        fileName="relay.ts"
        [original]="codeBefore"
        [code]="codeAfter"
      />
      <!-- B-112: brackets, a phone's width, a new and a deleted file. -->
      <bx-code-view
        data-testid="code-view-inline"
        [label]="'Relay change, inline (' + key() + ')'"
        fileName="relay.ts"
        diffLayout="inline"
        [original]="codeBefore"
        [code]="codeAfter"
      />
      <bx-code-view
        data-testid="code-view-new"
        [label]="'New relay file (' + key() + ')'"
        fileName="relay.ts"
        diffLayout="inline"
        original=""
        [code]="codeAfter"
      />
      <bx-code-view
        data-testid="code-view-deleted"
        [label]="'Deleted relay file (' + key() + ')'"
        fileName="relay.ts"
        diffLayout="inline"
        [original]="codeBefore"
        code=""
      />
    </div>
  `,
})
export class CatCodeViewSection {
  readonly key = input.required<string>();
  /** The section replaces the button that loaded it: focus moves to its heading, not to the page body. */
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly focusOnLoad = afterNextRender(() => this.heading().nativeElement.focus());
  /** F-006-T11: an invented file before and after a change, and editable notes. */
  protected readonly codeBefore =
    '// Relay retry policy\nexport function retryDelay(attempt: number): number {\n  return 1000 * attempt;\n}\n';
  protected readonly codeAfter =
    '// Relay retry policy\nexport function retryDelay(attempt: number, cap = 30_000): number {\n  const delay = 500 * 2 ** attempt; // doubles\n  return Math.min(delay, cap);\n}\n';
  protected readonly codeNotes = signal('# Relay notes\n\n- retries double, up to `30 s`\n');
}
