import { Component, inject, input } from '@angular/core';
import { BxWiringBoard } from '@voidbrain/bricks/surfaces';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Wiring board" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-wiring-board-section',
  imports: [BxWiringBoard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Wiring board</h3>
    <div class="wiring-demo" data-testid="wiring-board">
      <bx-wiring-board [board]="s.wiringFor(key())" (changed)="s.wiringEvent.set($event.op)" />
      <p class="hint" aria-live="polite">Last edit: {{ s.wiringEvent() || 'none' }}</p>
    </div>
  `,
})
export class CatWiringBoardSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
