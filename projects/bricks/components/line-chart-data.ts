import type { ChartShape, ChartTone } from './chart-base';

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

/** A point as the line chart draws it. */
export interface RenderedPoint {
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
