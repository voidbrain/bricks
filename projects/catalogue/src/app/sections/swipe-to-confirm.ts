import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxSwipeConfirm } from '@voidbrain/bricks/components';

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
      (confirm)="swipeConfirmed.set(swipeConfirmed() + 1)"
    />
    <p class="hint" aria-live="polite">Confirmations: {{ swipeConfirmed() }}</p>
    <bx-swipe-confirm label="Land #13" hint="Swipe to land" [disabled]="true" />
  </div>
  `,
})
export class CatSwipeToConfirmSection {
  protected readonly swipeConfirmed = signal(0);
}
