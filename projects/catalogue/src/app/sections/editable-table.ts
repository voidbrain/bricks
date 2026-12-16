import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxEditTable, type EditColumn, type EditRow } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-editable-table-section',
  imports: [BxEditTable],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Editable table</h3>
  <div class="edit-table-demo" data-testid="edit-table">
    <bx-edit-table caption="Bill of materials" [columns]="bomColumns" [(rows)]="bomRows" />
    <p class="hint" aria-live="polite">Rows: {{ bomRows().length }}</p>
  </div>
  `,
})
export class CatEditableTableSection {
  protected readonly bomColumns: EditColumn[] = [
    { key: 'part', label: 'Part', type: 'text' },
    { key: 'qty', label: 'Quantity', type: 'number' },
    { key: 'source', label: 'Source', type: 'link' },
    { key: 'printed', label: 'Printed', type: 'yes-no' },
  ];
  /** Invented parts for a small enclosure. */
  protected readonly bomRows = signal<readonly EditRow[]>([
    { part: 'Lid hinge', qty: 2, source: 'https://parts.example/hinge', printed: true },
    { part: 'Bolt M3 × 8', qty: 8, source: '', printed: false },
  ]);
}
