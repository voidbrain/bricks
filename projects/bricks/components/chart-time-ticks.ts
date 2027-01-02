import type { ChartTimeZone } from './chart-base';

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

/** The ticks at their place on a drawn axis; one near the right edge `end` ends there. */
export function placeTimeTicks(
  ticks: readonly ChartTimeTick[],
  scale: (at: number) => number,
  end: number,
): (ChartTimeTick & { readonly x: number; readonly anchor: 'end' | 'middle' })[] {
  return ticks.map((tick) => {
    const x = Number(scale(tick.at).toFixed(1));
    return { ...tick, x, anchor: x > end - 32 ? 'end' : 'middle' };
  });
}
