import { Component } from '@angular/core';
import { BxToggle } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Toggle" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-toggle-section',
  imports: [BxToggle],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Toggle</h3>
    <div class="row">
      <bx-toggle>Telemetry relay</bx-toggle>
      <bx-toggle [checked]="true">Auto reconnect</bx-toggle>
      <bx-toggle [disabled]="true">Maintenance lock</bx-toggle>
    </div>
  `,
})
export class CatToggleSection {}
