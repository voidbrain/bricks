import { Component, inject, input } from '@angular/core';
import { BxCombobox, BxInput, BxSelect } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Input and select" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-input-and-select-section',
  imports: [BxCombobox, BxInput, BxSelect],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Input and select</h3>
    <div class="controls">
      <div class="field">
        <label [for]="'filter-' + key()">Filter query ({{ key() }})</label>
        <bx-input
          [inputId]="'filter-' + key()"
          placeholder="Type a station code"
          [(value)]="s.filterText"
        />
      </div>
      <div class="field">
        <label [for]="'invalid-' + key()">Invalid sample ({{ key() }})</label>
        <bx-input
          [inputId]="'invalid-' + key()"
          value="bad-port"
          [invalid]="true"
        />
      </div>
      <div class="field">
        <label [for]="'channel-' + key()">Channel ({{ key() }})</label>
        <bx-select
          [selectId]="'channel-' + key()"
          [options]="s.channelOptions"
          [(value)]="s.selectedChannel"
        />
      </div>
      <div class="field">
        <label [for]="'grouped-channel-' + key()">Grouped route ({{ key() }})</label>
        <bx-select
          [selectId]="'grouped-channel-' + key()"
          [options]="s.groupedRouteOptions"
          [(value)]="s.selectedRoute"
        />
      </div>
      <div class="field" data-testid="number-input">
        <label [for]="'dose-' + key()">Dose in mg ({{ key() }})</label>
        <bx-input
          [inputId]="'dose-' + key()"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.25"
          [(value)]="s.dose"
        />
      </div>
      <div class="field" data-testid="number-select">
        <label [for]="'interval-' + key()">Interval ({{ key() }})</label>
        <bx-select [selectId]="'interval-' + key()" [options]="s.intervalOptions" [(value)]="s.interval" />
      </div>
      <p class="hint" data-testid="number-values">
        dose {{ s.dose() === null ? 'empty' : s.dose() }} · interval
        {{ s.interval() === null ? 'none' : s.interval() }}
      </p>
      <div class="field">
        <label [for]="'model-' + key()">Model combobox ({{ key() }})</label>
        <bx-combobox
          [inputId]="'model-' + key()"
          [listboxLabel]="'Models (' + key() + ')'"
          [sortLabel]="'Sort models (' + key() + ')'"
          placeholder="Filter by name, group or description"
          [options]="s.modelOptions"
          [(value)]="s.selectedModel"
          [(sort)]="s.modelSort"
        />
      </div>
    </div>
  `,
})
export class CatInputAndSelectSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
