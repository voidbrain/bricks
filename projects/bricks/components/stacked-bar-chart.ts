import {
  Component,
  ElementRef,
  computed,
  input,
  linkedSignal,
  numberAttribute,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  BxChartFrame,
  type ChartLegendItem,
  type ChartOrientation,
  type ChartTable,
  type ChartTone,
  CHART_BAR_MAX,
  bandScale,
  categoryLabelRotation,
  chartLabelWidth,
  chartToneColor,
  chartWidth,
  fitChartLabel,
  formatChartNumber,
  formatChartShare,
  linearDomain,
  linearScale,
  niceLinearTicks,
  seriesPattern,
  seriesTone,
  toChartOrientation,
  toggleChartKey,
} from './chart-base';
import { ChartRoving, chartWords } from './chart-roving';

export interface StackedBarSeries {
  readonly name: string;
  /** One value per category, in the order of `categories`; parts of a whole, so never below zero. */
  readonly values: readonly number[];
  readonly tone?: ChartTone;
}

export interface StackedBarSelection {
  readonly series: string;
  readonly category: string;
  readonly value: number;
}

interface RenderedSegment {
  readonly index: number;
  readonly series: string;
  readonly category: string;
  readonly value: number;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly color: string;
  readonly pattern: string;
  readonly patternId: string;
  readonly ariaLabel: string;
}

const PAD_VERTICAL = { l: 48, r: 16, t: 24, b: 32 };
const PAD_HORIZONTAL = { l: 172, r: 64, t: 8, b: 24 };
// rotated category labels (F-019), same geometry as bx-bar-chart
const LABEL_ANCHOR_DROP = 10;
const LABEL_PAD_EXTRA = 4;
const LABEL_DEPTH_HALF = 7;
// a category icon's baseline sits this far below the plot (F-023)
const ICON_DROP = 20;

let nextStackedId = 0;

/** A part as a non-negative number: anything else counts as nothing. */
const part = (v: number | undefined): number =>
  v !== undefined && Number.isFinite(v) && v > 0 ? v : 0;

/**
 * Plain-SVG stacked bar chart (`bx-stacked-bar-chart`, F-014-T05): several series stacked per category,
 * vertical or horizontal, a total on every bar, segments told apart by colour and a fill pattern (legend
 * included), roving keyboard focus across segments, `<title>` + `<desc>`, and the shared frame's data table.
 * In the vertical (column) variant the category labels rotate −45° or −90° to fit their band (F-019).
 */
@Component({
  selector: 'bx-stacked-bar-chart',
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
          #svgEl
          class="bx-chart-svg"
          [attr.viewBox]="'0 0 ' + m.w + ' ' + m.h"
          role="group"
          [attr.aria-labelledby]="svgTitleId"
          [attr.aria-describedby]="svgDescId"
        >
          <title [id]="svgTitleId">{{ label() }}</title>
          <desc [id]="svgDescId">{{ descText() }}</desc>
          <defs>
            @for (p of m.patterns; track p.id) {
              <pattern [id]="p.id" width="12" height="12" patternUnits="userSpaceOnUse">
                <path class="bx-chart-pattern-mark" [attr.d]="p.d" />
              </pattern>
            }
          </defs>

          @for (t of m.ticks; track $index) {
            <line class="bx-chart-grid" [attr.x1]="t.x1" [attr.x2]="t.x2" [attr.y1]="t.y1" [attr.y2]="t.y2" />
            <text class="bx-chart-tick" [attr.x]="t.tx" [attr.y]="t.ty" [attr.text-anchor]="t.anchor">
              {{ t.text }}
            </text>
          }

          @for (c of m.categories; track $index) {
            @if (c.icon) {
              <text class="bx-chart-icon" [attr.x]="c.cx" [attr.y]="c.cy" text-anchor="middle">
                {{ c.icon }}
                <title>{{ c.label }}</title>
              </text>
            } @else {
              <text
                [attr.class]="c.rot ? 'bx-chart-cat' : 'bx-chart-tick'"
                [attr.x]="c.cx"
                [attr.y]="c.cy"
                [attr.text-anchor]="c.cAnchor"
                [attr.transform]="c.rot"
              >
                {{ c.text }}
                @if (c.text !== c.label) {
                  <title>{{ c.label }}</title>
                }
              </text>
            }
            <text class="bx-chart-value" [attr.x]="c.tx" [attr.y]="c.ty" [attr.text-anchor]="c.tAnchor">
              {{ c.totalText }}
            </text>
          }

          @for (s of m.segments; track s.index) {
            <g
              #segmentEl
              class="bx-chart-datum"
              role="button"
              [attr.tabindex]="roving.tabStop() === s.index ? 0 : -1"
              [attr.aria-label]="s.ariaLabel"
              [attr.data-hovered]="roving.hovered() === s.index ? '' : null"
              (focus)="roving.focus(s.index)"
              (blur)="roving.blur(s.index)"
              (mouseenter)="roving.hovered.set(s.index)"
              (mouseleave)="roving.leave(s.index)"
              (click)="selectSegment(s)"
              (keydown)="onKey($event, s)"
            >
              <rect
                class="bx-chart-segment"
                [attr.x]="s.x"
                [attr.y]="s.y"
                [attr.width]="s.w"
                [attr.height]="s.h"
                [style.fill]="s.color"
              />
              @if (s.pattern) {
                <rect
                  class="bx-chart-overlay"
                  [attr.x]="s.x"
                  [attr.y]="s.y"
                  [attr.width]="s.w"
                  [attr.height]="s.h"
                  [attr.fill]="'url(#' + s.patternId + ')'"
                />
              }
            </g>
          }

          <line
            class="bx-chart-baseline"
            [attr.x1]="m.base.x1"
            [attr.x2]="m.base.x2"
            [attr.y1]="m.base.y1"
            [attr.y2]="m.base.y2"
          />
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
      block-size: auto;
      background: var(--bx-chart-bg);
      border: var(--bx-line-width) solid var(--bx-chart-border);
      border-radius: var(--bx-chart-radius);
    }
    .bx-chart-grid {
      stroke: var(--bx-chart-grid);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .bx-chart-baseline {
      stroke: var(--bx-chart-axis);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .bx-chart-tick {
      fill: var(--bx-chart-axis);
      font-size: var(--bx-chart-font-size-sm);
      font-family: var(--bx-font);
    }
    .bx-chart-icon {
      fill: var(--bx-chart-fg);
      font-size: var(--bx-chart-font-size-lg);
      font-family: var(--bx-font);
    }
    .bx-chart-cat {
      fill: var(--bx-chart-axis);
      font-size: var(--bx-chart-font-size-md);
      font-family: var(--bx-font);
    }
    .bx-chart-value {
      fill: var(--bx-chart-fg);
      font-size: var(--bx-chart-font-size-md);
      font-family: var(--bx-font);
      font-variant-numeric: tabular-nums;
    }
    .bx-chart-pattern-mark {
      fill: var(--bx-chart-bg);
      stroke: var(--bx-chart-bg);
      stroke-width: 2;
    }
    .bx-chart-segment {
      stroke: var(--bx-chart-bg);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .bx-chart-datum {
      cursor: pointer;
      outline: none;
    }
    .bx-chart-datum[data-hovered] .bx-chart-segment {
      fill-opacity: var(--bx-chart-hover-opacity);
    }
    .bx-chart-datum:focus-visible,
    .bx-chart-datum:focus {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
  `,
})
export class BxStackedBarChart {
  readonly label = input.required<string>();
  /** Optional translated override for the SVG `<desc>` summary. */
  readonly description = input('');
  readonly unit = input('');
  readonly orientation = input<ChartOrientation, unknown>('vertical', {
    transform: toChartOrientation,
  });
  readonly categories = input<readonly string[]>([]);
  /**
   * A short glyph per category name (a project's icon), drawn unrotated on a column chart's axis in place of the
   * name, which becomes its tooltip and stays in the table (F-023). Horizontal bars show the name.
   */
  readonly categoryIcons = input<Readonly<Record<string, string>>>({});
  readonly series = input<readonly StackedBarSeries[]>([]);
  readonly height = input(200, { transform: (v: unknown) => numberAttribute(v, 200) });
  readonly emptyText = input('No data');
  readonly tableLabel = input('Data table');
  readonly legendLabel = input('Series');
  readonly categoryHeader = input('Category');
  readonly totalHeader = input('Total');

  readonly segmentSelect = output<StackedBarSelection>();

  private readonly uid = nextStackedId++;
  protected readonly svgTitleId = `bx-stacked-title-${this.uid}`;
  protected readonly svgDescId = `bx-stacked-desc-${this.uid}`;
  private readonly segmentEls = viewChildren<ElementRef<SVGGElement>>('segmentEl');
  private readonly svgEl = viewChild<ElementRef<SVGSVGElement>>('svgEl');
  private readonly width = chartWidth(this.svgEl);

  private formatValue(v: number): string {
    const u = this.unit();
    return u ? `${formatChartNumber(v)} ${u}` : formatChartNumber(v);
  }

  /** Legend series keys toggled off by the user; resets when `series` changes. */
  protected readonly hidden = linkedSignal<readonly StackedBarSeries[], ReadonlySet<string>>({
    source: this.series,
    computation: () => new Set(),
  });

  protected toggleLegend(key: string): void {
    this.hidden.update((set) => toggleChartKey(set, key));
  }

  private readonly styled = computed(() =>
    this.series().map((s, i) => ({
      ...s,
      key: `${i}-${s.name}`,
      tone: seriesTone(i, s.tone),
      pattern: seriesPattern(i),
      patternId: `bx-stacked-${this.uid}-p${i}`,
    })),
  );

  private readonly visibleSeries = computed(() => {
    const hidden = this.hidden();
    return this.styled().filter((s) => !hidden.has(s.key));
  });

  protected readonly model = computed(() => {
    const series = this.visibleSeries();
    const cats = this.categories();
    const totals = cats.map((_, c) => series.reduce((sum, s) => sum + part(s.values[c]), 0));
    if (!series.length || !totals.some((t) => t > 0)) return null;

    const W = this.width();
    const horizontal = this.orientation() === 'horizontal';
    const pad = horizontal ? PAD_HORIZONTAL : PAD_VERTICAL;
    const rawH = this.height();
    // a column rotates its category labels (F-019): the band step picks the angle, the rotated width
    // the space below the axis, and that space the height floor
    // a category with an icon (F-023) needs no rotated label
    const icons = this.categoryIcons();
    const iconOf = (category: string) => (!horizontal && icons[category]) || null;
    const named = cats.filter((c) => !iconOf(c));
    const rotation =
      horizontal || !named.length
        ? null
        : categoryLabelRotation(
            named.map(fitChartLabel),
            bandScale(cats.length, [PAD_VERTICAL.l, W - PAD_VERTICAL.r]).step,
          );
    const padB = rotation
      ? Math.max(pad.b, LABEL_ANCHOR_DROP + LABEL_PAD_EXTRA + rotation.depth)
      : pad.b;
    const minH = horizontal ? pad.t + pad.b + cats.length * 24 : Math.max(120, pad.t + padB + 72);
    const h = Math.max(minH, Number.isFinite(rawH) && rawH > 0 ? rawH : 200);
    // nice ticks set the value domain: the extended last tick keeps totals on round labels (B-003)
    const axis = niceLinearTicks(linearDomain(totals, { includeZero: true }), 4, {
      integerValues: totals.every((t) => Number.isInteger(t)),
    });
    const value = horizontal
      ? linearScale(axis.domain, [pad.l, W - pad.r])
      : linearScale(axis.domain, [h - padB, pad.t]);
    const slots = horizontal
      ? bandScale(cats.length, [pad.t, h - pad.b], 0.3, CHART_BAR_MAX)
      : bandScale(cats.length, [pad.l, W - pad.r], 0.3, CHART_BAR_MAX);

    const segments: RenderedSegment[] = [];
    const categories = cats.map((category, c) => {
      const text = fitChartLabel(category);
      const s0 = slots.start(c);
      const mid = s0 + slots.width / 2;
      let acc = 0;
      for (const s of series) {
        const v = part(s.values[c]);
        if (!v) continue;
        const a = value(acc);
        const b = value(acc + v);
        acc += v;
        const geometry = horizontal
          ? { x: a, y: s0, w: b - a, h: slots.width }
          : { x: s0, y: b, w: slots.width, h: a - b };
        segments.push({
          index: segments.length,
          series: s.name,
          category,
          value: v,
          ...geometry,
          color: chartToneColor(s.tone),
          pattern: s.pattern,
          patternId: s.patternId,
          ariaLabel: `${s.name}, ${category}: ${this.formatValue(v)} (${formatChartShare(v, totals[c]!)})`,
        });
      }
      const end = value(totals[c]!);
      if (horizontal) {
        return {
          label: category,
          text,
          icon: null,
          totalText: this.formatValue(totals[c]!),
          cx: pad.l - 6,
          cy: mid + 4,
          cAnchor: 'end',
          rot: null,
          tx: end + 4,
          ty: mid + 4,
          tAnchor: 'start',
        };
      }
      const total = { tx: mid, ty: end - 4, tAnchor: 'middle' };
      const icon = iconOf(category);
      if (icon) {
        const cy = h - padB + ICON_DROP;
        const at = { cx: mid, cy, cAnchor: 'middle', rot: null };
        return {
          label: category,
          text,
          icon,
          totalText: this.formatValue(totals[c]!),
          ...at,
          ...total,
        };
      }
      const cx =
        mid +
        (rotation!.angle === 45 ? (chartLabelWidth(text) * Math.SQRT1_2) / 2 : LABEL_DEPTH_HALF);
      const cy = h - padB + LABEL_ANCHOR_DROP;
      return {
        label: category,
        text,
        icon: null,
        totalText: this.formatValue(totals[c]!),
        cx,
        cy,
        cAnchor: 'end',
        rot: `rotate(-${rotation!.angle} ${cx} ${cy})`,
        tx: mid,
        ty: end - 4,
        tAnchor: 'middle',
      };
    });

    const ticks = axis.ticks.map((v) => {
      const at = value(v);
      const text = formatChartNumber(v);
      return horizontal
        ? { x1: at, x2: at, y1: pad.t, y2: h - pad.b, tx: at, ty: h - 6, anchor: 'middle', text }
        : {
            x1: pad.l,
            x2: W - pad.r,
            y1: at,
            y2: at,
            tx: pad.l - 6,
            ty: at + 4,
            anchor: 'end',
            text,
          };
    });
    const zero = value(0);
    const base = horizontal
      ? { x1: zero, x2: zero, y1: pad.t, y2: h - pad.b }
      : { x1: pad.l, x2: W - pad.r, y1: zero, y2: zero };

    return {
      w: W,
      h,
      totals,
      segments,
      categories,
      ticks,
      base,
      patterns: series.filter((s) => s.pattern).map((s) => ({ id: s.patternId, d: s.pattern })),
      summary: `${this.label()}: ${cats
        .map((c, i) => `${c} ${this.formatValue(totals[i]!)}`)
        .join('; ')}. ${series.map((s) => s.name).join(', ')}.`,
    };
  });

  protected readonly roving = new ChartRoving(chartWords(() => this.model()?.segments));
  protected readonly descText = computed(() => this.description() || this.model()?.summary || '');

  protected readonly activeReadout = computed(() => {
    const s = this.model()?.segments[this.roving.active()];
    return s ? s.ariaLabel : '';
  });

  protected readonly legendItems = computed<ChartLegendItem[]>(() => {
    const all = this.styled();
    const hidden = this.hidden();
    if ((!this.model() && !hidden.size) || !all.length || !this.categories().length) return [];
    return all.map((s) => ({
      key: s.key,
      label: s.name,
      tone: s.tone,
      pattern: s.pattern,
      hidden: hidden.has(s.key),
    }));
  });

  protected readonly tableData = computed<ChartTable>(() => {
    const m = this.model();
    if (!m) return { caption: this.label(), headers: [], rows: [] };
    const series = this.visibleSeries();
    const unit = this.unit() ? ` (${this.unit()})` : '';
    return {
      caption: this.label(),
      headers: [
        this.categoryHeader(),
        ...series.map((s) => s.name),
        `${this.totalHeader()}${unit}`,
      ],
      rows: this.categories().map((c, i) => [
        c,
        ...series.map((s) => formatChartNumber(part(s.values[i]))),
        formatChartNumber(m.totals[i]!),
      ]),
    };
  });

  protected selectSegment(s: RenderedSegment): void {
    this.roving.focus(s.index);
    this.segmentSelect.emit({ series: s.series, category: s.category, value: s.value });
  }

  protected onKey(event: KeyboardEvent, s: RenderedSegment): void {
    const m = this.model();
    if (!m) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectSegment(s);
      return;
    }
    const next = this.roving.move(event, s.index, m.segments.length);
    if (next !== null) this.segmentEls()[next]?.nativeElement.focus();
  }
}
