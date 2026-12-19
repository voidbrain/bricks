import { Component, inject } from '@angular/core';
import { BxSearchPopover } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Search popover" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-search-popover-section',
  imports: [BxSearchPopover],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Search popover</h3>
    <bx-search-popover
      data-testid="search-popover"
      [kinds]="s.searchKinds"
      [results]="s.searchResults()"
      [(query)]="s.searchQuery"
      [limit]="2"
      [fields]="[
        { id: 'id', label: 'ID' },
        { id: 'title', label: 'Title' },
      ]"
      [(fieldsOn)]="s.searchFields"
      [projects]="[
        { id: 'a', label: 'Project A', icon: '🅰' },
        { id: 'b', label: 'Project B', icon: '🅱' },
      ]"
      [(projectsOn)]="s.searchProjects"
      placeholder="Search records, steps, areas"
      (resultOpen)="s.searchEvent.set('open: ' + $event.kind + ' ' + $event.id)"
    />
    <p class="hint" data-testid="search-events">{{ s.searchEvent() || 'no event yet' }}</p>
    <p class="hint">Project toggles whose icon is letters (OB) and an emoji (🛰): each named by its project.</p>
    <bx-search-popover
      data-testid="search-popover-marks"
      ariaLabel="Search with marks"
      [kinds]="s.searchKinds"
      [results]="s.searchResults()"
      [projects]="[
        { id: 'a', label: 'Orbit', icon: 'OB' },
        { id: 'b', label: 'Relay', icon: '🛰' },
      ]"
      [projectsOn]="['a', 'b']"
      placeholder="Search records, steps, areas"
    />
  `,
})
export class CatSearchPopoverSection {
  protected readonly s = inject(CatalogueState);
}
