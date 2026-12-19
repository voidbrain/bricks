import { Component, inject, input } from '@angular/core';
import { BxIconButton, BxSortableActions, BxSortableList } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Sortable list" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-sortable-list-section',
  imports: [BxSortableActions, BxSortableList, BxIconButton],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Sortable list</h3>
    <bx-sortable-list
      [label]="'Build order (' + key() + ')'"
      [items]="s.sortableItems()"
      (orderChange)="s.applySortableOrder($event)"
    />
    <p class="hint" data-testid="sortable-order">orderChange: {{ s.sortableOrder().join(', ') }}</p>
    <bx-sortable-list
      [label]="'Day 1 stops (' + key() + ')'"
      [items]="s.tripStops()"
      (orderChange)="s.applyTripStopOrder($event)"
      data-testid="sortable-actions"
    >
      <ng-template bxSortableActions let-item>
        <bx-icon-button
          icon="close"
          size="sm"
          [label]="'Remove ' + item.label"
          (click)="s.removeTripStop(item.id)"
        />
      </ng-template>
    </bx-sortable-list>
  `,
})
export class CatSortableListSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
