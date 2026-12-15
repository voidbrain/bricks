import { Component, input } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BADGE_TONES,
  type BarChartDatum,
  BxBadge,
  BxBarChart,
  BxCard,
  BxDonutChart,
  BxLineChart,
  BxStackedBarChart,
  BxSunburstChart,
  type DonutChartSlice,
  type LineChartBand,
  type LineChartMarker,
  type LineChartSeries,
  type StackedBarSeries,
  type SunburstNode,
} from '@voidbrain/bricks/components';
import { THEMES } from '@voidbrain/bricks/themes';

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
      [series]="lineSeries"
      [bands]="lineBands"
      [markers]="lineMarkers"
      xHeader="Time"
      yHeader="Temperature"
    />
    <bx-line-chart
      data-testid="line-chart-local"
      [label]="'Probe readings, local time (' + key() + ')'"
      unit="°C"
      axisMode="time"
      timeZone="local"
      [series]="lineSeries"
      [bands]="lineBands"
      [markers]="lineMarkers"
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
      [series]="weekSeries"
      xHeader="Time"
      yHeader="Temperature"
    />
    <bx-bar-chart
      [label]="'Flights per month (' + key() + ')'"
      unit="flights"
      [bars]="barData"
      categoryHeader="Month"
    />
    <bx-bar-chart
      [label]="'Open steps per repository (' + key() + ')'"
      orientation="horizontal"
      [bars]="barStepsData"
      categoryHeader="Repository"
      valueHeader="Open steps"
    />
    <bx-stacked-bar-chart
      [label]="'Records per status (' + key() + ')'"
      [categories]="stackCategories"
      [series]="stackSeries"
      categoryHeader="Repository"
    />
    <div class="columns-pair" data-testid="column-charts">
      <bx-bar-chart
        data-testid="bar-chart-columns"
        [label]="'Flights as columns (' + key() + ')'"
        orientation="vertical"
        unit="flights"
        [bars]="barData"
        categoryHeader="Month"
      />
      <bx-stacked-bar-chart
        data-testid="stacked-bar-columns"
        [label]="'Records as columns (' + key() + ')'"
        orientation="vertical"
        [categories]="stackCategories"
        [series]="stackSeries"
        categoryHeader="Repository"
      />
    </div>
    <div class="columns-pair" data-testid="icon-charts">
      <bx-bar-chart
        [label]="'Open steps by project icon (' + key() + ')'"
        orientation="vertical"
        [bars]="barIconData"
        categoryHeader="Repository"
        valueHeader="Open steps"
      />
      <bx-stacked-bar-chart
        [label]="'Records by project icon (' + key() + ')'"
        orientation="vertical"
        [categories]="stackCategories"
        [categoryIcons]="stackIcons"
        [series]="stackSeries"
        categoryHeader="Repository"
      />
    </div>
    <!-- B-048-T01: eleven series; the seventh on is the first tones with the next patterns, never a repeat. -->
    <bx-stacked-bar-chart
      data-testid="stacked-eleven"
      [label]="'Steps by project, eleven projects (' + key() + ')'"
      [categories]="['Open', 'Done']"
      [series]="elevenSeries"
      categoryHeader="State"
    />
    <bx-donut-chart
      [label]="'Battery states (' + key() + ')'"
      unit="packs"
      [slices]="donutSlices"
      [maxSlices]="5"
    />
    <bx-sunburst-chart
      [label]="'Hours left by project (' + key() + ')'"
      unit="h"
      [data]="sunburstTree"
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
  readonly key = input.required<string>();
  protected readonly themes = THEMES;
  protected readonly tones = BADGE_TONES;
  protected readonly elevenSeries = Array.from({ length: 11 }, (_, i) => ({
    name: `Project ${i + 1}`,
    values: [i + 2, 11 - i],
  }));
  /** F-069-T01: invented readings across a week. */
  protected readonly weekSeries: readonly LineChartSeries[] = [
    {
      id: 'canopy-week',
      name: 'Canopy',
      points: [
        { x: Date.UTC(2026, 10, 20, 9, 5), y: 21.4 },
        { x: Date.UTC(2026, 10, 22, 14, 30), y: 23.1 },
        { x: Date.UTC(2026, 10, 25, 7, 45), y: 22.2 },
        { x: Date.UTC(2026, 10, 27, 18, 30), y: 24.6 },
      ],
    },
  ];
  protected readonly lineSeries: readonly LineChartSeries[] = [
    {
      id: 'canopy',
      name: 'Canopy',
      tone: 'accent',
      points: [
        { x: Date.UTC(2026, 10, 27, 6, 0), y: 21.4 },
        { x: Date.UTC(2026, 10, 27, 9, 0), y: 23.1 },
        { x: Date.UTC(2026, 10, 27, 12, 0), y: 24.6 },
        { x: Date.UTC(2026, 10, 27, 15, 0), y: 22.8 },
      ],
    },
    {
      id: 'root',
      name: 'Root zone',
      tone: 'green',
      points: [
        { x: Date.UTC(2026, 10, 27, 6, 0), y: 19.8 },
        { x: Date.UTC(2026, 10, 27, 9, 0), y: 20.4 },
        { x: Date.UTC(2026, 10, 27, 12, 0), y: 21.2 },
        { x: Date.UTC(2026, 10, 27, 15, 0), y: 20.7 },
      ],
    },
  ];
  protected readonly lineBands: readonly LineChartBand[] = [
    { min: 20, max: 25, tone: 'ok', label: 'Target band (20–25 °C)' },
  ];
  protected readonly lineMarkers: readonly LineChartMarker[] = [
    { at: Date.UTC(2026, 10, 27, 9, 0), label: 'Ventilation cycle' },
  ];
  protected readonly barData: readonly BarChartDatum[] = [
    { label: 'Aug', value: 7 },
    { label: 'Sep', value: 12 },
    { label: 'Oct', value: 9 },
    { label: 'Nov', value: 4 },
  ];
  protected readonly barStepsData: readonly BarChartDatum[] = [
    { label: 'relay', value: 14 },
    { label: 'garden', value: 6 },
    { label: 'hangar', value: 9 },
  ];
  /** F-023: a project's icon on the axis, its name on hover and in the table. */
  protected readonly barIconData: readonly BarChartDatum[] = [
    { label: 'relay', value: 14, icon: '📡' },
    { label: 'garden', value: 6, icon: '🪴' },
    { label: 'hangar', value: 9, icon: '🛩' },
  ];
  protected readonly stackIcons: Readonly<Record<string, string>> = {
    relay: '📡',
    garden: '🪴',
    hangar: '🛩',
  };
  protected readonly stackCategories: readonly string[] = ['relay', 'garden', 'hangar'];
  protected readonly stackSeries: readonly StackedBarSeries[] = [
    { name: 'Open', values: [5, 2, 4] },
    { name: 'In progress', values: [3, 1, 2] },
    { name: 'Verified', values: [6, 3, 1] },
  ];
  protected readonly donutSlices: readonly DonutChartSlice[] = [
    { label: 'Ready', value: 8 },
    { label: 'Storage charge', value: 4 },
    { label: 'Check due', value: 2 },
    { label: 'Charging', value: 3 },
    { label: 'Retired', value: 1 },
    { label: 'Lent out', value: 1 },
  ];
  protected readonly sunburstTree: SunburstNode = {
    label: 'Solution',
    children: [
      {
        label: 'Relay',
        children: [
          {
            label: 'Radio',
            children: [
              { label: 'Pairing', value: 6 },
              { label: 'Range test', value: 3 },
            ],
          },
          { label: 'Power', value: 4 },
        ],
      },
      {
        label: 'Garden',
        children: [
          { label: 'Sensors', value: 5 },
          { label: 'Watering', value: 2 },
        ],
      },
      { label: 'Docs', value: 1 },
    ],
  };
}
