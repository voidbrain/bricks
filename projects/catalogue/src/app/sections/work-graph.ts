import { Component, inject, input } from '@angular/core';
import { BxButton, BxWorkGraph } from '@voidbrain/bricks/components';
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
      [movable]="true"
      [rowTemplate]="workGraphRowBody"
      (move)="s.workGraphBoardEvent.set('move: ' + $event.id + ' ' + $event.direction)"
      (menuRequest)="s.workGraphBoardEvent.set('menuRequest: ' + $event)"
    />
    <ng-template #workGraphRowBody let-n>
      <span>{{ n.remainingHours }} h left</span>
    </ng-template>
    <p class="hint">
      A board: each head shows the host's hours after its words; fold a row or column head to its count (the fold is kept by the host), each folded cell a recap that unfolds it; merged cards wait in To verify; as a treemap, boxes take their category's colour and icon; each card is the full step card, with its checkbox, menu and move buttons.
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
    />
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
  `,
})
export class CatWorkGraphSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
