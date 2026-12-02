# How charts are drawn (decision)

Owner decision, 2026-11-27 ~00:10 CET, in chat ("ok" to the recommendation): **plain SVG, no chart library.**

## Why

- No new dependency: bricks keeps Angular as its only runtime dependency.
- Theme tokens and light/dark are exact: series colours and axes come from `bx` tokens, never a library's own palette.
- Accessibility stays under our control: a text alternative (role img with a summary), a data table, keyboard focus on points or bars, meaning never by colour alone, reduced motion.
- It matches Grover's hand-made SVG chart (`apps/client/src/app/plant/plant-chart.ts`), which is the reference.

## Approach

- Each chart (line, bar, stacked bar, donut) is a standalone component drawing inline SVG from signals; one shared chart base holds the scales, axis formatters, empty state and height (built in F-014-T03).
- No literal colours; light and dark follow the theme.

Recorded in F-014-T01 (this note) and F-014-T02 (the decision). T03 to T06 follow it.

## Time axis zone (F-016-T01, 2026-12-02)

Request from 🪴 Grover (grover:F-029): a time axis labelled in UTC reads "23:00" for local midnight on a Pi in Italy.

- **Option:** `bx-line-chart` takes `timeZone: 'utc' | 'local'`; `formatChartTime(ms, spanMs, zone)` carries it. One input covers the axis ticks, the point readout and the data table. Chosen over a consumer formatter: the consumer keeps real instants, and every label surface stays consistent.
- **Default: `utc`.** Existing consumers do not change; Grover's offset-shifted workaround (`localAxis`) would double-shift under a local default, so a consumer opts in when it drops the workaround.
- **The data is never shifted:** x values, bands, markers, the domain and `pointSelect` keep real epoch milliseconds; only the labels change zone.
- **DST:** local labels use the Date local getters (`getHours`, `getMinutes`, `getMonth`, `getDate`), which the engine resolves through the host IANA time-zone database, so transitions read the viewer's wall clock. No `Intl.DateTimeFormat` is needed for the fixed `HH:mm` / `MM-DD` shapes. Unit tests build expectations with the same local getters (they hold in any machine zone) and pin `TZ=Europe/Rome` with `vi.stubEnv` for the transition case; the browser suite pins a Rome `timezoneId` context.
