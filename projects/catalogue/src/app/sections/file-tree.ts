import { Component, inject, input, signal } from '@angular/core';
import {
  BxFileTree,
  BxMenu,
  type FileTreeMenuRequest,
  type MenuItem,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "File tree" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-file-tree-section',
  imports: [BxFileTree, BxMenu],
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
        (menuRequest)="asked.set($event); menuOpen.set(true)"
      />
      <!-- F-006-T29: the tree asks, the page draws the menu. -->
      <bx-menu
        [label]="'Actions for ' + (asked()?.path ?? 'a row')"
        [items]="menuItems"
        [point]="asked()?.point ?? null"
        [(open)]="menuOpen"
        (chosen)="menuChosen.set($event + ' ' + asked()?.path)"
      />
      <span class="hint" data-testid="file-tree-selected">selected: {{ s.fileTreeSelected() || 'none' }}</span>
      <span class="hint" data-testid="file-tree-chosen">chosen: {{ menuChosen() || 'none' }}</span>
    </div>
  `,
})
export class CatFileTreeSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  protected readonly asked = signal<FileTreeMenuRequest | null>(null);
  protected readonly menuOpen = signal(false);
  protected readonly menuChosen = signal('');
  protected readonly menuItems: readonly MenuItem[] = [
    { label: 'Rename', value: 'rename' },
    { label: 'Copy path', value: 'copy' },
  ];
}
