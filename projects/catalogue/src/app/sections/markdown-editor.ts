import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxMarkdownEditor } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-markdown-editor-section',
  imports: [BxMarkdownEditor],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Markdown editor</h3>
  <div class="markdown-editor-demo" data-testid="markdown-editor">
    <bx-markdown-editor label="Build notes" hint="Markdown: # heading, **bold**, - list" [(value)]="notes" />
  </div>
  `,
})
export class CatMarkdownEditorSection {
  /** Invented build notes. */
  protected readonly notes = signal(
    '# Enclosure\nPrint the **lid** in PETG, the base in PLA.\n\n- Sand the hinge pins\n- Fit `M3` inserts\n\nSee the [hinge sheet](https://parts.example/hinge).',
  );
}
