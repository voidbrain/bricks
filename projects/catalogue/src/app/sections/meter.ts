import { Component } from '@angular/core';
import { BxMeter, type MeterSegment } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Meter" section, loaded lazily with the page (B-020). */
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
      <span class="hint">Week 90 %, expected 50 %</span>
      <bx-meter label="Week" [value]="90" [threshold]="50" tone="warn" valueText="90 percent, 50 percent expected" />
      <span class="hint">Storage 92 %</span>
      <bx-meter label="Storage" [value]="92" tone="danger" />
      <span class="hint">CI jobs: 3 passed, 1 failed, 1 running, 1 queued (F-033-T40 segments)</span>
      <bx-meter label="CI jobs" [segments]="jobs" valueText="3 of 6 done, failed: unit, running: e2e" />
    </div>
  `,
})
export class CatMeterSection {
  protected readonly jobs: readonly MeterSegment[] = [
    { state: 'ok', count: 3 },
    { state: 'danger' },
    { state: 'running' },
    { state: 'neutral' },
  ];
}
