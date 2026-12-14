import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxButton, BxListRow } from '@voidbrain/bricks/components';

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
      [active]="listRow() === 'north'"
      (rowSelect)="listRow.set('north')"
    >
      <bx-button bx-list-row-trailing size="sm" variant="ghost">Details</bx-button>
    </bx-list-row>
    <bx-list-row
      label="Relay south"
      detail="offline since 09:10 · in view"
      icon="warning"
      [interactive]="true"
      [active]="listRow() === 'south'"
      [inView]="true"
      (rowSelect)="listRow.set('south')"
    />
    <bx-list-row label="Relay east" detail="a static row, not selectable" />
  </div>
  <p class="hint" data-testid="list-row-selected">rowSelect: {{ listRow() || 'none' }}</p>
  `,
})
export class CatListRowSection {
  protected readonly listRow = signal('');
}
