import { Component, inject } from '@angular/core';
import { BxSparkline } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Sparkline" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-sparkline-section',
  imports: [BxSparkline],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Sparkline</h3>
    <div class="bx-stack bx-gap-2" data-testid="sparklines">
      <span class="hint">CPU over the last minute, 0 to 100 %, one sample missing</span>
      <bx-sparkline label="CPU, last minute" [values]="s.sparkCpu" [min]="0" [max]="100" />
      <span class="hint">Memory, filled, 40 px high</span>
      <bx-sparkline label="Memory, last minute" [values]="s.sparkMemory" tone="warn" [fill]="true" [height]="40" />
    </div>
  `,
})
export class CatSparklineSection {
  protected readonly s = inject(CatalogueState);
}
