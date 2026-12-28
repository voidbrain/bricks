import { Component, inject, input, signal, viewChild } from '@angular/core';
import {
  BxGitGraph,
  BxMenu,
  type GitGraphMenuRequest,
  type MenuItem,
  type MenuPoint,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Git graph" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-git-graph-section',
  imports: [BxGitGraph, BxMenu],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Git graph</h3>
    <p class="hint">
      An invented history of {{ s.gitHistory.length }} commits; only the rows in view are drawn. Right click, Shift+F10 or a
      long press asks for a menu (F-006-T31).
    </p>
    <div class="git-demo" data-testid="git-graph">
      <bx-git-graph
        #graph
        [label]="'Relay history (' + key() + ')'"
        [commits]="s.gitHistory"
        [(selected)]="s.gitSelected"
        [(marked)]="marked"
        [menu]="true"
        (menuRequest)="ask($event)"
      />
    </div>
    <bx-menu
      [label]="'Commit actions (' + key() + ')'"
      [items]="items"
      [point]="at()"
      [open]="open()"
      (openChange)="closed($event)"
      (chosen)="chosen($event)"
    />
    <p class="hint" data-testid="git-selected">selected: {{ s.gitSelected() ?? 'none' }}</p>
    <p class="hint" data-testid="git-marked">compare from: {{ marked() ?? 'none' }}</p>
  `,
})
export class CatGitGraphSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  private readonly graph = viewChild.required<BxGitGraph>('graph');
  protected readonly marked = signal<string | null>(null);
  protected readonly open = signal(false);
  protected readonly at = signal<MenuPoint | null>(null);
  private target: string | null = null;
  protected readonly items: readonly MenuItem[] = [
    { value: 'mark', label: 'Compare from here' },
    { value: 'clear', label: 'Clear the comparison' },
  ];

  protected ask(req: GitGraphMenuRequest): void {
    this.target = req.hash;
    this.at.set({ x: req.x, y: req.y });
    this.open.set(true);
  }

  protected chosen(value: string): void {
    this.marked.set(value === 'mark' ? this.target : null);
  }

  protected closed(open: boolean): void {
    this.open.set(open);
    if (!open) this.graph().focus();
  }
}
