import { Component } from '@angular/core';
import { BxUsageMeter } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Usage meter" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-usage-meter-section',
  imports: [BxUsageMeter],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Usage meter</h3>
    <div class="bx-grid bx-gap-2 stats" data-testid="usage-meters">
      <bx-usage-meter label="CPU" [value]="42" [samples]="cpu" />
      <bx-usage-meter
        label="Memory"
        [value]="25.6"
        [limit]="32"
        unit="GB"
        detail="swap 1.2 GB"
        [samples]="memory"
      />
      <bx-usage-meter label="Disk" [value]="465" [limit]="500" unit="GB" />
      <bx-usage-meter label="GPU" [value]="null" />
      <bx-usage-meter label="CPU, ring" appearance="ring" [value]="42" [samples]="cpu" />
      <bx-usage-meter
        label="Memory, ring"
        appearance="ring"
        [value]="25.6"
        [limit]="32"
        unit="GB"
        detail="pressure: warn"
        [samples]="memory"
      />
      <bx-usage-meter label="Disk, ring" appearance="ring" [value]="465" [limit]="500" unit="GB" />
      <bx-usage-meter label="GPU, ring" appearance="ring" [value]="null" />
    </div>
  `,
})
export class CatUsageMeterSection {
  protected readonly cpu = [18, 25, 31, null, 64, 58, 37, 42];
  protected readonly memory = [19.2, 20.1, 21.8, 22.4, 24, 24.9, 25.6];
}
