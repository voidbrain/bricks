import { Component, inject } from '@angular/core';
import { BxBadge } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Badge" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-badge-section',
  imports: [BxBadge],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Badge</h3>
    <div class="row">
      @for (tone of s.tones; track tone) {
        <bx-badge [tone]="tone">{{ tone }}</bx-badge>
      }
    </div>
    <div class="row" data-testid="outline-badges">
      <bx-badge tone="ok" appearance="outline">Seat one: approve ✓</bx-badge>
      <bx-badge tone="danger" appearance="outline">Seat two: reject ✗</bx-badge>
      <bx-badge tone="warn" appearance="outline">Seat three: pending</bx-badge>
      <bx-badge tone="neutral" appearance="outline">Seat four: abstain ·</bx-badge>
      <bx-badge tone="ok" appearance="dashed">Peer: approve (shadow)</bx-badge>
    </div>
  `,
})
export class CatBadgeSection {
  protected readonly s = inject(CatalogueState);
}
