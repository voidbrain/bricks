import { Component, inject, input, signal } from '@angular/core';
import {
  BxButton,
  BxWorkGraph,
  type WorkGraphEdge,
  type WorkGraphNode,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Work graph" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-work-graph-section',
  imports: [BxButton, BxWorkGraph],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Work graph</h3>
    <p class="hint">
      <button
        type="button"
        class="demo-button"
        [attr.aria-pressed]="s.workGraphLines() === 'under'"
        data-testid="work-graph-lines"
        (click)="s.workGraphLines.set(s.workGraphLines() === 'gaps' ? 'under' : 'gaps')"
      >
        Lines under the cards
      </button>
      <button
        type="button"
        class="demo-button"
        [attr.aria-pressed]="s.workGraphShape() === 'square'"
        data-testid="work-graph-shape"
        (click)="s.workGraphShape.set(s.workGraphShape() === 'rounded' ? 'square' : 'rounded')"
      >
        Right angles
      </button>
    </p>
    <bx-work-graph
      #workGraphRef
      [showControls]="true"
      [lines]="s.workGraphLines()"
      [lineShape]="s.workGraphShape()"
      (lineSelect)="s.workGraphEvent.set('lineSelect: ' + $event.from + ' -> ' + $event.to)"
      (visibleNodes)="s.workGraphVisible.set($event)"
      [label]="'Work graph (' + key() + ')'"
      [nodes]="s.workGraphNodes"
      [edges]="s.workGraphEdges"
      [selectedIds]="s.workGraphSelected()"
      [pickOrder]="true"
      [handleTemplate]="workGraphHandle"
      (nodeOpen)="s.workGraphEvent.set('nodeOpen: ' + $event)"
      (selectionToggle)="s.toggleWorkGraph($event.id)"
      (lassoSelect)="s.lassoWorkGraph($event)"
      (menuRequest)="s.workGraphEvent.set('menuRequest: ' + $event)"
    />
    <ng-template #workGraphHandle><span class="hint" aria-hidden="true">⠿</span></ng-template>
    <p class="hint" data-testid="work-graph-events">{{ s.workGraphEvent() }}</p>
    <p class="hint" data-testid="work-graph-visible">
      On screen: {{ s.workGraphVisible().join(', ') || 'none' }} ·
      <button
        type="button"
        class="demo-button"
        data-testid="work-graph-scroll-to"
        (click)="workGraphRef.scrollTo(s.workGraphNodes[s.workGraphNodes.length - 1].id)"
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
      [nodes]="s.workGraphNodes"
      [edges]="s.workGraphEdges"
      [labels]="s.workGraphItalian"
      [selectable]="false"
      [menu]="false"
      [highlight]="s.workGraphLineage()"
      (nodeFocus)="s.workGraphFocus.set($event)"
    />
    <p class="hint">
      Matrix rows by lane; each card and row names its queue with a runner icon. In the List layout each row is the
      step's row card, with its project, area and queue in words under it.
    </p>
    <bx-work-graph
      data-testid="work-graph-lanes"
      layoutMode="matrix"
      matrixRowsBy="lane"
      matrixColumnsBy="state"
      [showControls]="true"
      [label]="'Work by lane (' + key() + ')'"
      [nodes]="s.workGraphLaneNodes"
      [edges]="[]"
    />
    <p class="hint">
      A board: each head shows the host's hours after its words; fold a row or column head to its count (the fold is kept by the host), each folded cell a recap that unfolds it; merged cards wait in To verify; as a treemap, boxes take their category's colour and icon; each card is the full step card, with its checkbox, menu and move buttons; as a list or a tree, each row has the host's words, its menu and its move buttons.
    </p>
    <p>
      <button
        type="button"
        class="demo-button"
        data-testid="work-graph-to-verify"
        [attr.aria-pressed]="!s.workGraphToVerify()"
        (click)="s.workGraphToVerify.set(!s.workGraphToVerify())"
      >
        Hide To verify
      </button>
      <button
        type="button"
        class="demo-button"
        data-testid="work-graph-size-by"
        [attr.aria-pressed]="s.workGraphSizeBy() === 'steps'"
        (click)="s.workGraphSizeBy.set(s.workGraphSizeBy() === 'hours' ? 'steps' : 'hours')"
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
      [nodes]="s.workGraphBoardNodes"
      [edges]="[]"
      [matrixFolded]="s.workGraphFold()"
      [showToVerify]="s.workGraphToVerify()"
      treemapColorBy="category"
      [treemapSizeBy]="s.workGraphSizeBy()"
      (foldChange)="s.workGraphFold.set($event)"
      [movable]="true"
      (move)="s.workGraphBoardEvent.set('move: ' + $event.id + ' ' + $event.direction)"
      (menuRequest)="s.workGraphBoardEvent.set('menuRequest: ' + $event)"
      (selectionToggle)="s.workGraphBoardEvent.set('selectionToggle: ' + $event.id)"
      [matrixHeadTemplate]="workGraphBoardHead"
      [matrixFoldTemplate]="workGraphBoardRecap"
      [rowTemplate]="workGraphRowBody"
    />
    <ng-template #workGraphRowBody let-n>{{ n.remainingHours }} h left</ng-template>
    <ng-template #workGraphBoardHead let-nodes>
      <span class="hint">{{ s.workGraphHours(nodes) }} h</span>
    </ng-template>
    <ng-template #workGraphBoardRecap let-nodes>
      {{ nodes.length }} steps · {{ s.workGraphHours(nodes) }} h
    </ng-template>
    <p class="hint" data-testid="work-graph-board-events">{{ s.workGraphBoardEvent() }}</p>
    <p class="hint">
      A host's Graph: its own card body with titles on up to three lines in a taller card, short names on the move
      buttons and lines, and order lines dotted apart from dependencies.
    </p>
    <bx-work-graph
      data-testid="work-graph-sitting"
      [label]="'Host graph (' + key() + ')'"
      [nodes]="s.workGraphSittingNodes"
      [edges]="s.workGraphSittingEdges"
      [nodeTemplate]="workGraphSittingBody"
      [cardHeight]="148"
      [dashedKinds]="['flow']"
      [movable]="true"
      (move)="s.workGraphBoardEvent.set('move: ' + $event.id + ' ' + $event.direction)"
    />
    <ng-template #workGraphSittingBody let-n>
      <span class="wg-host-id">{{ n.shortName }}</span>&ngsp;<span class="wg-host-title">{{ n.label }}</span>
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
      [nodes]="s.workGraphToneNodes"
      [edges]="s.workGraphToneEdges"
      [selectable]="false"
      [menu]="false"
    />

    <h4>Treemap by project and area</h4>
    <p class="hint">
      A project head opens its areas, an area head its steps; the crumbs lead back. Each box names its step on hover.
    </p>
    <bx-work-graph
      data-testid="work-graph-drill"
      layoutMode="treemap"
      [treemapDrill]="true"
      [label]="'Work by project (' + key() + ')'"
      [nodes]="s.workGraphDrillNodes"
      [edges]="[]"
    />
    <p class="hint">Graph by area: fold an area to one head with its step count; the host folds and opens them all.</p>
    <div data-testid="work-graph-areas">
      <p>
        <bx-button size="sm" (pressed)="areaGraph.foldAll()">Collapse all</bx-button>
        <bx-button size="sm" (pressed)="areaGraph.openAll()">Expand all</bx-button>
      </p>
      <bx-work-graph
        #areaGraph
        data-testid="work-graph-area-graph"
        [label]="'Work by area (' + key() + ')'"
        [nodes]="s.workGraphAreaNodes"
        [edges]="s.workGraphAreaEdges"
        [areaFolding]="true"
        [selectable]="false"
        [menu]="false"
      />
    </div>
    <p class="hint">
      Tree by queue: each queue's row moves the whole queue; a step's handle carries it before another step or onto a
      queue, with the pointer or with Space and the arrow keys. The host reorders.
    </p>
    <bx-work-graph
      data-testid="work-graph-tree-groups"
      layoutMode="tree"
      [label]="'Steps by queue (' + key() + ')'"
      [nodes]="queueNodes()"
      [edges]="queueEdges"
      [movable]="true"
      [rowDrag]="true"
      [menu]="false"
      (move)="queueEvent.set('move: ' + $event.id + ' ' + $event.direction)"
      (groupMove)="moveQueue($event.group, $event.direction)"
      (rowMove)="moveStep($event)"
    />
    <p class="hint" data-testid="work-graph-tree-groups-events">{{ queueEvent() }}</p>
  `,
})
export class CatWorkGraphSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);

  protected readonly queueEdges: readonly WorkGraphEdge[] = [{ from: 'K-11', to: 'K-12' }];
  protected readonly queueEvent = signal('');
  protected readonly queueNodes = signal<readonly WorkGraphNode[]>(
    (
      [
        ['K-11', 'Draw the shelf', 'Morning queue'],
        ['K-12', 'Paint the shelf', 'Morning queue'],
        ['K-13', 'Sort the labels', 'Evening queue'],
        ['K-14', 'Print the labels', 'Evening queue'],
        ['K-15', 'Write the guide', 'Weekend queue'],
      ] as const
    ).map(([id, label, group], i) => ({
      id,
      label,
      group,
      rank: i + 1,
      remainingHours: 2,
      actualHours: null,
      slack: null,
      state: 'available',
      critical: false,
    })),
  );

  protected moveStep(to: { id: string; group: string | null; before: string | null }): void {
    this.queueEvent.set(`rowMove: ${to.id} to ${to.group} before ${to.before ?? 'the end'}`);
    const nodes = this.queueNodes();
    const step = { ...nodes.find((n) => n.id === to.id)!, group: to.group ?? undefined };
    const rest = nodes.filter((n) => n.id !== to.id);
    const at = to.before
      ? rest.findIndex((n) => n.id === to.before)
      : rest.length - [...rest].reverse().findIndex((n) => n.group === step.group);
    this.setQueueOrder([...rest.slice(0, at), step, ...rest.slice(at)]);
  }

  protected moveQueue(group: string, direction: 'earlier' | 'later'): void {
    this.queueEvent.set(`groupMove: ${group} ${direction}`);
    const nodes = this.queueNodes();
    const order = [...new Set(nodes.map((n) => n.group))];
    const at = order.indexOf(group);
    order.splice(at, 1);
    order.splice(direction === 'earlier' ? at - 1 : at + 1, 0, group);
    this.setQueueOrder(order.flatMap((g) => nodes.filter((n) => n.group === g)));
  }

  private setQueueOrder(nodes: readonly WorkGraphNode[]): void {
    this.queueNodes.set(nodes.map((n, i) => ({ ...n, rank: i + 1 })));
  }
}
