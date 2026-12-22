import { Component, computed, inject, input } from '@angular/core';
import { BxWiringBoard } from '@voidbrain/bricks/surfaces';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';
import { wiringDrawing, wiringTopPads, wiringWarning } from '../wiring-drawing';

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
    <h4>A read-only drawing, for a wide page and for a phone</h4>
    <div data-testid="wiring-drawing-wide">
      <bx-wiring-board headingLevel="5" [board]="wide()" />
    </div>
    <div data-testid="wiring-drawing-phone" style="max-inline-size: 358px">
      <bx-wiring-board headingLevel="5" [board]="phone()" />
    </div>
    <h4>Pads on top</h4>
    <div data-testid="wiring-top-pads">
      <bx-wiring-board headingLevel="5" [board]="topPads()" />
    </div>
    <h4>A wire with a warning</h4>
    <div data-testid="wiring-warning" style="max-inline-size: 358px">
      <bx-wiring-board headingLevel="5" [board]="warned()" />
    </div>
  `,
})
export class CatWiringBoardSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  protected readonly wide = computed(() => wiringDrawing(`Toy quad (${this.key()})`, false));
  protected readonly topPads = computed(() => wiringTopPads(`Lamp (${this.key()})`));
  protected readonly warned = computed(() => wiringWarning(`Lights (${this.key()})`));
  protected readonly phone = computed(() => wiringDrawing(`Toy quad, phone (${this.key()})`, true));
}
