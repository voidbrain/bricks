import { Component } from '@angular/core';
import { BxDisclosure } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Disclosure" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-disclosure-section',
  imports: [BxDisclosure],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Disclosure</h3>
    <bx-disclosure summary="Show the route brief" data-testid="disclosure">
      <p class="flush">Three relays, two waypoints, one fallback channel.</p>
    </bx-disclosure>
  `,
})
export class CatDisclosureSection {}
