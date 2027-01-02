import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxBarChart } from './bar-chart';
import { chartTimeTicks } from './chart-time-ticks';
import { BxLineChart, type LineChartSeries } from './line-chart';
import { BxStackedBarChart } from './stacked-bar-chart';

@Component({
  imports: [BxLineChart],
  template: `
    <bx-line-chart
      label="Internal resistance"
      [axisMode]="axisMode()"
      [locale]="locale()"
      [series]="series()"
      [height]="200"
    />
  `,
})
class LineHost {
  readonly axisMode = signal<'number' | 'time'>('number');
  readonly locale = signal('en-GB');
  readonly series = signal<readonly LineChartSeries[]>([
    {
      name: 'Cell 1',
      points: [
        { x: 1, y: 12.4 },
        { x: 5, y: 14.1 },
        { x: 10, y: 16.5 },
      ],
    },
  ]);
}

@Component({
  imports: [BxBarChart, BxStackedBarChart],
  template: `
    <bx-bar-chart label="Flights" [bars]="data" />
    <bx-stacked-bar-chart label="Steps" [categories]="['relay', 'atlas']" [series]="series" />
  `,
})
class ChartsHost {
  readonly data = [
    { label: 'May', value: 3 },
    { label: 'June', value: 5 },
  ];
  readonly series = [
    { name: 'Open', values: [5, 2] },
    { name: 'Closed', values: [1, 4] },
  ];
}

async function renderLine() {
  const fixture = TestBed.createComponent(LineHost);
  await fixture.whenStable();
  return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

async function renderCharts() {
  const fixture = TestBed.createComponent(ChartsHost);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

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
