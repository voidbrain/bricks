import { Component } from '@angular/core';
import { BxBadge, BxCard } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Layout" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-layout-section',
  imports: [BxBadge, BxCard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Layout</h3>
    <div class="bx-stack bx-gap-4" data-testid="layout-stack">
      <div class="bx-cluster bx-gap-2">
        <bx-badge tone="info">cluster</bx-badge>
        <bx-badge tone="ok">wraps</bx-badge>
        <bx-badge tone="warn">on a phone</bx-badge>
      </div>
      <div class="bx-columns three" data-testid="layout-columns">
        <bx-card><p class="flush">One column on a phone.</p></bx-card>
        <bx-card><p class="flush">Three from the md breakpoint.</p></bx-card>
        <bx-card><p class="flush">Gaps on the spacing scale.</p></bx-card>
      </div>
      <div class="bx-columns bx-columns-phone" data-testid="layout-columns-phone">
        <bx-card><p class="flush">Two columns</p></bx-card>
        <bx-card><p class="flush">on a phone too.</p></bx-card>
      </div>
      <p class="flush">
        Visually hidden text follows<span class="bx-sr-only" data-testid="sr-only">, read only by a screen reader</span>.
      </p>
      <div class="bx-safe-area safe" data-testid="layout-safe-area">
        <p class="flush">A safe area: clear of a notch, at least 12 px in.</p>
      </div>
    </div>
  `,
})
export class CatLayoutSection {}
