import { Component } from '@angular/core';
import { BxRingMeter } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Ring meter" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-ring-meter-section',
  imports: [BxRingMeter],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Ring meter</h3>
    <div class="bx-cluster bx-gap-2" data-testid="ring-meters">
      <bx-ring-meter label="Session 64% used, resets 14:00" text="S" [value]="64" />
      <bx-ring-meter
        label="Week 27% used, 30% expected, resets Tue 01:00"
        text="W"
        [value]="27"
        [threshold]="30"
        tone="warn"
      />
      <bx-ring-meter label="Week 90% used, 50% expected" text="W" [value]="90" [threshold]="50" tone="warn" />
      <bx-ring-meter label="Month 91% used" text="M" [value]="91" tone="danger" size="sm" />
      <bx-ring-meter label="Opus week usage unknown" text="O" [value]="null" size="sm" />
    </div>
  `,
})
export class CatRingMeterSection {}
