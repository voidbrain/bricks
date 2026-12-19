import { Component } from '@angular/core';
import { BxHeartbeatTrace } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Heartbeat trace" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-heartbeat-trace-section',
  imports: [BxHeartbeatTrace],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Heartbeat trace</h3>
    <div class="bx-stack bx-gap-2" data-testid="heartbeat-traces">
      <bx-heartbeat-trace label="Relay A heartbeat" [beats]="[0, 900, 1850, 2800, 3700, 4650, 5600, 6500, 7450]" />
      <bx-heartbeat-trace label="Relay B heartbeat" state="late" [rate]="24" />
      <bx-heartbeat-trace label="Relay C heartbeat" state="stopped" [rate]="60" />
    </div>
  `,
})
export class CatHeartbeatTraceSection {}
