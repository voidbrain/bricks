import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  type ElementRef,
  type Signal,
  type WritableSignal,
  computed,
  effect,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { cssVar } from '@voidbrain/bricks/tokens';
import { BxDisclosure } from './disclosure';

export const CHART_TONES = [
  'accent',
  'green',
  'orange',
  'blue',
  'violet',
  'info',
  'ok',
  'warn',
  'danger',
  'neutral',
] as const;
export type ChartTone = (typeof CHART_TONES)[number];

/** Default series palette: distinct semantic tokens that meet 4.5:1 on every theme surface. */
export const DEFAULT_SERIES_TONES: readonly ChartTone[] = [
  'accent',
  'green',
  'orange',
  'blue',
  'info',
  'warn',
];

export const CHART_SHAPES = ['circle', 'square', 'diamond', 'triangle'] as const;
export type ChartShape = (typeof CHART_SHAPES)[number];

const DASH_PATTERNS = ['', '6 3', '2 3', '8 3 2 3'] as const;

/**
 * Fill overlays on a 12-unit tile, drawn in the plot colour over a series' tone so filled shapes (bars, segments,
 * slices) differ without colour: none, hatch, dots, cross, back hatch, stripes; one per default tone (F-014-T05).
 */
export const CHART_PATTERNS = [
  '',
  'M0,12L12,0M-3,3L3,-3M9,15L15,9',
  'M3,3h3v3h-3zM9,9h3v3h-3z',
  'M0,6H12M6,0V12',
  'M0,0L12,12M-3,9L3,15M9,-3L15,3',
  'M0,3H12M0,9H12',
] as const;

/**
 * The fill overlay (a `CHART_PATTERNS` path, `''` for none) for series `index`. B-048-T01: the pattern steps once per
 * full turn of the default tones, so the first 36 default series each have their own tone and pattern pair (series 7
 * is the first tone with the next pattern, not series 1 again); the first six keep one pattern each.
 */
export function seriesPattern(index: number): string {
  const turn = Math.floor(index / DEFAULT_SERIES_TONES.length);
  return CHART_PATTERNS[(index + turn) % CHART_PATTERNS.length]!;
}

/** Maps a `ChartTone` to its semantic CSS custom property (`var(--bx-…)`). */
export function chartToneColor(tone: ChartTone): string {
  switch (tone) {
    case 'green':
      return cssVar('--bx-series-green');
    case 'orange':
      return cssVar('--bx-series-orange');
    case 'blue':
      return cssVar('--bx-series-blue');
    case 'violet':
      return cssVar('--bx-series-violet');
    case 'neutral':
      return cssVar('--bx-series-neutral');
    case 'info':
      return cssVar('--bx-info');
    case 'ok':
      return cssVar('--bx-ok');
    case 'warn':
      return cssVar('--bx-warn');
    case 'danger':
      return cssVar('--bx-danger');
    default:
      return cssVar('--bx-accent');
  }
}

export function seriesTone(index: number, explicit?: ChartTone): ChartTone {
  return explicit ?? DEFAULT_SERIES_TONES[index % DEFAULT_SERIES_TONES.length]!;
}

/** Stroke dash pattern for series `index` when more than one series is drawn, so lines differ without colour. */
export function seriesDash(index: number, totalSeries = 2): string {
  return totalSeries <= 1 ? '' : DASH_PATTERNS[index % DASH_PATTERNS.length]!;
}

/** Point glyph shape for series `index` so points differ without colour. */
export function seriesShape(index: number): ChartShape {
  return CHART_SHAPES[index % CHART_SHAPES.length]!;
}

/** Computes a `[min, max]` domain from values, handling empty or flat inputs and optional zero baseline. */
export function linearDomain(
  values: readonly number[],
  options?: { readonly includeZero?: boolean; readonly padRatio?: number },
): readonly [number, number] {
  const finite = values.filter((v) => Number.isFinite(v));
  if (!finite.length) return [0, 1];
  let lo = Math.min(...finite);
  let hi = Math.max(...finite);
  if (options?.includeZero) {
    lo = Math.min(lo, 0);
    hi = Math.max(hi, 0);
  }
  if (hi - lo < 1e-9) {
    if (options?.includeZero && lo === 0) {
      hi = 1;
    } else {
      lo -= 1;
      hi += 1;
    }
  } else if (options?.padRatio) {
    const pad = (hi - lo) * options.padRatio;
    if (!(options.includeZero && lo === 0)) lo -= pad;
    if (!(options.includeZero && hi === 0)) hi += pad;
  }
  return [lo, hi];
}

/** Maps a value in `domain` linearly onto `range`, clamped to `domain` when `clamp` is true. */
export function linearScale(
  domain: readonly [number, number],
  range: readonly [number, number],
  clamp = false,
): (value: number) => number {
  const span = domain[1] - domain[0];
  return (value: number) => {
    if (Math.abs(span) < 1e-12) return range[0];
    const v = clamp
      ? Math.min(Math.max(value, Math.min(domain[0], domain[1])), Math.max(domain[0], domain[1]))
      : value;
    return range[0] + ((v - domain[0]) / span) * (range[1] - range[0]);
  };
}

/** Nice tick step for `count` ticks across `span` (B-003): 1/2/5 × 10ⁿ, never below 1 for integer values. */
function niceStep(span: number, count: number, integerValues: boolean): number {
  const raw = span / (count - 1);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const error = raw / pow;
  const step =
    pow *
    (error >= Math.sqrt(50) ? 10 : error >= Math.sqrt(10) ? 5 : error >= Math.sqrt(2) ? 2 : 1);
  return integerValues ? Math.max(1, step) : step;
}

/** Drop float noise from a tick multiple without changing its value. */
function niceRound(value: number): number {
  return Number(value.toPrecision(12));
}

/**
 * Nice 1/2/5 × 10ⁿ ticks across `domain` (`count` >= 2) with the domain extended to the first and last
 * nice tick, like d3's `nice`, so axis labels are round and the round top tick covers the data (B-003).
 * `integerValues` keeps the step at 1 or more when the plotted values are all integers, so a count axis
 * never shows decimals. A zero-span domain stays safe: the domain is kept, with one tick at it.
 */
export function niceLinearTicks(
  domain: readonly [number, number],
  count = 4,
  options?: { readonly integerValues?: boolean },
): { readonly domain: readonly [number, number]; readonly ticks: number[] } {
  const n = Math.max(2, Math.trunc(count));
  let [lo, hi] = domain;
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return { domain: [0, 1], ticks: [0, 1] };
  if (hi < lo) [lo, hi] = [hi, lo];
  const span = hi - lo;
  if (span < 1e-12) return { domain: [lo, hi], ticks: [niceRound(lo)] };
  const step = niceStep(span, n, options?.integerValues ?? false);
  const start = Math.floor(niceRound(lo / step)) * step;
  const stop = Math.ceil(niceRound(hi / step)) * step;
  const k = Math.round((stop - start) / step);
  const ticks = Array.from({ length: k + 1 }, (_, i) => niceRound(start + i * step));
  return { domain: [ticks[0]!, ticks[k]!], ticks };
}

/** Nice (1/2/5 × 10ⁿ) tick values covering `domain` (`count` >= 2); use `niceLinearTicks` when the scale needs the extended domain too (B-003). */
export function linearTicks(domain: readonly [number, number], count = 4): number[] {
  return niceLinearTicks(domain, count).ticks;
}

/** The thickest a bar or stacked column is drawn, in CSS pixels (B-004): a few categories leave space. */
export const CHART_BAR_MAX = 40;

/**
 * Slots for `count` bars across `range`: the slot step, the bar width and each bar's start; `gap` (0–1) of a slot
 * stays empty, and a bar is never thicker than `max` (centred in its slot).
 */
export function bandScale(
  count: number,
  range: readonly [number, number],
  gap = 0.3,
  max = Number.POSITIVE_INFINITY,
): { readonly step: number; readonly width: number; readonly start: (index: number) => number } {
  const step = count > 0 ? (range[1] - range[0]) / count : 0;
  const width = Math.min(step * (1 - gap), max);
  return { step, width, start: (index) => range[0] + step * index + (step - width) / 2 };
}

/** The `orientation` inputs of `bx-bar-chart` and `bx-stacked-bar-chart` (F-019). */
export const CHART_ORIENTATIONS = ['horizontal', 'vertical'] as const;
export type ChartOrientation = (typeof CHART_ORIENTATIONS)[number];

/** Input guard (F-019): an `orientation` that is neither value reads as `fallback`, like the other guard transforms. */
export function toChartOrientation(
  value: unknown,
  fallback: ChartOrientation = 'vertical',
): ChartOrientation {
  return (CHART_ORIENTATIONS as readonly unknown[]).includes(value)
    ? (value as ChartOrientation)
    : fallback;
}

/** Average advance of one character of the 14 px category label font (B-005), in CSS pixels. */
const CHART_LABEL_ADVANCE = 8.3;

/** Estimated drawn width of a category label in CSS pixels: characters × the advance of the 14 px label font. */
export function chartLabelWidth(label: string): number {
  return label.length * CHART_LABEL_ADVANCE;
}

/** The widest a category label is drawn, in CSS pixels (B-004, B-005); a longer name is cut by `fitChartLabel`. */
export const CHART_LABEL_MAX = 160;

/** A category label cut to `CHART_LABEL_MAX` with an ellipsis (B-004); the chart shows the full name as a tooltip. */
export function fitChartLabel(label: string): string {
  if (chartLabelWidth(label) <= CHART_LABEL_MAX) return label;
  return `${label.slice(0, Math.floor(CHART_LABEL_MAX / CHART_LABEL_ADVANCE) - 1).trimEnd()}…`;
}

/** The width a chart lays out in before its SVG is measured (and in tests without layout). */
const CHART_DEFAULT_WIDTH = 800;

/**
 * The drawn content width of a chart's `<svg>` in CSS pixels (B-004), followed with a `ResizeObserver`: a chart
 * lays out in that width so its viewBox maps one unit to one pixel and its text keeps the theme size, whatever
 * the card's width. Call it in an injection context.
 */
export function chartWidth(svg: Signal<ElementRef<SVGSVGElement> | undefined>): Signal<number> {
  const width = signal(CHART_DEFAULT_WIDTH);
  effect((onCleanup) => {
    const el = svg()?.nativeElement;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry!.contentRect.width);
      if (w > 0) width.set(w);
    });
    observer.observe(el);
    onCleanup(() => observer.disconnect());
  });
  return width.asReadonly();
}

/**
 * Category-label rotation for a column chart (F-019-T01): −45° when the widest label's diagonal footprint
 * (0.71 × its estimated width) fits inside the band step, −90° when it does not. `depth` is the space the
 * labels need below the value axis. The width is an estimate on purpose: these SVG texts have no layout
 * to measure in tests, so the fit rule is the character count against the step, pinned by the specs.
 */
export function categoryLabelRotation(
  labels: readonly string[],
  step: number,
): { readonly angle: 45 | 90; readonly depth: number } {
  const widest = labels.length ? Math.max(...labels.map(chartLabelWidth)) : 0;
  const diagonal = widest * Math.SQRT1_2;
  return diagonal <= step ? { angle: 45, depth: diagonal } : { angle: 90, depth: widest };
}

/** A share of a whole as text, `40 %`, one decimal at most. */
export function formatChartShare(part: number, whole: number): string {
  if (!(whole > 0) || !Number.isFinite(part)) return '—';
  return `${Number(((part / whole) * 100).toFixed(1))} %`;
}

/** Concise axis and table number formatter with no trailing `.00` noise. */
export function formatChartNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 1000 && Number.isInteger(value)) return String(value);
  const rounded = Number(value.toFixed(2));
  return String(rounded);
}

/** The zone a chart's time axis reads: UTC (the default) or the viewer's local zone (F-016-T01). */
export type ChartTimeZone = 'utc' | 'local';

/**
 * Formats a timestamp (`ms`) as `HH:mm` within a 48 h span, otherwise `MM-DD`, in `zone` (UTC by default).
 * Local labels use the Date local getters, which the engine resolves through the host IANA time-zone database,
 * so DST transitions read the viewer's wall clock; the instant itself is never shifted.
 */
export function formatChartTime(ms: number, spanMs: number, zone: ChartTimeZone = 'utc'): string {
  if (!Number.isFinite(ms)) return '—';
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  const local = zone === 'local';
  if (spanMs <= 48 * 3_600_000) {
    const hours = local ? d.getHours() : d.getUTCHours();
    const minutes = local ? d.getMinutes() : d.getUTCMinutes();
    return `${pad(hours)}:${pad(minutes)}`;
  }
  const month = local ? d.getMonth() : d.getUTCMonth();
  const day = local ? d.getDate() : d.getUTCDate();
  return `${pad(month + 1)}-${pad(day)}`;
}

/** A time axis shorter than this keeps its start, middle and end labels (F-108-T01). */
const TIME_TICKS_MIN_SPAN = 14 * 86_400_000;
/** Up to this span the ticks stand at weeks, past it at months (F-108-T01). */
const TIME_TICKS_WEEK_MAX_SPAN = 120 * 86_400_000;
/** The room one dated tick label needs, in CSS pixels. */
const TIME_TICK_ROOM = 56;

export interface ChartTimeTick {
  readonly at: number;
  readonly text: string;
}

/**
 * F-108-T01: the dated ticks of a time axis over `[from, to]` (ms): at Mondays (`6 Dec`) over a few weeks, at the
 * first of each month (`Dec`, with the year on the first tick shown of a new one) over months, written in `locale`'s
 * words and read in `zone`. A span under two weeks has none (the chart keeps its start, middle and end labels).
 * Ticks are thinned to every n-th so they keep `TIME_TICK_ROOM` px each inside `plotWidth`.
 */
export function chartTimeTicks(
  from: number,
  to: number,
  plotWidth: number,
  zone: ChartTimeZone = 'utc',
  locale = 'en-GB',
): ChartTimeTick[] {
  const span = to - from;
  if (!(span > TIME_TICKS_MIN_SPAN) || !Number.isFinite(span)) return [];
  const utc = zone !== 'local';
  const get = (d: Date) =>
    utc
      ? { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay() }
      : { y: d.getFullYear(), m: d.getMonth(), d: d.getDate(), wd: d.getDay() };
  const make = (y: number, m: number, d: number) =>
    (utc ? new Date(Date.UTC(y, m, d)) : new Date(y, m, d)).getTime();
  const weekly = span <= TIME_TICKS_WEEK_MAX_SPAN;
  const start = get(new Date(from));
  const ats: number[] = [];
  if (weekly) {
    const back = (start.wd + 6) % 7; // days since Monday
    for (let i = 0; ; i++) {
      const at = make(start.y, start.m, start.d - back + i * 7);
      if (at > to) break;
      if (at >= from) ats.push(at);
    }
  } else {
    for (let i = 0; ; i++) {
      const at = make(start.y, start.m + i, 1);
      if (at > to) break;
      if (at >= from) ats.push(at);
    }
  }
  const zoneOption = utc ? { timeZone: 'UTC' } : {};
  const write = (at: number, options: Intl.DateTimeFormatOptions) =>
    new Date(at).toLocaleDateString(locale, { ...options, ...zoneOption });
  const stride = Math.max(1, Math.ceil((ats.length * TIME_TICK_ROOM) / Math.max(1, plotWidth)));
  const shown = ats.filter((_, i) => i % stride === 0);
  const year = (at: number) => get(new Date(at)).y;
  return shown.map((at, i) => ({
    at,
    text: weekly
      ? write(at, { day: 'numeric', month: 'short' })
      : write(
          at,
          i > 0 && year(at) !== year(shown[i - 1]!)
            ? { month: 'short', year: 'numeric' }
            : { month: 'short' },
        ),
  }));
}

/**
 * F-069-T01: a point's full date and time, `YYYY-MM-DD HH:mm`, in `zone` (UTC by default) whatever the span, read
 * with the same getters as `formatChartTime`.
 */
export function formatChartStamp(ms: number, zone: ChartTimeZone = 'utc'): string {
  if (!Number.isFinite(ms)) return '—';
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  const local = zone === 'local';
  const year = local ? d.getFullYear() : d.getUTCFullYear();
  const month = local ? d.getMonth() : d.getUTCMonth();
  const day = local ? d.getDate() : d.getUTCDate();
  const hours = local ? d.getHours() : d.getUTCHours();
  const minutes = local ? d.getMinutes() : d.getUTCMinutes();
  return `${year}-${pad(month + 1)}-${pad(day)} ${pad(hours)}:${pad(minutes)}`;
}

/** Roving-tabindex keyboard step across `count` focusable chart items; returns the next index or `null`. */
export function stepChartIndex(key: string, current: number, count: number): number | null {
  if (count <= 0) return null;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/**
 * What a chart's items say, as one text: it changes with the data and not with the layout, so the value being read
 * outlives a new width (B-149).
 */
export function chartWords(
  items: () => readonly { readonly ariaLabel: string }[] | undefined,
): Signal<string> {
  return computed(() => JSON.stringify(items()?.map((item) => item.ariaLabel) ?? []));
}

/**
 * Roving keyboard focus, focus and hover across a chart's focusable items, reset whenever `source` changes (a chart gives
 * its `chartWords`): one tab stop, arrows, Home and End move it; the readout follows focus, else hover.
 */
export class ChartRoving {
  readonly tabStop: WritableSignal<number>;
  readonly focused: WritableSignal<number>;
  readonly hovered: WritableSignal<number>;
  readonly active: Signal<number>;

  constructor(source: Signal<unknown>) {
    this.tabStop = linkedSignal({ source, computation: () => 0 });
    this.focused = linkedSignal({ source, computation: () => -1 });
    this.hovered = linkedSignal({ source, computation: () => -1 });
    this.active = computed(() => (this.focused() >= 0 ? this.focused() : this.hovered()));
  }

  focus(index: number): void {
    this.tabStop.set(index);
    this.focused.set(index);
  }

  blur(index: number): void {
    if (this.focused() === index) this.focused.set(-1);
  }

  leave(index: number): void {
    if (this.hovered() === index) this.hovered.set(-1);
  }

  /** Moves focus for an arrow, Home or End key and returns the index to focus, else `null`. */
  move(event: KeyboardEvent, index: number, count: number): number | null {
    const next = stepChartIndex(event.key, index, count);
    if (next === null) return null;
    event.preventDefault();
    this.focus(next);
    return next;
  }
}

/** Returns a new Set with `key` toggled (added if absent, removed if present). */
export function toggleChartKey(current: ReadonlySet<string>, key: string): ReadonlySet<string> {
  const next = new Set(current);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

export interface ChartLegendItem {
  readonly key: string;
  readonly label: string;
  readonly tone: ChartTone;
  readonly dash?: string;
  readonly shape?: ChartShape;
  /** A `CHART_PATTERNS` overlay for a filled swatch. */
  readonly pattern?: string;
  readonly detail?: string;
  /** True when the user toggled this series/slice off in an interactive legend. */
  readonly hidden?: boolean;
}

export interface ChartTable {
  readonly caption: string;
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

let nextFrameId = 0;

/**
 * Shared frame for every bricks chart (F-014-T03): a named `<figure>` with header and meta, empty state,
 * live active-datum readout, non-colour legend swatches, and a `<bx-disclosure>` data-table fallback.
 */
@Component({
  selector: 'bx-chart-frame',
  imports: [BxDisclosure, NgTemplateOutlet],
  template: `
    <figure class="bx-chart-frame-frame" [attr.aria-labelledby]="titleId">
      <figcaption class="bx-chart-frame-head">
        <span class="bx-chart-frame-title" [id]="titleId">{{ label() }}</span>
        @if (meta()) {
          <span class="bx-chart-frame-meta">{{ meta() }}</span>
        }
      </figcaption>
      @if (empty()) {
        <p class="bx-chart-frame-empty">{{ emptyText() }}</p>
      } @else {
        <div class="bx-chart-frame-canvas">
          <ng-content />
        </div>
        <p class="bx-chart-frame-readout" [attr.aria-hidden]="activeText() ? null : 'true'">{{ activeText() }}</p>
      }
      @if (legend().length > 0) {
        <ul class="bx-chart-frame-legend" [attr.aria-label]="legendLabel()">
          @for (item of legend(); track item.key) {
            <li class="bx-chart-frame-legend-item">
              <ng-template #legendContent>
                <svg class="bx-chart-frame-swatch" viewBox="0 0 20 12" aria-hidden="true">
                  @if (item.dash !== undefined || item.shape !== undefined) {
                    <line
                      x1="1"
                      y1="6"
                      x2="19"
                      y2="6"
                      [style.stroke]="toneColor(item.tone)"
                      [attr.stroke-dasharray]="item.dash || null"
                      stroke-width="2"
                    />
                    @switch (item.shape) {
                      @case ('square') {
                        <rect
                          x="7"
                          y="3"
                          width="6"
                          height="6"
                          [style.fill]="toneColor(item.tone)"
                        />
                      }
                      @case ('diamond') {
                        <polygon
                          points="10,2 14,6 10,10 6,6"
                          [style.fill]="toneColor(item.tone)"
                        />
                      }
                      @case ('triangle') {
                        <polygon
                          points="10,2 14,10 6,10"
                          [style.fill]="toneColor(item.tone)"
                        />
                      }
                      @default {
                        <circle cx="10" cy="6" r="3" [style.fill]="toneColor(item.tone)" />
                      }
                    }
                  } @else {
                    <rect
                      x="2"
                      y="1"
                      width="16"
                      height="10"
                      rx="2"
                      [style.fill]="toneColor(item.tone)"
                    />
                    @if (item.pattern) {
                      <defs>
                        <pattern
                          [id]="titleId + '-swatch-' + $index"
                          width="12"
                          height="12"
                          patternUnits="userSpaceOnUse"
                          patternTransform="scale(0.5)"
                        >
                          <path class="bx-chart-frame-pattern-mark" [attr.d]="item.pattern" />
                        </pattern>
                      </defs>
                      <rect
                        x="2"
                        y="1"
                        width="16"
                        height="10"
                        rx="2"
                        [attr.fill]="'url(#' + titleId + '-swatch-' + $index + ')'"
                      />
                    }
                  }
                </svg>
                <span class="bx-chart-frame-legend-label">{{ item.label }}</span>
                @if (item.detail) {
                  <span class="bx-chart-frame-legend-detail">{{ item.detail }}</span>
                }
              </ng-template>
              @if (interactiveLegend()) {
                <button
                  type="button"
                  class="bx-chart-frame-legend-btn"
                  [class.bx-chart-frame-legend-hidden]="item.hidden"
                  [attr.aria-pressed]="!item.hidden"
                  (click)="legendToggle.emit(item.key)"
                >
                  <ng-container *ngTemplateOutlet="legendContent" />
                </button>
              } @else {
                <ng-container *ngTemplateOutlet="legendContent" />
              }
            </li>
          }
        </ul>
      }
      @if (!empty()) {
        <bx-disclosure [summary]="tableLabel()">
          <div class="bx-chart-frame-table-wrap">
            <table class="bx-chart-frame-data-table">
              <caption class="bx-sr-only">{{ table().caption }}</caption>
              <thead>
                <tr>
                  @for (header of table().headers; track $index) {
                    <th scope="col">{{ header }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of table().rows; track $index) {
                  <tr>
                    @for (cell of row; track $index; let first = $first) {
                      @if (first) {
                        <th scope="row">{{ cell }}</th>
                      } @else {
                        <td>{{ cell }}</td>
                      }
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </bx-disclosure>
      }
    </figure>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-chart-frame-frame {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-2);
      min-inline-size: 0;
    }
    .bx-chart-frame-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: var(--bx-space-2);
    }
    .bx-chart-frame-title {
      font-size: var(--bx-chart-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--bx-chart-axis);
    }
    .bx-chart-frame-meta {
      font-size: var(--bx-chart-font-size-sm);
      color: var(--bx-chart-fg);
      font-variant-numeric: tabular-nums;
    }
    .bx-chart-frame-canvas {
      min-inline-size: 0;
    }
    .bx-chart-frame-empty,
    .bx-chart-frame-readout {
      margin: 0;
      font-size: var(--bx-chart-font-size-sm);
      color: var(--bx-chart-axis);
      font-variant-numeric: tabular-nums;
    }
    .bx-chart-frame-readout {
      color: var(--bx-chart-fg);
      line-height: 1.5;
      min-block-size: 1.5em;
    }
    .bx-chart-frame-legend {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2) var(--bx-space-4);
      font-size: var(--bx-chart-font-size-sm);
      color: var(--bx-chart-fg);
    }
    .bx-chart-frame-legend-item {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-chart-frame-legend-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding: 2px 4px;
      margin: -2px -4px;
      border: 0;
      border-radius: var(--bx-radius-sm);
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .bx-chart-frame-legend-btn:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-chart-frame-legend-btn.bx-chart-frame-legend-hidden {
      color: var(--bx-chart-axis);
      text-decoration: line-through;
    }
    .bx-chart-frame-legend-btn.bx-chart-frame-legend-hidden .bx-chart-frame-swatch {
      opacity: 0.4;
    }
    .bx-chart-frame-swatch {
      inline-size: 20px;
      block-size: 12px;
      flex: none;
    }
    .bx-chart-frame-pattern-mark {
      fill: var(--bx-chart-bg);
      stroke: var(--bx-chart-bg);
      stroke-width: 2;
    }
    .bx-chart-frame-legend-detail {
      color: var(--bx-chart-axis);
      font-variant-numeric: tabular-nums;
      /* the value (h · %) never breaks inside itself; a long label wraps instead */
      white-space: nowrap;
    }
    .bx-chart-frame-table-wrap {
      overflow-x: auto;
      max-inline-size: 100%;
    }
    .bx-chart-frame-data-table {
      inline-size: 100%;
      border-collapse: collapse;
      font-size: var(--bx-chart-font-size-xs);
      color: var(--bx-chart-fg);
      font-variant-numeric: tabular-nums;
    }
    .bx-chart-frame-data-table th,
    .bx-chart-frame-data-table td {
      padding: var(--bx-space-1) var(--bx-space-2);
      border-block-end: var(--bx-line-width) solid var(--bx-chart-border);
      text-align: start;
    }
    .bx-chart-frame-data-table thead th {
      color: var(--bx-chart-axis);
      font-weight: var(--bx-font-weight-bold);
    }
  `,
})
export class BxChartFrame {
  readonly label = input.required<string>();
  readonly meta = input('');
  readonly empty = input(false);
  readonly emptyText = input('No data');
  readonly activeText = input('');
  readonly legend = input<readonly ChartLegendItem[]>([]);
  readonly legendLabel = input('Series');
  readonly interactiveLegend = input(false);
  readonly legendToggle = output<string>();
  readonly tableLabel = input('Data table');
  readonly table = input<ChartTable>({ caption: '', headers: [], rows: [] });

  protected readonly titleId = `bx-chart-title-${nextFrameId++}`;
  protected toneColor(tone: ChartTone): string {
    return chartToneColor(tone);
  }
}
