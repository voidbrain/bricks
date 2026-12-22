import { Component, inject } from '@angular/core';
import { BxButton, BxListRow } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "List row" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-list-row-section',
  imports: [BxButton, BxListRow],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>List row</h3>
    <div class="bx-stack bx-gap-2" data-testid="list-rows">
      <bx-list-row
        label="Relay north"
        detail="online · 12 ms"
        icon="check"
        [interactive]="true"
        [active]="s.listRow() === 'north'"
        (rowSelect)="s.listRow.set('north')"
      >
        <bx-button bx-list-row-trailing size="sm" variant="ghost">Details</bx-button>
      </bx-list-row>
      <bx-list-row
        label="Relay south"
        detail="offline since 09:10 · in view"
        icon="warning"
        [interactive]="true"
        [active]="s.listRow() === 'south'"
        [inView]="true"
        (rowSelect)="s.listRow.set('south')"
      />
      <bx-list-row label="Relay east" detail="a static row, not selectable" />
    </div>
    <p class="hint" data-testid="list-row-selected">rowSelect: {{ s.listRow() || 'none' }}</p>
  `,
})
export class CatListRowSection {
  protected readonly s = inject(CatalogueState);
}
