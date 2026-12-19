import { Component, inject } from '@angular/core';
import { BxFilterChip } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Filter chip" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-filter-chip-section',
  imports: [BxFilterChip],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Filter chip</h3>
    <div class="bx-cluster bx-gap-2">
      <bx-filter-chip data-testid="filter-chip" [options]="s.filterOptions" [(on)]="s.filterOn" noun="projects" />
      <bx-filter-chip
        data-testid="filter-chip-it"
        lang="it"
        [options]="s.filterOptions"
        [(on)]="s.filterOnIt"
        noun="progetti"
        ofWord="di"
        allText="Tutti i progetti"
        resetLabel="Tutti"
      />
    </div>
    <p class="hint" data-testid="filter-chip-on">on: {{ s.filterOn().join(' ') }}</p>
  `,
})
export class CatFilterChipSection {
  protected readonly s = inject(CatalogueState);
}
