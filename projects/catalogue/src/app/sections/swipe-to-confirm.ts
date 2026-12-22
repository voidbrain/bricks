import { Component, inject } from '@angular/core';
import { BxSwipeConfirm } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Swipe to confirm" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-swipe-to-confirm-section',
  imports: [BxSwipeConfirm],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Swipe to confirm</h3>
    <div class="swipe-demo">
      <bx-swipe-confirm
        label="Land #12"
        hint="Swipe to land"
        (confirm)="s.swipeConfirmed.set(s.swipeConfirmed() + 1)"
      />
      <p class="hint" aria-live="polite">Confirmations: {{ s.swipeConfirmed() }}</p>
      <bx-swipe-confirm label="Land #13" hint="Swipe to land" [disabled]="true" />
    </div>
  `,
})
export class CatSwipeToConfirmSection {
  protected readonly s = inject(CatalogueState);
}
