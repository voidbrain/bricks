import {
  Component,
  ElementRef,
  booleanAttribute,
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
  type ChartShape,
  type ChartTable,
  type ChartTimeZone,
  type ChartTone,
  chartTimeTicks,
  chartToneColor,
  chartWidth,
  chartWords,
  formatChartNumber,
  formatChartStamp,
  formatChartTime,
  linearDomain,
  linearScale,
  niceLinearTicks,
  seriesDash,
  seriesShape,
  seriesTone,
  stepChartIndex,
  toggleChartKey,
} from './chart-base';

export interface LineChartPoint {
  readonly x: number;
  /** `null` is a missing value: the line breaks there, no marker, and the data table says `emptyText`. */
  readonly y: number | null;
  readonly label?: string;
}

export interface LineChartSeries {
  readonly id?: string;
  readonly name: string;
  readonly points: readonly LineChartPoint[];
  readonly tone?: ChartTone;
}

export interface LineChartBand {
  readonly from?: number;
  readonly to?: number;
  readonly min: number;
  readonly max: number;
  readonly label?: string;
  readonly tone?: ChartTone;
}

export interface LineChartMarker {
  readonly at: number;
  readonly label: string;
}

export interface LineChartSelection {
  readonly series: string;
  readonly x: number;
  readonly y: number;
}

/** A point with a value; a gap (`y: null`) is never drawn. */
type ValuePoint = LineChartPoint & { readonly y: number };

const hasValue = (p: LineChartPoint): p is ValuePoint => p.y !== null;

interface RenderedPoint {
  readonly flatIndex: number;
  readonly seriesName: string;
  readonly xVal: number;
  readonly yVal: number;
  readonly cx: number;
  readonly cy: number;
  readonly color: string;
  readonly shape: ChartShape;
  readonly ariaLabel: string;
}

const PAD = { l: 48, r: 16, t: 16, b: 28 };

let nextLineChartId = 0;

function validDomain(d: readonly [number, number] | null): readonly [number, number] | null {
  return d && Number.isFinite(d[0]) && Number.isFinite(d[1]) ? d : null;
}

/**
 * Plain-SVG line chart (`bx-line-chart`, F-014-T03): one or more series over a number or time axis
 * (UTC by default, `timeZone="local"` for the viewer's zone, F-016-T01), optional target bands and vertical
 * markers, non-colour series dashes and point shapes, roving keyboard focus across points, `<title>` + `<desc>`,
 * and a `<bx-disclosure>` data-table fallback. A point with `y: null` is a gap: the line breaks there (F-081-T01).
 */
@Component({
  selector: 'bx-line-chart',
  imports: [BxChartFrame],
  template: `
    <bx-chart-frame
      [label]="label()"
      [meta]="metaText()"
      [empty]="!model()"
      [emptyText]="emptyText()"
      [activeText]="activeReadout()"
      [legend]="legendItems()"
      [legendLabel]="legendLabel()"
      [interactiveLegend]="cleanedSeries().length > 1"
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

          @for (b of m.bands; track $index) {
            <rect
              class="bx-chart-band"
              [attr.x]="b.x"
              [attr.y]="b.y"
              [attr.width]="b.w"
              [attr.height]="b.h"
              [style.--band-color]="b.color"
            />
            <line
              class="bx-chart-band-edge"
              [attr.x1]="b.x"
              [attr.x2]="b.x + b.w"
              [attr.y1]="b.y"
              [attr.y2]="b.y"
              [style.stroke]="b.color"
            />
            <line
              class="bx-chart-band-edge"
              [attr.x1]="b.x"
              [attr.x2]="b.x + b.w"
              [attr.y1]="b.y + b.h"
              [attr.y2]="b.y + b.h"
              [style.stroke]="b.color"
            />
          }

          @for (t of m.yTicks; track $index) {
            <line
              class="bx-chart-grid"
              [attr.x1]="pad.l"
              [attr.x2]="m.w - pad.r"
              [attr.y1]="t.y"
              [attr.y2]="t.y"
            />
            <text class="bx-chart-tick" [attr.x]="pad.l - 6" [attr.y]="t.y + 4" text-anchor="end">
              {{ t.text }}
            </text>
          }

          @for (mk of m.markers; track $index) {
            <line
              class="bx-chart-marker"
              [attr.x1]="mk.x"
              [attr.x2]="mk.x"
              [attr.y1]="pad.t"
              [attr.y2]="m.h - pad.b"
            >
              <title>{{ mk.label }}</title>
            </line>
          }

          @for (s of m.lines; track s.key) {
            @if (s.path) {
              <path
                class="bx-chart-line"
                [attr.d]="s.path"
                [style.stroke]="s.color"
                [attr.stroke-dasharray]="s.dash || null"
              />
            }
          }

          @for (p of m.points; track p.flatIndex) {
            <g
              #datumEl
              class="bx-chart-datum"
              role="button"
              [attr.tabindex]="tabStopIndex() === p.flatIndex ? 0 : -1"
              [attr.aria-label]="p.ariaLabel"
              [attr.data-hovered]="hoveredIndex() === p.flatIndex ? '' : null"
              (focus)="onFocus(p.flatIndex)"
              (blur)="onBlur(p.flatIndex)"
              (mouseenter)="hoveredIndex.set(p.flatIndex)"
              (mouseleave)="onLeave(p.flatIndex)"
              (click)="selectPoint(p)"
              (keydown)="onKey($event, p)"
            >
              <circle class="bx-chart-hit" [attr.cx]="p.cx" [attr.cy]="p.cy" r="10" />
              @switch (p.shape) {
                @case ('square') {
                  <rect
                    class="bx-chart-glyph"
                    [attr.x]="p.cx - 3.5"
                    [attr.y]="p.cy - 3.5"
                    width="7"
                    height="7"
                    [style.fill]="p.color"
                  />
                }
                @case ('diamond') {
                  <polygon
                    class="bx-chart-glyph"
                    [attr.points]="diamondPoints(p.cx, p.cy, 4.5)"
                    [style.fill]="p.color"
                  />
                }
                @case ('triangle') {
                  <polygon
                    class="bx-chart-glyph"
                    [attr.points]="trianglePoints(p.cx, p.cy, 4.5)"
                    [style.fill]="p.color"
                  />
                }
                @default {
                  <circle
                    class="bx-chart-glyph"
                    [attr.cx]="p.cx"
                    [attr.cy]="p.cy"
                    r="3.5"
                    [style.fill]="p.color"
                  />
                }
              }
            </g>
          }

          @if (m.xTicks.length) {
            @for (t of m.xTicks; track t.at) {
              <text
                class="bx-chart-tick bx-chart-xtick"
                [attr.x]="t.x"
                [attr.y]="m.h - 6"
                [attr.text-anchor]="t.anchor"
              >
                {{ t.text }}
              </text>
            }
          } @else {
            <text class="bx-chart-tick" [attr.x]="pad.l" [attr.y]="m.h - 6">{{ m.xStart }}</text>
            @if (m.xMid) {
              <text
                class="bx-chart-tick"
                [attr.x]="(pad.l + m.w - pad.r) / 2"
                [attr.y]="m.h - 6"
                text-anchor="middle"
              >
                {{ m.xMid }}
              </text>
            }
            <text class="bx-chart-tick" [attr.x]="m.w - pad.r" [attr.y]="m.h - 6" text-anchor="end">
              {{ m.xEnd }}
            </text>
          }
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
    .bx-chart-band {
      fill: color-mix(in srgb, var(--band-color) var(--bx-chart-band-tint), transparent);
    }
    .bx-chart-band-edge {
      stroke-dasharray: 4 4;
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .bx-chart-grid {
      stroke: var(--bx-chart-grid);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .bx-chart-marker {
      stroke: var(--bx-chart-axis);
      stroke-dasharray: 3 3;
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .bx-chart-tick {
      fill: var(--bx-chart-axis);
      font-size: var(--bx-chart-font-size-sm);
      font-family: var(--bx-font);
    }
    .bx-chart-line {
      fill: none;
      stroke-width: 2;
      vector-effect: non-scaling-stroke;
    }
    .bx-chart-datum {
      cursor: pointer;
      outline: none;
    }
    .bx-chart-hit {
      fill: transparent;
    }
    .bx-chart-glyph {
      stroke: var(--bx-chart-bg);
      stroke-width: 1.5;
    }
    .bx-chart-datum[data-hovered] .bx-chart-hit {
      stroke: var(--bx-chart-axis);
      stroke-width: 1;
    }
    .bx-chart-datum:focus-visible .bx-chart-hit,
    .bx-chart-datum:focus .bx-chart-hit {
      stroke: var(--bx-focus);
      stroke-width: var(--bx-focus-width);
    }
  `,
})
export class BxLineChart {
  readonly label = input.required<string>();
  /** Optional translated override for the SVG `<desc>` summary. */
  readonly description = input('');
  readonly unit = input('');
  readonly axisMode = input<'number' | 'time'>('number');
  /** The zone a time axis reads: UTC (default) or the viewer's local zone; the data is never shifted. */
  readonly timeZone = input<ChartTimeZone>('utc');
  /**
   * F-069-T01: on a time axis, label each point (its name, the readout and the data table) with the full date and
   * time, `YYYY-MM-DD HH:mm` in `timeZone`, whatever the span; the axis ticks keep their short labels. Off by default.
   */
  readonly fullPointTime = input(false, { transform: booleanAttribute });
  /** F-108-T01: the locale a time axis writes its week and month ticks in. */
  readonly locale = input('en-GB');
  readonly series = input<readonly LineChartSeries[]>([]);
  readonly bands = input<readonly LineChartBand[]>([]);
  readonly markers = input<readonly LineChartMarker[]>([]);
  readonly domainX = input<readonly [number, number] | null>(null);
  readonly domainY = input<readonly [number, number] | null>(null);
  readonly height = input(200, { transform: (v: unknown) => numberAttribute(v, 200) });
  /** Said when nothing can be drawn, and in the data table for a missing point (`y: null`). */
  readonly emptyText = input('No data');
  readonly tableLabel = input('Data table');
  readonly legendLabel = input('Series');
  readonly xHeader = input('X');
  readonly yHeader = input('Value');

  readonly pointSelect = output<LineChartSelection>();

  protected readonly pad = PAD;
  private readonly uid = nextLineChartId++;
  protected readonly svgTitleId = `bx-line-title-${this.uid}`;
  protected readonly svgDescId = `bx-line-desc-${this.uid}`;
  private readonly datumEls = viewChildren<ElementRef<SVGGElement>>('datumEl');
  private readonly svgEl = viewChild<ElementRef<SVGSVGElement>>('svgEl');
  private readonly width = chartWidth(this.svgEl);

  private formatX(x: number, span: number): string {
    return this.axisMode() === 'time'
      ? formatChartTime(x, span, this.timeZone())
      : formatChartNumber(x);
  }

  /** A point's own x label: the full date and time when `fullPointTime` is on a time axis. */
  private formatPointX(x: number, span: number): string {
    return this.axisMode() === 'time' && this.fullPointTime()
      ? formatChartStamp(x, this.timeZone())
      : this.formatX(x, span);
  }

  private formatY(y: number): string {
    const u = this.unit();
    return u ? `${formatChartNumber(y)} ${u}` : formatChartNumber(y);
  }

  /** Legend series keys toggled off by the user; resets when `series` changes. */
  protected readonly hidden = linkedSignal<readonly LineChartSeries[], ReadonlySet<string>>({
    source: this.series,
    computation: () => new Set(),
  });

  protected toggleLegend(key: string): void {
    if (key.startsWith('band-')) return;
    this.hidden.update((set) => toggleChartKey(set, key));
  }

  protected readonly cleanedSeries = computed(() => {
    const raw = this.series()
      .map((s) => ({
        ...s,
        points: s.points.filter(
          (p) => Number.isFinite(p.x) && (p.y === null || Number.isFinite(p.y)),
        ),
      }))
      .filter((s) => s.points.some(hasValue));
    return raw.map((s, idx) => ({
      ...s,
      key: s.id ?? `${idx}-${s.name}`,
      tone: seriesTone(idx, s.tone),
      dash: seriesDash(idx, raw.length),
      shape: seriesShape(idx),
      last: s.points.filter(hasValue).at(-1)!,
    }));
  });

  protected readonly model = computed(() => {
    const hidden = this.hidden();
    const cleaned = this.cleanedSeries().filter((s) => !hidden.has(s.key));
    if (!cleaned.length) return null;

    const rawH = this.height();
    const h = Number.isFinite(rawH) && rawH > 0 ? Math.max(120, rawH) : 200;
    const allX = cleaned.flatMap((s) => s.points.map((p) => p.x));
    const xDom = validDomain(this.domainX()) ?? linearDomain(allX);
    const x0 = xDom[0];
    const x1 = Math.max(xDom[1], x0 + 1e-6);
    const xSpan = x1 - x0;

    const visibleBands = this.bands().filter((b) => {
      const bf = b.from ?? x0;
      const bt = b.to ?? x1;
      return (
        Number.isFinite(b.min) &&
        Number.isFinite(b.max) &&
        Number.isFinite(bf) &&
        Number.isFinite(bt) &&
        bt > x0 &&
        bf < x1
      );
    });
    const allY = [
      ...cleaned.flatMap((s) => s.points.filter(hasValue).map((p) => p.y)),
      ...visibleBands.flatMap((b) => [b.min, b.max]),
    ];
    const yAxis = niceLinearTicks(validDomain(this.domainY()) ?? linearDomain(allY), 4, {
      integerValues: allY.every((v) => Number.isInteger(v)),
    });
    const yDom = yAxis.domain;

    const w = this.width();
    const scaleX = linearScale([x0, x1], [PAD.l, w - PAD.r], true);
    const scaleY = linearScale(yDom, [h - PAD.b, PAD.t]);

    const points: RenderedPoint[] = [];
    let flatIndex = 0;
    const lines = cleaned.map((s) => {
      const color = chartToneColor(s.tone);
      // A null point ends a run; each run of two or more points is one subpath.
      const runs: ValuePoint[][] = [[]];
      for (const p of s.points) {
        if (hasValue(p)) runs.at(-1)!.push(p);
        else runs.push([]);
      }
      const path = runs
        .filter((run) => run.length >= 2)
        .map((run) =>
          run
            .map((p, i) => `${i ? 'L' : 'M'}${scaleX(p.x).toFixed(1)},${scaleY(p.y).toFixed(1)}`)
            .join(''),
        )
        .join('');
      const valued = s.points.filter(hasValue);
      for (const p of valued) {
        const xLabel = p.label ?? this.formatPointX(p.x, xSpan);
        const yLabel = this.formatY(p.y);
        points.push({
          flatIndex: flatIndex++,
          seriesName: s.name,
          xVal: p.x,
          yVal: p.y,
          cx: Number(scaleX(p.x).toFixed(1)),
          cy: Number(scaleY(p.y).toFixed(1)),
          color,
          shape: s.shape,
          ariaLabel: `${s.name}, ${xLabel}: ${yLabel}`,
        });
      }
      return {
        key: s.key,
        name: s.name,
        points: s.points,
        count: valued.length,
        tone: s.tone,
        color,
        dash: s.dash,
        shape: s.shape,
        path,
        last: s.last,
      };
    });

    const yTicks = yAxis.ticks.map((v) => ({
      v,
      y: Number(scaleY(v).toFixed(1)),
      text: formatChartNumber(v),
    }));

    const bands = visibleBands.map((b) => {
      const bx0 = scaleX(b.from ?? x0);
      const bx1 = scaleX(b.to ?? x1);
      const byTop = scaleY(b.max);
      const byBot = scaleY(b.min);
      return {
        x: bx0,
        w: Math.max(0, bx1 - bx0),
        y: Math.min(byTop, byBot),
        h: Math.abs(byBot - byTop),
        color: chartToneColor(b.tone ?? 'ok'),
        label: b.label,
        tone: b.tone ?? 'ok',
      };
    });

    const markers = this.markers()
      .filter((m) => Number.isFinite(m.at) && m.at >= x0 && m.at <= x1)
      .map((m) => ({ x: Number(scaleX(m.at).toFixed(1)), label: m.label }));

    const summaryParts = lines.map((l) => {
      const noun = l.count === 1 ? '1 point' : `${l.count} points`;
      return `${l.name} (${noun}, latest ${this.formatY(l.last.y)})`;
    });
    const markerNote = markers.length
      ? ` Markers: ${markers.map((mk) => mk.label).join(', ')}.`
      : '';

    const xTicks =
      this.axisMode() === 'time'
        ? chartTimeTicks(x0, x1, w - PAD.l - PAD.r, this.timeZone(), this.locale()).map((t) => {
            const x = Number(scaleX(t.at).toFixed(1));
            return { ...t, x, anchor: x > w - PAD.r - 32 ? 'end' : 'middle' };
          })
        : [];

    return {
      w,
      h,
      xSpan,
      xTicks,
      lines,
      points,
      yTicks,
      bands,
      markers,
      xStart: this.formatX(x0, xSpan),
      xMid: points.length > 2 ? this.formatX(x0 + xSpan / 2, xSpan) : '',
      xEnd: this.formatX(x1, xSpan),
      summary: `${this.label()}: ${summaryParts.join('; ')}.${markerNote}`,
    };
  });

  protected readonly descText = computed(() => this.description() || this.model()?.summary || '');
  private readonly words = chartWords(() => this.model()?.points);
  protected readonly tabStopIndex = linkedSignal({ source: this.words, computation: () => 0 });
  protected readonly focusedIndex = linkedSignal({ source: this.words, computation: () => -1 });
  protected readonly hoveredIndex = linkedSignal({ source: this.words, computation: () => -1 });
  protected readonly activeIndex = computed(() => {
    const f = this.focusedIndex();
    return f >= 0 ? f : this.hoveredIndex();
  });

  protected readonly metaText = computed(() => {
    const m = this.model();
    if (!m || m.lines.length !== 1) return '';
    return this.formatY(m.lines[0]!.last.y);
  });

  protected readonly activeReadout = computed(() => {
    const m = this.model();
    const idx = this.activeIndex();
    if (!m || idx < 0 || idx >= m.points.length) return '';
    return m.points[idx]!.ariaLabel;
  });

  protected readonly legendItems = computed<ChartLegendItem[]>(() => {
    const all = this.cleanedSeries();
    if (!all.length) return [];
    const hidden = this.hidden();
    const items: ChartLegendItem[] =
      all.length > 1
        ? all.map((l) => ({
            key: l.key,
            label: l.name,
            tone: l.tone,
            dash: l.dash,
            shape: l.shape,
            hidden: hidden.has(l.key),
            detail: this.formatY(l.last.y),
          }))
        : [];
    const m = this.model();
    for (const [i, b] of (m?.bands ?? []).entries()) {
      if (b.label) {
        items.push({ key: `band-${i}`, label: b.label, tone: b.tone });
      }
    }
    return items;
  });

  protected readonly tableData = computed<ChartTable>(() => {
    const m = this.model();
    if (!m) return { caption: this.label(), headers: [], rows: [] };
    const multi = m.lines.length > 1;
    const yHead = this.unit() ? `${this.yHeader()} (${this.unit()})` : this.yHeader();
    const headers = multi ? [this.legendLabel(), this.xHeader(), yHead] : [this.xHeader(), yHead];
    const rows = m.lines.flatMap((l) =>
      l.points.map((p) => {
        const xText = p.label ?? this.formatPointX(p.x, m.xSpan);
        const yText = p.y === null ? this.emptyText() : formatChartNumber(p.y);
        return multi ? [l.name, xText, yText] : [xText, yText];
      }),
    );
    return { caption: this.label(), headers, rows };
  });

  protected diamondPoints(cx: number, cy: number, r: number): string {
    return `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
  }

  protected trianglePoints(cx: number, cy: number, r: number): string {
    return `${cx},${cy - r} ${cx + r},${cy + r} ${cx - r},${cy + r}`;
  }

  protected onFocus(index: number): void {
    this.tabStopIndex.set(index);
    this.focusedIndex.set(index);
  }

  protected onBlur(index: number): void {
    if (this.focusedIndex() === index) this.focusedIndex.set(-1);
  }

  protected onLeave(index: number): void {
    if (this.hoveredIndex() === index) this.hoveredIndex.set(-1);
  }

  protected selectPoint(p: RenderedPoint): void {
    this.tabStopIndex.set(p.flatIndex);
    this.focusedIndex.set(p.flatIndex);
    this.pointSelect.emit({ series: p.seriesName, x: p.xVal, y: p.yVal });
  }

  protected onKey(event: KeyboardEvent, p: RenderedPoint): void {
    const m = this.model();
    if (!m) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectPoint(p);
      return;
    }
    const next = stepChartIndex(event.key, p.flatIndex, m.points.length);
    if (next !== null) {
      event.preventDefault();
      this.tabStopIndex.set(next);
      this.focusedIndex.set(next);
      this.datumEls()[next]?.nativeElement.focus();
    }
  }
}
