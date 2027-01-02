# How charts are drawn (decision)

Owner decision, 2026-11-27 ~00:10 CET, in chat ("ok" to the recommendation): **plain SVG, no chart library.**

## Why

- No new dependency: bricks keeps Angular as its only runtime dependency (when an outside library may enter at all: [outside libraries](outside-libraries.md)).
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

## Line chart width and dated ticks (F-108-T01, 2026-12-31)

- `bx-line-chart` lays out in the width `chartWidth` measures (as the bar charts do), so its text keeps the theme size at 390 px; 800 px only before the first measure.
- On a time axis over two weeks the ticks stand at Mondays (up to 120 days) or the first of each month (longer), written with `Intl` in the new `locale` input (default `en-GB`) and read in `timeZone`. A shorter span keeps start, middle and end labels. Ticks thin to every n-th so each keeps 56 px.

## Column labels (F-019-T01, 2026-12-02)

Request from 𖣂 nerv (owner queue item 0f): pair two charts side by side, which needs the bar and stacked bar charts in their vertical (column) shape with legible category names. The orientation input itself shipped with F-014-T04/T05; what was missing was rotation.

- **Fit rule:** `categoryLabelRotation(labels, bandStep)` rotates every column category label −45° when the widest label's diagonal footprint (`0.71 × chartLabelWidth`, the character count × 6.5 units — there are no SVG text metrics under jsdom, so the estimate is the honest rule, pinned by the specs) fits the band step, and −90° when it does not. The bottom pad becomes `max(28, 14 + depth)` and the height floor grows with it, so labels stay inside the viewBox; rotated labels carry class `cat` (the value ticks keep `tick`), which also keeps `text.tick` selectors meaning value-axis labels only.
- **Both labels always rotate** in the column variant: horizontal centred labels collided at any narrow width, and one rule per orientation keeps pairing predictable.
- **The default stays `vertical`,** as shipped since 0.5.0. The request said "horizontal stays the default", but the code default has been `vertical` since F-014; flipping it would silently restyle existing consumers. Assumption recorded here and in F-019: "stays" means "does not change in this release".
- **Guard:** `toChartOrientation` (a transform like the `height` one) — anything that is not `horizontal` or `vertical` reads as the default.
- **No new token:** the rotated labels reuse `--bx-chart-axis` and `--bx-font-size-md` (B-005: category labels and values at 14 px, ticks and legends at `--bx-font-size-sm`, 12 px).
