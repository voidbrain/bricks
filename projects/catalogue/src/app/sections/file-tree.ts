import { Component, inject, input, signal } from '@angular/core';
import {
  BxFileTree,
  BxMenu,
  type FileTreeDrag,
  type FileTreeEntry,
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
        [dragData]="pathOf"
        (menuRequest)="asked.set($event); menuOpen.set(true)"
      />
      <!-- F-006-T29: the tree asks, the page draws the menu. -->
      <bx-menu
        [label]="'Actions for ' + (asked()?.path ?? 'a row')"
        [items]="menuItems"
        [point]="asked()?.point ?? null"
        [(open)]="menuOpen"
        (chosen)="choose($event)"
      />
      <!-- F-006-T33: a file is dragged here; "Put its path in the box" in the row's menu does the same by keyboard. -->
      <span
        class="hint"
        data-testid="file-tree-drop"
        (dragover)="$event.preventDefault()"
        (drop)="drop($event)"
        >dropped: {{ dropped() || 'nothing yet, drag a file here' }}</span
      >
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
    { label: 'Put its path in the box', value: 'put' },
  ];
  protected readonly dropped = signal('');
  protected readonly pathOf = (e: FileTreeEntry): FileTreeDrag | null =>
    e.kind === 'file' ? { type: 'text/plain', text: `/project/${e.path}` } : null;
  protected choose(action: string): void {
    const path = this.asked()?.path;
    if (action === 'put') this.dropped.set(`/project/${path}`);
    this.menuChosen.set(`${action} ${path}`);
  }
  protected drop(event: DragEvent): void {
    event.preventDefault();
    this.dropped.set(event.dataTransfer?.getData('text/plain') ?? '');
  }
}
