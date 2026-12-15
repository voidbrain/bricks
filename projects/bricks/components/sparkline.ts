import { Component, booleanAttribute, computed, input } from '@angular/core';
import { type ChartTone, chartToneColor, formatChartNumber, linearScale } from './chart-base';

/** The words of a sparkline's description, English by default. */
export interface SparklineLabels {
  readonly latest: string;
  readonly min: string;
  readonly max: string;
  readonly empty: string;
}

const DEFAULT_LABELS: SparklineLabels = {
  latest: 'latest',
  min: 'min',
  max: 'max',
  empty: 'no samples',
};

const round = (v: number) => Number(v.toFixed(2));

/**
 * F-057-T01: the line (and the fill under it) of `values`, oldest first, across a 0–100 wide box `height` high,
 * `min` at the bottom and `max` at the top (1 unit in, so the stroke shows); a null sample breaks the line.
 */
export function sparklinePaths(
  values: readonly (number | null)[],
  min: number,
  max: number,
  height: number,
): { readonly line: string; readonly area: string } {
  const flat = Math.abs(max - min) < 1e-12;
  const y = flat ? () => height / 2 : linearScale([min, max], [height - 1, 1]);
  if (values.length === 1 && values[0] !== null) {
    const v = round(y(values[0]!));
    return {
      line: `M 0 ${v} L 100 ${v}`,
      area: `M 0 ${v} L 100 ${v} L 100 ${height} L 0 ${height} Z`,
    };
  }
  const step = values.length > 1 ? 100 / (values.length - 1) : 0;
  const runs: [number, number][][] = [];
  let run: [number, number][] | null = null;
  values.forEach((v, i) => {
    if (v === null || !Number.isFinite(v)) {
      run = null;
      return;
    }
    if (!run) runs.push((run = []));
    run.push([round(i * step), round(y(v))]);
  });
  const draw = (r: [number, number][]) =>
    r.map(([x, v], i) => `${i ? 'L' : 'M'} ${x} ${v}`).join(' ');
  return {
    line: runs.map(draw).join(' '),
    area: runs
      .filter((r) => r.length > 1)
      .map((r) => `${draw(r)} L ${r[r.length - 1]![0]} ${height} L ${r[0]![0]} ${height} Z`)
      .join(' '),
  };
}

let nextSparklineId = 0;

/**
 * A small trend line of recent samples (F-057-T01), with no axes, labels or table: `values` oldest first, a null
 * for a missing sample (a gap), `min` and `max` fixed or else from the data, the line in a chart `tone` and an
 * optional `fill` under it. It fills its container's width at `height` px (24 by default). An image named by
 * `label`, its description the latest, min and max in `labels`' words. No motion.
 */
@Component({
  selector: 'bx-sparkline',
  template: `
    <svg
      role="img"
      width="100%"
      [attr.height]="height()"
      [attr.viewBox]="'0 0 100 ' + height()"
      preserveAspectRatio="none"
      [attr.aria-label]="label()"
      [attr.aria-describedby]="descId"
    >
      <desc [id]="descId">{{ summary() }}</desc>
      @if (fill()) {
        <path class="bx-sparkline-area" [attr.d]="paths().area" [attr.fill]="color()" />
      }
      <path
        class="bx-sparkline-line"
        [attr.d]="paths().line"
        fill="none"
        [attr.stroke]="color()"
        stroke-width="1.5"
        stroke-linejoin="round"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    svg {
      display: block;
      overflow: visible;
    }
    .bx-sparkline-area {
      opacity: 0.2;
    }
  `,
})
export class BxSparkline {
  readonly label = input.required<string>();
  readonly values = input<readonly (number | null)[]>([]);
  /** The bottom of the box; null takes the lowest sample. */
  readonly min = input<number | null>(null);
  /** The top of the box; null takes the highest sample. */
  readonly max = input<number | null>(null);
  readonly height = input(24);
  readonly tone = input<ChartTone>('accent');
  readonly fill = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<SparklineLabels>>({});

  protected readonly descId = `bx-sparkline-${++nextSparklineId}`;
  protected readonly color = computed(() => chartToneColor(this.tone()));

  private readonly known = computed(() =>
    this.values().filter((v): v is number => v !== null && Number.isFinite(v)),
  );

  protected readonly paths = computed(() => {
    const known = this.known();
    const lo = this.min() ?? (known.length ? Math.min(...known) : 0);
    const hi = this.max() ?? (known.length ? Math.max(...known) : 1);
    return sparklinePaths(this.values(), lo, hi, this.height());
  });

  protected readonly summary = computed(() => {
    const w = { ...DEFAULT_LABELS, ...this.labels() };
    const known = this.known();
    if (!known.length) return w.empty;
    const n = formatChartNumber;
    return `${w.latest} ${n(known[known.length - 1]!)}, ${w.min} ${n(Math.min(...known))}, ${w.max} ${n(Math.max(...known))}`;
  });
}
