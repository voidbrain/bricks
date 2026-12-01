import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output, signal, type TemplateRef } from '@angular/core';
import {
  layoutWorkGraph,
  type WorkGraphEdge,
  type WorkGraphNode,
  type WorkGraphProblem,
} from './work-graph-layout';

export * from './work-graph-layout';

let nextId = 0;

/**
 * F-017-T03: tokened, keyboard-accessible plain-SVG work graph in swimlanes with critical path, slack, text list
 * fallback (on narrow widths and by toggle), empty & problems states, and optional custom `nodeTemplate` skin hook.
 */
@Component({
  selector: 'bx-work-graph',
  imports: [NgTemplateOutlet],
  template: `
    <div class="bx-wg">
      <div class="bx-wg-head">
        <span class="bx-wg-label">{{ label() }}</span>
        <div class="bx-wg-toggle" role="group" [attr.aria-label]="label() + ' view'">
          <button
            type="button"
            class="bx-wg-btn"
            [class.active]="display() === 'draw'"
            [attr.aria-pressed]="display() === 'draw'"
            data-testid="bx-wg-view-draw"
            (click)="display.set('draw')"
          >
            Graph
          </button>
          <button
            type="button"
            class="bx-wg-btn"
            [class.active]="display() === 'text'"
            [attr.aria-pressed]="display() === 'text'"
            data-testid="bx-wg-view-text"
            (click)="display.set('text')"
          >
            Text list
          </button>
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
        @if (display() === 'draw') {
          <div class="bx-wg-canvas" data-testid="bx-wg-canvas">
            <div
              class="bx-wg-stage"
              role="group"
              [attr.aria-label]="label()"
              [style.width.px]="layout().width"
              [style.height.px]="layout().height"
            >
              <svg
                class="bx-wg-svg"
                aria-hidden="true"
                [attr.width]="layout().width"
                [attr.height]="layout().height"
                [attr.viewBox]="'0 0 ' + layout().width + ' ' + layout().height"
              >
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

                @for (lane of layout().lanes; track lane.id) {
                  <rect
                    class="bx-wg-lane-bg"
                    part="lane"
                    x="4"
                    [attr.y]="lane.y"
                    [attr.width]="layout().width - 8"
                    [attr.height]="lane.height"
                    rx="6"
                  />
                }

                @for (e of layout().edges; track e.edge.from + '->' + e.edge.to) {
                  <path
                    class="bx-wg-edge"
                    part="edge"
                    [class.critical]="e.critical"
                    [attr.d]="e.path"
                    [attr.marker-end]="'url(#' + (e.critical ? arrowCritId : arrowId) + ')'"
                  />
                }
              </svg>

              @for (lane of layout().lanes; track lane.id) {
                <span
                  class="bx-wg-lane"
                  [attr.data-lane]="lane.id"
                  [style.left.px]="12"
                  [style.top.px]="lane.y + 8"
                >
                  {{ lane.label }}
                </span>
              }

              @for (p of layout().nodes; track p.node.id; let idx = $index) {
                <button
                  type="button"
                  class="bx-wg-node"
                  part="node"
                  [class.critical]="p.node.critical"
                  [class.selected]="selectedId() === p.node.id"
                  [attr.data-node-id]="p.node.id"
                  [attr.data-state]="p.node.state"
                  [style.left.px]="p.x"
                  [style.top.px]="p.y"
                  [style.width.px]="p.width"
                  [style.height.px]="p.height"
                  (click)="pick(p.node.id)"
                  (keydown)="onKey($event, idx)"
                >
                  @if (nodeTemplate(); as tpl) {
                    <ng-container
                      [ngTemplateOutlet]="tpl"
                      [ngTemplateOutletContext]="{
                        $implicit: p.node,
                        selected: selectedId() === p.node.id,
                      }"
                    />
                  } @else {
                    <span class="bx-wg-node-id">{{ p.node.id }}</span>
                    <span class="bx-wg-node-label">{{ p.node.label }}</span>
                    <span class="bx-wg-node-meta">{{ meta(p.node) }}</span>
                  }
                </button>
              }
            </div>
          </div>
        }

        <ul
          class="bx-wg-list"
          [class.shown]="display() === 'text'"
          data-testid="bx-wg-text-list"
        >
          @for (row of orderedRows(); track row.node.id) {
            <li
              class="bx-wg-row"
              [class.critical]="row.node.critical"
              [attr.data-node-id]="row.node.id"
            >
              <button type="button" class="bx-wg-row-btn" (click)="pick(row.node.id)">
                <span class="bx-wg-row-head">
                  <strong>{{ row.node.id }}</strong>
                  <span class="bx-wg-pill">{{ row.node.state }}</span>
                  @if (row.node.critical) {
                    <span class="bx-wg-pill crit">critical</span>
                  }
                </span>
                <span class="bx-wg-row-title">{{ row.node.label }}</span>
                <span class="bx-wg-row-meta">
                  {{ row.node.lane }} · {{ meta(row.node) }}
                  @if (row.dependsOn.length) {
                    · Depends on: {{ row.dependsOn.join(', ') }}
                  }
                  @if (row.unlocks.length) {
                    · Unlocks: {{ row.unlocks.join(', ') }}
                  }
                </span>
              </button>
            </li>
          }
        </ul>
      }
    </div>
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
      display: block;
      pointer-events: none;
    }
    .bx-wg-lane-bg {
      fill: var(--bx-surface);
      stroke: var(--bx-border);
      stroke-width: 1;
    }
    .bx-wg-lane {
      position: absolute;
      background: var(--bx-surface);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      padding: var(--bx-space-1);
      max-width: 92px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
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
      align-content: center;
      gap: 2px;
      padding: var(--bx-space-1) var(--bx-space-2);
      text-align: left;
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      border: 1.5px solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      cursor: pointer;
      transition: border-color var(--bx-duration-base) ease;
    }
    .bx-wg-node.critical {
      border-color: var(--bx-accent);
      border-width: 2.5px;
    }
    .bx-wg-node.selected {
      border-color: var(--bx-accent);
      border-width: 3px;
    }
    .bx-wg-node[data-state='done'] {
      border-color: var(--bx-ok);
    }
    .bx-wg-node[data-state='blocked'] {
      border-color: var(--bx-warn);
      border-style: dashed;
    }
    .bx-wg-node-id {
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      color: var(--bx-text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-wg-node-label {
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-wg-node-meta {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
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
    @media (max-width: 640px) {
      .bx-wg-canvas {
        display: none;
      }
      .bx-wg-list {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
      }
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
  readonly nodeSelect = output<string>();

  protected readonly display = signal<'draw' | 'text'>('draw');
  protected readonly selectedId = signal('');
  protected readonly arrowId = `bx-wg-arrow-${++nextId}`;
  protected readonly arrowCritId = `bx-wg-arrow-crit-${nextId}`;

  protected readonly layout = computed(() => layoutWorkGraph(this.nodes(), this.edges()));
  protected readonly allProblems = computed(() => {
    const out = [...this.problems()];
    const cyc = this.layout().cycle;
    if (cyc) out.push({ kind: 'cycle', message: `Dependency cycle: ${cyc.join(' -> ')}` });
    return out;
  });

  protected readonly orderedRows = computed(() => {
    const preds = new Map<string, string[]>();
    const succs = new Map<string, string[]>();
    for (const e of this.edges()) {
      const p = preds.get(e.to) ?? [];
      p.push(e.from);
      preds.set(e.to, p);
      const s = succs.get(e.from) ?? [];
      s.push(e.to);
      succs.set(e.from, s);
    }
    return [...this.layout().nodes]
      .sort((a, b) => a.layer - b.layer || a.node.id.localeCompare(b.node.id))
      .map((p) => ({
        node: p.node,
        dependsOn: (preds.get(p.node.id) ?? []).sort(),
        unlocks: (succs.get(p.node.id) ?? []).sort(),
      }));
  });

  protected pick(id: string): void {
    this.selectedId.set(id);
    this.nodeSelect.emit(id);
  }

  protected onKey(ev: KeyboardEvent, idx: number): void {
    const nodes = this.layout().nodes;
    const delta =
      ev.key === 'ArrowRight' || ev.key === 'ArrowDown'
        ? 1
        : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    ev.preventDefault();
    const nextIdx = (idx + delta + nodes.length) % nodes.length;
    const nextId = nodes[nextIdx]?.node.id;
    if (!nextId) return;
    const stage = (ev.currentTarget as Element | null)?.closest('.bx-wg-stage');
    stage?.querySelector<HTMLButtonElement>(`[data-node-id="${CSS.escape(nextId)}"]`)?.focus();
  }

  protected meta(n: WorkGraphNode): string {
    const hrs =
      n.state === 'done'
        ? n.actualHours !== null
          ? `${n.actualHours}h`
          : 'done'
        : n.remainingHours !== null
          ? `${n.remainingHours}h`
          : '?';
    const slack = n.critical ? 'critical' : n.slack !== null ? `+${n.slack}h slack` : n.state;
    return `${n.state} · ${hrs} · ${slack}`;
  }
}
