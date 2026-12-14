import { Component, computed, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxSearchPopover, type SearchResult } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-search-popover-section',
  imports: [BxSearchPopover],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Search popover</h3>
  <bx-search-popover
    data-testid="search-popover"
    [kinds]="searchKinds"
    [results]="searchResults()"
    [(query)]="searchQuery"
    [limit]="2"
    [fields]="[
      { id: 'id', label: 'ID' },
      { id: 'title', label: 'Title' },
    ]"
    [(fieldsOn)]="searchFields"
    [projects]="[
      { id: 'a', label: 'Project A', icon: '🅰' },
      { id: 'b', label: 'Project B', icon: '🅱' },
    ]"
    [(projectsOn)]="searchProjects"
    placeholder="Search records, steps, areas"
    (resultOpen)="searchEvent.set('open: ' + $event.kind + ' ' + $event.id)"
  />
  <p class="hint" data-testid="search-events">{{ searchEvent() || 'no event yet' }}</p>
  `,
})
export class CatSearchPopoverSection {
  protected readonly searchEvent = signal('');
  protected readonly searchQuery = signal('');
  protected readonly searchFields = signal<readonly string[]>(['id', 'title']);
  protected readonly searchProjects = signal<readonly string[]>(['a', 'b']);
  protected readonly searchKinds = [
    { id: 'record', label: 'Records' },
    { id: 'step', label: 'Steps' },
    { id: 'area', label: 'Areas' },
  ];
  private readonly searchAll: readonly (SearchResult & { readonly project: string })[] = [
    { kind: 'record', id: 'R-1', title: 'River page', icon: '🅰', project: 'a' },
    { kind: 'record', id: 'R-2', title: 'River colours', icon: '🅱', project: 'b' },
    { kind: 'step', id: 'R-1-T01', title: 'River zones', icon: '🅰', project: 'a' },
    { kind: 'step', id: 'R-1-T02', title: 'River lanes', icon: '🅰', project: 'a' },
    { kind: 'step', id: 'R-2-T01', title: 'River blockers', icon: '🅱', project: 'b' },
    { kind: 'area', id: 'river', title: 'The river', project: 'a' },
  ];
  /** The app filters: by the typed words in the fields switched on, and by the projects switched on. */
  protected readonly searchResults = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const fields = this.searchFields();
    return this.searchAll.filter(
      (r) =>
        this.searchProjects().includes(r.project) &&
        ((fields.includes('id') && r.id.toLowerCase().includes(q)) ||
          (fields.includes('title') && r.title.toLowerCase().includes(q))),
    );
  });
}
