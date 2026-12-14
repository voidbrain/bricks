import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxFileTree, type FileTreeEntry } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-file-tree-section',
  imports: [BxFileTree],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>File tree</h3>
  <div class="row" data-testid="file-tree-demo">
    <bx-file-tree
      [label]="'Project files (' + key() + ')'"
      [entries]="fileTree()"
      [maxName]="24"
      [expanded]="fileTreeOpen()[key()] ?? []"
      (expandedChange)="setFileTreeOpen(key(), $event)"
      [(selected)]="fileTreeSelected"
      (opened)="loadFolder($event)"
    />
    <span class="hint" data-testid="file-tree-selected">selected: {{ fileTreeSelected() || 'none' }}</span>
  </div>
  `,
})
export class CatFileTreeSection {
  readonly key = input.required<string>();
  /** F-006-T10: the file tree demo; src loads its children when first opened, as a host would. */
  protected readonly fileTree = signal<readonly FileTreeEntry[]>([
    { path: 'src', name: 'src', kind: 'folder' },
    {
      path: 'docs',
      name: 'docs',
      kind: 'folder',
      children: [{ path: 'docs/guide.md', name: 'guide.md', kind: 'file' }],
    },
    { path: 'README.md', name: 'README.md', kind: 'file' },
  ]);
  protected readonly fileTreeOpen = signal<Record<string, readonly string[]>>({});
  protected readonly fileTreeSelected = signal('');
  protected setFileTreeOpen(key: string, open: readonly string[]): void {
    this.fileTreeOpen.update((all) => ({ ...all, [key]: open }));
  }
  protected loadFolder(path: string): void {
    this.fileTree.update((list) =>
      list.map((e) =>
        e.path === path && !e.children
          ? {
              ...e,
              children: [
                { path: 'src/app', name: 'app', kind: 'folder', children: [] },
                { path: 'src/main.ts', name: 'main.ts', kind: 'file' },
                {
                  path: 'src/station-weather-forecast-adapter.service.ts',
                  name: 'station-weather-forecast-adapter.service.ts',
                  kind: 'file',
                },
              ],
            }
          : e,
      ),
    );
  }
}
