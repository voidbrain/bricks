import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxFilterChip } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-filter-chip-section',
  imports: [BxFilterChip],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Filter chip</h3>
  <div class="bx-cluster bx-gap-2">
    <bx-filter-chip data-testid="filter-chip" [options]="filterOptions" [(on)]="filterOn" noun="projects" />
    <bx-filter-chip
      data-testid="filter-chip-it"
      lang="it"
      [options]="filterOptions"
      [(on)]="filterOnIt"
      noun="progetti"
      ofWord="di"
      allText="Tutti i progetti"
      resetLabel="Tutti"
    />
  </div>
  <p class="hint" data-testid="filter-chip-on">on: {{ filterOn().join(' ') }}</p>
  `,
})
export class CatFilterChipSection {
  protected readonly filterOptions = [
    { id: 'a', label: 'Project A', icon: '🅰' },
    { id: 'b', label: 'Project B', icon: '🅱' },
    { id: 'c', label: 'Project C', icon: '𖣂' },
  ];
  protected readonly filterOn = signal<readonly string[]>(['a', 'b']);
  protected readonly filterOnIt = signal<readonly string[]>(['a']);
}
