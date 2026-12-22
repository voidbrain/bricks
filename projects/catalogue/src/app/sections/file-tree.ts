import { Component, inject, input } from '@angular/core';
import { BxFileTree } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "File tree" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-file-tree-section',
  imports: [BxFileTree],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>File tree</h3>
    <div class="row" data-testid="file-tree-demo">
      <bx-file-tree
        [label]="'Project files (' + key() + ')'"
        [entries]="s.fileTree()"
        [maxName]="24"
        [expanded]="s.fileTreeOpen()[key()] ?? []"
        (expandedChange)="s.setFileTreeOpen(key(), $event)"
        [(selected)]="s.fileTreeSelected"
        (opened)="s.loadFolder($event)"
      />
      <span class="hint" data-testid="file-tree-selected">selected: {{ s.fileTreeSelected() || 'none' }}</span>
    </div>
  `,
})
export class CatFileTreeSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
