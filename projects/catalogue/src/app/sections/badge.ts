import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BADGE_TONES, BxBadge } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-badge-section',
  imports: [BxBadge],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Badge</h3>
  <div class="row">
    @for (tone of tones; track tone) {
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
  protected readonly tones = BADGE_TONES;
}
