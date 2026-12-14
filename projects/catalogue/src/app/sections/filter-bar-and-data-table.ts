import { Component, computed, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxButton } from '@voidbrain/bricks/components';
import {
  BxDataTable,
  BxFilterBar,
  type FilterDefinition,
  type TableColumn,
  type TableRow,
} from '@voidbrain/bricks/patterns';

/** Invented relay rows for the data-table demo; the filter bar narrows them, the table sorts them. */
const TABLE_ROWS: readonly TableRow[] = [
  { id: 'north', cells: { name: 'Relay north', channel: 'ch-1', queue: '12' } },
  { id: 'south', cells: { name: 'Relay south', channel: 'ch-2', queue: '4' } },
  { id: 'east', cells: { name: 'Relay east', channel: 'ch-1', queue: '9' } },
  { id: 'west', cells: { name: 'Relay west', channel: 'ch-2', queue: '2' } },
];

@Component({
  selector: 'cat-filter-bar-and-data-table-section',
  imports: [BxButton, BxDataTable, BxFilterBar],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Filter bar and data table</h3>
  <div class="bx-stack bx-gap-2" data-testid="table-demo">
    <bx-filter-bar [filters]="tableFilters" [(values)]="filterValues" />
    <bx-data-table
      [label]="'Relays (' + key() + ')'"
      [columns]="tableColumns"
      [rows]="tableRows()"
      [selectable]="true"
      (rowSelect)="tableSelected.set($event)"
      (sortChange)="tableSort.set($event ? $event.column + ' ' + $event.direction : 'none')"
    />
  </div>
  <p class="hint" data-testid="table-selected">rowSelect: {{ tableSelected() || 'none' }}</p>
  <p class="hint" data-testid="table-sort">sortChange: {{ tableSort() }}</p>
  <div data-testid="table-panel-demo">
    <bx-data-table
      [label]="'Projects (' + key() + ')'"
      [columns]="projectColumns"
      [rows]="projectRows"
      [rowPanel]="projectPanel"
    />
    <ng-template #projectPanel let-row>
      <p class="hint">{{ row.id }}: the project's steps open here, in place.</p>
    </ng-template>
  </div>
  <div class="bx-stack bx-gap-2" data-testid="table-group-demo">
    <div class="row">
      <bx-button size="sm" variant="ghost" (pressed)="setGroupFolds(key(), [])">Expand all</bx-button>
      <bx-button size="sm" variant="ghost" (pressed)="setGroupFolds(key(), groupIds)">Collapse all</bx-button>
    </div>
    <bx-data-table
      [label]="'Areas (' + key() + ')'"
      [columns]="groupColumns"
      [rows]="groupRows"
      [folded]="groupFolds()[key()] ?? []"
      (foldedChange)="setGroupFolds(key(), $event)"
    />
  </div>
  <div data-testid="table-records-demo">
    <bx-data-table
      [label]="'Records (' + key() + ')'"
      [columns]="recordColumns"
      [rows]="recordRows"
    />
  </div>
  `,
})
export class CatFilterBarAndDataTableSection {
  readonly key = input.required<string>();
  protected readonly tableColumns: readonly TableColumn[] = [
    { id: 'name', label: 'Relay', sortable: true },
    { id: 'channel', label: 'Channel', hint: 'The radio channel it listens on' },
    {
      id: 'queue',
      label: 'Queue',
      sortable: true,
      align: 'end',
      hint: 'Messages waiting to be sent',
    },
  ];
  protected readonly tableFilters: readonly FilterDefinition[] = [
    { id: 'q', kind: 'text', label: 'Search relays', placeholder: 'Type a relay name' },
    {
      id: 'channel',
      kind: 'select',
      label: 'Channel',
      options: [
        { value: '', label: 'All channels' },
        { value: 'ch-1', label: 'Primary channel' },
        { value: 'ch-2', label: 'Backup channel' },
      ],
    },
  ];
  protected readonly filterValues = signal<Readonly<Record<string, string>>>({});
  protected readonly tableRows = computed(() => {
    const q = (this.filterValues()['q'] ?? '').trim().toLowerCase();
    const channel = this.filterValues()['channel'] ?? '';
    return TABLE_ROWS.filter(
      (row) =>
        (!q ||
          String(row.cells['name'] ?? '')
            .toLowerCase()
            .includes(q)) &&
        (!channel || row.cells['channel'] === channel),
    );
  });
  /**
   * F-006-T16: a first-column icon opens the row panel of an expandable row. F-044-T01: an area cell's colour square,
   * from a slot (Radio) or, F-044-T02, any colour token (Mast).
   * F-003-T08: "Checked" is a day in words, sorted by each row's sort value, so 1 Jan comes after 11 Dec.
   */
  protected readonly projectColumns: readonly TableColumn[] = [
    { id: 'project', label: 'Project' },
    { id: 'area', label: 'Area' },
    { id: 'steps', label: 'Steps', align: 'end' },
    { id: 'checked', label: 'Checked', sortable: true },
  ];
  protected readonly projectRows: readonly TableRow[] = [
    {
      id: 'relay',
      expandable: true,
      cells: {
        project: { kind: 'icon', icon: '🛰', name: 'Relay' },
        area: { kind: 'area', label: 'Radio', colorSlot: 'series-blue' },
        steps: '3',
        checked: '1 Jan',
      },
      sort: { checked: '2027-01-01' },
    },
    {
      id: 'antenna',
      cells: {
        project: { kind: 'icon', icon: '📡', name: 'Antenna' },
        area: { kind: 'area', label: 'Mast', colorToken: '--bx-warn' },
        steps: '1',
        checked: '11 Dec',
      },
      sort: { checked: '2026-12-11' },
    },
  ];
  /**
   * B-046-T01: short cells (ID with its icon, count, day, state, actions) stay on one line; only Title wraps.
   * B-047-T01: the rows come in the host's order, shown and sortable in the # column, the default sort.
   */
  protected readonly recordColumns: readonly TableColumn[] = [
    { id: 'rank', label: '#', order: true, align: 'end' },
    { id: 'id', label: 'ID', sortable: true },
    { id: 'title', label: 'Title', wrap: true, sortable: true },
    { id: 'steps', label: 'Steps', align: 'end' },
    { id: 'updated', label: 'Updated', sortable: true },
    { id: 'state', label: 'State' },
    { id: 'act', label: 'Actions' },
  ];
  protected readonly recordRows: readonly TableRow[] = [
    [
      'F-141',
      'Relay health panel with the last reply of every relay and its queue',
      '4 of 5 steps',
      '13 Dec',
      '2026-12-13',
      'Open',
    ],
    [
      'B-012',
      'Antenna list breaks under a long name',
      '1 of 1 steps',
      '2 Dec',
      '2026-12-02',
      'Done',
    ],
    [
      'F-090',
      'Night schedule for the mast lights, with a quiet hour per weekday and a manual override',
      '0 of 3 steps',
      '1 Jan',
      '2027-01-01',
      'Waiting',
    ],
  ].map(([id, title, steps, updated, day, state], i) => ({
    id: id!,
    cells: {
      rank: String(i + 1),
      id: '🛰 ' + id,
      title: title!,
      steps: steps!,
      updated: updated!,
      state: state!,
      act: {
        kind: 'actions',
        actions: [
          { id: 'open', label: 'Open' },
          { id: 'check', label: 'Check' },
        ],
      },
    },
    sort: { updated: day! },
  }));
  /**
   * F-003-T09: group rows that fold the rows under them; folds kept per theme, with Expand all and Collapse all.
   * F-044-T03: a meter cell shows the steps done as a bar beside its number, on group rows too.
   */
  protected readonly groupColumns: readonly TableColumn[] = [
    { id: 'area', label: 'Area', sortable: true },
    { id: 'steps', label: 'Steps', sortable: true, align: 'end' },
    { id: 'done', label: 'Done', sortable: true },
  ];
  protected readonly groupRows: readonly TableRow[] = [
    {
      id: 'group:build',
      cells: {
        area: 'Build',
        steps: '7',
        done: { kind: 'meter', value: 43, max: 100, label: '43 %', words: 'Build: 3 of 7 done' },
      },
    },
    {
      id: 'web',
      group: 'group:build',
      cells: {
        area: { kind: 'area', label: 'Web', colorSlot: 'series-blue' },
        steps: '4',
        done: { kind: 'meter', value: 50, max: 100, label: '50 %', words: 'Web: 2 of 4 done' },
      },
    },
    {
      id: 'core',
      group: 'group:build',
      cells: {
        area: { kind: 'area', label: 'Core', colorSlot: 'series-orange' },
        steps: '3',
        done: { kind: 'meter', value: 33, max: 100, label: '33 %', words: 'Core: 1 of 3 done' },
      },
    },
    {
      id: 'group:run',
      cells: {
        area: 'Run',
        steps: '2',
        done: { kind: 'meter', value: 100, max: 100, label: '100 %', words: 'Run: 2 of 2 done' },
      },
    },
    {
      id: 'ops',
      group: 'group:run',
      cells: {
        area: { kind: 'area', label: 'Ops', colorSlot: 'series-green' },
        steps: '2',
        done: { kind: 'meter', value: 100, max: 100, label: '100 %', words: 'Ops: 2 of 2 done' },
      },
    },
  ];
  protected readonly groupIds: readonly string[] = ['group:build', 'group:run'];
  protected readonly groupFolds = signal<Readonly<Record<string, readonly string[]>>>({});
  protected setGroupFolds(key: string, folded: readonly string[]): void {
    this.groupFolds.update((all) => ({ ...all, [key]: folded }));
  }
  protected readonly tableSelected = signal('');
  protected readonly tableSort = signal('none');
}
