import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxBarChart, type BarChartDatum } from './bar-chart';
import type { ChartOrientation } from './chart-base';
import { BxStackedBarChart } from './stacked-bar-chart';

// F-023-T01: a category may show an icon on a column chart's axis (owner, on 𖣂 NERV's Workshop steps chart: "can use
// just the proj icon so dont need to rotate (proper proj name on hover)"). Invented categories.
@Component({
  imports: [BxBarChart, BxStackedBarChart],
  template: `
    <bx-bar-chart label="Steps per project" [bars]="bars()" [orientation]="orientation()" />
    <bx-stacked-bar-chart
      label="Steps by state"
      [categories]="['Alpha', 'Beta']"
      [categoryIcons]="{ Alpha: '🅰', Beta: '🅱' }"
      [series]="[
        { name: 'Open', values: [2, 1] },
        { name: 'Done', values: [1, 3] },
      ]"
    />
  `,
})
class Host {
  readonly bars = signal<readonly BarChartDatum[]>([
    { label: 'Alpha', value: 3, icon: '🅰' },
    { label: 'Beta', value: 2, icon: '🅱' },
    { label: 'Docs', value: 1 },
  ]);
  readonly orientation = signal<ChartOrientation>('vertical');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el, host: fixture.componentInstance };
}

describe('category icons on column charts (F-023-T01)', () => {
  it('draws a bar category icon unrotated under its column, named on hover, and keeps the name elsewhere', async () => {
    const { el } = await render();
    const chart = el.querySelector('bx-bar-chart')!;
    const icons = [
      ...chart.querySelectorAll<SVGTextElement>('g.bx-chart-datum text.bx-chart-icon'),
    ];
    expect(icons.map((t) => t.firstChild?.textContent?.trim())).toEqual(['🅰', '🅱']);
    for (const t of icons) {
      expect(t.getAttribute('transform')).toBeNull();
      expect(t.getAttribute('text-anchor')).toBe('middle');
    }
    expect(icons.map((t) => t.querySelector('title')?.textContent)).toEqual(['Alpha', 'Beta']);
    // a category without an icon shows its name as before
    const cats = [...chart.querySelectorAll<SVGTextElement>('g.bx-chart-datum text.bx-chart-cat')];
    expect(cats.map((t) => t.textContent?.trim())).toEqual(['Docs']);
    // the name stays the accessible name and in the table
    const datums = [...chart.querySelectorAll('g.bx-chart-datum')];
    expect(datums[0]!.getAttribute('aria-label')).toBe('Alpha: 3');
    const cells = [...chart.querySelectorAll('table td, table th')].map((c) =>
      c.textContent?.trim(),
    );
    expect(cells).toContain('Alpha');
    expect(cells).not.toContain('🅰');
  });

  it('needs no room for rotated labels when every category has an icon; horizontal bars keep their names', async () => {
    const { el, fixture, host } = await render();
    const chart = el.querySelector('bx-bar-chart')!;
    const height = () =>
      Number(chart.querySelector('svg.bx-chart-svg')!.getAttribute('viewBox')!.split(' ')[3]);
    const withName = height();
    host.bars.set([
      { label: 'Alpha', value: 3, icon: '🅰' },
      { label: 'Beta', value: 2, icon: '🅱' },
    ]);
    await fixture.whenStable();
    expect(chart.querySelector('text.bx-chart-cat')).toBeNull();
    expect(height()).toBeLessThanOrEqual(withName);
    host.orientation.set('horizontal');
    await fixture.whenStable();
    expect(chart.querySelector('text.bx-chart-icon')).toBeNull();
    expect(
      [...chart.querySelectorAll('g.bx-chart-datum text.bx-chart-tick')].map((t) =>
        t.textContent?.trim(),
      ),
    ).toEqual(['Alpha', 'Beta']);
  });

  it('draws the stacked chart category icons from categoryIcons, named on hover', async () => {
    const { el } = await render();
    const chart = el.querySelector('bx-stacked-bar-chart')!;
    const icons = [
      ...chart.querySelectorAll<SVGTextElement>('svg.bx-chart-svg > text.bx-chart-icon'),
    ];
    expect(icons.map((t) => t.firstChild?.textContent?.trim())).toEqual(['🅰', '🅱']);
    expect(icons.map((t) => t.querySelector('title')?.textContent)).toEqual(['Alpha', 'Beta']);
    expect(icons.every((t) => t.getAttribute('transform') === null)).toBe(true);
    expect(chart.querySelector('svg.bx-chart-svg > text.bx-chart-cat')).toBeNull();
    const cells = [...chart.querySelectorAll('table td, table th')].map((c) =>
      c.textContent?.trim(),
    );
    expect(cells).toContain('Alpha');
  });
});
