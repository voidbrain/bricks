import { Component, inject } from '@angular/core';
import { BxMarkdownEditor } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Markdown editor" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-markdown-editor-section',
  imports: [BxMarkdownEditor],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Markdown editor</h3>
    <div class="markdown-editor-demo" data-testid="markdown-editor">
      <bx-markdown-editor label="Build notes" hint="Markdown: # heading, **bold**, - list" [(value)]="s.notes" />
    </div>
  `,
})
export class CatMarkdownEditorSection {
  protected readonly s = inject(CatalogueState);
}
