import { Component, inject } from '@angular/core';
import { BxStepCard } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Step card (five sizes)" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-step-card-five-sizes-section',
  imports: [BxStepCard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Step card (five sizes)</h3>
    <div class="bx-stack bx-gap-2" data-testid="step-cards">
      @for (sz of s.stepCardSizes; track sz) {
        <div class="step-card-demo" [attr.data-size]="sz">
          <span class="hint">{{ sz }}</span>
          <bx-step-card
            [item]="s.stepCardItem"
            [size]="sz"
            [selectable]="sz === 'full'"
            [menu]="sz === 'full'"
            [selected]="s.stepCardSelected()"
            (open)="s.stepCardEvent.set('open: ' + $event)"
            (selectedChange)="s.stepCardSelected.set($event)"
            (menuRequest)="s.stepCardEvent.set('menuRequest: ' + $event)"
          />
        </div>
      }
    </div>
    <h4>Rows with a word or letter mark</h4>
    <div class="bx-stack bx-gap-2" data-testid="step-card-rows">
      @for (it of s.stepCardRows; track it.id) {
        <bx-step-card size="row" [item]="it" (open)="s.stepCardEvent.set('open: ' + $event)" />
      }
    </div>
    <p class="hint" data-testid="step-card-events">{{ s.stepCardEvent() || 'no event yet' }}</p>
  `,
})
export class CatStepCardFiveSizesSection {
  protected readonly s = inject(CatalogueState);
}
