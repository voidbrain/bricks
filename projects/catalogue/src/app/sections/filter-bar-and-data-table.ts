import { Component, inject, input } from '@angular/core';
import { BxButton } from '@voidbrain/bricks/components';
import { BxDataTable, BxFilterBar } from '@voidbrain/bricks/patterns';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Filter bar and data table" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-filter-bar-and-data-table-section',
  imports: [BxButton, BxDataTable, BxFilterBar],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Filter bar and data table</h3>
    <div class="bx-stack bx-gap-2" data-testid="table-demo">
      <bx-filter-bar [filters]="s.tableFilters" [(values)]="s.filterValues" />
      <bx-data-table
        [label]="'Relays (' + key() + ')'"
        [columns]="s.tableColumns"
        [rows]="s.tableRows()"
        [selectable]="true"
        (rowSelect)="s.tableSelected.set($event)"
        (sortChange)="s.tableSort.set($event ? $event.column + ' ' + $event.direction : 'none')"
      />
    </div>
    <p class="hint" data-testid="table-selected">rowSelect: {{ s.tableSelected() || 'none' }}</p>
    <p class="hint" data-testid="table-sort">sortChange: {{ s.tableSort() }}</p>
    <div data-testid="table-panel-demo">
      <bx-data-table
        [label]="'Projects (' + key() + ')'"
        [columns]="s.projectColumns"
        [rows]="s.projectRows"
        [rowPanel]="projectPanel"
      />
      <ng-template #projectPanel let-row>
        <p class="hint">{{ row.id }}: the project's steps open here, in place.</p>
      </ng-template>
    </div>
    <div class="bx-stack bx-gap-2" data-testid="table-group-demo">
      <div class="row">
        <bx-button size="sm" variant="ghost" (pressed)="s.setGroupFolds(key(), [])">Expand all</bx-button>
        <bx-button size="sm" variant="ghost" (pressed)="s.setGroupFolds(key(), s.groupIds)">Collapse all</bx-button>
      </div>
      <bx-data-table
        [label]="'Areas (' + key() + ')'"
        [columns]="s.groupColumns"
        [rows]="s.groupRows"
        [folded]="s.groupFolds()[key()] ?? []"
        (foldedChange)="s.setGroupFolds(key(), $event)"
      />
    </div>
    <!-- B-071-T01: subtotal rows with an empty first cell name their fold from a column or groupLabel. -->
    <div data-testid="table-group-label-demo">
      <bx-data-table
        [label]="'Subtotals (' + key() + ')'"
        [columns]="s.subtotalColumns"
        [rows]="s.subtotalRows"
        groupLabelColumn="area"
      />
    </div>
    <!-- F-044-T06: icon heads with a tooltip, centred mark columns; F-044-T07: the selected row. -->
    <div class="bx-stack bx-gap-2" data-testid="table-icon-demo">
      <bx-data-table
        [label]="'Project health (' + key() + ')'"
        [columns]="s.healthColumns"
        [rows]="s.healthRows"
        [selectable]="true"
        [selectedRow]="s.healthSelected()[key()] ?? null"
        (rowSelect)="s.selectHealth(key(), $event)"
      />
      <bx-data-table
        lang="it"
        [label]="'Salute dei progetti (' + key() + ')'"
        [columns]="s.healthColumnsIt"
        [rows]="s.healthRowsIt"
        selectedRow="antenna"
      />
    </div>
    <!-- F-044-T08: a word with an icon in a status colour; F-044-T09: its reason on hover and focus. -->
    <div data-testid="table-runs-demo">
      <bx-data-table [label]="'Test runs (' + key() + ')'" [columns]="s.runColumns" [rows]="s.runRows" />
    </div>
    <div data-testid="table-records-demo">
      <bx-data-table
        [label]="'Records (' + key() + ')'"
        [columns]="s.recordColumns"
        [rows]="s.recordRows"
      />
    </div>
  `,
})
export class CatFilterBarAndDataTableSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
