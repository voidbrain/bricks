import { Component, inject, input } from '@angular/core';
import {
  BxBadge,
  BxBarChart,
  BxCard,
  BxDonutChart,
  BxLineChart,
  BxStackedBarChart,
  BxSunburstChart,
  type LineChartSeries,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Charts" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-charts-section',
  imports: [
    BxBadge,
    BxCard,
    BxBarChart,
    BxDonutChart,
    BxSunburstChart,
    BxLineChart,
    BxStackedBarChart,
  ],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Charts</h3>
    <div class="bx-stack bx-gap-4" data-testid="charts">
      <bx-line-chart
        [label]="'Probe readings (' + key() + ')'"
        unit="°C"
        axisMode="time"
        [series]="s.lineSeries"
        [bands]="s.lineBands"
        [markers]="s.lineMarkers"
        xHeader="Time"
        yHeader="Temperature"
      />
      <bx-line-chart
        data-testid="line-chart-local"
        [label]="'Probe readings, local time (' + key() + ')'"
        unit="°C"
        axisMode="time"
        timeZone="local"
        [series]="s.lineSeries"
        [bands]="s.lineBands"
        [markers]="s.lineMarkers"
        xHeader="Time"
        yHeader="Temperature"
      />
      <bx-line-chart
        data-testid="line-chart-gap"
        [label]="'Probe readings with a missing reading (' + key() + ')'"
        unit="°C"
        axisMode="time"
        [series]="s.lineGapSeries"
        xHeader="Time"
        yHeader="Temperature"
      />
      <!-- F-069-T01: a week of readings, each point named with its full date and time; the ticks stay short. -->
      <bx-line-chart
        data-testid="line-chart-week"
        [label]="'Probe readings over a week (' + key() + ')'"
        unit="°C"
        axisMode="time"
        fullPointTime
        [series]="s.weekSeries"
        xHeader="Time"
        yHeader="Temperature"
      />
      <!-- F-108-T01: five months of readings; the ticks stand at months, in the Italian words. -->
      <bx-line-chart
        data-testid="line-chart-months"
        [label]="'Probe readings over months (' + key() + ')'"
        unit="°C"
        axisMode="time"
        locale="it-IT"
        [series]="monthSeries"
        xHeader="Time"
        yHeader="Temperature"
      />
      <bx-bar-chart
        [label]="'Flights per month (' + key() + ')'"
        unit="flights"
        [bars]="s.barData"
        categoryHeader="Month"
      />
      <bx-bar-chart
        [label]="'Open steps per repository (' + key() + ')'"
        orientation="horizontal"
        [bars]="s.barStepsData"
        categoryHeader="Repository"
        valueHeader="Open steps"
      />
      <bx-stacked-bar-chart
        [label]="'Records per status (' + key() + ')'"
        [categories]="s.stackCategories"
        [series]="s.stackSeries"
        categoryHeader="Repository"
      />
      <div class="columns-pair" data-testid="column-charts">
        <bx-bar-chart
          data-testid="bar-chart-columns"
          [label]="'Flights as columns (' + key() + ')'"
          orientation="vertical"
          unit="flights"
          [bars]="s.barData"
          categoryHeader="Month"
        />
        <bx-stacked-bar-chart
          data-testid="stacked-bar-columns"
          [label]="'Records as columns (' + key() + ')'"
          orientation="vertical"
          [categories]="s.stackCategories"
          [series]="s.stackSeries"
          categoryHeader="Repository"
        />
      </div>
      <div class="columns-pair" data-testid="icon-charts">
        <bx-bar-chart
          [label]="'Open steps by project icon (' + key() + ')'"
          orientation="vertical"
          [bars]="s.barIconData"
          categoryHeader="Repository"
          valueHeader="Open steps"
        />
        <bx-stacked-bar-chart
          [label]="'Records by project icon (' + key() + ')'"
          orientation="vertical"
          [categories]="s.stackCategories"
          [categoryIcons]="s.stackIcons"
          [series]="s.stackSeries"
          categoryHeader="Repository"
        />
      </div>
      <!-- B-048-T01: eleven series; the seventh on is the first tones with the next patterns, never a repeat. -->
      <bx-stacked-bar-chart
        data-testid="stacked-eleven"
        [label]="'Steps by project, eleven projects (' + key() + ')'"
        [categories]="['Open', 'Done']"
        [series]="s.elevenSeries"
        categoryHeader="State"
      />
      <bx-donut-chart
        [label]="'Battery states (' + key() + ')'"
        unit="packs"
        [slices]="s.donutSlices"
        [maxSlices]="5"
      />
      <bx-sunburst-chart
        [label]="'Hours left by project (' + key() + ')'"
        unit="h"
        [data]="s.sunburstTree"
      />
    </div>

    @if (key() === 'eva') {
      <h3>Nested theme</h3>
      <div class="nested" data-bx-theme="base" data-testid="nested-theme">
        <bx-card><p class="flush">A base card inside eva: themes nest without leaking.</p></bx-card>
        <bx-badge tone="ok">ok</bx-badge>
      </div>
    }
  `,
})
export class CatChartsSection {
  /** F-108-T01: five months of readings, so the axis ticks stand at months. */
  protected readonly monthSeries: readonly LineChartSeries[] = [
    {
      id: 'canopy-months',
      name: 'Canopy',
      points: [
        { x: Date.UTC(2026, 6, 3), y: 26.4 },
        { x: Date.UTC(2026, 7, 14), y: 27.9 },
        { x: Date.UTC(2026, 8, 9), y: 24.2 },
        { x: Date.UTC(2026, 9, 21), y: 20.5 },
        { x: Date.UTC(2026, 10, 27), y: 17.8 },
      ],
    },
  ];

  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
