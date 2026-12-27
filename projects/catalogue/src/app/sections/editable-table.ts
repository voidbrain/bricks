import { Component, inject } from '@angular/core';
import { BxEditTable } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Editable table" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-editable-table-section',
  imports: [BxEditTable],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Editable table</h3>
    <div class="edit-table-demo" data-testid="edit-table">
      <bx-edit-table caption="Bill of materials" [columns]="s.bomColumns" [(rows)]="s.bomRows" />
      <p class="hint" aria-live="polite">Rows: {{ s.bomRows().length }}</p>
    </div>
    <div class="edit-table-demo" data-testid="edit-table-choice">
      <bx-edit-table caption="Kit list" [columns]="s.kitColumns" [(rows)]="s.kitRows" />
      <p class="hint" aria-live="polite" data-testid="edit-table-choice-values">
        Shelves: {{ s.shelves() }}
      </p>
    </div>
  `,
})
export class CatEditableTableSection {
  protected readonly s = inject(CatalogueState);
}
