import { Component, computed, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BxWorkGraph,
  type WorkGraphEdge,
  type WorkGraphHighlight,
  type WorkGraphKanbanColumn,
  type WorkGraphLabels,
  type WorkGraphMatrixFold,
  type WorkGraphNode,
  type WorkGraphTreemapSizeBy,
} from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-work-graph-section',
  imports: [BxWorkGraph],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Work graph</h3>
  <p class="hint">
    <button
      type="button"
      class="demo-button"
      [attr.aria-pressed]="workGraphLines() === 'under'"
      data-testid="work-graph-lines"
      (click)="workGraphLines.set(workGraphLines() === 'gaps' ? 'under' : 'gaps')"
    >
      Lines under the cards
    </button>
    <button
      type="button"
      class="demo-button"
      [attr.aria-pressed]="workGraphShape() === 'square'"
      data-testid="work-graph-shape"
      (click)="workGraphShape.set(workGraphShape() === 'rounded' ? 'square' : 'rounded')"
    >
      Right angles
    </button>
  </p>
  <bx-work-graph
    #workGraphRef
    [showControls]="true"
    [lines]="workGraphLines()"
    [lineShape]="workGraphShape()"
    (lineSelect)="workGraphEvent.set('lineSelect: ' + $event.from + ' -> ' + $event.to)"
    (visibleNodes)="workGraphVisible.set($event)"
    [label]="'Work graph (' + key() + ')'"
    [nodes]="workGraphNodes"
    [edges]="workGraphEdges"
    [selectedIds]="workGraphSelected()"
    [handleTemplate]="workGraphHandle"
    (nodeOpen)="workGraphEvent.set('nodeOpen: ' + $event)"
    (selectionToggle)="toggleWorkGraph($event.id)"
    (lassoSelect)="lassoWorkGraph($event)"
    (menuRequest)="workGraphEvent.set('menuRequest: ' + $event)"
  />
  <ng-template #workGraphHandle><span class="hint" aria-hidden="true">⠿</span></ng-template>
  <p class="hint" data-testid="work-graph-events">{{ workGraphEvent() }}</p>
  <p class="hint" data-testid="work-graph-visible">
    On screen: {{ workGraphVisible().join(', ') || 'none' }} ·
    <button
      type="button"
      class="demo-button"
      data-testid="work-graph-scroll-to"
      (click)="workGraphRef.scrollTo(workGraphNodes[workGraphNodes.length - 1].id)"
    >
      Jump to last step
    </button>
  </p>
  <p class="hint">
    In Italian, with no checkbox or menu: hover or focus a card to light its lineage.
  </p>
  <bx-work-graph
    data-testid="work-graph-it"
    lang="it"
    [label]="'Grafo dei lavori (' + key() + ')'"
    [nodes]="workGraphNodes"
    [edges]="workGraphEdges"
    [labels]="workGraphItalian"
    [selectable]="false"
    [menu]="false"
    [highlight]="workGraphLineage()"
    (nodeFocus)="workGraphFocus.set($event)"
  />
  <p class="hint">Matrix rows by lane; each card and row names its queue with a runner icon.</p>
  <bx-work-graph
    data-testid="work-graph-lanes"
    layoutMode="matrix"
    matrixRowsBy="lane"
    matrixColumnsBy="state"
    [showControls]="true"
    [label]="'Work by lane (' + key() + ')'"
    [nodes]="workGraphLaneNodes"
    [edges]="[]"
  />
  <p class="hint">
    A board: each head shows the host's hours after its words; fold a row or column head to its count (the fold is kept by the host), each folded cell a recap that unfolds it; merged cards wait in To verify; as a treemap, boxes take their category's colour and icon; each card is the full step card, with its checkbox, menu and move buttons.
  </p>
  <p>
    <button
      type="button"
      class="demo-button"
      data-testid="work-graph-to-verify"
      [attr.aria-pressed]="!workGraphToVerify()"
      (click)="workGraphToVerify.set(!workGraphToVerify())"
    >
      Hide To verify
    </button>
    <button
      type="button"
      class="demo-button"
      data-testid="work-graph-size-by"
      [attr.aria-pressed]="workGraphSizeBy() === 'steps'"
      (click)="workGraphSizeBy.set(workGraphSizeBy() === 'hours' ? 'steps' : 'hours')"
    >
      Treemap: one box per step
    </button>
  </p>
  <bx-work-graph
    data-testid="work-graph-board"
    layoutMode="matrix"
    matrixRowsBy="area"
    matrixColumnsBy="kanban"
    [showControls]="true"
    [label]="'Board (' + key() + ')'"
    [nodes]="workGraphBoardNodes"
    [edges]="[]"
    [matrixFolded]="workGraphFold()"
    [showToVerify]="workGraphToVerify()"
    treemapColorBy="category"
    [treemapSizeBy]="workGraphSizeBy()"
    (foldChange)="workGraphFold.set($event)"
    [movable]="true"
    (move)="workGraphBoardEvent.set('move: ' + $event.id + ' ' + $event.direction)"
    (menuRequest)="workGraphBoardEvent.set('menuRequest: ' + $event)"
    (selectionToggle)="workGraphBoardEvent.set('selectionToggle: ' + $event.id)"
    [matrixHeadTemplate]="workGraphBoardHead"
    [matrixFoldTemplate]="workGraphBoardRecap"
  />
  <ng-template #workGraphBoardHead let-nodes>
    <span class="hint">{{ workGraphHours(nodes) }} h</span>
  </ng-template>
  <ng-template #workGraphBoardRecap let-nodes>
    {{ nodes.length }} steps · {{ workGraphHours(nodes) }} h
  </ng-template>
  <p class="hint" data-testid="work-graph-board-events">{{ workGraphBoardEvent() }}</p>
  <p class="hint">
    A host's Graph: its own card body with titles on up to three lines in a taller card, short names on the move
    buttons and lines, and order lines dotted apart from dependencies.
  </p>
  <bx-work-graph
    data-testid="work-graph-sitting"
    [label]="'Host graph (' + key() + ')'"
    [nodes]="workGraphSittingNodes"
    [edges]="workGraphSittingEdges"
    [nodeTemplate]="workGraphSittingBody"
    [cardHeight]="148"
    [dashedKinds]="['flow']"
    [movable]="true"
    (move)="workGraphBoardEvent.set('move: ' + $event.id + ' ' + $event.direction)"
  />
  <ng-template #workGraphSittingBody let-n>
    <span class="wg-host-id">{{ n.shortName }}</span>
    <span class="wg-host-title">{{ n.label }}</span>
  </ng-template>
  <p class="hint">
    Edge tones on a fixed map (F-017-T29): a taken route ok, the decision route in the warn colour, a conditional
    route dimmed and dashed, routes not taken faded and dotted; the last line has no tone. Each tone also has its own
    weight or dash and says its word in the line's name.
  </p>
  <bx-work-graph
    data-testid="work-graph-tones"
    [label]="'Route map (' + key() + ')'"
    layoutMode="fixed"
    [nodes]="workGraphToneNodes"
    [edges]="workGraphToneEdges"
    [selectable]="false"
    [menu]="false"
  />
  `,
})
export class CatWorkGraphSection {
  readonly key = input.required<string>();
  protected readonly workGraphNodes: readonly WorkGraphNode[] = [
    {
      id: 'S-01',
      label: 'Design contract',
      rank: 1,
      remainingHours: 0,
      actualHours: 1,
      slack: null,
      state: 'done',
      critical: false,
      waiting: 'to verify',
    },
    {
      id: 'S-02',
      label: 'Build core',
      rank: 2,
      remainingHours: 3,
      actualHours: null,
      slack: 0,
      state: 'available',
      critical: true,
    },
    {
      id: 'S-03',
      label: 'Write guide',
      rank: 3,
      remainingHours: 1,
      actualHours: null,
      slack: 2,
      state: 'available',
      critical: false,
    },
    {
      id: 'S-04',
      label: 'Owner check',
      rank: 4,
      remainingHours: 0.5,
      actualHours: null,
      slack: 0,
      state: 'locked',
      critical: true,
    },
  ];
  /** F-017-T16: who runs each step (lane) and which queue, for the Matrix by lane and the queue marks. */
  protected readonly workGraphLaneNodes: readonly WorkGraphNode[] = [
    {
      id: 'L-01',
      label: 'Port the parser',
      rank: 1,
      remainingHours: 2,
      actualHours: null,
      slack: null,
      state: 'available',
      critical: false,
      lane: 'agent',
      queue: 'Q1',
    },
    {
      id: 'L-02',
      label: 'Long test run',
      rank: 2,
      remainingHours: 6,
      actualHours: null,
      slack: null,
      state: 'locked',
      critical: false,
      lane: 'night',
      queue: 'Q2',
    },
    {
      id: 'L-03',
      label: 'Pick a colour',
      rank: 3,
      remainingHours: 0.5,
      actualHours: null,
      slack: null,
      state: 'available',
      critical: false,
      lane: 'owner',
    },
    {
      id: 'L-04',
      label: 'Write the guide',
      rank: 4,
      remainingHours: 1,
      actualHours: null,
      slack: null,
      state: 'done',
      critical: false,
      lane: 'agent',
      queue: 'Q1',
    },
  ];
  protected readonly workGraphEdges: readonly WorkGraphEdge[] = [
    { from: 'S-01', to: 'S-02', critical: false },
    { from: 'S-01', to: 'S-03', critical: false },
    { from: 'S-02', to: 'S-04', critical: true },
    { from: 'S-03', to: 'S-04', critical: false },
  ];
  protected readonly workGraphSelected = signal<readonly string[]>([]);
  protected readonly workGraphEvent = signal('');
  protected readonly workGraphVisible = signal<readonly string[]>([]);
  protected readonly workGraphLines = signal<'gaps' | 'under'>('gaps');
  protected readonly workGraphShape = signal<'rounded' | 'square'>('rounded');
  protected readonly workGraphToVerify = signal(true);
  protected readonly workGraphBoardEvent = signal('');
  /** F-017-T23: the hours left of a board head's or folded cell's steps. */
  protected workGraphHours(nodes: readonly WorkGraphNode[]): number {
    return nodes.reduce((sum, n) => sum + (n.remainingHours ?? 0), 0);
  }
  /** F-017-T27: a host's Graph: ids with their project, short names, long titles, an order line. */
  protected readonly workGraphSittingNodes: readonly WorkGraphNode[] = [
    [
      'F-001-T01',
      'Invented step number one with a title long enough to wrap on three lines of the card',
    ],
    ['F-001-T02', 'Invented step number two with a title long enough to wrap'],
    ['F-001-T03', 'Invented step three'],
  ].map(([id, label], i) => ({
    id: `alpha:${id}`,
    shortName: id,
    label,
    rank: i + 1,
    remainingHours: i + 1,
    actualHours: null,
    slack: null,
    state: i === 2 ? 'locked' : 'available',
    critical: false,
  }));
  protected readonly workGraphSittingEdges: readonly WorkGraphEdge[] = [
    { from: 'alpha:F-001-T01', to: 'alpha:F-001-T02', kind: 'flow' },
    { from: 'alpha:F-001-T02', to: 'alpha:F-001-T03' },
  ];
  protected readonly workGraphToneNodes: readonly WorkGraphNode[] = [
    ['start', 'Start', 'Leave the hangar', 12, 12, 'done'],
    ['apartment', 'Apartment', 'Stop at the apartment', 276, 12, 'done'],
    ['debrief', 'Debrief', 'Write the debrief', 540, 12, 'available'],
    ['plug', 'Entry plug', 'Board the entry plug', 12, 156, 'locked'],
    ['cages', 'Cages', 'Open the cages', 276, 156, 'locked'],
    ['archive', 'Archive', 'File the report', 540, 156, 'locked'],
  ].map(([id, shortName, label, x, y, state], i) => ({
    id: id as string,
    shortName: shortName as string,
    label: label as string,
    rank: i + 1,
    remainingHours: null,
    actualHours: null,
    slack: null,
    state: state as WorkGraphNode['state'],
    critical: false,
    x: x as number,
    y: y as number,
  }));
  protected readonly workGraphToneEdges: readonly WorkGraphEdge[] = [
    { from: 'start', to: 'apartment', tone: 'ok' },
    { from: 'apartment', to: 'debrief', tone: 'decision' },
    { from: 'start', to: 'plug', tone: 'dim' },
    { from: 'plug', to: 'cages', tone: 'faded' },
    { from: 'cages', to: 'debrief', tone: 'faded' },
    { from: 'debrief', to: 'archive' },
  ];
  protected readonly workGraphSizeBy = signal<WorkGraphTreemapSizeBy>('hours');
  protected readonly workGraphFold = signal<WorkGraphMatrixFold>({ rows: [], columns: [] });
  protected readonly workGraphBoardNodes: readonly WorkGraphNode[] = [
    ['K-01', 'Draft the form', 'ui', 'in-progress', 3, 'Code'],
    ['K-02', 'Check the import', 'core', 'in-pr', 1, 'Code'],
    ['K-03', 'Name the colours', 'ui', 'planned', 2, 'Design'],
    ['K-04', 'Write the help page', 'docs', 'planned', 1, 'Docs'],
    ['K-06', 'Merge the parser', 'core', 'to-verify', 0.5, 'Code'],
    ['K-05', 'Sort the list', 'core', 'done', 1, 'Code'],
  ].map(([id, label, area, kanban, hours, category], i) => ({
    id: id as string,
    label: label as string,
    rank: i + 1,
    remainingHours: hours as number,
    actualHours: null,
    slack: null,
    state: kanban === 'done' ? 'done' : 'available',
    critical: false,
    area: area as string,
    kanban: kanban as WorkGraphKanbanColumn,
    categoryLabel: category as string,
    categoryIcon: { Code: 'code', Design: 'area', Docs: 'docs' }[category as string],
  }));
  protected readonly workGraphItalian: Partial<WorkGraphLabels> = {
    graph: 'Grafo',
    textList: 'Elenco',
    view: '(vista)',
    lineFrom: 'Linea da',
    lineTo: 'a',
    dependsOn: 'Dipende da',
    unlocks: 'Sblocca',
    critical: 'critico',
    slack: 'di margine',
    cycle: 'Ciclo di dipendenze',
    done: 'fatto',
    available: 'pronto',
    locked: 'in attesa',
    blocked: 'bloccato',
    needs: 'serve',
    waits: 'attende',
  };
  protected readonly workGraphFocus = signal<string | null>(null);
  /** The focused card's upstream and downstream are its lineage; every other card is dimmed. */
  protected readonly workGraphLineage = computed(() => {
    const focus = this.workGraphFocus();
    if (!focus) return {};
    const lineage = new Set([focus]);
    for (const dir of ['from', 'to'] as const) {
      const other = dir === 'from' ? 'to' : 'from';
      const queue = [focus];
      for (let id = queue.pop(); id; id = queue.pop()) {
        for (const e of this.workGraphEdges) {
          if (e[other] === id && !lineage.has(e[dir])) {
            lineage.add(e[dir]);
            queue.push(e[dir]);
          }
        }
      }
    }
    return Object.fromEntries(
      this.workGraphNodes.map((n) => [n.id, lineage.has(n.id) ? 'lineage' : 'dim']),
    ) as Record<string, WorkGraphHighlight>;
  });
  protected toggleWorkGraph(id: string): void {
    this.workGraphSelected.update((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
    );
  }
  /** The lasso replaces the selection, or adds to it with Shift. */
  protected lassoWorkGraph(ev: { ids: readonly string[]; add: boolean }): void {
    this.workGraphSelected.update((ids) => (ev.add ? [...new Set([...ids, ...ev.ids])] : ev.ids));
    this.workGraphEvent.set(`lassoSelect: ${ev.ids.join(', ')}${ev.add ? ' (add)' : ''}`);
  }
}
