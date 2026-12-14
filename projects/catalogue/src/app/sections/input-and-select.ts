import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BxCombobox,
  BxInput,
  BxSelect,
  type ComboboxOption,
  type ComboboxSort,
  type SelectOption,
} from '@voidbrain/bricks/components';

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
        [(value)]="filterText"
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
        [options]="channelOptions"
        [(value)]="selectedChannel"
      />
    </div>
    <div class="field">
      <label [for]="'grouped-channel-' + key()">Grouped route ({{ key() }})</label>
      <bx-select
        [selectId]="'grouped-channel-' + key()"
        [options]="groupedRouteOptions"
        [(value)]="selectedRoute"
      />
    </div>
    <div class="field">
      <label [for]="'model-' + key()">Model combobox ({{ key() }})</label>
      <bx-combobox
        [inputId]="'model-' + key()"
        [listboxLabel]="'Models (' + key() + ')'"
        [sortLabel]="'Sort models (' + key() + ')'"
        placeholder="Filter by name, group or description"
        [options]="modelOptions"
        [(value)]="selectedModel"
        [(sort)]="modelSort"
      />
    </div>
  </div>
  `,
})
export class CatInputAndSelectSection {
  readonly key = input.required<string>();
  protected readonly filterText = signal('relay-01');
  protected readonly selectedChannel = signal('ch-1');
  protected readonly channelOptions: readonly SelectOption[] = [
    { value: 'ch-1', label: 'Primary channel' },
    { value: 'ch-2', label: 'Backup channel' },
    { value: 'ch-3', label: 'Standby (offline)', disabled: true },
  ];
  protected readonly selectedRoute = signal('rt-alpha');
  protected readonly groupedRouteOptions: readonly SelectOption[] = [
    { value: 'rt-alpha', label: 'Alpha relay', group: 'Local' },
    { value: 'rt-beta', label: 'Beta relay', group: 'Local' },
    { value: 'rt-cloud', label: 'Fallback uplink', group: 'Remote' },
  ];
  protected readonly selectedModel = signal('north-7b');
  protected readonly modelSort = signal<ComboboxSort>('given');
  protected readonly modelOptions: readonly ComboboxOption[] = [
    {
      value: 'north-7b',
      label: 'North 7B',
      group: 'General',
      rank: 82,
      hint: 'Quick replies · 7B · 82%',
    },
    {
      value: 'south-4b',
      label: 'South 4B',
      group: 'General',
      rank: 64,
      hint: 'Short summaries · 4B · 64%',
    },
    {
      value: 'forge-14b',
      label: 'Forge Coder 14B',
      group: 'Coding',
      rank: 94,
      hint: 'Long refactors · 14B · 94%',
    },
    {
      value: 'anvil-7b',
      label: 'Anvil Coder 7B',
      group: 'Coding',
      rank: 79,
      hint: 'Quick fixes · 7B · 79%',
    },
    {
      value: 'optic-8b',
      label: 'Optic Vision 8B',
      group: 'Vision',
      rank: 76,
      hint: 'Reads screenshots · 8B · 76%',
    },
  ];
}
