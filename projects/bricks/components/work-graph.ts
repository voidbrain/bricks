import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  output,
  signal,
  type TemplateRef,
  untracked,
} from '@angular/core';
import {
  layoutFixedMap,
  layoutFreePlacement,
  layoutListRows,
  layoutMatrix,
  layoutSituationTree,
  layoutTreeRows,
  layoutTreemap,
  foldWorkGraphAreas,
  groupTreeRows,
  workGraphCycle,
  layoutTreemapLevel,
  layoutWorkGraph,
  workGraphAreaLegend,
  workGraphAreaStyle,
  workGraphColorLegend,
  workGraphColumns,
  type WorkGraphAreaColor,
  type WorkGraphAreaStyle,
  type WorkGraphColorSlot,
  type WorkGraphEdge,
  type WorkGraphKanbanColumn,
  type WorkGraphLayoutMode,
  type WorkGraphLineMode,
  type WorkGraphLineShape,
  type WorkGraphMatrixColumnBy,
  type WorkGraphMatrixFold,
  type WorkGraphMatrixRowBy,
  type WorkGraphNode,
  type WorkGraphProblem,
  type WorkGraphTreemapColorBy,
  type WorkGraphTreemapSizeBy,
} from './work-graph-layout';
import {
  WorkGraphRowDrag,
  treeGroupKey,
  treeRowKey,
  type WorkGraphRowPlace,
  type WorkGraphRowWord,
} from './work-graph-row-drag';
import { BxDependencyLines, type DependencyLine } from './dependency-lines';
import { lineSelection } from './line-selection';

import { BxIcon } from './icon';
import { BxIconButton } from './icon-button';
import { BxStepCard, type StepCardItem } from './step-card';

export * from './work-graph-layout';

/** Every word the work graph shows or speaks; pass the ones to translate through `labels`. */
export interface WorkGraphLabels {
  graph: string;
  textList: string;
  /** After the graph's label, naming the Graph / Text list group. */
  view: string;
  select: string;
  /** F-017-T32: in a checkbox's name, before the number the card was picked in. */
  picked: string;
  moreActionsFor: string;
  lineFrom: string;
  lineTo: string;
  dependsOn: string;
  unlocks: string;
  critical: string;
  slack: string;
  hours: string;
  unknownHours: string;
  cycle: string;
  done: string;
  available: string;
  locked: string;
  blocked: string;
  /** On a card the focused card needs. */
  needs: string;
  /** On a card that waits on the focused card. */
  waits: string;
  /** Kanban column heads (F-017-T18); Done uses `done`. */
  inProgress: string;
  inPr: string;
  toVerify: string;
  planned: string;
  /** A card's move buttons (F-017-T20), followed by the card's id. */
  moveEarlier: string;
  moveLater: string;
  /** F-017-T28: names the area fold buttons, and the word after an area's step count (one, more). */
  areas: string;
  step: string;
  steps: string;
  /** F-017-T28: on a folded area's head, after the count of its selected or waiting steps, and for the kept focus. */
  foldSelected: string;
  foldFocus: string;
  foldWaiting: string;
  /** F-017-T24: the drilled treemap's first crumb, its crumbs' name, and the group of steps with no project or area. */
  treemapAll: string;
  treemapLevels: string;
  treemapOther: string;
  /** F-017-T29: the word after a toned line's name, per edge tone. */
  toneOk: string;
  toneDecision: string;
  toneDim: string;
  toneFaded: string;
  /** F-017-T35: a Tree row's handle, followed by the step's name, and how to use it by keyboard. */
  moveRow: string;
  moveRowHelp: string;
  /** F-017-T35: said while a Tree row is carried; `{item}`, `{before}` and `{group}` are filled in. */
  rowGrabbed: string;
  rowBefore: string;
  rowEnd: string;
  rowDropped: string;
  rowStays: string;
}

/** F-017-T24: a drilled treemap group's head height, in the treemap's 320-unit (px) height. */
const TREEMAP_HEAD = 24;

const ENGLISH: WorkGraphLabels = {
  graph: 'Graph',
  textList: 'Text list',
  view: 'view',
  select: 'Select',
  picked: 'picked as',
  moreActionsFor: 'More actions for',
  lineFrom: 'Line from',
  lineTo: 'to',
  dependsOn: 'Depends on',
  unlocks: 'Unlocks',
  critical: 'critical',
  slack: 'slack',
  hours: 'h',
  unknownHours: '?',
  cycle: 'Dependency cycle',
  done: 'done',
  available: 'ready',
  locked: 'locked',
  blocked: 'blocked',
  needs: 'needed',
  waits: 'waits',
  inProgress: 'in-progress',
  inPr: 'in-pr',
  toVerify: 'to verify',
  planned: 'planned',
  moveEarlier: 'Move earlier',
  moveLater: 'Move later',
  areas: 'Areas',
  step: 'step',
  steps: 'steps',
  foldSelected: 'selected',
  foldFocus: 'in focus',
  foldWaiting: 'waiting',
  treemapAll: 'All',
  treemapLevels: 'Treemap levels',
  treemapOther: 'Other',
  toneOk: 'taken',
  toneDecision: 'decision',
  toneDim: 'conditional',
  toneFaded: 'not taken',
  moveRow: 'Move',
  moveRowHelp: 'Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.',
  rowGrabbed: '{item} picked up. Arrow keys move it, Space drops it, Escape cancels.',
  rowBefore: '{item}: before {before}, in {group}.',
  rowEnd: '{item}: at the end of {group}.',
  rowDropped: '{item} dropped.',
  rowStays: '{item} stays where it was.',
};

let nextDragHelp = 0;

/** A card's or line's place in the focused card's chain. */
export type WorkGraphRole = 'focus' | 'needs' | 'waits';

/** A consumer's mark on a card: part of the focused card's lineage, or dimmed (by a border, never by fading). */
export type WorkGraphHighlight = 'lineage' | 'dim';

/** Lines are drawn for what is on screen plus this margin, never for the whole graph. */
const VIEW_MARGIN = 400;
/** A press that moves less than this many pixels is a click, not a lasso. */
/** F-017-T26: how long a touch is held on a card before it asks for the menu, and how far it may drift. */
const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 8;
const LASSO_MIN_DRAG = 4;
/** B-022-T01: how long a card keeps its hover highlight after the pointer leaves it. */
const HOVER_GRACE_MS = 150;

/**
 * F-017-T03, reworked in F-017-T04: tokened, keyboard-accessible work graph. Cards flow in queue order (rank), left
 * to right then down (one column when narrow), with plain-SVG dependency lines, the critical path, slack, a text
 * list by toggle, empty & problems states, and an optional custom `nodeTemplate` skin hook.
 */
@Component({
  selector: 'bx-work-graph',
  imports: [NgTemplateOutlet, BxIcon, BxIconButton, BxStepCard, BxDependencyLines],
  template: `
    <div class="bx-wg">
      <div class="bx-wg-head" data-testid="bx-wg-controls">
        <span class="bx-wg-label">{{ label() }}</span>
        <div class="bx-wg-controls">
          @if (showControls()) {
            <select
              class="bx-wg-btn"
              [attr.aria-label]="label() + ' layout'"
              data-testid="bx-wg-layout-select"
              [value]="layoutMode()"
              (change)="setLayoutMode($event)"
            >
              <option value="queue">Queue</option>
              <option value="situation">Situation tree</option>
              <option value="matrix">Matrix</option>
              <option value="treemap">Treemap</option>
              <option value="tree">Tree</option>
              <option value="list">List</option>
            </select>
            <button
              type="button"
              class="bx-wg-btn"
              data-testid="bx-wg-zoom-out"
              [attr.aria-label]="'Zoom out'"
              (click)="adjustZoom(-0.15)"
            >
              −
            </button>
            <button
              type="button"
              class="bx-wg-btn"
              data-testid="bx-wg-zoom-in"
              [attr.aria-label]="'Zoom in'"
              (click)="adjustZoom(0.15)"
            >
              +
            </button>
          }
          <div class="bx-wg-toggle" role="group" [attr.aria-label]="label() + ' ' + words().view">
            <button
              type="button"
              class="bx-wg-btn"
              [class.bx-work-graph-active]="display() === 'draw'"
              [attr.aria-pressed]="display() === 'draw'"
              data-testid="bx-wg-view-draw"
              (click)="display.set('draw')"
            >
              {{ words().graph }}
            </button>
            <button
              type="button"
              class="bx-wg-btn"
              [class.bx-work-graph-active]="display() === 'text'"
              [attr.aria-pressed]="display() === 'text'"
              data-testid="bx-wg-view-text"
              (click)="display.set('text')"
            >
              {{ words().textList }}
            </button>
          </div>
        </div>
      </div>

      @if (allProblems().length) {
        <div class="bx-wg-problems" role="status" data-testid="bx-wg-problems">
          @for (p of allProblems(); track p.kind + ':' + p.message) {
            <p class="bx-wg-problem"><strong>{{ p.kind }}:</strong> {{ p.message }}</p>
          }
        </div>
      }

      @if (areaFolding() && display() === 'draw' && foldsGraph() && areaList().length) {
        <div class="bx-wg-area-folds" role="group" [attr.aria-label]="words().areas">
          @for (a of areaList(); track a.area) {
            <button
              type="button"
              class="bx-wg-btn"
              [attr.aria-expanded]="!foldedAreas().includes(a.area)"
              (click)="toggleArea(a.area)"
            >
              <bx-icon [name]="foldedAreas().includes(a.area) ? 'chevron-right' : 'chevron-down'" />
              <span>{{ a.area }} · {{ a.count }} {{ a.count === 1 ? words().step : words().steps }}</span>
            </button>
          }
        </div>
      }

      @if (!nodes().length) {
        <p class="bx-wg-empty" data-testid="bx-wg-empty">{{ emptyText() }}</p>
      } @else {
        @if (
          display() === 'draw' &&
          (layoutMode() === 'queue' ||
            layoutMode() === 'situation' ||
            layoutMode() === 'fixed' ||
            layoutMode() === 'free')
        ) {
          <div class="bx-wg-canvas" data-testid="bx-wg-canvas">
            <div
              class="bx-wg-stage"
              (click)="releaseFocus($event)"
              (pointerdown)="lassoStart($event)"
              (pointermove)="lassoMove($event)"
              (pointerup)="lassoEnd($event)"
              (pointercancel)="lasso.set(null)"
              (keydown.escape)="focus.set(null)"
              role="group"
              [attr.aria-label]="label()"
              [style.width.px]="layout().width"
              [style.height.px]="layout().height"
              [style.zoom]="zoom() !== 1 ? zoom() : null"
            >
              <ng-container
                [ngTemplateOutlet]="lineLayer"
                [ngTemplateOutletContext]="{ $implicit: lowLines() }"
              />

              @for (p of layout().nodes; track p.node.id; let idx = $index) {
                @if (graph().heads.get(p.node.id); as h) {
                  <div
                    class="bx-wg-node"
                    part="node"
                    [attr.data-node-id]="p.node.id"
                    [style.left.px]="p.x"
                    [style.top.px]="p.y"
                    [style.width.px]="p.width"
                    [style.height.px]="p.height"
                  >
                    <button
                      type="button"
                      class="bx-wg-fold-head"
                      [attr.data-count]="h.count"
                      [attr.data-marked]="headMarks(h.area) ? '' : null"
                      aria-expanded="false"
                      (click)="openArea(h.area)"
                      (keydown)="arrowKey($event, idx)"
                    >
                      <bx-icon name="chevron-right" />
                      <span>
                        {{ h.area }} · {{ h.count }} {{ h.count === 1 ? words().step : words().steps }}
                        @if (headMarks(h.area); as marks) {
                          <span class="bx-wg-fold-marks">{{ marks }}</span>
                        }
                      </span>
                    </button>
                  </div>
                } @else {
                <div
                  class="bx-wg-node"
                  part="node"
                  role="group"
                  [attr.aria-label]="p.node.id + ' ' + p.node.label"
                  [class.bx-work-graph-critical]="p.node.critical"
                  [class.bx-work-graph-selected]="isSelected(p.node.id)"
                  [attr.data-node-id]="p.node.id"
                  [attr.data-kind]="p.node.kind ?? null"
                  [attr.data-state]="p.node.state"
                  [attr.data-highlight]="cardHighlight(p.node.id)"
                  [attr.data-role]="roles().get(p.node.id) ?? null"
                  (pointerdown)="modified = hasModifier($event); pressStart($event, p.node.id)"
                  (pointermove)="pressMove($event)"
                  (pointerup)="pressEnd()"
                  (pointercancel)="pressEnd()"
                  (contextmenu)="contextMenu($event, p.node.id)"
                  (click)="cardClick($event, p.node.id)"
                  [style.left.px]="p.x"
                  [style.top.px]="p.y"
                  [style.width.px]="p.width"
                  [style.height.px]="p.height"
                  (pointerenter)="enter(p.node.id)"
                  (pointerleave)="leave()"
                  (focusin)="enter(p.node.id)"
                  (focusout)="enter(null)"
                >
                  <bx-step-card
                    class="bx-wg-card"
                    size="full"
                    [item]="stepCard(p.node, stepPlace(p.node.id) ?? p.index)"
                    [ariaLabel]="p.node.ariaLabel ?? null"
                    [selected]="isSelected(p.node.id)"
                    [selectable]="selectable() && p.node.selectable !== false"
                    [menu]="hasMenu(p.node)"
                    [pickNumber]="pickNumber(p.node.id)"
                    [pickLabel]="words().picked"
                    [highlight]="cardHighlight(p.node.id)"
                    [role]="roles().get(p.node.id) ?? null"
                    [selectLabel]="words().select"
                    [menuLabel]="words().moreActionsFor"
                    [handleTemplate]="handleTemplate()"
                    [handleContext]="p.node"
                    [bodyTemplate]="nodeTemplate()"
                    [bodyContext]="p.node"
                    (open)="modified || nodeOpen.emit($event)"
                    (selectionToggle)="selectionToggle.emit($event)"
                    (menuRequest)="menuRequest.emit($event)"
                    (cardKey)="onKey($event, idx, p.node.id)"
                  >
                    <ng-container
                      bxStepCardActions
                      [ngTemplateOutlet]="moveControls"
                      [ngTemplateOutletContext]="{ $implicit: p.node }"
                    />
                  </bx-step-card>
                </div>
                }
              }
              @if (lassoBox(); as b) {
                <div
                  class="bx-wg-lasso"
                  aria-hidden="true"
                  [style.left.px]="b.x"
                  [style.top.px]="b.y"
                  [style.width.px]="b.width"
                  [style.height.px]="b.height"
                ></div>
              }
              @if (raisedLines().length) {
                <ng-container
                  [ngTemplateOutlet]="lineLayer"
                  [ngTemplateOutletContext]="{ $implicit: raisedLines() }"
                />
              }
            </div>
          </div>
        } @else if (display() === 'draw' && layoutMode() === 'matrix') {
          <div class="bx-wg-canvas" data-testid="bx-wg-matrix">
            <table class="bx-wg-matrix" [attr.aria-label]="label()">
              <thead>
                <tr>
                  <th scope="col">{{ matrixRowsBy() }}</th>
                  @for (col of matrix().columns; track col) {
                    <th scope="col" [class.bx-wg-folded]="isFolded('column', col)">
                      <ng-container
                        [ngTemplateOutlet]="foldHead"
                        [ngTemplateOutletContext]="{ kind: 'column', key: col, text: columnWord(col) }"
                      />
                      <ng-container
                        [ngTemplateOutlet]="matrixHeadTemplate()"
                        [ngTemplateOutletContext]="{ $implicit: headNodes('column', col), kind: 'column', key: col }"
                      />
                    </th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of matrix().rows; track row.key) {
                  <tr>
                    <th scope="row">
                      <ng-container
                        [ngTemplateOutlet]="foldHead"
                        [ngTemplateOutletContext]="{ kind: 'row', key: row.key, text: row.key }"
                      />
                      <ng-container
                        [ngTemplateOutlet]="matrixHeadTemplate()"
                        [ngTemplateOutletContext]="{ $implicit: headNodes('row', row.key), kind: 'row', key: row.key }"
                      />
                    </th>
                    @for (cell of row.cells; track cell.column) {
                      <td
                        [attr.data-row]="row.key"
                        [attr.data-column]="cell.column"
                        [class.bx-wg-folded]="isFolded('column', cell.column)"
                      >
                        @if (!isFolded('row', row.key) && !isFolded('column', cell.column)) {
                          @for (n of cell.nodes; track n.id) {
                            <div
                              class="bx-wg-cell-item"
                              [attr.data-node-id]="n.id"
                              (contextmenu)="contextMenu($event, n.id)"
                            >
                              <bx-step-card
                                class="bx-wg-card"
                                size="full"
                                [item]="stepCard(n, n.rank - 1)"
                                [ariaLabel]="n.ariaLabel ?? null"
                                [selected]="isSelected(n.id)"
                                [selectable]="selectable() && n.selectable !== false"
                                [menu]="hasMenu(n)"
                                [pickNumber]="pickNumber(n.id)"
                                [pickLabel]="words().picked"
                                [selectLabel]="words().select"
                                [menuLabel]="words().moreActionsFor"
                                [handleTemplate]="handleTemplate()"
                                [handleContext]="n"
                                [bodyTemplate]="nodeTemplate()"
                                [bodyContext]="n"
                                (open)="nodeOpen.emit($event)"
                                (selectionToggle)="selectionToggle.emit($event)"
                                (menuRequest)="menuRequest.emit($event)"
                                (cardKey)="menuKey($event, n.id)"
                              >
                                <ng-container
                                  bxStepCardActions
                                  [ngTemplateOutlet]="moveControls"
                                  [ngTemplateOutletContext]="{ $implicit: n }"
                                />
                              </bx-step-card>
                            </div>
                          }
                        } @else if (matrixFoldTemplate(); as recap) {
                          <button
                            type="button"
                            class="bx-wg-recap"
                            aria-expanded="false"
                            (click)="
                              isFolded('column', cell.column)
                                ? toggleFold('column', cell.column)
                                : toggleFold('row', row.key)
                            "
                          >
                            <ng-container
                              [ngTemplateOutlet]="recap"
                              [ngTemplateOutletContext]="{ $implicit: cell.nodes, row: row.key, column: cell.column }"
                            />
                          </button>
                        }
                      </td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else if (display() === 'draw' && layoutMode() === 'treemap') {
          <div class="bx-wg-canvas" data-testid="bx-wg-treemap">
            @if (treemapDrill()) {
              <nav
                class="bx-wg-tm-crumbs"
                data-testid="bx-wg-tm-crumbs"
                [attr.aria-label]="words().treemapLevels"
              >
                <ol>
                  @for (crumb of treemapCrumbs(); track $index; let last = $last) {
                    <li>
                      @if (last) {
                        <span aria-current="page">{{ crumb }}</span>
                      } @else {
                        <button type="button" (click)="treemapPath.set(treemapPath().slice(0, $index))">
                          {{ crumb }}
                        </button>
                      }
                    </li>
                  }
                </ol>
              </nav>
            }
            <div class="bx-wg-tm" role="group" [attr.aria-label]="label()">
              @if (treemapLevel().groups; as groups) {
                @for (g of groups; track g.key) {
                  <div
                    class="bx-wg-tm-group"
                    role="group"
                    [attr.aria-label]="g.key"
                    [attr.data-group]="g.key"
                    [style.left.%]="(g.x / 600) * 100"
                    [style.top.%]="(g.y / 320) * 100"
                    [style.width.%]="(g.width / 600) * 100"
                    [style.height.%]="(g.height / 320) * 100"
                  >
                    <button
                      type="button"
                      class="bx-wg-tm-head"
                      [attr.data-group]="g.key"
                      [style.block-size.%]="(g.head / g.height) * 100"
                      [title]="g.key"
                      (click)="treemapPath.set([...treemapPath(), g.key])"
                    >
                      {{ g.key }}
                    </button>
                    @for (r of g.rects; track r.node.id) {
                      <ng-container
                        *ngTemplateOutlet="treemapTile; context: { $implicit: r, w: g.width, h: g.height }"
                      />
                    }
                  </div>
                }
              } @else {
                @for (r of treemapLevel().rects; track r.node.id) {
                  <ng-container *ngTemplateOutlet="treemapTile; context: { $implicit: r, w: 600, h: 320 }" />
                }
              }
            </div>
          </div>
          <ng-template #treemapTile let-r let-w="w" let-h="h">
            <div
              class="bx-wg-tm-tile"
              [attr.data-node-id]="r.node.id"
              [attr.data-tone]="r.tone"
              [attr.data-project-tone]="r.projectTone"
              [attr.title]="r.node.tooltip || r.node.id + ' · ' + r.node.label"
              [style.--bx-wg-tone]="toneVar(r.tone)"
              [style.left.%]="(r.x / w) * 100"
              [style.top.%]="(r.y / h) * 100"
              [style.width.%]="(r.width / w) * 100"
              [style.height.%]="(r.height / h) * 100"
            >
              <bx-step-card
                class="bx-wg-card"
                size="box"
                [item]="treemapCard(r.node, r.tone)"
                [ariaLabel]="r.node.ariaLabel ?? null"
                (open)="nodeOpen.emit($event)"
              />
            </div>
          </ng-template>
        } @else if (display() === 'draw' && layoutMode() === 'tree') {
          <ul class="bx-wg-list bx-work-graph-shown" data-testid="bx-wg-tree" [attr.aria-label]="label()">
            @for (item of treeItems(); track item.key) {
              @if (item.row; as row) {
                <li
                  class="bx-wg-item"
                  [attr.data-node-id]="row.node.id"
                  [attr.data-tree-key]="item.key"
                  [attr.data-drop]="drag.mark(item.key)"
                  [class.bx-wg-dragged]="drag.grabbed() === row.node.id"
                  [style.margin-inline-start.px]="row.depth * 20"
                >
                  @if (rowDrag() && row.node.state !== 'done') {
                    <button
                      type="button"
                      class="bx-wg-row-more bx-wg-row-drag"
                      [attr.aria-label]="words().moveRow + ' ' + nameOf(row.node)"
                      [attr.aria-pressed]="drag.grabbed() === row.node.id"
                      [attr.aria-describedby]="dragHelpId"
                      (keydown)="drag.key($event, row.node.id)"
                      (focusout)="drag.cancel(row.node.id)"
                      (pointerdown)="drag.pointerDown($event, row.node.id)"
                      (pointermove)="drag.pointerMove($event)"
                      (pointerup)="drag.pointerUp($event)"
                      (pointercancel)="drag.cancel(row.node.id)"
                    >
                      <bx-icon name="menu" />
                    </button>
                  }
                  <bx-step-card
                    size="row"
                    [item]="listCard(row.node)"
                    [ariaLabel]="row.node.ariaLabel ?? null"
                    (open)="nodeOpen.emit($event)"
                  />
                  <span class="bx-wg-item-meta">
                    <ng-container
                      [ngTemplateOutlet]="rowTemplate() ?? rowWords"
                      [ngTemplateOutletContext]="{ $implicit: row.node }"
                    />
                  </span>
                  <ng-container
                    [ngTemplateOutlet]="rowActions"
                    [ngTemplateOutletContext]="{ $implicit: row.node }"
                  />
                </li>
              } @else {
                <li
                  class="bx-wg-tree-group"
                  [attr.data-tree-group]="item.group"
                  [attr.data-tree-key]="item.key"
                  [attr.data-drop]="drag.mark(item.key)"
                >
                  <span class="bx-wg-group-name">{{ item.group }}</span>
                  <span class="bx-wg-item-meta">
                    {{ item.count }} {{ item.count === 1 ? words().step : words().steps }}
                  </span>
                  @if (movable()) {
                    <span class="bx-wg-move">
                      <bx-icon-button
                        size="sm"
                        icon="chevron-up"
                        data-testid="bx-wg-group-earlier"
                        [label]="words().moveEarlier + ' ' + item.group"
                        [disabled]="item.first"
                        (pressed)="moveGroup(item.group!, 'earlier')"
                      />
                      <bx-icon-button
                        size="sm"
                        icon="chevron-down"
                        data-testid="bx-wg-group-later"
                        [label]="words().moveLater + ' ' + item.group"
                        [disabled]="item.last"
                        (pressed)="moveGroup(item.group!, 'later')"
                      />
                    </span>
                  }
                </li>
              }
            }
          </ul>
          @if (rowDrag()) {
            <p class="bx-sr-only" [id]="dragHelpId">{{ words().moveRowHelp }}</p>
            <div class="bx-sr-only" role="status" data-testid="bx-wg-drag-status">{{ dragStatus() }}</div>
          }
        }

        <ul
          class="bx-wg-list"
          [class.bx-work-graph-shown]="display() === 'text' || layoutMode() === 'list'"
          data-testid="bx-wg-text-list"
        >
          @for (row of orderedRows(); track row.node.id) {
            <li class="bx-wg-item" [attr.data-node-id]="row.node.id">
              <span class="bx-wg-rank">{{ row.index + 1 }}</span>
              <bx-step-card
                size="row"
                [item]="listCard(row.node)"
                [ariaLabel]="row.node.ariaLabel ?? null"
                (open)="nodeOpen.emit($event)"
              />
              <span class="bx-wg-item-meta">
                <ng-container
                  [ngTemplateOutlet]="rowTemplate() ?? rowWords"
                  [ngTemplateOutletContext]="{ $implicit: row.node }"
                />
                @if (row.dependsOn.length) {
                  · {{ words().dependsOn }}: {{ row.dependsOn.join(', ') }}
                }
                @if (row.unlocks.length) {
                  · {{ words().unlocks }}: {{ row.unlocks.join(', ') }}
                }
              </span>
              <ng-container
                [ngTemplateOutlet]="rowActions"
                [ngTemplateOutletContext]="{ $implicit: row.node }"
              />
            </li>
          }
        </ul>
        @if ((layoutMode() === 'treemap' || showLegend()) && legend().length) {
          <ul class="bx-wg-legend" data-testid="bx-wg-legend" [attr.aria-label]="label() + ' legend'">
            @for (item of legend(); track item.key) {
              <li class="bx-wg-legend-item" [attr.data-tone]="item.tone">
                <span
                  class="bx-wg-swatch"
                  [style.background]="toneVar(item.tone)"
                  aria-hidden="true"
                ></span>
                @if (item.icon) {
                  <span aria-hidden="true">{{ item.icon }}</span>
                }
                @if (item.iconName) {
                  <bx-icon [name]="item.iconName" />
                }
                <span>{{ item.label }}</span>
              </li>
            }
          </ul>
        }
      }
    </div>

    <!-- B-021-T01: what a row card does not show in words: project, area and queue. -->
    <ng-template #rowWords let-node>
      {{ rowNames(node) }}
      @if (node.queue) {
        <span class="bx-wg-queue"><bx-icon name="runner" />{{ node.queue }}</span>
      }
    </ng-template>

    <!-- F-017-T22: a tree or list row offers the card menu and, on an open row, the move buttons, like a card. -->
    <ng-template #rowActions let-node>
      @if (hasMenu(node) || (movable() && node.state !== 'done')) {
        <span class="bx-wg-row-actions">
          @if (hasMenu(node)) {
            <button
              type="button"
              class="bx-sc-more bx-wg-row-more"
              aria-haspopup="menu"
              [attr.aria-label]="words().moreActionsFor + ' ' + node.id + ' ' + node.label"
              (click)="menuRequest.emit(node.id)"
            >
              <bx-icon name="more" />
            </button>
          }
          <ng-container
            [ngTemplateOutlet]="moveControls"
            [ngTemplateOutletContext]="{ $implicit: node }"
          />
        </span>
      }
    </ng-template>

    <ng-template #moveControls let-node>
      @if (movable() && node.state !== 'done') {
        <span class="bx-wg-move">
          <bx-icon-button
            size="sm"
            icon="chevron-up"
            data-testid="bx-wg-move-earlier"
            [label]="words().moveEarlier + ' ' + nameOf(node)"
            [disabled]="!canMove(node.id, 'earlier')"
            (pressed)="move.emit({ id: node.id, direction: 'earlier' })"
          />
          <bx-icon-button
            size="sm"
            icon="chevron-down"
            data-testid="bx-wg-move-later"
            [label]="words().moveLater + ' ' + nameOf(node)"
            [disabled]="!canMove(node.id, 'later')"
            (pressed)="move.emit({ id: node.id, direction: 'later' })"
          />
        </span>
      }
    </ng-template>
    <ng-template #foldHead let-kind="kind" let-key="key" let-text="text">
      <button
        type="button"
        class="bx-wg-fold"
        [attr.data-fold-kind]="kind"
        [attr.data-fold-key]="key"
        [attr.aria-expanded]="!isFolded(kind, key)"
        (click)="toggleFold(kind, key)"
      >
        <bx-icon [name]="isFolded(kind, key) ? 'chevron-right' : 'chevron-down'" />
        <span>{{ text }}</span>
        @if (isFolded(kind, key)) {
          <span class="bx-wg-fold-count">{{ foldCount(kind, key) }}</span>
        }
      </button>
    </ng-template>
    <ng-template #lineLayer let-lines>
      <svg
        class="bx-wg-svg"
        [style.left.px]="view().x"
        [style.top.px]="view().y"
        [attr.width]="view().width"
        [attr.height]="view().height"
        [attr.viewBox]="view().x + ' ' + view().y + ' ' + view().width + ' ' + view().height"
      >
        <svg:g
          bxDependencyLines
          [lines]="lines"
          [lineFrom]="words().lineFrom"
          [lineTo]="words().lineTo"
          [toneWords]="toneWords()"
          (lineSelect)="lineSelect.emit($event)"
        />
      </svg>
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
    }
    .bx-wg {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--bx-space-3);
    }
    .bx-wg-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-2);
    }
    .bx-wg-controls {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-wg-queue {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      --bx-icon-size: 1em;
      padding: 0 var(--bx-space-1);
      border-radius: var(--bx-radius-sm);
      border: var(--bx-line-width) solid var(--bx-accent);
      color: var(--bx-accent);
      font-size: var(--bx-font-size-xs);
    }
    .bx-wg-matrix {
      width: 100%;
      border-collapse: collapse;
    }
    .bx-wg-matrix th,
    .bx-wg-matrix td {
      border: var(--bx-line-width) solid var(--bx-border);
      padding: var(--bx-space-2);
      vertical-align: top;
      text-align: start;
    }
    .bx-wg-fold {
      margin-inline-end: var(--bx-space-1);
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      font-weight: var(--bx-font-weight-medium);
      cursor: pointer;
      text-align: start;
    }
    .bx-wg-area-folds {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
    }
    .bx-wg-fold-head {
      inline-size: 100%;
      block-size: 100%;
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      font: inherit;
      font-weight: var(--bx-font-weight-medium);
      cursor: pointer;
    }
    .bx-wg-fold-head[data-marked] {
      border: 2px solid var(--bx-accent);
    }
    .bx-wg-fold-marks {
      display: block;
      text-align: start;
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-regular);
    }
    .bx-wg-fold-count {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    td.bx-wg-folded,
    th.bx-wg-folded {
      inline-size: 1%;
      white-space: nowrap;
    }
    .bx-wg-recap {
      display: block;
      inline-size: 100%;
      padding: var(--bx-space-1);
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-xs);
      text-align: start;
      cursor: pointer;
    }
    .bx-wg-recap:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 1px;
    }
    .bx-wg-cell-item {
      margin-bottom: var(--bx-space-1);
    }
    .bx-wg-tm {
      position: relative;
      height: 320px;
      min-width: 320px;
    }
    .bx-wg-tm-tile {
      position: absolute;
      box-sizing: border-box;
      overflow: hidden;
    }
    .bx-wg-tm-group {
      position: absolute;
      box-sizing: border-box;
      border: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-wg-tm-head {
      display: block;
      box-sizing: border-box;
      inline-size: 100%;
      min-inline-size: 24px;
      block-size: 24px;
      padding: 0 var(--bx-space-1);
      border: 0;
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      text-align: start;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: pointer;
    }
    .bx-wg-tm-crumbs ol {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
      margin: 0 0 var(--bx-space-1);
      padding: 0;
      list-style: none;
      font-size: var(--bx-font-size-sm);
    }
    .bx-wg-tm-crumbs li + li::before {
      content: '›';
      margin-inline-end: var(--bx-space-1);
      color: var(--bx-text-muted);
    }
    .bx-wg-tm-crumbs button {
      min-block-size: 24px;
      padding: 0 var(--bx-space-1);
      border: 0;
      background: none;
      color: var(--bx-text);
      font: inherit;
      text-decoration: underline;
      cursor: pointer;
    }
    .bx-wg-tm-crumbs [aria-current] {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-wg-card {
      inline-size: 100%;
      block-size: 100%;
    }
    .bx-wg-legend {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-xs);
    }
    .bx-wg-legend-item {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-wg-swatch {
      inline-size: 10px;
      block-size: 10px;
      border-radius: var(--bx-radius-sm);
    }
    .bx-wg-area-zone {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      inline-size: 20px;
      display: grid;
      place-items: center;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-on-accent);
      background: var(--bx-area-bg, var(--bx-accent));
      border-start-start-radius: var(--bx-radius-sm);
      border-end-start-radius: var(--bx-radius-sm);
    }
    .bx-wg-area-zone[data-area-pattern='stripe'] {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-wg-area-zone[data-area-pattern='diag'] {
      background-image: repeating-linear-gradient(
        45deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-wg-node:has(.bx-wg-area-zone) {
      padding-inline-start: calc(var(--bx-space-2) + 20px);
    }
    .bx-wg-label {
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
      color: var(--bx-text);
    }
    .bx-wg-toggle {
      display: inline-flex;
      gap: var(--bx-space-1);
    }
    .bx-wg-btn {
      box-sizing: border-box;
      min-inline-size: 24px;
      min-block-size: 24px;
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      padding: var(--bx-space-1) var(--bx-space-2);
      font-size: var(--bx-font-size-xs);
      cursor: pointer;
    }
    .bx-wg-btn.bx-work-graph-active {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
      border-color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-wg-problems {
      border: var(--bx-line-width) solid var(--bx-warn);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      padding: var(--bx-space-2) var(--bx-space-3);
      display: grid;
      gap: var(--bx-space-1);
    }
    .bx-wg-problem {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      color: var(--bx-warn);
    }
    .bx-wg-empty {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text-muted);
    }
    .bx-wg-canvas {
      position: relative;
      overflow-x: auto;
      max-width: 100%;
      background: var(--bx-surface-sunken);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-md);
      padding: var(--bx-space-1);
    }
    .bx-wg-stage {
      position: relative;
    }
    .bx-wg-lasso {
      position: absolute;
      z-index: 2;
      border: var(--bx-line-width) dashed var(--bx-accent);
      background: color-mix(in srgb, var(--bx-accent) 12%, transparent);
      pointer-events: none;
    }
    .bx-wg-svg {
      position: absolute;
      pointer-events: none;
    }
    .bx-wg-node {
      position: absolute;
      box-sizing: border-box;
    }
    .bx-wg-move {
      display: inline-flex;
      gap: var(--bx-space-1);
      margin-inline-start: auto;
    }
    .bx-wg-list {
      display: none;
      list-style: none;
      margin: 0;
      padding: 0;
      gap: var(--bx-space-2);
    }
    .bx-wg-list.bx-work-graph-shown {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }
    /* B-021-T01: a list row is its rank, the step's row card and a muted line of project, area, queue and links. */
    .bx-wg-item {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: center;
      gap: var(--bx-space-1) var(--bx-space-2);
    }
    .bx-wg-item > bx-step-card {
      grid-column: -2;
    }
    .bx-wg-item-meta {
      grid-column: -2;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
      overflow-wrap: anywhere;
    }
    .bx-wg-row-actions {
      grid-column: -2;
      display: inline-flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--bx-space-1);
    }
    .bx-wg-row-actions .bx-wg-move {
      margin-inline-start: 0;
    }
    .bx-wg-row-more {
      box-sizing: border-box;
      min-inline-size: 24px;
      min-block-size: 24px;
      display: inline-grid;
      place-items: center;
      padding: 0;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      cursor: pointer;
    }
    .bx-wg-row-more:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 1px;
    }
    /* F-017-T35: a tree row's handle, a group's row, and the mark where a carried row lands. */
    .bx-wg-row-drag {
      cursor: grab;
      touch-action: none;
      user-select: none;
    }
    .bx-wg-dragged {
      outline: var(--bx-line-width) solid var(--bx-accent);
    }
    .bx-wg-dragged .bx-wg-row-drag {
      cursor: grabbing;
    }
    .bx-wg-tree-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1) var(--bx-space-2);
      padding-block: var(--bx-space-1);
      border-block-end: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-wg-group-name {
      min-inline-size: 0;
      font-weight: var(--bx-font-weight-bold);
      overflow-wrap: anywhere;
    }
    [data-drop] {
      position: relative;
    }
    [data-drop='onto'] {
      outline: 2px dashed var(--bx-accent);
    }
    [data-drop='before']::before,
    [data-drop='after']::after {
      content: '';
      position: absolute;
      inset-inline: 0;
      border-block-start: 2px solid var(--bx-accent);
    }
    [data-drop='before']::before {
      inset-block-start: calc(var(--bx-space-2) / -2 - 1px);
    }
    [data-drop='after']::after {
      inset-block-end: calc(var(--bx-space-2) / -2 - 1px);
    }
    .bx-wg-rank {
      display: inline-block;
      min-inline-size: 1.5em;
      padding: 0 var(--bx-space-1);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-text);
      color: var(--bx-surface);
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      text-align: center;
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-wg-node {
        transition: none;
      }
    }
  `,
})
export class BxWorkGraph {
  readonly label = input('Work graph');
  readonly nodes = input<readonly WorkGraphNode[]>([]);
  readonly edges = input<readonly WorkGraphEdge[]>([]);
  readonly problems = input<readonly WorkGraphProblem[]>([]);
  readonly emptyText = input('No work items to display.');
  readonly nodeTemplate = input<TemplateRef<{
    $implicit: WorkGraphNode;
    selected: boolean;
  }> | null>(null);
  /** Ids of the selected cards; the consumer owns the selection. */
  readonly selectedIds = input<readonly string[]>([]);
  /** Room for the consumer's drag handle at the start of each card. */
  readonly handleTemplate = input<TemplateRef<{ $implicit: WorkGraphNode }> | null>(null);
  /** The card title was activated: open the step. */
  readonly nodeOpen = output<string>();
  /**
   * A card's checkbox was pressed, or the card was Ctrl-clicked (Cmd-click on the Mac) or Shift-clicked; `range` is
   * true with Shift (add the range from the last selected card in queue order).
   */
  readonly selectionToggle = output<{ id: string; range: boolean }>();
  /** A rubber band dragged on the empty stage touched these cards; `add` is true with Shift (add to the selection). */
  readonly lassoSelect = output<{ ids: readonly string[]; add: boolean }>();
  /** The ⋯ button, the Menu key, Shift+F10, a right click or a touch long press asked for a card's menu. */
  readonly menuRequest = output<string>();
  /** `gaps`: lines routed between the cards; `under`: straight lines under the cards, raised when lit. */
  readonly lines = input<WorkGraphLineMode>('gaps');
  /** `rounded` corners, or `square` right angles. */
  readonly lineShape = input<WorkGraphLineShape>('rounded');
  /** A line was clicked or pressed: the host selects it and its two cards. */
  readonly lineSelect = output<{ from: string; to: string }>();
  /** Words to translate; the rest stay English. */
  readonly labels = input<Partial<WorkGraphLabels>>({});
  /** Cards to mark, by id: `lineage` (outlined) or `dim` (dotted border on the sunken surface). */
  readonly highlight = input<Readonly<Record<string, WorkGraphHighlight>>>({});
  /** Show each card's selection checkbox. */
  readonly selectable = input(true);
  /** Show each card's ⋯ menu button. */
  readonly menu = input(true);
  /** F-017-T32: show, beside each selected card's checkbox, the place it holds in `selectedIds` (1 first). */
  readonly pickOrder = input(false);
  /** The hovered or focused card's id, or null when the pointer or focus leaves it. */
  readonly nodeFocus = output<string | null>();
  /** The kept focus: a clicked card, kept while the view scrolls; Escape or a click on the empty stage clears it. */
  readonly focus = model<string | null>(null);
  /** Node ids currently on screen (from the same visible window as lines, emitted at most once a frame). */
  readonly visibleNodes = output<readonly string[]>();
  /** Layout mode: queue (default), situation tree, matrix, treemap, tree rows or list rows. */
  readonly layoutMode = model<WorkGraphLayoutMode>('queue');
  /** Row axis in matrix layout: area, project or queue. */
  readonly matrixRowsBy = input<WorkGraphMatrixRowBy>('area');
  /** Column axis in matrix layout: state, kanban or week. */
  readonly matrixColumnsBy = input<WorkGraphMatrixColumnBy>('kanban');
  /** F-017-T20: show Move earlier and Move later on each open card. */
  readonly movable = input(false);
  /** F-017-T27: the host's card height in pixels (room for a title on up to three lines); null keeps 104. */
  readonly cardHeight = input<number | null>(null);
  /** F-017-T27: edge kinds drawn dotted (for example order lines), so they do not read as dependencies. */
  readonly dashedKinds = input<readonly string[]>([]);
  /** F-017-T22: the host's words under each tree and list row's card, instead of project, area and queue. */
  readonly rowTemplate = input<TemplateRef<{ $implicit: WorkGraphNode }> | null>(null);
  /** A card's move button was pressed; the host decides the new order. */
  readonly move = output<{ id: string; direction: 'earlier' | 'later' }>();
  /** F-017-T35: with `movable`, a Tree group row's move button was pressed; the host decides the groups' new order. */
  readonly groupMove = output<{ group: string; direction: 'earlier' | 'later' }>();
  /** F-017-T35: give each open Tree row a handle that carries it, by pointer or keyboard, to another place. */
  readonly rowDrag = input(false);
  /**
   * F-017-T35: a Tree row was dropped in `group` (null: the steps with none), before the step `before` or at the
   * group's end (null). Nothing moves until the host passes the new nodes.
   */
  readonly rowMove = output<WorkGraphRowPlace & { id: string }>();
  /** F-017-T18: show the Kanban's To verify column; false puts its cards in Done. */
  readonly showToVerify = input(true);
  /** F-017-T17: the matrix row and column heads folded; pass it back from `foldChange` to keep it. */
  readonly matrixFolded = input<WorkGraphMatrixFold>({ rows: [], columns: [] });
  /** F-017-T23: host content after a matrix row or column head's words, given the head's steps, kind and key. */
  readonly matrixHeadTemplate = input<TemplateRef<{
    $implicit: readonly WorkGraphNode[];
    kind: 'row' | 'column';
    key: string;
  }> | null>(null);
  /** F-017-T23: a folded cell's recap, given its steps, row and column; a click on it unfolds the cell. */
  readonly matrixFoldTemplate = input<TemplateRef<{
    $implicit: readonly WorkGraphNode[];
    row: string;
    column: string;
  }> | null>(null);
  /** A matrix row or column head was folded or unfolded: the whole fold after the change. */
  readonly foldChange = output<WorkGraphMatrixFold>();
  /** Optional target step id for tree rows (shows prerequisites leading to this goal). */
  readonly goalId = input<string | null>(null);
  /** Show the layout and zoom controls alongside the view toggle in the sticky header. */
  readonly showControls = input(false);
  /** Stage zoom multiplier (0.5 to 2). */
  readonly zoom = model(1);
  /** How treemap boxes are coloured: project, area, project-area (outer project, inner area) or category. */
  readonly treemapColorBy = input<WorkGraphTreemapColorBy>('project-area');
  /** F-017-T19: what sizes a treemap box: hours left, or one step each. */
  readonly treemapSizeBy = input<WorkGraphTreemapSizeBy>('hours');
  /** F-017-T24: the treemap groups its tiles under project heads, then area heads; a head opens its group, a crumb leads back. */
  readonly treemapDrill = input(false);
  /** Show the area/project colour legend in non-treemap layouts too. */
  readonly showLegend = input(false);
  /** Caller's stable area order for 6×6 area colour/pattern assignment (F-017-T12). */
  readonly areaOrder = input<readonly string[]>([]);
  /** F-017-T28: show a fold button per area above the graph view (queue and situation layouts). */
  readonly areaFolding = input(false);
  /** F-017-T28: the areas folded in the graph view, each drawn as one head with its step count; a host folds all by
   * passing every area and opens all with `[]` (`foldAll`, `openAll`). Two-way. */
  readonly foldedAreas = model<readonly string[]>([]);

  protected readonly words = computed<WorkGraphLabels>(() => ({ ...ENGLISH, ...this.labels() }));
  protected readonly toneWords = computed(() => {
    const w = this.words();
    return { ok: w.toneOk, decision: w.toneDecision, dim: w.toneDim, faded: w.toneFaded };
  });

  protected readonly display = signal<'draw' | 'text'>('draw');

  private readonly columns = signal(4);
  /** F-017-T28: folds apply where the graph draws cards and lines in queue order or as a tree. */
  protected readonly foldsGraph = computed(
    () => this.layoutMode() === 'queue' || this.layoutMode() === 'situation',
  );
  /** The graph with the folded areas as heads (F-017-T28). */
  protected readonly graph = computed(() =>
    foldWorkGraphAreas(this.nodes(), this.edges(), this.foldsGraph() ? this.foldedAreas() : []),
  );
  /** Each area of the graph with its step count, in the area order. */
  protected readonly areaList = computed(() =>
    workGraphAreaLegend(this.nodes(), this.areaOrder()).map(({ area }) => ({
      area,
      count: this.nodes().filter((n) => n.area === area).length,
    })),
  );

  protected toggleArea(area: string): void {
    this.foldedAreas.update((f) => (f.includes(area) ? f.filter((a) => a !== area) : [...f, area]));
  }

  /** Opens a folded area from its head; the head goes, so focus moves to the area's first step. */
  protected openArea(area: string): void {
    const first = this.stepOrder().find((n) => n.area === area);
    this.toggleArea(area);
    if (first) afterNextRender(() => this.focusNode(first.id), { injector: this.injector });
  }

  /** Every step in the layout's own order with no area folded: what a card's number and its move ends count. */
  private readonly stepOrder = computed(() =>
    this.layoutMode() === 'situation'
      ? layoutSituationTree(this.nodes(), this.edges()).nodes.map((p) => p.node)
      : [...this.nodes()].sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id)),
  );
  private readonly stepPlaces = computed(
    () => new Map(this.stepOrder().map((n, i) => [n.id, i] as const)),
  );

  /** A card's number while an area is folded; undefined when the layout's own index already says it. */
  protected stepPlace(id: string): number | undefined {
    return this.graph().heads.size ? this.stepPlaces().get(id) : undefined;
  }

  /** What a folded area's head says of the steps inside it: how many are selected or waiting, and the kept focus. */
  protected headMarks(area: string): string {
    const w = this.words();
    const steps = this.nodes().filter((n) => n.area === area);
    const selected = steps.filter((n) => this.isSelected(n.id)).length;
    const waiting = steps.filter((n) => n.waiting).length;
    return [
      selected ? `${selected} ${w.foldSelected}` : '',
      steps.some((n) => n.id === this.focus()) ? w.foldFocus : '',
      waiting ? `${waiting} ${w.foldWaiting}` : '',
    ]
      .filter(Boolean)
      .join(' · ');
  }

  /** F-017-T28: fold every area of the graph. */
  foldAll(): void {
    this.foldedAreas.set(this.areaList().map((a) => a.area));
  }

  /** F-017-T28: open every area. */
  openAll(): void {
    this.foldedAreas.set([]);
  }

  protected readonly layout = computed(() => {
    const mode = this.layoutMode();
    if (mode === 'fixed') return layoutFixedMap(this.nodes(), this.edges());
    if (mode === 'free') return layoutFreePlacement(this.nodes(), this.edges());
    return mode === 'situation'
      ? layoutSituationTree(this.graph().nodes, this.graph().edges, {
          lines: this.lines(),
          shape: this.lineShape(),
          cardHeight: this.cardHeight() ?? undefined,
        })
      : layoutWorkGraph(this.graph().nodes, this.graph().edges, this.columns(), {
          lines: this.lines(),
          shape: this.lineShape(),
          cardHeight: this.cardHeight() ?? undefined,
        });
  });
  protected readonly matrix = computed(() =>
    layoutMatrix(this.nodes(), {
      rowsBy: this.matrixRowsBy(),
      columnsBy: this.matrixColumnsBy(),
      toVerify: this.showToVerify(),
    }),
  );
  protected readonly fold = linkedSignal(() => this.matrixFolded());

  protected isFolded(kind: 'row' | 'column', key: string): boolean {
    return (kind === 'row' ? this.fold().rows : this.fold().columns).includes(key);
  }

  protected toggleFold(kind: 'row' | 'column', key: string): void {
    const f = this.fold();
    const list = kind === 'row' ? f.rows : f.columns;
    const next = list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
    const out: WorkGraphMatrixFold =
      kind === 'row' ? { rows: next, columns: f.columns } : { rows: f.rows, columns: next };
    this.fold.set(out);
    this.foldChange.emit(out);
  }

  /** Open cards in queue order: the first cannot move earlier, the last cannot move later. */
  private readonly openOrder = computed(() => {
    // B-117: the text list stands in its own order, whatever the layout behind it.
    if (this.display() === 'text')
      return this.orderedRows()
        .filter((r) => r.node.state !== 'done')
        .map((r) => r.node.id);
    return this.graph().heads.size
      ? this.stepOrder()
          .filter((n) => n.state !== 'done')
          .map((n) => n.id)
      : [...this.layout().nodes]
          .filter((p) => p.node.state !== 'done')
          .sort((a, b) => a.index - b.index)
          .map((p) => p.node.id);
  });

  protected canMove(id: string, direction: 'earlier' | 'later'): boolean {
    const order = this.openOrder();
    return direction === 'earlier' ? order[0] !== id : order.at(-1) !== id;
  }

  /** A Kanban column's head in the host's words; other columns show their key. */
  protected columnWord(column: string): string {
    if (this.matrixColumnsBy() !== 'kanban') return column;
    const w = this.words();
    const byColumn: Record<WorkGraphKanbanColumn, string> = {
      'in-progress': w.inProgress,
      'in-pr': w.inPr,
      'to-verify': w.toVerify,
      planned: w.planned,
      done: w.done,
    };
    return byColumn[column as WorkGraphKanbanColumn] ?? column;
  }

  /** The steps of a matrix row or column. */
  protected headNodes(kind: 'row' | 'column', key: string): readonly WorkGraphNode[] {
    return this.matrix().rows.flatMap((row) =>
      row.cells
        .filter((c) => (kind === 'row' ? row.key === key : c.column === key))
        .flatMap((c) => c.nodes),
    );
  }

  /** How many cards a folded row or column holds. */
  protected foldCount(kind: 'row' | 'column', key: string): number {
    return this.headNodes(kind, key).length;
  }

  /** F-017-T24: the project, then the area, the drilled treemap has opened. */
  protected readonly treemapPath = signal<readonly string[]>([]);
  protected readonly treemapCrumbs = computed(() => [
    this.words().treemapAll,
    ...this.treemapPath(),
  ]);
  protected readonly treemapLevel = computed(() =>
    this.treemapDrill()
      ? layoutTreemapLevel(this.nodes(), this.treemapPath(), 600, 320, {
          colorBy: this.treemapColorBy(),
          sizeBy: this.treemapSizeBy(),
          other: this.words().treemapOther,
          head: TREEMAP_HEAD,
        })
      : {
          groups: null,
          rects: layoutTreemap(this.nodes(), 600, 320, {
            colorBy: this.treemapColorBy(),
            sizeBy: this.treemapSizeBy(),
          }),
        },
  );
  protected readonly legend = computed(() =>
    workGraphColorLegend(
      this.nodes(),
      this.treemapColorBy() === 'project'
        ? 'project'
        : this.treemapColorBy() === 'category'
          ? 'category'
          : 'area',
    ),
  );
  private readonly treeGroups = computed(() =>
    groupTreeRows(layoutTreeRows(this.nodes(), this.edges(), this.goalId())),
  );
  /** F-017-T35: the Tree's group rows and step rows in one list, so a row keeps its element when it changes group. */
  protected readonly treeItems = computed(() => {
    const named = this.treeGroups().filter((g) => g.group !== null);
    return this.treeGroups().flatMap((g) => [
      ...(g.group === null
        ? []
        : [
            {
              key: treeGroupKey(g.group),
              group: g.group,
              count: g.rows.length,
              first: g === named[0],
              last: g === named.at(-1),
              row: null,
            },
          ]),
      ...g.rows.map((row) => ({
        key: treeRowKey(row.node.id),
        group: g.group,
        count: 0,
        first: false,
        last: false,
        row,
      })),
    ]);
  });

  protected readonly dragHelpId = `bx-wg-drag-${nextDragHelp++}`;
  protected readonly dragStatus = signal('');
  protected readonly drag = new WorkGraphRowDrag(
    this.treeGroups,
    (word, id, place) => this.dragStatus.set(this.dragWords(word, id, place)),
    (move) => {
      this.keepFocus();
      this.rowMove.emit(move);
    },
  );

  private dragWords(word: WorkGraphRowWord, id: string, place: WorkGraphRowPlace): string {
    const name = (of: string) => this.nodes().find((n) => n.id === of)?.shortName ?? of;
    const values: Record<string, string> = {
      item: name(id),
      before: name(place.before ?? ''),
      group: place.group ?? this.label(),
    };
    return this.words()[word].replace(/\{(item|before|group)\}/g, (_, key: string) => values[key]!);
  }

  protected moveGroup(group: string, direction: 'earlier' | 'later'): void {
    this.keepFocus();
    this.groupMove.emit({ group, direction });
  }

  /** The focused control of a tree item that is about to move: the browser drops its focus when the element moves. */
  private refocus: HTMLElement | null = null;
  private keepFocus(): void {
    const active = this.host.ownerDocument.activeElement;
    this.refocus = this.host.contains(active) ? (active as HTMLElement) : null;
  }

  protected toneVar(slot: WorkGraphColorSlot | WorkGraphAreaColor | null): string | null {
    return slot ? `var(--bx-${slot})` : null;
  }

  protected readonly resolvedAreaOrder = computed(() =>
    this.areaOrder().length
      ? this.areaOrder()
      : workGraphAreaLegend(this.nodes()).map((i) => i.area),
  );

  protected areaStyle(node: WorkGraphNode): WorkGraphAreaStyle | null {
    if (!node.area) return null;
    return workGraphAreaStyle(node.area, this.resolvedAreaOrder());
  }
  protected readonly hovered = signal<string | null>(null);
  /** The part of the stage on screen, in stage pixels; null until measured. */
  private readonly onScreen = signal<{
    top: number;
    left: number;
    bottom: number;
    right: number;
  } | null>(null);
  protected readonly view = computed(() => {
    const l = this.layout();
    const w = this.onScreen() ?? { top: 0, left: 0, bottom: 800, right: l.width };
    const x = Math.max(0, w.left - VIEW_MARGIN);
    const y = Math.max(0, w.top - VIEW_MARGIN);
    return {
      x,
      y,
      width: Math.max(0, Math.min(l.width, w.right + VIEW_MARGIN) - x),
      height: Math.max(0, Math.min(l.height, w.bottom + VIEW_MARGIN) - y),
    };
  });
  private readonly visibleLines = computed(() => {
    const v = this.view();
    return this.layout().edges.filter(
      (e) =>
        e.box.x <= v.x + v.width &&
        e.box.x + e.box.width >= v.x &&
        e.box.y <= v.y + v.height &&
        e.box.y + e.box.height >= v.y,
    );
  });
  private readonly raised = computed(() =>
    this.lines() === 'under' ? this.visibleLines().filter((e) => this.isLit(e.edge)) : [],
  );
  protected readonly raisedLines = computed(() => this.raised().map((e) => this.drawnLine(e)));
  protected readonly lowLines = computed(() => {
    const raised = new Set(this.raised());
    return this.visibleLines()
      .filter((e) => !raised.has(e))
      .map((e) => this.drawnLine(e));
  });

  private readonly visibleNodeIds = computed<readonly string[]>(() => {
    const w = this.onScreen();
    if (!w) return [];
    return this.layout()
      .nodes.filter(
        (p) =>
          p.x <= w.right && p.x + p.width >= w.left && p.y <= w.bottom && p.y + p.height >= w.top,
      )
      .map((p) => p.node.id)
      .filter((id) => !this.graph().heads.has(id));
  });
  private lastVisibleKey: string | null = null;

  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private leaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    const host = this.host;
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      this.pressEnd();
      this.cancelLeave();
    });
    // F-017-T35: a moved tree item gets back the focus the browser dropped; a focus the reader took elsewhere stays.
    afterRenderEffect(() => {
      if (this.layoutMode() !== 'tree') return;
      this.treeItems();
      const { activeElement, body } = host.ownerDocument;
      if (activeElement === null || activeElement === body) this.refocus?.focus();
      this.refocus = null;
    });
    // F-098: a line that is gone is no longer selected.
    effect(() => {
      const lines = new Set(this.graph().edges.map((e) => `${e.from}->${e.to}`));
      untracked(() => this.lineSelected.keep((id) => lines.has(id)));
    });
    effect(() => {
      if (!this.onScreen()) return;
      const ids = this.visibleNodeIds();
      const key = ids.join('\0');
      if (key === this.lastVisibleKey) return;
      this.lastVisibleKey = key;
      this.visibleNodes.emit(ids);
    });
    afterNextRender(() => {
      const measure = () => {
        const stage = host.querySelector('.bx-wg-stage');
        if (!stage) return;
        const r = stage.getBoundingClientRect();
        this.onScreen.set({
          top: -r.top,
          left: -r.left,
          bottom: window.innerHeight - r.top,
          right: window.innerWidth - r.left,
        });
      };
      let frame = 0;
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(() => ((frame = 0), measure()));
      };
      window.addEventListener('scroll', schedule, { capture: true, passive: true });
      window.addEventListener('resize', schedule);
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', schedule, { capture: true });
        window.removeEventListener('resize', schedule);
        cancelAnimationFrame(frame);
      });
      const fit = () => {
        this.columns.set(workGraphColumns(host.clientWidth));
        schedule();
      };
      fit();
      // B-072: the graph can move with no scroll (content above it grows or shrinks); seeing it cross the screen's
      // edge measures again, so its lines are drawn where it now is.
      if (typeof IntersectionObserver !== 'undefined') {
        const seen = new IntersectionObserver(schedule, { threshold: [0, 0.25, 0.5, 0.75, 1] });
        seen.observe(host);
        destroyRef.onDestroy(() => seen.disconnect());
      }
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(fit);
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
  protected readonly allProblems = computed(() => {
    const out = [...this.problems()];
    const cyc = this.graph().heads.size
      ? workGraphCycle(this.nodes(), this.edges())
      : this.layout().cycle;
    if (cyc) out.push({ kind: 'cycle', message: `${this.words().cycle}: ${cyc.join(' -> ')}` });
    return out;
  });

  protected readonly orderedRows = computed(() => layoutListRows(this.nodes(), this.edges()));

  protected setLayoutMode(ev: Event): void {
    const val = (ev.target as HTMLSelectElement).value as WorkGraphLayoutMode;
    this.layoutMode.set(val);
  }

  protected adjustZoom(delta: number): void {
    const next = Math.min(2, Math.max(0.5, Math.round((this.zoom() + delta) * 100) / 100));
    this.zoom.set(next);
  }

  /** The focused card's chain: what it needs (upstream) and what waits on it (downstream), from the kept focus or hover. */
  protected readonly roles = computed(() => {
    const roles = new Map<string, WorkGraphRole>();
    const kept = this.focus() ?? this.hovered();
    if (!kept) return roles;
    const { edges, headOf } = this.graph();
    const focus = headOf.get(kept) ?? kept;
    roles.set(focus, 'focus');
    for (const [role, from, to] of [
      ['needs', 'to', 'from'],
      ['waits', 'from', 'to'],
    ] as const) {
      const queue = [focus];
      for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
        for (const e of edges) {
          if (e[from] === id && !roles.has(e[to])) {
            roles.set(e[to], role);
            queue.push(e[to]);
          }
        }
      }
    }
    return roles;
  });

  /** A click on the empty stage (not on a card or a line) lets the kept focus go; the click that ends a lasso does not. */
  protected releaseFocus(ev: MouseEvent): void {
    if (this.lassoed) {
      this.lassoed = false;
      return;
    }
    if (ev.target === ev.currentTarget) this.focus.set(null);
  }

  /** Whether the press that starts a card click selects instead: Ctrl, Cmd or Shift. */
  protected modified = false;
  private lassoed = false;
  /** The rubber band, in stage pixels, from where the press started to where the pointer is. */
  protected readonly lasso = signal<{ x0: number; y0: number; x1: number; y1: number } | null>(
    null,
  );
  protected readonly lassoBox = computed(() => {
    const l = this.lasso();
    if (!l || Math.max(Math.abs(l.x1 - l.x0), Math.abs(l.y1 - l.y0)) < LASSO_MIN_DRAG) return null;
    return {
      x: Math.min(l.x0, l.x1),
      y: Math.min(l.y0, l.y1),
      width: Math.abs(l.x1 - l.x0),
      height: Math.abs(l.y1 - l.y0),
    };
  });

  /** F-017-T26: a touch held on a card, until it asks for the card's menu. */
  private press: { id: number; x: number; y: number; timer: ReturnType<typeof setTimeout> } | null =
    null;
  /** A long press asked for the menu: the browser's own contextmenu that may follow does not ask again. */
  private pressed = false;

  protected pressStart(ev: PointerEvent, id: string): void {
    this.pressEnd();
    this.pressed = false;
    if (!this.menuOf(id) || ev.pointerType !== 'touch') return;
    const timer = setTimeout(() => {
      this.press = null;
      this.pressed = true;
      this.menuRequest.emit(id);
    }, LONG_PRESS_MS);
    this.press = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, timer };
  }

  protected pressMove(ev: PointerEvent): void {
    const p = this.press;
    if (p?.id === ev.pointerId && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) > LONG_PRESS_SLOP)
      this.pressEnd();
  }

  protected pressEnd(): void {
    if (this.press) clearTimeout(this.press.timer);
    this.press = null;
  }

  /** F-017-T26: a right click (or the browser's long press) asks for the card's menu when the menu is on. */
  protected contextMenu(ev: MouseEvent, id: string): void {
    if (!this.menuOf(id)) return;
    ev.preventDefault();
    this.pressEnd();
    if (this.pressed) {
      this.pressed = false;
      return;
    }
    this.menuRequest.emit(id);
  }

  protected hasModifier(ev: MouseEvent): boolean {
    return ev.ctrlKey || ev.metaKey || ev.shiftKey;
  }

  /** A click on a card keeps it in focus; with Ctrl or Cmd it toggles the card, with Shift it asks for the range. */
  protected cardClick(ev: MouseEvent, id: string): void {
    const modified = this.modified || this.hasModifier(ev);
    this.modified = false;
    const target = ev.target as Element | null;
    if (!modified || target?.closest('.bx-sc-check, .bx-sc-more')) {
      this.focus.set(id);
      return;
    }
    if (this.pickable(id)) this.selectionToggle.emit({ id, range: ev.shiftKey });
  }

  /** The stage point under the pointer, in layout pixels whatever the zoom. */
  private stagePoint(ev: PointerEvent): { x: number; y: number } {
    const stage = ev.currentTarget as HTMLElement;
    const r = stage.getBoundingClientRect();
    const scale = r.width > 0 ? this.layout().width / r.width : 1;
    return { x: (ev.clientX - r.left) * scale, y: (ev.clientY - r.top) * scale };
  }

  /** A mouse or pen press on the empty stage starts a lasso; touch keeps panning the view. */
  protected lassoStart(ev: PointerEvent): void {
    if (ev.target !== ev.currentTarget || ev.button !== 0 || ev.pointerType === 'touch') return;
    const p = this.stagePoint(ev);
    this.lasso.set({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
    (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
  }

  protected lassoMove(ev: PointerEvent): void {
    const l = this.lasso();
    if (!l) return;
    const p = this.stagePoint(ev);
    this.lasso.set({ ...l, x1: p.x, y1: p.y });
  }

  protected lassoEnd(ev: PointerEvent): void {
    if (!this.lasso()) return;
    const box = this.lassoBox();
    this.lasso.set(null);
    if (!box) return;
    this.lassoed = true;
    const ids = this.layout()
      .nodes.filter(
        (p) =>
          p.x < box.x + box.width &&
          p.x + p.width > box.x &&
          p.y < box.y + box.height &&
          p.y + p.height > box.y &&
          p.node.selectable !== false,
      )
      .map((p) => p.node.id)
      .filter((id) => !this.graph().heads.has(id));
    this.lassoSelect.emit({ ids, add: ev.shiftKey });
  }

  protected cardHighlight(id: string): WorkGraphHighlight | null {
    return this.highlight()[id] ?? (this.roles().size && !this.roles().has(id) ? 'dim' : null);
  }

  protected roleWord(id: string): string | null {
    const role = this.roles().get(id);
    return role === 'needs' || role === 'waits' ? this.words()[role] : null;
  }

  /** A line in the chain takes the role of its far end: `needs` toward the focus, `waits` away from it. */
  protected lineRole(e: WorkGraphEdge): 'needs' | 'waits' | null {
    const roles = this.roles();
    const from = roles.get(e.from);
    const to = roles.get(e.to);
    if (from === 'needs' && (to === 'needs' || to === 'focus')) return 'needs';
    if (to === 'waits' && (from === 'waits' || from === 'focus')) return 'waits';
    return null;
  }

  /** F-098: the line the reader selected. */
  private readonly lineSelected = lineSelection(this.host);

  /** A line is lit when it or one of its cards is selected, hovered or focused, or it is in the focused chain. */
  protected isLit(e: WorkGraphEdge): boolean {
    const h = this.hovered();
    return (
      e.from === h ||
      e.to === h ||
      this.isSelected(e.from) ||
      this.isSelected(e.to) ||
      this.lineSelected.has(`${e.from}->${e.to}`) ||
      this.lineRole(e) !== null
    );
  }
  protected enter(id: string | null): void {
    this.cancelLeave();
    this.hovered.set(id);
    this.nodeFocus.emit(id);
  }

  /** B-022-T01: the pointer left a card; the highlight stays for a moment so crossing the gap does not flash. */
  protected leave(): void {
    this.cancelLeave();
    this.leaveTimer = setTimeout(() => {
      this.leaveTimer = null;
      this.enter(null);
    }, HOVER_GRACE_MS);
  }

  private cancelLeave(): void {
    if (this.leaveTimer !== null) clearTimeout(this.leaveTimer);
    this.leaveTimer = null;
  }

  /** Moves focus to a card's title (or its row/tile button) in the active layout. */
  focusNode(id: string): void {
    const escaped = CSS.escape(id);
    const mode = this.layoutMode();
    const target = this.host.querySelector<HTMLElement>(
      this.display() === 'draw' && (mode === 'queue' || mode === 'situation' || mode === 'matrix')
        ? `:is(.bx-wg-node, .bx-wg-cell-item)[data-node-id="${escaped}"] :is(.bx-wg-title, .bx-wg-fold-head)`
        : `[data-node-id="${escaped}"] button`,
    );
    target?.focus();
  }

  /** Brings a step's card, tile or row into view and focuses it; a step in a folded area, its area's head. */
  scrollTo(step: string): void {
    const id = (this.display() === 'draw' && this.graph().headOf.get(step)) || step;
    const el = this.host.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(id)}"]`);
    if (!el) return;
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
    }
    this.focusNode(id);
  }

  private readonly nodesById = computed(() => new Map(this.graph().nodes.map((n) => [n.id, n])));

  /** F-017-T27: a node's name in move and line names: the host's short name, else its id. */
  protected nameOf(node: WorkGraphNode): string {
    return node.shortName ?? node.id;
  }

  /** B-040: a laid-out edge as the shared dependency-line part draws it. */
  private drawnLine(e: { edge: WorkGraphEdge; path: string; critical: boolean }): DependencyLine {
    const byId = this.nodesById();
    return {
      from: e.edge.from,
      to: e.edge.to,
      fromName: byId.get(e.edge.from)?.shortName,
      toName: byId.get(e.edge.to)?.shortName,
      dashed: !!e.edge.kind && this.dashedKinds().includes(e.edge.kind),
      d: e.path,
      role: this.lineRole(e.edge),
      lit: this.isLit(e.edge),
      selected: this.lineSelected.has(`${e.edge.from}->${e.edge.to}`),
      critical: e.critical,
      kind: e.edge.kind ?? null,
      tone: e.edge.tone ?? null,
      // A line to a folded area stands for several steps: it selects nothing, and no head id leaves the graph.
      plain: this.graph().heads.has(e.edge.from) || this.graph().heads.has(e.edge.to),
    };
  }
  protected stepCard(node: WorkGraphNode, index: number): StepCardItem {
    return {
      id: node.id,
      title: node.label,
      rank: index + 1,
      projectMark: node.projectIcon,
      projectLabel: node.project,
      area: node.area,
      areaStyle: this.areaStyle(node),
      state: node.state,
      meta: this.meta(node),
      queue: node.queue,
      roleWord: this.roleWord(node.id) ?? undefined,
      critical: node.critical,
      categoryIcon: node.categoryIcon,
      categoryLabel: node.categoryLabel,
      waiting: node.waiting,
      tooltip: node.tooltip,
    };
  }

  /** B-021-T01: a list or tree row's card: the step card item with its state in words and the hours and slack. */
  protected listCard(node: WorkGraphNode): StepCardItem {
    const stateWord = this.stateWord(node.state);
    const meta = this.meta(node)
      .split(' · ')
      .filter((part) => part !== stateWord)
      .join(' · ');
    return { ...this.stepCard(node, 0), rank: undefined, stateWord, meta: meta || undefined };
  }

  /** B-021-T01: the project's and the area's names, the words a row card leaves to its colour and mark. */
  protected rowNames(node: WorkGraphNode): string {
    return [node.project, node.area].filter(Boolean).join(' · ');
  }

  protected treemapCard(node: WorkGraphNode, tone: WorkGraphColorSlot | null): StepCardItem {
    const stepTone =
      tone === 'accent' || tone === 'ok' || tone === 'warn' || tone === 'danger' ? tone : undefined;
    const areaSlot =
      tone === 'series-blue' ||
      tone === 'series-green' ||
      tone === 'series-orange' ||
      tone === 'info'
        ? tone
        : null;
    return {
      id: node.id,
      title: node.label,
      projectMark: node.projectIcon,
      projectLabel: node.project,
      area: node.area,
      tooltip: node.tooltip,
      ...(this.treemapColorBy() === 'category'
        ? { categoryIcon: node.categoryIcon, categoryLabel: node.categoryLabel }
        : {}),
      tone: stepTone,
      areaStyle: areaSlot
        ? { area: node.area ?? node.project ?? '', colorSlot: areaSlot, pattern: 'solid' }
        : undefined,
    };
  }

  protected isSelected(id: string): boolean {
    return this.selectedIds().includes(id);
  }

  /** F-017-T32: the card's place in `selectedIds` when `pickOrder` is on, else null. */
  protected pickNumber(id: string): number | null {
    if (!this.pickOrder()) return null;
    const at = this.selectedIds().indexOf(id);
    return at < 0 ? null : at + 1;
  }

  /** F-017-T32: the graph's menu is on and the node has not turned its own off. */
  protected hasMenu(node: WorkGraphNode): boolean {
    return this.menu() && node.menu !== false;
  }

  /** F-017-T32: false for a card whose node leaves its checkbox out: no click and no lasso picks it. */
  private pickable(id: string): boolean {
    return this.nodes().find((n) => n.id === id)?.selectable !== false;
  }

  private menuOf(id: string): boolean {
    const node = this.nodes().find((n) => n.id === id);
    return !!node && this.hasMenu(node);
  }

  protected toggle(ev: MouseEvent, id: string): void {
    this.selectionToggle.emit({ id, range: ev.shiftKey });
  }

  /** The Menu key or Shift+F10 on a card asks for its menu; true when it did. */
  protected menuKey(ev: KeyboardEvent, id: string): boolean {
    if (ev.key !== 'ContextMenu' && !(ev.key === 'F10' && ev.shiftKey)) return false;
    if (this.nodes().some((n) => n.id === id && n.menu === false)) return false;
    ev.preventDefault();
    this.menuRequest.emit(id);
    return true;
  }

  protected onKey(ev: KeyboardEvent, idx: number, id: string): void {
    if (!this.menuKey(ev, id)) this.arrowKey(ev, idx);
  }

  protected arrowKey(ev: KeyboardEvent, idx: number): void {
    const nodes = this.layout().nodes;
    const cols = this.layout().columns;
    const delta =
      ev.key === 'ArrowRight'
        ? 1
        : ev.key === 'ArrowLeft'
          ? -1
          : ev.key === 'ArrowDown'
            ? cols
            : ev.key === 'ArrowUp'
              ? -cols
              : 0;
    if (!delta) return;
    ev.preventDefault();
    const nextIdx = Math.min(nodes.length - 1, Math.max(0, idx + delta));
    const nextId = nodes[nextIdx]?.node.id;
    if (!nextId) return;
    const stage = (ev.currentTarget as Element | null)?.closest('.bx-wg-stage');
    stage
      ?.querySelector<HTMLButtonElement>(
        `[data-node-id="${CSS.escape(nextId)}"] :is(.bx-wg-title, .bx-wg-fold-head)`,
      )
      ?.focus();
  }

  protected stateWord(state: WorkGraphNode['state']): string {
    return this.words()[state];
  }

  protected meta(n: WorkGraphNode): string {
    const w = this.words();
    const hrs =
      n.state === 'done'
        ? n.actualHours !== null
          ? `${n.actualHours}${w.hours}`
          : w.done
        : n.remainingHours !== null
          ? `${n.remainingHours}${w.hours}`
          : w.unknownHours;
    const state = this.stateWord(n.state);
    const slack = n.critical
      ? w.critical
      : n.slack !== null
        ? `+${n.slack}${w.hours} ${w.slack}`
        : null;
    // F-017-T27: an unknown slack adds nothing, and no word is said twice ("done · done" is "done").
    return [state, hrs, slack].filter((p, i, all) => p && all.indexOf(p) === i).join(' · ');
  }
}
