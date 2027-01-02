import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  BxChartFrame,
  type ChartLegendItem,
  type ChartTable,
  type ChartTone,
  chartToneColor,
  formatChartNumber,
  formatChartShare,
  seriesTone,
  toggleChartKey,
} from './chart-base';
import { ChartRoving, chartWords } from './chart-roving';
import { donutArc } from './donut-chart';

/** One node of a sunburst tree: a parent's value is the sum of its children when it gives none. */
export interface SunburstNode {
  readonly label: string;
  /** A top-level branch's colour, chosen by the consumer (one colour per category in every chart); else by its place. */
  readonly tone?: ChartTone;
  readonly value?: number;
  readonly children?: readonly SunburstNode[];
}

/** One drawn ring sector, in depth-first order (F-020-T01). */
export interface SunburstArc {
  /** Labels from the top level down to this node (the root's own label is not part of it). */
  readonly path: readonly string[];
  /** 1 for the ring next to the centre. */
  readonly depth: number;
  readonly a0: number;
  readonly a1: number;
  readonly value: number;
  /** The index of its top-level branch among the root's drawn children: it picks the colour. */
  readonly branch: number;
  /** The index of its parent arc in the list, -1 on the first ring. */
  readonly parent: number;
  readonly hasChildren: boolean;
}

const SIZE = 200;
const CENTER = SIZE / 2;
const OUTER = 96;
const HOLE = 28;
/** Estimated advance and height of the arc label font (`--bx-chart-font-size-xs`, 11 px), in viewBox units. */
const LABEL_ADVANCE = 6.5;
const LABEL_HEIGHT = 13;

const valueOf = (node: SunburstNode): number => {
  const sum = (node.children ?? []).reduce((total, child) => total + valueOf(child), 0);
  const own = typeof node.value === 'number' && Number.isFinite(node.value) ? node.value : NaN;
  return node.children?.length && Number.isNaN(own) ? sum : own > 0 ? own : 0;
};

/**
 * The rings of `root` zoomed into the branch named by `zoom` (labels from the top level down): the zoomed node is
 * the centre and its descendants fill the whole circle, angles by value. Nodes worth nothing are left out.
 */
export function layoutSunburst(
  root: SunburstNode,
  zoom: readonly string[] = [],
): readonly SunburstArc[] {
  const tops = (root.children ?? []).filter((child) => valueOf(child) > 0);
  let focus = root;
  for (const label of zoom) {
    const next = focus.children?.find((child) => child.label === label && valueOf(child) > 0);
    if (!next) return [];
    focus = next;
  }
  const arcs: SunburstArc[] = [];
  const walk = (
    node: SunburstNode,
    path: readonly string[],
    a0: number,
    a1: number,
    depth: number,
    parent: number,
  ) => {
    const children = (node.children ?? []).filter((child) => valueOf(child) > 0);
    const whole = Math.max(
      valueOf(node),
      children.reduce((total, child) => total + valueOf(child), 0),
    );
    let angle = a0;
    for (const child of children) {
      const span = ((a1 - a0) * valueOf(child)) / whole;
      const childPath = [...path, child.label];
      const branch = tops.findIndex((top) => top.label === childPath[0]);
      const index = arcs.length;
      arcs.push({
        path: childPath,
        depth,
        a0: angle,
        a1: angle + span,
        value: valueOf(child),
        branch,
        parent,
        hasChildren: (child.children ?? []).some((c) => valueOf(c) > 0),
      });
      walk(child, childPath, angle, angle + span, depth + 1, index);
      angle += span;
    }
  };
  if (valueOf(focus) > 0) walk(focus, zoom, 0, 2 * Math.PI, 1, -1);
  return arcs;
}

interface RenderedArc extends SunburstArc {
  readonly index: number;
  readonly d: string;
  readonly color: string;
  readonly opacity: number;
  readonly ariaLabel: string;
  /** The label drawn on the arc, or null when it does not fit (the tooltip has it). */
  readonly text: string | null;
  readonly textTransform: string;
}

let nextSunburstId = 0;

/** The node at `zoom` (or `root` when unzoomed); null when the path no longer resolves. */
function focusNode(root: SunburstNode, zoom: readonly string[]): SunburstNode | null {
  let node: SunburstNode = root;
  for (const label of zoom) {
    const next = node.children?.find((c) => c.label === label && valueOf(c) > 0);
    if (!next) return null;
    node = next;
  }
  return node;
}

/**
 * Plain-SVG sunburst (`bx-sunburst-chart`, F-020-T01): a tree as rings, one per depth, angles by value, colours by
 * top-level branch from theme tones (deeper rings lighter); hover and focus read label path, value and share; arrows
 * move between siblings (left, right) and levels (up to the parent, down to the first child), Enter or a click zooms
 * into a branch and Escape or the centre goes back up; labels only where they fit; the frame's data table.
 */
@Component({
  selector: 'bx-sunburst-chart',
  imports: [BxChartFrame],
  template: `
    <bx-chart-frame
      [label]="label()"
      [empty]="!model()"
      [emptyText]="emptyText()"
      [activeText]="activeReadout()"
      [legend]="legendItems()"
      [legendLabel]="legendLabel()"
      [interactiveLegend]="true"
      (legendToggle)="toggleLegend($event)"
      [tableLabel]="tableLabel()"
      [table]="tableData()"
    >
      @if (model(); as m) {
        <svg
          class="bx-chart-svg"
          [attr.viewBox]="'0 0 ' + size + ' ' + size"
          role="group"
          [attr.aria-labelledby]="svgTitleId"
          [attr.aria-describedby]="svgDescId"
          (mouseleave)="roving.hovered.set(-1)"
        >
          <title [id]="svgTitleId">{{ label() }}</title>
          <desc [id]="svgDescId">{{ descText() }}</desc>
          @for (a of m.arcs; track a.path.join('\\u0000')) {
            <g
              #arcEl
              class="bx-chart-datum"
              role="button"
              [attr.tabindex]="roving.tabStop() === a.index ? 0 : -1"
              [attr.aria-label]="a.ariaLabel"
              [attr.data-hovered]="roving.hovered() === a.index ? '' : null"
              (focus)="roving.focus(a.index)"
              (blur)="roving.blur(a.index)"
              (mouseenter)="roving.hovered.set(a.index)"
              (mouseleave)="roving.leave(a.index)"
              (click)="zoomInto(a, true)"
              (keydown)="onKey($event, a)"
            >
              <title>{{ a.ariaLabel }}</title>
              <path
                class="bx-chart-arc"
                [attr.d]="a.d"
                [style.fill]="a.color"
                [style.fill-opacity]="a.opacity"
              />
              @if (a.text) {
                <text class="bx-chart-arc-label" text-anchor="middle" dominant-baseline="central" [attr.transform]="a.textTransform">
                  {{ a.text }}
                </text>
              }
            </g>
          }
          <g
            #centreEl
            class="bx-chart-centre"
            [attr.role]="zoom().length ? 'button' : null"
            [attr.tabindex]="zoom().length ? 0 : null"
            [attr.aria-label]="zoom().length ? zoomOutLabel() + ': ' + m.parentLabel : null"
            (click)="zoomOut(true)"
            (keydown)="onCentreKey($event)"
          >
            <circle class="bx-chart-hole" [attr.cx]="center" [attr.cy]="center" [attr.r]="hole" />
            <text class="bx-chart-centre-label" [attr.x]="center" [attr.y]="center - 6" text-anchor="middle">
              {{ m.focusLabel }}
            </text>
            <text class="bx-chart-centre-value" [attr.x]="center" [attr.y]="center + 10" text-anchor="middle">
              {{ m.totalText }}
            </text>
          </g>
        </svg>
      }
    </bx-chart-frame>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-chart-svg {
      display: block;
      inline-size: 100%;
      max-inline-size: calc(var(--bx-space-4) * 20);
      block-size: auto;
      margin-inline: auto;
    }
    .bx-chart-arc {
      stroke: var(--bx-chart-bg);
      stroke-width: 1;
    }
    .bx-chart-arc-label {
      fill: var(--bx-chart-fg);
      font-family: var(--bx-font);
      font-size: var(--bx-chart-font-size-xs);
      pointer-events: none;
      /* a halo in the chart background keeps the label readable on every tone and depth */
      paint-order: stroke;
      stroke: var(--bx-chart-bg);
      stroke-width: 3px;
      stroke-linejoin: round;
    }
    .bx-chart-hole {
      fill: var(--bx-chart-bg);
      stroke: var(--bx-chart-axis);
    }
    .bx-chart-centre-label {
      fill: var(--bx-chart-axis);
      font-family: var(--bx-font);
      font-size: var(--bx-chart-font-size-xs);
    }
    .bx-chart-centre-value {
      fill: var(--bx-chart-fg);
      font-family: var(--bx-font);
      font-size: var(--bx-chart-font-size-md);
      font-weight: var(--bx-font-weight-bold);
      font-variant-numeric: tabular-nums;
    }
    .bx-chart-datum,
    .bx-chart-centre[role='button'] {
      cursor: pointer;
      outline: none;
    }
    .bx-chart-datum[data-hovered] .bx-chart-arc {
      fill-opacity: var(--bx-chart-hover-opacity);
    }
    .bx-chart-datum:focus .bx-chart-arc,
    .bx-chart-centre:focus .bx-chart-hole {
      stroke: var(--bx-focus);
      stroke-width: var(--bx-focus-width);
    }
  `,
})
export class BxSunburstChart {
  readonly label = input.required<string>();
  /** Optional translated override for the SVG `<desc>` summary. */
  readonly description = input('');
  readonly unit = input('');
  readonly data = input<SunburstNode | null>(null);
  readonly emptyText = input('No data');
  readonly tableLabel = input('Data table');
  readonly legendLabel = input('Branches');
  readonly itemHeader = input('Item');
  readonly valueHeader = input('Value');
  readonly shareHeader = input('Share');
  readonly totalLabel = input('Total');
  /** The centre button's name when zoomed, followed by the level it returns to. */
  readonly zoomOutLabel = input('Back');

  protected readonly size = SIZE;
  protected readonly center = CENTER;
  protected readonly hole = HOLE;
  private readonly uid = nextSunburstId++;
  protected readonly svgTitleId = `bx-sunburst-title-${this.uid}`;
  protected readonly svgDescId = `bx-sunburst-desc-${this.uid}`;
  private readonly arcEls = viewChildren<ElementRef<SVGGElement>>('arcEl');
  private readonly centreEl = viewChild<ElementRef<SVGGElement>>('centreEl');
  private readonly injector = inject(Injector);

  /** Labels from the top level down to the zoomed branch; a new tree starts unzoomed. */
  protected readonly zoom = linkedSignal<SunburstNode | null, readonly string[]>({
    source: this.data,
    computation: () => [],
  });

  /** Focus-level branch labels toggled off in the legend; resets when data or zoom changes. */
  protected readonly hidden = linkedSignal<string, ReadonlySet<string>>({
    source: () => `${this.data()?.label ?? ''}\u0000${this.zoom().join('\u0000')}`,
    computation: () => new Set(),
  });

  protected toggleLegend(key: string): void {
    this.hidden.update((set) => toggleChartKey(set, key));
  }

  private readonly focusChildren = computed(() => {
    const root = this.data();
    if (!root) return [];
    const focus = focusNode(root, this.zoom());
    if (!focus) return [];
    return (focus.children ?? [])
      .filter((c) => valueOf(c) > 0)
      .map((node, index) => ({
        node,
        label: node.label,
        value: valueOf(node),
        tone: seriesTone(index, node.tone),
      }));
  });

  private formatValue(v: number): string {
    const u = this.unit();
    return u ? `${formatChartNumber(v)} ${u}` : formatChartNumber(v);
  }

  protected readonly model = computed(() => {
    const root = this.data();
    if (!root) return null;
    const zoom = this.zoom();
    const allChildren = this.focusChildren();
    if (!allChildren.length) return null;
    const hidden = this.hidden();
    const visibleChildren = allChildren.filter((c) => !hidden.has(c.label));
    if (!visibleChildren.length) return null;
    const toneByLabel = new Map(allChildren.map((c) => [c.label, c.tone]));
    const filteredFocus: SunburstNode = {
      label: zoom.at(-1) ?? root.label,
      children: visibleChildren.map((c) => c.node),
    };
    const laid = layoutSunburst(filteredFocus).map((a) => ({
      ...a,
      path: [...zoom, ...a.path],
    }));
    if (!laid.length) return null;
    const total = laid.filter((a) => a.depth === 1).reduce((sum, a) => sum + a.value, 0);
    const rings = Math.max(...laid.map((a) => a.depth));
    const width = (OUTER - HOLE) / rings;
    const arcs: RenderedArc[] = laid.map((a, index) => {
      const inner = HOLE + (a.depth - 1) * width;
      const mid = inner + width / 2;
      const name = a.path.join(' › ');
      const ariaLabel = `${name}: ${this.formatValue(a.value)} (${formatChartShare(a.value, total)})`;
      const last = a.path.at(-1)!;
      const fits =
        width >= LABEL_HEIGHT && last.length * LABEL_ADVANCE <= mid * (a.a1 - a.a0) * 0.9;
      const middle = (a.a0 + a.a1) / 2;
      const degrees = (middle * 180) / Math.PI;
      const upright = degrees > 90 && degrees < 270 ? degrees + 180 : degrees;
      const x = CENTER + mid * Math.sin(middle);
      const y = CENTER - mid * Math.cos(middle);
      const focusBranch = a.path[zoom.length]!;
      return {
        ...a,
        index,
        d: donutArc(a.a0, a.a1, inner + width, inner),
        color: chartToneColor(toneByLabel.get(focusBranch) ?? seriesTone(a.branch)),
        opacity: Math.max(0.45, 1 - (a.depth - 1) * 0.2),
        ariaLabel,
        text: fits ? last : null,
        textTransform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${upright.toFixed(1)})`,
      };
    });
    const totalText = this.formatValue(total);
    const firstRing = arcs.filter((a) => a.depth === 1);
    return {
      arcs,
      total,
      totalText,
      focusLabel: zoom.at(-1) ?? root.label,
      parentLabel: zoom.at(-2) ?? root.label,
      summary: `${this.label()}: ${firstRing.map((a) => a.ariaLabel).join('; ')}. ${this.totalLabel()} ${totalText}.`,
    };
  });

  protected readonly roving = new ChartRoving(chartWords(() => this.model()?.arcs));
  protected readonly descText = computed(() => this.description() || this.model()?.summary || '');

  protected readonly activeReadout = computed(() => {
    const a = this.model()?.arcs[this.roving.active()];
    return a ? a.ariaLabel : '';
  });

  protected readonly legendItems = computed<ChartLegendItem[]>(() => {
    const children = this.focusChildren();
    if (!children.length) return [];
    const hidden = this.hidden();
    const visibleTotal = children
      .filter((c) => !hidden.has(c.label))
      .reduce((sum, c) => sum + c.value, 0);
    const total = visibleTotal || children.reduce((sum, c) => sum + c.value, 0);
    return children.map((c) => ({
      key: c.label,
      label: c.label,
      tone: c.tone,
      hidden: hidden.has(c.label),
      detail: `${this.formatValue(c.value)} · ${formatChartShare(c.value, total)}`,
    }));
  });

  protected readonly tableData = computed<ChartTable>(() => {
    const m = this.model();
    const valueHead = this.unit() ? `${this.valueHeader()} (${this.unit()})` : this.valueHeader();
    return {
      caption: this.label(),
      headers: m ? [this.itemHeader(), valueHead, this.shareHeader()] : [],
      rows: m
        ? [
            ...m.arcs.map((a) => [
              a.path.join(' › '),
              formatChartNumber(a.value),
              formatChartShare(a.value, m.total),
            ]),
            [this.totalLabel(), formatChartNumber(m.total), '100 %'],
          ]
        : [],
    };
  });

  // B-017: a pointer zoom moves focus to the centre, not to an arc: a focused arc would hold the readout on its
  // path until the focus left (focus wins over hover). The new model already resets the hover.
  protected zoomInto(a: RenderedArc, pointer = false): void {
    if (!a.hasChildren) {
      this.roving.focus(a.index);
      return;
    }
    this.zoom.set(a.path);
    this.focusAfterRender(() => (pointer ? this.centreEl() : this.arcEls()[0])?.nativeElement);
  }

  protected zoomOut(pointer = false): void {
    const from = this.zoom();
    if (!from.length) return;
    this.zoom.set(from.slice(0, -1));
    if (pointer) return;
    this.focusAfterRender(() => {
      const index = this.model()?.arcs.findIndex(
        (a) => a.path.join('\u0000') === from.join('\u0000'),
      );
      return this.arcEls()[index ?? 0]?.nativeElement ?? this.arcEls()[0]?.nativeElement;
    });
  }

  protected onCentreKey(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
      event.preventDefault();
      this.zoomOut();
    }
  }

  protected onKey(event: KeyboardEvent, a: RenderedArc): void {
    const arcs = this.model()?.arcs;
    if (!arcs) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.zoomInto(a);
      return;
    }
    if (event.key === 'Escape') {
      if (this.zoom().length) {
        event.preventDefault();
        this.zoomOut();
      }
      return;
    }
    const siblings = arcs.filter((b) => b.parent === a.parent);
    const at = siblings.indexOf(a);
    const target =
      event.key === 'ArrowRight'
        ? siblings[(at + 1) % siblings.length]
        : event.key === 'ArrowLeft'
          ? siblings[(at - 1 + siblings.length) % siblings.length]
          : event.key === 'ArrowDown'
            ? arcs.find((b) => b.parent === a.index)
            : event.key === 'ArrowUp'
              ? arcs[a.parent]
              : undefined;
    if (!target && !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    if (!target) return;
    this.roving.focus(target.index);
    this.arcEls()[target.index]?.nativeElement.focus();
  }

  private focusAfterRender(target: () => SVGGElement | undefined): void {
    afterNextRender(() => target()?.focus(), { injector: this.injector });
  }
}
