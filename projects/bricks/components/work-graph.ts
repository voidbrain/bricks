import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  type TemplateRef,
} from '@angular/core';
import {
  layoutFixedMap,
  layoutFreePlacement,
  layoutListRows,
  layoutMatrix,
  layoutSituationTree,
  layoutTreeRows,
  layoutTreemap,
  layoutWorkGraph,
  workGraphAreaLegend,
  workGraphAreaStyle,
  workGraphColorLegend,
  workGraphColumns,
  type WorkGraphAreaColor,
  type WorkGraphAreaStyle,
  type WorkGraphColorSlot,
  type WorkGraphEdge,
  type WorkGraphLayoutMode,
  type WorkGraphLineMode,
  type WorkGraphLineShape,
  type WorkGraphMatrixColumnBy,
  type WorkGraphMatrixRowBy,
  type WorkGraphNode,
  type WorkGraphProblem,
  type WorkGraphTreemapColorBy,
} from './work-graph-layout';

import { BxIcon } from './icon';

export * from './work-graph-layout';

/** Every word the work graph shows or speaks; pass the ones to translate through `labels`. */
export interface WorkGraphLabels {
  graph: string;
  textList: string;
  /** After the graph's label, naming the Graph / Text list group. */
  view: string;
  select: string;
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
}

const ENGLISH: WorkGraphLabels = {
  graph: 'Graph',
  textList: 'Text list',
  view: 'view',
  select: 'Select',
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
};

/** A card's or line's place in the focused card's chain. */
export type WorkGraphRole = 'focus' | 'needs' | 'waits';

/** A consumer's mark on a card: part of the focused card's lineage, or dimmed (by a border, never by fading). */
export type WorkGraphHighlight = 'lineage' | 'dim';

let nextId = 0;
/** Lines are drawn for what is on screen plus this margin, never for the whole graph. */
const VIEW_MARGIN = 400;

/**
 * F-017-T03, reworked in F-017-T04: tokened, keyboard-accessible work graph. Cards flow in queue order (rank), left
 * to right then down (one column when narrow), with plain-SVG dependency lines, the critical path, slack, a text
 * list by toggle, empty & problems states, and an optional custom `nodeTemplate` skin hook.
 */
@Component({
  selector: 'bx-work-graph',
  imports: [NgTemplateOutlet, BxIcon],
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
              [class.active]="display() === 'draw'"
              [attr.aria-pressed]="display() === 'draw'"
              data-testid="bx-wg-view-draw"
              (click)="display.set('draw')"
            >
              {{ words().graph }}
            </button>
            <button
              type="button"
              class="bx-wg-btn"
              [class.active]="display() === 'text'"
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
              (keydown.escape)="focus.set(null)"
              role="group"
              [attr.aria-label]="label()"
              [style.width.px]="layout().width"
              [style.height.px]="layout().height"
              [style.zoom]="zoom() !== 1 ? zoom() : null"
            >
              <ng-container
                [ngTemplateOutlet]="lineLayer"
                [ngTemplateOutletContext]="{ $implicit: lowLines(), defs: true }"
              />

              @for (p of layout().nodes; track p.node.id; let idx = $index) {
                <div
                  class="bx-wg-node"
                  part="node"
                  role="group"
                  [attr.aria-label]="p.node.id + ' ' + p.node.label"
                  [class.critical]="p.node.critical"
                  [class.selected]="isSelected(p.node.id)"
                  [attr.data-node-id]="p.node.id"
                  [attr.data-kind]="p.node.kind ?? null"
                  [attr.data-state]="p.node.state"
                  [attr.data-highlight]="cardHighlight(p.node.id)"
                  [attr.data-role]="roles().get(p.node.id) ?? null"
                  (click)="focus.set(p.node.id)"
                  [style.left.px]="p.x"
                  [style.top.px]="p.y"
                  [style.width.px]="p.width"
                  [style.height.px]="p.height"
                  (pointerenter)="enter(p.node.id)"
                  (pointerleave)="enter(null)"
                  (focusin)="enter(p.node.id)"
                  (focusout)="enter(null)"
                >
                  @if (areaStyle(p.node); as az) {
                    <span
                      class="bx-wg-area-zone"
                      [attr.data-area-pattern]="az.pattern"
                      [style.--bx-area-bg]="toneVar(az.colorSlot)"
                      [attr.title]="p.node.project || az.area"
                      [attr.aria-label]="(p.node.project ? p.node.project + ' · ' : '') + az.area"
                      role="img"
                    >
                      @if (p.node.projectIcon) {
                        <span aria-hidden="true">{{ p.node.projectIcon }}</span>
                      }
                    </span>
                  }
                  @if (handleTemplate() || selectable() || menu()) {
                    <span class="bx-wg-bar">
                      @if (handleTemplate(); as handle) {
                        <ng-container
                          [ngTemplateOutlet]="handle"
                          [ngTemplateOutletContext]="{ $implicit: p.node }"
                        />
                      }
                      @if (selectable()) {
                        <input
                          type="checkbox"
                          class="bx-wg-check"
                          [checked]="isSelected(p.node.id)"
                          [attr.aria-label]="words().select + ' ' + p.node.id + ' ' + p.node.label"
                          (click)="toggle($event, p.node.id)"
                        />
                      }
                      @if (menu()) {
                        <button
                          type="button"
                          class="bx-wg-more"
                          aria-haspopup="menu"
                          [attr.aria-label]="
                            words().moreActionsFor + ' ' + p.node.id + ' ' + p.node.label
                          "
                          (click)="menuRequest.emit(p.node.id)"
                        >
                          <bx-icon name="more" />
                        </button>
                      }
                    </span>
                  }
                  <button
                    type="button"
                    class="bx-wg-title"
                    (click)="nodeOpen.emit(p.node.id)"
                    (keydown)="onKey($event, idx, p.node.id)"
                  >
                    @if (nodeTemplate(); as tpl) {
                      <ng-container
                        [ngTemplateOutlet]="tpl"
                        [ngTemplateOutletContext]="{
                          $implicit: p.node,
                          selected: isSelected(p.node.id),
                        }"
                      />
                    } @else {
                      <span class="bx-wg-node-id"
                        ><span class="bx-wg-rank">{{ p.index + 1 }}</span> {{ p.node.id }}
                        @if (p.node.queue) {
                          <span class="bx-wg-queue">{{ p.node.queue }}</span>
                        }</span
                      >
                      <span class="bx-wg-node-label">{{ p.node.label }}</span>
                    }
                  </button>
                  <span class="bx-wg-node-meta">
                    <svg
                      class="bx-wg-glyph"
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      focusable="false"
                      [attr.data-glyph]="p.node.state"
                    >
                      @switch (p.node.state) {
                        @case ('done') {
                          <rect x="1" y="1" width="14" height="14" rx="1" />
                          <path d="M 4 8 L 7 11 L 12 5" />
                        }
                        @case ('available') {
                          <polygon points="8,1 15,8 8,15 1,8" />
                        }
                        @case ('locked') {
                          <rect x="2" y="6" width="12" height="9" rx="1" />
                          <path d="M 5 6 V 4 A 3 3 0 0 1 11 4 V 6" />
                        }
                        @default {
                          <polygon points="8,1 15,14 1,14" />
                          <path d="M 8 5 V 10" />
                        }
                      }
                    </svg>
                    @if (roleWord(p.node.id); as word) {
                      <span class="bx-wg-role">{{ word }}</span>
                    }
                    {{ meta(p.node) }}
                  </span>
                </div>
              }
              @if (raisedLines().length) {
                <ng-container
                  [ngTemplateOutlet]="lineLayer"
                  [ngTemplateOutletContext]="{ $implicit: raisedLines(), defs: false }"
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
                    <th scope="col">{{ col }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of matrix().rows; track row.key) {
                  <tr>
                    <th scope="row">{{ row.key }}</th>
                    @for (cell of row.cells; track cell.column) {
                      <td>
                        @for (n of cell.nodes; track n.id) {
                          <div class="bx-wg-cell-item" [attr.data-node-id]="n.id">
                            <button type="button" class="bx-wg-title" (click)="nodeOpen.emit(n.id)">
                              <span class="bx-wg-node-id">{{ n.id }}</span>
                              <span class="bx-wg-node-label">{{ n.label }}</span>
                            </button>
                          </div>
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
            <div class="bx-wg-tm" role="group" [attr.aria-label]="label()">
              @for (r of treemap(); track r.node.id) {
                <div
                  class="bx-wg-tm-tile"
                  [attr.data-node-id]="r.node.id"
                  [attr.data-tone]="r.tone"
                  [attr.data-project-tone]="r.projectTone"
                  [style.--bx-wg-tone]="toneVar(r.tone)"
                  [style.left.%]="(r.x / 600) * 100"
                  [style.top.%]="(r.y / 320) * 100"
                  [style.width.%]="(r.width / 600) * 100"
                  [style.height.%]="(r.height / 320) * 100"
                >
                  <button type="button" class="bx-wg-title" (click)="nodeOpen.emit(r.node.id)">
                    <span class="bx-wg-node-id">{{ r.node.id }}</span>
                    <span class="bx-wg-node-label">{{ r.node.label }}</span>
                  </button>
                </div>
              }
            </div>
          </div>
        } @else if (display() === 'draw' && layoutMode() === 'tree') {
          <ul class="bx-wg-list shown" data-testid="bx-wg-tree" [attr.aria-label]="label()">
            @for (row of treeRows(); track row.node.id) {
              <li
                class="bx-wg-row"
                [attr.data-node-id]="row.node.id"
                [style.margin-inline-start.px]="row.depth * 20"
              >
                <button type="button" class="bx-wg-row-btn" (click)="nodeOpen.emit(row.node.id)">
                  <span class="bx-wg-row-head">
                    <strong>{{ row.node.id }}</strong>
                    <span class="bx-wg-pill">{{ stateWord(row.node.state) }}</span>
                  </span>
                  <span class="bx-wg-row-title">{{ row.node.label }}</span>
                </button>
              </li>
            }
          </ul>
        }

        <ul
          class="bx-wg-list"
          [class.shown]="display() === 'text' || layoutMode() === 'list'"
          data-testid="bx-wg-text-list"
        >
          @for (row of orderedRows(); track row.node.id) {
            <li
              class="bx-wg-row"
              [class.critical]="row.node.critical"
              [attr.data-node-id]="row.node.id"
            >
              <button type="button" class="bx-wg-row-btn" (click)="nodeOpen.emit(row.node.id)">
                <span class="bx-wg-row-head">
                  <span class="bx-wg-rank">{{ row.index + 1 }}</span>
                  <strong>{{ row.node.id }}</strong>
                  <span class="bx-wg-pill">{{ stateWord(row.node.state) }}</span>
                  @if (row.node.critical) {
                    <span class="bx-wg-pill crit">{{ words().critical }}</span>
                  }
                </span>
                <span class="bx-wg-row-title">{{ row.node.label }}</span>
                <span class="bx-wg-row-meta">
                  {{ meta(row.node) }}
                  @if (row.dependsOn.length) {
                    · {{ words().dependsOn }}: {{ row.dependsOn.join(', ') }}
                  }
                  @if (row.unlocks.length) {
                    · {{ words().unlocks }}: {{ row.unlocks.join(', ') }}
                  }
                </span>
              </button>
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
                <span>{{ item.label }}</span>
              </li>
            }
          </ul>
        }
      }
    </div>

    <ng-template #lineLayer let-lines let-defs="defs">
      <svg
        class="bx-wg-svg"
        [style.left.px]="view().x"
        [style.top.px]="view().y"
        [attr.width]="view().width"
        [attr.height]="view().height"
        [attr.viewBox]="view().x + ' ' + view().y + ' ' + view().width + ' ' + view().height"
      >
        @if (defs) {
          <defs>
            <marker
              [attr.id]="arrowId"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" class="bx-wg-arrow" />
            </marker>
            <marker
              [attr.id]="arrowCritId"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" class="bx-wg-arrow-crit" />
            </marker>
          </defs>
        }
        @for (e of lines; track e) {
          <g
            class="bx-wg-line"
            part="line"
            role="button"
            cursor="pointer"
            tabindex="0"
            [class.lit]="isLit(e.edge)"
            [attr.data-role]="lineRole(e.edge)"
            [attr.data-line]="e.edge.from + '->' + e.edge.to"
            [attr.data-edge-kind]="e.edge.kind ?? null"
            [attr.aria-label]="
              words().lineFrom + ' ' + e.edge.from + ' ' + words().lineTo + ' ' + e.edge.to
            "
            (click)="selectLine(e.edge)"
            (keydown.enter)="selectLine(e.edge)"
            (keydown.space)="$event.preventDefault(); selectLine(e.edge)"
          >
            <path
              class="bx-wg-hit"
              fill="none"
              stroke="transparent"
              stroke-width="12"
              pointer-events="stroke"
              [attr.d]="e.path"
            />
            <path
              class="bx-wg-edge"
              part="edge"
              [class.critical]="e.critical"
              [attr.d]="e.path"
              [attr.marker-end]="
                'url(#' + (e.critical || isLit(e.edge) ? arrowCritId : arrowId) + ')'
              "
            />
          </g>
        }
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
      display: flex;
      align-items: flex-end;
      justify-content: flex-start;
      border: var(--bx-line-width) solid var(--bx-border);
      border-inline-start: 4px solid var(--bx-wg-tone, var(--bx-border));
      background: color-mix(in srgb, var(--bx-wg-tone, transparent) 12%, var(--bx-surface-raised));
      padding: var(--bx-space-1);
      overflow: hidden;
    }
    .bx-wg-tm-tile .bx-wg-title {
      flex: 0 1 auto;
      background: color-mix(in srgb, var(--bx-surface) 88%, transparent);
      padding: 2px var(--bx-space-1);
      border-radius: var(--bx-radius-sm);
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
    .bx-wg-btn.active {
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
    .bx-wg-svg {
      position: absolute;
      pointer-events: none;
    }
    .bx-wg-line:is(.lit, :hover, :focus-visible) .bx-wg-edge {
      stroke: var(--bx-accent);
      stroke-width: 2.5;
    }
    .bx-wg-edge {
      fill: none;
      stroke: var(--bx-border);
      stroke-width: 1.5;
    }
    .bx-wg-edge.critical {
      stroke: var(--bx-accent);
      stroke-width: 3;
    }
    .bx-wg-arrow {
      fill: var(--bx-border);
    }
    .bx-wg-arrow-crit {
      fill: var(--bx-accent);
    }
    .bx-wg-node {
      position: absolute;
      box-sizing: border-box;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      align-content: start;
      gap: 2px;
      padding: var(--bx-space-1) var(--bx-space-2);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      border: 1.5px solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      transition: border-color var(--bx-duration-base) ease;
    }
    .bx-wg-node.critical {
      border-color: var(--bx-accent);
      border-width: 2.5px;
    }
    .bx-wg-line[data-role='waits'] .bx-wg-edge {
      stroke-dasharray: 6 3;
    }
    .bx-wg-role {
      flex: none;
      padding: 0 var(--bx-space-1);
      border: var(--bx-line-width) solid currentColor;
      border-radius: var(--bx-radius-sm);
      color: var(--bx-text);
    }
    [data-role='focus'] {
      box-shadow: 0 0 0 3px var(--bx-accent);
    }
    [data-role='waits'] {
      border-style: dashed;
    }
    [data-highlight='dim'] :is(.bx-wg-node-id, .bx-wg-node-label) {
      color: var(--bx-text-muted);
    }
    [data-highlight='dim'] .bx-wg-rank {
      background: none;
      color: var(--bx-text-muted);
    }
    [data-highlight='lineage'] {
      box-shadow: 0 0 0 2px var(--bx-accent);
    }
    [data-highlight='dim'] {
      border-style: dotted;
      background: var(--bx-surface-sunken);
    }
    .bx-wg-node.selected {
      outline: 3px solid var(--bx-accent);
      outline-offset: 2px;
    }
    .bx-wg-bar,
    .bx-wg-node-meta {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-wg-check,
    .bx-wg-more {
      min-inline-size: 24px;
      min-block-size: 24px;
      margin: 0;
    }
    .bx-wg-more {
      margin-inline-start: auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0 var(--bx-space-1);
      background: transparent;
      color: var(--bx-text);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      cursor: pointer;
    }
    .bx-wg-title {
      display: grid;
      padding: 0;
      text-align: left;
      background: transparent;
      color: var(--bx-text);
      border: 0;
      cursor: pointer;
    }
    .bx-wg-glyph {
      inline-size: 14px;
      block-size: 14px;
      flex: none;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.5;
    }
    .bx-wg-node[data-state='done'] {
      border-color: var(--bx-ok);
    }
    .bx-wg-node[data-state='blocked'] {
      border-color: var(--bx-warn);
      border-style: dashed;
    }
    .bx-wg-node-id,
    .bx-wg-node-label,
    .bx-wg-node-meta {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-wg-node-id {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-wg-node-label {
      font-size: var(--bx-font-size-sm);
    }
    .bx-wg-node-meta {
      color: var(--bx-text-muted);
    }
    .bx-wg-list {
      display: none;
      list-style: none;
      margin: 0;
      padding: 0;
      gap: var(--bx-space-2);
    }
    .bx-wg-list.shown {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }
    .bx-wg-row {
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
    }
    .bx-wg-row.critical {
      border-color: var(--bx-accent);
      border-width: 2px;
    }
    .bx-wg-row-btn {
      width: 100%;
      text-align: left;
      background: transparent;
      color: var(--bx-text);
      border: 0;
      padding: var(--bx-space-2) var(--bx-space-3);
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--bx-space-1);
      cursor: pointer;
    }
    .bx-wg-row-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1);
      font-size: var(--bx-font-size-xs);
    }
    .bx-wg-row-title {
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-wg-row-meta {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
      overflow-wrap: anywhere;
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
    .bx-wg-pill {
      padding: 1px var(--bx-space-1);
      border-radius: var(--bx-radius-sm);
      border: var(--bx-line-width) solid var(--bx-border);
      background: var(--bx-surface);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
    }
    .bx-wg-pill.crit {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
      border-color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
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
  /** A card's checkbox was pressed; `range` is true with Shift (add a range). */
  readonly selectionToggle = output<{ id: string; range: boolean }>();
  /** The ⋯ button, the Menu key or Shift+F10 asked for a card's menu. */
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
  /** Optional target step id for tree rows (shows prerequisites leading to this goal). */
  readonly goalId = input<string | null>(null);
  /** Show the layout and zoom controls alongside the view toggle in the sticky header. */
  readonly showControls = input(false);
  /** Stage zoom multiplier (0.5 to 2). */
  readonly zoom = model(1);
  /** How treemap boxes are coloured: project, area, or project-area (outer project, inner area). */
  readonly treemapColorBy = input<WorkGraphTreemapColorBy>('project-area');
  /** Show the area/project colour legend in non-treemap layouts too. */
  readonly showLegend = input(false);
  /** Caller's stable area order for 6×6 area colour/pattern assignment (F-017-T12). */
  readonly areaOrder = input<readonly string[]>([]);

  protected readonly words = computed<WorkGraphLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly display = signal<'draw' | 'text'>('draw');
  protected readonly arrowId = `bx-wg-arrow-${++nextId}`;
  protected readonly arrowCritId = `bx-wg-arrow-crit-${nextId}`;

  private readonly columns = signal(4);
  protected readonly layout = computed(() => {
    const mode = this.layoutMode();
    if (mode === 'fixed') return layoutFixedMap(this.nodes(), this.edges());
    if (mode === 'free') return layoutFreePlacement(this.nodes(), this.edges());
    return mode === 'situation'
      ? layoutSituationTree(this.nodes(), this.edges(), {
          lines: this.lines(),
          shape: this.lineShape(),
        })
      : layoutWorkGraph(this.nodes(), this.edges(), this.columns(), {
          lines: this.lines(),
          shape: this.lineShape(),
        });
  });
  protected readonly matrix = computed(() =>
    layoutMatrix(this.nodes(), {
      rowsBy: this.matrixRowsBy(),
      columnsBy: this.matrixColumnsBy(),
    }),
  );
  protected readonly treemap = computed(() =>
    layoutTreemap(this.nodes(), 600, 320, { colorBy: this.treemapColorBy() }),
  );
  protected readonly legend = computed(() =>
    workGraphColorLegend(this.nodes(), this.treemapColorBy() === 'project' ? 'project' : 'area'),
  );
  protected readonly treeRows = computed(() =>
    layoutTreeRows(this.nodes(), this.edges(), this.goalId()),
  );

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
  protected readonly raisedLines = computed(() =>
    this.lines() === 'under' ? this.visibleLines().filter((e) => this.isLit(e.edge)) : [],
  );
  protected readonly lowLines = computed(() => {
    const raised = new Set(this.raisedLines());
    return this.visibleLines().filter((e) => !raised.has(e));
  });

  private readonly visibleNodeIds = computed<readonly string[]>(() => {
    const w = this.onScreen();
    if (!w) return [];
    return this.layout()
      .nodes.filter(
        (p) =>
          p.x <= w.right && p.x + p.width >= w.left && p.y <= w.bottom && p.y + p.height >= w.top,
      )
      .map((p) => p.node.id);
  });
  private lastVisibleKey: string | null = null;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const host = this.host;
    const destroyRef = inject(DestroyRef);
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
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(fit);
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
  protected readonly allProblems = computed(() => {
    const out = [...this.problems()];
    const cyc = this.layout().cycle;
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
    const focus = this.focus() ?? this.hovered();
    if (!focus) return roles;
    roles.set(focus, 'focus');
    for (const [role, from, to] of [
      ['needs', 'to', 'from'],
      ['waits', 'from', 'to'],
    ] as const) {
      const queue = [focus];
      for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
        for (const e of this.edges()) {
          if (e[from] === id && !roles.has(e[to])) {
            roles.set(e[to], role);
            queue.push(e[to]);
          }
        }
      }
    }
    return roles;
  });

  /** A click on the empty stage (not on a card or a line) lets the kept focus go. */
  protected releaseFocus(ev: MouseEvent): void {
    if (ev.target === ev.currentTarget) this.focus.set(null);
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

  /** A line is lit when one of its cards is hovered, focused or selected, or it is in the focused chain. */
  protected isLit(e: WorkGraphEdge): boolean {
    const h = this.hovered();
    return (
      e.from === h ||
      e.to === h ||
      this.isSelected(e.from) ||
      this.isSelected(e.to) ||
      this.lineRole(e) !== null
    );
  }
  protected enter(id: string | null): void {
    this.hovered.set(id);
    this.nodeFocus.emit(id);
  }

  /** Moves focus to a card's title (or its row/tile button) in the active layout. */
  focusNode(id: string): void {
    const escaped = CSS.escape(id);
    const target = this.host.querySelector<HTMLElement>(
      this.display() === 'draw' &&
        (this.layoutMode() === 'queue' || this.layoutMode() === 'situation')
        ? `.bx-wg-node[data-node-id="${escaped}"] .bx-wg-title`
        : `[data-node-id="${escaped}"] button`,
    );
    target?.focus();
  }

  /** Brings a step's card, tile or row into view and focuses it. */
  scrollTo(id: string): void {
    const el = this.host.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(id)}"]`);
    if (!el) return;
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
    }
    this.focusNode(id);
  }

  protected selectLine(e: WorkGraphEdge): void {
    this.lineSelect.emit({ from: e.from, to: e.to });
  }
  protected isSelected(id: string): boolean {
    return this.selectedIds().includes(id);
  }

  protected toggle(ev: MouseEvent, id: string): void {
    this.selectionToggle.emit({ id, range: ev.shiftKey });
  }

  protected onKey(ev: KeyboardEvent, idx: number, id: string): void {
    if (ev.key === 'ContextMenu' || (ev.key === 'F10' && ev.shiftKey)) {
      ev.preventDefault();
      this.menuRequest.emit(id);
      return;
    }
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
      ?.querySelector<HTMLButtonElement>(`[data-node-id="${CSS.escape(nextId)}"] .bx-wg-title`)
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
        : state;
    return `${state} · ${hrs} · ${slack}`;
  }
}
