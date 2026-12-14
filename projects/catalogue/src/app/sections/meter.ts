import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxMeter } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-meter-section',
  imports: [BxMeter],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Meter</h3>
  <div class="bx-stack bx-gap-2" data-testid="meters">
    <span class="hint">Budget 30 of 120, forecast mark at 90</span>
    <bx-meter label="Budget used" [value]="30" [max]="120" [threshold]="90" />
    <span class="hint">Sync 62 %, threshold 75 %</span>
    <bx-meter label="Sync" [value]="62" [threshold]="75" tone="warn" valueText="62 percent, below the 75 percent threshold" />
    <span class="hint">Storage 92 %</span>
    <bx-meter label="Storage" [value]="92" tone="danger" />
  </div>
  `,
})
export class CatMeterSection {}
