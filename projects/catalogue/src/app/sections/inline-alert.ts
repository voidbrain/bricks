import { Component } from '@angular/core';
import { BxAlert, BxButton } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Inline alert" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-inline-alert-section',
  imports: [BxAlert, BxButton],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Inline alert</h3>
    <div class="bx-stack bx-gap-2" data-testid="alerts">
      <bx-alert tone="warn">
        Shadow mode: the extra seat votes, but its vote is not counted.
        <bx-button bx-alert-actions size="sm">Details</bx-button>
      </bx-alert>
      <bx-alert tone="info">A note read in place, with no live announcement.</bx-alert>
      <bx-alert tone="danger" announce="assertive">Relay unreachable: retry in 30 s.</bx-alert>
    </div>
  `,
})
export class CatInlineAlertSection {}
