import {
  Component,
  ElementRef,
  computed,
  input,
  numberAttribute,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  BxChartFrame,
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
  linearDomain,
  linearScale,
  niceLinearTicks,
  toChartOrientation,
} from './chart-base';
import { ChartRoving, chartWords } from './chart-roving';

export interface BarChartDatum {
  readonly label: string;
  readonly value: number;
  /**
   * A short glyph (a project's icon) drawn unrotated on a column chart's axis in place of the name, which becomes its
   * tooltip and stays the accessible name and in the table (F-023). Horizontal bars show the name.
   */
  readonly icon?: string;
}

interface RenderedBar {
  readonly index: number;
  readonly datum: BarChartDatum;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  /** Where the value label sits, and its anchor. */
  readonly vx: number;
  readonly vy: number;
  readonly vAnchor: 'start' | 'middle' | 'end';
  /** Where the category label sits, and its rotation transform (columns rotate theirs, F-019). */
  readonly cx: number;
  readonly cy: number;
  readonly rot: string | null;
  /** The drawn category label, cut to `CHART_LABEL_MAX` (B-004); `cut` adds the full name as a tooltip. */
  readonly text: string;
  readonly cut: boolean;
  /** The category's icon on a column chart (F-023), drawn instead of `text`. */
  readonly icon: string | null;
  readonly valueText: string;
  /** The category and value, for the readout and summary. */
  readonly ariaLabel: string;
  /** The bar's accessible name: its drawn words in order, the full category after a cut one (B-065). */
  readonly name: string;
}

const PAD_VERTICAL = { l: 48, r: 16, t: 24, b: 32 };
const PAD_HORIZONTAL = { l: 172, r: 64, t: 8, b: 24 };
// rotated category labels (F-019): the anchor sits this far below the plot, the pad below the axis
// holds the label depth plus these gaps, and a 90° label is centred this far right of the band mid
const LABEL_ANCHOR_DROP = 10;
const LABEL_PAD_EXTRA = 4;
const LABEL_DEPTH_HALF = 7;
// a category icon's baseline sits this far below the plot (F-023)
const ICON_DROP = 20;

let nextBarChartId = 0;

/**
 * Plain-SVG bar chart (`bx-bar-chart`, F-014-T04): one series of values per category or period, vertical or
 * horizontal, from a zero baseline, a value label on every bar, roving keyboard focus across bars, `<title>` +
 * `<desc>`, and the shared frame's data table. In the vertical (column) variant the category labels rotate
 * −45° or −90° to fit their band, so columns can sit side by side (F-019).
 */
@Component({
  selector: 'bx-bar-chart',
  imports: [BxChartFrame],
  template: `
    <bx-chart-frame
      [label]="label()"
      [empty]="!model()"
      [emptyText]="emptyText()"
      [activeText]="activeReadout()"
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

          @for (t of m.ticks; track $index) {
            <line class="bx-chart-grid" [attr.x1]="t.x1" [attr.x2]="t.x2" [attr.y1]="t.y1" [attr.y2]="t.y2" />
            <text class="bx-chart-tick" [attr.x]="t.tx" [attr.y]="t.ty" [attr.text-anchor]="t.anchor">
              {{ t.text }}
            </text>
          }

          @for (b of m.bars; track b.index) {
            <g
              #barEl
              class="bx-chart-datum"
              role="button"
              [attr.tabindex]="roving.tabStop() === b.index ? 0 : -1"
              [attr.aria-label]="b.name"
              [attr.data-hovered]="roving.hovered() === b.index ? '' : null"
              (focus)="roving.focus(b.index)"
              (blur)="roving.blur(b.index)"
              (mouseenter)="roving.hovered.set(b.index)"
              (mouseleave)="roving.leave(b.index)"
              (click)="selectBar(b)"
              (keydown)="onKey($event, b)"
            >
              <rect
                class="bx-chart-bar"
                [attr.x]="b.x"
                [attr.y]="b.y"
                [attr.width]="b.w"
                [attr.height]="b.h"
                [style.fill]="color()"
              />
              @if (b.icon) {
                <text class="bx-chart-icon" [attr.x]="b.cx" [attr.y]="b.cy" text-anchor="middle">
                  {{ b.icon }}
                  <title>{{ b.datum.label }}</title>
                </text>
              } @else {
                <text
                  [attr.class]="m.horizontal ? 'bx-chart-tick' : 'bx-chart-cat'"
                  [attr.x]="b.cx"
                  [attr.y]="b.cy"
                  text-anchor="end"
                  [attr.transform]="b.rot"
                >
                  {{ b.text }}
                  @if (b.cut) {
                    <title>{{ b.datum.label }}</title>
                  }
                </text>
              }
              <!-- after the category, so the drawn text reads in the name's order (B-065) -->
              <text class="bx-chart-value" [attr.x]="b.vx" [attr.y]="b.vy" [attr.text-anchor]="b.vAnchor">
                {{ b.valueText }}
              </text>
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
    .bx-chart-cat {
      fill: var(--bx-chart-axis);
      font-size: var(--bx-chart-font-size-md);
      font-family: var(--bx-font);
    }
    .bx-chart-icon {
      fill: var(--bx-chart-fg);
      font-size: var(--bx-chart-font-size-lg);
      font-family: var(--bx-font);
    }
    .bx-chart-value {
      fill: var(--bx-chart-fg);
      font-size: var(--bx-chart-font-size-md);
      font-family: var(--bx-font);
      font-variant-numeric: tabular-nums;
    }
    .bx-chart-datum {
      cursor: pointer;
      outline: none;
    }
    .bx-chart-datum[data-hovered] .bx-chart-bar {
      fill-opacity: var(--bx-chart-hover-opacity);
    }
    .bx-chart-datum:focus-visible .bx-chart-bar,
    .bx-chart-datum:focus .bx-chart-bar {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
  `,
})
export class BxBarChart {
  readonly label = input.required<string>();
  /** Optional translated override for the SVG `<desc>` summary. */
  readonly description = input('');
  readonly unit = input('');
  readonly orientation = input<ChartOrientation, unknown>('vertical', {
    transform: toChartOrientation,
  });
  readonly bars = input<readonly BarChartDatum[]>([]);
  readonly tone = input<ChartTone>('accent');
  readonly height = input(200, { transform: (v: unknown) => numberAttribute(v, 200) });
  readonly emptyText = input('No data');
  readonly tableLabel = input('Data table');
  readonly categoryHeader = input('Category');
  readonly valueHeader = input('Value');

  readonly barSelect = output<BarChartDatum>();

  private readonly uid = nextBarChartId++;
  protected readonly svgTitleId = `bx-bar-title-${this.uid}`;
  protected readonly svgDescId = `bx-bar-desc-${this.uid}`;
  private readonly barEls = viewChildren<ElementRef<SVGGElement>>('barEl');
  private readonly svgEl = viewChild<ElementRef<SVGSVGElement>>('svgEl');
  private readonly width = chartWidth(this.svgEl);

  protected readonly color = computed(() => chartToneColor(this.tone()));

  private formatValue(v: number): string {
    const u = this.unit();
    return u ? `${formatChartNumber(v)} ${u}` : formatChartNumber(v);
  }

  protected readonly model = computed(() => {
    const data = this.bars().filter((d) => Number.isFinite(d.value));
    if (!data.length) return null;
    const W = this.width();
    const horizontal = this.orientation() === 'horizontal';
    const pad = horizontal ? PAD_HORIZONTAL : PAD_VERTICAL;
    const rawH = this.height();
    // a column rotates its category labels (F-019): the band step picks the angle, the rotated width
    // the space below the axis, and that space the height floor
    // a category with an icon (F-023) needs no rotated label
    const named = data.filter((d) => !d.icon);
    const rotation =
      horizontal || !named.length
        ? null
        : categoryLabelRotation(
            named.map((d) => fitChartLabel(d.label)),
            bandScale(data.length, [PAD_VERTICAL.l, W - PAD_VERTICAL.r]).step,
          );
    const padB = rotation
      ? Math.max(pad.b, LABEL_ANCHOR_DROP + LABEL_PAD_EXTRA + rotation.depth)
      : pad.b;
    const minH = horizontal ? pad.t + pad.b + data.length * 24 : Math.max(120, pad.t + padB + 72);
    const h = Math.max(minH, Number.isFinite(rawH) && rawH > 0 ? rawH : 200);
    const values = data.map((d) => d.value);
    // nice ticks set the value domain: the extended last tick keeps a count axis on round labels (B-003)
    const axis = niceLinearTicks(linearDomain(values, { includeZero: true }), 4, {
      integerValues: values.every((v) => Number.isInteger(v)),
    });
    // the value axis runs left to right when horizontal, bottom to top when vertical
    const value = horizontal
      ? linearScale(axis.domain, [pad.l, W - pad.r])
      : linearScale(axis.domain, [h - padB, pad.t]);
    const slots = horizontal
      ? bandScale(data.length, [pad.t, h - pad.b], 0.3, CHART_BAR_MAX)
      : bandScale(data.length, [pad.l, W - pad.r], 0.3, CHART_BAR_MAX);
    const zero = value(0);

    const bars: RenderedBar[] = data.map((datum, index) => {
      const end = value(datum.value);
      const lo = Math.min(zero, end);
      const len = Math.abs(end - zero);
      const s = slots.start(index);
      const mid = s + slots.width / 2;
      const valueText = this.formatValue(datum.value);
      const neg = datum.value < 0;
      const text = fitChartLabel(datum.label);
      const common = {
        index,
        datum,
        text,
        cut: text !== datum.label,
        icon: horizontal ? null : (datum.icon ?? null),
        valueText,
        ariaLabel: `${datum.label}: ${valueText}`,
        name:
          text === datum.label || (!horizontal && datum.icon)
            ? `${datum.label}: ${valueText}`
            : `${text}: ${valueText} (${datum.label})`,
      };
      if (horizontal) {
        return {
          ...common,
          x: lo,
          y: s,
          w: len,
          h: slots.width,
          vx: neg ? lo - 4 : lo + len + 4,
          vy: mid + 4,
          vAnchor: neg ? ('end' as const) : ('start' as const),
          cx: pad.l - 6,
          cy: mid + 4,
          rot: null,
        };
      }
      const column = { x: s, y: lo, w: slots.width, h: len, vx: mid, vAnchor: 'middle' as const };
      const vy = neg ? lo + len + 14 : lo - 4;
      if (datum.icon)
        return { ...common, ...column, vy, cx: mid, cy: h - padB + ICON_DROP, rot: null };
      const cx =
        mid +
        (rotation!.angle === 45 ? (chartLabelWidth(text) * Math.SQRT1_2) / 2 : LABEL_DEPTH_HALF);
      const cy = h - padB + LABEL_ANCHOR_DROP;
      return {
        ...common,
        x: s,
        y: lo,
        w: slots.width,
        h: len,
        vx: mid,
        vy: neg ? lo + len + 14 : lo - 4,
        vAnchor: 'middle' as const,
        cx,
        cy,
        rot: `rotate(-${rotation!.angle} ${cx} ${cy})`,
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
    const base = horizontal
      ? { x1: zero, x2: zero, y1: pad.t, y2: h - pad.b }
      : { x1: pad.l, x2: W - pad.r, y1: zero, y2: zero };

    return {
      w: W,
      h,
      horizontal,
      bars,
      ticks,
      base,
      summary: `${this.label()}: ${bars.map((b) => b.ariaLabel).join('; ')}.`,
    };
  });

  protected readonly roving = new ChartRoving(chartWords(() => this.model()?.bars));
  protected readonly descText = computed(() => this.description() || this.model()?.summary || '');

  protected readonly activeReadout = computed(() => {
    const bar = this.model()?.bars[this.roving.active()];
    return bar ? bar.ariaLabel : '';
  });

  protected readonly tableData = computed<ChartTable>(() => {
    const m = this.model();
    const valueHead = this.unit() ? `${this.valueHeader()} (${this.unit()})` : this.valueHeader();
    return {
      caption: this.label(),
      headers: m ? [this.categoryHeader(), valueHead] : [],
      rows: m ? m.bars.map((b) => [b.datum.label, formatChartNumber(b.datum.value)]) : [],
    };
  });

  protected selectBar(b: RenderedBar): void {
    this.roving.focus(b.index);
    this.barSelect.emit(b.datum);
  }

  protected onKey(event: KeyboardEvent, b: RenderedBar): void {
    const m = this.model();
    if (!m) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectBar(b);
      return;
    }
    const next = this.roving.move(event, b.index, m.bars.length);
    if (next !== null) this.barEls()[next]?.nativeElement.focus();
  }
}
