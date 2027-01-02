import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxBarChart, type BarChartDatum } from './bar-chart';
import {
  CHART_BAR_MAX,
  CHART_LABEL_MAX,
  CHART_TONES,
  bandScale,
  chartLabelWidth,
  fitChartLabel,
  formatChartShare,
  CHART_PATTERNS,
  seriesPattern,
  chartToneColor,
  type ChartTone,
  formatChartNumber,
  formatChartTime,
  formatChartStamp,
  chartTimeTicks,
  linearDomain,
  linearScale,
  linearTicks,
  niceLinearTicks,
  seriesDash,
  seriesShape,
  seriesTone,
  stepChartIndex,
} from './chart-base';
import {
  BxLineChart,
  type LineChartBand,
  type LineChartMarker,
  type LineChartSelection,
  type LineChartSeries,
} from './line-chart';
import { BxDonutChart, type DonutChartSlice } from './donut-chart';
import {
  BxStackedBarChart,
  type StackedBarSelection,
  type StackedBarSeries,
} from './stacked-bar-chart';

@Component({
  imports: [BxLineChart],
  template: `
    <bx-line-chart
      id="line"
      [label]="label()"
      [description]="description()"
      [unit]="unit()"
      [axisMode]="axisMode()"
      [timeZone]="timeZone()"
      [fullPointTime]="fullPointTime()"
      [locale]="locale()"
      [series]="series()"
      [bands]="bands()"
      [markers]="markers()"
      [height]="height()"
      emptyText="Nessun dato"
      tableLabel="Tabella dati"
      xHeader="Ciclo"
      yHeader="Resistenza"
      (pointSelect)="picked.set($event)"
    />
  `,
})
class LineHost {
  readonly label = signal('Internal resistance');
  readonly description = signal('');
  readonly unit = signal('mΩ');
  readonly axisMode = signal<'number' | 'time'>('number');
  readonly timeZone = signal<'utc' | 'local'>('utc');
  readonly fullPointTime = signal(false);
  readonly locale = signal('en-GB');
  readonly height = signal(200);
  readonly series = signal<readonly LineChartSeries[]>([
    {
      id: 'c1',
      name: 'Cell 1',
      points: [
        { x: 1, y: 12.4 },
        { x: 5, y: 14.1 },
        { x: 10, y: 16.5 },
      ],
    },
  ]);
  readonly bands = signal<readonly LineChartBand[]>([
    { min: 20, max: 30, tone: 'danger', label: 'Retire above 20 mΩ' },
  ]);
  readonly markers = signal<readonly LineChartMarker[]>([{ at: 5, label: 'Field event' }]);
  readonly picked = signal<LineChartSelection | null>(null);
}

async function renderLine() {
  const fixture = TestBed.createComponent(LineHost);
  await fixture.whenStable();
  return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

// Local-zone expectations are built with the local Date getters, so they hold in any test-machine zone (F-016).
const pad2 = (n: number) => String(n).padStart(2, '0');
const localTime = (ms: number) => {
  const d = new Date(ms);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
const localDate = (ms: number) => {
  const d = new Date(ms);
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

describe('chart-base helpers', () => {
  it('maps every chart tone to a semantic token variable and cycles defaults, dashes and shapes', () => {
    for (const tone of CHART_TONES) {
      expect(chartToneColor(tone)).toMatch(/^var\(--bx-/);
    }
    expect(seriesTone(0)).toBe('accent');
    expect(seriesTone(1, 'danger')).toBe('danger');
    expect(seriesDash(1, 1)).toBe('');
    expect(seriesDash(1, 3)).toBe('6 3');
    expect([0, 1, 2, 3].map(seriesShape)).toEqual(['circle', 'square', 'diamond', 'triangle']);
  });

  it('has a neutral ninth tone that never follows the accent (F-042-T01)', () => {
    expect(CHART_TONES).toContain('neutral');
    expect(chartToneColor('neutral' as ChartTone)).toBe('var(--bx-series-neutral)');
    expect(new Set(CHART_TONES.map((t) => chartToneColor(t))).size).toBe(CHART_TONES.length);
  });

  it('computes domains, scales, ticks, formatters and roving index steps', () => {
    expect(linearDomain([])).toEqual([0, 1]);
    expect(linearDomain([5, 5])).toEqual([4, 6]);
    expect(linearDomain([0, 0], { includeZero: true })).toEqual([0, 1]);
    expect(linearDomain([10, 20], { includeZero: true, padRatio: 0.1 })).toEqual([0, 22]);
    expect(linearDomain([-20, -10], { includeZero: true, padRatio: 0.1 })).toEqual([-22, 0]);
    const [lo, hi] = linearDomain([10, 20], { padRatio: 0.1 });
    expect(lo).toBeCloseTo(9);
    expect(hi).toBeCloseTo(21);

    const s = linearScale([0, 10], [0, 100], true);
    expect(s(5)).toBe(50);
    expect(s(-5)).toBe(0);
    expect(s(25)).toBe(100);
    expect(linearScale([3, 3], [10, 90])(3)).toBe(10);
    expect(linearTicks([0, 30], 4)).toEqual([0, 10, 20, 30]);
    expect(niceLinearTicks([5, 5], 4).ticks).toEqual([5]);

    expect(formatChartNumber(Number.NaN)).toBe('—');
    expect(formatChartNumber(0)).toBe('0');
    expect(formatChartNumber(1200)).toBe('1200');
    expect(formatChartNumber(12.345)).toBe('12.35');
    expect(formatChartTime(Number.NaN, 1000)).toBe('—');
    expect(formatChartTime(Date.UTC(2026, 10, 27, 9, 5), 6 * 3_600_000)).toBe('09:05');
    expect(formatChartTime(Date.UTC(2026, 10, 27, 9, 5), 7 * 86_400_000)).toBe('11-27');

    expect(stepChartIndex('ArrowRight', 2, 3)).toBe(0);
    expect(stepChartIndex('ArrowDown', 0, 3)).toBe(1);
    expect(stepChartIndex('ArrowLeft', 0, 3)).toBe(2);
    expect(stepChartIndex('ArrowUp', 2, 3)).toBe(1);
    expect(stepChartIndex('Home', 2, 3)).toBe(0);
    expect(stepChartIndex('End', 0, 3)).toBe(2);
    expect(stepChartIndex('Tab', 0, 3)).toBeNull();
    expect(stepChartIndex('ArrowRight', 0, 0)).toBeNull();
  });

  it('formats a time axis in the viewer local zone, holding in any machine zone (F-016)', () => {
    const ms = Date.UTC(2026, 10, 27, 9, 5);
    expect(formatChartTime(ms, 6 * 3_600_000, 'local')).toBe(localTime(ms));
    expect(formatChartTime(ms, 7 * 86_400_000, 'local')).toBe(localDate(ms));
    // The default and the explicit utc zone keep the existing UTC labels.
    expect(formatChartTime(ms, 6 * 3_600_000)).toBe('09:05');
    expect(formatChartTime(ms, 6 * 3_600_000, 'utc')).toBe('09:05');
    expect(formatChartTime(ms, 7 * 86_400_000, 'utc')).toBe('11-27');
    expect(formatChartTime(Number.NaN, 1000, 'local')).toBe('—');
  });

  it('formats a full date and time stamp in UTC or the viewer zone (F-069-T01)', () => {
    const ms = Date.UTC(2026, 10, 27, 9, 5);
    expect(formatChartStamp(ms)).toBe('2026-11-27 09:05');
    expect(formatChartStamp(ms, 'utc')).toBe('2026-11-27 09:05');
    const d = new Date(ms);
    expect(formatChartStamp(ms, 'local')).toBe(
      `${d.getFullYear()}-${localDate(ms)} ${localTime(ms)}`,
    );
    expect(formatChartStamp(Number.NaN)).toBe('—');
  });

  it('reads local midnight across a DST transition when the viewer zone is pinned to Rome (F-016)', () => {
    vi.stubEnv('TZ', 'Europe/Rome');
    try {
      const winter = Date.UTC(2026, 0, 15, 23, 0); // 00:00 CET on 01-16
      const summer = Date.UTC(2026, 6, 15, 22, 0); // 00:00 CEST on 07-16
      expect(new Date(winter).getTimezoneOffset()).toBe(-60);
      expect(new Date(summer).getTimezoneOffset()).toBe(-120);
      expect(formatChartTime(winter, 3_600_000, 'local')).toBe(localTime(winter));
      expect(formatChartTime(summer, 3_600_000, 'local')).toBe(localTime(summer));
      expect(localTime(winter)).toBe('00:00');
      expect(localTime(summer)).toBe('00:00');
      // UTC mode still reads the previous evening: the label Grover reported.
      expect(formatChartTime(winter, 3_600_000)).toBe('23:00');
      expect(formatChartTime(winter, 7 * 86_400_000, 'local')).toBe(localDate(winter));
      expect(localDate(winter)).toBe('01-16');
      expect(formatChartTime(summer, 7 * 86_400_000, 'local')).toBe('07-16');
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe('nice chart ticks (B-003)', () => {
  it('picks 1/2/5 × 10ⁿ steps, whole ticks for integer data and extends the domain to the last tick', () => {
    const counts = { integerValues: true };
    // the owner's bug: a count axis up to 562 showed 168.48-style equal splits
    expect(niceLinearTicks([0, 562], 4, counts)).toEqual({
      domain: [0, 600],
      ticks: [0, 200, 400, 600],
    });
    expect(niceLinearTicks([0, 9], 4, counts)).toEqual({
      domain: [0, 10],
      ticks: [0, 2, 4, 6, 8, 10],
    });
    expect(niceLinearTicks([0, 1], 4, counts)).toEqual({ domain: [0, 1], ticks: [0, 1] });
    expect(niceLinearTicks([-37, 12], 4, counts)).toEqual({
      domain: [-40, 20],
      ticks: [-40, -20, 0, 20],
    });
    expect(niceLinearTicks([0, 30], 4)).toEqual({ domain: [0, 30], ticks: [0, 10, 20, 30] });
    // decimals appear only where the step itself is fractional
    expect(niceLinearTicks([0, 0.9], 4)).toEqual({
      domain: [0, 1],
      ticks: [0, 0.2, 0.4, 0.6, 0.8, 1],
    });
    // linearTicks keeps its number[] return and gives the same nice ticks
    expect(linearTicks([0, 562], 4)).toEqual([0, 200, 400, 600]);
    expect(linearTicks([0, 0.9], 4)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
    // tick counts stay sane: never twice the request
    for (const [lo, hi] of [
      [0, 137],
      [0, 260],
      [0, 480],
      [0, 94],
      [-73, 21],
      [0, 1234567],
    ] as const) {
      expect(niceLinearTicks([lo, hi], 4, counts).ticks.length).toBeLessThanOrEqual(8);
    }
    // zero-span and single-value domains stay safe: the domain is kept, ticks are finite
    for (const domain of [
      [0, 0],
      [5, 5],
      [-2, -2],
    ] as const) {
      const axis = niceLinearTicks(domain, 4, counts);
      expect(axis.domain).toEqual(domain);
      expect(axis.ticks.every((t) => Number.isFinite(t))).toBe(true);
    }
  });

  it('renders whole-number value labels on all three charts, with the scale reaching the top tick', async () => {
    const fixture = TestBed.createComponent(CountAxisHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const valueLabels = (chart: string) =>
      [
        ...el.querySelectorAll(`${chart} svg.bx-chart-svg > text.bx-chart-tick[text-anchor="end"]`),
      ].map((t) => t.textContent?.trim());
    // the line chart also labels its right end with x = 10 (text-anchor end)
    expect(valueLabels('bx-line-chart')).toEqual(['0', '200', '400', '600', '10']);
    expect(valueLabels('bx-bar-chart')).toEqual(['0', '200', '400', '600']);
    expect(valueLabels('bx-stacked-bar-chart')).toEqual(['0', '200', '400', '600']);
    for (const chart of ['bx-line-chart', 'bx-bar-chart', 'bx-stacked-bar-chart']) {
      for (const text of valueLabels(chart)) expect(text, chart).toMatch(/^-?\d+$/);
    }
    // the line chart's yScale is not clipped: the top tick sits at the plot top, and no point is above it
    const yTickEls = [
      ...el.querySelectorAll<SVGTextElement>(
        'bx-line-chart svg.bx-chart-svg > text.bx-chart-tick[text-anchor="end"]',
      ),
    ];
    const tick600 = yTickEls.find((t) => t.textContent?.trim() === '600')!;
    expect(Number(tick600.getAttribute('y'))).toBeCloseTo(20, 1); // PAD.t 16 + 4
    const cys = [
      ...el.querySelectorAll<SVGCircleElement>('bx-line-chart g.bx-chart-datum circle'),
    ].map((c) => Number(c.getAttribute('cy')));
    expect(Math.min(...cys)).toBeGreaterThanOrEqual(15.9);
  });
});

@Component({
  imports: [BxLineChart, BxBarChart, BxStackedBarChart],
  template: `
    <bx-line-chart id="counts-line" label="Sessions per day" unit="sessions" [series]="line()" />
    <bx-bar-chart label="Flights per month" unit="flights" [bars]="bars()" />
    <bx-stacked-bar-chart
      label="Records per status"
      [categories]="cats()"
      [series]="stacks()"
    />
  `,
})
class CountAxisHost {
  readonly line = signal<readonly LineChartSeries[]>([
    {
      id: 's',
      name: 'Sessions',
      points: [
        { x: 0, y: 0 },
        { x: 5, y: 281 },
        { x: 10, y: 562 },
      ],
    },
  ]);
  readonly bars = signal<readonly BarChartDatum[]>([
    { label: 'Oct', value: 120 },
    { label: 'Nov', value: 350 },
    { label: 'Dec', value: 562 },
  ]);
  readonly cats = signal<readonly string[]>(['one', 'two']);
  readonly stacks = signal<readonly StackedBarSeries[]>([
    { name: 'Open', values: [400, 562] },
    { name: 'Done', values: [100, 0] },
  ]);
}

describe('bx-line-chart', () => {
  it('draws SVG with title/desc, band, marker, latest meta and data table, and handles empty and non-finite inputs', async () => {
    const { fixture, host, el } = await renderLine();
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('role')).toBe('group');
    expect(svg.querySelector('title')?.textContent).toBe('Internal resistance');
    expect(svg.querySelector('desc')?.textContent).toContain('Cell 1 (3 points, latest 16.5 mΩ)');
    expect(svg.querySelector('desc')?.textContent).toContain('Markers: Field event.');
    expect(el.querySelector('.bx-chart-frame-meta')?.textContent?.trim()).toBe('16.5 mΩ');
    expect(svg.querySelectorAll('rect.bx-chart-band')).toHaveLength(1);
    expect(svg.querySelectorAll('line.bx-chart-marker')).toHaveLength(1);
    expect(svg.querySelectorAll('path.bx-chart-line')).toHaveLength(1);

    const rows = [...el.querySelectorAll('table.bx-chart-frame-data-table tbody tr')].map((r) =>
      [...r.querySelectorAll('th, td')].map((c) => c.textContent?.trim()),
    );
    expect(rows).toEqual([
      ['1', '12.4'],
      ['5', '14.1'],
      ['10', '16.5'],
    ]);

    host.description.set('Riepilogo resistenza celle');
    host.height.set(Number.POSITIVE_INFINITY);
    host.series.set([
      {
        name: '<img src=x onerror=1>',
        points: [
          { x: 1, y: 12.4 },
          { x: Number.NaN, y: 99 },
        ],
      },
    ]);
    await fixture.whenStable();
    expect(el.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 800 200');
    expect(el.querySelector('svg desc')?.textContent).toBe('Riepilogo resistenza celle');
    expect(el.querySelector('svg path.bx-chart-line')).toBeNull();
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('g.bx-chart-datum')?.getAttribute('aria-label')).toContain(
      '<img src=x onerror=1>',
    );

    host.series.set([{ name: 'Bad', points: [{ x: Number.NaN, y: Number.POSITIVE_INFINITY }] }]);
    await fixture.whenStable();
    expect(el.querySelector('svg')).toBeNull();
    expect(el.querySelector('.bx-chart-frame-empty')?.textContent?.trim()).toBe('Nessun dato');
  });

  it('breaks the line at a null point, draws no marker for it and says no data in the table, in en and it (F-081-T01)', async () => {
    const segments = (el: Element) =>
      (el.querySelector('path.bx-chart-line')?.getAttribute('d') ?? '')
        .split('M')
        .filter(Boolean)
        .map((s) => s.split('L').length);
    const rows = (el: Element) =>
      [...el.querySelectorAll('table.bx-chart-frame-data-table tbody tr')].map((r) =>
        [...r.querySelectorAll('th, td')].map((c) => c.textContent?.trim()),
      );

    const { fixture, host, el } = await renderLine();
    const line = el.querySelector('#line')!;
    host.series.set([
      {
        id: 'c1',
        name: 'Cell 1',
        points: [
          { x: 1, y: 10 },
          { x: 2, y: 12 },
          { x: 3, y: null },
          { x: 4, y: 14 },
          { x: 5, y: 15 },
        ],
      },
    ]);
    await fixture.whenStable();
    // Two runs of two points, no segment from x 2 to x 4.
    expect(segments(line)).toEqual([2, 2]);
    expect(line.querySelectorAll('g.bx-chart-datum')).toHaveLength(4);
    expect(
      [...line.querySelectorAll('g.bx-chart-datum')].some((g) =>
        /null|NaN/.test(g.getAttribute('aria-label')!),
      ),
    ).toBe(false);
    expect(rows(line)).toEqual([
      ['1', '10'],
      ['2', '12'],
      ['3', 'Nessun dato'],
      ['4', '14'],
      ['5', '15'],
    ]);
    expect(el.querySelector('.bx-chart-frame-meta')?.textContent?.trim()).toBe('15 mΩ');

    // A lone point between gaps keeps its marker but draws no line; a trailing gap keeps the last value as latest.
    host.series.set([
      {
        name: 'Cell 1',
        points: [
          { x: 1, y: null },
          { x: 2, y: 12 },
          { x: 3, y: null },
          { x: 4, y: 14 },
          { x: 5, y: 15 },
          { x: 6, y: null },
        ],
      },
    ]);
    await fixture.whenStable();
    expect(segments(line)).toEqual([2]);
    expect(line.querySelectorAll('g.bx-chart-datum')).toHaveLength(3);
    expect(el.querySelector('.bx-chart-frame-meta')?.textContent?.trim()).toBe('15 mΩ');
    expect(rows(line).filter((r) => r[1] === 'Nessun dato')).toHaveLength(3);

    // Only gaps: nothing to draw.
    host.series.set([{ name: 'Cell 1', points: [{ x: 1, y: null }] }]);
    await fixture.whenStable();
    expect(el.querySelector('svg')).toBeNull();

    const counts = TestBed.createComponent(CountAxisHost);
    counts.componentInstance.line.set([
      {
        name: 'Sessions',
        points: [
          { x: 0, y: 3 },
          { x: 1, y: null },
          { x: 2, y: 5 },
        ],
      },
    ]);
    await counts.whenStable();
    const en = (counts.nativeElement as HTMLElement).querySelector('#counts-line')!;
    expect(segments(en)).toEqual([]);
    expect(rows(en)).toEqual([
      ['0', '3'],
      ['1', 'No data'],
      ['2', '5'],
    ]);
  });

  it('differentiates four series with dashes and marker shapes, and separates focus, blur and hover states', async () => {
    const { fixture, host, el } = await renderLine();
    const t0 = Date.UTC(2026, 10, 27, 6, 0);
    const t1 = Date.UTC(2026, 10, 27, 12, 0);
    host.axisMode.set('time');
    host.series.set([
      {
        name: 'Cell 1',
        points: [
          { x: t0, y: 11 },
          { x: t1, y: 12 },
        ],
      },
      {
        name: 'Cell 2',
        tone: 'green',
        points: [
          { x: t0, y: 13 },
          { x: t1, y: 14 },
        ],
      },
      {
        name: 'Cell 3',
        tone: 'orange',
        points: [
          { x: t0, y: 15 },
          { x: t1, y: 16 },
        ],
      },
      {
        name: 'Cell 4',
        tone: 'blue',
        points: [
          { x: t0, y: 17 },
          { x: t1, y: 18 },
        ],
      },
    ]);
    await fixture.whenStable();

    const paths = [...el.querySelectorAll('svg.bx-chart-svg path.bx-chart-line')];
    expect(paths).toHaveLength(4);
    expect(paths.map((p) => p.getAttribute('stroke-dasharray'))).toEqual([
      null,
      '6 3',
      '2 3',
      '8 3 2 3',
    ]);
    expect(el.querySelectorAll('.bx-chart-frame-legend-item')).toHaveLength(5);

    const points = [...el.querySelectorAll<SVGGElement>('g.bx-chart-datum')];
    expect(points).toHaveLength(8);
    expect(points[0]!.getAttribute('tabindex')).toBe('0');
    expect(points[1]!.getAttribute('tabindex')).toBe('-1');

    points[0]!.focus();
    points[0]!.dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();
    expect(el.querySelector('.bx-chart-frame-readout')?.textContent).toContain(
      'Cell 1, 06:00: 11 mΩ',
    );

    points[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();
    expect(points[1]!.getAttribute('tabindex')).toBe('0');

    // Hovering and leaving another point while point 1 has focus keeps point 1's readout and tabStop.
    points[2]!.dispatchEvent(new MouseEvent('mouseenter'));
    points[2]!.dispatchEvent(new MouseEvent('mouseleave'));
    await fixture.whenStable();
    expect(el.querySelector('.bx-chart-frame-readout')?.textContent).toContain(
      'Cell 1, 12:00: 12 mΩ',
    );
    expect(points[1]!.getAttribute('tabindex')).toBe('0');

    points[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();
    expect(host.picked()).toEqual({ series: 'Cell 1', x: t1, y: 12 });

    // Blurring clears the active readout text (the reserved .readout element stays mounted, B-008-T01) while preserving the roving tabStop at index 1.
    points[1]!.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(el.querySelector('.bx-chart-frame-readout')?.textContent?.trim()).toBe('');
    expect(points[1]!.getAttribute('tabindex')).toBe('0');
  });

  it('labels axis, readout and data table in local time without shifting the data, and keeps UTC on demand (F-016)', async () => {
    vi.stubEnv('TZ', 'Europe/Rome');
    try {
      const { fixture, host, el } = await renderLine();
      const t0 = Date.UTC(2026, 10, 27, 6, 0);
      const t1 = Date.UTC(2026, 10, 27, 12, 0);
      const t2 = Date.UTC(2026, 10, 27, 18, 0);
      host.axisMode.set('time');
      host.timeZone.set('local');
      host.series.set([
        {
          name: 'Cell 1',
          points: [
            { x: t0, y: 11 },
            { x: t1, y: 12 },
            { x: t2, y: 13 },
          ],
        },
      ]);
      await fixture.whenStable();

      const xTicks = () => {
        const ticks = [...el.querySelectorAll('svg.bx-chart-svg > text.bx-chart-tick')];
        return ticks.slice(-3).map((t) => t.textContent?.trim());
      };
      expect(xTicks()).toEqual([localTime(t0), localTime(t1), localTime(t2)]);
      expect(xTicks()).toEqual(['07:00', '13:00', '19:00']); // Rome winter: UTC+1

      const points = [...el.querySelectorAll<SVGGElement>('g.bx-chart-datum')];
      expect(points[0]!.getAttribute('aria-label')).toBe(`Cell 1, ${localTime(t0)}: 11 mΩ`);
      points[0]!.focus();
      points[0]!.dispatchEvent(new FocusEvent('focus'));
      await fixture.whenStable();
      expect(el.querySelector('.bx-chart-frame-readout')?.textContent).toContain(
        `Cell 1, ${localTime(t0)}: 11 mΩ`,
      );

      const rows = [...el.querySelectorAll('table.bx-chart-frame-data-table tbody tr')].map((r) =>
        [...r.querySelectorAll('th, td')].map((c) => c.textContent?.trim()),
      );
      expect(rows).toEqual([
        [localTime(t0), '11'],
        [localTime(t1), '12'],
        [localTime(t2), '13'],
      ]);

      // Selection keeps the real instant: no offset shift reaches the consumer.
      points[1]!.dispatchEvent(new MouseEvent('click'));
      expect(host.picked()).toEqual({ series: 'Cell 1', x: t1, y: 12 });

      host.timeZone.set('utc');
      await fixture.whenStable();
      expect(xTicks()).toEqual(['06:00', '12:00', '18:00']);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

@Component({
  imports: [BxBarChart, BxStackedBarChart, BxDonutChart],
  template: `
    <bx-bar-chart
      label="Flights per month"
      height="240"
      unit="flights"
      [orientation]="orientation()"
      [bars]="bars()"
      categoryHeader="Mese"
      (barSelect)="pickedBar.set($event)"
    />
    <bx-stacked-bar-chart
      label="Records per status"
      height="240"
      [orientation]="orientation()"
      [categories]="categories()"
      [series]="stacks()"
      (segmentSelect)="pickedSegment.set($event)"
    />
    <bx-donut-chart
      label="Battery states"
      unit="packs"
      [slices]="slices()"
      [maxSlices]="maxSlices()"
      otherLabel="Altro"
      totalLabel="Totale"
      (sliceSelect)="pickedSlice.set($event)"
    />
  `,
})
class ChartsHost {
  readonly orientation = signal<'vertical' | 'horizontal'>('vertical');
  readonly bars = signal<readonly BarChartDatum[]>([
    { label: 'Sep', value: 4 },
    { label: 'Oct', value: 9 },
    { label: 'Nov', value: Number.NaN },
    { label: 'Dec', value: 6 },
  ]);
  readonly categories = signal<readonly string[]>(['alpha', 'beta']);
  readonly stacks = signal<readonly StackedBarSeries[]>([
    { name: 'Open', values: [3, 1] },
    { name: 'Done', values: [5, -2] },
    { name: 'Blocked', values: [Number.NaN, 2] },
  ]);
  readonly slices = signal<readonly DonutChartSlice[]>([
    { label: 'Ready', value: 6 },
    { label: 'Storage', value: 3 },
    { label: 'Check due', value: 1 },
  ]);
  readonly maxSlices = signal(6);
  readonly pickedBar = signal<BarChartDatum | null>(null);
  readonly pickedSegment = signal<StackedBarSelection | null>(null);
  readonly pickedSlice = signal<DonutChartSlice | null>(null);
}

async function renderCharts() {
  const fixture = TestBed.createComponent(ChartsHost);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const rows = (chart: string) =>
    [...el.querySelectorAll(`${chart} table.bx-chart-frame-data-table tbody tr`)].map((r) =>
      [...r.querySelectorAll('th, td')].map((c) => c.textContent?.trim()),
    );
  return { fixture, host: fixture.componentInstance, el, rows };
}

describe('chart-base band, share and pattern helpers', () => {
  it('places bars in slots, formats shares and cycles fill patterns', () => {
    const b = bandScale(4, [0, 400], 0.5);
    expect([b.step, b.width, b.start(0), b.start(3)]).toEqual([100, 50, 25, 325]);
    expect(bandScale(0, [0, 400]).width).toBe(0);
    expect(formatChartShare(1, 3)).toBe('33.3 %');
    expect(formatChartShare(1, 0)).toBe('—');
    expect(seriesPattern(0)).toBe('');
    // one pattern per default tone, so no two default series share both
    expect(new Set([0, 1, 2, 3, 4, 5].map(seriesPattern)).size).toBe(6);
  });

  it('B-048-T01: the first 36 default series each get a distinct tone and pattern pair; the pattern steps once per turn of the tones', () => {
    const pairs = Array.from({ length: 36 }, (_, i) => `${seriesTone(i)}|${seriesPattern(i)}`);
    expect(new Set(pairs).size).toBe(36);
    // The first six keep today's look; the seventh is the first tone with the next pattern, not the first series again.
    expect([0, 1, 2, 3, 4, 5].map(seriesPattern)).toEqual([...CHART_PATTERNS]);
    expect(seriesTone(6)).toBe(seriesTone(0));
    expect(seriesPattern(6)).toBe(CHART_PATTERNS[1]);
    expect(seriesPattern(11)).toBe(CHART_PATTERNS[0]);
    // Six series with a host's own tone, all the same, still differ by pattern.
    expect(new Set([0, 1, 2, 3, 4, 5].map(seriesPattern)).size).toBe(6);
  });
});

describe('bx-stacked-bar-chart series past six (B-048-T01)', () => {
  @Component({
    imports: [BxStackedBarChart],
    template: `<bx-stacked-bar-chart label="Projects" [categories]="['Steps']" [series]="series" />`,
  })
  class ElevenHost {
    readonly series = Array.from({ length: 11 }, (_, i) => ({
      name: `Project ${i + 1}`,
      values: [i + 1],
    }));
  }

  it('the seventh series differs from the first in the chart and the legend', () => {
    const fixture = TestBed.createComponent(ElevenHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const chartMarks = [...el.querySelectorAll('svg defs pattern path')].map((p) =>
      p.getAttribute('d'),
    );
    // Series 1 has no overlay; series 7 (index 6) has one, so it is not the first series again.
    expect(chartMarks).toContain(CHART_PATTERNS[1]);
    const swatches = [
      ...el.querySelectorAll('.bx-chart-frame-legend svg.bx-chart-frame-swatch'),
    ].map((s) => s.innerHTML);
    expect(swatches.length).toBe(11);
    expect(swatches[6]).not.toBe(swatches[0]);
    expect(new Set(swatches).size).toBe(11);
  });
});

describe('bx-bar-chart', () => {
  it('draws one bar per finite value with a value label, from zero, vertical and horizontal, with a data table', async () => {
    const { fixture, host, el, rows } = await renderCharts();
    const chart = el.querySelector('bx-bar-chart')!;
    const svg = chart.querySelector('svg')!;
    expect(svg.querySelector('title')?.textContent).toBe('Flights per month');
    expect(svg.querySelector('desc')?.textContent).toBe(
      'Flights per month: Sep: 4 flights; Oct: 9 flights; Dec: 6 flights.',
    );
    const bars = [...chart.querySelectorAll<SVGRectElement>('rect.bx-chart-bar')];
    expect(bars).toHaveLength(3);
    const heights = bars.map((r) => Number(r.getAttribute('height')));
    expect(heights[1]).toBeGreaterThan(heights[2]!);
    expect(heights[2]).toBeGreaterThan(heights[0]!);
    expect(
      [...chart.querySelectorAll('text.bx-chart-value')].map((t) => t.textContent?.trim()),
    ).toEqual(['4 flights', '9 flights', '6 flights']);
    expect(rows('bx-bar-chart')).toEqual([
      ['Sep', '4'],
      ['Oct', '9'],
      ['Dec', '6'],
    ]);
    expect(chart.querySelector('thead')?.textContent).toContain('Mese');

    host.orientation.set('horizontal');
    await fixture.whenStable();
    const wide = [...chart.querySelectorAll<SVGRectElement>('rect.bx-chart-bar')].map((r) =>
      Number(r.getAttribute('width')),
    );
    expect(wide[1]).toBeGreaterThan(wide[0]!);

    const datums = [...chart.querySelectorAll<SVGGElement>('g.bx-chart-datum')];
    datums[0]!.dispatchEvent(new FocusEvent('focus'));
    datums[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await fixture.whenStable();
    expect(datums[2]!.getAttribute('tabindex')).toBe('0');
    expect(chart.querySelector('.bx-chart-frame-readout')?.textContent).toContain('Dec: 6 flights');
    datums[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(host.pickedBar()).toEqual({ label: 'Dec', value: 6 });

    // a negative value hangs from the zero baseline, its label past its end, in both orientations
    host.bars.set([
      { label: 'Gain', value: 4 },
      { label: 'Loss', value: -2 },
    ]);
    for (const orientation of ['horizontal', 'vertical'] as const) {
      host.orientation.set(orientation);
      await fixture.whenStable();
      const base = chart.querySelector('line.bx-chart-baseline')!;
      const [gain, loss] = [...chart.querySelectorAll<SVGRectElement>('rect.bx-chart-bar')].map(
        (r) => ({
          x: Number(r.getAttribute('x')),
          y: Number(r.getAttribute('y')),
          w: Number(r.getAttribute('width')),
          h: Number(r.getAttribute('height')),
        }),
      );
      const lossLabel = chart.querySelectorAll('text.bx-chart-value')[1]!;
      if (orientation === 'horizontal') {
        const zero = Number(base.getAttribute('x1'));
        expect(gain!.x).toBeCloseTo(zero);
        expect(loss!.x + loss!.w).toBeCloseTo(zero);
        expect(lossLabel.getAttribute('text-anchor')).toBe('end');
        expect(Number(lossLabel.getAttribute('x'))).toBeLessThan(loss!.x);
      } else {
        const zero = Number(base.getAttribute('y1'));
        expect(gain!.y + gain!.h).toBeCloseTo(zero);
        expect(loss!.y).toBeCloseTo(zero);
        expect(Number(lossLabel.getAttribute('y'))).toBeGreaterThan(loss!.y + loss!.h);
      }
      expect(gain!.h > 0 && loss!.h > 0 && gain!.w > 0 && loss!.w > 0).toBe(true);
    }

    host.bars.set([{ label: 'Bad', value: Number.POSITIVE_INFINITY }]);
    await fixture.whenStable();
    expect(chart.querySelector('svg')).toBeNull();
    expect(chart.querySelector('.bx-chart-frame-empty')?.textContent?.trim()).toBe('No data');
  });
});

describe('bx-stacked-bar-chart', () => {
  it('stacks non-negative parts per category with totals, patterns in bars and legend, and a table with totals', async () => {
    const { fixture, host, el, rows } = await renderCharts();
    const chart = el.querySelector('bx-stacked-bar-chart')!;
    // negative and non-finite parts count as nothing: alpha 3 + 5, beta 1 + 2
    expect(chart.querySelectorAll('rect.bx-chart-segment')).toHaveLength(4);
    expect(
      [...chart.querySelectorAll('text.bx-chart-value')].map((t) => t.textContent?.trim()),
    ).toEqual(['8', '3']);
    expect(rows('bx-stacked-bar-chart')).toEqual([
      ['alpha', '3', '5', '0', '8'],
      ['beta', '1', '0', '2', '3'],
    ]);
    // series 2 and 3 carry a fill pattern in the bars and in their legend swatch: not colour alone
    expect(chart.querySelectorAll('svg.bx-chart-svg pattern')).toHaveLength(2);
    expect(chart.querySelectorAll('rect.bx-chart-overlay')).toHaveLength(2);
    expect(chart.querySelectorAll('.bx-chart-frame-legend-item')).toHaveLength(3);
    expect(chart.querySelectorAll('.bx-chart-frame-legend pattern')).toHaveLength(2);
    const labels = [...chart.querySelectorAll('g.bx-chart-datum')].map((g) =>
      g.getAttribute('aria-label'),
    );
    expect(labels).toEqual([
      'Open, alpha: 3 (37.5 %)',
      'Done, alpha: 5 (62.5 %)',
      'Open, beta: 1 (33.3 %)',
      'Blocked, beta: 2 (66.7 %)',
    ]);
    // pattern ids are unique per chart, so two charts on a page never share a fill
    const ids = [...el.querySelectorAll('pattern')].map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);

    const datums = [...chart.querySelectorAll<SVGGElement>('g.bx-chart-datum')];
    datums[3]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();
    expect(datums[0]!.getAttribute('tabindex')).toBe('0');
    datums[1]!.dispatchEvent(new MouseEvent('click'));
    expect(host.pickedSegment()).toEqual({ series: 'Done', category: 'alpha', value: 5 });

    host.stacks.set([{ name: 'Open', values: [0, -1] }]);
    await fixture.whenStable();
    expect(chart.querySelector('svg')).toBeNull();
  });
});

describe('readable bar charts (B-004)', () => {
  it('caps the bar thickness, centred in its slot, so a few categories leave space', () => {
    const b = bandScale(2, [0, 800], 0.3, CHART_BAR_MAX);
    expect(b.width).toBe(CHART_BAR_MAX);
    expect(b.start(0)).toBe((400 - CHART_BAR_MAX) / 2);
    // many categories keep the gap between bars: the cap only ever narrows a bar
    expect(bandScale(40, [0, 800], 0.3, CHART_BAR_MAX).width).toBeCloseTo(14);
  });

  it('cuts a long category label to CHART_LABEL_MAX with an ellipsis and keeps short ones whole', () => {
    expect(fitChartLabel('relay')).toBe('relay');
    const cut = fitChartLabel('Hangar bay inspection roster A');
    expect(cut.endsWith('…')).toBe(true);
    expect(chartLabelWidth(cut)).toBeLessThanOrEqual(CHART_LABEL_MAX);
  });

  it('draws bars and segments no thicker than the cap, and long names cut with the full name as a tooltip, in both orientations', async () => {
    const { fixture, host, el } = await renderCharts();
    const bar = el.querySelector('bx-bar-chart')!;
    const stacked = el.querySelector('bx-stacked-bar-chart')!;
    for (const orientation of ['vertical', 'horizontal'] as const) {
      host.orientation.set(orientation);
      host.bars.set(LONG_LABELS.slice(0, 2).map((label) => ({ label, value: 3 })));
      host.categories.set(LONG_LABELS.slice(0, 2));
      host.stacks.set([{ name: 'Open', values: [1, 2] }]);
      await fixture.whenStable();
      const side = orientation === 'vertical' ? 'width' : 'height';
      for (const r of [
        ...el.querySelectorAll<SVGRectElement>('rect.bx-chart-bar, rect.bx-chart-segment'),
      ]) {
        expect(Number(r.getAttribute(side)), orientation).toBeLessThanOrEqual(CHART_BAR_MAX);
      }
      const labels = [
        ...bar.querySelectorAll<SVGTextElement>(
          'g.bx-chart-datum text.bx-chart-cat, g.bx-chart-datum text.bx-chart-tick',
        ),
        ...stacked.querySelectorAll<SVGTextElement>(
          'svg.bx-chart-svg > text.bx-chart-cat, svg.bx-chart-svg > text.bx-chart-tick',
        ),
      ].filter((t) => t.querySelector('title'));
      expect(labels, orientation).toHaveLength(4);
      for (const t of labels) {
        expect(t.querySelector('title')?.textContent).toMatch(
          /^Hangar bay inspection roster [AB]$/,
        );
        expect(t.firstChild?.textContent?.trim().endsWith('…')).toBe(true);
      }
    }
  });
});

// F-019: the vertical (column) variant — bands run left to right, the value axis sits at the left with
// nice whole ticks, and category labels rotate so columns can sit side by side (45° when the diagonal
// footprint of the widest label fits the band step, 90° when it does not).
const LONG_LABELS = [
  'Hangar bay inspection roster A',
  'Hangar bay inspection roster B',
  'Hangar bay inspection roster C',
  'Hangar bay inspection roster D',
  'Hangar bay inspection roster E',
  'Hangar bay inspection roster F',
];
// B-004 cuts long names to CHART_LABEL_MAX, so twelve of them make the band narrow enough to need 90°
const MANY_LONG_LABELS = [
  ...LONG_LABELS,
  ...LONG_LABELS.map((label) => label.replace('roster', 'ledger')),
];

describe('column charts (F-019)', () => {
  it('orients the bar chart as columns: horizontal bands, whole value ticks at the left, 45° category labels', async () => {
    const { fixture, host, el } = await renderCharts();
    const chart = el.querySelector('bx-bar-chart')!;
    const bars = [...chart.querySelectorAll<SVGRectElement>('rect.bx-chart-bar')];
    expect(bars).toHaveLength(3);
    // the bands run left to right, one equal slot per category
    const xs = bars.map((r) => Number(r.getAttribute('x')));
    expect(xs[1]!).toBeGreaterThan(xs[0]!);
    expect(xs[2]!).toBeGreaterThan(xs[1]!);
    expect(new Set(bars.map((r) => Number(r.getAttribute('width')))).size).toBe(1);
    // short labels in wide bands rotate 45° and end-anchor under their bar
    const cats = [...chart.querySelectorAll<SVGTextElement>('g.bx-chart-datum text.bx-chart-cat')];
    expect(cats.map((t) => t.textContent?.trim())).toEqual(['Sep', 'Oct', 'Dec']);
    expect(cats.map((t) => t.getAttribute('text-anchor'))).toEqual(['end', 'end', 'end']);
    for (const t of cats) expect(t.getAttribute('transform')).toMatch(/^rotate\(-45 /);
    // the value axis is the left tick column: untransformed, whole numbers on a counts axis
    const ticks = [
      ...chart.querySelectorAll<SVGTextElement>('svg.bx-chart-svg > text.bx-chart-tick'),
    ];
    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks.every((t) => t.getAttribute('transform') === null)).toBe(true);
    expect(ticks.map((t) => t.textContent?.trim())).toEqual(['0', '2', '4', '6', '8', '10']);
    // horizontal bars keep their unrotated left-hand category labels
    host.orientation.set('horizontal');
    await fixture.whenStable();
    expect(chart.querySelector('text.bx-chart-cat')).toBeNull();
    // an invalid orientation reads as the default column, like the other input guards
    host.orientation.set('sideways' as 'vertical');
    await fixture.whenStable();
    expect(
      chart.querySelector('g.bx-chart-datum text.bx-chart-cat')?.getAttribute('transform'),
    ).toMatch(/^rotate\(-45 /);
    const xAfter = Number(
      chart.querySelector<SVGRectElement>('rect.bx-chart-bar')!.getAttribute('x'),
    );
    expect(xAfter).toBeCloseTo(xs[0]!);
  });

  it('rotates long bar category labels upright (90°) and grows the plot so they stay inside the viewBox', async () => {
    const { fixture, host, el } = await renderCharts();
    const chart = el.querySelector('bx-bar-chart')!;
    host.bars.set(MANY_LONG_LABELS.map((label) => ({ label, value: 3 })));
    await fixture.whenStable();
    const cats = [...chart.querySelectorAll<SVGTextElement>('g.bx-chart-datum text.bx-chart-cat')];
    expect(cats).toHaveLength(12);
    const h = Number(
      chart.querySelector('svg.bx-chart-svg')!.getAttribute('viewBox')!.split(' ')[3],
    );
    for (const t of cats) {
      const m = /^rotate\(-90 ([\d.]+) ([\d.]+)\)$/.exec(t.getAttribute('transform')!);
      expect(m, t.textContent?.trim()).not.toBeNull();
      const x = Number(m![1]);
      const y = Number(m![2]);
      // inside the plot band horizontally; the whole drawn label above the viewBox bottom. B-004 changed the
      // requirement: a 30-character name is cut to CHART_LABEL_MAX with an ellipsis instead of growing the chart
      const drawn = t.firstChild?.textContent?.trim() ?? '';
      expect(drawn.endsWith('…')).toBe(true);
      expect(x).toBeGreaterThanOrEqual(48);
      expect(x).toBeLessThanOrEqual(800 - 16);
      expect(y + chartLabelWidth(drawn)).toBeLessThanOrEqual(h);
    }
  });

  it('orients the stacked chart as columns with 45° category labels, totals above the stacks, and flips to 90° for long names', async () => {
    const { fixture, host, el } = await renderCharts();
    const stacked = el.querySelector('bx-stacked-bar-chart')!;
    const segments = [...stacked.querySelectorAll<SVGRectElement>('rect.bx-chart-segment')];
    expect(segments).toHaveLength(4);
    // alpha's stack sits left of beta's: the bands run horizontally with equal slot widths
    expect(Number(segments[2]!.getAttribute('x'))).toBeGreaterThan(
      Number(segments[0]!.getAttribute('x')),
    );
    expect(new Set(segments.map((r) => Number(r.getAttribute('width')))).size).toBe(1);
    const cats = [
      ...stacked.querySelectorAll<SVGTextElement>('svg.bx-chart-svg > text.bx-chart-cat'),
    ];
    expect(cats.map((t) => t.textContent?.trim())).toEqual(['alpha', 'beta']);
    expect(cats.map((t) => t.getAttribute('text-anchor'))).toEqual(['end', 'end']);
    for (const t of cats) expect(t.getAttribute('transform')).toMatch(/^rotate\(-45 /);
    // the value axis stays the untransformed left tick column; totals keep sitting above their stack
    const ticks = [
      ...stacked.querySelectorAll<SVGTextElement>('svg.bx-chart-svg > text.bx-chart-tick'),
    ];
    expect(ticks.every((t) => t.getAttribute('transform') === null)).toBe(true);
    expect(
      [...stacked.querySelectorAll('svg.bx-chart-svg > text.bx-chart-value')].map((t) =>
        t.textContent?.trim(),
      ),
    ).toEqual(['8', '3']);
    // long category names flip the rotation branch to 90°
    host.categories.set(MANY_LONG_LABELS);
    host.stacks.set([{ name: 'Open', values: [1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6] }]);
    await fixture.whenStable();
    const upright = [
      ...stacked.querySelectorAll<SVGTextElement>('svg.bx-chart-svg > text.bx-chart-cat'),
    ];
    expect(upright).toHaveLength(12);
    for (const t of upright) expect(t.getAttribute('transform')).toMatch(/^rotate\(-90 /);
    // an invalid orientation reads as the default column; horizontal keeps no rotated labels
    host.orientation.set('diagonal' as 'vertical');
    await fixture.whenStable();
    expect(
      stacked.querySelector('svg.bx-chart-svg > text.bx-chart-cat')?.getAttribute('transform'),
    ).toMatch(/^rotate\(-90 /);
    host.orientation.set('horizontal');
    await fixture.whenStable();
    expect(stacked.querySelector('text.bx-chart-cat')).toBeNull();
  });

  it('keeps the data table, aria labels, readout and desc identical between the orientations', async () => {
    const { fixture, host, el, rows } = await renderCharts();
    const chart = el.querySelector('bx-bar-chart')!;
    const stacked = el.querySelector('bx-stacked-bar-chart')!;
    const snapshot = () => ({
      barRows: rows('bx-bar-chart'),
      stackedRows: rows('bx-stacked-bar-chart'),
      barLabels: [...chart.querySelectorAll('g.bx-chart-datum')].map((g) =>
        g.getAttribute('aria-label'),
      ),
      segmentLabels: [...stacked.querySelectorAll('g.bx-chart-datum')].map((g) =>
        g.getAttribute('aria-label'),
      ),
      barDesc: chart.querySelector('svg desc')?.textContent,
      stackedDesc: stacked.querySelector('svg desc')?.textContent,
    });
    host.orientation.set('vertical');
    await fixture.whenStable();
    const datums = [...chart.querySelectorAll<SVGGElement>('g.bx-chart-datum')];
    datums[0]!.dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();
    expect(chart.querySelector('.bx-chart-frame-readout')?.textContent).toContain('Sep: 4 flights');
    const vertical = snapshot();
    const verticalReadout = chart.querySelector('.bx-chart-frame-readout')?.textContent;

    host.orientation.set('horizontal');
    await fixture.whenStable();
    expect(snapshot()).toEqual(vertical);
    const horizontalDatums = [...chart.querySelectorAll<SVGGElement>('g.bx-chart-datum')];
    horizontalDatums[0]!.dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();
    expect(chart.querySelector('.bx-chart-frame-readout')?.textContent).toBe(verticalReadout);
  });
});

describe('bx-donut-chart', () => {
  it('draws shares with percentages and a centre total, and groups the smallest into Other past maxSlices', async () => {
    const { fixture, host, el, rows } = await renderCharts();
    const chart = el.querySelector('bx-donut-chart')!;
    expect(chart.querySelectorAll('path.bx-chart-slice')).toHaveLength(3);
    expect(chart.querySelector('text.bx-chart-total')?.textContent?.trim()).toBe('10 packs');
    expect(chart.querySelector('text.bx-chart-total-label')?.textContent?.trim()).toBe('Totale');
    expect(
      [...chart.querySelectorAll('.bx-chart-frame-legend-detail')].map((d) =>
        d.textContent?.trim(),
      ),
    ).toEqual(['6 packs · 60 %', '3 packs · 30 %', '1 packs · 10 %']);
    expect(rows('bx-donut-chart')).toEqual([
      ['Ready', '6', '60 %'],
      ['Storage', '3', '30 %'],
      ['Check due', '1', '10 %'],
      ['Totale', '10', '100 %'],
    ]);

    host.slices.set([
      { label: 'A', value: 1 },
      { label: 'B', value: 8 },
      { label: 'C', value: 2 },
      { label: 'D', value: 5 },
      { label: 'E', value: 0 },
    ]);
    host.maxSlices.set(3);
    await fixture.whenStable();
    expect(rows('bx-donut-chart').map((r) => r[0])).toEqual(['B', 'D', 'Altro', 'Totale']);
    expect(rows('bx-donut-chart')[2]).toEqual(['Altro', '3', '18.8 %']);

    // one slice is a whole ring, drawn as two half arcs
    host.slices.set([{ label: 'Only', value: 4 }]);
    await fixture.whenStable();
    expect(chart.querySelector('path.bx-chart-slice')?.getAttribute('d')?.match(/M/g)).toHaveLength(
      2,
    );
    const only = chart.querySelector<SVGGElement>('g.bx-chart-datum')!;
    only.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.pickedSlice()).toEqual({ label: 'Only', value: 4, tone: 'accent' });

    host.slices.set([{ label: 'Zero', value: 0 }]);
    await fixture.whenStable();
    expect(chart.querySelector('svg')).toBeNull();
  });
});

describe('bar, stacked bar and donut pointer and focus', () => {
  it('shows the hovered item until the pointer leaves, the focused one until blur, and selects on click', async () => {
    const { fixture, host, el } = await renderCharts();
    expect(el.querySelector('bx-bar-chart svg')?.getAttribute('viewBox')).toBe('0 0 800 240');
    expect(el.querySelector('bx-stacked-bar-chart svg')?.getAttribute('viewBox')).toBe(
      '0 0 800 240',
    );
    const cases = [
      ['bx-bar-chart', 'Oct: 9 flights', () => host.pickedBar()],
      ['bx-stacked-bar-chart', 'Done, alpha: 5 (62.5 %)', () => host.pickedSegment()],
      ['bx-donut-chart', 'Storage: 3 packs (30 %)', () => host.pickedSlice()],
    ] as const;
    for (const [selector, text, picked] of cases) {
      const chart = el.querySelector(selector)!;
      const item = chart.querySelectorAll<SVGGElement>('g.bx-chart-datum')[1]!;
      const readout = () =>
        chart.querySelector('.bx-chart-frame-readout')?.textContent?.trim() || null;
      item.dispatchEvent(new MouseEvent('mouseenter'));
      await fixture.whenStable();
      expect(readout(), selector).toBe(text);
      expect(item.hasAttribute('data-hovered')).toBe(true);
      item.dispatchEvent(new MouseEvent('mouseleave'));
      await fixture.whenStable();
      expect(readout(), selector).toBeNull();
      item.dispatchEvent(new FocusEvent('focus'));
      await fixture.whenStable();
      expect(readout(), selector).toBe(text);
      item.dispatchEvent(new FocusEvent('blur'));
      await fixture.whenStable();
      expect(readout(), selector).toBeNull();
      expect(item.getAttribute('tabindex')).toBe('0');
      item.dispatchEvent(new MouseEvent('click'));
      expect(picked(), selector).not.toBeNull();
    }
  });

  it('toggles series and slices on and off via interactive legend buttons (F-028-T02)', async () => {
    const { fixture, el } = await renderCharts();
    // Donut chart: hide first slice -> total decreases and legend button marks aria-pressed="false"
    const donut = el.querySelector('bx-donut-chart')!;
    const donutBtns = () => [
      ...donut.querySelectorAll<HTMLButtonElement>('.bx-chart-frame-legend-btn'),
    ];
    expect(donutBtns().length).toBe(3);
    const initialTotal = donut.querySelector('text.bx-chart-total')?.textContent?.trim();
    donutBtns()[0]!.click();
    await fixture.whenStable();
    expect(donutBtns()[0]!.getAttribute('aria-pressed')).toBe('false');
    expect(donut.querySelector('text.bx-chart-total')?.textContent?.trim()).not.toBe(initialTotal);
    // Hiding all slices shows empty state while keeping legend buttons clickable to restore
    donutBtns()[1]!.click();
    donutBtns()[2]!.click();
    await fixture.whenStable();
    expect(donut.querySelector('svg.bx-chart-svg')).toBeNull();
    expect(donutBtns().length).toBe(3);
    donutBtns()[0]!.click();
    await fixture.whenStable();
    expect(donut.querySelector('svg.bx-chart-svg')).not.toBeNull();

    // Stacked bar chart: hide first series -> segments decrease and restore on second click
    const stacked = el.querySelector('bx-stacked-bar-chart')!;
    const stackedBtns = () => [
      ...stacked.querySelectorAll<HTMLButtonElement>('.bx-chart-frame-legend-btn'),
    ];
    const beforeSegs = stacked.querySelectorAll('g.bx-chart-datum').length;
    stackedBtns()[0]!.click();
    await fixture.whenStable();
    expect(stackedBtns()[0]!.getAttribute('aria-pressed')).toBe('false');
    expect(stacked.querySelectorAll('g.bx-chart-datum').length).toBeLessThan(beforeSegs);
    stackedBtns()[0]!.click();
    await fixture.whenStable();
    expect(stacked.querySelectorAll('g.bx-chart-datum').length).toBe(beforeSegs);
  });

  it('toggles multi-series line chart legends on and off without affecting bands (F-028-T02)', async () => {
    const { fixture, host, el } = await renderLine();
    host.series.set([
      {
        name: 'A',
        points: [
          { x: 0, y: 1 },
          { x: 1, y: 2 },
        ],
      },
      {
        name: 'B',
        points: [
          { x: 0, y: 3 },
          { x: 1, y: 4 },
        ],
      },
    ]);
    host.bands.set([{ min: 1, max: 3, label: 'Target' }]);
    await fixture.whenStable();
    const btns = () => [...el.querySelectorAll<HTMLButtonElement>('.bx-chart-frame-legend-btn')];
    expect(btns().length).toBe(3);
    expect(el.querySelectorAll('path.bx-chart-line').length).toBe(2);
    // Hide series A
    btns()[0]!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('path.bx-chart-line').length).toBe(1);
    // Clicking the band legend entry is a no-op
    btns()[2]!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('path.bx-chart-line').length).toBe(1);
    // Restore series A
    btns()[0]!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('path.bx-chart-line').length).toBe(2);
  });
});

describe('a chart that gets another width (B-149)', () => {
  it('keeps the value being read, and lets it go when the data change', async () => {
    const Original = globalThis.ResizeObserver;
    const told: ((e: unknown[]) => void)[] = [];
    globalThis.ResizeObserver = class {
      constructor(cb: (e: unknown[]) => void) {
        told.push(cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    const turn = (width: number) => told.forEach((cb) => cb([{ contentRect: { width } }]));
    try {
      for (const render of [renderLine, renderCharts]) {
        told.length = 0;
        const { fixture, el } = await render();
        const drawn = [
          ...el.querySelectorAll<HTMLElement>('bx-line-chart, bx-bar-chart, bx-stacked-bar-chart'),
        ].filter((chart) => chart.querySelector('g.bx-chart-datum'));
        expect(drawn.length).toBeGreaterThan(0);
        for (const chart of drawn) {
          const readout = () => chart.querySelector('.bx-chart-frame-readout')!.textContent!.trim();
          const datum = chart.querySelectorAll('g.bx-chart-datum')[1]!;
          turn(800);
          await fixture.whenStable();
          datum.dispatchEvent(new Event('focus'));
          await fixture.whenStable();
          const read = readout();
          expect(read, chart.tagName).not.toBe('');
          turn(390);
          await fixture.whenStable();
          expect(readout(), chart.tagName).toBe(read);
          expect(chart.querySelectorAll('g.bx-chart-datum')[1]!.getAttribute('tabindex')).toBe('0');
          datum.dispatchEvent(new Event('blur'));
        }
      }
      const { fixture, host, el } = await renderLine();
      el.querySelector('g.bx-chart-datum')!.dispatchEvent(new Event('focus'));
      await fixture.whenStable();
      host.series.set([{ name: 'Other', points: [{ x: 1, y: 2 }] }]);
      await fixture.whenStable();
      expect(el.querySelector('.bx-chart-frame-readout')!.textContent!.trim()).toBe('');
    } finally {
      globalThis.ResizeObserver = Original;
    }
  });
});

describe('BxLineChart measured width and dated ticks (F-108-T01)', () => {
  const DAY = 86_400_000;
  const xTicks = (el: HTMLElement) =>
    [...el.querySelectorAll('svg.bx-chart-svg text.bx-chart-xtick')].map((t) =>
      t.textContent?.trim(),
    );

  async function timeLine(from: number, to: number) {
    const r = await renderLine();
    r.host.axisMode.set('time');
    r.host.markers.set([]);
    r.host.locale.set('it-IT');
    r.host.series.set([
      {
        name: 'Cell 1',
        points: [
          { x: from, y: 11 },
          { x: to, y: 12 },
        ],
      },
    ]);
    await r.fixture.whenStable();
    return r;
  }

  it('lays out in its measured width, so text keeps its size at 390 px', async () => {
    const Original = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(private readonly cb: (e: unknown[]) => void) {}
      observe() {
        this.cb([{ contentRect: { width: 390 } }]);
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      const { el, fixture } = await renderLine();
      await fixture.whenStable();
      expect(el.querySelector('svg.bx-chart-svg')?.getAttribute('viewBox')).toBe('0 0 390 200');
    } finally {
      globalThis.ResizeObserver = Original;
    }
  });

  it('puts ticks at weeks over a few weeks, in the locale words', async () => {
    const start = Date.UTC(2026, 10, 2); // a Monday
    const { el } = await timeLine(start, start + 42 * DAY);
    expect(xTicks(el)).toEqual(['2 nov', '9 nov', '16 nov', '23 nov', '30 nov', '7 dic', '14 dic']);
  });

  it('says the year at the first tick shown of a new one, also when January has no room', () => {
    const months = chartTimeTicks(Date.UTC(2025, 10, 1), Date.UTC(2026, 9, 30), 340);
    expect(months.map((t) => t.text)).toEqual(['Nov', 'Jan 2026', 'Mar', 'May', 'Jul', 'Sept']);
    const without = chartTimeTicks(Date.UTC(2025, 9, 1), Date.UTC(2026, 8, 30), 340);
    expect(without.map((t) => t.text)).toEqual(['Oct', 'Dec', 'Feb 2026', 'Apr', 'Jun', 'Aug']);
  });

  it('puts ticks at months over months, in the locale words', async () => {
    const { el } = await timeLine(Date.UTC(2026, 0, 1), Date.UTC(2026, 5, 30));
    expect(xTicks(el)).toEqual(['gen', 'feb', 'mar', 'apr', 'mag', 'giu']);
  });
});

describe('BxLineChart fullPointTime (F-069-T01)', () => {
  it('labels points with the full date and time over 48 h when asked, ticks unchanged; off by default', async () => {
    const { fixture, host, el } = await renderLine();
    const t0 = Date.UTC(2026, 10, 20, 9, 5);
    const t1 = Date.UTC(2026, 10, 27, 18, 30);
    host.axisMode.set('time');
    host.markers.set([]);
    host.series.set([
      {
        name: 'Cell 1',
        points: [
          { x: t0, y: 11 },
          { x: t1, y: 12 },
        ],
      },
    ]);
    await fixture.whenStable();
    const label = () => el.querySelector('g.bx-chart-datum')!.getAttribute('aria-label');
    const rows = () =>
      [...el.querySelectorAll('table.bx-chart-frame-data-table tbody tr')].map((r) =>
        [...r.querySelectorAll('th, td')].map((c) => c.textContent?.trim()),
      );
    expect(label()).toBe('Cell 1, 11-20: 11 mΩ');

    host.fullPointTime.set(true);
    await fixture.whenStable();
    expect(label()).toBe('Cell 1, 2026-11-20 09:05: 11 mΩ');
    expect(rows()).toEqual([
      ['2026-11-20 09:05', '11'],
      ['2026-11-27 18:30', '12'],
    ]);
    const ticks = [...el.querySelectorAll('svg.bx-chart-svg > text.bx-chart-tick')].map((t) =>
      t.textContent?.trim(),
    );
    expect(ticks.some((t) => t === '11-20')).toBe(true);
    expect(ticks.some((t) => t?.includes('09:05'))).toBe(false);
  });
});
