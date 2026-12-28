import { Component, signal } from '@angular/core';
import { BxButton, BxSegmented, type SegmentedOption } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Segmented" section (F-094-T04), loaded lazily with the page (B-020); invented samples. */
@Component({
  selector: 'cat-segmented-section',
  imports: [BxButton, BxSegmented],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Segmented</h3>
    <div class="controls" data-testid="segmented-demo">
      <bx-segmented label="Fan mode" [options]="modes" [(value)]="mode" />
      <p class="hint" data-testid="segmented-value">Fan mode: {{ mode() }}</p>
      <div class="row">
        <bx-segmented label="Chart range" size="sm" [options]="ranges" [(value)]="range" />
        <bx-button size="sm">Refresh</bx-button>
      </div>
      <bx-segmented label="After the check" [options]="afterwards" [(value)]="after" />
      <bx-segmented label="Locked mode" value="auto" [options]="modes" [disabled]="true" />
    </div>
  `,
})
export class CatSegmentedSection {
  protected readonly modes: readonly SegmentedOption[] = [
    { value: 'auto', label: 'Auto' },
    { value: 'manual', label: 'Manual' },
    { value: 'boost', label: 'Boost', disabled: true },
    { value: 'off', label: 'Off' },
  ];
  protected readonly ranges: readonly SegmentedOption<number>[] = [
    { value: 1, label: '24 h', name: '24 hours' },
    { value: 7, label: '7 d', name: '7 days' },
    { value: 30, label: '30 d', name: '30 days' },
  ];
  protected readonly afterwards: readonly SegmentedOption[] = [
    { value: 'keep', label: 'Keep every measurement' },
    { value: 'last', label: 'Keep the last one' },
    { value: 'none', label: 'Clear the bench' },
  ];
  protected readonly mode = signal('auto');
  protected readonly range = signal(7);
  protected readonly after = signal('keep');
}
