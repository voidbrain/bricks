import { Component, signal } from '@angular/core';
import { BxDisclosure } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Disclosure" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-disclosure-section',
  imports: [BxDisclosure],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Disclosure</h3>
    <bx-disclosure summary="Show the route brief" [(open)]="brief" data-testid="disclosure">
      <p class="flush">Three relays, two waypoints, one fallback channel.</p>
    </bx-disclosure>
    <!-- B-143-T01: what the host was told. -->
    <p class="flush" data-testid="disclosure-told">
      The brief is {{ brief() ? 'shown' : 'folded' }}.
    </p>
    <!-- F-006-T32: an open row with its own ground and padding, by token. -->
    <bx-disclosure
      summary="src/app.ts"
      [open]="true"
      data-testid="disclosure-ground"
      style="--bx-disclosure-open-bg: var(--bx-surface-sunken); --bx-disclosure-open-padding: var(--bx-space-2)"
    >
      <p class="flush">Two lines changed.</p>
    </bx-disclosure>
  `,
})
export class CatDisclosureSection {
  protected readonly brief = signal(false);
}
