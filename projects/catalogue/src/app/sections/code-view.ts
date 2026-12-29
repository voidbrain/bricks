import { Component, ElementRef, afterNextRender, input, signal, viewChild } from '@angular/core';
import { BxCodeView, type CodeSelection, type CodeViewLabels } from '@voidbrain/bricks/code-view';
import { BxButton } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Code view" section (F-006-T11), loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-code-view-section',
  imports: [BxButton, BxCodeView],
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
      <!-- F-096-T01: selected lines bring the page's own bar beside them. -->
      <ng-template #bar let-lines>
        <bx-button size="sm" (pressed)="quoted.set(lines)">Quote</bx-button>
      </ng-template>
      <p class="hint" role="status" data-testid="code-view-quoted">
        @if (quoted(); as q) {
          Quoted lines {{ q.firstLine }} to {{ q.lastLine }}{{ q.side ? ', ' + q.side : '' }}
        } @else {
          Select lines to quote them.
        }
      </p>
      <bx-code-view
        [label]="'Relay source (' + key() + ')'"
        fileName="relay.ts"
        [code]="codeAfter"
        [selectionBar]="bar"
      />
      <bx-code-view
        [label]="'Relay notes, editable (' + key() + ')'"
        fileName="notes.md"
        editable
        [code]="codeNotes()"
        [selectionBar]="bar"
        (codeChange)="codeNotes.set($event)"
      />
      <bx-code-view
        [label]="'Relay change (' + key() + ')'"
        fileName="relay.ts"
        [selectionBar]="bar"
        [original]="codeBefore"
        [code]="codeAfter"
      />
      <!-- B-112: brackets, a phone's width, a new and a deleted file. -->
      <bx-code-view
        data-testid="code-view-inline"
        [selectionBar]="bar"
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
      <!-- F-006-T30: open at a line and column in a file and on the new side of a diff. -->
      <div class="bx-cluster bx-gap-2">
        <bx-button size="sm" (pressed)="jumpTo(24, null)">Line 24</bx-button>
        <bx-button size="sm" (pressed)="jumpTo(36, null)">Line 36</bx-button>
        <bx-button size="sm" (pressed)="jumpTo(24, 48)">Line 24, col 48</bx-button>
        <bx-button size="sm" (pressed)="jumpTo(99, null)">Line 99</bx-button>
        <bx-button size="sm" (pressed)="jumpTo(null, null)">Clear</bx-button>
      </div>
      <bx-code-view
        data-testid="code-view-marked"
        [selectionBar]="bar"
        [label]="'Beacon source, marked (' + key() + ')'"
        fileName="beacon.ts"
        [code]="longAfter"
        [line]="markedLine()"
        [column]="markedColumn()"
      />
      <bx-code-view
        data-testid="code-view-marked-diff"
        [label]="'Beacon change, marked (' + key() + ')'"
        fileName="beacon.ts"
        [original]="longBefore"
        [code]="longAfter"
        [line]="24"
      />
      <bx-code-view
        data-testid="code-view-marked-diff-inline"
        [label]="'Beacon change, marked inline (' + key() + ')'"
        fileName="beacon.ts"
        diffLayout="inline"
        [original]="longBefore"
        [code]="longAfter"
        [line]="24"
      />
      <!-- F-043-T06: the view's own words in Italian, from the host. -->
      <bx-code-view
        data-testid="code-view-italian"
        lang="it"
        [label]="'Modifica al relè (' + key() + ')'"
        fileName="relay.ts"
        diffLayout="inline"
        [original]="codeBefore"
        [code]="codeAfter"
        [line]="2"
        [labels]="italian"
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
  protected readonly quoted = signal<CodeSelection | null>(null);
  protected readonly codeNotes = signal('# Relay notes\n\n- retries double, up to `30 s`\n');
  /** F-006-T30: a 40-line invented file and diff with deletions above line 24 and a changed line 24. */
  protected readonly markedLine = signal<number | null>(24);
  protected readonly markedColumn = signal<number | null>(null);
  protected readonly longAfter = Array.from({ length: 40 }, (_, i) =>
    i + 1 === 24
      ? 'export function channelDelay24(step: number, limit = 12_000): number { return limit; }'
      : `export const beaconChannel${i + 1} = ${i + 1}; // sample channel entry ${i + 1}`,
  ).join('\n');
  protected readonly longBefore = [
    ...Array.from(
      { length: 4 },
      (_, i) => `export const beaconChannel${i + 1} = ${i + 1}; // sample channel entry ${i + 1}`,
    ),
    '// removed header note 1',
    '// removed header note 2',
    '// removed header note 3',
    ...Array.from({ length: 36 }, (_, i) => {
      const n = i + 5;
      return n === 24
        ? 'export function channelDelay24(step: number): number { return step * 500; }'
        : `export const beaconChannel${n} = ${n}; // sample channel entry ${n}`;
    }),
  ].join('\n');

  protected readonly italian: CodeViewLabels = {
    markedLine: 'Riga segnata',
    column: 'colonna',
    before: 'prima',
    after: 'dopo',
    newFile: 'file nuovo',
    deletedFile: 'file eliminato',
    loadFailed: 'Impossibile caricare la vista del codice',
    selectedLines: 'Righe scelte',
  };

  protected jumpTo(line: number | null, column: number | null): void {
    this.markedLine.set(line);
    this.markedColumn.set(column);
  }
}
