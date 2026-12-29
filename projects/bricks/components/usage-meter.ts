import { Component, computed, input } from '@angular/core';
import { formatChartNumber } from './chart-base';
import { BxMeter, type MeterTone } from './meter';
import { BxRingMeter } from './ring-meter';
import { BxSparkline, type SparklineLabels } from './sparkline';
import { BxStat, type StatTone } from './stat';

export type UsageMeterState = 'ok' | 'high' | 'full';
export type UsageMeterAppearance = 'bar' | 'ring';

/** The words of a usage meter and of its sparkline's description, English by default. */
export interface UsageMeterLabels extends SparklineLabels {
  readonly ok: string;
  readonly high: string;
  readonly full: string;
  /** In place of an unknown value. */
  readonly unknown: string;
  /** Between the value and its limit: "12.4 of 32 GB". */
  readonly of: string;
  /** Names the sparkline after the label: "CPU, recent". */
  readonly recent: string;
}

const DEFAULT_LABELS: UsageMeterLabels = {
  ok: 'ok',
  high: 'high',
  full: 'full',
  unknown: 'not available',
  of: 'of',
  recent: 'recent',
  latest: 'latest',
  min: 'min',
  max: 'max',
  empty: 'no samples',
};

const STAT_TONE: Record<UsageMeterState, StatTone> = { ok: 'ok', high: 'warn', full: 'bad' };
const METER_TONE: Record<UsageMeterState, MeterTone> = { ok: 'ok', high: 'warn', full: 'danger' };

/**
 * A compact tile for one usage metric against its limit (F-057-T02; NERV:F-215): a `bx-stat` with the value, the
 * state in a word (`ok`, `high` from 75 % of the limit, `full` from 90 %) and an optional `detail` line, over a
 * `bx-meter` bar or a `bx-ring-meter`, and a `bx-sparkline` of the recent `samples` when there are any. An unknown
 * value (`null`), or a limit that is not above 0, says "not available" with an empty meter and no state.
 */
@Component({
  selector: 'bx-usage-meter',
  imports: [BxMeter, BxRingMeter, BxSparkline, BxStat],
  template: `
    <bx-stat
      [label]="label()"
      [value]="valueText()"
      [detail]="detail()"
      [tone]="statTone()"
      [toneWord]="stateWord()"
    >
      <div bx-stat-action class="bx-usage-meter-body" [attr.data-appearance]="appearance()">
        @if (appearance() === 'ring') {
          <bx-ring-meter
            [label]="label()"
            [value]="known()"
            [max]="limit()"
            [tone]="meterTone()"
            [valueText]="spoken()"
          />
        } @else {
          <bx-meter
            [label]="label()"
            [value]="known() ?? 0"
            [max]="limit()"
            [tone]="meterTone()"
            [valueText]="spoken()"
          />
        }
        @if (samples().length) {
          <bx-sparkline
            class="bx-usage-meter-trend"
            [label]="label() + ', ' + words().recent"
            [values]="samples()"
            [min]="0"
            [max]="limit()"
            [labels]="words()"
          />
        }
      </div>
    </bx-stat>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-usage-meter-body {
      display: grid;
      gap: var(--bx-space-2);
    }
    .bx-usage-meter-body[data-appearance='ring'] {
      display: flex;
      align-items: center;
    }
    .bx-usage-meter-trend {
      flex: 1;
    }
  `,
})
export class BxUsageMeter {
  readonly label = input.required<string>();
  /** The usage, in `unit`; `null` when it is not known. */
  readonly value = input.required<number | null>();
  readonly limit = input(100);
  readonly unit = input('%');
  readonly appearance = input<UsageMeterAppearance>('bar');
  /** From this percentage of the limit the state is `high`. */
  readonly high = input(75);
  /** From this percentage of the limit the state is `full`. */
  readonly full = input(90);
  /** One more line in the host's words ("swap 1.2 GB"). */
  readonly detail = input('');
  /** The recent samples in `unit`, oldest first, a null for a missing one; none draws no sparkline. */
  readonly samples = input<readonly (number | null)[]>([]);
  readonly labels = input<Partial<UsageMeterLabels>>({});

  protected readonly words = computed(() => ({ ...DEFAULT_LABELS, ...this.labels() }));

  protected readonly known = computed(() => {
    const value = this.value();
    return value !== null && Number.isFinite(value) && this.limit() > 0 ? value : null;
  });

  private readonly state = computed<UsageMeterState | null>(() => {
    const value = this.known();
    if (value === null) return null;
    const share = (value * 100) / this.limit();
    return share >= this.full() ? 'full' : share >= this.high() ? 'high' : 'ok';
  });

  protected readonly statTone = computed(() => {
    const state = this.state();
    return state ? STAT_TONE[state] : undefined;
  });
  protected readonly meterTone = computed(() => {
    const state = this.state();
    return state ? METER_TONE[state] : 'neutral';
  });
  protected readonly stateWord = computed(() => {
    const state = this.state();
    return state ? this.words()[state] : '';
  });

  /** "64 %" for a share of 100 %, else the value of its limit: "12.4 of 32 GB". */
  protected readonly valueText = computed(() => {
    const value = this.known();
    if (value === null) return this.words().unknown;
    const limit = this.limit();
    const n = formatChartNumber;
    return this.unit() === '%' && limit === 100
      ? `${n(value)} %`
      : `${n(value)} ${this.words().of} ${n(limit)} ${this.unit()}`.trimEnd();
  });
  /** The meter's value for a screen reader, with the state's word. */
  protected readonly spoken = computed(() =>
    [this.valueText(), this.stateWord()].filter(Boolean).join(', '),
  );
}
