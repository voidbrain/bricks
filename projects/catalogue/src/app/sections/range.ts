import { Component, inject } from '@angular/core';
import { BxRange } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Range" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-range-section',
  imports: [BxRange],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Range</h3>
    <div class="controls" data-testid="range-demo">
      <bx-range
        label="Throttle limit"
        [min]="0"
        [max]="100"
        [step]="5"
        unit="%"
        [(value)]="s.throttleLimit"
        (committed)="s.throttleCommitted.set($event)"
      />
      <bx-range
        label="Camera tilt"
        [min]="-45"
        [max]="45"
        [step]="1"
        unit="°"
        [(value)]="s.cameraTilt"
      />
      <bx-range label="Wind level" [min]="0" [max]="10" [step]="1" [(value)]="s.windLevel" />
      <bx-range label="Locked gain" [min]="0" [max]="100" [value]="40" unit="%" [disabled]="true" />
      <p class="hint" data-testid="range-values">
        live {{ s.throttleLimit() }} % · committed {{ s.throttleCommitted() }} %
      </p>
    </div>
  `,
})
export class CatRangeSection {
  protected readonly s = inject(CatalogueState);
}
