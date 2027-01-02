# Closed backlog — 2026

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 51 | 96 |
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 49 | 94 |
| [2026-12-21 – 2026-12-27](#archive-week-2026-12-21) | 2 | 3 |
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 0 | 4 |
| [2026-12-07 – 2026-12-13](#archive-week-2026-12-07) | 15 | 19 |
| [2026-11-30 – 2026-12-06](#archive-week-2026-11-30) | 17 | 6 |
| [2026-11-23 – 2026-11-29](#archive-week-2026-11-23) | 1 | 1 |
<!-- archive-recap:end -->

<a id="archive-week-2026-11-23"></a>
## Closed 2026-11-27

### B-001

**The contrast check reads a translucent colour as opaque**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-27: #23 merged at d9e95f6, CI 45799175183 green (catalogue browser suite passed).

| | |
|---|---|
| **Issue** | The in-page contrast helper of the browser suite (`e2e/catalogue.spec.ts`, `contrastFailures`) kept only red, green and blue of a computed colour, so a translucent token was measured as opaque: black at 10 % on white passed at 21:1 instead of about 1.2:1. Found by the coordinator's dormant-checks sweep, 2026-11-26 (C4, proposal 14). |
| **Reproduce** | On `main` `d94b3fc`: a section with `--bx-surface: #ffffff` and `--bx-text: rgba(0, 0, 0, 0.1)` gives no `--bx-text on --bx-surface` failure. |
| **Check** | The regression test "the contrast check composites a translucent colour over its background instead of reading it as opaque" (committed failing first) passes; foregrounds are composited over their background, a translucent background over the theme surface, a translucent surface over the white page; every theme and the 20 combinations still pass. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-27: #23 merged at d9e95f6, CI 45799175183 green (catalogue browser suite passed). 2026-11-26: owner accepted every fix of the dormant-checks sweep in chat ("Accept all fixes"). B-001-T01 implemented: test committed failing first, then the fix; the full browser suite passes locally (32 tests), so no shipped token was hiding a failure. Closes when the PR merges on green CI.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#23](https://github.com/voidbrain/bricks/pull/23) |
| Opened | 2026-11-26 |
| Verification | Browser/accessibility · 2026-11-27 · Test: e2e/catalogue.spec.ts passed in #23 CI 45799175183 |
| Reviewed | 2026-11-27 |

</details>

---

### F-014

**Chart components: line, bar, stacked bar and donut**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-11-27: released in v0.5.0.

| | |
|---|---|
| **Issue** | Owner request 2026-11-26 (late evening): plan chart components in bricks. Consumers, each owning its adoption record: 🪴 grover:F-029 (probe readings over time, feeds and doses, plant report; it has a hand-made `apps/client/src/app/plant/plant-chart.ts` today), 🚁 fpvbuddy:F-025 (battery cycles and internal resistance, flights; after fpvbuddy:F-008 adopts bricks) and 🚦 the coordinator through NERV's live index card 𖣂 nerv:F-149 (records per status, steps per repo, PR throughput; the card itself is nerv:F-147). Bricks has no chart today and no runtime dependency besides Angular. |
| **Reproduce** | `projects/bricks/components/public-api.ts` exports no chart; Grover draws its plant chart by hand in SVG. |
| **Check** | A recorded decision on how charts are drawn (small library or plain SVG), how they are accessible (text alternative and data table, keyboard, no colour-only meaning) and themed (tokens only, light and dark) (F-014-T01, T02); line, bar, stacked bar and donut components, each with unit and browser tests, axe-clean in every theme, and a catalogue entry (T03 to T06); a release consumers can pin (T07). |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-27: npm view @voidbrain/bricks@0.5.0 version prints 0.5.0 (2026-11-27); release run 45967712772 (owner approved the npm environment 2026-11-27); PRs #29 to #34 merged, CI green; released in v0.5.0. 2026-11-27: F-014-T07: release 0.5.0 prepared (changelog, versions); the tag `v0.5.0` follows on the merged main commit once main CI is green, and the publish job waits for the owner's approval in the `npm` environment, as for 0.4.0. Consumers told the version: fpvbuddy:F-025 by a PR there; grover:F-029 and nerv:F-149 by a note to the owner (those repositories are in other agents' hands today). The record closes once 0.5.0 is on npm. Earlier, F-014-T04, T05 and T06 implemented on the T03 base: `bx-bar-chart` (`bar-chart.ts`, vertical and horizontal, value labels), `bx-stacked-bar-chart` (`stacked-bar-chart.ts`, a separate component as [charts.md](../work/decisions/charts.md) decides, totals, series told apart by a fill pattern as well as colour, legend included) and `bx-donut-chart` (`donut-chart.ts`, labels and percentages, centre total, `maxSlices` with an Other slice), shared `bandScale`, `formatChartShare`, `seriesPattern` and `ChartRoving` in `chart-base.ts`; unit tests in `chart.spec.ts`, a browser test (keyboard, patterns, data tables in every theme; axe in all 20 theme · mode · accent combinations through the preview), catalogue samples, style guide and changelog. Next: F-014-T07 (release 0.5.0). Earlier, F-014-T03 implemented: shared chart base (`projects/bricks/components/chart-base.ts`: `BxChartFrame`, scales, ticks, formatters, roving keyboard step, non-colour series dashes/shapes, `<bx-disclosure>` data-table fallback) and `bx-line-chart` (`projects/bricks/components/line-chart.ts`: number or UTC-time axis, target bands, event markers, `<title>`/`<desc>`, roving keyboard focus on points), `--bx-chart-*` component tokens, style-guide and catalogue entries, unit and Playwright axe/keyboard tests. Next: F-014-T04, F-014-T05 and F-014-T06. 2026-11-27 ~00:10 CET, owner decision (F-014-T02), "ok" to the recommendation: **plain SVG, no chart library**: no new dependency, theme tokens and light/dark exact, accessibility under our control, matches Grover's hand-made SVG chart; decided before T01's comparison page, so T01 is a short decision note ([docs/decisions/charts.md](../work/decisions/charts.md)). 2026-11-26: opened from the owner's request, planning only: no code changed. Consumer adoption lives in grover:F-029, fpvbuddy:F-025 and nerv:F-149; this record does not wait on them.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#29](https://github.com/voidbrain/bricks/pull/29) (green CI). Decision T01, T02: [#30](https://github.com/voidbrain/bricks/pull/30) (CI 45909118496 green). Review: 2026-11-27 fresh-context research subagent on F-014-T03 (STYLE-GUIDE.md adapted file): fixed non-finite/single-point guards, focus/blur/hover separation, `description` `<desc>` override + marker summary, and dropped unused `--bx-chart-height`. Review: 2026-11-27 fresh Claude Opus 5.5 session that did not write the commit (Gemini's a12f6d9, finished by Claude): read the diff against the record and [charts.md](../work/decisions/charts.md); plain SVG, tokens only, title/desc, data table, keyboard and axe in all 20 theme · mode · accent combinations confirmed; fixed: the hover readout duplicated each focused point's name through `aria-live`, now plain text. Review of T04–T06: 2026-11-27 design-reviewer (Opus, fresh context): one should-fix, fixed (4 fill patterns for 6 default tones let series 0/4 and 1/5 differ by colour alone; now 6 patterns, tested), negative bars now tested both ways, the Other slice's `sliceSelect` documented; no blockers. Known limit: time-axis labels are UTC (`formatChartTime`); a consumer that needs local time asks in its adoption record; [#32](https://github.com/voidbrain/bricks/pull/32); [#33](https://github.com/voidbrain/bricks/pull/33); [#34](https://github.com/voidbrain/bricks/pull/34) |
| Opened | 2026-11-26 |
| Verification | Release verified on npm 2026-11-27: npm view @voidbrain/bricks@0.5.0 version prints 0.5.0 |
| Reviewed | 2026-11-27 |

</details>

---

<a id="archive-week-2026-11-30"></a>
## Closed 2026-12-02

### F-015

**Sortable list component: reorder by drag and drop and by keyboard**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-02: T01: #43 merged green CI (component, catalogue, axe every theme, browser suite); T02: release 0.6.0 — tag v0.6.0, release.yml publish green after the owner's npm-environment approval, @voidbrain/bricks@0.6.0 installable; first consumer nerv:F-150 shipped in nerv #902.

| | |
|---|---|
| **Issue** | Owner request 2026-11-26 (late evening): reorder the coordinator's solution order (`docs/solution-order.md`) by drag and drop in NERV's live index card (planned in 🚦 coordinator:F-025; the card side is 𖣂 nerv:F-150). Bricks has a listbox but nothing to reorder items. The component only proposes a new order (an output event); it never saves anything: the consumer decides what a reorder does (for the coordinator, a reviewed PR). |
| **Reproduce** | `projects/bricks/components/listbox.ts` selects items; no component reorders them. |
| **Check** | bx-sortable-list reorders by pointer drag, by touch and by keyboard (move up/down buttons and a grab-and-move mode with arrow keys), announces each move in a live region, emits the new order and a cancel, is axe-clean in every theme, and has a catalogue entry (F-015-T01); it ships in a release (F-015-T02). |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-02: T01: #43 merged green CI (component, catalogue, axe every theme, browser suite); T02: release 0.6.0 — tag v0.6.0, release.yml publish green after the owner's npm-environment approval, @voidbrain/bricks@0.6.0 installable; first consumer nerv:F-150 shipped in nerv #902. 2026-12-01: F-015-T02 closed: v0.6.0 published to npm (release.yml publish green after the owner approved the npm environment); @voidbrain/bricks@0.6.0 installable. nerv:F-150 mirrors its bx-sortable-list contract until nerv:F-130-T18 consumes the package. 2026-12-01: F-015-T01 closed (#43 merged on green CI, after unit tests for the pointer paths kept the enforced coverage table within its drop rule); F-015-T02 prepared: 0.6.0 with the component in the changelog, tag v0.6.0 on merge, publish via release.yml (npm trusted publishing). nerv:F-150 is told the version in its own record when its card lands. 2026-12-01: implemented F-015-T01 on branch `feat/f-015-sortable-list` (PR not opened yet): `bx-sortable-list` in `projects/bricks/components/sortable-list.ts`, exported from `public-api.ts`, `--bx-sortable-*` component tokens, catalogue demo, style guide entry. Failing tests first: `sortable-list.spec.ts` and the F-015 tests in `e2e/catalogue.spec.ts` were committed before the component and failed without it (`7350ae1`). Local checks 2026-12-01: `npm test` (128 bricks, 1 catalogue), `npm run test:browser` (38 passed: axe in every theme and all 20 light/dark combinations, keyboard, pointer and touch reorder, reduced motion), `npm run build`, `npm run check:fast`, `npm run check:work` passed. Next: F-015-T02, the release. 2026-11-26: opened from the owner's request, planning only: no code changed. Not urgent: its first consumer, nerv:F-150, waits on coordinator:F-025 and the live index phase (coordinator:F-024).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#29](https://github.com/voidbrain/bricks/pull/29) (green CI); T01: [#43](https://github.com/voidbrain/bricks/pull/43); release 0.6.0: [#44](https://github.com/voidbrain/bricks/pull/44); T02 close: [#46](https://github.com/voidbrain/bricks/pull/46) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-01 |

</details>

---

### F-013

**image-choice surface: pick one image from candidates, with source and licence**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-02: T01/T02: #53 merged green CI (contract + card, axe every theme); T03: release 0.7.0 — PR #60 merged, tag v0.7.0, release.yml publish green with the owner's npm approval, @voidbrain/bricks@0.7.0 latest on npm with the image-choice surface; first consumer nerv:F-143 adopts from this version.

| | |
|---|---|
| **Issue** | Owner idea 2026-11-26 in chat: "in future I will be able to recover a recipe or a hobo place, say it was without image, I will be able to put it in chat and tell to use that, or to find some on the web, propose (using genUI?) and save the accepted." NERV shows proposals as genUI surface cards rendered with bricks surfaces; the surfaces today are status, notice, checklist and recipe, none of which offers a choice between images. |
| **Reproduce** | `projects/bricks/surfaces/surface.ts` registered four surfaces with no image choice; since F-013-T01/T02 it registers `nerv-image-choice-card` and `bx-image-choice-card` renders a candidate gallery (branch `feat/f-013-t01-image-choice`, PR pending). |
| **Check** | An image-choice surface type with a schema that accepts only consumer-allowed image URLs (F-013-T01); a card showing a gallery of candidates with a source/licence line, single selection and "none of these", keyboard and screen-reader accessible, axe-clean in every theme (F-013-T02); in the catalogue and a release usable by NERV (nerv:F-143) and any project (F-013-T03). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-02: T01/T02: #53 merged green CI (contract + card, axe every theme); T03: release 0.7.0 — PR #60 merged, tag v0.7.0, release.yml publish green with the owner's npm approval, @voidbrain/bricks@0.7.0 latest on npm with the image-choice surface; first consumer nerv:F-143 adopts from this version. 2026-12-02: F-013-T03 released — version 0.7.0 (`projects/bricks/package.json`) with a CHANGELOG entry naming nerv:F-143-T06 as first consumer and the `imageUrlPattern` option and `chosen` event; the catalogue already shows the card in every theme (sample landed with T01/T02 in #53). Next after merge: tag v0.7.0, release.yml publishes to npm (owner's npm-environment approval), then NERV adopts. 2026-12-02: F-013-T01 and F-013-T02 implemented on branch `feat/f-013-t01-image-choice` (PR not opened yet). The delegation's acceptance spanned both steps: the schema/validator (T01) and the card, `bx-surface` case, catalogue sample, style-guide rows and browser tests (T02); both are marked implemented. T03's release (version bump and CHANGELOG) is out of scope here (no push/PR/version) and stays planned; its catalogue sample landed early in this change. Contract: `nerv-image-choice-card` added to `REGISTERED_COMPONENTS`, `Surface` and `SURFACE_SCHEMAS` with `imageChoiceSurfaceSchema` (title, prompt, 1–12 candidates `{id, imageUrl, alt required, source, licence, author, sourceUrl as text}`, optional `allowNone`); version 1 unchanged for the existing four surfaces (the sanctioned additive component id). `imageUrl` is checked against a consumer-passed `SurfaceValidationOptions.imageUrlPattern`, default `DEFAULT_IMAGE_URL_PATTERN` (relative paths only, no scheme, no protocol-relative), so no third-party image loads. Card `bx-image-choice-card`: a radio-group gallery, roving tabindex with manual activation (arrows/Home/End move focus, Space/Enter or click selects), a "none of these" radio when `allowNone`, emits `chosen {candidateId | null}`; selection is an accent border plus a check mark on a constant tile background (only `border-color` transitions) so caption contrast stays AA in every theme/mode/accent; it never downloads or saves. `bx-surface` forwards `imageUrlPattern`, `noneLabel` and `chosen`. Assumptions: the component id follows the `nerv-*` family (`nerv-image-choice-card`, selector `bx-image-choice-card`); the consumer decision file `docs/decisions/item-image-attach.md` is not yet written in coordinator (nerv:F-143-T01), so the contract row in coordinator `docs/DOMAINS.md` ("Item image attach": NERV proposes from chat or Openverse, shows candidates in the bricks image-choice surface, saves only the accepted one after approval) is the input read. Failing tests first (`surface.spec.ts` hostile payloads failed before the contract). Local checks: unit 236 bricks + 1 catalogue, browser 58 (axe every theme and all 20 combinations, keyboard choice, reduced motion, 320 px), build, `check:fast`, `check:work` green; coverage functions 95.0 % (was 94.8 %), no drop. Next: the PR and its CI, then T03's release.

2026-11-26: opened from the owner's idea in chat, as the shared surface for nerv:F-143. Planning only: no code changed. Not model-facing (UI only; Gauntlet skip recorded in coordinator `docs/DOMAINS.md`); labels come from the consumer so NERV passes Italian text. Contract row "Item image attach" in coordinator `docs/DOMAINS.md`, "Distributed contracts".

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#27](https://github.com/voidbrain/bricks/pull/27) (green CI); T01/T02: [#53](https://github.com/voidbrain/bricks/pull/53) (merged; named by the 2026-12-02 audit); Test: `surface.spec.ts` (hostile payloads, failing first), `surfaces.spec.ts` (card selection, keyboard, pattern join), F-013 tests in `e2e/catalogue.spec.ts`; [#60](https://github.com/voidbrain/bricks/pull/60) |
| Opened | 2026-11-26 |
| Verification | Unit/integration & Browser/accessibility · 2026-12-02 · T01 and T02 local unit (236 bricks + 1 catalogue) and browser (58: axe every theme and all 20 combinations, keyboard choice, reduced motion, 320 px) checks passed, CI pending; T03 release pending |
| Reviewed | 2026-12-02 |

</details>

---

### F-016

**Chart time axes in the viewer's local time**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-02: T01: #36/#54 merged green CI (bx-line-chart timeZone input + formatChartTime zone, catalogue demo, decision file); T02: release 0.7.0 — tag v0.7.0 published to npm (release.yml publish green, owner's npm approval), CHANGELOG names grover:F-029's workaround removal.

| | |
|---|---|
| **Issue** | Request from 🪴 Grover (grover:F-029, 2026-11-27) on adopting 0.5.0: `bx-line-chart` with `axisMode="time"` labels its axis, readout, `<desc>` and data table through `formatChartTime`, which reads UTC (`getUTCHours`, `getUTCDate`). A grow on a Pi in Italy reads "23:00" for local midnight. Grover works around it by shifting every instant by the browser's offset and labelling each point itself (`apps/client/src/app/plant/plant-charts.ts`, `localAxis`, `localStamp`); a consumer should not have to. |
| **Reproduce** | `projects/bricks/components/chart-base.ts` `formatChartTime` uses the UTC getters; `line-chart.ts` `formatX` calls it for the axis ticks (`xStart`, `xMid`, `xEnd`) and for every point without a `label`; no input chooses the zone. |
| **Check** | A time-axis line chart can label in the viewer's local time (an input such as `timeZone: 'utc' \| 'local'`, or a consumer formatter; the choice and the default recorded in docs/decisions/charts.md), with unit tests that hold in any test-machine zone and a catalogue example (F-016-T01); it ships in a release and Grover is told the version, so grover:F-029's workaround can go (F-016-T02). |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-02: T01: #36/#54 merged green CI (bx-line-chart timeZone input + formatChartTime zone, catalogue demo, decision file); T02: release 0.7.0 — tag v0.7.0 published to npm (release.yml publish green, owner's npm approval), CHANGELOG names grover:F-029's workaround removal. 2026-12-02: F-016-T02 released with 0.7.0 (CHANGELOG entry says grover:F-029 can drop its offset workaround on this version). Next after merge: tag v0.7.0 and the npm publish; then tell grover to adopt. 2026-12-02: implemented F-016-T01 on branch `feat/f-016-t01-local-time` (PR not opened yet): `timeZone` input (`utc` default, `local` opt-in) on `bx-line-chart` and a zone argument on `formatChartTime`, using the Date local getters (IANA DST-correct); axis ticks, point readout and data table follow the zone, the data is never shifted. Catalogue demo in every theme, style-guide row, choice and default recorded in `docs/decisions/charts.md`, changelog under Unreleased. Failing tests first: the F-016 tests in `chart.spec.ts` and `e2e/catalogue.spec.ts` were committed before the implementation and failed without it (`2c3a9ef`). Local checks 2026-12-02: `npm test` (239 bricks, 1 catalogue), `npm run test:browser` (61 passed: axe in every theme, a Rome timezone context, reduced motion), `npm run build`, `npm run coverage` (functions 95.0 → 95.2 %, no drop; page and baseline refreshed), `npm run check:fast` and `npm run check:work` passed. Next: F-016-T02, the release that tells Grover the version so grover:F-029's workaround can go. 2026-11-27: opened from Grover's request, planning only: no code changed.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#36](https://github.com/voidbrain/bricks/pull/36); T01: [#54](https://github.com/voidbrain/bricks/pull/54) (merged; named by the 2026-12-02 audit); Test: `projects/bricks/components/chart.spec.ts`, `e2e/catalogue.spec.ts` (F-016); [#60](https://github.com/voidbrain/bricks/pull/60) |
| Opened | 2026-11-27 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### F-019

**Vertical (column) bar and stacked charts with rotated category labels**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-02: T01/T02: #65 merged green CI (rotated column labels, guarded orientation, catalogue pair, axe every theme + 320 px); T03: release 0.8.0 — tag v0.8.0 on the #66 merge, publish green with the owner's npm approval, latest 0.8.0 on the registry.

| | |
|---|---|
| **Issue** | Owner request 2026-12-02 (work-queue item 0f): "a vertical (column) variant of the bar and stacked bar charts … so a chart is narrow enough to sit beside another" — 𖣂 nerv puts its two charts side by side (stacked columns on the phone come later in nerv, not here). `bx-bar-chart` and `bx-stacked-bar-chart` already took `orientation` with a vertical default (F-014-T04/T05); what was missing were rotated column category labels (long names collided), the input guard, and tested, axe-clean side-by-side samples. |
| **Reproduce** | `projects/bricks/components/bar-chart.ts` before the change: vertical bars drew centre-anchored horizontal category labels at the plot bottom; an `orientation` value that was neither name silently drew the column; the catalogue showed no column pair. |
| **Check** | Columns rotate their category labels −45° when the widest label's estimated diagonal footprint fits the band step, −90° when it does not (both branches tested); the value axis stays on the left with nice whole ticks (counts integer); an invalid `orientation` reads as the default; the data table, aria labels, readout and desc are identical to horizontal; the catalogue pairs the two column variants, axe-clean in every theme and at 320 px (F-019-T01, T02), and ships in a release nerv can use (T03). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-02: T01/T02: #65 merged green CI (rotated column labels, guarded orientation, catalogue pair, axe every theme + 320 px); T03: release 0.8.0 — tag v0.8.0 on the #66 merge, publish green with the owner's npm approval, latest 0.8.0 on the registry. 2026-12-02: released in 0.8.0 (this PR); after merge: tag v0.8.0 and the npm publish, then the NERV side-by-side layout (nerv:F-161 or its own step) consumes it. 2026-12-02 (T01–T02 implemented on `feat/0f-vertical-charts`, not yet PR'd): failing tests committed first (`2c7c2a2`: unit rotation/guard/parity specs, browser column-sample test with axe in every theme and 320 px), then the implementation (`7e7a672`: `toChartOrientation`, `chartLabelWidth` and `categoryLabelRotation` in `chart-base.ts`; rotated `text.cat` labels with a grown bottom pad and height floor in both charts; the catalogue's side-by-side column pair). The request read "horizontal stays the default", but the shipped default has been `vertical` since F-014 — the default is unchanged (flipping it would silently restyle existing consumers, and the commit-1 specs pin today's behaviour). 2026-12-02: opened from the owner's request. T03 (the 0.8.0 release nerv installs) is the orchestrator's step; no version bump here.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | local: `2c7c2a2` (tests), `7e7a672` (implementation); PR — pending; [#65](https://github.com/voidbrain/bricks/pull/65) |
| Opened | 2026-12-02 |
| Verification | Unit/integration · Pending · Unit 245+1 pass, the chart browser tests pass locally; CI pending |
| Reviewed | 2026-12-02 |

</details>

---

## Closed 2026-12-05

### F-018

**Filterable select: groups, type-to-filter and sort in one control**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v0.10.0.

| | |
|---|---|
| **Issue** | Owner 2026-11-30 in the 𖣂 nerv chat: model menus should group models by category (general, coding, ...), filter as you type, and sort alphabetically or by strength. `bx-select` is a native select with flat options (no groups); `bx-listbox` (F-006-T07) is a keyboard listbox for slash commands, not a form control with groups. |
| **Reproduce** | `projects/bricks/components/select.ts`: `SelectOption` has value, label and disabled only. |
| **Check** | A `bx-combobox` form control (WAI-ARIA combobox with a listbox popup, built on the F-006-T07 listbox): options carry an optional group and sort keys; a text field filters by label and group; group headers are not selectable; sort switches between the order given, alphabetical and a caller-supplied rank; works with `[(value)]` and forms; catalogue demo passes axe in every theme; `bx-select` also gains optional groups (native optgroup) for short lists. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: published as @voidbrain/bricks 0.10.0 on npm 2026-12-05 (release run 47545249181; the owner approved the publish); released in v0.10.0. 2026-12-05: release 0.10.0 prepared (queue 2 batch 8); next tag v0.10.0, the owner approves the npm publish, then NERV adopts. 2026-12-05: F-018-T03 implemented: bx-combobox matches option hints and marks the match (CHANGELOG Unreleased, next minor release). 2026-12-04: added F-018-T03 (type-to-filter matches descriptions, 1 h) for 𖣂 nerv:F-164-T62. 2026-12-01 (T01–T02 implemented): added optional `group` (`<optgroup>`) to `bx-select` (`projects/bricks/components/select.ts`), optional `group` (`role="group"`) to `bx-listbox` (`listbox.ts`), and `bx-combobox` (`combobox.ts`: WAI-ARIA combobox over `bx-listbox`, type-to-filter by label and group, arrow keys skipping group headers, Enter/Escape, `given`/`alpha`/`rank` sort highest-first, hints, empty-state text, `[(value)]`/`[formField]`/`formControlName`) after committed failing tests first (`combobox.spec.ts`); added catalogue demo in every theme (`projects/catalogue/src/app/app.ts`) and updated `docs/STYLE-GUIDE.md`. First consumer 𖣂 nerv:F-161.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#39](https://github.com/voidbrain/bricks/pull/39); impl: [#41](https://github.com/voidbrain/bricks/pull/41); [#98](https://github.com/voidbrain/bricks/pull/98) |
| Opened | 2026-11-30 |
| Verification | Unit/integration · Pending · Unit tests, build and Playwright/axe browser checks pass locally; CI pending |
| Reviewed | 2026-12-01 |

</details>

---

### F-020

**Sunburst chart: a hierarchy as rings, sized by value**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v0.10.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in the 𖣂 NERV chat: a sunburst in the Workshop charts (solution → project → area → record, sized by hours left). Bricks has bar, donut and line charts, no hierarchy chart. |
| **Reproduce** | `projects/bricks/components/`: no component renders nested rings from a tree. |
| **Check** | A `bx-sunburst-chart` takes a tree of `{label, value?, children?}` (a parent's value is the sum of its children when absent): rings per depth, angles by value, colours by top-level branch from theme tokens; hover and focus show label, value and share; arrow keys move between siblings and levels, Enter zooms into a branch, Escape goes back up; labels shown only where they fit, the rest via tooltip; an accessible table alternative; catalogue demo passes axe in every theme; tests committed failing first. First consumer 𖣂 NERV:F-149-T04. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: published as @voidbrain/bricks 0.10.0 on npm 2026-12-05 (release run 47545249181; the owner approved the publish); released in v0.10.0. 2026-12-05: release 0.10.0 prepared (queue 2 batch 8); next tag v0.10.0, the owner approves the npm publish, then NERV adopts. 2026-12-05: F-020-T01 implemented: bx-sunburst-chart (CHANGELOG Unreleased); next the minor release, then nerv:F-149-T04. 2026-12-03: opened on the owner's approval ("ok"). F-020-T01 first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#77](https://github.com/voidbrain/bricks/pull/77); [#99](https://github.com/voidbrain/bricks/pull/99) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

## Closed 2026-12-06

### F-005

**Semantic versioning and a changelog**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-06: F-005-T02: release procedure and breaking-change rule in docs/agents/areas.md, as done for 0.10.0 (#105) and 0.11.0 (#117); F-005-T01 #5.

| | |
|---|---|
| **Issue** | Consumers pin a version of `@voidbrain/bricks`, so every release needs a semantic version and a changelog entry saying what changed and what breaks. Before 1.0.0 a minor version may break, and the changelog says so. |
| **Reproduce** | There is no CHANGELOG.md and no rule tying a package version to an entry. |
| **Check** | CHANGELOG.md (Keep a Changelog layout) with 0.1.0; a project check fails CI when `projects/bricks/package.json` changes version without a matching changelog heading; the release procedure (version, changelog, tag `vX.Y.Z`) is written in docs/agents/areas.md. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-06: F-005-T02: release procedure and breaking-change rule in docs/agents/areas.md, as done for 0.10.0 (#105) and 0.11.0 (#117); F-005-T01 #5. 2026-12-02 (F-010 full audit): release 0.6.0 (#44, commit `26f2255`) bumped only `projects/bricks/package.json`; the workspace root `package.json` stayed at 0.5.0 (the 0.5.0 release, `2d43458`, bumped both). Nothing reads the root version (grep of `tools/` and the workflows). T02's release procedure should state what a release versions — or the root `version` should go.

2026-11-25: step plan adopted with the record (owner-approved project setup, `workItems.featurePlans`): F-005-T01, F-005-T02.

2026-11-25: F-005-T01 implemented: CHANGELOG.md with 0.1.0, `tools/check-changelog.mjs` (a dated `## [X.Y.Z] - YYYY-MM-DD` heading with lines under it for the library version; `--version` for a tag) with its test committed first, `npm run check:changelog` and `npm run test:tools` in CI and `check:fast`. The 0.1.0 date is a placeholder the release procedure (F-005-T02) sets to the release day.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#5](https://github.com/voidbrain/bricks/pull/5) (CI 45712544876 green); [#123](https://github.com/voidbrain/bricks/pull/123) |
| Opened | 2026-11-25 |
| Verification | 2026-12-06: the procedure matches the 0.10.0 and 0.11.0 releases (release PRs, tags, release runs 47545249181 and 47621990159). |
| Reviewed | 2026-11-27 |

</details>

---

### B-002

**Combobox popup renders in flow and pushes the page when it opens**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: review and land the fix on `fix/b-combobox-popover`; verification awaits the merged PR's green CI.

| | |
|---|---|
| **Issue** | Owner report 2026-12-02: "bricks select with filter and sort: when opens, should be popover, not moving the rest of the page." The `bx-combobox` popup (sort bar + `bx-listbox`, F-018) renders in flow, so opening it pushes the content below down (211 px measured in the catalogue). |
| **Reproduce** | Catalogue (`npm start`), any theme: click the Model combobox under "Input and select"; the "Form field" section below moves down. The browser test "bx-combobox popup overlays … (B-002)" in `e2e/catalogue.spec.ts` fails on the pre-fix build with that shift. |
| **Check** | Opening the popup moves nothing below (identical bounding box); the popup is absolutely positioned under the input at the control's width, paints above the following content (`elementFromPoint`), and stacks on `--bx-combobox-popover-z`; the listbox keeps its max-height scroll; the ARIA combobox contract is unchanged (focus stays in the input, `aria-activedescendant`, keyboard pick); axe stays clean with the popup open in every theme (the F-018 browser test). |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-12-02: implemented B-002-T01 on branch `fix/b-combobox-popover` (no PR opened, per the task brief): the `.popup` wrapper in `projects/bricks/components/combobox.ts` becomes `position: absolute` under the input (`inset-block-start: calc(100% + var(--bx-space-1))`, `inset-inline: 0`), on the new component token `--bx-combobox-popover-z: 10` (`tokens.css`, `COMPONENT_TOKENS`, style guide), with an opaque listbox-ground panel so it paints above what follows. `bx-listbox` itself is unchanged, so `bx-composer`'s slash menu is untouched. Failing tests first, committed before the fix (`e8f7d39`): the browser test failed on the 211 px shift, the unit test on `position: static`. Local checks 2026-12-02: `npm test` (176 bricks, 1 catalogue), `npm run test:browser` (46 passed, axe with the popup open in every theme included), `npm run build`, `npm run coverage` + `node tools/coverage-table.mjs --check` (no drop: 96.7 % lines, 94.6 % functions, unchanged), `npm run check:fast`, `npm run check:work` passed. Verification stays Pending until the merged PR's green CI. Assumption: the brief named this bug B-001, but B-001 is the closed contrast bug (archived 2026-11-27, its task file kept); records rules never reuse an ID, so this is B-002. Known limit: the popup always opens downward; a viewport-bottom flip needs measurement and is not cheap with the current structure, so it is out of scope (no collision engine). Consumer follow-up (nerv's own backlog owns it, no bricks action): nerv's mirror `web/src/combobox.ts` has the same in-flow popup and takes the same overlay fix when NERV next touches it.

**Estimates:** 2026-12-02: 1 h agent over 1 step (T01 1). Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | — (no PR yet; branch `fix/b-combobox-popover`, commits `e8f7d39` failing tests, `d12e198` fix). Test: `e2e/catalogue.spec.ts` "bx-combobox popup overlays: opening it moves nothing below and it paints above the following content (B-002)"; `projects/bricks/components/combobox.spec.ts` "takes the open popup out of flow so opening it cannot move the page" ; fix: [#49](https://github.com/voidbrain/bricks/pull/49) |
| Opened | 2026-12-02 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### B-003

**Chart value axes split the domain into decimals instead of nice ticks**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: review and land the fix on `fix/0e-nice-ticks`; verification awaits the merged PR's green CI and the 0.7.1 release.

| | |
|---|---|
| **Issue** | Owner report 2026-12-02, seen in NERV's charts: `linearTicks` (`projects/bricks/components/chart-base.ts`) splits the domain into equal parts, so a counts axis shows decimals (0, 168.48, 336.96, 505.44). Axes need "nice" 1/2/5 × 10ⁿ steps, whole ticks when the plotted values are all integers, and the domain extended to the last nice tick (d3's `nice`) so the labels are round and cover the data. |
| **Reproduce** | A `bx-line-chart` (or `bx-bar-chart`, `bx-stacked-bar-chart`) with integer counts up to ≈ 562: on the pre-fix build its y tick labels are 168.48-style equal splits of the padded domain. The unit tests "nice chart ticks (B-003)" in `projects/bricks/components/chart.spec.ts` fail there. |
| **Check** | `niceLinearTicks(domain, count, { integerValues })` returns 1/2/5 × 10ⁿ ticks plus the domain extended to the first and last tick; integer data gets whole ticks, decimals appear only where the step itself is fractional ([0, 0.9] → 0, 0.2, …, 1); negative domains work ([-37, 12] → −40, −20, 0, 20); zero-span and single-value domains stay safe; the tick count never doubles the request; `linearTicks` keeps its `number[]` signature and returns the same nice ticks. All three charts build their value scale from the extended domain (the line chart's yScale does not clip the top tick) and render round labels; the browser test asserts the catalogue counts bar chart's y labels are integers. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-12-02: released in 0.7.1 (this PR); after merge: tag v0.7.1 and the npm publish, then the NERV bump closes the consumer leg (NERV's charts get round ticks from that dependency update). 2026-12-02: implemented B-003-T01 on branch `fix/0e-nice-ticks` (no PR opened yet, per the task brief): `niceLinearTicks` (d3-style 1/2/5 × 10ⁿ step plus the extended domain) in `projects/bricks/components/chart-base.ts`; `linearTicks` now returns its nice ticks; `bx-line-chart`, `bx-bar-chart` and `bx-stacked-bar-chart` build their value scale from the extended domain (the 0.08 `padRatio` on the value domain goes with it: the round top tick is the headroom). Failing tests first, committed before the fix (`6e07f0d`): the unit spec does not compile without `niceLinearTicks`, the browser assertion catches the decimal labels. Local checks 2026-12-02: `npm test` (241 bricks, 1 catalogue), `npm run test:browser`, `npm run build`, `npm run check:fast`, `npm run check:work` passed. Verification stays Pending until the merged PR's green CI. Known limit: an asymmetric domain (e.g. [−73, 21]) can take one extra interval from the extension, still under twice the requested count; a tick-density option beyond `count` is out of scope. Release: 0.7.1 by the orchestrator after CI.

**Estimates:** 2026-12-02: 1 h agent over 1 step (T01 1). Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | — (no PR yet; branch `fix/0e-nice-ticks`, commits `6e07f0d` failing tests, fix commit next). Tests: `projects/bricks/components/chart.spec.ts` "nice chart ticks (B-003)"; `e2e/catalogue.spec.ts` "bar, stacked bar and donut charts …" (B-003 counts-axis assertion).; [#63](https://github.com/voidbrain/bricks/pull/63) |
| Opened | 2026-12-02 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### B-004

**Bar chart text shrinks with the chart and is unreadable; bars waste width; hover thickens the outline**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: tag v0.9.1 and the npm publish, then NERV's dependency update closes the consumer leg.

| | |
|---|---|
| **Issue** | Owner 2026-12-03, on NERV's "Steps by repository and state" (`bx-stacked-bar-chart`, vertical, nine repositories): "cannot read. smaller cols would use less space, texts too small", and the chart's outline grows on hover. The SVG scales to its width through its viewBox (`.svg{inline-size:100%;block-size:auto}`), so `--bx-font-size-xs` labels shrink with it; the bars fill each category slot; the hovered segment's stroke switches to the axis colour and focus widens it (`--bx-focus-width`), so the segment looks larger. |
| **Reproduce** | A `bx-stacked-bar-chart` with nine categories in a card about 360 px wide: its category and tick labels render well below the theme's small text size; hovering a segment draws a thicker, darker outline. Same for `bx-bar-chart`. |
| **Check** | Chart text is drawn at the theme's text size whatever the chart's width (labels measured in CSS pixels, not scaled by the viewBox); bars have a maximum thickness, so a few categories do not fill the width and many do not crowd; long category labels wrap or truncate with the full name as a tooltip; hover highlights without changing the outline width (focus keeps a visible ring that does not resize the segment); browser tests assert the rendered label size and that hover leaves the segment's box unchanged; axe clean. NERV's dependency update closes the consumer leg. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-12-03: released in 0.9.1 ([#74](https://github.com/voidbrain/bricks/pull/74)); after merge: tag v0.9.1 and the npm publish, then NERV's dependency update. 2026-12-03: B-004-T01 implemented in [#73](https://github.com/voidbrain/bricks/pull/73). Failing tests committed first (`1f36073`): unit specs for `CHART_BAR_MAX`, `fitChartLabel` and the `<title>` tooltip in both orientations; a browser test that the column charts draw 1:1 (screen CTM 1) with tick text at `--bx-font-size-xs` at 360 and 900 px, bars no thicker than 40 px, hover and focus leaving the mark's stroke and box unchanged, a focus outline ring, axe clean. Fix: `chartWidth` (ResizeObserver on the `<svg>`) sets the layout width so the viewBox maps one unit to one CSS pixel; `bandScale` takes a `max` (`CHART_BAR_MAX` 40 px); `fitChartLabel` cuts category labels past `CHART_LABEL_MAX` (128 px) with an ellipsis and the full name in a `<title>`; hover lowers the fill opacity (new token `--bx-chart-hover-opacity`), focus draws an outline ring outside the mark. Requirement changed on purpose in two F-019 specs: a 30-character name is cut instead of drawn whole (the chart no longer grows past 240 for it), and the 90° cases use twelve long names because cut names fit 45° in six bands. Visual check: Playwright screenshots of the base and eva column charts at 700 px (readable labels, capped bars, visible focus ring). Local checks passed: `npm run check:fast`, `npm test` (252 + 1), `npm run build`, `npm run test:browser` (63), `npm run check:work`. Known limit: in a stack the next segment can paint over part of the focused segment's ring (its sides stay visible); `bx-line-chart` still scales through its viewBox (out of this record's scope). 2026-12-03: opened from the owner's feedback on NERV's Charts tab. B-004-T01 next.

**Estimates:** 2026-12-03: 2 h agent over 1 step (T01 2). Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [#72](https://github.com/voidbrain/bricks/pull/72) (record); [#73](https://github.com/voidbrain/bricks/pull/73) (B-004-T01 fix); [#74](https://github.com/voidbrain/bricks/pull/74) (release 0.9.1) |
| Opened | 2026-12-03 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### B-005

**Chart labels and numbers are 11 px: still too small to read**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: tag v0.9.2 and the npm publish, then NERV's dependency update closes the consumer leg.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 on 𖣂 NERV's charts with Bricks 0.9.1: "barchart better but text and numbers arent still too small?". B-004 fixed the scaling, but `bx-bar-chart` (and the other charts) draw category labels and values at `--bx-font-size-xs` (11 px). |
| **Reproduce** | `projects/bricks/components/`: the chart styles set `font-size: var(--bx-font-size-xs)` for labels and values; open the catalogue bar chart. |
| **Check** | Category labels and values at `--bx-font-size-md` (14 px), axis ticks and legends at least `--bx-font-size-sm` (12 px), in every chart (bar, stacked bar, donut, line); label room and truncation adjusted so nothing overlaps; a browser test fails first on the rendered size; axe clean in every theme; a patch release, then 𖣂 NERV picks it up and the owner looks again (𖣂 NERV:F-149-T02). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-12-03: opened from the owner's look at 𖣂 NERV's charts. B-005-T01 first.

**Estimates:** 🟢 Small, estimated 2026-12-03 at agent speed: 1 h agent (T01). Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#78](https://github.com/voidbrain/bricks/pull/78); fix: [#79](https://github.com/voidbrain/bricks/pull/79); release 0.9.2: [#80](https://github.com/voidbrain/bricks/pull/80) |
| Opened | 2026-12-03 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### B-006

**Listbox rows shrink and overlap when the list scrolls; a description shares its name's line**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: from tasks.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-05, with a screenshot of NERV's Area filter (`bx-combobox`): "issues on rich ui selects". Found while fixing 𖣂 NERV:B-234-T01 on Bricks 0.10.0: the `bx-listbox` host is a flex column capped at `--bx-listbox-max-height`, and `.option` sets `min-block-size: 24px`, which replaces the flex item's automatic minimum, so once the options are taller than the cap every option shrinks to 24 px and its wrapped name and description spill over the next option (axe: "overlapped by another element"). `.option` is also `flex-wrap` with `space-between`, so a short description sits on its name's line and a long one wraps under it: the menu reads unevenly. |
| **Reproduce** | A `bx-combobox` with a dozen options whose labels or descriptions wrap in a 200 px wide field; open it. |
| **Check** | B-006-T01: options keep their content height (never shrink) and scroll inside the list; the description always on its own line under the name; a browser test fails first (option boxes do not overlap, the description below the name, at desktop and 390 px); axe clean in every theme; a patch release for 𖣂 NERV:B-234-T02 to adopt. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-12-06: B-006-T02 implemented: 0.11.0 published to npm (v0.11.0, #117); 𖣂 NERV:B-234-T02 adopts it in nerv#1164. 2026-12-06: release 0.11.0 prepared with the listbox fix (owner in chat 2026-12-06: "bricks approved"); next tag v0.11.0 and the npm publish, then 𖣂 NERV:B-234-T02 adopts. 2026-12-06: B-006-T01 fix implemented: `.option` is a column flex item that never shrinks (`flex-shrink: 0`), so the list scrolls and the description always sits on its own line under the name; browser test failing first (no overlap, description under the name, desktop and 390 px; slash menu, ungrouped). The patch release is not made: releases wait for the owner (0.11.0 not approved yet); B-006-T02 ships it in the next approved release for 𖣂 NERV:B-234-T02. 2026-12-06: recorded from 𖣂 NERV:B-234-T01, which fixed NERV's own causes (the label colour token, area names). B-006-T01 next.

**Estimates:** 🟢 Small, estimated 2026-12-06 at agent speed: 1 h agent (T01). Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | 𖣂 NERV:B-234; [#113](https://github.com/voidbrain/bricks/pull/113); [#115](https://github.com/voidbrain/bricks/pull/115); [#117](https://github.com/voidbrain/bricks/pull/117); [#118](https://github.com/voidbrain/bricks/pull/118) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### B-007

**A column chart's category icon has no fill: its text contrast measures as black on a dark chart**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-06: B-007-T01 merged in #140 (CI run 47671123767 green) and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | Found 2026-12-06 adopting 0.12.0 in 𖣂 NERV:F-149-T05: `bx-stacked-bar-chart` (and `bx-bar-chart`) draw a category icon as `<text class="icon">` whose style sets a size and font but no `fill`, so it inherits SVG's default black. A colour emoji draws its own colours, but a text glyph is black on a dark chart, and a text contrast check measures 1.06 in the dark theme. 𖣂 NERV sets `fill: var(--text)` on it as a workaround. |
| **Reproduce** | A vertical `bx-stacked-bar-chart` with `categoryIcons` such as `{ Alpha: 'A' }` in a dark theme: the A is black. |
| **Check** | B-007-T01: `.icon` takes `--bx-chart-fg` (or the axis colour) in both charts; a test fails first (the icon's fill is the chart text colour; text contrast in every theme); a release, after which 𖣂 NERV drops its workaround. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06: B-007-T01 merged in #140 (CI run 47671123767 green) and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). Test: `e2e/catalogue.spec.ts` ("a column chart's category icon takes the chart text colour (B-007-T01)"). 2026-12-06: B-007-T01 implemented in #140 (Antigravity queue): `text.icon` fills with `var(--bx-chart-fg)` in `bar-chart.ts` and `stacked-bar-chart.ts`; failing Playwright test committed first and verified green across all themes. 2026-12-06: recorded from 𖣂 NERV:F-149-T05 (nerv#1181). B-007-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | 𖣂 NERV:F-149-T05; [#137](https://github.com/voidbrain/bricks/pull/137) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: B-007-T01 merged in #140 (CI run 47671123767 green) and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---

### F-001

**Workspace, harness and repository setup**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: from tasks.

| | |
|---|---|
| **Issue** | bricks needs an Angular 22 workspace (library `bricks` with secondary entry points and the `catalogue` app) and the 🦺 project harness (core + angular), adapted to a library, before content lands. Approved by the owner on 2026-11-25, ahead of NERV's F-130, at the owner's request. |
| **Reproduce** | `npm ci && npm run check:fast && npm test && npm run build && npm run test:browser` on a fresh clone. |
| **Check** | The first PR's CI (`check` job) is green: harness checks, lint, format, unit tests with coverage, type check, library and catalogue build, browser suite. Branch protection and auto-merge are set by the owner. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-11-25: step plan adopted with the record (owner-approved project setup, `workItems.featurePlans`): F-001-T01, F-001-T02.

2026-11-25: F-001-T02 closed. The owner applied the settings on 2026-11-25; verified the same day with `gh api repos/voidbrain/bricks/branches/main/protection`: a pull request is required (0 approvals), required status check `check`, enforce_admins on, force-pushes and deletions off; and `gh api repos/voidbrain/bricks`: allow_auto_merge and delete_branch_on_merge on.

**Estimates:** 2026-11-25: 0 h remaining; F-001-T01 is implemented and awaits verification.

| Field | Value |
|---|---|
| PR / evidence | [#1](https://github.com/voidbrain/bricks/pull/1); [#4](https://github.com/voidbrain/bricks/pull/4) |
| Opened | 2026-11-25 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### F-002

**First content: tokens, themes and NERV's genUI surfaces**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: from tasks.

| | |
|---|---|
| **Issue** | The first release holds (a) tokens (primitive → semantic → component) and the themes base, plain and eva, taken from NERV's style guide and dashboard palette; (b) NERV's four genUI surface cards (status, notice, checklist, recipe) as Angular components with the same schemas and validation as NERV's `shared/surface.ts`, so NERV can switch later; (c) the catalogue showing them in all three themes, with axe checks in CI. NERV itself is not changed. |
| **Reproduce** | `npm start` shows the catalogue; `npm test` and `npm run test:browser` run the checks. |
| **Check** | Every theme defines every semantic token and passes axe (contrast included); the validator accepts and rejects exactly what NERV's does (ported cases plus hostile payloads); each card renders payload text as text; the checklist keeps keyed rows and emits toggles; `bx-surface` rejects an unregistered payload and emits `rejected`; a visual look at the catalogue in each theme. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-11-25: step plan adopted with the record (owner-approved project setup, `workItems.featurePlans`): F-002-T01, F-002-T02, F-002-T03.

**Estimates:** 2026-11-25: 0 h agent remaining over 0 open step(s), from the step plan adopted that day; owner hours are the owner's own time. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [#1](https://github.com/voidbrain/bricks/pull/1) |
| Opened | 2026-11-25 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### F-010

**Full audit and audit enforcement**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: from tasks.

| | |
|---|---|
| **Issue** | bricks has only a scoped audit (2026-11-25, which checked all eight areas), so no report of kind `full` exists and `audit.enforce` is off. The 2026-11-26 cross-project audit (coordinator, docs/audits/2026-11-26-cross-project.md, proposal 16) proposes a full audit, then enforcement. |
| **Reproduce** | `docs/audits/2026-11-25-baseline.audit.json` has `"kind": "scoped"`; `.harness.json` has `"audit": {"enforce": false}`. |
| **Check** | A report with manifest `kind: full` passes `npm run check:audits`, and `audit.enforce` is true. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-12-02 (F-010-T01, F-010-T02): full audit implemented at baseline `20b0813` — `docs/audits/2026-12-02-full.md` + `2026-12-02-full.audit.json` (`kind: full`, all eight areas checked, exits recorded); `node tools/check-audits.mjs` went from "last complete full report: unknown" to naming this report, exit 0; `audit.enforce` set true in `.harness.json` (only that key changed) and stays green; findings FD-1–FD-8 recorded on F-004/F-005/F-006/F-017 and merged PRs #52–#56 named in F-003/F-007/F-008/F-013/F-016. Not closed: this record's Check (full manifest + enforce) is met locally, but closure needs this PR's green CI and the owner's read of the report (Actions down 2026-12-02, runs unreadable); next full audit due by 2026-12-09 or enforcement fails CI. Record moves to Implemented.

2026-11-26: step plan adopted with the record. The owner accepted all 17 cross-project audit proposals in chat on 2026-11-26 ("accept all 17 proposals"); this is proposal 16: F-010-T01, F-010-T02.

**Estimates:** 2026-12-02: 0 h agent remaining (F-010-T01, F-010-T02 implemented); the 3.5 h baseline kept. Not a measurement. 2026-11-26: 3.5 h agent over 2 open steps (F-010-T01, F-010-T02). Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [#22](https://github.com/voidbrain/bricks/pull/22) (green CI); [#57](https://github.com/voidbrain/bricks/pull/57) |
| Opened | 2026-11-26 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### F-012

**Licence allow-list check for production dependencies**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: from tasks.

| | |
|---|---|
| **Issue** | bricks is published as `@voidbrain/bricks`, so the licences of its production dependencies reach every consumer. None of the nine repositories checks the licences of its production dependencies, so an incompatible one could ship unseen. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class B item B4; missing practice M5. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 19). |
| **Reproduce** | Read the CI workflow and `package.json` scripts: no licence check. |
| **Check** | A tool reads the production dependency tree from the lock file and fails on a licence outside an allow-list or an unknown licence, with the allow-list in the repository (F-012-T01); CI runs it on every PR (F-012-T02). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. 2026-12-02: F-012-T02 implemented on branch `feat/f-012-licence-allowlist` (wiring test committed first, red): `check:licences` joins `check:fast` and runs as a CI step on every PR. **Next action / closure evidence:** 2026-12-02: F-012-T01 implemented on branch `feat/f-012-t01-licence` (no PR opened: a parallel session owns landing): `tools/check-licences.mjs` with `npm run check:licences`, the allow-list `docs/licences.json` (the nine permissive identifiers below; no exception needed) and invented-lock fixtures in `tools/check-licences.test.mjs`, the disallowed and unknown tests committed failing first. The production tree (10 packages: 8 MIT, rxjs Apache-2.0, tslib 0BSD) passes. The check is not wired into `ci.yml` or `check:fast` here: the adopted plan assigns that to F-012-T02, which owns those files. Next: F-012-T02. 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. The allow-list is the owner-visible choice: start from permissive SPDX identifiers (MIT, ISC, BSD-2-Clause, BSD-3-Clause, Apache-2.0, 0BSD, BlueOak-1.0.0, CC0-1.0, Python-2.0) and record each addition with its reason.

**Estimates:** 🟢 Small, 0.5 h agent remaining (F-012-T02); T01 implemented 2026-12-02 with 0 h remaining, its 1.5 h baseline kept. 2026-11-26: estimated 2 h agent (T01 1.5, T02 0.5) at agent speed from the report's effort column, plus a failing test first where a tool or a bug is involved. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [#24](https://github.com/voidbrain/bricks/pull/24) (plan, green CI); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; 2026-12-02: T01 on branch `feat/f-012-t01-licence` (failing tests, then the check; no PR yet) ; T01: [#51](https://github.com/voidbrain/bricks/pull/51); [#59](https://github.com/voidbrain/bricks/pull/59) |
| Opened | 2026-11-26 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---

### F-021

**Panel surfaces: dashboard panels also registered as genUI surface types**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-06: all 7 steps (F-021-T01..T07) closed on green CI and published in @voidbrain/bricks 0.10.0 and 0.12.0 (release run 47634922998).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in the 𖣂 NERV chat ("we are defining a lot of fixed angular components. nothing related to genui?", then "ok"): 𖣂 NERV's dashboard panels are fixed components only, so a model answering in chat ("what's blocking 🪴 Grover?") can only reply in text. Bricks' genUI surfaces (status, notice, checklist, recipe; F-002) are the registered set a model may fill. |
| **Reproduce** | `bx-surface` renders four surface types; none matches a dashboard panel's data. |
| **Check** | A dashboard panel with a clear data shape is also a surface type: one JSON schema with validation and size limits, one component used both by the fixed panel and by `bx-surface` for a model's answer; the model only fills data, never markup. First the runway panel (F-021-T01); the blocked list, usage donuts and order get a step each when their panel is planned. Owner 2026-12-03 ("expand to generally useful / nerv case ui elements. dnd tasks to? what else?", then "ok to all"): input surfaces return validated data (ids, numbers, an order, text), never markup, and any action goes through the consumer's approval cards; every pointer action has a keyboard alternative. First five: Choice (T02), Order by drag and drop (T03), Proposal (T04), Owner check (T05), Form (T06). Board (T07, owner "ok" 2026-12-03: planning, brainstorming, flowcharts and code views, both owner and model edit; consumer 𖣂 nerv:F-175). Later, each a step when a consumer needs it: Buckets (drag between groups), Date and time, File drop, Place picker, Rating, and display surfaces (table, timeline, diff, live job progress, 3D preview). Catalogue demo passes axe in every theme; tests committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06: all 7 steps (F-021-T01..T07) closed on green CI and published in @voidbrain/bricks 0.10.0 and 0.12.0 (release run 47634922998). 2026-12-06: F-021-T06 and F-021-T07 closed on the published 0.12.0 (release run 47634922998); every F-021 step is closed, so the record can close. 2026-12-06: F-021-T06 implemented: the form surface and bx-form-card (CHANGELOG Unreleased). 2026-12-05: F-021-T01 to T05 closed on the published 0.10.0; T06 and T07 remain. 2026-12-05: release 0.10.0 prepared (queue 2 batch 8); next tag v0.10.0, the owner approves the npm publish, then NERV adopts. 2026-12-05: F-021-T05 implemented: the owner check surface and bx-owner-check-card (CHANGELOG Unreleased). 2026-12-05: F-021-T04 implemented: the proposal surface and bx-proposal-card (CHANGELOG Unreleased). 2026-12-05: F-021-T03 implemented: the order surface and bx-order-card (CHANGELOG Unreleased). 2026-12-05: F-021-T02 implemented: the choice surface and bx-choice-card (CHANGELOG Unreleased). 2026-12-05: F-021-T01 implemented: the runway surface and bx-runway-card (CHANGELOG Unreleased). 2026-12-03: opened on the owner's approval ("ok"). Not urgent. F-021-T01 first, before or with 𖣂 NERV:F-164-T31.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#81](https://github.com/voidbrain/bricks/pull/81), [#82](https://github.com/voidbrain/bricks/pull/82); [#100](https://github.com/voidbrain/bricks/pull/100); [#101](https://github.com/voidbrain/bricks/pull/101); [#102](https://github.com/voidbrain/bricks/pull/102); [#103](https://github.com/voidbrain/bricks/pull/103); [#104](https://github.com/voidbrain/bricks/pull/104); [#105](https://github.com/voidbrain/bricks/pull/105); [#107](https://github.com/voidbrain/bricks/pull/107); [#120](https://github.com/voidbrain/bricks/pull/120); [#137](https://github.com/voidbrain/bricks/pull/137) |
| Opened | 2026-12-03 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: all 7 steps (F-021-T01..T07) closed on green CI and published in @voidbrain/bricks 0.10.0 and 0.12.0 (release run 47634922998). |
| Reviewed | 2026-12-06 |

</details>

---

### F-022

**bx-sortable-list drag catches up with 𖣂 NERV: the row follows the pointer, a gap opens, a drop placeholder**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-06: F-022-T01 (#121) and F-022-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | 2026-12-04, from 𖣂 NERV:B-206 (nerv#1004): 𖣂 NERV keeps a local copy of bx-sortable-list (bricks 0.6.0) until nerv:F-130-T20 swaps to it, and that copy gained drag behaviour bricks lacks: the dragged row follows the pointer (B-194), passed rows slide to open a gap (B-197), the drop slot is measured at grab time so nothing flips (B-206), and a placeholder the size of the row marks the landing (B-206, the owner idea). bricks moves rows in the DOM on each pointer move instead. The swap would lose all four. |
| **Reproduce** | Catalogue, sortable list: drag a row: rows jump instantly to the new order on each move; no row follows the pointer and no placeholder shows the landing. |
| **Check** | bx-sortable-list drags as 𖣂 NERV does after nerv#1004, with a browser test committed failing first; released; nerv:F-130-T20 told the version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06: F-022-T01 (#121) and F-022-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). 2026-12-06: F-022-T01 implemented: drag ported from 𖣂 NERV (row follows the pointer, gap opens, placeholder at the landing; order moves on the drop); next F-022-T02. 2026-12-04: recorded without asking, on the owner rule ("you must and should not ask"). F-022-T01, then F-022-T02; before nerv:F-130-T20 and before F-021-T03 (Order by drag and drop) reuses the list.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#84](https://github.com/voidbrain/bricks/pull/84); [#121](https://github.com/voidbrain/bricks/pull/121) |
| Opened | 2026-12-04 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-022-T01 (#121) and F-022-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---

### F-023

**Column charts: category icons with the name on hover**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-06: F-023-T01 (#122) and F-023-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | Owner 2026-12-04 in a 𖣂 NERV session, on the Workshop's steps chart: "new variant, can use just the proj icon so dont need to rotate (proper proj name on hover)". Rotated project names are hard to read; each project already has an icon (the coordinator's .solution.json). |
| **Reproduce** | NERV Workshop, Charts: the steps chart rotates its project names. |
| **Check** | F-023-T01's tests and catalogue page; NERV shows icons after F-149-T05. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06: F-023-T01 (#122) and F-023-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). 2026-12-06: F-023-T01 implemented: category icons on bar and stacked column charts (CHANGELOG Unreleased); next F-023-T02. 2026-12-04: recorded from the NERV owner's chat. Next: F-023-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#87](https://github.com/voidbrain/bricks/pull/87); [#122](https://github.com/voidbrain/bricks/pull/122) |
| Opened | 2026-12-04 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-023-T01 (#122) and F-023-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---

### F-024

**Gantt-style timeline and calendar components, for NERV's forecast**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-06: F-024-T01 (#133, CI 47641385639), F-024-T02 (#134, CI 47643614597) and F-024-T03 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-04 (Bricks first, nerv:F-178), for nerv:F-170's forecast: "calendar? gantt?". NERV plans a Gantt-style timeline and week view (nerv:F-170-T02) and a calendar of owner sessions and night slots (nerv:F-170-T03); by the Bricks-first rule they are built here, not in NERV. bx-timeline is a vertical list, not a time axis. |
| **Reproduce** | No time-axis or calendar component in projects/bricks/components. |
| **Check** | F-024-T01 and T02 tests and catalogue pages; NERV's F-170 uses them. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06: F-024-T01 (#133, CI 47641385639), F-024-T02 (#134, CI 47643614597) and F-024-T03 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). 2026-12-06 (closing sweep): F-024-T01 (#133, CI run 47641385639) and F-024-T02 (#134, CI run 47643614597) closed: merged on green CI, every acceptance check automated, no failing CI run since. 2026-12-06: F-024-T02 implemented in #134 (Antigravity queue): `bx-calendar` (`BxCalendar`) exported from `@voidbrain/bricks/components`, with week/month views, sessions, night slots, drag-and-drop and keyboard move (`sessionMove`), catalogue demo, failing-first unit tests and Playwright axe check across themes. Next: F-024-T03 (release). 2026-12-06: F-024-T01 implemented in #133 (Antigravity queue): `bx-gantt` (`BxGantt`) exported from `@voidbrain/bricks/components`, with grouped collapsible rows, markers, zoom levels, working weekends, table fallback, catalogue entry, failing-first unit tests and Playwright axe check across themes. Next: F-024-T02. 2026-12-04: recorded from the NERV owner's chat. Next: F-024-T01 when nerv:F-170-T01's design lands.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#88](https://github.com/voidbrain/bricks/pull/88) |
| Opened | 2026-12-04 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-024-T01 (#133, CI 47641385639), F-024-T02 (#134, CI 47643614597) and F-024-T03 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---

### F-026

**A ring meter: a small donut gauge with a letter inside and a pace mark, for NERV's usage bar**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-06: F-026-T01 (#119) closed and published in @voidbrain/bricks 0.12.0 (release run 47634922998).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-03 for nerv:F-170-T06 (usage bar in NERV's header): "small donut for each metric (session 5 hours, week..) S and W inside. 360 is 100%, filled is actual. a tick on the donut shows the ideal (half for 2.5 h) filled color green yellow red if less or more the tick". By the Bricks-first rule (nerv:F-178) the gauge is built here. bx-meter is a bar with a mark; bx-donut-chart is a categorical chart at 200 px with a legend and table. |
| **Reproduce** | No ring-shaped meter in projects/bricks/components. |
| **Check** | F-026-T01 tests and catalogue page; NERV's F-170-T06 uses it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06: F-026-T01 (#119) closed and published in @voidbrain/bricks 0.12.0 (release run 47634922998). 2026-12-06: F-026-T01 implemented: `bx-ring-meter` (arc, threshold tick, short text, tone, sizes sm and md; label as name and tooltip; null draws an empty ring); released with the next minor version. 2026-12-06: recorded from nerv:F-170-T06, found blocked on this component. Next: F-026-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#116](https://github.com/voidbrain/bricks/pull/116); [#119](https://github.com/voidbrain/bricks/pull/119) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-026-T01 (#119) closed and published in @voidbrain/bricks 0.12.0 (release run 47634922998). |
| Reviewed | 2026-12-06 |

</details>

---

### F-027

**One colour per category in every chart: a consumer picks a sunburst branch's tone, and a violet tone**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-06: F-027-T01 (#139, CI 47654063441) closed and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-06 for nerv:F-164-T85: "nerv is green in sunburst. purple in treemap. i feel nerv is purple or orange". `bx-sunburst-chart` colours a top-level branch by its place among the drawn branches, so the same project changes colour from chart to chart, and no chart tone is purple. `bx-stacked-bar-chart` series already take a `tone`. |
| **Reproduce** | A sunburst whose first branch is NERV draws it in the accent tone, another in green; `CHART_TONES` has no violet. |
| **Check** | F-027-T01: a top-level `SunburstNode` takes an optional `tone` used by its whole branch and its legend entry; a `violet` chart tone (`--bx-series-violet`, every theme, light and dark); tests first; then NERV's F-164-T85 uses it after a release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-06: F-027-T01 (#139, CI 47654063441) closed and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). 2026-12-06: F-027-T01 implemented ([#139](https://github.com/voidbrain/bricks/pull/139)); released with the next minor version. Recorded from nerv:F-164-T85.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#139](https://github.com/voidbrain/bricks/pull/139) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-027-T01 (#139, CI 47654063441) closed and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---

<a id="archive-week-2026-12-07"></a>
## Closed 2026-12-07

### B-008

**Hovering any chart inserts the readout line and shifts the legend and content below down**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-07 (closing sweep): B-008-T01 merged in #151 (CI run 47786354665 green; main green since, run 47812798245) and published in @voidbrain/bricks 0.14.0 (tag v0.14.0, #153). Test: `e2e/catalogue.spec.ts` ("hovering or focusing a datum in any chart does not shift the legend or content below (B-008-T01)"), committed failing first.

| | |
|---|---|
| **Issue** | Reported by the owner 2026-12-06 (screenshots of NERV's "Merged PRs over time"): in `bx-chart-frame`, `<p class="readout">` is rendered inside `@if (activeText())`, so when idle the element is absent. Hovering or focusing any datum in `bx-bar-chart`, `bx-stacked-bar-chart`, `bx-donut-chart`, `bx-line-chart`, or `bx-sunburst-chart` inserts the readout between the canvas and the legend/disclosure, pushing the legend and everything below it down. |
| **Reproduce** | Hover or focus a datum in any Bricks chart (`bx-bar-chart`, `bx-stacked-bar-chart`, `bx-donut-chart`, `bx-line-chart`, `bx-sunburst-chart`): the legend and disclosure below move down by ~28 px. |
| **Check** | `B-008-T01`: `bx-chart-frame` keeps the readout element rendered with a reserved single-line height when idle (`min-block-size`), so hovering or focusing a datum produces zero vertical layout shift; failing Playwright test committed first across all chart types, axe clean in every theme. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-07 (closing sweep): B-008-T01 merged in #151 (CI run 47786354665 green; main green since, run 47812798245) and published in @voidbrain/bricks 0.14.0 (tag v0.14.0, #153). Test: `e2e/catalogue.spec.ts` ("hovering or focusing a datum in any chart does not shift the legend or content below (B-008-T01)"), committed failing first. 2026-12-06: recorded from owner screenshots of NERV's "Merged PRs over time" chart. `B-008-T01` next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#151](https://github.com/voidbrain/bricks/pull/151); Owner screenshots 2026-12-06 |
| Opened | 2026-12-06 |
| Verification | Closed 2026-12-07: automated checks on green CI |
| Reviewed | 2026-12-06 |

</details>

---

### F-028

**Sunburst zoomed-in branch colours and interactive chart legends**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-07 (closing sweep): F-028-T01 and F-028-T02 merged in #152 (CI run 47788040685 green; main green since, run 47812798245) and published in @voidbrain/bricks 0.14.0 (tag v0.14.0, #153).

| | |
|---|---|
| **Issue** | Owner 2026-12-06 (sunburst screenshot): when zooming into a project on `bx-sunburst-chart`, every inner slice kept the outer project's flat colour instead of colouring by area/category (as the treemap does). And clicking a legend item on any Bricks chart did nothing, whereas users want to toggle series or slices on and off from the legend. |
| **Reproduce** | Click a project on `bx-sunburst-chart` (all inner slices share one colour) or click any legend item on a Bricks chart (nothing toggles). |
| **Check** | `F-028-T01` and `F-028-T02`: `bx-sunburst-chart` colours zoomed-in rings by child branch and updates its legend; `bx-chart-frame`, `bx-donut-chart`, `bx-stacked-bar-chart`, `bx-line-chart`, and `bx-sunburst-chart` support interactive, keyboard-accessible legend toggling; unit tests, Playwright browser test across themes with axe clean, `CHANGELOG.md` under `## [Unreleased]`. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-07 (closing sweep): F-028-T01 and F-028-T02 merged in #152 (CI run 47788040685 green; main green since, run 47812798245) and published in @voidbrain/bricks 0.14.0 (tag v0.14.0, #153). 2026-12-06: recorded from owner feedback on NERV Summary charts. `F-028-T01` and `F-028-T02` implemented together.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#152](https://github.com/voidbrain/bricks/pull/152); Owner feedback 2026-12-06 |
| Opened | 2026-12-06 |
| Verification | Closed 2026-12-07: automated checks on green CI |
| Reviewed | 2026-12-06 |

</details>

---

## Closed 2026-12-08

### F-031

**One step card in five sizes and one item model, used by the work graph, the Gantt, the calendar and lists**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-08: released in v0.15.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (𖣂 NERV session): "just dont repeat what already done … i see many versions of tasks"; "gannt just a small bar is ok, you turn … can be same as graph. timeline probably deserves its small blocks"; "prioritize backlogs and code reordering"; "bricks not involved in one-version ?". Bricks draws a work item in separate components with separate models: bx-work-graph's card (WorkGraphNode), bx-gantt's bar (GanttItem), bx-calendar's session (CalendarSession), list rows; F-029-T02, F-029-T04, F-029-T05 and F-029-T08 would each add card details, area colours, drag drafts and cards again. 𖣂 NERV draws a step in 13 templates (nerv docs/entities.json) and moves to Bricks through nerv F-164-T48. |
| **Reproduce** | Compare projects/bricks/components/work-graph.ts, gantt.ts and calendar.ts: three item types, three renderings of one step. |
| **Check** | `F-031-T01`: a bx-step-card in five sizes (full, row, block, bar, box) from one item model (ID, title, project mark, area colour and pattern, state with its Eva glyph, times), with the work graph card's selection and menu; `F-031-T02`: bx-work-graph, bx-gantt and bx-calendar draw items through it, the old renderings removed. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-08: Published @voidbrain/bricks 0.15.0 (npm latest) by release run 48012720017 from tag v0.15.0 (main 8bcfc81, CI 48011481518, #166); owner approved the release and the npm environment on 2026-12-08; released in v0.15.0. 2026-12-08: F-031-T01 and T02 merged (#163, #164), in the 0.15.0 release (owner "release bricks"); closes after the publish. 2026-12-07: recorded; F-029-T02, T04, T05 and T08 build on it.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#162](https://github.com/voidbrain/bricks/pull/162), [#163](https://github.com/voidbrain/bricks/pull/163) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

## Closed 2026-12-09

### B-009

**bx-data-table's scroll region cannot take keyboard focus (axe scrollable-region-focusable, 0.14.0)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it.

| | |
|---|---|
| **Issue** | Found 2026-12-07 adopting 0.14.0 in 𖣂 NERV (NERV#1217): on NERV's Summary at 390 px, axe reports scrollable-region-focusable on `bx-data-table > .scroll`. The wrapper scrolls sideways when the table is wider than its box but is not focusable, and in 0.14.0 the table may hold no focusable cell, so a keyboard user cannot scroll it. With 0.13.0 the same NERV check passed. It blocks NERV's adoption of 0.14.0. |
| **Reproduce** | A `bx-data-table` wider than its box (390 px) with no sortable column or action cell: axe reports scrollable-region-focusable on `.scroll`. |
| **Check** | `B-009-T01`: a failing test first; the `.scroll` wrapper is a labelled, focusable region; axe clean in every theme; released as 0.14.1. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it. 2026-12-07: recorded from NERV#1217's CI (job 146504311506). B-009-T01 implemented and released as 0.14.1 (owner OK in chat, "ok fix"). Next: NERV#1217 adopts 0.14.1 with the Summary axe check green, then close.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | bricks#156; NERV#1217 CI job 146504311506 |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### B-010

**bx-calendar: a session's accessible name leaves out its items, and its words are English only**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it.

| | |
|---|---|
| **Issue** | Found 2026-12-07 building 𖣂 NERV:F-170-T03: axe reports label-content-name-mismatch on `.bx-cal-session`, because its aria-label is the label, the date and an English move instruction, while the items it shows are not in it. The weekday names and that instruction are English only, with no input to translate them, so NERV's Italian page shows "Mon … Sun". NERV puts the items into the label to stay axe clean. |
| **Reproduce** | A `bx-calendar` session with items: axe reports label-content-name-mismatch; any page language shows English weekdays. |
| **Check** | `B-010-T01`: a failing test first; the name holds the visible label and items (the instruction as a description); translatable weekday names and instruction; axe clean in every theme; released in the next patch. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it. 2026-12-07: recorded while building NERV's calendar (NERV F-170-T03). `B-010-T01` next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### B-011

**bx-data-table: header hints escape the scroll box and widen the page**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it.

| | |
|---|---|
| **Issue** | Found 2026-12-08 building 𖣂 NERV:F-166-T14: a column hint is sr-only text (position absolute) inside its th, and `.scroll` is not positioned, so the hints of columns past the box are placed against the host and the page grows wider than the screen (NERV Summary at 390 px). NERV works around it with `::ng-deep .scroll { position: relative }`. |
| **Reproduce** | A `bx-data-table` with hints on more columns than fit at 390 px: `document.documentElement.scrollWidth` exceeds the window. |
| **Check** | `B-011-T01`: a failing test first (an e2e at 390 px with hinted columns keeps the page within the window); the scroll box holds the hints; released in the next patch. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it. 2026-12-08: recorded while building NERV's Projects table (NERV F-166-T14). `B-011-T01` next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### F-011

**Turn on the dormant procedure settings and prove the maintenance workflow runs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it.

| | |
|---|---|
| **Issue** | The 2026-11-26 dormant-checks sweep (coordinator `docs/audits/2026-11-26-dormant-checks.md`, rows S1, S2, S3, S5, W1) found no periodic reviews (`reviews` unset), coverage regressions that only warn (`coverage.enforce` unset), work-usage measurement off, no `behaviour.runner`, and a daily maintenance workflow that had never run (the repository was created on 2026-11-25). |
| **Reproduce** | `.harness.json` on `main` `d94b3fc`: no `reviews`, no `coverage.enforce`, `workUsage.enabled: false`, `behaviour` `{times: 3}`; `gh run list --workflow maintenance.yml`: no runs. |
| **Check** | `.harness.json` sets `reviews` (token, architecture, skills at 30 days), `coverage.enforce: true`, `workUsage.enabled: true` and `behaviour.runner`; the first architecture review with its outside-landscape comparison is `docs/reviews/architecture/2026-11-26.md`; CI passes with enforcement on (or a real drop is fixed or recorded); a manual maintenance run passed (run 45798439293, 2026-11-26) and a scheduled one runs on 2026-11-27 (F-011-T04). First token and skills reviews: F-011-T03. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it. 2026-12-02: F-011-T03 implemented on this branch: first token review [docs/reviews/token/2026-12-02.md](../reviews/token/2026-12-02.md) (repo-internal rule-load, work-usage and friction measurements only; the outside-practice scan was not run — the session was offline — and is deferred to the next review) and first skills review [docs/reviews/skills/2026-12-02.md](../reviews/skills/2026-12-02.md) (one candidate, `consumer-ui-inventory`, proposed as a project skill, not created by this change). F-011-T04 verified: `gh run list --workflow maintenance.yml` on 2026-12-02 shows six consecutive `schedule` runs all `success` (2026-11-26 through 2026-12-02). Token-review findings carried for the F-010 audit: rule load over budget on 6 counts (always 3,646 vs 3,500; five triggers over 5,000), and bricks work-usage has no token counts yet (2 jobs, coverage unavailable) until sessions run under `work:launch`. The 2026-11-26 note below is stale: `work:pr` is now a script on this tree.

2026-11-26: owner decisions in chat: "Accept all fixes", "coverage enforcement all", "work-usage all", and "ok" to the behaviour runner (Claude Code, `claude -p`). F-011-T01 (settings) and F-011-T02 (first architecture review) implemented; maintenance workflow dispatched by hand, run [45798439293](https://github.com/voidbrain/bricks/actions/runs/45798439293) passed. No behaviour campaign was run (each run costs agent time; on demand). `work:pr` is not a script here yet (sweep T7): PR numbers are written by hand.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#23](https://github.com/voidbrain/bricks/pull/23) (CI 45799175183 green); T03/T04: branch `feat/f-011-procedure-settings` (PR pending); [#58](https://github.com/voidbrain/bricks/pull/58) |
| Opened | 2026-11-26 |
| Verification | Unit/integration · 2026-12-02 · F-011-T01 and F-011-T02 verified in #23 CI 45799175183 (coverage enforced, architecture review current); manual maintenance run 45798439293 and 2026-11-26 schedule run 45878730658 green; F-011-T04 VERIFIED: schedule runs 2026-11-27, 2026-11-28, 2026-11-29, 2026-11-30 and 2026-12-02 all `success` (`gh run list --workflow maintenance.yml`, 2026-12-02); Pending: F-011-T03 (implemented on this branch, reviews dated 2026-12-02; verified once this PR's CI is green) |
| Reviewed | 2026-12-02 |

</details>

---

### F-030

**bx-menu: a menu popup for a button or a point, for card menus**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it.

| | |
|---|---|
| **Issue** | 2026-12-07, from 𖣂 NERV:F-164-T04: the Workshop card needs a context menu (⋯ button, right-click, long press, Menu key and Shift+F10, as `bx-work-graph` already emits `menuRequest`), and Bricks has no menu popup to show one. |
| **Reproduce** | The catalogue has no menu component; `bx-work-graph`'s `menuRequest` has nothing to open. |
| **Check** | `F-030-T01`: `bx-menu` opens at an anchor element or a point, items as `role="menu"` / `menuitem`, arrow keys, Home/End, Enter, Escape and outside click close it and return focus; unit tests, a Playwright check and axe in every theme; shipped in the next release for 𖣂 NERV:F-164-T96. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it. 2026-12-07: recorded from 𖣂 NERV:F-164-T04 (nerv#1234). `F-030-T01` next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#160](https://github.com/voidbrain/bricks/pull/160) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### F-032

**One draft bar for pending changes: Commit, Drop, Re-apply and PR status**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it.

| | |
|---|---|
| **Issue** | 2026-12-07: NERV F-184-T07 (NERV#1250) merged NERV's three commit bars into one `nerv-draft-bar` in NERV. The owner rule is Bricks first: UI components start in bricks. |
| **Reproduce** | NERV `web/src/draft-bar.ts`; bricks has no draft or commit bar. |
| **Check** | `F-032-T01`: bx-draft-bar with its states, catalogue entry, browser and axe test, minor release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it. 2026-12-07: recorded from NERV F-184-T07. F-032-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#165](https://github.com/voidbrain/bricks/pull/165) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### F-034

**bx-calendar: days off and holidays, and the month view as small day squares**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it.

| | |
|---|---|
| **Issue** | Owner 2026-12-08 in NERV chat: "should also mark day slot not available, already planned? should see formatted dates / names of week in week view, month view small squares? chrismas, weekends, etc?" bx-calendar has no way to mark a day as off or a holiday, and NERV needs it for its availability (NERV F-186). |
| **Reproduce** | Catalogue, bx-calendar: no input marks a day off or a holiday; the week view and the month view as they are today. |
| **Check** | `F-034-T01`: bx-calendar takes days off and holidays (marked with an icon and words, not colour alone), its month view (weekday names in the page's language are B-010) draws each day as a small square with its marks; catalogue entry, unit and browser tests, axe in every theme; shipped in a minor release after the owner's OK. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it. 2026-12-09: F-034-T01 implemented (Queue A): days off and holidays with icons and words, a mark mode that emits dayToggle, and the month view as small day squares. Next: the PR, then the release after the owner's OK. 2026-12-08: recorded from the owner's calendar questions in NERV chat (NERV F-186); waits on NERV F-186-T01, the design the owner picks. F-034-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### F-035

**A search popover: results by kind, field and project toggles**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it.

| | |
|---|---|
| **Issue** | 2026-12-07, owner in NERV chat (NERV F-169-T14): NERV's Workshop search should open a popover with one row per kind (records, steps, areas, ideas), each result opening its page, field toggles and project icon toggles inside. Bricks has a combobox with one flat list, no grouped results and no toggles. Bricks first: it is built here, then NERV F-169-T14 wires its data. |
| **Reproduce** | The catalogue has no search popover; `bx-combobox` lists one flat set of options. |
| **Check** | `F-035-T01` with a catalogue entry, unit and browser tests, axe in every theme; a minor release after the owner's OK. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09: Closed by the 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-B): every step shipped in a published release (run named on each step) or met its acceptance; the release did not close it. 2026-12-08: recorded from NERV F-169-T14 (Bricks first). F-035-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#177](https://github.com/voidbrain/bricks/pull/177) |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### B-012

**Browser suite: two catalogue tests fail on slow CI runners**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: from tasks.

| | |
|---|---|
| **Issue** | Found 2026-12-09: CI runs 48169568223 (#179) and 48160444236 (#178) failed while main stays green. The all-40 Theme · Mode · Accent axe test takes 110–182 s on CI against its 180 s limit, so it times out on a slower runner. The bx-toast test checks visibility and text in two waits against a 600 ms timed toast, so on a slow runner the toast is gone before the text check. |
| **Reproduce** | `gh run view 48169568223 --log-failed`: "Test timeout of 180000ms exceeded" and "toContainText … element(s) not found" at e2e/catalogue.spec.ts. |
| **Check** | `B-012-T01`: the all-40 test has room for a slow runner, and the toast's text and visibility are one check; three CI runs in a row pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09 (Queue A closing sweep): B-012-T01 merged in #183 on green CI (run 48193268903); #179 and #178 merged on green after taking it. No test: a timing flake has no deterministic local failure; the failing runs 48169568223 and 48160444236 are the evidence. 2026-12-09: B-012-T01 implemented in #183: the all-40 limit is 300 s and the timed toast is one visible check with its text. Next: green CI here, then #179 and #178 take main. 2026-12-09: recorded from the failing CI runs of #179 and #178 (Queue A). `B-012-T01` next.

**Estimates:** 🟢 Small, 2026-12-09 at agent speed: 0.5 h agent (T01). Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Pending |
| Opened | 2026-12-09 |
| Verification | Green CI on #183, #179 and #178 |
| Reviewed | 2026-12-09 |

</details>

---

## Closed 2026-12-11

### B-013

**bx-batch-band: its button's name does not contain its visible text (axe label-content-name-mismatch)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: released in v0.21.0.

| | |
|---|---|
| **Issue** | Found 2026-12-09 by NERV F-181-T03 (the batch river page): axe's `label-content-name-mismatch` (WCAG 2.5.3 Label in Name) fails on every `bx-batch-band` button. The button's `aria-label` joins the parts with commas ("Q1·1, Queue 1, running, 0/10 done, 10 h left") while its text runs the parts together with no separator ("Q1·1Queue 1running0/10 done10 h left"), so the visible text is not part of the name. The catalogue's axe runs use the tags wcag2a, wcag2aa, wcag22aa (and best-practice), which leave out this wcag21a rule, so Bricks' own suite never ran it. |
| **Reproduce** | NERV `test/workshop-river.browser.mjs`: axe on the river reports `label-content-name-mismatch` on `bx-batch-band > .bx-bb`; or in the catalogue, axe with the `wcag21a` tag on `[data-testid="river"]`. |
| **Check** | `B-013-T01`: the band's name contains its visible text (no `aria-label` that differs from the content, or separators in the content); the catalogue's band and river axe runs include `wcag21a`; tests committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step merged on green CI and published in 0.21.0 (release run 48676956629); released in v0.21.0. 2026-12-10: B-013-T01 implemented (NERV Queue C batch 1). Test: projects/bricks/components/batch-band.spec.ts, 'has a name that contains its visible text, as axe compares them', failing first in 81d8845; e2e batch band axe with wcag21a. NERV drops its workaround once a release carries it. 2026-12-09: recorded from NERV F-181-T03 (Queue B batch 6). `B-013-T01` next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#226](https://github.com/voidbrain/bricks/pull/226); [#200](https://github.com/voidbrain/bricks/pull/200) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-014

**bx-river on a phone: a queue name with a space makes the tab's aria-controls invalid**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: released in v0.21.0.

| | |
|---|---|
| **Issue** | Found 2026-12-09 by NERV F-181-T03: below 480 px bx-river shows one queue at a time with bx-tabs, using the queue name as the tab id. bx-tabs builds the tab and panel ids from it (`bx-tabs-0-tab-Queue 1`), so a name with a space gives an `aria-controls` of two id references, one missing: axe `aria-valid-attr-value` (critical). The catalogue's river uses "Queue A" too, but its 390 px test runs no axe. |
| **Reproduce** | NERV `test/workshop-river.browser.mjs` at 390 px: axe reports `aria-valid-attr-value` on `#bx-tabs-0-tab-Queue\ 1`; or the catalogue's river at 390 px with axe. |
| **Check** | `B-014-T01`: tab and panel ids are valid whatever the tab id holds (bx-tabs, or bx-river passing an index); the 390 px river test runs axe; a test that fails first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step merged on green CI and published in 0.21.0 (release run 48676956629); released in v0.21.0. 2026-12-10: B-014-T01 implemented (NERV Queue C batch 1). Test: projects/bricks/components/tabs.spec.ts, 'keeps tab and panel ids valid whatever a tab id holds', failing first in 81d8845; e2e river on a phone at 390 px with axe. NERV drops its workaround once a release carries it. 2026-12-09: recorded from NERV F-181-T03 (Queue B batch 6). `B-014-T01` next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#226](https://github.com/voidbrain/bricks/pull/226); [#200](https://github.com/voidbrain/bricks/pull/200) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-025

**bx-step-card row: its button's name does not contain its visible text (axe label-content-name-mismatch)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: released in v0.21.0.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by 𖣂 NERV:F-201-T01 (Queue A batch 11, the Workshop's Backlog table): axe's `label-content-name-mismatch` (WCAG 2.5.3 Label in Name) fails on every open `bx-step-card` of size `row`. The button's `aria-label` joins id, title, state word and meta with " · " (`fullAriaLabel`), while its text spans sit side by side with no space between them ("alpha:F-001-T02Invented F-001-T02Available2 h"), so the text is not inside the name. B-010-T01 fixed the same for the block size. |
| **Reproduce** | NERV `test/workshop-backlog.browser.mjs`: open a record's row and run axe: `div[data-state="available"] > .bx-sc-btn.bx-sc-row-btn` fails; or in the catalogue, axe with the `wcag21a` tag on a `bx-step-card size="row"`. |
| **Check** | `B-025-T01`: a test committed failing first: a row step card's accessible name contains its visible text in the order shown (a space between the parts, as B-010-T01 did for block cards); axe in every theme. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step merged on green CI and published in 0.21.0 (release run 48676956629); released in v0.21.0. 2026-12-10: B-025-T01 implemented (NERV Queue A batch 12). Test: projects/bricks/components/step-card.spec.ts, 'holds the text the row shows, in its order, with a space between the parts', failing first in adc564b; e2e step card row axe with wcag21a. PR [#228](https://github.com/voidbrain/bricks/pull/228); a release carries it after the owner's OK. 2026-12-10: recorded from 𖣂 NERV:F-201-T01 (Queue A batch 11): NERV runs axe on its Backlog view before a row opens until a release carries B-025-T01; 𖣂 NERV:F-201-T02 adds the open rows to axe then.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#225](https://github.com/voidbrain/bricks/pull/225) |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-023

**bx-step-card block size: a long session or night label runs past its calendar day and has no tooltip**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: released in v0.20.0.

| | |
|---|---|
| **Issue** | 𖣂 NERV:B-297 (owner 2026-12-09 screenshot): in bx-calendar's Week view, a session card (bx-step-card, size block) whose label lists several steps draws its text past its day column, over the next days to the right edge. The block button's title and subtitle are not cut and the card has no title, so the whole label is not shown on hover. bx-calendar and bx-step-card did not change between 0.18.0 and 0.19.0: adopting 0.19.0 does not fix it (found by Queue A batch 10, 𖣂 NERV:B-297-T01). |
| **Reproduce** | bx-calendar, Week view, 1440 px wide, a session whose label is about 60 characters: the text ends about 190 px past its day. |
| **Check** | `B-023-T01`: a browser test committed failing first: in the catalogue's calendar Week view with a long session and night label, every text of each card ends inside its day (clipped by the card), a cut line ends in an ellipsis, and the card's tooltip holds the whole label; axe in every theme. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step merged on green CI and published in 0.20.0 (release run 48520632887); released in v0.20.0. 2026-12-10: B-023-T01 implemented in the same batch, with F-029-T08 (its item cards need the same cut lines): the calendar browser test was committed failing first ("SES-2: text past its day by 259 px", "no tooltip with the whole label"), then the block card got `minmax(0, 1fr)` columns, one line per part with an ellipsis, and its title. Waits on the next release, after the owner's OK; then 𖣂 NERV:B-297-T01. Recorded from 𖣂 NERV:B-297-T01 (Queue A batch 10), which now depends on B-023-T01 and the release that ships it. 𖣂 NERV's test (a text range per card measured against its `.bx-cal-day`, clipped by any ancestor that hides overflow) failed with "text past its day by 186 px" and "no tooltip with the whole label" for the session and the night card.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded and implemented in [#218](https://github.com/voidbrain/bricks/pull/218) |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### F-038

**Mono: a black, white and grey colour choice for simple (rounded) and eva (square), icons included**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: released in v0.20.0.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09 in chat: "a new mono color / theme? monochromatic, black, white and shades. everything, icons too". Every theme today carries an accent (simple and eva: five accents; base and plain: blue) and coloured status fills and chart tones. Line icons already follow `currentColor`; colour still comes from accents, status fills, chart tones, emoji and images. |
| **Reproduce** | Apply any theme in the catalogue: the accent, the status fills and the chart tones are coloured. |
| **Check** | `F-038-T01`: `mono` is a colour choice beside the five accents (`data-bx-accent="mono"`) that both `simple` (6 px corners) and `eva` (square) take, in dark and light: every colour token black, white or a grey, status tones included; status and chart tones stay distinguishable by icon, word, weight or pattern, never by hue; images and emoji inside a mono root render in greys; WCAG AA in all four combinations (4.5:1 text, 3:1 UI); axe and the contrast checks in the browser suite; the catalogue switcher offers it; style guide and changelog updated. A minor release after the owner's OK. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step merged on green CI and published in 0.20.0 (release run 48520632887); released in v0.20.0. 2026-12-10 (Queue A batch 10): F-038-T01 implemented. `ACCENTS` gains `mono` and `THEME_ACCENTS` gives each theme its accents (mono for simple and eva only; `themeChoice()` gives base and plain their default), 44 combinations; accents.css sets mono's greys for every colour token in dark and light; the catalogue switcher offers mono for simple and eva. Themes spec failing first; browser suite: axe and contrast on all 44 combinations, and a mono test (no hued token in the four mono combinations, images `grayscale(1)`, emoji `font-variant-emoji: text`). Checked in the catalogue (eva dark mono): status rows, toasts, list rows and the work graph pair each status with a word or an icon. Limit: a platform with colour emoji only (no text glyph) still draws emoji in colour. Waits on the next release, after the owner's OK; then 𖣂 NERV offers it in its theme choice. 2026-12-10: rolled from Queue A batch 9 to the next batch (the batch list allowed it), unstarted. A point for whoever starts it: `ACCENTS` and `[data-bx-theme][data-bx-accent=…]` in `accents.css` serve all four variant themes, and `THEME_COMBINATIONS` crosses every theme with every accent, so mono for simple and eva only needs the accents per theme (base and plain keep five), not one more entry in the shared list. 2026-12-09: recorded from the owner's request; owner 2026-12-09 ("mono as color ok"): mono is a colour choice both simple and eva take, not a theme of its own; 𖣂 NERV offers it in its theme choice once it is released.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#204](https://github.com/voidbrain/bricks/pull/204) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-039

**Loading states: a skeleton for a first load and a small spinner for a refresh**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: released in v0.20.0.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09: the Workshop shows lines of text while it reads ("the updating phrases maybe can show a loader at beginning", "you choose, can be both"). Bricks has no loading component, so each page writes its own text. |
| **Reproduce** | No `bx-skeleton` or `bx-spinner` in `projects/bricks/components/`. |
| **Check** | `F-039-T01`: `bx-skeleton` (placeholder lines, a card and a table row shape, sized by inputs) for a first load, and `bx-spinner` (small, inline, beside a label) for a refresh that keeps the content; both take theme tokens, stop moving under `prefers-reduced-motion`, and announce one polite status line (`aria-busy` on the region, a label the consumer gives); in the catalogue in every theme; axe; 320 px; a minor release after the owner's OK. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step merged on green CI and published in 0.20.0 (release run 48520632887); released in v0.20.0. 2026-12-10 (Queue A batch 10): F-039-T01 implemented: `bx-skeleton` (lines, card and row shapes; `count`, `widths`) and `bx-spinner` (1em ring beside its label), each one polite status with the host's label, shapes hidden from readers, still under reduced motion; spec failing first; catalogue Loading section in every theme; browser test with axe in every theme, reduced motion and 320 px. Waits on the next release, after the owner's OK. 2026-12-09: recorded from the 𖣂 NERV owner's request; NERV F-196-T03 uses it.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-041

**bx-river scrolls inside itself, with drag to pan; a queue's details panel scrolls on its own**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: released in v0.20.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat on NERV's Batch river: the queue details panel has no scroll of its own, so seeing the bottom of a long queue scrolls the whole page. The river and its panel are Bricks parts (bx-river), so the scroll and the drag to pan belong here; NERV F-181-T11 adopts them. |
| **Reproduce** | In the catalogue, a bx-river with a 40-step queue and its details panel open at 1440 x 900: the page scrolls, not the panel or the river. |
| **Check** | `F-041-T01`: a browser test fails first; the lanes scroll inside the river's own area, the details panel scrolls on its own with its header in view, a drag on empty river space pans it, axe passes; a minor release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step merged on green CI and published in 0.20.0 (release run 48520632887); released in v0.20.0. 2026-12-10 (Queue A batch 10): F-041-T01 implemented. bx-river's river sits in a focusable group (`RiverLabels.river`; a group, not a region, so several rivers on one page are not duplicate landmarks) that scrolls past the new `--bx-river-max-height` token (70vh) with `overscroll-behavior: contain`; a press on empty river space that moves 4 px or more pans it (bands and controls excluded; touch scrolls natively); keys scroll it when focused. Browser test failing first (a 240 px area stands in for a long queue: wheel scrolls the area and not the page, drag pans, a press on a band still opens it, Page Down scrolls, axe in every theme). Assumption (cheap to undo): bx-river has no details panel; the panel that must scroll on its own is 𖣂 NERV's `aside.rv-panel`, so its scroll stays with 𖣂 NERV:F-181-T11, which adopts this release and sets the token to the room below its header. Waits on the next release, after the owner's OK. 2026-12-10: opened from the owner's report; first step F-041-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Opened from the owner's report, 2026-12-10; its PR is named in F-041-T01 |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### F-004

**Publish the package on npm with trusted publishing**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Queue A batch 22 reconcile: every owner step verified; trusted publishing has published every release since 0.3.0 (release run 45722880536), latest 0.21.0 (release run 48676956629).

| | |
|---|---|
| **Issue** | `@voidbrain/bricks` is built (dist/bricks) but not published, so no project can install it. Owner decision 2026-11-25: the public npm registry (not GitHub Packages), with npm trusted publishing (GitHub Actions OIDC, no stored npm token). The owner sets up the npm side; the agent writes the release workflow and checks the first publish. |
| **Reproduce** | `npm view @voidbrain/bricks` finds nothing. |
| **Check** | The owner has an npm account and the npm organisation `voidbrain`; trusted publishing is enabled for voidbrain/bricks and the release workflow; a `v*` tag on main publishes with provenance and no npm token in the repository; 0.1.0 installs in a clean Angular 22 project and its entry points and CSS resolve. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every owner step verified; trusted publishing has published every release since 0.3.0 (release run 45722880536), latest 0.21.0 (release run 48676956629). 2026-12-06: F-004-T07 implemented in #141 (Antigravity queue): `AGENTS.md` project conventions now state `@voidbrain/bricks` is published on the public npm registry with trusted publishing and point to `docs/agents/areas.md#consumers-and-releases`; fresh-context review completed. 2026-12-06: F-004-T06 closed: v0.10.0 and v0.11.0 published by trusted publishing (runs 47545249181, 47621990159); 0.11.0 installs with Angular 22.3 and every entry point and styles/*.css resolve; README and areas now say published; AGENTS.md line 3 still says unpublished (a harness file: its edit needs a fresh-context review, left for F-004-T07) (FD-1); 0.0.0-stage stays on npm, the owner's to deprecate (FD-6). F-004-T01 (visual check) still open. 2026-12-02 (F-010 audit): the package **is published** (npm: 0.1.0, 0.3.0–0.6.0) — AGENTS, README and areas still say unpublished (FD-1); npm has an unreferenced `0.0.0-stage` to account for in F-004-T06 (FD-6).

2026-11-25: step plan adopted with the record (owner-approved project setup, `workItems.featurePlans`): F-004-T01, F-004-T02, F-004-T03, F-004-T04, F-004-T05, F-004-T06.

2026-11-25: the owner created the npm organisation `voidbrain` (relayed by the coordinator), so the @voidbrain scope is reserved: F-004-T02 and F-004-T03 done. The remaining owner step is F-004-T05, enabling trusted publishing for voidbrain/bricks once the release workflow (F-004-T04) exists; the agent gives the exact steps then.

2026-11-25: F-004-T04 implemented: `.github/workflows/release.yml` runs only on a pushed `vX.Y.Z` tag. Jobs: verify (tag on main, equal to the library version, changelog entry), check (the CI workflow, reused), build (`ng build bricks`, name/version/repository check, `npm pack`, artifact), publish (environment `npm`, the only job with `id-token: write`; no checkout, no `npm ci`; `npm publish <tarball> --provenance --access public`). No npm token. npm trusts it by workflow file name `release.yml` and environment `npm` (F-004-T05). The written release procedure stays with F-005-T02.

2026-11-26: the v0.2.0 release run [45720619074](https://github.com/voidbrain/bricks/actions/runs/45720619074) failed at publish: provenance was signed and logged to sigstore, then `PUT https://registry.npmjs.org/@voidbrain%2fbricks` returned 404. The npm in that job was 11.19.1 (setup-node's Node 24.22.3), so an npm older than 11.5.1 was not the cause; the assertion passed. The 404 most likely means the OIDC token exchange failed and npm fell back to setup-node's `registry-url` placeholder token: the exchange's reason is logged only at verbose level, so the run does not show it. Follow-up in release.yml: no `registry-url` in the publish job (a failed exchange now ends in ENEEDAUTH), npm pinned to `packageManager` (11.21.3) with `--ignore-scripts` and its version printed, `npm publish --loglevel verbose` so the next failure names the reason, and `tools/release-workflow.test.mjs` (in `test:tools`, run by CI) keeping the pin, the token-free setup and `id-token: write` in the publish job only. The owner reported trusted publishing configured (user voidbrain, repository bricks, workflow release.yml, environment npm); if the next run still fails, the verbose log names the mismatch. The v0.2.0 tag stays; 0.2.0 was never published, so the next release is a new tag (F-005-T02 procedure). PR [#11](https://github.com/voidbrain/bricks/pull/11); fresh-context design review 2026-11-26: no blocking findings (a job-boundary nit in the test fixed).

2026-11-26: cross-project audit proposal 2, accepted by the owner in chat 2026-11-26 ("accept all 17 proposals"): F-004-T05 verified, because the v0.3.0 release run [45722880536](https://github.com/voidbrain/bricks/actions/runs/45722880536) published `@voidbrain/bricks` 0.3.0 through trusted publishing (npm 2026-11-25 23:44 UTC; 0.1.0 is on npm too). F-004-T06 is rewritten as "First trusted publish (0.3.0) and an install check": only the install check in a scratch Angular 22 app remains, and F-005-T02 is no longer its prerequisite. PR [#22](https://github.com/voidbrain/bricks/pull/22).

2026-11-26: release 0.4.0 prepared after the owner's "ok" in chat (F-006-T02, T04 to T08 components, themes, tokens; breaking: `eva.css` on its own now needs `accents.css`). The release PR [#25](https://github.com/voidbrain/bricks/pull/25) moves the changelog to 0.4.0 and bumps the versions; the tag `v0.4.0` follows on the merged main commit once main CI is green, and the publish job waits for the owner's approval in the `npm` environment.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#1](https://github.com/voidbrain/bricks/pull/1), [#2](https://github.com/voidbrain/bricks/pull/2) (npm organisation created), [#3](https://github.com/voidbrain/bricks/pull/3) (owner steps marked, status Open); [#6](https://github.com/voidbrain/bricks/pull/6), [#11](https://github.com/voidbrain/bricks/pull/11) (publish without token fallback); [#22](https://github.com/voidbrain/bricks/pull/22); [#25](https://github.com/voidbrain/bricks/pull/25) (0.4.0 release, CI 45839961832 and release run 45840855018 green); [#123](https://github.com/voidbrain/bricks/pull/123) |
| Opened | 2026-11-25 |
| Verification | Unit/integration · 2026-11-27 · F-004-T04 and F-004-T05 verified by trusted-publishing releases v0.3.0 (run 45722880536) and v0.4.0 (run 45840855018); F-004-T01 visual check and F-004-T06 scratch Angular 22 install · Pending |
| Reviewed | 2026-11-27 |

</details>

---

### F-046

**bx-swipe-confirm: swipe to confirm, with a tap fallback**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Closed 2026-12-11 (NERV Queue B batch 11 closing sweep): bricks#257 merged as 4910b33; CI on main passed on the first attempt (run 48811168817); unreleased until 0.24.0.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-191-T02 (NERV docs/design/F-191-T02.md, build part 6; owner 2026-12-09 "manually (buttons?) commit and merge when green? swipe", kept by the owner on 2026-12-11 with a tap on Approve as the other way): on the phone the owner lands a PR by swiping its Land card. Bricks has no swipe-to-confirm control. |
| **Reproduce** | `components`: no control confirms by a drag to the end of a track; the catalogue shows none. |
| **Check** | `F-046-T01`: `bx-swipe-confirm`: a track dragged to its end confirms (pointer and touch) and emits `confirm` once; a partial drag springs back and confirms nothing; a tap fallback (a button with the same name) for keyboard, switch and screen-reader users and anyone who cannot swipe; the label in the host's words; a disabled state; every theme and mode, axe clean, 320 px; spec first; catalogue sample; CHANGELOG; released only with the owner's OK. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Closed 2026-12-11 (NERV Queue B batch 11 closing sweep): bricks#257 merged as 4910b33; CI on main passed on the first attempt (run 48811168817); unreleased until 0.24.0. 2026-12-11: recorded from 𖣂 NERV:F-191-T02 (NERV Queue B batch 7); 𖣂 NERV's swipe on the Land card waits on a release that carries F-046-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#249](https://github.com/voidbrain/bricks/pull/249) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-036

**bx-combobox (F-018) browser tests time out under CI load**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Closed 2026-12-11 (NERV Queue B batch 11 closing sweep): bricks#257 merged as 4910b33; CI on main passed on the first attempt (run 48811168817); unreleased until 0.24.0.

| | |
|---|---|
| **Issue** | Found 2026-12-11: two F-018 tests ("bx-combobox opens with groups, filters, sorts and passes axe while open in every theme" and "bx-combobox filters by an option description and marks the match, axe clean in every theme") failed with `locator.press: Test timeout of 30000ms exceeded` (call log: waiting for `#model-simple`, the last theme) in the CI runs of [#252](https://github.com/voidbrain/bricks/pull/252) (runs 48779559047 and 48784627875, record-only commits) and in the first attempt of [#255](https://github.com/voidbrain/bricks/pull/255)'s run 48792895170 (an unrelated change); the rerun passed. Cause: the press waits for nothing slow; it is the action in flight when the whole test's 30 s budget runs out. Each test runs axe on a whole theme section four times (one per theme), and the sections grow with every catalogue sample: about 3 s a section on this Mac, 9 s at 4x CPU throttling, so four runs pass 30 s under CI load. |
| **Reproduce** | The two tests with Chrome's CPU throttled 4x (`Emulation.setCPUThrottlingRate`): they time out on the last theme. |
| **Check** | `B-036-T01`: both tests run axe on the open combobox only (the page-wide axe test covers the rest of each section); they pass under 4x throttling and 20 times in a row under local load. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Closed 2026-12-11 (NERV Queue B batch 11 closing sweep): bricks#257 merged as 4910b33; CI on main passed on the first attempt (run 48811168817); unreleased until 0.24.0. 2026-12-11: recorded and fixed by NERV Queue B batch 11.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#257](https://github.com/voidbrain/bricks/pull/257) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-032

**Bricks still commits the generated docs/BACKLOG.md, so parallel record PRs conflict on it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Closed 2026-12-11 (Queue B batch 13 closing sweep): bricks#260 merged as ef092164 (main CI run 48835476601 green on the rerun: two browser timeouts on attempt 1, first in 25 runs); backlog-views published; the live Coordinator reads Bricks (live index ready, 2026-12-11); two record PRs, #264 and #265, then landed one after the other with no conflict (the lander only updated #265's branch).

| | |
|---|---|
| **Issue** | 2026-12-11: six Bricks record PRs (#222 #223 #243 #247 #248 #251) conflicted on `docs/BACKLOG.md` after each merge and were folded into #252. 𖣂 NERV stopped committing its views in F-125-T02 (`workItems.views` built, the backlog-views workflow). 𖣂 NERV owner: "bricks still on BACKLOG.md?" 🦺 Harness:F-140-T01 makes built the default at a later major release; Bricks takes it through the harness reconcile, not a hand copy (owner: "isn't it harness? … adopted by default by all projects?"). |
| **Reproduce** | Two open Bricks PRs that change different records: once one merges, the other conflicts on `docs/BACKLOG.md`. |
| **Check** | `B-032-T01` (after 🦺 Harness:F-140-T01, by reconcile): `docs/BACKLOG.md` ignored and out of the index, `workItems.views` built, the backlog-views workflow publishing the built ledger, CI building and checking the views; the Coordinator still reads Bricks; two record PRs merged one after the other with no conflict. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Closed 2026-12-11 (Queue B batch 13 closing sweep): bricks#260 merged as ef092164 (main CI run 48835476601 green on the rerun: two browser timeouts on attempt 1, first in 25 runs); backlog-views published; the live Coordinator reads Bricks (live index ready, 2026-12-11); two record PRs, #264 and #265, then landed one after the other with no conflict (the lander only updated #265's branch). 2026-12-11: recorded by the main session after six record PRs conflicted (NERV owner: "bricks still on BACKLOG.md?").

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#252](https://github.com/voidbrain/bricks/pull/252) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

## Closed 2026-12-12

### B-033

**A bx-step-card row whose project mark is a word runs it into the ID, so the row fails axe Label in Name**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV:F-181-T10 (the group panel on 0.23.0): a row card with `projectMark` "Alpha" (a project with no icon, its name as the mark) renders the aria-hidden mark span straight before the ID span with no space, so the row's read text is "AlphaAlpha:F-001-T21 …" and axe reports `label-content-name-mismatch` ("Text inside the element is not included in the accessible name"). An emoji mark passes (axe drops symbols); a letter mark such as 𖣂 fails the same way (as B-024). 𖣂 NERV now passes only a real icon as the mark. |
| **Reproduce** | `bx-step-card` size `row` with `projectMark: 'Alpha'`, `projectLabel: 'Alpha'`, `id: 'Alpha:F-001-T21'`: axe (wcag21a) reports label-content-name-mismatch on `.bx-sc-row-btn`. |
| **Check** | `B-033-T01`: a spec committed failing first (a row with a word mark and with 𖣂 keeps a space between the mark and the ID in its read text, and passes axe label-content-name-mismatch in every theme); CHANGELOG under Unreleased. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: B-033-T01 merged in #272, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: B-033-T01 implemented in #272 (Queue B batch 15) (spec and e2e failing first: a space after the mark; a word or letter mark is named after the label, as axe reads the hidden mark); closes when the PR has merged and ships in 0.25.0. 2026-12-11: recorded by 𖣂 NERV Queue A batch 31; the fix starts with a failing test. A release is the owner's.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#256](https://github.com/voidbrain/bricks/pull/256) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-034

**A bx-step-card row with a long meta squeezes its title to nothing and runs past the row on a phone**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV:F-181-T13 (the group panel at 390 px): a row card whose meta is long ("1 h · ▶ running now · claimed · 15:18") keeps the meta at its full width (no `min-inline-size: 0`), so the title shrinks to 0 px and the meta overflows the button (right edge 358 px in a 335 px button). axe then reports `label-content-name-mismatch`: the visible text (ID, then meta) is no longer a run of the name. 𖣂 NERV works around it with a meta that shrinks with an ellipsis (`::ng-deep .bx-sc-meta-text`). |
| **Reproduce** | `bx-step-card` size `row` in a 300 px container with a 30-character title and a 40-character meta: the title's client width is 0 and the meta's right edge is past the button's. |
| **Check** | `B-034-T01`: a spec or e2e test committed failing first (at 320 px the title keeps some width, the meta ends in an ellipsis inside the row, axe passes in every theme); CHANGELOG under Unreleased; 𖣂 NERV drops its workaround after the release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: B-034-T01 merged in #265, #272, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: B-034-T01 implemented in #272 (Queue B batch 15) (e2e failing first at 320 px, following the owner's later words: the whole title wraps, the meta goes to a second line inside the row); 𖣂 NERV drops its workaround after 0.25.0. 2026-12-11: recorded by 𖣂 NERV Queue A batch 31; the fix starts with a failing test. A release is the owner's.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#256](https://github.com/voidbrain/bricks/pull/256) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-035

**bx-river draws a stray ">" before every queue name in its heads (0.23.0)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV (Queue A batch 31, the 0.23.0 bump): `river.ts` has a second `>` line after the `.bx-rv-head` opening tag, so each head's text reads "> Queue 2 Stack". NERV's browser test now reads the head's `.bx-rv-head-name`, so it does not see it; the owner does. |
| **Reproduce** | Any `bx-river` with two queues on a wide window: `.bx-rv-head` textContent starts with ">". |
| **Check** | `B-035-T01`: a spec committed failing first (a head's text is its name, its start and the Stack word, with no ">"); CHANGELOG under Unreleased. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: B-035-T01 merged in #272, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: B-035-T01 implemented in #272 (Queue B batch 15) (spec failing first; the stray ">" removed, a later queue's name and start read as two words); closes when the PR has merged and ships in 0.25.0. 2026-12-11: recorded by 𖣂 NERV Queue A batch 31; the fix starts with a failing test. A release is the owner's.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#256](https://github.com/voidbrain/bricks/pull/256) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-037

**No guard catches a Bricks control drawn in light colours in a dark host: component tokens keep the :root values when a host remaps only the base tokens**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV (owner screenshot of the river, ~18:40: the Zoom select is white in a dark theme): "zoom missing nerv token i guess. this is not the first time. didn't we have a fail first test?". bx-river draws its Zoom with `bx-select`, which paints `--bx-control-bg` and `--bx-control-fg`; tokens.css declares those on `:root` and `[data-bx-theme]` as `var(--bx-surface-sunken)` and `var(--bx-text)`, and a custom property resolves where it is declared. A host that maps only the base tokens on a wrapper, with no `data-bx-theme` (as 𖣂 NERV's river does), keeps Bricks' light base values for every control. The catalogue always sets `data-bx-theme`, so its axe, nested-theme and "every component token resolves" tests cannot see it. 𖣂 NERV's own fix and guard are NERV:B-299-T01. |
| **Reproduce** | A wrapper without `data-bx-theme` that sets `--bx-surface-sunken: #101c25` and `--bx-text: #edf0e8` around a `bx-river` (or any `bx-select`, `bx-input`, `bx-button`): the select's computed background is #f7f8fa. |
| **Check** | `B-037-T01`: an e2e test committed failing first: in every theme in dark mode, and in a host wrapper that remaps only the base tokens, no select, input, textarea or button in the catalogue (native or Bricks) has the user agent's colours or a background lighter than its surface; then the fix (Bricks' choice: component tokens follow a remapped base, or one documented host hook such as `data-bx-theme` on the wrapper, said in STYLE-GUIDE); CHANGELOG under Unreleased. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: B-037-T01 merged in #269, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: B-037-T01 implemented in #269 (Queue B batch 14: data-bx-host hook; light-controls browser test failing first); closes when #269 has merged and ships in the next release (the owner's). 2026-12-11: recorded from 𖣂 NERV's owner UI feedback of 2026-12-11; the fix starts with a failing test. A release is the owner's.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#265](https://github.com/voidbrain/bricks/pull/265) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-038

**bx-icon-button's tooltip runs past its container at the right edge and reads as a second button**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV (owner screenshot of the river plan column's group panel, ~18:40: "back? anyway not clickable."): the panel's close `bx-icon-button`, named "Back" by the host, shows its tooltip under the X, anchored at the button's start (`inset-inline-start: 0`, `white-space: nowrap`); at the right edge of a 320 px column it runs past the container, which then scrolls sideways, and its bordered box looks like a button that does nothing. 𖣂 NERV's side is NERV:B-325. |
| **Reproduce** | A `bx-group-panel` (or any `bx-icon-button` at the inline end of a 320 px container with `overflow: auto`) with a close label of 4+ characters: hover or focus the X: the container gains a horizontal scrollbar. |
| **Check** | `B-038-T01`: a spec or e2e test committed failing first: a tooltip of a button at the inline end of its container stays inside the container and the screen (aligned to the button's end, or placed where it fits), adds no scroll, and does not look like a button (no button border); every theme, axe; CHANGELOG under Unreleased. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: B-038-T01 merged in #269, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: B-038-T01 implemented in #269 (Queue B batch 14: tooltip stays inside its container, no border; browser test failing first); closes when #269 has merged and ships in the next release (the owner's). 2026-12-11: recorded from 𖣂 NERV's owner UI feedback of 2026-12-11; the fix starts with a failing test. A release is the owner's.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#265](https://github.com/voidbrain/bricks/pull/265) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-039

**bx-calendar's planner cuts a session or night chip to one letter ("O.") in narrow day cells**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV (owner screenshot of the river plan column, ~18:40: "calendar too, i know will be fixed but 3 scrollbars? a lot of space wasted"): in the planner look (F-033-T10) a compact chip prints its start and label ("Owner session"); in a 320 px host the square week cells are about 40 px wide and the chip shows "O.", which says nothing. The same evening the owner showed the Timeline calendar in Month view: chips cut to "19:00 Propo…", the grid at about half the width and the view buttons off the right edge (NERV:B-326-T02). 𖣂 NERV's side is NERV:B-326. |
| **Reproduce** | `bx-calendar` with `planner` in Week view, 320 px wide, a session labelled "Owner session" at 19:00: the chip reads "O." |
| **Check** | `B-039-T01`: a spec or e2e test committed failing first: in a cell too narrow for its label, a chip shows its layer icon (session or night) and its start time instead of a cut word, the full words stay its accessible name and title; at 320 px and in Month too; every theme, axe; CHANGELOG under Unreleased. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: B-039-T01 merged in #269, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: B-039-T01 implemented in #269 (Queue B batch 14: chips show icon and time when narrow, wrap words; month fills its box; browser test failing first); closes when #269 has merged and ships in the next release (the owner's). 2026-12-11: recorded from 𖣂 NERV's owner UI feedback of 2026-12-11; the fix starts with a failing test. A release is the owner's.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#265](https://github.com/voidbrain/bricks/pull/265) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-040

**bx-river: dependency lines overlap, start and end at odd points and show no direction (a second line style beside bx-work-graph's)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-11 on the NERV River (screenshot, Week zoom, 3 queues): "lines will be fixed too in final layout? overlapping, weid start end point, no arrows". bx-river draws every link as a curve from the middle of one batch card to the middle of another: lines run through other cards and their text, several share one path, some end in empty space, and nothing says which side waits on which. |
| **Reproduce** | catalogue river sample (or NERV River, Week zoom) with links across three queues and to the pool. |
| **Check** | B-040-T01: a test committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: B-040-T01 merged in #272, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: B-040-T01 implemented in #272 (Queue B batch 15) (shared BxDependencyLines part for bx-work-graph and bx-river, river lines routed bottom edge to top edge through the gutters; router spec, river spec and catalogue e2e committed failing first; bx-work-graph's tests unchanged); closes when the PR has merged and ships in 0.25.0 (the owner's release). 2026-12-11: recorded from the owner's River screenshot; B-040-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#266](https://github.com/voidbrain/bricks/pull/266) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-042

**bx-calendar: a selected day cannot be deselected**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-11 on the NERV River's plan column (bx-calendar in planner mode): "once i click a day i cannot deselect". bx-calendar's day click always sets selectedDay to that day (calendar.ts, `this.selectedDay.set(iso)`): there is no way back to no day selected, so the host's day section stays open. |
| **Reproduce** | catalogue calendar, planner mode: click a day, click it again: it stays selected. |
| **Check** | B-042-T01: a test committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: B-042-T01 merged in #272, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: B-042-T01 implemented in #272 (Queue B batch 15; spec failing first; `daySelect` now emits `string | null`); closes when #272 has merged and ships in 0.25.0 (the owner's release). 2026-12-11: recorded from the owner's River screenshot; B-042-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#271](https://github.com/voidbrain/bricks/pull/271) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### F-047

**bx-copy-block: a code block with a copy button, for commands and chat text the owner pastes**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Asked 2026-12-11 by 𖣂 NERV's owner (screenshot of the "To paste in each session" list, ~18:40): "they have id, no icon, no formatting. a "code" section for each copy past, button to copy". Bricks has no such part (F-006-T11 bx-code-view is a Monaco editor, too heavy for this); 𖣂 NERV:F-207-T01 puts one in each owner step. |
| **Reproduce** | No Bricks component shows a short command or chat text as code with a copy button. |
| **Check** | `F-047-T01`: `bx-copy-block`: monospace text in a block on `--bx-surface-sunken`, a `bx-icon-button` copy named in the host's words that puts exactly the text on the clipboard and says "Copied" politely; long lines scroll inside the block at 320 px; spec first; every theme, axe; catalogue sample; STYLE-GUIDE; CHANGELOG; released only with the owner's OK. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: F-047-T01 merged in #269, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: F-047-T01 implemented in #269 (Queue B batch 14: bx-copy-block with copy icon; spec failing first; not released); closes when #269 has merged and ships in the next release (the owner's). 2026-12-11: recorded from 𖣂 NERV's owner UI feedback of 2026-12-11; spec first. A release is the owner's.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#265](https://github.com/voidbrain/bricks/pull/265) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### F-048

**Scrollbars that show only while scrolling or hovering, as a theme setting**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-11 on the NERV River (screenshot with two vertical scrollbars side by side): "so i dont need to worry about scrollbars, right? thinking about hide them when not scrolling dragging." Bricks has no scrollbar style: every scroll area draws the browser's scrollbar, always visible. |
| **Reproduce** | catalogue, any scroll area, every theme. |
| **Check** | F-048-T01: a test committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: F-048-T01 merged in #272, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: F-048-T01 implemented in #272 (Queue B batch 15) (e2e failing first). Assumption, cheap to undo: "shown while scrolled" is met by hover (a wheel or a drag scrolls under the pointer) and focus (keys); a programmatic scroll with neither shows no bar. Closes when the PR has merged and ships in 0.25.0 (the owner's release). 2026-12-11: recorded from the owner's River screenshot; F-048-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#266](https://github.com/voidbrain/bricks/pull/266) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### F-049

**bx-gantt takes the host's own controls in its bar, and a host can leave its title out**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-12: released in v0.25.0.

| | |
|---|---|
| **Issue** | 𖣂 NERV:B-327 (owner 2026-12-11, the Timeline): "Propose the fastest order is a button in timeline. i just wanted to keep the buttons at the top of the table since some are atop some below." Every control of NERV's forecast table should sit in one bar at the top of it: the host's Propose the fastest order with its Confirm and Discard beside bx-gantt's zoom, Previous, Today, Next and Timeline or Table. bx-gantt's head (.bx-gantt-head) has no content slot, so a host can only put its controls above or below the whole Gantt; and its title (label) repeats a host section heading that says the same words ("Forecast: when each step lands" twice). |
| **Reproduce** | Catalogue: a bx-gantt inside a titled section with a host button: the button can only sit outside the Gantt's bar, and the label shows as a second title |
| **Check** | A catalogue example and a component test: content projected into bx-gantt (for example [bx-gantt-actions]) is drawn in its bar beside the zoom, navigation and view groups, in the bar's order and wrapping with it on a phone; a host can hide the visible title while label still names the groups and the region; axe; then a release NERV can pin |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-12: F-049-T01 merged in #272, main CI green on the first attempt; released in v0.25.0 (#273, tag v0.25.0, npm 0.25.0, Release run green); acceptance automated (spec or e2e with axe); sweep #278; released in v0.25.0. 2026-12-11: F-049-T01 implemented in #272 (Queue B batch 15) (`bx-gantt-actions` slot, `showTitle`; spec and e2e failing first); 𖣂 NERV:B-327 can adopt it after 0.25.0 (the owner's release). 2026-12-11: opened; first step F-049-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

<a id="archive-week-2026-12-14"></a>
## Closed 2026-12-14

### B-047

**bx-data-table: once sorted by a column, no way back to the host's own order**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Shipped in #283 (Queue B batch 19), released 0.27.0 (#284); main CI run 49292470637 green at c3fe7c2, which contains #283; a NERV API job found the work done.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, on NERV's Summary areas and records tables: "ordered by priority but priority col missing. when you order by another how do you reorder by priority?": the rows come in the host's order (area, then solution order, then priority) with no column for it, and a header click cycles ascending and descending only |
| **Reproduce** | bx-data-table with rows in a host order: click a sortable header twice; the first order cannot be restored without a reload |
| **Check** | Spec failing first: a host can declare an order column (a rank number, shown, sortable, the default sort) and a header's third click returns to the default order; the sorted header says which order is in use (aria-sort); catalogue, axe, every theme; style-guide line |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Shipped in #283 (Queue B batch 19), released 0.27.0 (#284); main CI run 49292470637 green at c3fe7c2, which contains #283; a NERV API job found the work done. 2026-12-12: opened; first step B-047-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-048

**Chart series repeat the same colour and pattern after six series**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Shipped in #283 (Queue B batch 19), released 0.27.0 (#284); main CI run 49292470637 green at c3fe7c2, which contains #283; a NERV API job found the work done.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, NERV's Summary chart legend of eleven projects: "shouldnt project color pattern be unique?": Bricks and Hobo are both green hatch, Clay and NERV both orange dots; seriesPattern(index) and the default tones both take index % 6, so series 1 and 7 match |
| **Reproduce** | A chart with seven or more series: the seventh looks like the first |
| **Check** | Spec failing first: every series up to tones × patterns (36) gets a distinct tone and pattern pair (the pattern steps once per full turn of the tones), in the legend, the chart and the data table; a host's own tone per series keeps a unique pattern; catalogue, axe, every theme |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Shipped in #283 (Queue B batch 19), released 0.27.0 (#284); main CI run 49292470637 green at c3fe7c2, which contains #283; a NERV API job found the work done. 2026-12-12: opened; first step B-048-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

## Closed 2026-12-15

### B-068

**Search popover axe test (B-015-T01) runs past its 30 s timeout on CI**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: Fix merged in #403 (bd4b2b8e, 90 s timeout on the search popover axe test); CI on main d1579bec run 49571523248 green, Browser suite included. No review: records-only closure; the one-line fix merged in #403.

| | |
|---|---|
| **Issue** | e2e/catalogue.spec.ts 'search popover (B-015-T01)' runs axe three times in each theme (12 passes over the catalogue page) and since 2026-12-15 (main at 09050d69, after #330) it exceeds Playwright's 30 s test timeout on CI runners; the page is then closed mid-axe ('browserContext.newPage: Target page, context or browser has been closed'). It failed on main (run 49489607601) and on nine PR and train runs that day, blocking every landing. |
| **Reproduce** | Run CI on main at 09050d69 or later: the Browser suite fails with 'Test timeout of 30000ms exceeded' in that test. |
| **Check** | The test gets the same 90 s budget as the other every-theme axe groups, and the Browser suite passes on CI for main. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Fix merged in #403 (bd4b2b8e, 90 s timeout on the search popover axe test); CI on main d1579bec run 49571523248 green, Browser suite included. No review: records-only closure; the one-line fix merged in #403. 2026-12-15: opened; first step B-068-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-044

**bx-calendar: a planner chip's start time overflows its 37 px chip**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: B-044-T02 decided, not fixed: owner "b" in chat accepts side-by-side planner chips under 24 px in a ~320 px column (target-size and overlapped-time contrast accepted there; the 390 px mock of F-033-T25 stays); stacking fix tried on #426 and reverted; recorded in #428. No test: not fixed by owner decision.

| | |
|---|---|
| **Issue** | Found 2026-12-12 by NERV Queue A batch 37 (NERV#1535, nerv:B-326-T01 notes on branch queue-a/batch-37): with slot start times passed (B-039's time display), a night chip's time overflows its 37 px chip by about 1 px in the 320 px planner column, so axe cannot judge its contrast (partially obscured). Blocks nerv:B-326-T01. |
| **Reproduce** | catalogue calendar, planner look in a 320 px column, a night slot with start and end: the chip's time runs about 1 px past the chip |
| **Check** | B-044-T01: a spec or e2e test committed failing first |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: B-044-T02 decided, not fixed: owner "b" in chat accepts side-by-side planner chips under 24 px in a ~320 px column (target-size and overlapped-time contrast accepted there; the 390 px mock of F-033-T25 stays); stacking fix tried on #426 and reverted; recorded in #428. No test: not fixed by owner decision. 2026-12-15: owner decision in chat (briefed as 2026-12-16 ~00:05; machine clock 2026-12-15) on B-044-T02: "b" = keep the two calendar chips side by side under 24 px; the overlap when the planner sits in a ~320 px column (day cells ~36-55 px) is accepted; the approved mock at 390 px (F-033-T25) stays as is. Finding (side-by-side screenshots of Queue BM, not committed): the reverted stacking fix (calendar.ts container query '(max-width: 2.75em) or (width < 52px)') did not stack the chips, because a planner cell has aspect-ratio 1 and is a size container, so the cell widened instead, and it broke the 390 px mock. B-044-T02 closed as decided, not fixed; accepted axe exception: target-size and the undecided contrast of an overlapped chip time in a planner cell narrower than two 24 px chips (the catalogue's axe checks keep no exception list, so none is added). The question was recorded on queue/bm-1215 (#426). 2026-12-14: B-044-T02 candidate fix in #375 (the time paints above the night chip's state words). Its browser test passes on main too: at a 320 px viewport the catalogue hides the time (B-044-T01), and no viewport from 340 to 1400 px leaves contrast undecided, so the catalogue does not reproduce NERV's column. Stays planned until 𖣂 NERV:B-326-T01 passes on a release with it. 2026-12-12: B-044-T01 implemented (Queue B batch 18; browser test failing first, every theme, axe, 320 px; no release); then 𖣂 NERV:B-326-T01 passes {start, end}. 2026-12-12: opened; first step B-044-T01. PR / evidence: Recorded in [#278](https://github.com/voidbrain/bricks/pull/278)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

<a id="archive-week-2026-12-21"></a>
## Closed 2026-12-23

### B-113

**README describes blocks and the npm package as they are**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | README.md names Hobo as a user (it has no dependency on Bricks; Clay and Blueprints do), says the blocks repository will be created later (it exists and publishes @voidbrain/web-push) and introduces the usage section with "once published on npm" (it is published). |
| **Reproduce** | Read README.md beside the code, npm and the step records on origin/main (2026-12-23); compare with the package.json files of the projects and npm. |
| **Check** | None of the three sentences is left; the documentation index test (npm run test:tools) passes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step B-113-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-114

**A next build that a project pins is deleted after ten newer builds**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | 2026-12-23, 01:35: the build of main at 74555fb pushed next-054ae9a out of the newest 10, about ten hours after it was made. 𖣂 NERV's main pinned it, so npm ci failed with a 404 on every machine without the file in its cache, in all of its PRs. The coordinator session put the release back by hand from a cached file whose hash equals NERV's lock file. |
| **Reproduce** | Pin the oldest next build, merge one change to main here, run npm ci in the consumer with an empty cache: 404. |
| **Check** | The prune step deletes no next build published less than 14 days ago, and keeps the newest 10 whatever their age. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-23: opened; first step B-114-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### F-092

**Reconcile Harness 14.14.0 (from 14.9.1)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | 🦺 Harness 14.14.0 is out: a safer lander and sweep, claims recovered before they expire, records-only PRs that skip the heavy CI steps, a sweep that loses no commit. Bricks is on 14.9.1. |
| **Reproduce** | npm run check:freshness lists the template files changed since v14.9.1. |
| **Check** | check-harness --strict matches v14.14.0: every copied file byte-identical with the tag, adapted files carry the template diff with every project line kept; checks and CI green. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step F-092-T01. 2026-12-23: prepared for 14.13.0, moved to 14.14.0 before it was pushed, for the fix of the worktree sweep (project-harness B-224).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-093

**A PR that changes only records skips every heavy CI step, not only the browser jobs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: #637 and #645 CI runs, one of each kind.

| | |
|---|---|
| **Issue** | The browser jobs already skip on a records-only PR (B-084-T07), but the verify job still runs the unit tests, coverage, type check, both builds and the consumer test: the verification planner is off here. Owner 2026-12-22 in chat, about running only the tests a change needs: "shouldnt have been already ??", then "on on all". |
| **Reproduce** | Open a PR that changes only docs/work/**: verify runs every step. |
| **Check** | A records-only PR skips the heavy steps of verify, says so in the job summary and still reports every check under its own name; any other change, a train, a push to main and a failed plan run everything in verify. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: #637 and #645 CI runs, one of each kind. 2026-12-22: opened; first step F-093-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-117

**bx-work-graph: in the Situation layout's Text view the move limits follow the tree, not the list**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: #647 merged as 7b65d62e with every check green (CI run 51313336309); the test that failed before passes.

| | |
|---|---|
| **Issue** | The text list stands in rank order, but the ends of 'Move earlier' and 'Move later' come from the situation tree's order: the first row cannot move later and the last still can. Found on 2026-12-23 in the review of F-017-T22 |
| **Reproduce** | Four open steps ranked A, B, C, D and one line from D to A; layoutMode situation; press Text list: A cannot move later, B cannot move earlier, D can still move later |
| **Check** | While the text list shows, only its first open row cannot move earlier and only its last open row cannot move later, in every layout; the drawn layouts are unchanged |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: #647 merged as 7b65d62e with every check green (CI run 51313336309); the test that failed before passes. 2026-12-23: opened; first step B-117-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

<a id="archive-week-2026-12-28"></a>
## Closed 2026-12-30

### F-044

**bx-data-table: a cell that starts with a colour square in an area's colour**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-166-T30 (owner 2026-12-10 on NERV's Summary areas table: "add a square with color / area theme") needs each area row to start with a square in the area's colour, the one the Workshop's cards use (`WorkGraphAreaStyle.colorSlot`, `AREA_COLOR_TOKEN`). A `TableCell` has no colour: `icon` has an icon and a name only, and F-042-T02's planned tone is a chart tone, not an area colour slot. |
| **Reproduce** | `TableCell` in `patterns`: string, icon, mark, link, actions; none takes a colour. |
| **Check** | `F-044-T01`: a cell names its text and an area colour slot and draws a square in that slot's token before the text, `aria-hidden`, the text kept in words; the square has 3:1 against the table's surface in every theme or a border that has; failing tests first; catalogue; axe in every theme; CHANGELOG. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-16 (queue QB, branch queue/qb-1216): F-044-T06 and F-044-T07 implemented: landed with [#373](https://github.com/voidbrain/bricks/pull/373) in train #444; their status set here. F-044-T04 and F-044-T05 are already built on PR #416 (feat/f-044-t04-t05-table-cells), not redone here. 2026-12-14: F-044-T06 built (its step file comes with #365; set implemented when it lands): icon column heads (a bx-icon name or a symbol) with the label and hint in a tooltip on hover and focus, Escape hides it, the label the head's name; `align: 'center'`. F-044-T07 built (its step file comes with #369): `selectedRow`, `aria-current` (screen readers ignore `aria-selected` in a plain table; the step allows it) and a tinted row with an accent start bar (3:1), kept by sorting. Specs failing first; browser test with axe in every theme, English and Italian, 1440 and 320 px. In [#373](https://github.com/voidbrain/bricks/pull/373). 2026-12-14: owner approved the screenshots of #373 (F-029-T14 calendar draft steps, F-044-T06 icon column heads, F-044-T07 selected row) in chat: "approve the rest". 2026-12-10: recorded from 𖣂 NERV:F-166-T30 (Queue A batch 12), which waits on a release that carries F-044-T01. PR / evidence: Recorded in [#230](https://github.com/voidbrain/bricks/pull/230); F-044-T05 in [#313](https://github.com/voidbrain/bricks/pull/313)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### F-045

**bx-group-panel: one panel for any group of steps (a batch, an owner session, a night run)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-181-T10 (owner 2026-12-09: "are calendar panels and river's panels different?") needs one panel that NERV's river and its calendar both open for a group of steps: its kind, its queue or session, start and length, then one row per step with what runs on it, and the group's actions. Bricks has the parts (`bx-step-card` rows, `bx-button`) but no panel that holds a group: NERV draws its own `rv-panel` today, and the calendar has none. |
| **Reproduce** | `components`: no component takes a group (kind, heading, start, length, steps, actions); `bx-river` emits a selection and leaves the panel to the host. |
| **Check** | `F-045-T01`: `bx-group-panel` with a heading, the group's kind and times in words, a `bx-step-card` row per step (emits `stepOpen`), host-given actions (emits `action`), a close button (emits `closed`), and its own scroll; failing tests first; catalogue; axe in every theme; CHANGELOG. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-27: F-045-T03 added and implemented for NERV:F-216-T05: rowContent, a step's own content always shown on its row. bodyTemplate and handleTemplate of bx-step-card were no way there: its row size draws neither, and a row is one button, so a button of the host's cannot stand in it. 2026-12-11: F-045-T01 implemented in Queue A batch 15 (spec committed failing first; catalogue sample; browser test with axe in every theme and at 320 px); released only with the owner's OK. Earlier: recorded from 𖣂 NERV:F-181-T10 (Queue A batch 14), which waits on a release that carries F-045-T01; 𖣂 NERV:F-170-T16 builds on the same panel. 2026-12-19 (#544): F-045-T02 added from 𖣂 NERV:F-207-T01 (review of NERV#2079): an expandable detail on a step's own row, so NERV's text to paste sits on its step and not under the panel. 2026-12-19 (Queue 1 batch 112, branch queue/q1-b112): F-045-T02 implemented: `details` (step id → `<ng-template>`) gives a step a chevron toggle and a closed-by-default detail on its own row that scrolls sideways within the row; spec committed failing first; catalogue sample; style guide row; changelog fragment. Not run in the job: the unit run (`ng test` cannot read the Angular user config in the sandbox) and the browser suite (axe). 2026-12-19 ([#548](https://github.com/voidbrain/bricks/pull/548), review CHANGES): the spec is back as committed failing first; the toggle is a show/hide `bx-button` (`expanded`, `controls`: `aria-expanded` and `aria-controls` on the detail's id), not a pressed toggle; the detail is focusable (it scrolls), a row no longer widens the list, and the catalogue sample keys a step it shows. Browser test: Enter and Space toggle with focus kept, no page scroll at 320 px while the detail scrolls inside, axe open in light and dark. 2026-12-19 ([#548](https://github.com/voidbrain/bricks/pull/548), re-review CHANGES): the row's wrap pushed a long-titled row's ⋯ and detail buttons onto a line of their own; the step card now has a zero flex basis, so only the full-width detail wraps. Browser test: a long-titled row with actions and a detail keeps both buttons on the title's line at 320 and 1280 px, no page scroll. PR / evidence: Recorded in [#234](https://github.com/voidbrain/bricks/pull/234); implemented in [#235](https://github.com/voidbrain/bricks/pull/235)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### F-051

**bx-toolbar: groups of controls on one row, apart by a separator, wrapping only when out of room**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, on the NERV Workshop toolbar: "i asked you to separate buttons but to use toolbars, not to go new line". NERV put its page switches on a row of their own (nerv:F-210-T01); there is no Bricks toolbar, so each host lays groups out by hand |
| **Reproduce** | NERV's Workshop at 1440 px: the page switches sit on one row, filters and actions on a second, though both fit on one |
| **Check** | bx-toolbar with bx-toolbar-group children: role=toolbar, one row, groups apart by a themed separator and token gap, wraps a whole group (never splits one) only when the row is out of room, arrow keys move between controls (roving tabindex), Home and End; holds icon buttons, toggles, selects and inputs with labels beside them (not above); catalogue in every theme, axe, 1440 and 390 px; spec failing first |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-15: F-051-T01 status set to implemented on branch queue/brk-1215 (Queue BRK): bx-toolbar shipped in v0.27.0 (#283, spec first 2fe61114); the step's status had stayed planned. 2026-12-12: opened; first step F-051-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### F-052

**bx-mock-compare: an approved mock beside the built screenshot, dated, with whether they match**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | NERV F-181-T34 (owner 2026-12-13, 'ok mock rule', with Harness F-145): the task panel shows a feature's approved mock pictures beside the latest side-by-side screenshot of the build, each dated, and says in words whether they match; Bricks has no part for it, so NERV built a local interim (web/src/mock-compare.ts) |
| **Reproduce** | Look for a Bricks part that shows one or more pictures beside another with captions, dates and a match line: none |
| **Check** | bx-mock-compare: pictures (src, alt, caption, date) and one built screenshot or an empty slot, a match line in words (matches or not yet); grid that wraps at 320 px; catalogue demo, e2e with axe in every theme; NERV replaces its interim |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-13: opened; first step F-052-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-055

**Harness reconcile to v13.1.1 and records as JSON**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Bricks was on Harness 13.0.0 with Markdown records; the owner asked on 2026-12-13 ("ok harness all", "convert Bricks ... (records from Markdown to JSON)", "adopt all the new mandatory checks") for 13.1.1 and JSON records. |
| **Reproduce** | node tools/check-harness.mjs reported v13.1.1 out (two copied files behind: tools/merge-when-green.mjs, docs/agents/parallel-work.md); docs/work/records held 49 Markdown records. |
| **Check** | node tools/check-harness.mjs --strict exits 0 on v13.1.1; every record is <ID>.json plus <ID>.md prose (work-items migrate); the built ledger and the steps view show every record, step status, prs, dependsOn and acceptance as before; CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-13: opened; first step F-055-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-058

**Activity timeline: one row per agent action, with icons, results, folding runs and a tick strip**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~23:55 (via the coordinator): 'ok job panel'. 𖣂 NERV:F-216 replaces the raw text waterfall of a coding job with a structured timeline of agent actions (read, edit, ran a command, ran tests with N passed and M failed, opened a PR), each with an icon, its result and its time, errors highlighted and runs of the same kind folded; owner details 23:58: vertical, newest at the bottom with auto-scroll that stops when the owner scrolls up, readable at 390 px, rows that open to their details, expand all and collapse all, errors and failed tests open from the start, and a small horizontal strip of ticks coloured by result in the panel header and on the River's running step. Bricks first: the part starts here. Bricks has bx-timeline and bx-timeline-item (time, tone marker, meta slot, body, detail, actions) and bx-disclosure, but no icon per row, no expandable details, no folding of runs, no live append and no tick strip; the icon set has search, error, check, chat, code, docs, folder, runner, collapse-all and expand-all, and lacks read, edit, write, terminal (run a command), test pass, test fail, commit, pull request, thinking and waiting. |
| **Reproduce** | Search on main 7b73b4b: projects/bricks/components/timeline.ts has no icon, expand, fold or live append; foundations/icons.ts lacks the ten icons named; no record or step mentions an activity timeline (bricks:F-050 bx-trace is a span tree and waterfall on a time axis, not an action list). |
| **Check** | bx-timeline extended (not a second timeline) with action rows, folding, expand and collapse all, live append and auto-scroll, and a tick strip, in a release; the ten icons in the set; states in words; every theme; axe clean; 390 px; catalogue demos; 𖣂 NERV:F-216-T03 can use it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-13 (bricks#324): opened from 𖣂 NERV:F-216 (job panel on the Code page); F-058-T01 (action rows, 3.5 h), then F-058-T02 (live append and tick strip, 2.5 h), 6 h agent in all. Extends bx-timeline, bx-timeline-item and bx-disclosure rather than a new list; bx-step-card does not fit (a step, not an action); bricks:F-050 bx-trace stays the span waterfall. NERV:F-216-T03 and T05 wait on the release. 2026-12-17 (landing lane, #416): with F-056-T02's drawing tools and F-033-T36's clock already in, the ten action icons bring the set to 67, over the cap of 64. The owner raised the cap to 128 on 2026-12-17 ("cap 128"; icons.spec.ts cites it).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-059

**Reconcile to 🦺 Harness 13.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Harness v13.2.0 (2026-12-14) changes copied tools (backlog-index tar from a file, merged-worktree warning, record-number clashes, work-items refusals) and three adapted backlog pages; this repository is on 13.1.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v13.2.0; CI's work-items check step has GH_TOKEN; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-13: opened; first step F-059-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-060

**Reconcile Harness v14.0.0 (archive check in CI)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Harness v14.0.0 (2026-12-14, with 13.2.1) is a major: check:tooling fails while a project carrying tools/archive-recap.mjs has no check:archive-recap CI step; the archive check refuses interleaved record blocks; copied tools changed and adapted pages gain the UI-library bullet and UI families. This repository is on 13.2.0 once F-059 (PR #329) lands. |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v14.0.0; CI runs check:archive-recap; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-14: opened; first step F-060-T01. 2026-12-14: 🦺 Harness v14.1.0 is out (hand-built UI baseline, F-139-T04; procedure pages split by trigger). Its reconcile follows in the next Bricks PR once this one lands; no third reconcile PR now. Bricks itself ships the role map consumers point conventions.uiRoles at (F-062-T01, #338).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-061

**bx-filter-chip: a chip that shows "N of M" and opens a toggle list**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | NERV (owner 2026-12-14 in chat: "in graph page (and other) i cannot filter by project?", then "ok filter"): NERV's only project filter is the project toggles inside the Workshop search popover (bx-search-popover, F-035-T01, closed), invisible until search opens. NERV shows the active filter as a chip in the panel head that opens the same toggles (one filter, now visible). No Bricks part shows a filter's state as "N of M" and opens its toggles. |
| **Reproduce** | The catalogue (npm start) has bx-search-popover with project icon toggles inside the popover, but no chip that shows how many of the options are on outside it. |
| **Check** | bx-filter-chip in the catalogue in every theme: the chip reads "3 of 11 projects" (the noun an input), a click or Enter opens a toggle list of the options (aria-pressed, icon and name), [(on)] two-way, an "all" reset; Italian and English strings as inputs; axe passing; style-guide line; CHANGELOG under Unreleased. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-15: F-061-T02 implemented on branch queue/bt2-1215 (Queue BT2) in [#430](https://github.com/voidbrain/bricks/pull/430): `bx-popover` is the panel itself, a sibling of its opener; it listens for Escape on its parent (so Escape on the opener closes it too, as before) and returns focus to the parent's element whose `aria-controls` is its id. `bx-toolbar-overflow` and `bx-filter-chip` use it; their unit and browser tests pass unchanged. Two small changes the acceptance asks for: the overflow's Escape now stops there, and its panel takes the filter chip's size limits. Catalogue entry, style-guide row, CHANGELOG fragment; waits on the next release. 2026-12-14: added F-061-T02 (bx-popover for bx-toolbar-overflow and bx-filter-chip, 1.5 h) and F-061-T03 (a pressed toggle with an icon and a name, so bx-filter-chip's list can use aria-pressed as the Check says, 1.5 h), both found by F-061-T01. 2026-12-14: F-061-T01 implemented: bx-filter-chip composes `bx-button` (the chip, `expanded`/`controls`), `bx-icon` (the chevron) and one `bx-toggle` per option, tests committed failing first; no release (the owner's OK). Assumption (cheap to undo): the option toggles are `bx-toggle` switches (`role="switch"`, `aria-checked`), not `aria-pressed` buttons as the Check says, because Bricks has no text-and-icon pressed toggle and the library rule is to compose its parts, not draw another; the name is the label as text, the icon `aria-hidden` (B-024). The panel is drawn as `bx-toolbar-overflow`'s popover is (Bricks has no stand-alone popover part); it is the second copy of that panel and its Escape and outside-click code, so F-061-T02 extracts a shared `bx-popover`. Design review (fresh context, 2026-12-14): no blockers; fixed its should-fix items: the stack level is `--bx-combobox-popover-z`, the panel wraps long labels and opens from the chip's end edge in the screen's end half (tested at 320 px), each toggle shows its label on hover, and an Escape that closes the panel stops there. 2026-12-14: F-061-T01: build bx-filter-chip (demand: NERV's panel-head project filter). 2026-12-15: F-061-T03 implemented on branch `queue/bv-1215` (queue BV): `bx-button` gains a pressed state rather than a new part (the step's choice): `[(on)]` sets `aria-pressed`, a click flips it, the on state is the accent box with a bar under the text as `bx-icon-button`'s toggle; the text is the name and an icon beside it is `aria-hidden` (B-024). `bx-filter-chip`'s options move to it from `bx-toggle` switches, as the Check said; its unit and browser tests now expect `aria-pressed` (the requirement changed by this step). Catalogue row `pressed-buttons`, a browser test with axe in every theme, style-guide lines, changelog fragment. Tests committed failing first. bx-search-popover's private toggles are left to B-024-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-062

**Ship the role map (ui-roles.json) in the npm package, so consumers' check:conventions refuses hand-built roles**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Owner decision 2026-12-14 for Harness F-139 ("Bricks itself"): the role map of what bricks provides (tablist → bx-tabs, dialog → bx-dialog, …) ships in the @voidbrain/bricks package, as a file bricks owns and versions with each release. Harness F-139-T02's check:conventions reads it from the installed package (conventions.uiRoles, e.g. node_modules/@voidbrain/bricks/ui-roles.json), so it works offline in CI. The package ships no such file today. |
| **Reproduce** | npm pack the library: no ui-roles.json in the tarball |
| **Check** | ui-roles.json at the package root: { version: 1, roles: [{ role, part, match }] }, match a tag ("dialog") or an ARIA role ("[role=tablist]"), one entry per role bricks provides (tablist, switch, dialog, disclosure, sortable list, chart, step card, panel shell, as far as each has markup to match), each part an exported selector; a test checks every part exists; in the tarball of the next release; bricks sets conventions.uiRoles to its own file so only the part itself may build its role |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-22: Correction (review of #421, 2026-12-22): '12 hand-built roles' is wrong. Six of the 12 in docs/ui-baseline.json are text matches, not markup: tool-palette.ts:51 (listbox, menu and toolbar in a selector string), tool-palette.ts:275 (dialog in a closest() selector) and icon-button.ts:17 and :24 (switch in doc comments). Six remain. The false matches are a fault of the 🦺 Harness check (check-conventions.mjs matches role= anywhere in the text) and are recorded there (🦺 Harness:B-205); the baseline is written again when that fix is reconciled here. board-card.ts:159 builds a real role=toolbar without arrow keys: its own bug record in this change. 2026-12-14: opened; first step F-062-T01. 2026-12-15: F-062-T01 implemented on branch queue/bq-1215 (#421): projects/bricks/ui-roles.json (tablist bx-tabs, switch bx-toggle, dialog bx-dialog, disclosure bx-disclosure, menu bx-menu, listbox bx-listbox, combobox bx-combobox, toolbar bx-toolbar), copied to the package root by the build (angular.json assets; npm pack of dist/bricks lists ui-roles.json); projects/bricks/ui-roles.spec.ts checks every part is the selector of a component the components, patterns or surfaces entry exports; .harness.json conventions.uiRoles names projects/bricks/ui-roles.json. Left out, no markup only their part builds: sortable list (a plain ul), chart (a figure), step card (role img), panel shell (role region, also built by data-table, gantt and calendar). Bricks' check-conventions (harness 14.0.0) does not read uiRoles yet; a dry run of the harness 14.1 check reports 5 hand-built roles in Bricks itself, for the 14.1 reconcile to baseline or except with reasons: components/chat.ts:159 dialog (a non-modal popover), components/search-popover.ts:64 combobox, surfaces/board-card.ts:139 toolbar and :301 disclosure, catalogue/src/app/app.ts:360 toolbar. In the tarball from the next release. 2026-12-16: merge trains #445 and #447 failed check:conventions on these 5 hand-built roles (harness 14.1+ reads uiRoles); baselined in docs/ui-baseline.json (node tools/check-conventions.mjs --baseline, F-139-T04), so they may move but never grow. 2026-12-17 (fresh-context review of #421): docs/ui-baseline.json holds 7 hand-built role counts in 5 files, not 5: besides the five above, components/icon-button.ts `switch` 2 (a pressed toggle icon button) and components/chat.ts `dialog` 1. It also freezes 447 `tokens` counts: the theme and token files (where literal values belong) and a few `--bx-` custom property assignments in components (calendar 2, chat 2, icon-button 1, river 1, step-card 2, work-graph 1) and the catalogue (4), which set component-scoped values from semantic tokens. They are baselined so they may move but never grow; a component that sets a new one says why in its record. `.harness.json` `conventions.uiRoles` and `uiReconciled` are project settings (this project only), not a template change. 2026-12-19: owner decision (option B, in chat): Bricks keeps the hand-built role baseline and counts no `--bx-` token assignments, since Bricks is the token source (styles/tokens.css and styles/themes/*.css define tokens by design, so every new token failed). `.harness.json` `conventions.uiTokenMap` is `["projects/"]`, which covers every source folder; the list form needs harness 14.8.2 (🦺 Harness:B-198-T01), so #421 lands after the 14.8.2 reconcile (#475). The baseline never reached main, so it was written again from today's main as a first baseline: 12 hand-built roles in 7 files (chat.ts dialog 1; git-graph.ts listbox 1; icon-button.ts switch 2; search-popover.ts combobox 1; tool-palette.ts dialog 1, listbox 1, menu 1, toolbar 1; board-card.ts disclosure 1, toolbar 1; catalogue app.ts toolbar 1). This replaces the 2026-12-16 "5 hand-built roles" and the 2026-12-17 token counts above. `uiReconciled` `{ version: "14.8.2", total: 12 }` is the first reconcile record (no previous). `uiRoles`, `uiTokenMap` and `uiReconciled` are project settings (this project only), not a template change. 2026-12-22: #421 joined to main 0.40.0, after the 14.8.2 (#475) and 14.9.1 reconciles. main had set `uiTokenMap` to `["projects/bricks/styles/"]`; the owner's option B keeps `["projects/"]`. The baseline is unchanged at 12 hand-built roles in 7 files; the toolbar counted in catalogue app.ts moved with its demo to sections/icon-buttons.ts (B-020). `uiReconciled` now names 14.9.1.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-063

**Photo strip part: thumbnails with alt text and a Remove button each (Hobo gap H5)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | 🗺️ Hobo:B-003 (2026-12-14) wires Hobo's place photos into its place editor with its own hobo-place-images (a native file input, a thumbnail grid, Remove per photo), because Bricks has no image-strip part; the Hobo UI inventory (docs/inventories/2026-12-02-hobo-ui.md, H5) said to add one on demand when Hobo wires it, and that demand is now |
| **Reproduce** | Search projects/bricks for an image grid or photo strip: only bx-image-choice-card (a radio gallery) and bx-file-drop (F-043-T01, planned) exist |
| **Check** | A bricks part draws image thumbnails (src, alt) with a named Remove button each, busy and error states, inputs and outputs only, in every theme in light and dark, with axe; files are picked with bx-file-drop (F-043-T01); Hobo's hobo-place-images can be replaced by it without changing the page's behaviour |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-14: opened; first step F-063-T01. 2026-12-14: F-063-T01 implemented as `bx-photo-strip` in #353, not yet merged or released. Two deliberate differences from hobo-place-images, for 🗺️ Hobo:B-003 when it swaps the part in: focus after a removal goes to the next Remove button (or the add button), so Hobo drops its own focus on the Photos heading; the Remove name is the host's `removeLabel` per photo, which keeps Hobo's "Remove photo 1 of Lantern Hill". The add control is a drop zone with an Add photos button instead of a bare file input. PR / evidence: [#339](https://github.com/voidbrain/bricks/pull/339) (recorded); F-063-T01 [#353](https://github.com/voidbrain/bricks/pull/353) (implemented, stacked on #350)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-064

**App shell a new Angular project starts from: documented version, layout and theme tokens**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Owner 2026-12-14 in chat: "F-142 all", accepting the five proposed steps of project-harness:F-142 (evaluation docs/evaluations/2026-12-14-new-project-wiring.md in voidbrain/project-harness, step 4). Today a new Angular project in the ecosystem wires Bricks by hand: which version, which layout parts, which theme tokens. Bricks owns a documented app shell a new project starts from; Harness's Angular add-on installs it (project-harness:F-142). Related: F-006 (what Bricks ships for NERV). |
| **Reproduce** | Start a new Angular project with apply-harness and try to give it the Bricks look: no document says which Bricks version, layout parts and theme tokens to start from |
| **Check** | A documented app shell (Bricks version, layout parts, theme tokens) with a minimal start example a new Angular project copies or installs, named in the package docs; Harness's Angular add-on step (project-harness:F-142) can install it from that document |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-15: F-064-T02 implemented in #423 (unit and browser tests; awaits CI). F-064-T02 recorded, bx-app-header (brand left, links right), for 🗺️ Hobo:F-027-T02; no earlier record of a header nav in Bricks records, steps, open PRs or remote branches (F-064-T01 in #413 documents the shell with a hand-rolled header). 2026-12-14: F-064-T01 implemented in [#413](https://github.com/voidbrain/bricks/pull/413): docs/adoption/app-shell.md (version, CSS, theme root, layout parts, start example), linked from the README; the start example's app.ts rendered in a temporary unit spec (theme attributes set, toolbar, button and card drawn). 2026-12-14: opened; first step F-064-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-065

**Reconcile Harness 14.0.0 -> 14.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Harness v14.1.0 and v14.2.0 (2026-12-14) are minors: procedure pages split by trigger, check:conventions role map and hand-built UI baseline (F-139), work:close outcome fix, and the copied docs/agents/skills.md gains "Adopted external skills" (modern-web-guidance pinned 1.0.4, telemetry off) with a grader fix in tools/behaviour.mjs. This branch is on 14.0.0 (#335) |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.2.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-14: opened; first step F-065-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-066

**A list surface for chat: nerv-list-card with rows of label, detail and status**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | FPVBuddy:F-009-T03 (2026-12-14) returns battery chat surfaces from the genUI catalogue; a pack list can only be one summary nerv-status-card, because the catalogue has no surface with one status per row (nerv-checklist-card rows are to-do items, not states). |
| **Reproduce** | Return a list of batteries from an MCP tool as a surface: no catalogue component shows each row with its own status |
| **Check** | A nerv-list-card surface (title plus rows of label, detail and status) in the contract schemas and validateSurfaceResult, rendered by a bx- component; catalogue, axe, every theme; style-guide line |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-14: opened; first step F-066-T01. 2026-12-15: F-066-T01 implemented on branch `queue/bv-1215` (queue BV): `nerv-list-card` (title 1 to 120 characters; 1 to 50 rows of `id`, `label`, optional `detail`, `status`), `listSurfaceSchema`, validation in `validateSurfaceResult` with unique row ids, `bx-list-card` built from `bx-card` and the `bx-status-row` pattern, the `bx-surface` case (`labels.list`), a catalogue sample, a browser test with axe in every theme, a style-guide line and a changelog fragment; tests committed failing first. A new component id, so the contract stays version 1. Assumption (cheap to undo before a release): a row's status takes `nerv-status-card`'s three values (`ok`, `waiting`, `error`) and the host says them in its own words through `ListLabels` (Italian for 🚁 FPVBuddy), rather than free status text. 2026-12-15 (review of #429): `bx-list-card`'s fallback name is `ListLabels.fallbackTitle` (default "List"), tested. `bx-status-card`'s fallback name "Status" stays English: the card has no `labels` input, so translating it is a new input, not a one-line change; left for a step when a consumer needs it.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-068

**Reconcile Harness 14.2.0 -> 14.2.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Harness v14.2.1 (2026-12-14) is a patch: the copied tools/work-items.mjs makes work:pr refuse a record ID of a JSON record unless --all-steps (B-175; a wrong call named 56 steps in one PR), tools/verification.mjs gains a JSDoc block, docs/agents/pull-requests.md names the step form. This repository is on 14.2.0 (stacked on #352) |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-14: opened; first step F-068-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-069

**A chart point's label can show the full date and time on a range over 48 h**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | formatChartTime (projects/bricks/components/chart-base.ts) labels a point HH:mm within a 48 h span and only MM-DD beyond it, so a point on a week-long line chart cannot say its time. 🛒 Grover:F-029 (Grover:F-029-T05, finding from Grover#165) keeps its own localStamp helper for the full date and time until Bricks offers this. |
| **Reproduce** | A bx-line-chart over a range longer than 48 h: a point's label reads MM-DD with no time of day. |
| **Check** | A chart (bx-line-chart first) can label a point with the full date and time on a range over 48 h, in UTC or the viewer's local zone (F-016), opt-in so today's labels stay; unit tests in chart-base and a catalogue example; Grover told the version so Grover:F-029-T05 can drop localStamp. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-15: F-069-T01 implemented in [#414](https://github.com/voidbrain/bricks/pull/414) (Queue BL): bx-line-chart fullPointTime and formatChartStamp; no release yet; Grover:F-029-T05 waits on the release. 2026-12-14: opened in #381 (records only; coordinator, for 🛒 Grover:F-029); first step F-069-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-070

**bx-language-switch: an en/it language switch for every app**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | The owner uses every module in Italian (nerv:F-008, owner 2026-11-26) and FPVBuddy opens F-108 for an Italian interface with a language switch. Searched 2026-12-14: Bricks has no language switch (the Bricks docs, catalogue and components name none), and NERV's `nerv-language-control` is a project-local select. A switch used by more than one app belongs in Bricks (owner: Bricks first). |
| **Reproduce** | Search `projects/bricks/components` and the STYLE-GUIDE for a language or locale switch: none. FPVBuddy F-108-T02 needs one. |
| **Check** | A `bx-language-switch` component (English and Italian by default, other `options` allowed) built on native radios: named group, keyboard, screen-reader names; tested in Bricks (unit, browser, axe) and released; FPVBuddy F-108-T03 only wires it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-14: opened for FPVBuddy:F-108-T02; first step F-070-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-071

**Reconcile Harness 14.2.1 -> 14.2.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Harness v14.2.2 (2026-12-14) is a patch, released at agent speed: the copied tools/merge-when-green.mjs regenerates the archive recap in a merge train (B-177, which broke Bricks train #384) and, in an Angular project, tools/check-conventions.mjs skips files git ignores (B-176). This repository is on 14.2.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-14: opened; first step F-071-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-072

**bx-group-panel: a per-item actions menu beside the panel-wide actions**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-185-T18 (Queue NWK, 2026-12-15) needs Park and Move to queue N on each step of a batch panel; bx-group-panel takes actions for the whole group only. |
| **Reproduce** | Render a bx-group-panel with items: there is no way to give one item its own actions. |
| **Check** | Each item can carry its own actions menu (bx-menu), keyboard reachable, named for screen readers, emitting the item and action; catalogue demo; unit and e2e tests with axe in every theme |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-15: F-072-T01 implemented in [#414](https://github.com/voidbrain/bricks/pull/414) (Queue BL): per-item actions menu in bx-group-panel; no release yet. 2026-12-15: opened; first step F-072-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-073

**bx-calendar: a lane for trains and landings at their expected merge time**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-191-T04 (Queue NWK, 2026-12-15) shows merge trains and landings on the Timeline calendar; bx-calendar has lanes only for owner sessions and night runs. |
| **Reproduce** | Give bx-calendar a train with an expected merge time: there is no lane or item kind for it. |
| **Check** | A landing item kind (a train or a single PR, its PR count, expected merge time, state) in its own lane, keyboard reachable, with an action event; catalogue demo; unit and e2e tests with axe in every theme |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-15: F-073-T01 implemented on branch queue/bn-1215, no PR yet (Bricks PR freeze; the coordinator opens it). bx-calendar landings (CalendarLanding: train or pr, prs, at, state) in their own lane, landingLabels, landingSelect; catalogue demo, unit tests in calendar.spec.ts, browser test with axe in every theme in e2e/catalogue.spec.ts; style guide and changelog. 2026-12-15: opened; first step F-073-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-074

**Folded queue icons and pool marks take an owner kind (to do, to decide)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-178-T12 (Queue N2, 2026-12-14): owner steps show 🧑‍🔧 to do and 🤔 to decide everywhere in NERV except the river's folded queue icons and pool marks, which are Bricks parts that draw 🧑 from a yes/no owner flag. |
| **Reproduce** | Render bx-river folded queues and pool marks for an owner step: they show 🧑 whatever its kind. |
| **Check** | The parts take an owner kind (do, decide) instead of a boolean and draw 🧑‍🔧 or 🤔 with the matching screen-reader words; the boolean keeps working for older hosts; tests with axe |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-16: F-074-T01 implemented on branch `queue/qb7-1216` (queue QB7, PR to follow): `BatchBandStep.owner` and `RiverPoolStep.owner` take `boolean | OwnerKind` (`'do' | 'decide'`), drawing 🧑‍🔧 or 🤔 with the words `ownerDo` and `ownerDecide`; `true` unchanged. Specs committed failing first; catalogue sample in English and Italian; browser test with axe in every theme and at 320 px; style guide and changelog fragment. NERV maps its `ownerKind` `procedure` to `do` and `decision` to `decide` (its old `both` stays `true`). 2026-12-15: opened; first step F-074-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-076

**bx-heartbeat-trace: a live pulse line for a running thing**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Owner 2026-12-15 on 𖣂 NERV:F-130-T31 (EVA cages with heartbeats on /full): "bricks" = the step waits for Bricks parts, with no NERV interim. NERV's old dashboard (live.js) draws a heartbeat trace on a canvas per EVA cage; bricks has bx-meter, bx-ring-meter and bx-line-chart (a full chart), and the planned sparkline of bricks:F-057, but no pulse line that animates with beats and shows a stopped or missing heartbeat. |
| **Reproduce** | Search on origin/main 2026-12-15: projects/bricks/components has no heartbeat or pulse part; bx-line-chart and bricks:F-057 draw values over time, not a beat trace; no record or step names a heartbeat trace. |
| **Check** | A bx-heartbeat-trace part (beats as timestamps or a rate, a state alive, late or stopped in words and tone, the trace not redrawn from scratch when a poll brings the same state), reduced motion and a hidden page stop the motion, named for screen readers, every theme, axe clean in every theme, catalogue demo with invented data, released; 𖣂 NERV:F-130-T31 can use it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-16 (queue QB, branch queue/qb-1216): F-076-T01 implemented: `bx-heartbeat-trace` (beats as timestamps or a rate over a window, state alive, late or stopped in words and tone, flat when stopped, a sweep still under reduced motion and paused on a hidden page, the same beats from a poll change nothing in the page); spec failing first; browser test with axe in every theme, reduced motion and 320 px; catalogue demo, style guide, changelog. Not yet released: the release is the coordinator's, after the PR lands. 2026-12-15: opened; first step F-076-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-077

**bx-input and bx-select: number and empty values, and the phone keypad**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | 📟 Grover:F-020-T03 (Queue BN, 2026-12-15) edits doses and thresholds: it needs a number input that gives a number or null and a decimal keypad on a phone, and selects whose values are numbers or none; bx-input and bx-select hold text only and bx-input has no inputmode. |
| **Reproduce** | Bind a number to a `type="number"` bx-input: it gives back a string; there is no way to set `inputmode`; a bx-select option's value must be a string. |
| **Check** | A number bx-input bound to a number or null gives a number, or null when emptied (strings stay strings), `inputMode` sets the keypad, bx-select options take number and null values; catalogue demo; unit and browser tests with axe in every theme; style guide and changelog |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-17: fresh-context review of #419 approved. Its reasoned risk, that typing a partial number ("-", "1e") over a number would erase it, did not reproduce in Chromium (a browser probe: "-3" typed over 5 gives -3); typing "1e2" shows "100" once the value is read, cosmetic. 2026-12-15: F-077-T01 implemented on branch queue/bn-1215, no PR yet (Bricks PR freeze; the coordinator opens it). bx-input number values (number or null) and inputMode; bx-select number and null option values (SelectValue); catalogue demo, unit tests in forms.spec.ts, browser test with axe in every theme; style guide and changelog. 2026-12-15: opened; first step F-077-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-081

**Line chart gaps for missing points**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Needed by NERV F-199-T01 (branch queue/w2-1215, commit f3a69b0ff): bx-line-chart draws a straight line across a missing point (for example a week with no data), so a chart cannot show "no data" as a gap. Searched Bricks records, tasks, open PRs and remote branches (queue/bl-1215 touched the line chart for F-069 fullPointTime only): no step covers it. |
| **Reproduce** | Give bx-line-chart a series with a null value between two numbers: the line is drawn straight from the point before to the point after, as if the value existed. |
| **Check** | A point with value null breaks the line (no segment across it) and has no marker; the accessible table or summary says "no data" for it, in en and it; a unit test and a browser axe test hold. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-15: opened 2026-12-15 for NERV F-199-T01; first step T01. 2026-12-15: opened in PR #402 (records only). 2026-12-15: F-081-T01 implemented in PR #402: `LineChartPoint.y` takes `null`; the path splits into runs, a null point has no marker, and the data table says `emptyText` ("No data" by default, the host's words in Italian). Unit test (chart.spec.ts) and browser axe test on the catalogue's gap sample (`line-chart-gap`, every theme) pass locally. Assumption: the gap word reuses `emptyText` rather than a new input, so a host that already translates "No data" gets the gap word in its language at no cost.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-084

**bx-status-card says its status in the consumer's words: a labels input**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-130-T19 (moving NERV's chat surfaces to bx-surface, 2026-12-15 queue R7) was skipped: bx-status-card shows the status as a bare badge ('ok') with no labels input, while NERV's own card reads 'Status: ok' / 'Stato: ok' (NERV owner fix 2026-11-27: a bare 'ok' said nothing). Its fallback title 'Status' and the state words are fixed English too (noted by F-066-T01's lane, queue BV). |
| **Reproduce** | Render bx-status-card (or bx-surface) with a nerv-status-card payload: the badge reads 'ok' and no input changes the words or adds a 'Stato:' prefix |
| **Check** | bx-status-card takes labels (status prefix, ok, waiting, error, fallback title, invalid text; English defaults), bx-surface passes labels.status; a consumer shows 'Stato: ok', the badge's accessible name includes the prefix; nothing changes for a consumer that passes nothing; unit spec, browser axe in every theme, catalogue demo in Italian and English, style-guide row, changelog fragment |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-15: opened; first step F-084-T01. 2026-12-15: F-084-T01 implemented on branch `queue/bz-1215` (queue BZ, PR #434): `bx-status-card` takes `labels` (`StatusLabels`: `status` prefix inside the badge, `ok`, `waiting`, `error`, `fallbackTitle`, `invalid`), `bx-surface` passes `labels.status`; spec `status-card.spec.ts`, browser test with axe in every theme, catalogue demo (Italian and English), style-guide row, changelog fragment. Assumption (cheap to undo): the prefix defaults to empty, not "Status", so a consumer that passes nothing still sees the bare word; NERV passes `status: 'Status'` or `'Stato'`. A `status` role takes no accessible name from its content, so the check is the accessibility tree's text of the live region ("Stato: ok"). Unblocks 𖣂 NERV:F-130-T19.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-085

**Reconcile harness v14.8.1 (from 14.2.2)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Harness v14.8.1 (2026-12-16) is out; this repository is on 14.2.2: 33 copied tools and pages changed, worktree-sweep.mjs and parallel-work-tasks.md are new, records-json.md is a new adapted page, and AGENTS, BACKLOG-RULES, STYLE-GUIDE, records.md, angular.md and ci.yml changed in the template |
| **Reproduce** | node tools/check-harness.mjs lists the files to update and reconcile |
| **Check** | check-harness --strict matches v14.8.1; uiRoles baseline recorded in conventions.uiReconciled; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-21: F-085-T03 implemented: reconciled to Harness v14.9.1 (from 14.8.2, with 14.9.0): eleven copied files re-copied, eleven adapted docs reconciled from the template diff (F-154-T01 closing rule wording, archive frozen), maintenance review recorded with a reconciliation sample. Nothing forked. Archive entry in docs/archive/reconciliation-2026.md. 2026-12-19: 2026-12-19: maintenance review recorded for #475 (CI was red on `maintenance.mjs check`: the 2026-12-16 receipt had gone stale against the changed inputs). Owner 2026-12-19: `maintenance.requireMeasurement` stays true, and the F-087-T02 areas.md line lands with this reconcile. Timed sample, real and automatic: `node tools/friction.mjs start --operation=reconciliation` at 08:45:08Z, `finish` at 08:47:19Z (131.7 s wall clock; conflicts 0, unnecessary prompts 0, repeated context loads 0). Scope, so it is not compared with a full reconcile: only the remaining part of the reconcile, after the copies of 2026-12-17 had been pushed: check-harness --strict on v14.8.2 (after a fast-forward of the template clone), the F-087-T02 docs line, the review outcomes, `npm run check:fast` and `npm run test:tools`. Reading the rules (maintenance.md, rule-review.md) happened just before the start and is excluded. Then `node tools/maintenance.mjs review --outcomes=.harness/review-outcomes.json` (4 samples, newest 2026-12-19) and `maintenance.mjs check` pass locally. 2026-12-17: F-085-T02 implemented: reconciled to Harness v14.8.2 (from 14.8.1, on top of #452): check-conventions, work-items, rule-load, parallel-work and parallel-work-queues re-copied; the AGENTS ask-first line (worktree sweep exception, F-151-T01), step-fields.md (later-checks, F-152-T01) and angular.md (uiTokenMap list) carried; conventions.uiTokenMap set to ['projects/bricks/styles/'] (owner decision 2026-12-17, Harness B-198), so token definitions under styles/ are token sources, not hand-built tokens (unblocks #421). 2026-12-16: opened; first step F-085-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### F-088

**The catalogue runs as an installed app on the Mac**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Owner 2026-12-22 in chat: "on nerv or standalone a dashboard to open apps? even run if npm not running?", then "launcher ok". NERV plans one Apps page (nerv:F-265) that starts, stops and opens each app without a terminal. Today the catalogue opens only with `npm start` (ng serve) in a terminal. |
| **Reproduce** | Without a terminal, open the catalogue on the Mac: nothing answers. |
| **Check** | One command installs a built catalogue outside the checkout; it starts and stops without npm on a loopback port of its own, not 4200, and answers with its name, version and last use. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-22: opened; first step F-088-T01. Order: after the River and the printer work (owner session, 2026-12-22).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-097

**Harness 14.15.0: parallel PRs no longer conflict over maintenance reviews**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Every reviewed change rewrote one file, docs/agents/maintenance-review.json, so parallel PRs conflicted there. Harness 14.15.0 (project-harness B-227) writes each review to a file of its own. Owner 2026-12-23 in chat: "ok, update NERV and Bricks now, others with next change". |
| **Reproduce** | Two open PRs that each record a maintenance review conflict in docs/agents/maintenance-review.json. |
| **Check** | check-harness matches v14.15.0, and a review is written as a new file in docs/agents/maintenance-reviews/. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-23: opened; first step F-097-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### F-099

**bx-step-card box: a fill the host chooses, and the hours, queue, runner, working and note marks**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Demand: 𖣂 NERV:F-178-T15 (split from F-178-T07, part c; checked against 0.41.0 on 2026-12-27): the treemap's tiles as `bx-step-card` size box. The size is right since B-062-T01, but the box's fill is its own (14 % of the tone), and it draws no hours, queue, runner, working or note, so a host's tile would say less than before. Searched Bricks' records, steps and open PRs 2026-12-27: none covers it |
| **Reproduce** | A `bx-step-card` size box whose item has `meta` and `queue`: neither shows; no property sets its fill |
| **Check** | The host sets the box's fill with `--bx-sc-fill`; without it the box keeps the fill it has. The box shows meta, queue, runner, working and note in the host's words, each whole or not at all when the box is too small, never over the ID and title; the accessible name says them all, whatever fits. Failing tests first; every theme, axe, 320 px; catalogue, style guide and changelog in the same change |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-27: opened; first step F-099-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### F-100

**bx-search-popover: a result drawn as a step card row**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Demand: 𖣂 NERV:F-178-T17 (split from F-178-T07, part e; checked against 0.41.0 on 2026-12-27): the search results draw every step through `bx-step-card` size row. `bx-search-popover` (F-035-T01) draws them with `bx-listbox` as plain text. Searched Bricks' records, steps and open PRs 2026-12-27: none covers it; marking the typed words in a card's title is F-017-T36 |
| **Reproduce** | A `bx-search-popover` with a step among its results: the option shows icon, ID and title as text, no state, category or hours |
| **Check** | A result with a step item is drawn as a `bx-step-card` row inside its option, with the typed words marked; a result without one stays as it is. No button stands inside an option: the card there is not interactive, and the keyboard, the click and the ARIA of the combobox do not change. Failing tests first; every theme, axe, 320 px; catalogue, style guide and changelog in the same change |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-27: opened; first step F-100-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### F-101

**bx-card in plain flow for a page's own content; its head and title type as tokens**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit).

| | |
|---|---|
| **Issue** | Demand: 𖣂 NERV:F-178-T08: its 27 panels leave NERV's own frame for `bx-card` and must look as they do today. Five things of that frame `bx-card` cannot do: no line under the title, a title of weight 600, a body that lays its content out as a plain block (the card's body is a flex column with a gap, so margins add up and inline parts each take a row), no clipping (`overflow: hidden` cuts a focus ring at the edge and holds a sticky part inside the card), and a head whose parts sit on one baseline and whose meta may take the space left (the card's meta is a box of its own, centred). Searched Bricks' records, steps and open PRs 2026-12-27: none covers it |
| **Reproduce** | A `bx-card` with a heading in the Plain theme: a line under the title that has the border's colour and cannot go without the border; two paragraphs with margins in its body stand further apart than in a plain block; a sticky child does not stick to the page |
| **Check** | `--bx-card-header-line` sets the line under the title (`none` takes it away), `--bx-card-header-align` how the head's parts line up, `--bx-card-header-gap` the space under the head in plain flow (it folds with the first part's margin), `--bx-card-title-weight` and `--bx-card-title-line-height` the title's type; none is declared anywhere, so a card without them is as before in every theme. With `flow` the body is a plain block, the meta's parts stand in the head itself (one may take the space left) and nothing is clipped; with `fill` as well the card takes the height and its `bx-card-grow` part does its own scrolling. Failing tests first; every theme, axe, 320 px; catalogue, style guide and changelog in the same change |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step closed with its PR merged on green CI (F-040-T03, FE-J of the 2026-12-28 audit). 2026-12-27: opened; first step F-101-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### B-049

**bx-river lines cross cards, chips and the column beside the river, and share paths**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/river-lines.spec.ts, e2e/catalogue.spec.ts. B-049-T01: river-lines.spec.ts:110-224 and catalogue.spec.ts (the B-049 geometry tests) hold every line off bands, cards and chips, inside the river and on its own track; the picture that was missing is 𖣂 NERV's docs/design/river-v2/side-by-side-2026-12-27-four-queues-en-dark-1440.png (beside compact-1440.png): the lines agree.

| | |
|---|---|
| **Issue** | NERV owner 2026-12-12, two River screenshots after NERV#1535 and NERV#1539 (🧱 Bricks 0.25.0/0.26.0, B-040 closed): lines cross the batch cards and the pool's step chips, run over the column beside the river (NERV's plan column and batch panel) and over their titles, and stack in bundles at the batch rows. The owner's rule (2026-12-11): lines run in the gaps between cards, never over text, no two lines sharing a path. The routing is bx-river's (routeLines), so NERV cannot fix it (𖣂 NERV:B-343-T01). |
| **Reproduce** | bx-river with two queues of four batches (bands showing their steps as cards, the stacked look), the pool below with chips that depend on band steps, at 1440 px, the host's column beside it |
| **Check** | A spec committed failing first: no line segment crosses a band, a step card or a pool chip box; every segment stays inside the river's box; two lines never share a segment (each offset in its gutter); axe; 320 px |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/river-lines.spec.ts, e2e/catalogue.spec.ts. B-049-T01: river-lines.spec.ts:110-224 and catalogue.spec.ts (the B-049 geometry tests) hold every line off bands, cards and chips, inside the river and on its own track; the picture that was missing is 𖣂 NERV's docs/design/river-v2/side-by-side-2026-12-27-four-queues-en-dark-1440.png (beside compact-1440.png): the lines agree. 2026-12-12: opened; first step B-049-T01. PR / evidence: [bricks#282](https://github.com/voidbrain/bricks/pull/282) (records)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-094

**icon-button: a two-finger touch leaves the button ignoring mouse hover until its next press**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/icon-button.spec.ts, e2e/icon-button-tap.spec.ts. B-094-T01: icon-button.spec.ts:126 and :143, and e2e/icon-button-tap.spec.ts:8 with two touch points, green in main run 52638419902.

| | |
|---|---|
| **Issue** | Review of #458 (2026-12-22): since its tap tooltip, a touch that ends without a click or a cancel (two fingers) leaves the tapping flag set, so that bx-icon-button shows no tooltip on mouse hover until it is pressed again. Same review, a note: a second pen tap does not close the tooltip. Applies once #458 lands. |
| **Reproduce** | On a device with touch and mouse: touch a bx-icon-button with two fingers, lift them, then hover it with the mouse: no tooltip. |
| **Check** | A browser test with two touch points fails first, then passes: hover shows the tooltip after the touch ends; tap, long press and Escape behave as before. The pen case is tested or recorded as accepted. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/icon-button.spec.ts, e2e/icon-button-tap.spec.ts. B-094-T01: icon-button.spec.ts:126 and :143, and e2e/icon-button-tap.spec.ts:8 with two touch points, green in main run 52638419902. 2026-12-22: opened; first step B-094-T01. 2026-12-27: B-094-T01 implemented on branch `coding/b-094-t01-c26b6e0d`. Test: `projects/bricks/components/icon-button.spec.ts` ("a two-finger touch, which sends no click and no cancel…"), seen failing before the fix and passing after it; `e2e/icon-button-tap.spec.ts` does the same with two real touch points and runs in CI only. The flag is cleared when a mouse or pen arrives, not at the touch's end: the mouse events a browser sends after a tap come after that end and would open the tooltip before the click toggles it. Pen, recorded as accepted and tested: a pen hovers, so it works as the mouse does; a second tap leaves the tooltip open, and it closes when the pen leaves.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-095

**board-card: role=toolbar has no arrow keys**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/surfaces/board-card.spec.ts, e2e/board-toolbar.spec.ts. B-095-T01: board-card.spec.ts:231 and e2e/board-toolbar.spec.ts, green in main run 52638419902; no board card is left in ui-baseline.json.

| | |
|---|---|
| **Issue** | Review of #421 (2026-12-22): surfaces/board-card.ts:159 builds its own role=toolbar, but arrow keys, Home and End do not move between its buttons as the toolbar pattern asks; bx-toolbar already does this. |
| **Reproduce** | Catalogue, board surface: focus Add box and press ArrowRight: focus stays. |
| **Check** | The board card uses bx-toolbar (or the role goes, with the reason recorded); a failing browser test first covers ArrowRight, Home and End; the hand-built toolbar count for board-card.ts in docs/ui-baseline.json falls to 0 if #421 has landed. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/surfaces/board-card.spec.ts, e2e/board-toolbar.spec.ts. B-095-T01: board-card.spec.ts:231 and e2e/board-toolbar.spec.ts, green in main run 52638419902; no board card is left in ui-baseline.json. 2026-12-22: opened; first step B-095-T01. 2026-12-27: B-095-T01 implemented on branch coding/b-095-t01-a4e4f4ef: the card's toolbar is a `bx-toolbar`, and the baseline counts no hand-built toolbar in board-card.ts. Test: e2e/board-toolbar.spec.ts (browser, not run yet: CI runs it) and projects/bricks/surfaces/board-card.spec.ts "moves between the toolbar buttons by ArrowRight, Home and End" (failed before the fix, passes with it).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-110

**bx-dialog: a dialog opened again within a frame of its close shuts by itself**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/dialog.spec.ts, e2e/dialog-again.spec.ts. B-110-T01: dialog.spec.ts:93 and e2e/dialog-again.spec.ts, green in main run 52638419902.

| | |
|---|---|
| **Issue** | `bx-dialog` closes the native dialog when `open` turns false. The browser sends the dialog's `close` event about one frame later, and `onClose()` then sets `open` to false without looking whether the dialog was opened again in between. So a dialog reopened within that frame shuts by itself, and `closed` is emitted for it. Seen on 2026-12-22 in the browser test of nerv:F-265-T05, 3 of 3 runs that reopened the dialog in a loop; the event log was: open, close event of the earlier close, closed, a second close event. A person cannot tap that fast; code that chains two dialogs, and tests, can. |
| **Reproduce** | Bind `[open]` to a signal. Set it true, wait for the dialog, set it false, and set it true again right after the native dialog has closed. The dialog appears and shuts within a frame. |
| **Check** | A component test in a real browser closes and reopens the dialog without waiting for a frame: it stays open and `closed` is emitted once. It fails before the fix. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/dialog.spec.ts, e2e/dialog-again.spec.ts. B-110-T01: dialog.spec.ts:93 and e2e/dialog-again.spec.ts, green in main run 52638419902. 2026-12-22: opened. Likely fix: `onClose()` does nothing while the native dialog is open. The focus return for the earlier opener then needs a look too.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-120

**bx-river: the arrow between a queue's batches points down, while the page reads up**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/river-lines.spec.ts, e2e/catalogue.spec.ts. B-120-T01: river-lines.spec.ts:79 and catalogue.spec.ts:5385 hold the arrow at the earlier batch's lower edge; the arrows point up in 𖣂 NERV's docs/design/river-v2/side-by-side-2026-12-27-t07-en-dark-1440.png too.

| | |
|---|---|
| **Issue** | The grey line between a queue's batches (B-105-T01) runs from the earlier batch's bottom edge down to the later one's top edge. NERV's River reads from the bottom up and its arrows go up (NERV docs/design/river-v2.md), so this one points against all the others. The NERV owner said yes on 2026-12-23 to turning it around. |
| **Reproduce** | Open the catalogue's River at a live plan's size, and the what-if river: the arrowheads of the grey lines point down |
| **Check** | Every grey line starts at the later batch's top edge and has its arrowhead at the earlier one's bottom edge, for every queue, with the dependency lines on or off and beside a what-if; still grey, 2 px and straight; the red and amber lines are unchanged, and no other line runs through an arrowhead |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/river-lines.spec.ts, e2e/catalogue.spec.ts. B-120-T01: river-lines.spec.ts:79 and catalogue.spec.ts:5385 hold the arrow at the earlier batch's lower edge; the arrows point up in 𖣂 NERV's docs/design/river-v2/side-by-side-2026-12-27-t07-en-dark-1440.png too. 2026-12-23: opened; first step B-120-T01. 2026-12-23, review of #649 (CHANGES at 2660ec91): with every dependency line on, the coloured lines ran through 6 of the 16 new arrowheads on the live-size plan. They now keep 12 px under a card with an arrowhead; all 30 lines are still drawn. #649 went into #650.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-124

**With forced colours (Windows high contrast) every step card edge looks the same**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: e2e/step-card-edge-forced-colors.spec.ts. B-124-T01: e2e/step-card-edge-forced-colors.spec.ts, green in main run 52638419902.

| | |
|---|---|
| **Issue** | The edge of `bx-step-card` shows an area by colour and pattern. With forced colours (Windows high contrast) all six patterns look the same, so only the card's name says the area. Older than B-122; found by the review of #652 (2026-12-23). |
| **Reproduce** | The catalogue's step card section, "The edge: an area's colour and pattern" (B-122), with `forced-colors: active` emulated |
| **Check** | With forced colours each of the six patterns differs from the others |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: e2e/step-card-edge-forced-colors.spec.ts. B-124-T01: e2e/step-card-edge-forced-colors.spec.ts, green in main run 52638419902. 2026-12-23: opened; first step B-124-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-127

**bx-window-layout: a window narrower than the minimum is pushed out of the area by its left edge**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/window-layout.spec.ts. B-127-T01: window-layout.spec.ts:64-119: windows below the least size stay inside the area and never overlap, on every edge.

| | |
|---|---|
| **Issue** | Seen by the review of NERV #2589: with several windows side by side, each under 320 px wide, dragging the left edge of the first pushes it up to 320 px out of the area while the button is held; at the drop it comes back and overlaps its neighbour. Read in the code, not yet run: `resizeShared` lets a left edge go no further than the window's right edge less `min`; for a window already narrower than `min` at the area's left, that place is below 0. The top edge is worked out the same way. |
| **Reproduce** | In `bx-window-layout`, four windows side by side in an area 1000 px wide (250 px each): drag the left edge of the first. |
| **Check** | No window leaves the area while an edge is dragged, and none overlaps another after the drop, also where windows are below the minimum size. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/window-layout.spec.ts. B-127-T01: window-layout.spec.ts:64-119: windows below the least size stay inside the area and never overlap, on every edge. 2026-12-24: opened; first step B-127-T01, planned. Searched first: no other step here covers it. 2026-12-28: B-127-T01 implemented on branch coding/b-127-t01-191e8ab5 (PR number added by NERV): `resizeShared` keeps `min(min, current size)` per window, so one below the minimum neither shrinks further nor leaves the area. Test commit first; the suite could not run in the job sandbox (`ng` cannot read `~/.angular-config.json`), so CI is the first run. 0 h remain.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### B-132

**bx-combobox: Enter right after typing goes to the list as it was before**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/combobox.spec.ts. B-132-T01: combobox.spec.ts:323 and :334.

| | |
|---|---|
| **Issue** | Found 2026-12-24 by 𖣂 NERV's CI (voidbrain/nerv#2628). The field hands Enter to its listbox, whose options and marked row change only at the next change detection. Enter within that frame does nothing when the old list was empty, and could choose an option of the old list otherwise. |
| **Reproduce** | Type words that match nothing, then a version's name, and press Enter at once with the CPU slowed 20 times: the value does not change (seen in NERV's compare window) |
| **Check** | Enter right after typing always takes the first enabled option for the words typed, without a render between, and never one that no longer matches |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/combobox.spec.ts. B-132-T01: combobox.spec.ts:323 and :334. 2026-12-24: opened; first step B-132-T01. 2026-12-28: B-132-T01 implemented on branch coding/job-b-132-t01-bba94679. The combobox now handles Enter itself, from its own filtered list and active index (`combobox.ts`), instead of the rendered listbox's. The test was committed first (`combobox.spec.ts`, two cases: a match, and no match); the sandbox could not run `ng test` (it cannot read `~/.angular-config.json`), so neither the red run nor the green run was seen here: CI is the first run.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### B-133

**A popover opens past the edge of a narrow screen**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/popover.spec.ts, e2e/popover.spec.ts. B-133-T02: popover.spec.ts:164, and the popover tests of the catalogue in main run 52638419902.

| | |
|---|---|
| **Issue** | bx-popover opens from its parent's start or end edge and never looks at the screen. bx-toolbar-overflow always uses the end edge, so with its button at the start of a 390 px screen the panel is cut off (NERV:B-514, the owner's language select) |
| **Reproduce** | At 390 px open a toolbar's more button that sits at the start edge: the panel starts left of the screen |
| **Check** | The panel and its first control lie whole inside the screen and the nearest clipping container at 390 and 320 px, from either edge, also right to left and after a resize; nothing moves where it already fits |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/popover.spec.ts, e2e/popover.spec.ts. B-133-T02: popover.spec.ts:164, and the popover tests of the catalogue in main run 52638419902. 2026-12-25: opened; first step B-133-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-25 |
| Verification | Pending |
| Reviewed | 2026-12-25 |

</details>

---

### B-136

**The catalogue's first load is over its 500 kB budget again, and the build says nothing that stops it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: tools/components-public-api.test.mjs. B-136-T01: tools/components-public-api.test.mjs:11 refuses a value re-exported by name; the build in main run 52638419902 prints no budget warning, with the first load's limit at 500 kB; B-136-T02: angular.json has the limit at 12 kB with its reason above; the build in main run 52638419902 prints no style budget warning.

| | |
|---|---|
| **Issue** | The production build of the catalogue prints an initial total of 1.02 MB against a warning budget of 500 kB; it was 212.16 kB on 2026-12-21, after B-020-T01. The second build warning is step-card.ts, 10.78 kB of styles over the 10 kB that B-085-T01 set on 2026-12-21. |
| **Reproduce** | npm run build at 5e5151f9: 'bundle initial exceeded maximum budget'. By CI's build logs the total went from 218.26 kB (a97bcd61) to 930.43 kB with #640 (1811f1f6), the merge that added a named re-export of bx-dock to projects/bricks/components/public-api.ts. A named re-export there kept every component of the entry point in the first load before (B-020). B-106-T06 (7d181f62) added a second one, of river-needs. Measured on a copy of 5e5151f9 with both written as export *: 228.68 kB. |
| **Check** | npm run build prints no budget warning, and a test fails when public-api.ts gets a named re-export of values |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: tools/components-public-api.test.mjs. B-136-T01: tools/components-public-api.test.mjs:11 refuses a value re-exported by name; the build in main run 52638419902 prints no budget warning, with the first load's limit at 500 kB; B-136-T02: angular.json has the limit at 12 kB with its reason above; the build in main run 52638419902 prints no style budget warning. 2026-12-28: opened; first step B-136-T01. 2026-12-28: B-136-T01 implemented on branch coding/job-b-136-t01-4e97dbe9: tools/components-public-api.test.mjs fails on a named value re-export in components/public-api.ts (first commit, failing on river-needs and dock), then both became `export *`. The build budget was not run in the job sandbox (ng cannot load its config); the PR's CI build shows it.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### B-137

**bx-window-layout: another pointer moves or ends a drag, and a cancelled drag is kept**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/window-layout-pointers.spec.ts. B-137-T01: window-layout-pointers.spec.ts:56-99: another pointer changes nothing, a cancel puts the window back, a lift commits.

| | |
|---|---|
| **Issue** | While a window is dragged or resized, any pointer's move or lift on the page counts: a second finger or a mouse takes the window to its own place. A drag that the browser cancels is kept where the cancel event says, which can be the area's corner. |
| **Reproduce** | Probe on 5e5151f9 (area 1000 x 600, window at 0.1, 0.1): pointer 1 presses the title at 200,100 and moves to 210,100; pointer 2 lifts at 600,300: the layout is committed at 0.5, 0.433. Pointer 1 presses again and is cancelled at 0,0: the window is committed at 0, 0. dragTo and endDrag (window-layout.ts) are on the document and never compare pointerId; bx-dock, bx-gantt, bx-river and bx-board-card do. |
| **Check** | Another pointer changes nothing during a drag; a cancelled drag puts the window back where it was; a lifted one still commits |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/window-layout-pointers.spec.ts. B-137-T01: window-layout-pointers.spec.ts:56-99: another pointer changes nothing, a cancel puts the window back, a lift commits. 2026-12-28: opened; first step B-137-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### B-139

**The browser plan of a PR is made by the PR's own copy of the planner**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: tools/browser-plan.test.mjs. B-139-T01: tools/browser-plan.test.mjs:133.

| | |
|---|---|
| **Issue** | In CI the records-only decision of the verify job runs main's copy of its planner, so a change to the planner cannot skip its own tests. The plan job, which decides whether the browser jobs run, uses the copy in the PR. |
| **Reproduce** | Read .github/workflows/ci.yml: the plan job runs node tools/browser-plan.mjs from the checkout; the verify job runs git show origin/main:tools/verification.mjs. Read, not seen to fail. |
| **Check** | On a PR the plan job runs main's copy, a test of the workflow says so, and a doubt still runs every browser job |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: tools/browser-plan.test.mjs. B-139-T01: tools/browser-plan.test.mjs:133. 2026-12-28: opened; first step B-139-T01. 2026-12-28: B-139-T01 implemented on branch coding/b-139-t01-0678dd79, failing test first. On a pull request the plan job runs main's copy of the planner; when that copy is missing or fails, every browser job runs. A push still runs the copy it checked out. Test: tools/browser-plan.test.mjs, "a pull request is planned by main's copy of the planner, and runs everything without its answer". Nothing is left to check.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### B-142

**A card inside a filled card becomes a scroll area no key can reach**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: e2e/card-fill-nested.spec.ts. B-142-T01: e2e/card-fill-nested.spec.ts, green in main run 52638419902.

| | |
|---|---|
| **Issue** | `bx-card`'s `fill` rules name `.bx-card`, `.bx-card-body` and `.bx-card-grow` anywhere below the filled card, so they reach the cards inside it too. Each inner body gets `overflow: auto` and may shrink under its content: a scroll area with nothing in it that takes the focus, so no key can reach it. Found by CI's axe run on 𖣂 NERV#2927 (2026-12-28), on the River's plan cards inside the Workshop's filled card. |
| **Reproduce** | Put a `bx-card` with a heading inside a `bx-card` with `fill`: the inner body's computed `overflow` is `auto`; outside it is `visible`. |
| **Check** | A card inside a filled card has the same layout and height as outside one, in every theme, with and without `flow` on the outer card; the filled card's own body still scrolls. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: e2e/card-fill-nested.spec.ts. B-142-T01: e2e/card-fill-nested.spec.ts, green in main run 52638419902. 2026-12-28: opened; first step B-142-T01. NERV undoes the rule for its Workshop in `web/src/styles.css` ("Bricks' `fill` reaches the cards inside a filled card too"); that undo goes when NERV pins a build with this fix. `compact`, `quiet` and `stretch` name their parts the same way; they change only looks or room in an inner card, and changing them would change pages that have such cards, so they stay.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### F-009

**FPVBuddy adoption: what bricks ships for FPVBuddy**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-009-T02: docs/adoption/fpvbuddy.md names 0.41.0 and Angular 22; F-009-T06: docs/STYLE-GUIDE.md and e2e/button-block.spec.ts:32, green in main run 52638419902.

| | |
|---|---|
| **Issue** | FPVBuddy is on Angular 21; bricks' peer range is Angular ^22.3.0, so FPVBuddy installs bricks only after its own Angular 21 → 22 upgrade (FPVBuddy's backlog). bricks does not wait on it: the inventory and the note can be ready first. This record owns bricks' side only. |
| **Reproduce** | FPVBuddy has its own styles and components on Angular 21. |
| **Check** | An inventory of FPVBuddy's UI mapped to bricks; a migration note stating the Angular 22 prerequisite, in a released version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-009-T02: docs/adoption/fpvbuddy.md names 0.41.0 and Angular 22; F-009-T06: docs/STYLE-GUIDE.md and e2e/button-block.spec.ts:32, green in main run 52638419902. 2026-12-28: F-009-T02 implemented on branch `coding/f-009-t02-5da16213` (queue Q-05 batch 6, [#757](https://github.com/voidbrain/bricks/pull/757)): [docs/adoption/fpvbuddy.md](../adoption/fpvbuddy.md) states the Angular 22 prerequisite (met by fpvbuddy:F-007-T03) and maps G1, G3 and the block button to published parts, in 0.41.0 (changelog 2026-12-23; nav bar and display font since 0.36.0). npm has 0.41.0 since 2026-12-23, which closes the record's "in a released version". Review of #757 the same day: the peer range has no `@angular/compiler`, and the theme part now says how FPVBuddy's own theme is applied (`applyThemeChoice` takes only bricks' themes). 2026-12-26: F-009-T06 implemented on branch `coding/f-009-t06-9b82ec39` (queue Q-03 batch 38, PR to follow): the style guide's `bx-button` entry says that one `display: none` class or `hidden` does not hide a block button, and that `@if`, a hidden wrapper or `!important` does. `e2e/button-block.spec.ts` checks the CSS cases in the browser; it was not run in the job (browser tests run in CI only), so that check waits on the PR's CI. 2026-12-22: F-009-T03 in [#526](https://github.com/voidbrain/bricks/pull/526) joined to main 0.40.0: the sample moved to the catalogue's own button section, and `e2e/button-block.spec.ts` measures the drawn widths (a unit test has no layout) with axe on the sample in every theme. 2026-12-19: F-009-T03 implemented on branch `queue/q3-b17` (queue Q-03 batch 17, now [#526](https://github.com/voidbrain/bricks/pull/526)): `bx-button` `block` input (boolean attribute) reflects `data-block` on the host, which is then `display: block` with its button at 100% inline size; spec `button-block.spec.ts` committed failing first, catalogue sample (`block-buttons`), style guide line and changelog fragment. `check:fast` passed (typecheck covers the spec). Not run in the job: `npm test`, `npm run build` and `npm run test:browser` (the Angular CLI cannot read `~/.angular-config.json` in the job sandbox; browser tests run in CI), so the spec's pass and axe in every theme wait on the PR's CI. Not released: a release waits for the owner's OK. 2026-12-16: F-009-T05 implemented on branch `queue/qb7-1216` (queue QB7, PR to follow): `--bx-font-display` in every theme and `SEMANTIC_TOKENS`, used by `bx-card` titles and `bx-dialog` headings (the library has no page title); checks committed failing first (token list; browser: same family as the theme until set, in every theme). Assumption, cheap to undo: each theme sets it to its own `--bx-font` rather than `--bx-font-sans`, so eva and simple keep their mono headings ("unset keeps today's look"). Not released: a release waits for the owner's OK. 2026-12-16: F-009-T04 implemented on branch `queue/qb7-1216` (queue QB7, PR to follow): `bx-nav-bar` with `NavBarItem` and `navigate`, router-agnostic (the library takes no `@angular/router` dependency); spec committed first, a catalogue sample in English and Italian, browser test with axe in every theme and at 320 px, style guide line and changelog fragment. Not released: a release waits for the owner's OK. 2026-12-16: F-009-T04 (bx-nav-bar, a bottom route bar) and F-009-T05 (a display font token) recorded by FPVBuddy:F-008-T06 (queue QB3): the two generic pieces FPVBuddy still keeps local, checked against 0.34.1 (its filter toggles are covered by bx-toggle and bx-filter-chip; the block button is F-009-T03). 2026-12-14: F-009-T03 recorded: a block (full-width) bx-button, found by FPVBuddy:F-008-T03 when its vision panel moved to bx-button. 2026-12-06 (closing sweep): F-009-T01 (#136, CI run 47646040019) closed: merged on green CI, every acceptance check automated, no failing CI run since. 2026-12-06: F-009-T01 implemented in #136 (Antigravity queue): [FPVBuddy UI inventory](../inventories/2026-12-06-fpvbuddy-ui.md) written read-only against FPVBuddy `7d8c38d` and bricks `07aa708` (`v0.12.0`), mapping tokens and components to bricks exports and `F-003` steps, with gaps G1 (bottom nav bar), G2 (toggle/chip `FilterKind` in `BxFilterBar`) and G3 (optional display font token). FPVBuddy is already on Angular 22 (`fpvbuddy:F-007-T03`). Next: F-009-T02. 2026-11-25: step plan adopted with the record (owner-approved project setup, `workItems.featurePlans`): F-009-T01, F-009-T02.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-025

**Every theme in light and dark, and an Auto mode that follows the device**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-025-T03: 0.41.0 carries light, dark and Auto for every theme (changelog; themes.spec.ts:176), and nerv:F-178-T05 is closed. Hobo's half is dropped from this step: docs/backlog/ownership.md says a record never waits for a project that uses Bricks, and Hobo's part is hobo:F-010-T02.

| | |
|---|---|
| **Issue** | NERV owner 2026-12-04: "bricks has no dark mode? should.". Today simple and eva have light and dark (variant themes); base is light only, plain dark only, and no theme follows the device's setting (no prefers-color-scheme). |
| **Reproduce** | projects/bricks/themes/themes.ts: VARIANT_THEMES = simple, eva; base.css has no dark values; plain.css no light. |
| **Check** | F-025-T01 and T02 tests; the catalogue in both modes; NERV offers Auto after nerv:F-178-T05. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-025-T03: 0.41.0 carries light, dark and Auto for every theme (changelog; themes.spec.ts:176), and nerv:F-178-T05 is closed. Hobo's half is dropped from this step: docs/backlog/ownership.md says a record never waits for a project that uses Bricks, and Hobo's part is hobo:F-010-T02. 2026-12-15: F-025-T03 implemented on branch `queue/bo-1215` (queue BO, [#425](https://github.com/voidbrain/bricks/pull/425)): the release already exists: light and dark for every theme in 0.13.0 (tag v0.13.0) and Auto in 0.14.0 (tag v0.14.0), each with its changelog entry; NERV (nerv:F-178-T05) and Hobo adopt it in their own backlogs. 2026-12-06: F-025-T02 implemented in #145 (Antigravity queue): `applyThemeChoice` takes `mode: 'auto'` (default for new choices), follows `prefers-color-scheme` and live changes while open, and detaches on explicit `light`/`dark` or `stopAutoTheme`. Next: F-025-T03 (release). 2026-12-06 (closing sweep): F-025-T01 (#135, CI run 47644969491) closed: merged on green CI, every acceptance check automated, no failing CI run since. 2026-12-06: F-025-T01 implemented in #135 (Antigravity queue): `base` gains dark mode and `plain` gains light mode with every semantic token defined in both modes; both join `VARIANT_THEMES` and pass the browser suite's axe, contrast and token checks across all 40 combinations. Next: F-025-T02. 2026-12-04: recorded from the NERV owner's chat. Next: F-025-T01. PR / evidence: Recorded in [#91](https://github.com/voidbrain/bricks/pull/91)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-04 |
| Verification | Pending |
| Reviewed | 2026-12-04 |

</details>

---

### F-037

**A browser terminal and windows with magnetic borders, for NERV's Coding page**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-037-T03: terminal.spec.ts:240-295 and e2e/terminal-scroll.spec.ts, green in main run 52638419902; the owner's own try in NERV is NERV:B-647-T05.

| | |
|---|---|
| **Issue** | 2026-12-09, from 𖣂 NERV F-174-T01 (web terminals design, `docs/decisions/web-terminals.md`, proposed): NERV's Coding page needs terminal windows that move, resize and snap to each other and the page edges (the owner's "windows with magnetic borders", the herdr port). Bricks has neither a terminal view nor a window layout; NERV builds UI pieces in Bricks first. |
| **Reproduce** | No `bx-terminal` or window layout component in `projects/bricks/components/`. |
| **Check** | `F-037-T01`: `bx-terminal`, a themed terminal view (bytes in, keystrokes and resize out; no socket inside). `F-037-T02`: `bx-window-layout`, free windows with snap, shared-edge resize, presets, keyboard moves and a layout in and out. Each in the catalogue in every theme, axe clean, 320 px; a minor release after the owner's OK. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-037-T03: terminal.spec.ts:240-295 and e2e/terminal-scroll.spec.ts, green in main run 52638419902; the owner's own try in NERV is NERV:B-647-T05. 2026-12-09: recorded from 𖣂 NERV F-174-T01 (Queue B); NERV's F-174-T02 and F-174-T03 wait on these after the owner approves the design. F-037-T01 and F-037-T02 are independent. 2026-12-14: a NERV API job for F-037-T01 (coding-f-037-t01-13f077db) left no code: `bx-terminal` needs a new terminal-emulator npm dependency, which a job cannot install; the step needs an agent session (dependency added with its licence and CHANGELOG line, ANSI palette tokens in every theme, catalogue sample). PR / evidence: Recorded in [#189](https://github.com/voidbrain/bricks/pull/189)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-042

**Project colours for nine projects: a ninth chart tone, and a tone on the data table's icon cell**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-042-T03: the icons on the axis take --bx-chart-fg (since 51bcbe19), and catalogue.spec.ts:11113-11149 asks for that colour and its contrast on every icon in every theme, dark too; green in main run 52638419902.

| | |
|---|---|
| **Issue** | 𖣂 NERV:B-271 (owner 2026-12-08: "treemap not using shared colors") gives each of the solution's nine projects a fixed colour from one table. `CHART_TONES` has eight tones apart from `accent`, which follows the theme's accent and so repeats a project colour, so the ninth project (🧱 Bricks itself, NERV's `--eva03`) has no chart tone and the charts colour it by its place. NERV's Projects compared table (`bx-data-table`) shows a project as an icon cell, which takes no tone, so the table cannot show the project's colour. |
| **Reproduce** | `CHART_TONES` lists accent, green, orange, blue, violet, info, ok, warn, danger; a `TableCell` of kind `icon` has no `tone`. |
| **Check** | `F-042-T01`: a neutral chart tone (`neutral`, a new `--bx-series-neutral` token in every theme, light and dark, distinct from the other tones and 3:1 on chart surfaces). `F-042-T02`: an icon cell takes an optional `ChartTone`, drawn as a swatch before the icon, `aria-hidden`, the name kept in words. Failing tests first; catalogue; axe; CHANGELOG. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-042-T03: the icons on the axis take --bx-chart-fg (since 51bcbe19), and catalogue.spec.ts:11113-11149 asks for that colour and its contrast on every icon in every theme, dark too; green in main run 52638419902. 2026-12-15: F-042-T02 implemented in [#440](https://github.com/voidbrain/bricks/pull/440) on branch queue/q2-1215 (Queue Q2): an icon cell takes an optional chart tone, a swatch before the icon; no release yet. 2026-12-15: F-042-T01 implemented in [#414](https://github.com/voidbrain/bricks/pull/414) (Queue BL): a neutral chart tone and --bx-series-neutral; no release yet. 2026-12-10: opened by 𖣂 NERV's Queue B from NERV:B-271-T01; first step F-042-T01. PR / evidence: Recorded in [#252](https://github.com/voidbrain/bricks/pull/252) from 𖣂 NERV:B-271-T01, 2026-12-10

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### F-053

**Blueprint theme: paper, report layout, typewriter type and technical-drawing lines, light and dark**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-053-T02: e2e/blueprint-pages.spec.ts, green in main run 52638419902; released in 0.41.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~21:45 in chat, for 🏗️ Blueprints: 'blueprint style like paper, report, typewriter, technical drawings'. Bricks has base, plain, eva and simple themes; none looks like a drawing sheet or a typed report, and a look is a Bricks theme (Bricks first), never a Blueprints-only style. |
| **Reproduce** | Open the catalogue's theme switcher: base, plain, eva and simple only; no paper, typewriter or drawing-line look |
| **Check** | data-bx-theme='blueprint' in light (paper: off-white sheet, dark ink, faint grid) and dark (blueprint blue: deep blue sheet, white and cyan lines) with Auto; typewriter type (a self-hosted open-licence font in docs/licences.json, a monospace fallback); report layout (title block, numbered sections, ruled tables) and technical-drawing lines and dimension marks as theme styles on existing parts; WCAG AA (4.5:1 text, 3:1 UI parts), axe clean in both modes; catalogue pages in the theme; style guide Themes section and CHANGELOG; published in a release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-053-T02: e2e/blueprint-pages.spec.ts, green in main run 52638419902; released in 0.41.0. 2026-12-13: opened; first step F-053-T01. 2026-12-14: F-053-T01 implemented in the Bricks queue's batch 5: tokens in both modes, Special Elite self-hosted (Apache-2.0, recorded under `bundled` in docs/licences.json), the grid, square corners, the catalogue section and the switcher. The report layout, drawing lines and dimension marks that T01's acceptance also lists are F-053-T02's own step; the release waits for the owner's ok. 2026-12-22: F-053-T02 implemented in Bricks queue batch 258 (branch queue/q1-b258, PR number recorded when NERV opens it): theme styles in `blueprint.css` for `bx-title-block`, `bx-report` with `bx-report-heading`, ruled tables, `bx-drawing` and `bx-dimension`, the catalogue's "Blueprint pages" section in every theme, the style guide's Themes row and a changelog fragment. Checked: `check:fast` passes but for `tools/browser-plan.test.mjs`, which cannot run `git init` in the job sandbox. Not checked here: axe and the 3:1 line contrast in the browser (CI's browser jobs), a screenshot of the pages, and the release that 🏗️ Blueprints adopts; the step stays open for those. 2026-12-22, after the review of #624: the title block's cells fill each row, so its ruling colour shows only as hairlines; the dimension line breaks only behind its measure; the section number has an empty alternative text, so a heading keeps its own name. Browser test: e2e/blueprint-pages.spec.ts, in both modes at 1440, 700 and 390 px with axe. 2026-12-22, second review of #624: a measure longer than its line stays on one line and ends in an ellipsis, and "120 mm" reads the same on a right-to-left page.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-067

**Editable table with paste and Markdown editor for 🏗️ Blueprints' BOM page**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-067-T03: v0.35.0 is on npm and its public API exports bx-edit-table and bx-markdown-editor; F-067-T05: edit-table.spec.ts:323-497 and the edit-table browser tests, green in main run 52638419902.

| | |
|---|---|
| **Issue** | 🏗️ Blueprints:F-004-T01 needs an Angular page that edits BOM rows (part, quantity, supplier, link, owned), takes a pasted spreadsheet and writes notes in Markdown. Bricks has a data table (F-003-T06) but no editable table with paste, and no Markdown editor. Bricks first: these parts are built here. |
| **Reproduce** | The catalogue has no table whose cells are edited in place or that takes pasted rows, and no Markdown editor. |
| **Check** | `F-067-T01` editable table with paste and `F-067-T02` Markdown editor, each with tests and axe, in a released version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-067-T03: v0.35.0 is on npm and its public API exports bx-edit-table and bx-markdown-editor; F-067-T05: edit-table.spec.ts:323-497 and the edit-table browser tests, green in main run 52638419902. 2026-12-14: opened from blueprints:F-004-T01, whose NERV API job left no code because these parts, an Angular app on @voidbrain/bricks and an approved 🗿 Clay mock were missing. Two planned steps; nothing started. 2026-12-15: F-067-T01 implemented as `bx-edit-table` (components) on branch queue/bu-1215 (queue BU): typed columns, rows added, edited in place and removed, tab-separated paste with each bad cell named by row and column, Up, Down and Enter between rows; unit and browser tests with axe in every theme, light and dark, passed locally. A part of its own, not an extension of the read-only `bx-data-table` pattern (F-003-T06), whose sortable display cells do not edit; it draws on that table's tokens. 2026-12-15: F-067-T02 implemented as `bx-markdown-editor` (components) on branch queue/bu-1215 (queue BU): a `bx-form-field` text area and a named Preview region rendered by Bricks' own `parseMarkdown` (headings, paragraphs, lists, fenced code, bold, italic, code, http, https and mailto links) through the template, never as HTML, so raw HTML shows as typed; no new npm dependency. Unit and browser tests with axe in every theme, light and dark, and at 320 px. 2026-12-15: #432 security review (no XSS found) applied in #432, failing tests first: Markdown inline links bounded so unmatched `[` or `[a](` stay linear (50k characters under 50 ms; no preview debounce needed), `_` italics only at word edges, an unclosed fence read as text; number cells keep native Up and Down; a typed non-http link never reaches `rows` (`isLink` exported); blank pasted lines skipped, only plain decimals as numbers, at most 1,000 rows per paste with the rest named. 2026-12-15: #432 re-check applied, failing tests first: the unclosed-fence check searches forward from the fence (was a scan from the start per fence, 0.7 to 1.1 s on 50k fence lines), timing bound 250 ms for a loaded CI runner; a pasted number shaped like 1,000 or 12.345 is refused as ambiguous, 1,5 and 1.5 stay decimals. PR / evidence: Opened from blueprints:F-004-T01, 2026-12-14; its PR is named in the steps; F-067-T01 and F-067-T02 [#432](https://github.com/voidbrain/bricks/pull/432) (implemented, branch queue/bu-1215) 2026-12-22: F-067-T04 added, column widths by type, found by blueprints:F-004-T01 (voidbrain/Blueprints#100); nothing started. 2026-12-22: F-067-T04 built on branch feat/f-067-t04-column-widths, browser test committed failing first: widths follow the column type, nothing to set. Open: the `bx-edit-table` line of docs/STYLE-GUIDE.md, once F-033-T44 releases that file; the step stays ready until then. 2026-12-22: F-067-T04's docs/STYLE-GUIDE.md line is in (F-033-T44 released the file with #618); implemented, waits for its PR's checks.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-078

**bx-sortable-list: a trailing-actions slot on each row**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-078-T01: sortable-list.spec.ts:369-405 and catalogue.spec.ts:11271, axe in every theme; the style guide and the changelog of 0.41.0 name it.

| | |
|---|---|
| **Issue** | 🗺️ Hobo:F-027-T02 (Queue BN, 2026-12-15) puts its own buttons (edit, remove) at the end of each row of a sortable list; bx-sortable-list rows take a label only. |
| **Reproduce** | Render a bx-sortable-list: there is no place for a host's controls at the end of a row. |
| **Check** | Each row can carry the host's trailing actions (a projected template with the row's item), outside the drag handle, keyboard reachable without moving the row, named for screen readers; catalogue demo; unit and browser tests with axe in every theme; style guide and changelog |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-078-T01: sortable-list.spec.ts:369-405 and catalogue.spec.ts:11271, axe in every theme; the style guide and the changelog of 0.41.0 name it. 2026-12-28: F-078-T01 implemented, found already on main (checked on the job branch of 2026-12-28): the trailing-actions slot is F-007-T04, `bxSortableActions` on bx-sortable-list (#423, released in 0.36.0), opened for the same Hobo demand (Hobo:F-027-T02). The code and `sortable-list.spec.ts` agree: a projected template with the row's item and index renders after the move buttons, outside the drag handle; a click on an action neither grabs nor emits; focus leaving a grabbed handle for an action cancels the grab. F-007-T04's record names the catalogue sample, the browser test with axe in every theme, the style guide line and the changelog fragment. The accessible name of each action is the host's own button text. Nothing was changed in code. 2026-12-15: opened; first step F-078-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-079

**App header: navigation links**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-079-T01: app-header.spec.ts and catalogue.spec.ts (F-064-T02: links by Tab and Enter, aria-current, 320 px, axe in every theme); docs/adoption/app-shell.md, the shell document of F-064, names it.

| | |
|---|---|
| **Issue** | 🗺️ Hobo:F-027-T02 (Queue BN, 2026-12-15) needs its section links in the app header; the Bricks header has no navigation. F-064 (the documented app shell) owns the header a new project starts from, so this builds on it: check F-064 first. |
| **Reproduce** | Start from the Bricks app shell and add section links to the header: there is no navigation part for them. |
| **Check** | The app header takes navigation links (label, link, the current one marked with aria-current and not by colour alone), wraps or folds on a phone, keyboard reachable; F-064's shell document names it; catalogue demo; unit and browser tests with axe in every theme; style guide and changelog |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-079-T01: app-header.spec.ts and catalogue.spec.ts (F-064-T02: links by Tab and Enter, aria-current, 320 px, axe in every theme); docs/adoption/app-shell.md, the shell document of F-064, names it. 2026-12-15: opened; first step F-079-T01. 2026-12-28: F-079-T01 implemented on branch `coding/f-079-t01-28405c48`. F-064-T02 (#423, released in 0.36.0) had already built the header part of the Check: `bx-app-header` with its links, `aria-current` with bold and a thicker underline, wrapping at 320 px, keyboard, catalogue demo, unit and browser tests with axe in every theme, style guide and changelog. The missing part was the shell document: `docs/adoption/app-shell.md` now names `bx-app-header` and its start example uses it with navigation links; `tools/app-shell.test.mjs` fails without that. The example passed Angular's strict template check in a temporary spec, but was not rendered: unit tests do not start in the job's sandbox. Left to check: render the start example once, in light and dark and at 320 px.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-080

**Board surface: an image item, in board format version 2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-080-T02: board-card.spec.ts:809-885 and e2e/board-image.spec.ts:65, green in main run 52638419902.

| | |
|---|---|
| **Issue** | 🗿 Clay:F-002-T07 (Queue BN, 2026-12-15) places pictures on its board; the board surface has boxes, notes, groups and arrows, no image. Owner decision 2026-12-15: "a", board format version 2, so the image item goes into the version-2 board contract. F-043-T03 (Queue BA, branch queue/ba-1215) writes that version 2 for pads, wires and tones: this step builds on it and never writes a second version 2. |
| **Reproduce** | Give the board surface an image: the version-1 schema refuses it (`additionalProperties: false`). |
| **Check** | An image item (source, alt text, position and size) in the version-2 board schema written by F-043-T03, validated, added and removed by the board operations, drawn with its alt text and moved by keyboard; version 1 unchanged; catalogue demo; unit and browser tests with axe in every theme; style guide and changelog |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-080-T02: board-card.spec.ts:809-885 and e2e/board-image.spec.ts:65, green in main run 52638419902. 2026-12-22: 2026-12-22: F-080-T01 implemented on branch queue/q1-b261 (queue Q-01, batch 261; PR to follow). Reading of "the version-2 board written by F-043-T03": F-043-T03 did not write a version 2 (the owner made the wiring board its own component, bx-wiring-board, on 2026-12-15), so the image item goes into main's board version 2 of F-054 (`nerv-board-card`, `version: 2`), as the owner's "a" (board format version 2) asked; version 1 and the wiring board refuse it. Item kind `image` with `src` (the image-URL pattern of the image-choice card; `imageUrlPattern` input on `bx-board-card` and `bx-surface`) and `alt` (1 to 200 characters, the accessible name); add, move and resize work as for any item; a new version 2 operation `remove` takes an image (only an image) out with its links, because the board had no remove at all. `bx-board-card` draws it named "Image: <alt>"; no Add image in the toolbar (a source comes from the host). Catalogue: a photo on the Diagram board sample, so the axe run in every theme covers it. Specs in board-card.spec.ts, changelog fragment, style-guide row. Not run here (the sandbox blocks Angular's config and a git init under the worktree): the unit and browser suites are left to CI; format, lint, typecheck, backlog, rules and changelog checks passed. 2026-12-22, after the review of #623: the field is `imageUrl`, because `src` is on the list of keys no surface may hold and every board with a picture was refused; it goes through B-101's one check, and the JSON schema has the pattern. The Connections list tells a picture by its alt text, Enter opens no label editor on it, and the sample's photo stands beside the Garden card. Browser test: e2e/board-image.spec.ts. 2026-12-15: opened; first step F-080-T01. 2026-12-22, from the review of #623: the `label` operation refuses a picture, whose name is its alt text. A picture could only be removed by the operation, not by the owner on the board: F-080-T02 (no step for it in Bricks' or 🗿 Clay's records).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-082

**Board: a freehand pen layer (pointer and pen strokes, undo, erase)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-082-T01: board-ink.spec.ts:41-245 and e2e/board-pen.spec.ts:8 (every theme, light and dark, axe), green in main run 52638419902.

| | |
|---|---|
| **Issue** | 2026-12-15: 🗿 Clay F-002-T03 (freehand drawing: a rough rectangle snaps to a box; voidbrain/Clay#35) was skipped because the board surface (nerv-board-card, F-021-T07, F-054) has no freehand pen. F-054-T05 (ellipse, line, lasso selection) and F-056-T02 (bx-tool-palette) are close but neither draws a stroke. Bricks first: Clay needs the pen here, not a Clay-only part. Consumer: 🗿 Clay F-002-T03. |
| **Reproduce** | In the catalogue board demo, press a pointer or pen on the board and drag: nothing is drawn; no pen tool, stroke item, undo or eraser exists |
| **Check** | A pen tool on the board surface draws freehand strokes with a pointer, touch or pen (pressure optional); undo of the last stroke and an eraser that removes the strokes it touches; the pen and eraser reachable by keyboard (a tool shortcut and a focusable control, as in bx-tool-palette); strokes serialised in the board format (a stroke item with its points, in the board version 2 schema and its validated operations, so a host such as Clay reads them back); unit and browser tests, axe clean in every theme, light and dark; catalogue demo |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-082-T01: board-ink.spec.ts:41-245 and e2e/board-pen.spec.ts:8 (every theme, light and dark, axe), green in main run 52638419902. 2026-12-15: opened in [#431](https://github.com/voidbrain/bricks/pull/431); first step F-082-T01. Relates to F-054-T05 (shapes and lasso, no strokes) and F-056-T02 (tool palette, no pen): not a repeat of either. Depends on F-054-T01 (board version 2 schema). Consumer: 🗿 Clay F-002-T03.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-086

**The batch band shows a second line the host fills, with an optional link**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-086-T01: e2e/batch-band-more.spec.ts:8 (every layout theme, 1440 and 390 px, axe) and its unit spec, green in main run 52638419902.

| | |
|---|---|
| **Issue** | Asked by 𖣂 NERV:F-238-T02 (NERV#1885, owner 2026-12-17: 'Finished while PRs wait to merge? what is their situation? how many checks done/to do?'): bx-batch-band has one note line cut with an ellipsis and no link, so NERV squeezes 'Steps finished · 1 waiting for review · 1 checks 9/14 ⏳ · Train #78' onto it, truncated at 390 px. |
| **Reproduce** | bx-batch-band with a long note at 390 px: the note is cut and has no link. |
| **Check** | A failing spec first: an optional second line of host words that wraps (no ellipsis) and an optional link (label, href or an emitted event, new-tab notice for screen readers), en and it, at 390 and 1440 px, axe clean; the one-line note is unchanged when the second line is absent |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-086-T01: e2e/batch-band-more.spec.ts:8 (every layout theme, 1440 and 390 px, axe) and its unit spec, green in main run 52638419902. 2026-12-28: 2026-12-28: F-086-T01 implemented on branch coding/f-086-t01-fe5605c3 (Q-03, batch 64), failing tests first. A batch takes noteMore, a second line that wraps under its note, and noteLink (label, optional href): with an address a link that opens a new tab and says so, without one a button that emits noteLinkOpen; bx-river passes both on. Assumption, cheap to undo: both show only where the note does (not zoomed out, and on a stacked band only with stackedNote). The unit tests ran in the job. e2e/batch-band-more.spec.ts (wrap, link, 24 px target, axe, at 390 and 1440 px in the layout themes) has not run yet: the PR's CI is its first run, and nobody has looked at the drawn line. Remaining: that CI run, a look at the catalogue's Batch band section, and the release that carries it to NERV:F-238-T02. 2026-12-17: opened; first step F-086-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### F-087

**Next build: every merge to main attaches a packed tarball to a GitHub prerelease, so consumers adopt the same hour**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-087-T02: docs/agents/releases.md:16 holds the rule.

| | |
|---|---|
| **Issue** | Owner 2026-12-18 in chat ("ok both"). Every Bricks-first change waits through 4-5 hops before a consumer has it: the Bricks PR and its merge train, a release PR, the owner's npm environment approval (F-004-T05), a NERV adoption PR (e.g. 𖣂 NERV:F-181-T48), then the NERV PR that uses it. release.yml (F-004-T04, closed) runs only on a pushed vX.Y.Z tag and publishes to npm. Related, not duplicates: F-004 (release workflow, closed 2026-12-11), B-030 (publish retry on Rekor 5xx), F-006 (what Bricks ships for NERV). |
| **Reproduce** | Merge a component change to main: no installable build of it exists until a vX.Y.Z tag is pushed, the release run's publish job is approved by the owner and npm has it; gh release list -R voidbrain/bricks shows only v* releases. |
| **Check** | F-087-T01: every push to main builds and packs the library and attaches the tarball to a GitHub prerelease tagged next-<shortsha>; nothing is published to npm and no job uses the npm environment or id-token: write, so no owner approval; old next-* prereleases are pruned keeping the last 10; a test (like tools/release-workflow.test.mjs) or a dry-run check of the workflow fails first. Consumed by 𖣂 NERV:F-178-T18. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-087-T02: docs/agents/releases.md:16 holds the rule. 2026-12-18: opened in #511 (records) from the owner's "ok both" in chat; first step F-087-T01. Searched first: F-004 (release workflow, closed and archived, so a new record), B-030, F-006, F-062; 🦺 Harness, 𖣂 NERV and 🚦 Coordinator have no next-build record. 2026-12-19: F-087-T01 implemented (queue Q-03 batch 14, branch queue/q3-b14, PR #525): tools/next-build-workflow.test.mjs committed first and failing (8 of 9 tests, the workflow missing), then .github/workflows/next-build.yml: on push to main, a build job (contents: read) builds and packs, a release job (the only contents: write, no checkout, no npm environment, no id-token, no token) creates the prerelease next-<shortsha> (--prerelease --latest=false, tarball attached; a rerun replaces the tarball) and deletes next-<7 hex> prereleases and tags beyond the newest 10. The areas.md consumer note moved to F-087-T02 (2026-12-19): areas.md is a maintenance input and the receipt needs a timed sample from the last 7 days. Not run: the workflow itself (it needs a push to main and GitHub's token); the first merge to main is its first run, and the check is `gh release list -R voidbrain/bricks` showing the next-<shortsha> prerelease. 2026-12-19 (review of #525): pruning lists only prereleases (`isPrerelease`), so a full release tagged next-<shortsha> is never deleted; the build checks dist/bricks/package.json is @voidbrain/bricks and not private before packing, as release.yml does; tests in tools/next-build-workflow.test.mjs committed failing first. Runs are serialised (concurrency next-build): GitHub keeps one running and one pending run and cancels the pending one when a newer push queues, so in a burst of three or more merges the middle ones get no next build; "every push" means every surviving run, and the latest merge always gets one.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### F-089

**bx-proposal-card shows a line diff itself and can refuse one answer with its reason**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-089-T01: proposal-card.spec.ts:194-316 (the lines that differ from two texts, an answer that is not possible, one answer per surface) and catalogue.spec.ts:9876-9899.

| | |
|---|---|
| **Issue** | Asked 2026-12-22 by 🗿 Clay from the review of voidbrain/Clay#69. The card (F-021-T04, closed) takes ready-made diff lines, at most 200, so each host works out the changed lines itself, and it cannot say that one answer is not possible. Clay has a working version: projects/clay/src/spec/diff.ts and projects/clay/src/prompt/agent-prompt.ts on its branch feat/f-004-t03-agent-prompt. Searched the same day: no open step covers it; B-026 and F-036-T01 only name the card, and bx-code-view (F-006-T11) has a Monaco diff. |
| **Reproduce** | Give bx-proposal-card two versions of a text: it has no input for them. Try to disable only Approve with a reason: it has no input for that either. |
| **Check** | Tests committed failing first: (1) the host gives the text before and after and the card shows the changed lines with a few around them; a line over 500 characters shows in pieces marked as going on, a final line break counts, and lines left out are counted in words; (2) the host can disable one answer (Approve) with a reason that is read with the choice, and a choice already made is taken back; (3) one answer per surface, also on a double click; (4) axe clean in every theme, Italian and English labels |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-089-T01: proposal-card.spec.ts:194-316 (the lines that differ from two texts, an answer that is not possible, one answer per surface) and catalogue.spec.ts:9876-9899. 2026-12-22: opened; first step F-089-T01. 2026-12-22: renumbered from F-088, a number the open PR #616 (the catalogue as an installed app) also took. 2026-12-28 (branch coding/f-089-t01-2bf7cfa2): F-089-T01 implemented, tests first (two commits): `before`, `after` and `unavailable` on `bx-proposal-card`, one answer per payload; the existing test that answered twice on one surface now sets a new surface between the answers. Not run in the job: the sandbox cannot start `ng test` (it cannot read the Angular config in the home folder), so the unit tests have not been seen failing or passing here, and axe in every theme runs in CI on the catalogue's Surfaces section. No release.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-098

**A dependency line clicked stays selected until a click elsewhere**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-098-T01: river.spec.ts:1363 and e2e/line-selection.spec.ts:157, green in main run 52638419902.

| | |
|---|---|
| **Issue** | The owner of 𖣂 NERV, 2026-12-24, on the live River: "river. (and other with arrows) when i click arrow it should stay selected. deselect clicking out". A line shows its look and its reason only while the pointer is on it. |
| **Reproduce** | Click a line of bx-river or bx-work-graph and move the pointer away: it goes back to its plain look. |
| **Check** | A click or a tap on a line or its arrow, or Enter or Space on it, selects it: it keeps the look and the words a pointer gives it. Another line pointed at shows meanwhile. A click on another line moves the selection; a click anywhere else, in the component or outside it, or Escape lets it go, and the click still does its own work. A drag, a scroll, a refresh and the past that loads keep it; it goes when the line is gone. A screen reader hears the state. In Chromium and WebKit. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-098-T01: river.spec.ts:1363 and e2e/line-selection.spec.ts:157, green in main run 52638419902. 2026-12-24: opened; first step F-098-T01. The components that draw such lines: bx-river (the lines of `BxDependencyLines` and the ones that go back, F-033-T55), bx-landing-board in it (its arrows) and bx-work-graph. Not changed, as a line there has no look or words of its own under a pointer: bx-topology-map (plain links, hidden from a screen reader) and bx-board-card (its lines are edited in the connections list). 2026-12-24: F-098-T01 in [#666](https://github.com/voidbrain/bricks/pull/666). 2026-12-24, review of #666: a click drew the browser's focus box around the line in Chromium (`:focus-visible` is false there, its outline shows all the same); now only the keyboard shows it. A line chosen by key lets go the one selected in another component. Known, left as it is: a host that empties the landing board's list for a moment loses the selected arrow, as the line is gone then.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### F-104

**Two ring meters in one place, one inside the other**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-104-T01: ring-meter.spec.ts:87 and e2e/ring-stack.spec.ts, green in main run 52638419902.

| | |
|---|---|
| **Issue** | 𖣂 NERV's header shows two allowance windows for each agent, each a ring with its reset time beside it, all on one line. Its owner, 2026-12-29: "can have session and week in 2 small lines or the 2 rings one inside other and 2 lines for the exp". |
| **Reproduce** | Open NERV's header with two agents that have a session and a week window: four rings and four times in a row. |
| **Check** | `bx-ring-stack` draws a second `bx-ring-meter` inside the first. Both keep their name, tooltip, value and tick, and read in every theme, light and dark. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-104-T01: ring-meter.spec.ts:87 and e2e/ring-stack.spec.ts, green in main run 52638419902. 2026-12-29: opened with its build, F-104-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### F-105

**Places for a status and controls in bx-app-header**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-105-T01: app-header.spec.ts:117 and catalogue.spec.ts (F-064-T02), green in main run 52638419902.

| | |
|---|---|
| **Issue** | 𖣂 NERV has three headers of its own beside `bx-app-header`, which holds only a brand and links. NERV's owner, 2026-12-29: "dont duplicate things, use bricks, dont repeat". Its header also says whether NERV is connected and holds usage rings, buttons, a menu and a clock. |
| **Reproduce** | Put content inside `bx-app-header`: it does not show. |
| **Check** | Content marked `bxAppHeaderStatus` shows after the brand, other content after the links, all inside the banner. A header without content looks as before. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-105-T01: app-header.spec.ts:117 and catalogue.spec.ts (F-064-T02), green in main run 52638419902. 2026-12-29: opened with its build, F-105-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### B-105

**bx-river: the line from a batch to the next one of its queue does not show**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/river.spec.ts, e2e/catalogue.spec.ts. Review: APPROVE on #630 (B-105-T01); #746 (B-105-T02) had none on GitHub, its code and tests were read by this reader. B-105-T01: river.spec.ts:1062, run by this reader on 2026-12-30 at 97dacf11: green; catalogue.spec.ts:5385 is green in main run 52638419902; the line shows in 𖣂 NERV's docs/design/river-v2/side-by-side-2026-12-27-t07-en-dark-1440.png; B-105-T02: river.spec.ts:1305, run by this reader on 2026-12-30 at 97dacf11: green; catalogue.spec.ts:5732, the words beside the card too, is green in main run 52638419902.

| | |
|---|---|
| **Issue** | The line from each batch to the next of the same queue shows only for the card picked, focused or under the pointer (F-033-T55's review), and never when the later batch also waits on the earlier one, as a dependency takes its place. The NERV owner, on the live River 2026-12-22: 'where are the follow lines?'; decided 2026-12-13: 'keep just the subsequent lines'. |
| **Reproduce** | bx-river with two queued batches of one queue and allLines false: no line between them. With the second depending on the first: a side dependency line only, with allLines true. |
| **Check** | Every batch (not past) has its line to the next of its queue, bottom edge to top edge, with allLines on or off, also where the later one depends on the earlier; on a plan of 4 queues, 20 batches of 10 steps |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/components/river.spec.ts, e2e/catalogue.spec.ts. Review: APPROVE on #630 (B-105-T01); #746 (B-105-T02) had none on GitHub, its code and tests were read by this reader. B-105-T01: river.spec.ts:1062, run by this reader on 2026-12-30 at 97dacf11: green; catalogue.spec.ts:5385 is green in main run 52638419902; the line shows in 𖣂 NERV's docs/design/river-v2/side-by-side-2026-12-27-t07-en-dark-1440.png; B-105-T02: river.spec.ts:1305, run by this reader on 2026-12-30 at 97dacf11: green; catalogue.spec.ts:5732, the words beside the card too, is green in main run 52638419902. 2026-12-22: opened; first step B-105-T01. 2026-12-28: B-105-T02 built on branch coding/b-105-t02-64bdfc10: a card is one keyboard stop and says where its lines go and why. Left: a look at the tip beside a card in a browser.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-144

**bx-terminal types letters twice, or the whole line again, when the system handles the keys**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/terminal/terminal.spec.ts, projects/bricks/terminal/typed-text.spec.ts, e2e/terminal-typing.spec.ts. Review: typed-text.ts read line by line on 2026-12-30 by a reader who did not build it, nothing found. B-144-T01: terminal.spec.ts:98-137 and typed-text.spec.ts, run by this reader on 2026-12-30 at 97dacf11: green; e2e/terminal-typing.spec.ts:5 is green in main run 52638419902. The owner's own try in NERV is NERV:B-647-T05; B-144-T02: terminal.spec.ts:162, run by this reader on 2026-12-30 at 97dacf11: green; e2e/terminal-typing.spec.ts:31 is green in main run 52638419902.

| | |
|---|---|
| **Issue** | The owner of 𖣂 NERV, 2026-12-29, typing in its web terminal in Chrome on a Mac: letters came twice and whole lines were typed again, also into the program. When the system's text input handles a key (keyCode 229: predictions, an input method, a phone's keyboard), xterm.js 6.0.0 compares its hidden field with a copy a moment later. Fast keys are read more than once, and when a letter was corrected it sends the whole field again. The screen-reader mode, which `bx-terminal` has on, keeps the typed line in that field. |
| **Reproduce** | Send the keys of "nothing" with keyCode 229 and their changes of the field in one turn. Expected: "nothing". Seen: "nothingothingthinghingingngg". |
| **Check** | Each letter goes out once, however fast; a correction sends only what it changes; keys that the emulator reads itself and composed letters stay as they were. Screen-reader mode stays on. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/bricks/terminal/terminal.spec.ts, projects/bricks/terminal/typed-text.spec.ts, e2e/terminal-typing.spec.ts. Review: typed-text.ts read line by line on 2026-12-30 by a reader who did not build it, nothing found. B-144-T01: terminal.spec.ts:98-137 and typed-text.spec.ts, run by this reader on 2026-12-30 at 97dacf11: green; e2e/terminal-typing.spec.ts:5 is green in main run 52638419902. The owner's own try in NERV is NERV:B-647-T05; B-144-T02: terminal.spec.ts:162, run by this reader on 2026-12-30 at 97dacf11: green; e2e/terminal-typing.spec.ts:31 is green in main run 52638419902. 2026-12-29: opened with its repair, B-144-T01. Which part of the owner's Mac handled the keys was not found; the failure has the same form. The code read is `CompositionHelper._handleAnyTextareaChanges`. 2026-12-29: the owner found that Return with Shift sent the text (B-144-T02). The emulator gives it the same byte as Return; it now sends ESC and Return, as terminals set up for Claude Code do.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### B-015

**bx-search-popover: an open popover with no result leaves the combobox expanded without aria-controls**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #202 and #358 merged on green CI; the combobox names what it opens in every state, also with no result. Test: projects/bricks/components/search-popover.spec.ts.

| | |
|---|---|
| **Issue** | Found 2026-12-09 by 𖣂 NERV:F-169-T14 (Workshop search on bx-search-popover, 0.18.0): typing opens the popover at once; while the app's results are on their way, or when nothing matches, the popover shows its empty text, the input has `aria-expanded="true"` and no `aria-controls` (it is set only when options exist). axe reports `aria-required-attr` (critical) on `.bx-sp-input`. |
| **Reproduce** | Type one character in a bx-search-popover whose `results` is empty and run axe on it: `aria-required-attr` on `.bx-sp-input`, "Required ARIA attribute not present: aria-controls". |
| **Check** | `B-015-T01`: the combobox is axe-clean in every state: open with no result (aria-controls names the popup that holds the empty text, or aria-expanded stays false until options exist); a catalogue test with axe that fails first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #202 and #358 merged on green CI; the combobox names what it opens in every state, also with no result. Test: projects/bricks/components/search-popover.spec.ts. 2026-12-09: recorded from 𖣂 NERV:F-169-T14 (Queue B batch 7); NERV closes the popover before its page axe passes meanwhile. `B-015-T01` next. 2026-12-14: `B-015-T01` fix: open with no result, `aria-controls` names the popup that holds the empty text; with results it names the listbox. Unit tests and a catalogue axe test (closed, no result, results; every theme) added; the browser test runs in CI only. PR / evidence: [#202](https://github.com/voidbrain/bricks/pull/202)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-016

**Component parts use generic class names (panel, tab, tablist) that a host page's global CSS can reach**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #205, #415, #504 and #505 merged on green CI; every inner class has its component's bx- name, and a page rule on .panel or .tab reaches none. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | 2026-12-09, 𖣂 NERV B-291: `bx-tabs` names its tab panel `class="panel"`; NERV's global `.panel` rules (border, background, radius) reached it, so a frame appeared under the tabs and the rows touched it (Machines · mesh, Pilots, Skills). Emulated encapsulation keeps a component's styles in, not a host's global styles out; a generic name invites the collision in every project. NERV fixed its side by narrowing its rules. |
| **Reproduce** | In the catalogue, add a page-level rule `.panel { border: 1px solid red }`: the tab panel of `bx-tabs` shows the red border. |
| **Check** | `B-016-T01`: every component's internal class names carry the `bx-` prefix of their component (for example `bx-tabs-panel`, `bx-tabs-tab`), so a host's generic global rules cannot reach them; a spec or browser test with a hostile page rule fails first; no public selector or token changes (a patch release), CHANGELOG says so. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #205, #415, #504 and #505 merged on green CI; every inner class has its component's bx- name, and a page rule on .panel or .tab reaches none. Test: e2e/catalogue.spec.ts. 2026-12-09: recorded from 𖣂 NERV B-291. PR / evidence: Recorded in [#205](https://github.com/voidbrain/bricks/pull/205) 2026-12-15: owner approved B-016-T01 for all components: "ok anyway" (owner answer 2026-12-15, chat). 2026-12-18: B-016-T01 implemented in [#505](https://github.com/voidbrain/bricks/pull/505), the whole sweep in one PR (owner: "all in one job"): every class inside a component template, and the state classes a component sets on its host, is `bx-<component>-<part>`; the charts share `bx-chart-`. A browser test with a hostile page rule (`.panel`, `.tab`, `.row`, `.head` and more) checks every Bricks-drawn element in the catalogue; it failed on main. Not checked here: the full browser suite (CI runs it). 𖣂 NERV's `::ng-deep` rules on old names (`bx-card .head`, `bx-card .title` in `river-view.ts`) move when NERV adopts the release.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-017

**Sunburst: after a click zooms in, the hover readout sticks on the ring that was under the mouse; a long legend label wraps centred and breaks its value**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #208, #361 and #412 merged on green CI; the readout clears on zoom and on leaving, and a long legend label wraps with its value whole. Test: projects/bricks/components/sunburst-chart.spec.ts.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09 (screenshot of NERV's Summary, "Hours left by project, area and record"): "when i click hobo in sunburst the area i'm on with mouse triggers dynamic label 'hobo > Places, trips...' that freezes. if i hover label it disappear and then label still working on hover of areas". Likely cause: the zoom redraws the arcs (tracked by index), so the arc under the pointer is replaced and its `mouseleave` never fires; `roving.hovered` keeps the old index and `activeReadout` shows it until another enter or leave. The same screenshot: the legend row "Later: multi-user, self-hosted routing, Google place data" wraps centred and its value breaks as "10.7 / %". |
| **Reproduce** | Catalogue sunburst: click a top-level slice with the pointer resting on it after the zoom; move the pointer off the chart: the readout keeps the old path. Give a legend item a label longer than the legend width. |
| **Check** | `B-017-T01`: a failing spec first: after a zoom (click or Enter) the hovered state clears, and leaving the chart's drawing area clears it too (one leave handler on the drawing, not only per arc); a long legend label wraps left-aligned under its swatch and the value (h · %) never breaks inside itself; the readout's reserved height (B-008) holds; axe; every theme; a patch release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #208, #361 and #412 merged on green CI; the readout clears on zoom and on leaving, and a long legend label wraps with its value whole. Test: projects/bricks/components/sunburst-chart.spec.ts. 2026-12-15: B-017-T01 ships in the 0.34.1 release (patch, fixes only). 2026-12-09: recorded from the 𖣂 NERV owner's report. 2026-12-14: B-017-T01 implemented in [#361](https://github.com/voidbrain/bricks/pull/361) (a NERV API job started it; a steward found the cause): the frozen readout was the focused arc, not a stale hover. A zoom already resets the hover (the model changes), but the click moved focus to the first new arc and focus wins over hover in the readout, so it showed that arc's path ("hobo › Places, trips…") until focus left. A pointer zoom now focuses the centre; a pointer zoom out keeps focus there; one `mouseleave` on the svg clears the hover; `.legend-btn` text starts aligned and `.legend-detail` never wraps (`chart-base.ts`). Specs in `sunburst-chart.spec.ts` fail on main. Not checked here: the browser suite (axe, every theme, the B-008 reserved readout height) runs in CI; the patch release follows the release procedure.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-018

**AGENTS.md lists three themes and no live entry point, and its contract rule forbids the additive component ids the changelog ships**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #210 and #379 merged on green CI; the themes, the live entry point and the rule on contract versions match main. No test: the fault was in the words of a page, which no test reads.

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-E; FD-2 of 2026-12-02 still open): AGENTS.md "Architecture" names the themes "base, plain, eva" while `themes.ts:6` has four (`simple` too) and leaves out the `live` entry point; AGENTS.md:13 and docs/agents/areas.md:23 say any change to the surface contract is a new version, while AGENTS.md:24 ("A surface") and the changelog (0.7.0 on, "the surface contract stays version 1 (additive component id)") add component ids to version 1: twelve ids today, seven added since the last audit, none of the first five schemas edited. |
| **Reproduce** | Read AGENTS.md lines 5, 13 and 24 against `projects/bricks/themes/themes.ts:6`, `projects/bricks/package.json` exports and `surface.ts` `REGISTERED_COMPONENTS`. |
| **Check** | `B-018-T01`: AGENTS.md lists the four themes and the `live` entry point; AGENTS.md and areas.md say that a new component id with its own schema stays version 1 and that editing an existing schema is a new version; rule review (docs/agents/rule-review.md) for the AGENTS change. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #210 and #379 merged on green CI; the themes, the live entry point and the rule on contract versions match main. No test: the fault was in the words of a page, which no test reads. 2026-12-14 full audit (FD-I): the paths `surfaces/surface.ts` in AGENTS.md:8, :13 and areas.md:22 are stale (the file is `contract/surface.ts`); added to B-018-T01. Still open and unchanged since 2026-12-09. 2026-12-09: recorded by the full audit. 2026-12-14: fixed in [#379](https://github.com/voidbrain/bricks/pull/379). PR / evidence: Recorded in [#210](https://github.com/voidbrain/bricks/pull/210) (full audit 2026-12-09) Audit 2026-12-14: [PR #378](https://github.com/voidbrain/bricks/pull/378)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-019

**The root package.json version stays 0.5.0 while the library is at 0.19.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #210 and #379 merged on green CI; the root manifest says it is not versioned, and a test refuses another version. Test: tools/root-manifest.test.mjs.

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-F; FD-5 of 2026-12-02 still open): `package.json:3` says 0.5.0, `projects/bricks/package.json` says 0.19.0; F-005-T02 (the release procedure) closed without deciding it. Nothing reads the root version, but a reader of the root manifest sees a version that was never current after 0.5.0. |
| **Reproduce** | `node -p "require('./package.json').version"` beside the library manifest. |
| **Check** | `B-019-T01`: the root manifest either follows each release (the release procedure in docs/agents/areas.md bumps both, with a test in `tools/` that fails on a mismatch) or says it is not versioned (`"private": true` with version 0.0.0 and a note); the choice in the record. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #210 and #379 merged on green CI; the root manifest says it is not versioned, and a test refuses another version. Test: tools/root-manifest.test.mjs. 2026-12-09: recorded by the full audit. 2026-12-14: decided by the release procedure (docs/agents/areas.md already says the root version is not a release version): the root `package.json` stays private with version 0.0.0 (the record's second option; no version at all broke `npm sbom` in CI with EINVALIDPURLTYPE); `tools/root-manifest.test.mjs` fails if another version returns or the SBOM step breaks. [#379](https://github.com/voidbrain/bricks/pull/379) PR / evidence: Recorded in [#210](https://github.com/voidbrain/bricks/pull/210) (full audit 2026-12-09)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-020

**The catalogue's initial bundle is 588 kB, over its 500 kB warning budget**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #210 and #532 merged on green CI; the first load is far under its budget and the build gives no budget warning. Test: tools/components-public-api.test.mjs.

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-G): `npm run build` exit 0 with "bundle initial exceeded maximum budget. Budget 500.00 kB was not met by 87.95 kB with a total of 587.95 kB"; on 2026-12-02 it was 358.82 kB. The catalogue loads every component and sample eagerly, and fifteen components arrived since. The library's own entry points are not measured by this budget. |
| **Reproduce** | `npm run build` in Bricks. |
| **Check** | `B-020-T01`: the cause measured (which chunks grew); the catalogue loads its pages lazily or the budget is raised with the reason written beside it in `angular.json`; the build prints no budget warning; the browser suite passes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #210 and #532 merged on green CI; the first load is far under its budget and the build gives no budget warning. Test: tools/components-public-api.test.mjs. 2026-12-21: 2026-12-21 full audit (FD-V): npm run build on eaaf892e shows the catalogue initial total at 212.16 kB, under the 500 kB budget; #532 merged 2026-12-19. B-020-T01 is still planned: close it in the next reconcile (the audit does not reconcile while the queue lands). 2026-12-19: redone from main in [#532](https://github.com/voidbrain/bricks/pull/532) (draft; supersedes #380). The cause measured: the 500 kB budget was not met because `projects/bricks/components/public-api.ts` had one named re-export (gantt-move), which kept every component of the entry point in the first load, and because the catalogue imported every component eagerly. With 74 lazily loaded sections and the re-export moved to `gantt-move-api.ts`, initial is 207.10 kB (1.01 MB on main). The `step-card.ts` component style warning (9.30 kB of 8 kB) remains and is not from this record. 2026-12-14 full audit: the build now prints 767.80 kB initial (budget 500 kB, 587.95 kB on 2026-12-09, 358.82 kB on 2026-12-02): it grows with every component; B-020-T01 is still planned. The river component style budget (9.02 kB of 8 kB) is B-056. 2026-12-09: recorded by the full audit. PR / evidence: Recorded in [#210](https://github.com/voidbrain/bricks/pull/210) (full audit 2026-12-09) Audit 2026-12-14: [PR #378](https://github.com/voidbrain/bricks/pull/378) Redo: [PR #532](https://github.com/voidbrain/bricks/pull/532)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-021

**bx-work-graph's Text list draws its own rows: no project, area or kind**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #214 and #416 merged on green CI; the text list draws step-card rows with project, area and kind. Test: projects/bricks/components/work-graph.spec.ts.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09 in chat, on Your turn's Text list: "clean but missing". The Text list (and the List layout) renders its own `bx-wg-row` markup with the rank, ID, state, hours and dependencies only, while the Graph view draws each node as `bx-step-card`; a node's `project`, `projectIcon`, `area` and `kind` never show in the list. The library's own UI reuse rule (project-harness F-139) says a library component is built from the library's parts. |
| **Reproduce** | The catalogue's work graph sample with project, area and kind on its nodes: switch to Text list. |
| **Check** | `B-021-T01`: a spec committed failing first: each Text list row is a `bx-step-card` in its row size with the project icon and name, the area's colour and name, kind, state, hours and slack; dependencies and unlocks stay on the row; the old row markup and its CSS go. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #214 and #416 merged on green CI; the text list draws step-card rows with project, area and kind. Test: projects/bricks/components/work-graph.spec.ts. 2026-12-09: recorded from the 𖣂 NERV owner's chat. PR / evidence: Recorded in [#214](https://github.com/voidbrain/bricks/pull/214)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-022

**bx-work-graph hover flashes: moving between cards resets every card for a moment**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #215, #362 and #439 merged on green CI; the highlight stays 150 ms after a card is left and moves at once to the next. Test: projects/bricks/components/work-graph.spec.ts.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09: hovering a card highlights it with its connected cards and dims the rest; moving to the next card passes through the gap, where `pointerleave` calls `enter(null)` at once, so every card returns to normal for a frame and then dims again. |
| **Reproduce** | The catalogue's work graph: move the pointer from one card to its neighbour. |
| **Check** | `B-022-T01`: a spec with a fake clock committed failing first: leaving a card keeps its highlight for 150 ms; entering another card within it switches straight to that card; after 150 ms over empty space the normal state returns; focus moves switch at once. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #215, #362 and #439 merged on green CI; the highlight stays 150 ms after a card is left and moves at once to the next. Test: projects/bricks/components/work-graph.spec.ts. 2026-12-09: recorded from the 𖣂 NERV owner's chat. 2026-12-14: B-022-T01 implemented in [#362](https://github.com/voidbrain/bricks/pull/362) (a NERV API job started it): a 150 ms hover grace on pointer leave, cancelled by the next card; focus changes stay immediate. PR / evidence: Recorded in [#215](https://github.com/voidbrain/bricks/pull/215)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-024

**bx-search-popover: a project toggle whose icon is a letter has a name that does not contain its visible text**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #252 and #416 merged on green CI; a letter icon is hidden from the name and the label is read as text. Test: projects/bricks/components/search-popover.spec.ts.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by 𖣂 NERV:B-307-T01 (Queue B): a project toggle with an icon shows the icon as its text and takes the project's name as `aria-label`. axe treats an emoji as a symbol, so 🧱 passes. A letter used as an icon does not pass: 𖣂, NERV's mark, is a Bamum letter. axe then reports `label-content-name-mismatch` ("Text inside the element is not included in the accessible name") on `button[aria-label="NERV"]`. The NERV Workshop shows that toggle for the owner's own projects. |
| **Reproduce** | bx-search-popover with `projects` `[{ id: 'nerv', label: 'NERV', icon: '𖣂' }]`, popover open: axe reports label-content-name-mismatch on the toggle. |
| **Check** | `B-024-T01`: a browser test committed failing first: a toggle whose icon is a letter passes axe, and screen readers still read the project's name. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #252 and #416 merged on green CI; a letter icon is hidden from the name and the label is read as text. Test: projects/bricks/components/search-popover.spec.ts. 2026-12-10: opened; first step B-024-T01. PR / evidence: Recorded in [#252](https://github.com/voidbrain/bricks/pull/252)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-026

**Browser suite: the proposal surface's axe run once found the eva primary button below contrast on a loaded machine**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #226 and #459 merged on green CI; the colour was read during a fade; a button fades only into its disabled state. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by NERV Queue C batch 1: a full `npm run test:browser` on a loaded Mac failed "proposal surface (F-021-T04): keyboard and axe in every theme" once with `color-contrast` on the eva theme's primary Send button (`bx-proposal-card > .send > .button[data-variant="primary"]`); the same test passed three times alone. Clue, not confirmed: axe may read the button mid-transition (its focus or hover after the keyboard steps) while the machine is slow. |
| **Reproduce** | Not reproduced alone: `npx playwright test -g "proposal surface" --repeat-each 3` passes; it failed once in a full run under load (111 passed, 1 failed). |
| **Check** | `B-026-T01`: find whether the colour is read mid-transition (CPU throttling, or the computed colours logged when axe fails); a fix with a failing test first, or the reason it cannot recur. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #226 and #459 merged on green CI; the colour was read during a fade; a button fades only into its disabled state. Test: e2e/catalogue.spec.ts. 2026-12-15: B-026-T01 implemented on branch queue/brk-1215 (Queue BRK): bx-button fades only into its disabled state; spec failing first. Awaits the PR's green CI. 2026-12-10: recorded (NERV Queue C batch 1). `B-026-T01` next. PR / evidence: Pending; recorded in [#226](https://github.com/voidbrain/bricks/pull/226)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-027

**bx-menu: a menu opened near the right edge wraps its labels; on macOS axe cannot decide a wrapped item's contrast**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #230, #236, #241 and #385 merged on green CI; a menu near the right edge keeps each label on one line, inside the screen. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by 𖣂 NERV:B-313-T01 (Queue A batch 12): `.bx-menu` is `position: fixed` with no width, so its width shrinks to the room left of where it opens; near the right edge (NERV's card menu at 390 px, opened at x ≈ 223) it is 160 px and a longer label ("Dai priorità a questo") wraps to two lines on macOS fonts. Axe then leaves that item's colour contrast undecided ("partially overlaps other elements"). `place()` clamps x after measuring, so the menu could have its natural width and still fit. With `.bx-menu { inline-size: max-content }` injected, NERV's test passes on a Mac. |
| **Reproduce** | NERV `test/workshop-card-menu.browser.mjs` (it) on a Mac: axe with the menu open at 390 px fails on the second item; or in the catalogue, open a bx-menu at a point near the right edge of a 390 px page with a label longer than 160 px. |
| **Check** | `B-027-T01`: a test committed failing first: a bx-menu opened near the right edge keeps each label on one line (its natural width, at most the viewport minus the edges) and stays inside the screen; axe in every theme at 390 px. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #230, #236, #241 and #385 merged on green CI; a menu near the right edge keeps each label on one line, inside the screen. Test: e2e/catalogue.spec.ts. 2026-12-10: recorded from 𖣂 NERV:B-313-T01 (Queue A batch 12), which waits on a release that carries B-027-T01. PR / evidence: Recorded in [#230](https://github.com/voidbrain/bricks/pull/230)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-028

**The catalogue's whole-page axe test times out at 30 s when it runs first in the browser suite**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #233 and #459 merged on green CI; the whole-page test is split by section and passed first in 12 runs of main in a row. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Found 2026-12-11 on bricks#232 (Queue A batch 13): in CI the whole-page axe test timed out at 30 s as the first test of the browser suite, then passed on rerun; the run before the 0.21.0 merge passed. A cold first page load plus axe over the whole catalogue may not fit 30 s. |
| **Reproduce** | Run the browser suite in CI with the whole-page axe test first; watch for the 30 s timeout (it does not fail every run). |
| **Check** | `B-028-T01`: the whole-page axe test passes as the first test in five CI runs in a row without a rerun; the timeout is raised only with a measured reason. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #233 and #459 merged on green CI; the whole-page test is split by section and passed first in 12 runs of main in a row. Test: e2e/catalogue.spec.ts. 2026-12-15: B-028-T01 implemented on branch queue/brk-1215 (Queue BRK), records only: B-051-T02's per-section split already fits; 12 main CI runs in a row passed the whole-page tests first (first section 13 to 14 s, cold load included, of a 90 s limit). 2026-12-11: recorded from the Queue A batch 13 report (bricks#232 needed one rerun). PR / evidence: Recorded in [#233](https://github.com/voidbrain/bricks/pull/233)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-029

**bx-menu: reopened after the window shrinks, the menu has no left or top and draws off its place**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #236, #237, #239 and #241 merged on green CI; a menu reopened after the window narrows is placed inside the screen. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 🧱 Bricks:B-027-T01 (Queue A batch 16): in the catalogue at 1280 px a bx-menu opened at a point near the right edge, closed with Escape, then the window set to 390 px and the menu opened again at x = 223: its `style` is empty (no `left`, no `top`), so the fixed menu draws at its static place, off screen (its box at y ≈ 1413 in an 800 px window). Not yet explained; a phone turned with a menu used before could show it. |
| **Reproduce** | The B-027-T01 e2e test with the bounds check put back after the resize (`e2e/catalogue.spec.ts`). |
| **Check** | `B-029-T01`: a test committed failing first: a bx-menu reopened after the window narrows is placed inside the screen (left and top set), in every theme. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #236, #237, #239 and #241 merged on green CI; a menu reopened after the window narrows is placed inside the screen. Test: e2e/catalogue.spec.ts. 2026-12-11 (Queue A batch 17): B-029-T01 implemented, e2e test failing first: the empty style came from a point with no coordinates (Playwright dispatchEvent makes a plain contextmenu Event); bx-menu opens at its anchor then. B-029-T02 recorded: the catalogue menu tests should dispatch a real MouseEvent. 2026-12-11: recorded from 🧱 Bricks:B-027-T01 (Queue A batch 16). PR / evidence: Recorded in [#236](https://github.com/voidbrain/bricks/pull/236)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-030

**Release: npm publish fails when the Sigstore transparency log answers 500, and each retry needs a new owner approval**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #252 and #257 merged on green CI; the publish step waits and tries again inside the one approved job. Test: tools/release-publish-retry.test.mjs.

| | |
|---|---|
| **Issue** | Found 2026-12-11 releasing 0.22.0 (run 48738306578): `npm publish --provenance` failed three times with `TLOG_CREATE_ENTRY_ERROR`, rekor.sigstore.dev answering 500 to the provenance entry (three attempts each), while Rekor accepted hashedrekord and DSSE entries signed with a plain key at the same time. Nothing was published; each rerun of the publish job waits for the owner's npm environment approval again. |
| **Reproduce** | The publish job of `.github/workflows/release.yml` while Rekor answers 5xx to the provenance entry. |
| **Check** | `B-030-T01`: the publish step retries a failed provenance signing with a wait (a few minutes apart, a bounded number of times) inside the one approved job, and fails with a plain error naming Rekor when it gives up; a test of the retry script fails first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #252 and #257 merged on green CI; the publish step waits and tries again inside the one approved job. Test: tools/release-publish-retry.test.mjs. 2026-12-11: recorded by the main session during the 0.22.0 release (owner: "retry, in case wait and retry later"). PR / evidence: Recorded in [#252](https://github.com/voidbrain/bricks/pull/252)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-031

**bx-calendar: an arrow key on a week session card emits sessionMove twice**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #250 and #459 merged on green CI; one arrow key gives one move. Test: projects/bricks/components/calendar.spec.ts.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 🧱 Bricks:F-033-T13 (Queue A batch 25): in the week view a session is a `bx-step-card` that has both `(keydown)` on its host and `(cardKey)` bound to `onSessionKey`; a keydown on the card's button bubbles to the host and is also re-emitted as `cardKey`, so one ArrowRight emits `sessionMove` twice (the same date both times, so a host that sets the date is not hurt; a host that adds a day per event moves two). Drag start is bound twice the same way. |
| **Reproduce** | `calendar.spec.ts`, "moving a session by arrow keys or by drag emits only sessionMove": in the week view one ArrowRight on the card's button gives two moves. |
| **Check** | `B-031-T01`: a test committed failing first: one arrow key on a week session card emits one `sessionMove`. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #250 and #459 merged on green CI; one arrow key gives one move. Test: projects/bricks/components/calendar.spec.ts. 2026-12-15: B-031-T01 implemented on branch queue/brk-1215 (Queue BRK): one key on a week session card emits one sessionMove; spec failing first. Awaits the PR's green CI. 2026-12-11: recorded from 🧱 Bricks:F-033-T13 (Queue A batch 25); B-031-T01 next. PR / evidence: Recorded in [#250](https://github.com/voidbrain/bricks/pull/250)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-041

**bx-river drops a stacked band's step card click**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #270, #273, #280 and #284 merged on green CI; the river passes a stacked band's step click on. Test: projects/bricks/components/river.spec.ts.

| | |
|---|---|
| **Issue** | bx-batch-band emits stepOpen when a card of its stacked look is clicked, but bx-river's band template binds only (open) and (itemSelect), so a host of bx-river never hears which step card was clicked. Found 2026-12-11 by 𖣂 NERV:F-181-T16 (river v2 Stack): a stacked queue's step cards cannot open NERV's task panel |
| **Reproduce** | Catalogue river sample with stacked set to true: click a step card in a stacked band; bx-river emits nothing (its stepOpen fires only for pool and outside cards) |
| **Check** | B-041-T01: bx-river passes a stacked band's stepOpen on through its own stepOpen output (the card's id); spec committed failing first; no release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #270, #273, #280 and #284 merged on green CI; the river passes a stacked band's step click on. Test: projects/bricks/components/river.spec.ts. 2026-12-12: B-041-T01 implemented (Queue B batch 18; spec failing first; no release). 2026-12-11: opened; first step B-041-T01. PR / evidence: [bricks#270](https://github.com/voidbrain/bricks/pull/270) (records)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-043

**bx-step-card box: the button's name contains its visible text**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #277 and #279 merged on green CI; the box card's name holds its visible text. Test: projects/bricks/components/step-card.spec.ts.

| | |
|---|---|
| **Issue** | A treemap box (bx-step-card size box) fails axe Label in Name: its visible text runs the id and title together (K-01Draft the form) while its name is 'K-01 · Draft the form'. Found by 🧱 Bricks Queue B batch 17 running axe on bx-work-graph's treemap for F-017-T19. |
| **Reproduce** | Catalogue: the work-graph board in Treemap layout; run axe on it (label-content-name-mismatch on every box). |
| **Check** | A browser test runs axe on the treemap in every theme and at 320 px with no violation. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #277 and #279 merged on green CI; the box card's name holds its visible text. Test: projects/bricks/components/step-card.spec.ts. 2026-12-12: opened; first step B-043-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-045

**CHANGELOG lists F-029-T04 under 0.25.0, though it merged after the v0.25.0 tag**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #278 and #279 merged on green CI; a released section that differs from its tag fails the check. Test: tools/check-changelog.test.mjs.

| | |
|---|---|
| **Issue** | Found 2026-12-12 in the closing sweep: #275 (F-029-T04, bx-gantt area colours) merged after #273 tagged v0.25.0, but its CHANGELOG line sits under [0.25.0] instead of [Unreleased]; the v0.25.0 tag's CHANGELOG has no F-029-T04 line and npm 0.25.0 lacks the change. check:changelog did not catch it. |
| **Reproduce** | git show v0.25.0:CHANGELOG.md \| grep F-029-T04 (nothing) vs. CHANGELOG.md on main (listed under 0.25.0) |
| **Check** | B-045-T01: a check test committed failing first |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #278 and #279 merged on green CI; a released section that differs from its tag fails the check. Test: tools/check-changelog.test.mjs. 2026-12-12: opened; first step B-045-T01. PR / evidence: Recorded in [#278](https://github.com/voidbrain/bricks/pull/278)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-046

**bx-data-table breaks short cells over several lines**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #281, #283 and #284 merged on green CI; short cells stay on one line and only the wrap column wraps. Test: projects/bricks/patterns/data-table.spec.ts. Review: read on main on 2026-12-30 by an agent that did not build it. The one-line rule is on every cell and only the wrap column leaves it; tests cover both widths in every theme.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, on NERV's Summary records table: "avoid the fucking breaks in tables!": the ID wraps as F- / 141 under its project icon, '4 of 5 / steps' and '13 / Dec' wrap, while the Title column has room |
| **Reproduce** | bx-data-table with an icon-plus-ID cell, a count and a short date beside a long title, at 1440 px |
| **Check** | Spec failing first: ID, number, count, date, status and action cells never wrap (icon inline before the ID); only the column marked wrap (the title or description) wraps and takes the remaining width; at 390 px the table scrolls sideways instead of breaking short cells; catalogue, axe, every theme; style-guide line: tables never break short cells |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #281, #283 and #284 merged on green CI; short cells stay on one line and only the wrap column wraps. Test: projects/bricks/patterns/data-table.spec.ts. Review: read on main on 2026-12-30 by an agent that did not build it. The one-line rule is on every cell and only the wrap column leaves it; tests cover both widths in every theme. 2026-12-14: B-046-T01 closed on green main CI run 49292470637 (c3fe7c26), which includes #283; released in 0.27.0 (#284). A NERV API job (`coding/b-046-t01-38af86db`) found the fix already merged and left the closure to this sweep. 2026-12-12: opened; first step B-046-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-050

**F-048's thin scrollbars do not reach a host that maps Bricks tokens with data-bx-host**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #282, #286 and #287 merged on green CI; a host that maps the tokens gets the thin scrollbars too. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | NERV owner 2026-12-11 on the River (the river and the page each drew a vertical scrollbar): "thinking about hide them when not scrolling dragging." F-048 (thin, themed, shown only while hovered or focused) applies under [data-bx-theme] only; NERV's workspace maps the Bricks tokens on wrappers marked data-bx-host and never sets data-bx-theme, whose other foundations (type, focus, tokens) would restyle its pages, so NERV cannot adopt the scrollbars (𖣂 NERV:F-181-T27). |
| **Reproduce** | A page with no data-bx-theme, a wrapper marked data-bx-host holding a scroll area: its scrollbar is the browser's default |
| **Check** | A spec committed failing first: a scroll area inside [data-bx-host] (no data-bx-theme) gets scrollbar-width thin and a transparent colour until hovered or focused, then --bx-scrollbar-thumb; nothing else of the foundations changes there; the style guide says so |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #282, #286 and #287 merged on green CI; a host that maps the tokens gets the thin scrollbars too. Test: e2e/catalogue.spec.ts. 2026-12-12: opened; first step B-050-T01. PR / evidence: [bricks#282](https://github.com/voidbrain/bricks/pull/282) (records)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-051

**Catalogue axe tests time out on CI: the 44-combination contrast test and others hit 300 s**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #287, #289, #301, #303, #314 and #364 merged on green CI; the long tests are split by theme and 22 runs of main in a row were green; the guard that failed a test over half its budget was replaced on 2026-12-23 by a list of such tests in every run (B-084-T18). Test: e2e/catalogue.spec.ts. Review: read on main on 2026-12-30 by an agent that did not build it. The parts together still cover the whole page in every theme; no limit of the repaired tests was raised by it.

| | |
|---|---|
| **Issue** | 2026-12-12: 'catalogue › all 44 Theme · Mode · Accent combinations pass axe and keep every text pair at AA' timed out at 300 s on bricks#281 twice (records only) and on the 0.28.0 release PR #287 (with 'bx-image-choice-card passes axe in every theme', 30 s), changes that touch no component; the catalogue grows each batch (B-028-T01 covers the whole-page test's order, not its time) |
| **Reproduce** | CI check job on a records-only PR: e2e/catalogue.spec.ts:2938 times out |
| **Check** | Measured first (the test's time per combination on CI, committed as evidence); then the combination test split or sharded so each part stays well under its timeout, with a test that fails when one part passes 50% of its budget; 20 CI runs green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #287, #289, #301, #303, #314 and #364 merged on green CI; the long tests are split by theme and 22 runs of main in a row were green; the guard that failed a test over half its budget was replaced on 2026-12-23 by a list of such tests in every run (B-084-T18). Test: e2e/catalogue.spec.ts. Review: read on main on 2026-12-30 by an agent that did not build it. The parts together still cover the whole page in every theme; no limit of the repaired tests was raised by it. 2026-12-21: 2026-12-21 full audit (FD-W): main CI since 2026-12-14 had 68 green and 16 red runs, every red one a browser shard; the newest red runs (2026-12-18) timed out in river, batch band (run 50400528063), column charts F-023-T01 (50367936719), calendar planner F-033-T23 (50329587055) and copy block (50276911528, B-081); every main run since 2026-12-18 22:20 is green. 2026-12-14 full audit (FD-J): main CI run 49300469338 failed on the F-052-T02 mock-compare half-budget guard (over half its 30000 ms), and five branch runs on 2026-12-14 failed the browser suite the same way (b-017-t01, f033-t28, f006-t24, f029-t05, f063-t01): the guard still trips on the shared runner, so the closing condition of 3 green CI runs is not met; B-051-T04 (#364) splits that test per theme. 2026-12-13: B-051-T03 recorded and implemented in #314 (bx-work-graph F-017-T23 and F-017-T27 split per theme; they tripped the half-budget guard on main, coordinator report). 2026-12-13, Queue D batch 1 (bricks#303): B-051-T02 implemented: every remaining listed test split per theme or width, the whole page by section, each part under failPastHalfBudget; closes after 3 green CI runs. 2026-12-12: opened; first step B-051-T01. 2026-12-12 measured (bricks#289): on CI (run 48978012248, before the split) 40 of the 44 combinations finished in 295 s before the 300 s timeout, 7.18 to 7.84 s each (median 7.35 s, about 99 % of it axe, which walks the whole document even with include), page load about 1.2 s; locally 2.9 to 3.4 s each (135 s for 44). The same run timed out 'bx-image-choice-card passes axe in every theme' (32.7 s) and 'bx-gantt F-029-T09' (31.8 s); 'bx-work-graph F-017-T26' took 28.4 s of 30 s. bricks#289 splits the combination test into one test per combination, the image-choice card per theme, the gantt and work-graph tests per width and theme, each part failing once it passes half its budget (failPastHalfBudget). Other tests still over half their 30 s on that run: the whole page 78 s of 90 s, work-graph F-017-T20 25.8 s, gantt F-029-T04 25.2 s, work-graph F-017-T25 23.7 s, calendar F-029-T10 22.9 s, gantt F-049-T01 22.9 s, work-graph F-017-T17 21.9 s, B-046-T01 21.3 s, dialog 19.2 s, work-graph F-017-T19 17.2 s, river F-041-T01 16.5 s, river F-033-T12 15.4 s, B-029-T01 15.2 s, B-027-T01 15.1 s: B-051-T02. Fixed by B-051-T04 (#364). 2026-12-14: B-051-T04 recorded and implemented in #364 (mock compare F-052-T02 tripped the half-budget guard on #330, #352, #353 and main, and F-052-T01 on train #367; both now one test per theme, T01's 320 px check on its own). 2026-12-13: B-051-T03 recorded and implemented in #314 (bx-work-graph F-017-T23 and F-017-T27 split per theme; they tripped the half-budget guard on main, coordinator report). 2026-12-13, Queue D batch 1 (bricks#303): B-051-T02 implemented: every remaining listed test split per theme or width, the whole page by section, each part under failPastHalfBudget; closes after 3 green CI runs. 2026-12-12: opened; first step B-051-T01. 2026-12-12 measured (bricks#289): on CI (run 48978012248, before the split) 40 of the 44 combinations finished in 295 s before the 300 s timeout, 7.18 to 7.84 s each (median 7.35 s, about 99 % of it axe, which walks the whole document even with include), page load about 1.2 s; locally 2.9 to 3.4 s each (135 s for 44). The same run timed out 'bx-image-choice-card passes axe in every theme' (32.7 s) and 'bx-gantt F-029-T09' (31.8 s); 'bx-work-graph F-017-T26' took 28.4 s of 30 s. bricks#289 splits the combination test into one test per combination, the image-choice card per theme, the gantt and work-graph tests per width and theme, each part failing once it passes half its budget (failPastHalfBudget). Other tests still over half their 30 s on that run: the whole page 78 s of 90 s, work-graph F-017-T20 25.8 s, gantt F-029-T04 25.2 s, work-graph F-017-T25 23.7 s, calendar F-029-T10 22.9 s, gantt F-049-T01 22.9 s, work-graph F-017-T17 21.9 s, B-046-T01 21.3 s, dialog 19.2 s, work-graph F-017-T19 17.2 s, river F-041-T01 16.5 s, river F-033-T12 15.4 s, B-029-T01 15.2 s, B-027-T01 15.1 s: B-051-T02. PR / evidence: [#289](https://github.com/voidbrain/bricks/pull/289) Audit 2026-12-14: [PR #378](https://github.com/voidbrain/bricks/pull/378)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-052

**bx-river keeps its old lines when its bands fold or unfold**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #291, #298 and #299 merged on green CI; the lines are drawn again when a band folds or unfolds. Test: projects/bricks/components/river.spec.ts.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-343-T01 (Queue A batch 46, Bricks 0.28.0): after the host switches a river between the stacked look and the batch cards (NERV's All steps toggle, bx-river's stacked queues), the dependency lines keep the paths routed for the previous layout: they end where the cards were, cross the pool's chips and leave the river. A fresh open in either look routes them right. |
| **Reproduce** | In NERV at 1440 px, two queues of four batches with dependencies and the pool, open the River in the stacked look and switch All steps off: the lines still end at the stacked cards' places |
| **Check** | A spec committed failing first: after the stacked queues change, routeLines runs again on the new card boxes, so every line starts at its card's bottom and ends at its card's top in the new layout, inside the river's bounds |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #291, #298 and #299 merged on green CI; the lines are drawn again when a band folds or unfolds. Test: projects/bricks/components/river.spec.ts. 2026-12-12: opened; first step B-052-T01. Relates to F-033-T15 (a pool group folding moves the cards below it too): the same re-route serves both. PR / evidence: #298 (Queue B batch 24)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-053

**bx-river's line routing takes about 28 s per route on a river with a thousand milestones**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #300, #301 and #302 merged on green CI; the routing of a river with a thousand texts is bounded, 58 ms here and 539 ms on CI. Test: projects/bricks/components/river-lines.spec.ts. Review: read on main on 2026-12-30 by an agent that did not build it. The tracks no longer grow with the texts, the texts stay obstacles, and the test holds a bound and every line drawn.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-346 (NERV#1564, Queue A batch 54, Bricks 0.30.0): on an invented index the live one's shape (8 batch cards, one folded pool group, 1153 `.bx-rv-milestone` labels, a river 34 279 px tall, 44 lines), each `routeLines` run blocks the main thread for about 28 s, and opening the river runs it three times (about 84 s). The CPU profile puts about 80% of the time in `over()`: every grid edge `shortest()` relaxes scans every card and text box, and the grid has a track pair per box edge, so one line costs (boxes × 8)² edges × boxes. Lines whose ends fold into the same pool fold head are routed one by one along the same boxes. The first route also runs before the ResizeObserver has set `width` (0), so the river routes again at once. With only the order lines (14 paths) the same river still takes about 0.6 s per route (1.8 s per open, River 1.36 s against the Timeline's 0.09 s), where 0.29.0 routed it in well under 0.1 s: 0.30.0's text obstacles (`RIVER_TEXTS`, side rails F-033-T16) put every milestone label into the grid. |
| **Reproduce** | NERV's `test/workshop-river-budget.browser.mjs` on NERV#1564 (dependency lines on by default): the River's first band shows after about 28 s and the page stays busy for about 84 s; 'Browser call timed out: Runtime.evaluate'. |
| **Check** | A spec committed failing first: `routeLines` on 8 cards, one fold head, 1150 text obstacles over a 34 000 px river and 44 lines finishes within a bounded time (under 3 s in the unit run: CI measured 539 ms on run 49060765525, 58 ms locally, 13-16 s before the fix), and the river routes once when it opens, not before its width is known |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #300, #301 and #302 merged on green CI; the routing of a river with a thousand texts is bounded, 58 ms here and 539 ms on CI. Test: projects/bricks/components/river-lines.spec.ts. Review: read on main on 2026-12-30 by an agent that did not build it. The tracks no longer grow with the texts, the texts stay obstacles, and the test holds a bound and every line drawn. 2026-12-15: B-053-T01 status set to implemented on branch queue/brk-1215 (Queue BRK): the fix (a310a81a, specs first in 49a650d4) landed in #301 and shipped in v0.30.1; the step's status had stayed planned. 2026-12-13: opened; first step B-053-T01. Candidate fixes, none chosen: test only the boxes near each segment (an index by row band), build the grid's tracks only from boxes within the line's reach, route a line once per pair of end boxes, skip the route while `width()` is 0. No NERV-side workaround: switching NERV's dependency lines off by default still leaves the River at 1.36 s, so NERV#1564's River budget test waits for a release with this fix (NERV:B-346). PR / evidence: #300 (recorded); NERV#1564 (measured there)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-054

**bx-river has no way to leave its Zoom and Now to the host's toolbar**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #304, #376 and #439 merged on green CI; a host can draw Zoom and Now in its own toolbar. Test: projects/bricks/components/river.spec.ts.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-352 (owner 2026-12-13 on the live River: the Zoom 'is pushed down when ↕ Now button appears. it wasted space even in normal position'): bx-river draws its Zoom select and its Now button in a tools row of its own above its scroll area, and the 36 px Now button makes that row taller while it shows. A host with its own toolbar (NERV's River: Find a step, All steps) cannot put them there: NERV hides .bx-rv-tools with ::ng-deep and redraws both, reading .bx-rv-scroll and .bx-rv-now itself to know when Now shows. |
| **Reproduce** | Catalogue river with the now line scrolled out of view: the tools row above the river grows by the Now button; no input leaves the row out |
| **Check** | A spec committed failing first: an input (tools: false) leaves the tools row out while [(zoom)] still drives the river, and the river says whether the now line is out of view (an output or model) and scrolls to it on a call, so a host can draw both in its own toolbar; the default river keeps its row; axe |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #304, #376 and #439 merged on green CI; a host can draw Zoom and Now in its own toolbar. Test: projects/bricks/components/river.spec.ts. 2026-12-13: opened; first step B-054-T01. PR / evidence: #304 (recorded)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-055

**A bx-river train's head does nothing on a click and its PR links leave the page**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #304, #377, #401 and #487 merged on green CI; a train's head opens it and its links open a new tab. Test: projects/bricks/components/river.spec.ts.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-356 (owner 2026-12-13 on the live River, a landed train in the past: 'the past, but check passed, but click do nothing.. whats up here?'): a train's head (its label and checks badge) is plain text with no output, so a host cannot open the train's detail as a batch band's click opens its batch (open); each PR cell's link opens in the same tab, replacing the host's page. |
| **Reproduce** | Catalogue river with a landed train: click its head or its badge: nothing; click a PR link: the page is replaced |
| **Check** | A spec committed failing first: a train's head is a button (its label and checks in its name) that emits trainOpen with the train, Enter and Space too, as a band's click emits open; a PR link opens in a new tab (target _blank, rel noopener) and says so to screen readers; in the Landing zone and in the past; axe |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #304, #377, #401 and #487 merged on green CI; a train's head opens it and its links open a new tab. Test: projects/bricks/components/river.spec.ts. 2026-12-13: opened; first step B-055-T01. PR / evidence: #304 (recorded)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-056

**bx-river 0.32.0 takes about twice as long as 0.31.0 to draw NERV's River (line routing)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #311, #315, #349 and #426 merged on green CI; the river draws as fast as in 0.31.0; the second step was measured and not built, as the budget test passes without it. Test: projects/bricks/components/river-lines.spec.ts. Review: read on main on 2026-12-30 by an agent that did not build it. The estimate counts only texts that every route must cross, so the way found stays the best one; the test counts reads, not time.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:F-181-T33 (Queue A batch 57, moving NERV's River from 0.31.0 to 0.32.0): NERV's River budget test (an invented index, 11 projects, about 300 steps, 3 rounds from the Backlog view) draws the River in about 400 ms on 0.32.0 against 175 ms on 0.31.0 (the Timeline 60 to 110 ms; the budget is twice the Timeline plus 50 ms). NERV-side toggles do not move it: no time rail (no `start`), no notes, the pool as List, no dependency lines (only order lines), the toolbar and side column as before: all about 400 ms. The CPU profile of one open: about 150 ms in `routeLines`' grid search (`shortest`, `shared`, `over`) and 64 ms in getBoundingClientRect, so 0.32.0's new texts and rows (queue heads under the now line, the past rows, flow labels, the rail) look like new obstacles and tracks for every route. |
| **Reproduce** | NERV's test/workshop-river-budget.browser.mjs on NERV's queue-a/batch-57 branch (Bricks 0.32.0): 'River ready in 400 ms, budget 190 ms'; the same test on NERV main (0.31.0) passes at 175 ms |
| **Check** | A spec committed failing first that times `routeLines` (or a river open) on a river of 0.32.0's shape against 0.31.0's within a bound; NERV's River budget test passes again on the release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #311, #315, #349 and #426 merged on green CI; the river draws as fast as in 0.31.0; the second step was measured and not built, as the budget test passes without it. Test: projects/bricks/components/river-lines.spec.ts. Review: read on main on 2026-12-30 by an agent that did not build it. The estimate counts only texts that every route must cross, so the way found stays the best one; the test counts reads, not time. 2026-12-27, B-056-T02 measured on today's river and not built. Bricks next-f3e4f10 (the library as on main) in a build of NERV's Workshop, NERV's River budget index, one Mac in use by other work, Chrome; medians of 5 or 6 openings after the first: - As NERV shows it (the pool is one folded row of 644 steps): ready in 50 ms, 55 ms of work, 5 ms of it layout. With #426's idea: 50, 58 and 4 ms. - That row opened by the reader, 430 rows drawn, measured twice: ready in 107 and 113 ms, 115 and 126 ms of work, 45 and 47 ms of it layout. With #426's idea: 85 and 86 ms, 94 ms, 26 and 27 ms. Scrolling once through the 430 opened rows (about 12 600 px) is 144 and 251 ms of work today, none of it layout. With #426's idea it is 898 and 967 ms, 333 and 338 ms of it layout, and that is without routing the lines again as rows wake, which #426 did on top. Why the step lost its reason: since NERV:B-435-T03 the pool folds the later steps, so the 1153 milestone labels of 2026-12-14 are not drawn any more, and `checkNow` reads a layout that `readRowSizes` and `keepPlace` have already asked for (0 ms in the profile). With an IntersectionObserver there those reads would stay, and on CI #426's Now button was never found. The idea was tried as `content-visibility: auto` on the pool's rows, with `measure()` reading no box inside a sleeping row. Its risk today: a sleeping row has an estimated height, so the river's height can change while the reader scrolls, and since B-096 the river keeps the reader's place by that height. The review of #426, answered: the profile it asked for is the list above; the cost of waking while scrolling is real and is the reason against it; its first `measure()` now runs after `readRowSizes`, which lays the rows out anyway; the smaller points fall with the code. Not measured: NERV's live index. 2026-12-15 (Queue BRK): B-056-T02 skipped, not started. Its acceptance measures NERV's River budget test before and after against NERV:B-346's profile (another repository's browser suite on a packed Bricks build) and passes on a release (a release publish); open PR #376 (B-054-T01: nowAway and toNow for a host toolbar) changes the same checkNow code; and windowing the milestone labels changes what routeLines reads as text obstacles, so the routes need a choice first (draw labels windowed but keep their boxes for routing, or route on computed boxes). 2026-12-14: B-056-T02 recorded for 𖣂 NERV:B-346 (owner 2026-12-14, "b and a": NERV's River budget goes from twice to three times the Timeline plus 50 ms, and Bricks makes the River cheaper to open). NERV's profile of its budget index (main and NERV#1632 alike): about 210 ms busy per River open, about 95 ms of it one forced layout in bx-river's `checkNow` (getBoundingClientRect in an afterRenderEffect), about 30 ms routing after T01; the River at 2.2 to 2.9 times the Timeline. 2026-12-13: B-056-T01 implemented (River open 420 → about 210 ms in NERV's budget test; routing about 30 ms; lines unchanged); closes with the release NERV's budget test passes on (owner OK). 2026-12-13: opened; first step B-056-T01. It blocks NERV's move to 0.32.0 (NERV queue-a/batch-57): its River budget test fails until a release fixes it. PR / evidence: #311 (recorded); [#312](https://github.com/voidbrain/bricks/pull/312); [#349](https://github.com/voidbrain/bricks/pull/349) (B-056-T02 recorded)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-057

**Maintenance of 2026-12-13: open Dependabot PRs, a code-scanning alert, estimate calibration**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #321 merged on green CI; setup-node is raised, #262 and #263 are closed, the code-scanning alert is fixed and the open steps were estimated again. No test: upkeep of versions and estimates.

| | |
|---|---|
| **Issue** | The coordinator's health on 2026-12-13 reads for Bricks: dependency-currency due (Dependabot #262 setup-node 7.1.0 -> 7.2.0 in release.yml, #263 download-artifact 7.0.0 -> 8.0.2 in the copied backlog-views.yml), security-alerts due (code-scanning #1 js/regex-injection in the copied tools/work-usage.mjs:975, project-harness:B-142) and estimate-calibration due (median actual/baseline 0.63 over 16 closed steps; F-004-T06 0.13x and F-014-T03 0.1x). |
| **Reproduce** | gh pr list -R voidbrain/bricks --author app/dependabot; gh api repos/voidbrain/bricks/code-scanning/alerts?state=open; node tools/work-items.mjs calibrate |
| **Check** | release.yml on setup-node 7.2.0 and #262 closed; #263 and alert #1 close with the next harness reconcile that carries project-harness #466 and B-142; open steps like the missed samples re-estimated and workItems.estimation.since moved to 2026-12-13. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #321 merged on green CI; setup-node is raised, #262 and #263 are closed, the code-scanning alert is fixed and the open steps were estimated again. No test: upkeep of versions and estimates. 2026-12-13: opened; B-057-T01 implemented in [#321](https://github.com/voidbrain/bricks/pull/321): release.yml on setup-node 7.2.0 (supersedes #262); 11 open steps re-estimated from the calibration (F-006-T11, F-006-T12, F-037-T01, F-037-T02, F-043-T01, F-043-T02, F-043-T03, F-050-T01, F-051-T01, F-017-T05, F-029-T06), baselines kept; estimation.since 2026-12-13. #263 and code-scanning #1 wait for the reconcile that carries project-harness #466 and B-142.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-058

**river-lines timing test fails under a loaded machine**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #351 and #404 merged on green CI; the check counts reads and not time, and held under load. Test: projects/bricks/components/river-lines.spec.ts.

| | |
|---|---|
| **Issue** | The B-056 timing test in projects/bricks/components/river-lines.spec.ts (routes across the text about as fast as without it) compares two millisecond timings with a 1.5x margin; under a loaded machine it failed once on 2026-12-14 (59.9 ms against a 56.4 ms limit) while running npm test for F-043-T01, and passed alone at once |
| **Reproduce** | Run npm test while other builds or browser suites run on the same machine; the test can fail with expected N to be less than 1.5 x without |
| **Check** | The test fails only on a real slowdown of routing, not on machine load (for example a median of several runs, or a measure that does not depend on wall-clock time), and passes ten runs under load |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #351 and #404 merged on green CI; the check counts reads and not time, and held under load. Test: projects/bricks/components/river-lines.spec.ts. 2026-12-15: B-058-T01 implemented on branch queue/brk-1215 (Queue BRK): the B-056 timing test compares the median of nine paired ratios; ten runs passed under load, and it still catches the 0.32.0 slowdown (2.66). 2026-12-14: opened; first step B-058-T01. 2026-12-15: B-058-T01 implemented: the check counts the routing's reads of the texts, not the wall clock (slow-clock test failed first); 20 of 20 runs and 1 under 4-core load passed. PR / evidence: [#351](https://github.com/voidbrain/bricks/pull/351) (recorded), [#404](https://github.com/voidbrain/bricks/pull/404) (recorded)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-059

**README's entry-point table lists 8 components and 4 surface cards; the library ships 56 component files and 12 cards**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #378 merged on green CI; README names each family and a check fails when a component is missing in the style guide. Test: tools/docs-index.test.mjs.

| | |
|---|---|
| **Issue** | 2026-12-14 full audit (FD-I): README.md:15 lists eight components (bx-button to bx-badge) and README.md:20 four cards plus bx-surface; projects/bricks/components/ has 56 component files and projects/bricks/surfaces/ 12 cards (board, checklist, choice, form, image-choice, notice, order, owner-check, proposal, recipe, runway, status). A consumer reading the README does not learn that bx-river, bx-calendar, bx-gantt, bx-work-graph or bx-chat-popover exist; the style guide and catalogue are the only index. |
| **Reproduce** | Compare README.md lines 15 and 20 with ls projects/bricks/components and projects/bricks/surfaces |
| **Check** | B-059-T01: the README table names the component families and points at the catalogue and STYLE-GUIDE for the full list, with a check that fails when an exported component is missing from the style guide's index; check:fast passes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #378 merged on green CI; README names each family and a check fails when a component is missing in the style guide. Test: tools/docs-index.test.mjs. 2026-12-15: B-059-T01 implemented (Queue BL, branch queue/bl-1215): already done on main in 81b2b8e2; the docs-index check was verified to fail on a missing style-guide row. 2026-12-14: opened; first step B-059-T01. Audit 2026-12-14: [PR #378](https://github.com/voidbrain/bricks/pull/378)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-060

**bx-river component styles are over the 8 kB style budget**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #381, #414 and #670 merged on green CI; the river's styles stand in three sheets, each under its budget, with the same compiled rules. No test: a size limit, which the build itself holds.

| | |
|---|---|
| **Issue** | On main (707b951, 2026-12-14) `ng build catalogue` warns: the component styles of projects/bricks/components/river.ts are 9.02 kB against the anyComponentStyle warning budget of 8 kB (angular.json; the error budget is 10 kB). Another river feature can push it past the error budget and fail the build. |
| **Reproduce** | `npx ng build catalogue` and read the anyComponentStyle warning naming river.ts. |
| **Check** | The build shows no budget warning for river.ts (the styles split by part, shared rules moved to the theme, or unused rules removed), with the river browser tests unchanged and green. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #381, #414 and #670 merged on green CI; the river's styles stand in three sheets, each under its budget, with the same compiled rules. No test: a size limit, which the build itself holds. 2026-12-24: B-060-T02: with F-033-T63 the second sheet was at the error limit of 12 kB. The lines' rules are a third one, in river-line-styles.ts, in [#670](https://github.com/voidbrain/bricks/pull/670). 2026-12-15: B-060-T01 implemented in [#414](https://github.com/voidbrain/bricks/pull/414) (Queue BL): river.ts styles split into two sheets in order; no budget warning. 2026-12-14: opened in #381 (records only); first step B-060-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-061

**River: the now time and a band's start at the same time draw two labels on the rail**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #382 merged on green CI; one label where now and a band's start coincide. Test: projects/bricks/components/river.spec.ts.

| | |
|---|---|
| **Issue** | Owner 2026-12-14 on NERV's live River ('now is doubled', screenshot): with no running band, the rail draws the now time ('18:11') and the first waiting band's start ('18:11') one over the other |
| **Reproduce** | bx-river with only queued bands, each with a start, the first at the nowTime: two .bx-rv-rail labels read 18:11 |
| **Check** | One rail label when the now time and the first later row's time coincide; spec failing first |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #382 merged on green CI; one label where now and a band's start coincide. Test: projects/bricks/components/river.spec.ts. 2026-12-14: opened; first step B-061-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-062

**bx-work-graph treemap: each step card fills only the top of its tile**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #554 merged on green CI; each card fills its tile, compared in every theme. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Seen 2026-12-15 on screenshots of the catalogue's treemaps (Queue BRK, F-017-T24): the tile boxes are sized by hours, but the box step card inside stays about 72 px tall at the tile's top, so a large tile reads as a small card over empty space and two tiles of different weight look alike |
| **Reproduce** | Catalogue, Board work graph, Layout Treemap (or Work by project): K-01 (3 h) and K-03 (2 h) show cards of the same height; the space below each is empty |
| **Check** | Each treemap step card fills its tile (block size 100% down to .bx-sc), a browser test compares a card's box to its tile's in every theme, axe clean |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #554 merged on green CI; each card fills its tile, compared in every theme. Test: e2e/catalogue.spec.ts. 2026-12-15: opened; first step B-062-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-063

**bx-menu does not re-place itself when its items change while it is open**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #419 merged on green CI; an open menu whose items change is placed again and keeps the focus. Test: projects/bricks/components/menu.spec.ts.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-185-T28 (2026-12-14): the Suggest runner item changes while the card menu is open; bx-menu places itself only when it opens, so NERV redraws the open menu with focus kept on its trigger as a workaround. |
| **Reproduce** | Open a bx-menu near the viewport edge and add items while it is open: the menu runs off screen until reopened. |
| **Check** | Test committed failing first: an open bx-menu whose items change re-places within the viewport and keeps focus; NERV then drops its workaround |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #419 merged on green CI; an open menu whose items change is placed again and keeps the focus. Test: projects/bricks/components/menu.spec.ts. 2026-12-15: B-063-T01 implemented on branch queue/bn-1215, no PR yet (Bricks PR freeze; the coordinator opens it). bx-menu places itself again when its items change while open and keeps focus; failing test committed first (menu.spec.ts). 2026-12-15: opened; first step B-063-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-064

**Every PR that adds a CHANGELOG Unreleased line conflicts with every other one**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #399 merged on green CI; each pull request has a changelog file of its own, folded in at the release. Test: tools/changelog-fragments.test.mjs.

| | |
|---|---|
| **Issue** | Each PR appends its entry at the end of the same ### Added/Changed/Fixed list under ## [Unreleased] in CHANGELOG.md, so any two open PRs touch the same lines: once one lands, all others conflict with main, and the landing train leaves out every member but one (a conflict with the train). On 2026-12-15, 15 green PRs (327 to 380) sat conflicting, almost all only on CHANGELOG.md; landing a train of N took N rounds of merging main by hand, each with its own CI run. |
| **Reproduce** | Open two PRs from the same main that each add a line under ## [Unreleased] ### Added; land one; the other shows CONFLICTING on CHANGELOG.md, and node tools/merge-when-green.mjs on both leaves the second out (exit 8). |
| **Check** | Two PRs that each record a change for the changelog land in one train without a conflict, and the release still writes every entry under its version heading (check:changelog passes). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #399 merged on green CI; each pull request has a changelog file of its own, folded in at the release. Test: tools/changelog-fragments.test.mjs. 2026-12-15: B-064-T01 implemented in #399 (proposal A): a PR's entry is a file in changelog/unreleased/ (record ID and slug, ### sections with - lines), checked by check:changelog; npm run changelog:release -- X.Y.Z folds them under the version after the Unreleased lines, by file name, and deletes them. The Unreleased lines on main stay in CHANGELOG.md; open PRs are not converted. Not edited, Harness-adapted: docs/agents/areas.md release step 2 and the consumers impact text in .harness.json still say a changelog entry, without the fragment. 2026-12-15: opened; first step B-064-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-065

**A bar chart's bar shows its value before its name, so its accessible name fails Label in Name**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #400 and #412 merged on green CI; a bar's name holds its visible text in order. Test: projects/bricks/components/bar-chart-name.spec.ts.

| | |
|---|---|
| **Issue** | bx-bar-chart renders each bar as a role="button" group named "<label>: <value>" while its visible text reads value first, then label ("3 2026-12-07"). axe reports serious label-content-name-mismatch on every bar, in every theme. No public input avoids it. Found 2026-12-15 by 🚁 FPVBuddy#125 (F-025-T02: the charge cycles per week chart on /batteries), whose axe CI check fails on 0.33.0. |
| **Reproduce** | bx-bar-chart with bars [{ label: '2026-12-07', value: 3 }], vertical or horizontal: axe reports label-content-name-mismatch on the bar group. |
| **Check** | A spec committed failing first: every bar's visible text is contained, in order, in its accessible name, and axe passes label-content-name-mismatch in every theme, vertical and horizontal; CHANGELOG under Unreleased. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #400 and #412 merged on green CI; a bar's name holds its visible text in order. Test: projects/bricks/components/bar-chart-name.spec.ts. 2026-12-15: B-065-T01 ships in the 0.34.1 release (patch, fixes only). 2026-12-15: opened; first step B-065-T01. 2026-12-15: B-065-T01 implemented in #400. The failing spec (bar-chart-name.spec.ts, committed first) checks, as axe does, that each bar's drawn words in DOM order are a contiguous run of its name's words, vertical and horizontal, with and without a unit, for a plain, an icon and a cut category. Fix: the category text now comes before the value text in each bar's group; SVG places them by coordinates, so the chart looks the same and the name stays "2026-12-07: 3" (chosen over renaming bars "3 2026-12-07", which reads worse to a screen reader, and over moving labels, which changes the look). A cut category is named "drawn text: value (full category)". Siblings checked: stacked bar, donut and line chart buttons draw no text; sunburst arcs draw their name first, so none had the same pattern. Verification pending: CI and 🚁 FPVBuddy#125's axe run on the release.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-066

**Browser tests share port 4300, so two worktrees running them at once test each other's build**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #404 merged on green CI; each worktree has its port and never uses another's server. Test: tools/e2e-port.test.mjs.

| | |
|---|---|
| **Issue** | playwright.config.ts hard-codes port 4300 for the catalogue test server (and e2e/serve.mjs reads PORT, default 4300); with reuseExistingServer on outside CI, a second lane reuses the first lane's server. 2026-12-15: one lane's browser tests ran against another lane's build and reported false failures. |
| **Reproduce** | Start npm run e2e (or the Playwright suite) in worktree A, then in worktree B while A's server is up: B's tests run against A's build. |
| **Check** | Two worktrees run the browser suite at the same time, each against its own build; a test fails if the config reuses a server that serves another worktree. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #404 merged on green CI; each worktree has its port and never uses another's server. Test: tools/e2e-port.test.mjs. 2026-12-15: opened; first step B-066-T01. 2026-12-15: B-066-T01 implemented (port from BRICKS_E2E_PORT, no server reuse, docs note, test committed failing first). PR / evidence: [#404](https://github.com/voidbrain/bricks/pull/404) (recorded)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-067

**Suspected flake: e2e river-lines.spec failed once in a full npm test**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #404 merged on green CI; not reproduced in 20 runs alone, one under load and one full run; the test that hung on time is B-058's. Test: projects/bricks/components/river-lines.spec.ts.

| | |
|---|---|
| **Issue** | 2026-12-15, lane F-081 (branch records/line-gap): river-lines.spec failed once in a full npm test, then passed 11/11 run alone. Cause unknown; may be load timing, or the port collision of the sibling record (another lane's server). |
| **Reproduce** | Run the full npm test repeatedly (or the spec under CPU load) and watch river-lines.spec. |
| **Check** | river-lines.spec passes 20 full-suite runs, or under load, or the timing cause is fixed with a test that failed first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #404 merged on green CI; not reproduced in 20 runs alone, one under load and one full run; the test that hung on time is B-058's. Test: projects/bricks/components/river-lines.spec.ts. 2026-12-15: opened; first step B-067-T01. 2026-12-15: B-067-T01 closed, not reproducible: 20 of 20 runs alone, one under 4-core load and a full npm test under load passed. river-lines.spec is a unit spec, so B-066 (port) is not the cause; the load-sensitive timing test is B-058 (B-058-T01). PR / evidence: [#404](https://github.com/voidbrain/bricks/pull/404) (recorded)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-069

**Flaky browser test of the board shapes (F-054-T05) times out at its axe call in a merge train**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #448 merged on green CI; the cause was one whole-page pass per theme; it is one pass now, and 22 runs of main in a row passed. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | The catalogue browser test 'board shapes (F-054-T05): an ellipse and a line named in words, the line restyled by S and its end moved by keys, a freehand lasso selects what it encloses; axe in every theme' (e2e/catalogue.spec.ts:4539) failed once in the train run 49684925749 (merge train #446, PR #437 + #438, 2026-12-16 ~01:28 UTC) with 'Test timeout of 30000ms exceeded' and 'page.evaluate: Test timeout of 30000ms exceeded' at the AxeBuilder.analyze() call (spec line 4583), right after the lasso assertions; the run's browser suite took 1.2 h and 472 of 474 tests passed. The same train's PR run (refs/pull/446/head, run 49684919889) passed. The trains #445 (run 49684157431) and #447 (run 49698515017) did not fail in this test: both stopped earlier on check:conventions (five hand-built dialog/disclosure/combobox/toolbar findings), so the 'on and off in #445-#447' reading is only #446 on the logs. |
| **Reproduce** | gh run view 49684925749 -R voidbrain/bricks --log-failed: failure 2) board shapes (F-054-T05), Test timeout of 30000ms exceeded at e2e/catalogue.spec.ts:4583. Not reproduced locally. |
| **Check** | The test passes in 20 consecutive CI runs of the browser suite on main or trains, or its timeout cause (a slow runner, an axe call on a page left busy by the lasso, a shared worker) is found and fixed; no test is skipped or its assertion loosened. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #448 merged on green CI; the cause was one whole-page pass per theme; it is one pass now, and 22 runs of main in a row passed. Test: e2e/catalogue.spec.ts. 2026-12-16: opened; first step B-069-T01. 2026-12-16: cause found (one whole-page axe cost per pass, several passes per test); B-069-T01 implemented: one axe pass over every theme.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-070

**Flaky browser test of the calendar planner night chips (B-044-T02) at 320 px times out at its axe call in a merge train**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #448 merged on green CI; the cause was one whole-page pass per theme; it is one pass now, and 22 runs of main in a row passed. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | The catalogue browser test 'calendar planner night chips (B-044-T02): at 320 px a session and a night on one day keep their time inside the chip; axe decides its contrast; wider cells are unchanged' (e2e/catalogue.spec.ts:3530) failed once in the train run 49684925749 (merge train #446, 2026-12-16 ~01:13 UTC) with 'Test timeout of 30000ms exceeded' and 'browserContext.newPage: Target page, context or browser has been closed' at the AxeBuilder call (spec line 3557); the same run lost the board shapes test (B-069) 15 minutes later, in a browser suite that took 1.2 h. The same train's PR run (run 49684919889) passed. B-044-T02 itself is closed as decided (the overlap is accepted), but this test stays in the suite and flakes. Trains #445 and #447 did not fail in it (both stopped on check:conventions). |
| **Reproduce** | gh run view 49684925749 -R voidbrain/bricks --log-failed: failure 1) calendar planner night chips (B-044-T02), Test timeout of 30000ms exceeded at e2e/catalogue.spec.ts:3557. Not reproduced locally. |
| **Check** | The test passes in 20 consecutive CI runs of the browser suite, or its timeout cause is found and fixed (compare B-068-T01's 90 s timeout for the every-theme axe groups); no test is skipped or its assertion loosened. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #448 merged on green CI; the cause was one whole-page pass per theme; it is one pass now, and 22 runs of main in a row passed. Test: e2e/catalogue.spec.ts. 2026-12-16: opened; first step B-070-T01. 2026-12-16: cause found (one whole-page axe cost per pass, several passes per test); B-070-T01 implemented: one axe pass over every theme.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-071

**bx-data-table group row's fold button has no accessible name when the row's first cell is empty**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #456 merged on green CI; a group row's fold button has a name also with an empty first cell. Test: projects/bricks/patterns/data-table.spec.ts.

| | |
|---|---|
| **Issue** | In projects/bricks/patterns/data-table.ts (F-003-T09) the group row's fold button takes its aria-label from the row's first cell text (cellText(cell), line ~227). When that cell is empty, as in a subtotal row that leaves its first column blank, the button has no accessible name and axe fails (button-name). NERV F-198-T07 (Summary areas table: macro-area rows fold) needs the fold named even when the first cell is empty. Found 2026-12-16 while recording follow-ups; not yet seen failing in a NERV page. |
| **Reproduce** | In the catalogue's data-table sample, give a group row an empty first cell (text '') and run axe on the table: the .fold button has no name. |
| **Check** | A group row's fold button is named from a configurable column or a new TableRow groupLabel (the consumer chooses; groupLabel wins when set), falls back to the first cell, and is never unnamed; a spec committed failing first, a browser test with axe in every theme with an empty first cell, the style guide and catalogue sample updated; the release that carries it is named for 𖣂 NERV:F-198-T07. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #456 merged on green CI; a group row's fold button has a name also with an empty first cell. Test: projects/bricks/patterns/data-table.spec.ts. 2026-12-16: B-071-T01 implemented on branch `queue/qb7-1216` (queue QB7, PR to follow): `TableRow.groupLabel` and the `groupLabelColumn` input name the fold, then the first cell, then the row id; spec committed failing first, browser test with axe in every theme and at 320 px on the catalogue's Subtotals sample (empty first cells), style guide and changelog fragment. The release that carries it is named for 𖣂 NERV:F-198-T07 when it is cut. 2026-12-16: opened; first step B-071-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-074

**bx-batch-band: a step tick drawn as an icon shows nothing on hover**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #467 and #469 merged on green CI; every tick says its step, state and reason on hover and focus, in both languages. Test: projects/bricks/components/batch-band.spec.ts.

| | |
|---|---|
| **Issue** | In bx-batch-band (projects/bricks/components/batch-band.ts) each step tick sets title only when it has no icon ([attr.title]="i.icon ? null : i.name"), so open, running and done ticks (icons) show no tooltip; only skipped ticks (↷) do. Owner 2026-12-16 on the NERV river: 'at least when tick hover' (wants the step's name and state on hover). |
| **Reproduce** | Render bx-batch-band with steps in todo, running and done states and hover a tick: no tooltip; hover a skipped tick: its name and reason show. |
| **Check** | Every tick shows its step's name and state (and a skipped step its reason) on hover and on keyboard focus, in en and it; a spec covers each state |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #467 and #469 merged on green CI; every tick says its step, state and reason on hover and focus, in both languages. Test: projects/bricks/components/batch-band.spec.ts. 2026-12-16: opened; first step B-074-T01. 2026-12-17: B-074-T01 implemented in #469: every tick is a button whose title and accessible name are the step's id, state and reason or owner words (and carry), in en and it; specs cover each state.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-075

**bx-batch-band: a carried step's 'from' link is drawn over its tick**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #467 and #469 merged on green CI; as the owner asked, the tick itself is the link and nothing is drawn over it; six carried ticks stand on one row at 390, 1440 and 320 px and each tick's title and name say the carry in English and Italian, green on main in run 52662822225, job browser (catalogue 3 of 4). Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | In bx-batch-band (projects/bricks/components/batch-band.ts) a step carried from an earlier batch renders its link button (.bx-bb-carry, 'from A·20') inside the fixed-size tick <li>, so the link text wraps onto two lines and overlaps the tick circle; with six carried steps the row reads as six underlined labels over the circles. Seen 2026-12-16 21:08 on the NERV river (queue A batch 21, owner screenshot). |
| **Reproduce** | Render bx-batch-band with several steps that carry a link (carriedFrom) in a 600 px card: each 'from A·20' link wraps and covers its tick. |
| **Check** | A carried step shows its tick unobscured and its 'from' link beside or under the row (or in the tick's tooltip and an accessible name), on one line, in en and it, at 390 px and 1440 px; a visual or layout spec covers six carried steps |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #467 and #469 merged on green CI; as the owner asked, the tick itself is the link and nothing is drawn over it; six carried ticks stand on one row at 390, 1440 and 320 px and each tick's title and name say the carry in English and Italian, green on main in run 52662822225, job browser (catalogue 3 of 4). Test: e2e/catalogue.spec.ts. 2026-12-16: opened; first step B-075-T01. 2026-12-17: owner: no text link and no extra button: 'title on hover of tick, tick as link'; B-075-T01 acceptance says so. 2026-12-17: B-075-T01 implemented in #469: the tick is the link (emits stepOpen), its title and name say the carry ('carried to A·21' / 'carried from B·17', Italian 'portato a' / 'portato da'); `.bx-bb-carry`, `itemSelect` and `BatchBandItemSelect` removed (breaking, changelog has the migration). Ten 24 px ticks forced `--bx-river-column` 15rem → 16.5rem; at 320 px the river's ten ticks wrap to two rows. Tested: the band's eight ticks on one row at 390 and 1440 px; the river's ten ticks at 1440 px (one row) and 320 px (two rows), not at 390 px. Review 2026-12-17: the tick's focus ring uses the theme's `--bx-focus` (the older `--bx-focus-ring` fallback at batch-band.ts:301 and toolbar.ts:204 is B-078). 𖣂 NERV must bind (stepOpen) instead of (itemSelect) in web/src/river-view.ts when it adopts.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-077

**A step card's meta line runs past the card's edge**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #470, #539, #562 and #621 merged on green CI; the second line of a card stays inside it, or wraps where the host asks. Test: e2e/step-card-meta.spec.ts.

| | |
|---|---|
| **Issue** | Seen 2026-12-17 in 𖣂 NERV#1878's screenshot (River, a carried step card in a batch band): the meta line 'code · skipped in A·1: waits on a design · to do · 1 h · ~12:00' runs past the card's right edge. It did so before NERV#1878 too. |
| **Reproduce** | bx-step-card at size row inside a 300 px batch band with a long meta line. |
| **Check** | A failing spec first: the meta line stays inside the card (wraps or ellipsis with the full text in its title), en and it, at 390 and 1440 px |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #470, #539, #562 and #621 merged on green CI; the second line of a card stays inside it, or wraps where the host asks. Test: e2e/step-card-meta.spec.ts. 2026-12-17: opened; first step B-077-T01. 2026-12-19: B-077-T02 added from 𖣂 NERV:B-458-T01 (NERV#2062): NERV wraps the two-line card's meta with a CSS override of Bricks' internal classes so the hours and finish stay visible; a wrap option here replaces it. 2026-12-21: B-077-T02 implemented on branch queue/q3-b30 (batch 30), not yet pushed: `bx-step-card` takes `wrapMeta` (two-line row: the second line wraps instead of the ellipsis) and `bx-batch-band` takes `wrapMeta` and passes it to its stacked cards; the default stays the ellipsis. The failing specs were committed first (4602c7be); the unit run and the 300 px, 390 and 1440 px look need the browser suite in CI. 2026-12-22: B-077-T01 built on branch fix/b-077-t01-meta-inside, browser test committed failing first. F-033-T33 had fixed a long `meta`; what still ran past the card was a long `stateWord` (the words before the hours), which could not shrink and pushed the meta out. Measured in a 300 px column at 390 and 1440 px, en and it: now inside, on the two-line row, with `wrapMeta` and on the one-line row. Review the same day: the first cap cut a word beside free room (the river's "code · to do · waits on you"); now word and meta are as wide as their words and share the line 60 to 40 only when both do not fit, tested on the sample and on the river at 1440, 1280 and 390 px, also with wider letters.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### B-078

**Two focus rings name a --bx-focus-ring token no theme defines**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #470, #582, #586, #595 and #674 merged on green CI; every focus ring takes the theme's own colour, read in each theme. Test: e2e/focus-ring.spec.ts.

| | |
|---|---|
| **Issue** | Found by the review of #469 (2026-12-17): batch-band.ts:301 and toolbar.ts:204 draw focus with var(--bx-focus-ring, var(--bx-accent)); no theme defines --bx-focus-ring (they define --bx-focus), so the ring is always the accent, not the theme's focus colour, and overrides foundations.css:9-11. |
| **Reproduce** | Focus the batch band's head button or a toolbar control in the eva theme: the ring is the accent, not --bx-focus. |
| **Check** | A failing spec first: both rings compute to the theme's --bx-focus in every theme |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #470, #582, #586, #595 and #674 merged on green CI; every focus ring takes the theme's own colour, read in each theme. Test: e2e/focus-ring.spec.ts. 2026-12-17: opened; first step B-078-T01. 2026-12-21: B-078-T01 implemented on job branch queue/q3-b30 (not pushed; NERV pushes and opens the PR, whose number goes in the step's prs). The failing spec `themes/focus-ring.spec.ts` came first (commit "Failing test first"), then the fix: the batch band's two rings and the toolbar overflow ring name `var(--bx-focus)`. The spec reads the components' compiled styles and `SEMANTIC_TOKENS`; the per-theme computed colour in a browser is left to CI's browser suite. The test run itself was blocked in the job sandbox (the Angular CLI cannot read its config), so the red-then-green run is CI's to show. 2026-12-21: #582's unit spec found no outline rules in Vitest (compiled styles are not there), so CI failed. It is replaced by the browser spec `e2e/focus-ring.spec.ts`: in every theme it focuses the batch band's head and stack toggle and the toolbar's ⋯ and checks the drawn outline colour against the theme's computed --bx-focus. Every shipped theme gives --bx-focus the accent's colour, so the spec also sets the section's --bx-focus to its danger colour, where the old `var(--bx-focus-ring, var(--bx-accent))` rings fail (red on the old code: the accent was drawn in all five themes) and the fix passes.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### B-079

**CI sets no time limit, so a truly stuck run would block the landing lane for up to 6 h**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #474 merged on green CI; every job of the CI has a time limit; the two runs had not hung, their start time was misread. No test: a setting of the CI.

| | |
|---|---|
| **Issue** | 2026-12-17: the Browser suite step hung twice (release #472 run 50033288637 at 2 h, train #473 run 50050213782 at 2 h; main takes 50-80 min). ci.yml sets no timeout-minutes, so GitHub waits up to 6 h; both times the lander held the lock and every Bricks PR waited. |
| **Reproduce** | gh api repos/voidbrain/bricks/actions/runs/50050213782/jobs: Browser suite in_progress for 2 h. |
| **Check** | ci.yml sets timeout-minutes on the check job (about 1.5x main's slowest run) and on the browser step; a hung run fails and reports instead of waiting; the cause of the hang is found (the Browser report on failure step saves the trace). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #474 merged on green CI; every job of the CI has a time limit; the two runs had not hung, their start time was misread. No test: a setting of the CI. 2026-12-17: opened; first step B-079-T01. 2026-12-17 correction: neither run was hung. Both cancels (#472 run 50033288637, #473 run 50050213782) came from reading GitHub's UTC start times as local CET time; #473 was at test 413 of 510 after 57 min. What remains is the missing timeout-minutes in ci.yml.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### B-080

**A merge train takes 60-75 min (2 h+ on a busy runner) because the browser suite runs in one job**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #480 and #501 merged on green CI; the browser tests run in parallel jobs with their own reports, and one required check gives the result. No test: a setting of the CI. Review: read on main on 2026-12-30 by an agent that did not build it. The required check passes only when every part passed, or was not needed by the plan's own word; a cancelled part fails it.

| | |
|---|---|
| **Issue** | 2026-12-17: trains #473 and #476 ran the browser suite (axe in every theme, tokens, keyboard, 320 px; ~600 tests) for 60 min to 2 h in one job on a shared runner; one lander lands one train at a time, so Bricks lands at most ~5 PRs an hour, slower than agents opened them (23 open, NERV queue C paused at the 20 limit). Owner 2026-12-17: 'ok' to sharding. |
| **Reproduce** | gh run list -R voidbrain/bricks --workflow ci.yml: check runs of 60-120 min. |
| **Check** | The browser suite runs in 3-4 parallel shard jobs, each with its own report and trace on failure; a required 'check' still reports one result for branch protection (a final job needing all shards); main's run time measured before and after (target ~25 min); a time limit per shard about 1.5x its slowest run (with B-079); the same tests run. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #480 and #501 merged on green CI; the browser tests run in parallel jobs with their own reports, and one required check gives the result. No test: a setting of the CI. Review: read on main on 2026-12-30 by an agent that did not build it. The required check passes only when every part passed, or was not needed by the plan's own word; a cancelled part fails it. 2026-12-17: opened; first step B-080-T01. 2026-12-17: before (B-080-T01): main's last 9 CI runs (gh run list --branch main --workflow ci.yml, 16-17 Dec) took 50-81 min, most 70-81 min; run 50075676592 took 77 min, of which the browser suite 74 min and every other step 2.5 min. Nearly all browser tests are in catalogue.spec.ts (13 in five small files), so a shard by file could not split it: the shards run with --fully-parallel (split by test). 2026-12-17: PR #480 first layout (all 510 tests in four --fully-parallel shards): shards 1-3 passed in 16-24 min, shard 4 failed twice (run 50107964295, 26 min each): the eight-axe tests of edit-table, file-drop and markdown-editor passed their 60 s budget at the end of a 20 min shard, while on main they run first on a fresh browser in 25-34 s. Second layout: catalogue.spec.ts in four shards, the other spec files (13 tests) in a fifth job, both lists from one file so a new spec file is never dropped. 2026-12-17: after (PR #480, run 50120575296): 24 min end to end, all green; catalogue shards 16-24 min, other spec files 4.6 min, verify 1.6 min (main before: 77 min). 2026-12-18: the fifth theme (#331) pushed the catalogue shards to 37-40 min and shard 1 hit the 40 min job limit; step B-080-T02 raises the count from 5 to 7 (Playwright --shard splits by count; limits unchanged).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### B-081

**Keyboard scroll at 320 px (copy block, B-009 data table) flakes on CI**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #489 and #509 merged on green CI; the cause is known, a first key press that scrolls nothing under load, and the test presses until the box moves. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | e2e 'copy block (F-047-T01)' fails on CI at the last step: after pre.focus() and ArrowRight, expect.poll(scrollLeft) stays 0 for 5 s. Seen three times in a day on unrelated PRs: train #483 (run 50169804849), #459 (run 50169835071) and #416 (run 50183570692); each passed on re-run or was not touched by the PR. The same symptom (scrollLeft stays 0 after a key at 320 px, `toBeGreaterThan(0)`) hits 'B-009: a data table wider than a 320 px phone scrolls from the keyboard' (catalogue.spec.ts:1460): #480's first run (coordinator, re-run passed), #459 (run 50169835071) and #487 (run 50186718445). |
| **Reproduce** | CI only so far: the catalogue shard that holds catalogue.spec.ts:736 on a loaded runner; locally on macOS it passes. Compare: the viewport is set to 320 px just before, so the pre may not have laid out (or kept focus) when the key goes in. |
| **Check** | Both tests pass in 20 consecutive CI shard runs, or the cause is found and fixed (wait for the 320 px layout, or scroll by a key the pre handles); no assertion skipped or loosened |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #489 and #509 merged on green CI; the cause is known, a first key press that scrolls nothing under load, and the test presses until the box moves. Test: e2e/catalogue.spec.ts. 2026-12-18: opened; first step B-081-T01. 2026-12-18: B-081-T01: cause found. Since #416 (bb31809e) the copy block test failed on main in 3 of 5 push runs and on 5 PR runs. A debug run under 20x CPU throttling reproduces it every time: the ArrowRight keydown reaches the focused pre, not prevented, and nothing on the page scrolls, even 4 s later or after two animation frames; a second press scrolls. Both keyboard-scroll tests (copy block, B-009 data table) now press until the box scrolls (15 s), so the requirement (the keyboard scrolls the box) still fails if no press ever scrolls; 4 of 4 passed throttled, 4 of 4 unthrottled.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### B-082

**The search popover every-theme axe test still passes its 90 s budget on CI**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #489 and #498 merged on green CI; the slow step was found in a trace and the test fits its budget. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | B-068 gave e2e 'search popover (B-015-T01): axe-clean … in every theme' 90 s; it timed out at 90 s on a loaded runner in train #483 (run 50169804849) and on #416 (run 50183570692), neither touching the search popover. |
| **Reproduce** | CI only: the catalogue shard holding catalogue.spec.ts's search popover test, while other PR runs share the runner pool; read the trace saved by the browser job. |
| **Check** | The test passes in 20 consecutive CI shard runs, or the slow step is named from a trace and fixed (for example one axe pass per theme scoped to the popover); no assertion skipped or loosened |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #489 and #498 merged on green CI; the slow step was found in a trace and the test fits its budget. Test: e2e/catalogue.spec.ts. 2026-12-18: opened; first step B-082-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### B-083

**The catalogue app unit test renders the whole catalogue past vitest's 5 s on CI**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #496, #500 and #583 merged on green CI; the test is one per theme with every assertion kept. Test: projects/catalogue/src/app/app.spec.ts.

| | |
|---|---|
| **Issue** | projects/catalogue/src/app/app.spec.ts renders every theme's whole catalogue in one test under vitest's default 5 s; it timed out in verify on train #490 (run with #486, #485, #331) and train #494 (#488, #489, #487, #416, #410), breaking both trains. |
| **Reproduce** | CI verify job on a loaded runner: 'TestTimeoutError: Test timed out in 5000ms' at app.spec.ts:6; locally it passes in a few seconds. |
| **Check** | The test has a budget that fits the whole catalogue on CI (30 s) with every assertion kept, and verify passes on the next trains |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #496, #500 and #583 merged on green CI; the test is one per theme with every assertion kept. Test: projects/catalogue/src/app/app.spec.ts. 2026-12-18: opened; first step B-083-T01. 2026-12-22, for other unit tests, on a busy Mac (coverage runs of the whole suite at load 50 to 119, seen while fixing B-091): 3 of 13 runs failed only on time. Each time work-graph.spec.ts "selects a line by click or key…" (F-017-T08) passed its 5 s; twice edit-table.spec.ts "adds at most 1,000 pasted rows" did too, and once markdown-editor.spec.ts "stays linear…" failed. No budget is changed: no such failure was seen on CI that day. 2026-12-22 (F-006-T27, on a loaded Mac): one full `ng test bricks` run ended 1 failed of 1232, in code-view.spec.ts at its wait of 25 s for Monaco to load; the file alone and the next full run passed. Load is the likely reason, not proven. 2026-12-23: the one test had grown to its 30 s on CI: 28.3 to 32.3 s, over the limit on main (d14d72ad) and on #656, which does not make it slower. It is now one test per theme and one for the variant preview (`?theme=`, B-084-T02), and one for the page that holds all seven, with the same assertions.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### B-085

**step-card.ts styles exceed their 8 kB component style budget (9.30 kB)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #534 and #584 merged on green CI; the style budget is raised with its reason, and the build gives no warning. No test: a size limit, which the build itself holds.

| | |
|---|---|
| **Issue** | Found 2026-12-19 by the B-020-T01 redo (#532): npm run build warns that step-card.ts component styles are 9.30 kB against the 8 kB anyComponentStyle budget; already on main before #532 |
| **Reproduce** | npm run build on main: the anyComponentStyle warning names step-card.ts at 9.30 kB |
| **Check** | The build shows no style budget warning for step-card.ts, with the budget unchanged or raised with its reason recorded |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #534 and #584 merged on green CI; the style budget is raised with its reason, and the build gives no warning. No test: a size limit, which the build itself holds. 2026-12-19: opened; first step B-085-T01. 2026-12-21: B-085-T01 implemented on branch queue/q3-b30 (not yet pushed; NERV pushes and opens the PR): the catalogue's `anyComponentStyle` budget is raised from 8 kB warning / 10 kB error to 10 kB / 12 kB (`angular.json`). Reason: `bx-step-card` is one component in five sizes (full, row, block, bar, box) and its token-only CSS (9.30 kB) holds all five, plus the waiting, draft, area-pattern and two-line variants; splitting it or sharing its rules would change a component that has no visual check in this job, and the five sizes are one contract. The new warning still catches any component that grows past 10 kB. No failing test first: a build budget is configuration, there is no behaviour to test. The build itself was not run here to confirm the warning is gone.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-19 |
| Verification | Pending |
| Reviewed | 2026-12-19 |

</details>

---

### B-086

**Rome time-zone chart test waits 5 s for a lazily loaded full catalogue and fails at random**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #542 merged on green CI; the test opens one theme and waits for its section. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Since #532 loads the catalogue sections lazily, the e2e test "local time axis reads the viewer zone: a Rome context labels CET, not UTC (F-016)" opens the whole five-theme page in a fresh context and waits only 5 s for the base line chart; on CI it failed on #536 (job 155781028648) and #539 with "element(s) not found". The clock plays no part: the data and the checked instant are fixed. |
| **Reproduce** | `BRICKS_E2E_PORT=4391 npx playwright test e2e/catalogue.spec.ts -g "Rome context" --repeat-each 10` on main at 8f4ff160: 1 of 10 failed locally; with a faked clock at 23:30, 00:30, 12:30 UTC, 31 Dec 23:59 and the March DST night it passed every time. |
| **Check** | The test opens the base theme alone (`?theme=base`), waits for its section, and passes 30 of 30 with `--repeat-each 30`. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #542 merged on green CI; the test opens one theme and waits for its section. Test: e2e/catalogue.spec.ts. 2026-12-19: opened; first step B-086-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-19 |
| Verification | Pending |
| Reviewed | 2026-12-19 |

</details>

---

### B-087

**The app shell page names ^0.34.0 as the latest published version; npm's latest is 0.38.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #552 and #621 merged on green CI; the page names the current range, its files build and render, and a test keeps the range current. Test: tools/app-shell.test.mjs.

| | |
|---|---|
| **Issue** | docs/adoption/app-shell.md (section 1, Version) says the range ^0.34.0 is 'the latest published version', but npm has published 0.35.0 to 0.38.0 since. Harness's Angular add-on (project-harness:F-142-T06, project-harness#629) installs the shell at the page's range, so every new project starts on 0.34.x. |
| **Reproduce** | Read docs/adoption/app-shell.md section 1, then run: npm view @voidbrain/bricks version (prints 0.38.0) |
| **Check** | app-shell.md names the current published minor as its range (install line included), its file blocks still render against that version, and the changelog notes the change |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #552 and #621 merged on green CI; the page names the current range, its files build and render, and a test keeps the range current. Test: tools/app-shell.test.mjs. 2026-12-20: opened; first step B-087-T01. 2026-12-22: B-087-T01 built on branch fix/b-087-app-shell-range, test committed failing first (`tools/app-shell.test.mjs`). The page's three files, copied into a fresh Angular 22.3 app with `@voidbrain/bricks@^0.40.0` from npm, build and render at 320 and 1000 px, light and dark: no sideways scroll, no console error, axe clean. The picture showed what axe did not: in dark the ground stayed white, because the app element was inline; the example now makes it a block, seen dark after the fix. From now on a release PR that raises the minor version also raises this page, or its tool test fails.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### B-088

**AGENTS and README name four themes and eight entry points; the package ships five themes (blueprint) and eleven entry points (terminal, code-view, model-viewer); the coverage table is the 2026-12-09 figure**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #553 and #591 merged on green CI; AGENTS and README name every entry point and theme, held by a test. Test: tools/docs-index.test.mjs.

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-O): AGENTS.md:7 lists the entry points tokens, themes (base, plain, eva, simple), foundations, live, components, patterns, contract and surfaces, and AGENTS.md:113 the themes base, plain, eva and simple; README.md:12 says THEMES is base, plain, eva, simple and README.md:74 lists the library folders without live/, patterns/, terminal/, code-view/ and model-viewer/. projects/bricks/package.json exports ./terminal, ./code-view and ./model-viewer, and themes/themes.ts:6 THEMES has blueprint (styles/themes/blueprint.css, since 2026-12-17). docs/agents/coverage.md still shows 70 files at 96.9 % lines (written 2026-12-09); the unit run on eaaf892e covers 113 files at 95.4 % lines, 88.1 % branches. B-018-T01 fixed the same kind of drift on 2026-12-15; new entry points and a theme landed after it without the docs. |
| **Reproduce** | Compare AGENTS.md:7 and :113 and README.md:12 and :74 with the exports in projects/bricks/package.json and THEMES in projects/bricks/themes/themes.ts; npm run coverage rewrites docs/agents/coverage.md with the current figures |
| **Check** | AGENTS.md and README name every entry point in projects/bricks/package.json exports and every name in THEMES; docs/agents/coverage.md regenerated by npm run coverage; a check (test:tools, like the B-059 docs-index test) fails when an export or a theme is missing from README; check:fast passes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #553 and #591 merged on green CI; AGENTS and README name every entry point and theme, held by a test. Test: tools/docs-index.test.mjs. 2026-12-21: opened; first step B-088-T01. Audit 2026-12-21: [PR #553](https://github.com/voidbrain/bricks/pull/553)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### B-089

**@angular/router is a root dependency nothing imports**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #553 and #592 merged on green CI; the unused dependency is gone, held by a test. Test: tools/root-manifest.test.mjs.

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-Q): package.json dependencies list @angular/router ^22.3.0 since the first commit (54e9258f); git grep finds no import of it in projects/, e2e/, angular.json or the tsconfigs (bx-nav-bar is router-agnostic on purpose, F-009-T04). check:conventions reports unused exports, not unused dependencies. |
| **Reproduce** | git grep -n "from '@angular/router" -- projects e2e |
| **Check** | @angular/router removed from package.json and package-lock.json; npm ci, build, npm test and test:browser pass |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #553 and #592 merged on green CI; the unused dependency is gone, held by a test. Test: tools/root-manifest.test.mjs. 2026-12-21: opened; first step B-089-T01. Audit 2026-12-21: [PR #553](https://github.com/voidbrain/bricks/pull/553)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### B-091

**code-view unit tests fail intermittently under coverage: Monaco's diff editor throws 'AbstractContextKeyService has been disposed' after the view is destroyed**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #553 and #618 merged on green CI; a diff destroyed right after it renders leaves no error; the last ten finished runs on main each passed the coverage step at the first attempt: 52620485942, 52632037652, 52635294413, 52638419902, 52649140482, 52654507501, 52657215623, 52661942105, 52662822225 and 52672013352 (52661942105 failed in another job). Test: projects/bricks/code-view/code-view.spec.ts.

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-S): on eaaf892e, npx ng test bricks with --coverage (the CI verify step) ended exit 1 in 2 of 3 local runs: 1124 tests pass, then Vitest reports an unhandled 'Error: AbstractContextKeyService has been disposed' from monaco-editor's diffEditor gutterFeature.js:51 (MenuImpl.getActions after dispose), originating in projects/bricks/code-view/code-view.spec.ts. Without coverage, 0 of 3 runs failed. CI's 'Test, with coverage' step failed the same way on the code-view branch (runs 50479613537, 50487967470, 2026-12-19); main has been green since. code-view.ts:255 disposes the view, then the models, while the diff editor's gutter still reads its menu: an app that destroys a diff view soon after it opens may log the same uncaught error (not checked in a browser). |
| **Reproduce** | Run npx ng test bricks --watch=false --coverage --coverage-reporters=json-summary --coverage-include='projects/bricks/**/*.ts' --coverage-exclude='**/*.spec.ts' --coverage-exclude='**/public-api.ts' three times: 'AbstractContextKeyService has been disposed' in at least one |
| **Check** | A test that destroys a diff view right after it renders fails first with the unhandled error; the fix (teardown order or waiting for the editor's pending work) makes ten coverage runs in a row exit 0; CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #553 and #618 merged on green CI; a diff destroyed right after it renders leaves no error; the last ten finished runs on main each passed the coverage step at the first attempt: 52620485942, 52632037652, 52635294413, 52638419902, 52649140482, 52654507501, 52657215623, 52661942105, 52662822225 and 52672013352 (52661942105 failed in another job). Test: projects/bricks/code-view/code-view.spec.ts. 2026-12-21: opened; first step B-091-T01. Audit 2026-12-21: [PR #553](https://github.com/voidbrain/bricks/pull/553) 2026-12-22: cause found by tracing Monaco 0.58.0. Its diff editor does not let go of itself on dispose(): the overview ruler and the layout observe each other, so the gutter and its menu live on, and the menu's timer reads a disposed service. Destroyed earlier still, a diff being computed fails on disposed texts ("no diff result available"), because nothing disposes the diff's view model. bx-code-view now turns the ruler off before dispose() and owns and disposes the view model; the test's 100 ms wait before destroying is gone. The coverage command under load: the Monaco error in 3 of 3 runs before (on 6e638c5c, load about 50), in 0 of 10 after (load 49 to 119). Two of those ten ended exit 1 on tests over their time (B-083's note), so "ten in a row exit 0" is not met here; CI decides. 2026-12-21: 2026-12-21: relates F-006-T11 (bx-code-view, implemented in #535); found by the 2026-12-21 full audit after that step, so a bug of its own rather than a reopened step.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### B-093

**bx-landing-board: its h4 skips a heading level in a host's page, and no space around the middle dot**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #614 merged on green CI; the host sets the heading level and the words of a row stand apart. Test: projects/bricks/components/landing-board.spec.ts.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV's trial placement of the board (NERV:F-238-T04). The repository names are always an h4, so under an h2 the page skips a level and axe's heading-order fails. The spaces around the middle dot are lost: Angular drops whitespace between inline elements, so a PR and its reason read '#9 Queue A batch 14·sent back', and a train's PR and its check state the same. |
| **Reproduce** | Place bx-landing-board under an h2 and run axe with best-practice; read any waiting PR row, or a PR or job row of a train, in the catalogue's Landing board on 0.40.0. |
| **Check** | B-093-T01 (the host sets the heading level) and B-093-T02 (spaces around the dot), each with a spec committed failing first; catalogue, axe at 390 and 1440 px. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #614 merged on green CI; the host sets the heading level and the words of a row stand apart. Test: projects/bricks/components/landing-board.spec.ts. 2026-12-22: opened; first step B-093-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-097

**bx-menu does not mark its anchor as open, and cannot be closed by keyboard when every item is disabled**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; the anchor says that its menu is open, and a menu with nothing enabled closes by keyboard. Test: e2e/menu-open.spec.ts.

| | |
|---|---|
| **Issue** | From 𖣂 NERV:F-178-T21 (found by the review of nerv#2247 on 2026-12-22, proposed in nerv#2402). bx-menu never sets aria-expanded on its anchor, so each consumer keeps its own copy of the open state. When every item is disabled nothing takes focus: projects/bricks/components/menu.ts focuses the first enabled item only, and Escape is heard only inside the menu, so it does not close. Searched 2026-12-22: B-027, B-029 and B-063 are about the menu's place and size; no record covers this. Read in the code, not yet reproduced in a browser. |
| **Reproduce** | Open a bx-menu whose items are all disabled from a button: focus stays on the button and Escape does not close the menu. Open any bx-menu from its anchor: the anchor has no aria-expanded. |
| **Check** | A browser test, committed failing first, passes: with every item disabled the menu itself takes focus, closes on Escape and Tab, and gives focus back; the anchor has aria-haspopup and aria-expanded while the menu is open and correct values after it closes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; the anchor says that its menu is open, and a menu with nothing enabled closes by keyboard. Test: e2e/menu-open.spec.ts. 2026-12-22: opened; first step B-097-T01. 2026-12-22: B-097-T01 built on branch fix/b-097-menu-open-state, tests committed failing first; reproduced in the browser in four themes. A menu opened at a pointer leaves the anchor's `aria-expanded` false. Open: the `bx-menu` line of docs/STYLE-GUIDE.md, once F-033-T44 releases that file; the step stays ready until then. 2026-12-22, after the review (CHANGES): a button with its own `aria-haspopup` or `aria-expanded` is left as it is (NERV's work-graph cards open a dialog and anchor the menu too); in a card with several buttons the one that opened the menu is marked; two menus on one button say open while either is. 2026-12-22: B-097-T01's docs/STYLE-GUIDE.md line is in (F-033-T44 released the file with #618); implemented, waits for its PR's checks.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-098

**bx-ring-meter: the tick stays visible when it lies on the filled arc**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; the tick reads at 3:1 on arc and track, on the ring and on the bar. Test: e2e/meter-tick.spec.ts.

| | |
|---|---|
| **Issue** | Found 2026-12-22 by the review of nerv:B-515-T01. When the value is past the threshold (use ahead of pace), the tick (.bx-ring-meter-mark, --bx-meter-mark, by default the text colour) lies on the filled arc and is faint: contrast 1.75 in NERV's Simple dark and 1.2 in its Eva dark, as measured by that review. On the unused part it is clear. The line is in projects/bricks/components/ring-meter.ts. Searched the same day: F-026-T01 built the ring and is closed, F-057-T02 only reuses it. Not part of it: amber on NERV's Eva light track (2.55) is NERV's palette, noted in nerv:B-515. |
| **Reproduce** | A bx-ring-meter with value 90 and threshold 50 in a dark theme: the tick on the filled arc is hard to see. |
| **Check** | A browser test, committed failing first, measures the tick against what is next to it, on the arc and on the track, at 3:1 or more in every tone, theme and mode (for example with a thin outline around the tick in the surface colour); the value and threshold geometry is unchanged; axe clean; the catalogue has an example with the tick on the arc; the tick of bx-meter (.bx-meter-mark) is checked for the same fault, and fixed or recorded |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; the tick reads at 3:1 on arc and track, on the ring and on the bar. Test: e2e/meter-tick.spec.ts. 2026-12-22: opened; first step B-098-T01. 2026-12-22: B-098-T01 built on branch fix/b-098-ring-tick, test committed failing first. Measured in the drawn pixels before: 1.75 to 2.84 on the arc in base, plain and simple, 1.21 in Eva dark, and 2.61 on the empty track in Blueprint dark; `bx-meter` had the same fault and has the same fix. Open: the two meter lines of docs/STYLE-GUIDE.md, once F-033-T44 releases that file; the step stays ready until then. 2026-12-22: B-098-T01's docs/STYLE-GUIDE.md line is in (F-033-T44 released the file with #618); implemented, waits for its PR's checks.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-099

**The first code view test times out on a busy Mac**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; the editor loads once before the tests, and the later errors of its clipboard are gone. Test: projects/bricks/code-view/code-view.spec.ts.

| | |
|---|---|
| **Issue** | code-view.spec.ts: the first test loads the whole Monaco editor inside its own 25 s wait. On 2026-12-22 it timed out twice on a Mac at load 40 to 70, once in the full run and once alone, while the tests after it, on the same load, passed; on a quiet Mac the whole file takes 2 s. |
| **Reproduce** | npx ng test bricks --watch=false --include='projects/bricks/code-view/code-view.spec.ts' while the machine is at load 60 or more |
| **Check** | Monaco loads once before the tests, with its own limit; each test keeps its 25 s wait and its checks unchanged |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; the editor loads once before the tests, and the later errors of its clipboard are gone. Test: projects/bricks/code-view/code-view.spec.ts. 2026-12-22: opened; first step B-099-T01. 2026-12-22: B-099-T01 built. The fault is in the test's own setup, so there is no separate failing test: the two time-outs above are the evidence. 2026-12-22: #621's first verify run (51117752874) showed a second fault of this file: jsdom's user agent reads as Safari's, where Monaco listens to every click on the page for its clipboard, so a later test file in the same process (copy-block) raised unhandled `ClipboardItem` errors. It happens on main's version too, only when both files share a process with this one first (3 errors with one worker). The spec now gives another user agent before Monaco loads: 0 errors in 2 runs with one worker.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-100

**A whole-page browser test sometimes waits 6 s for a sample that is there after 1 s**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; the shared setup waits for each section's last sample; 24 loads without a stall. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | e2e/catalogue.spec.ts: the shared setup goes on as soon as the five theme sections exist, while their deferred samples are still being drawn. A check that starts in the first 0.12 s then hangs about 5 s, past its limit. On main at b0ccfd93: 4 of 14 page loads, and 3 of 48 runs of the F-017-T17 fold tests failed. |
| **Reproduce** | Run the catalogue tests F-017-T16 and F-017-T17 several times on a Mac; now and then one fails with 'element(s) not found' on a head that the saved page shows |
| **Check** | The setup waits until each section's last deferred sample stands; 24 page loads in a row show no stall, and the fold tests pass four times running |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; the shared setup waits for each section's last sample; 24 loads without a stall. Test: e2e/catalogue.spec.ts. 2026-12-22: opened; first step B-100-T01. 2026-12-22: B-100-T01 built: one wait in the suite's shared setup. The page itself was done after about 1.3 s each time; the hang was the check's. The failing runs above are the evidence, so there is no separate failing test.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-101

**A surface image address with a backslash or a leading control character can load a picture from another site**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #625 merged on green CI; seven addresses that led to another site are refused. Test: projects/bricks/contract/surface.spec.ts. Review: approved on #625 at c19b6f6b by a security reviewer.

| | |
|---|---|
| **Issue** | The default check of a surface's image address says "relative paths only", but accepts `/\\host/a`, `\\\\host/a` and an address that starts with a control character. A browser reads a backslash as a slash and drops the control character, so the picture comes from another site. A model that writes a surface could so make the page call a site of its choice. Found in the review of #623 (F-080-T01), whose board picture uses the same pattern. |
| **Reproduce** | Give `validateSurfaceResult` an image-choice surface with the image address `/\\evil.test/p.png` and no pattern of the host's own: it is accepted, and `new URL(address, page)` is on evil.test |
| **Check** | The unit tests of B-101-T01's acceptance pass; they fail on main at 63b05391 |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #625 merged on green CI; seven addresses that led to another site are refused. Test: projects/bricks/contract/surface.spec.ts. Review: approved on #625 at c19b6f6b by a security reviewer. 2026-12-22: opened; first step B-101-T01. 2026-12-22: B-101-T01 built: one helper, `imageUrlAllowed`, checks the image choice's and the recipe photo's address; the default pattern, also in the JSON schema, refuses backslashes and control characters. Seven addresses that lead to another site were accepted or let through by a wide pattern before (commit 58712356) and are refused now. A host that allows `data:` images must send them without spaces.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-102

**On a phone the open bx-chat-popover covers the only button that closes it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #632 merged on green CI; a tap closes the panel at 390 px and the focus goes back to the button. Test: e2e/chat-popover.spec.ts.

| | |
|---|---|
| **Issue** | Below 480 px the open panel of `bx-chat-popover` is a bottom sheet fixed over the round button, the only control that closes it. A tap can no longer close the chat; Escape does, which a phone does not have. F-006-T09 asks that the button closes it. |
| **Reproduce** | Open the chat popover at 390 px and try to close it by touch |
| **Check** | A tap closes the panel at 390 px, and the focus is on the round button |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #632 merged on green CI; a tap closes the panel at 390 px and the focus goes back to the button. Test: e2e/chat-popover.spec.ts. 2026-12-22: opened from the code, not measured in a browser; first step B-102-T01. Demand: nerv:F-250-T01, which works around it. 2026-12-22: B-102-T01 done on branch fix/b-102-b-103-chat-popover: the browser test at 390 px (e2e/chat-popover.spec.ts) taps the sheet closed, axe passes in every layout theme. 2026-12-22, from the review: scrolled text showed in the 12 px above the Close row; the row now sticks to the sheet's top edge.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-103

**bx-chat-popover takes the focus when the page draws it already open**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #632 merged on green CI; a chat drawn open leaves the focus where it was. Test: projects/bricks/components/chat.spec.ts.

| | |
|---|---|
| **Issue** | The panel of `bx-chat-popover` focuses its first field whenever it is drawn open, also the first time, because the component starts from "was closed". A host that keeps the chat open from page to page makes it anew on each page, so the focus jumps to the chat after every page change. |
| **Reproduce** | Draw `<bx-chat-popover [open]="true">` with a field inside and read `document.activeElement`: the field has the focus |
| **Check** | The focus stays where it was at the first draw, and still moves in when the chat is opened later |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #632 merged on green CI; a chat drawn open leaves the focus where it was. Test: projects/bricks/components/chat.spec.ts. 2026-12-22: opened from the code, not measured in a browser; first step B-103-T01. Demand: nerv:F-250-T01, which works around it. 2026-12-22: B-103-T01 done on branch fix/b-102-b-103-chat-popover, under B-102-T01's claim: the unit test failed on the old code and passes now.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-104

**bx-river writes the id "null" on a part that needs none**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; no part has the id null, held by the check of ids on the page. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | `bx-river` binds the id of its lower half as a property. Where the river has no queue tabs the value is null, and the element gets the id "null": every such river on a page repeats it. |
| **Reproduce** | Open the catalogue and count the elements of `document.querySelectorAll('[id="null"]')` |
| **Check** | None is left; the check of ids in "the page around the theme sections" (e2e/catalogue.spec.ts) passes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #621 merged on green CI; no part has the id null, held by the check of ids on the page. Test: e2e/catalogue.spec.ts. 2026-12-22: found by the new id check of B-084-T12, which failed on it; first step B-104-T01, in #621.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-107

**bx-batch-band: on a card under 200 px the status covers the first digit of the count**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #632 merged on green CI; on a narrow card the count is whole and nothing is drawn over it. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Under 12.5rem the meta's gap is 3px while the hidden start time takes back a 4px gap, so the count starts 1 px left of the box that clips it: 0/10 reads as )/10 (F-033-T54). Seen by the coordinator on a picture of 2026-12-22 |
| **Reproduce** | bx-river at 1000 px with four queues: the count of a waiting card starts left of .bx-bb-meta |
| **Check** | Browser test over every theme: no count starts left of its box |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #632 merged on green CI; on a narrow card the count is whole and nothing is drawn over it. Test: e2e/catalogue.spec.ts. 2026-12-22: opened; first step B-107-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-108

**bx-window-layout: parts of another window are painted over the dragged one**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #632 merged on green CI; the dragged window is on top in every theme. Test: e2e/window-layout-top.spec.ts.

| | |
|---|---|
| **Issue** | 2026-12-22, seen in the drawing of 𖣂 NERV's Coding page (NERV:F-174): while a window is dragged over another, the text of a terminal and a `bx-alert` in the lower window are painted over it. `.bx-wl-window` is `position: absolute` with no z-index and no stacking context, so the z-index of its content competes with the other windows. |
| **Reproduce** | Google Chrome 159.0.8154.113, headless, macOS, scale 2, Bricks next build 054ae9a (0.40.0); main 8c2d2744 has the same CSS. Four windows from `[layout]`; drag the last one by its title bar over a window that holds a `bx-terminal` or a `bx-alert`. |
| **Check** | `B-108-T01`: the browser test fails before and passes after. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #632 merged on green CI; the dragged window is on top in every theme. Test: e2e/window-layout-top.spec.ts. 2026-12-22: recorded. Snap lines and the title bar are F-095. 2026-12-22: B-108-T01 implemented, with a browser test that fails without the fix.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-111

**Action rows of bx-timeline shrink to their text, so short ones break over several lines**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #636 merged on green CI; an action row fills the timeline's width. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | An action row of bx-timeline that can open is only as wide as its text, not as the timeline. A short title such as 'read 12 files' then breaks into three lines (icon, title, time) even at 1440 px, and the times do not line up. Found while drawing the job panel for NERV:F-216-T03. |
| **Reproduce** | Catalogue, Timeline, 'A coding job as action rows' at 1440 px: the row 'read 3 files' takes three lines |
| **Check** | The browser test of B-111-T01 passes in every layout theme; it fails on main at 65f04e05 |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #636 merged on green CI; an action row fills the timeline's width. Test: e2e/catalogue.spec.ts. 2026-12-22: opened; first step B-111-T01. 2026-12-22: B-111-T01 built with F-058-T02 on branch feat/f-058-t02-live-ticks: the row takes the rest of the line. The browser test failed first (the time ended 312 px before the edge in base, commit f310fabad) and passes in every layout theme.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-112

**bx-code-view: brackets hard to read on a dark theme, a wide scroll strip on a phone, a red line above a new file's diff**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #638 and #662 merged on green CI; brackets, scroll strip, empty side and cursor line are repaired, each with its browser test. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Four faults of `bx-code-view`'s diff, seen on 2026-12-22 in real screenshots while drawing NERV F-216-T04 (monaco-editor 0.58.0, dark theme, invented files): - brackets are dark blue and green, in colours no `--bx-code-*` token gives, and hard to read on a dark ground; - at 390 px the scroll strip with the change marks takes about 30 px of a diff about 300 px wide; - a file that is new (`original` is an empty text) starts with an empty red line, as if a line had been deleted; - a white box stands around the first line of each side (the line of the cursor). |
| **Reproduce** | Show `bx-code-view` with `original` and `code` in a dark theme; at 390 px with `diffLayout` inline; and with `original` set to an empty text. |
| **Check** | A browser test for each step passes and failed before the fix; a real screenshot at 1440 and 390 px in a dark and a light theme shows all four gone. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #638 and #662 merged on green CI; brackets, scroll strip, empty side and cursor line are repaired, each with its browser test. Test: e2e/catalogue.spec.ts. 2026-12-22: opened from NERV F-216-T04, which uses the view for a coding job's changed files. `create` turned `bracketPairColorization` off in the editor's options, and the brackets were coloured all the same. 2026-12-23, the causes, read in monaco-editor 0.58.0: bracket colours are an option of the text model, which a diff editor's option does not reach, and which Monaco sets back once the text has its language, so the colours are set by a style rule (T01); the strip is the diff's overview ruler, 30 px at every width (T02); Monaco's diff takes an empty text as one empty line on purpose, and its public API offers no other diff once Monaco is in use, so a new or deleted file is drawn by a plain editor with Monaco's own line marks (T03). 2026-12-23: the box added as T04. Monaco writes its colour straight from its theme, whose default is light grey; the view set only the CSS variable, which Monaco does not use for it. 2026-12-23, from the review: Monaco clears the screen reader names of a diff's two sides with every change of its options, so the change at 480 px (T02) took them away. Measured on the way: it does the same itself when a side-by-side diff crosses 900 px, which was so before B-112. The view now sets a name again whenever Monaco clears it. Two notes from the review (approved 2026-12-23): the test of the lone bracket adds Monaco's class by hand, so it stays green if a Monaco update renames that class; look at it with each Monaco update. The long line about the `--bx-code-*` tokens in the component's comment is wrapped at the next edit of that file.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-116

**A timeline row that wraps leaves its time alone under the icon**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #641 merged on green CI; note and time wrap together. Test: e2e/timeline-row-end.spec.ts.

| | |
|---|---|
| **Issue** | On a phone an action row with a note ('212 passed') has no room for note and time: the time alone wraps and stands at the row's start, under the icon, while the other rows keep it at the end. Found on 2026-12-23 by the coordinator in the pictures of NERV F-216-T10 |
| **Reproduce** | Open the catalogue's Timeline actions at 390 px; e2e/timeline-row-end.spec.ts measures it |
| **Check** | e2e/timeline-row-end.spec.ts: where a row wraps, note and time go together, at the row's end |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #641 merged on green CI; note and time wrap together. Test: e2e/timeline-row-end.spec.ts. 2026-12-23: opened; first step B-116-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-118

**bx-code-view: on Linux the number of an empty last line is too dim to read**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #646 and #728 merged on green CI; the last line's number has the colour of the others. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Monaco draws the number of a file's empty last line dimmed on Linux only (its renderFinalNewline is 'dimmed' there and 'on' elsewhere), and bx-code-view gives that dimmed number no colour of its own. The contrast is below what axe allows. Found on 2026-12-23 in NERV's Changes tab: PR voidbrain/nerv#2514, CI run 51289302218, browser group r; on a Mac the same test passes |
| **Reproduce** | On Linux, open a file or a diff that ends with a newline in bx-code-view and run axe: color-contrast names .line-numbers.dimmed-line-number |
| **Check** | On Linux: axe finds nothing on a file and a diff that end with a newline, in every theme |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #646 and #728 merged on green CI; the last line's number has the colour of the others. Test: e2e/catalogue.spec.ts. 2026-12-23: opened; first step B-118-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-119

**Agent rules and the impact map describe Bricks and its consumers as they are on main**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #648 merged on green CI; the rules and the impact map match main and the consumers. No test: the fault was in the words of a page, which no test reads.

| | |
|---|---|
| **Issue** | The impact map says version 1 of the genUI contract must stay identical to a NERV file that is gone, against the rule that a new component id stays version 1; the rules also name the wrong Angular folder, leave out two consumers, make FPVBuddy wait for a finished upgrade and call the built F-003 parts planned. |
| **Reproduce** | Read .harness.json (impact row surfaces, first outside entry), AGENTS.md (procedures and area tables) and docs/agents/areas.md at 3cd9f207 (prompt audit, 2026-12-23). |
| **Check** | Each of these lines matches main and the consumers' package.json; the impact map page is built from the rows. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #648 merged on green CI; the rules and the impact map match main and the consumers. No test: the fault was in the words of a page, which no test reads. 2026-12-23: opened; first step B-119-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-122

**A step card's edge with a pattern looks dashed, as if it were a state**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #652 merged on green CI; the edge is 8 px and no pattern has a gap; the owner said yes to the built one. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | The two-line and one-line rows of `bx-step-card` draw an area's pattern as gaps in the edge's colour, 4 px wide. The NERV owner took the "band" edge for a dashed state. On 2026-12-23 he chose pattern A of NERV's picture (no gaps, a paler tone of the same colour) and 8 px ("try 8px"). |
| **Reproduce** | The catalogue's step card section, "The edge: an area's colour and pattern" |
| **Check** | No pattern has a gap and each differs from the others in every theme, dark, light and mono; the edge is 8 px wide |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #652 merged on green CI; the edge is 8 px and no pattern has a gap; the owner said yes to the built one. Test: e2e/catalogue.spec.ts. 2026-12-23: opened; first step B-122-T01. 2026-12-23: the NERV owner said yes to the built 8 px edge after seeing it in real screenshots beside the old one ("8px edge ok").

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-123

**Theme eva is not NERV's old EVA dashboard: bigger text, more space**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #653 merged on green CI; eva has the old page's sizes, spacing and letters, and base is unchanged. Test: e2e/eva-old-look.spec.ts.

| | |
|---|---|
| **Issue** | NERV:B-405 (owner 2026-12-23: the new dashboard's Eva 'must be same as old'). Theme eva has the old dashboard's colours, but base's type scale (11 to 16 px where the old page has 9 to 12), spacing and letters, and buttons and fields 36 px high (old 26). |
| **Reproduce** | Open the catalogue in eva at 1440 px and compare with NERV's old dashboard; e2e/eva-old-look.spec.ts measures it |
| **Check** | e2e/eva-old-look.spec.ts: eva has the old page's sizes, corners, spacing and letters in dark and light; base is unchanged; chart text keeps B-005's sizes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #653 merged on green CI; eva has the old page's sizes, spacing and letters, and base is unchanged. Test: e2e/eva-old-look.spec.ts. 2026-12-23: opened; first step B-123-T01. 2026-12-23, CI of #653: in eva the text on `bx-board-card`'s board came to 8.4 px on a phone (F-054-T08 asks for 11), as the board is drawn at 0.7 there. The board's text now keeps the charts' sizes, unchanged in the other themes. 2026-12-23, review of #653: inside a host wrapper (`data-bx-host`, as in NERV's River, work graph and Workshop chat) eva's text shrank but controls kept base's sizes: 36 px in place of 26 at 1440 px, and 11 px field text in place of 16 at 390 px. The sizes a theme may set are no longer declared again on the wrapper, so it inherits them. Found with it: a field no longer followed a `--bx-font-size-md` set around it, with which NERV's panels ask for 16 px on phones; it does again. Both have tests that failed first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-126

**bx-train-panel draws neither the CI jobs nor the reruns of its train**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #656 merged on green CI; the panel names each job, links the failed one and says the reruns. Test: projects/bricks/components/train-panel.spec.ts.

| | |
|---|---|
| **Issue** | `bx-train-panel` takes a `RiverTrain`, whose `jobs` and `reruns` (F-033-T17) `bx-river` draws in its train, but the panel's template reads neither. 𖣂 NERV's landing board only counts the jobs, so the rest is nowhere (NERV:F-238-T10). |
| **Reproduce** | Give `bx-train-panel` a train with `jobs` and `reruns`: neither is on the page |
| **Check** | Each job is named with its state in words, the failed one links to its run, and the reruns are said; without them nothing changes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #656 merged on green CI; the panel names each job, links the failed one and says the reruns. Test: projects/bricks/components/train-panel.spec.ts. 2026-12-23: opened; first step B-126-T01. Searched first: no other step here or in 𖣂 NERV covers the Bricks side.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-129

**bx-code-view: in dark mode a pale edge between the two texts of a diff**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #665 and #668 merged on green CI; every colour the view shows comes from the theme, in light and dark. Test: e2e/catalogue.spec.ts.

| | |
|---|---|
| **Issue** | Seen in dark mode in 𖣂 NERV: a light shadow at the inner edges of both texts of a side-by-side diff. Monaco keeps one theme for the page, and ours is based on its light one, so every colour `bx-code-view` does not name stays Monaco's light colour: the shadow (`#DDDDDD`). Two more are nearly black on a dark ground: the hatching where one side has no lines, and the thumb of the scrollbar while it is dragged. |
| **Reproduce** | Show `bx-code-view` with `original` and `code`, `side-by-side`, in a dark theme. |
| **Check** | A browser test in light and dark, side by side and inline: shadow, line, hatching and thumb take the theme's own colours. A second one opens the sticky line, the marks, the menu, the find field, the command list and the message: no ground of the other mode, every text at least 4.5:1. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #665 and #668 merged on green CI; every colour the view shows comes from the theme, in light and dark. Test: e2e/catalogue.spec.ts. 2026-12-24: opened; one step, B-129-T01. Searched first: B-112 (closed faults of the diff) does not cover it. 2026-12-24, review of #665: scrolled inside a function, Monaco's sticky line at the top was a white band with near-white text; the menu, the find field and the marks on equal words had the same cause, and so had the command list and the message on a text that cannot change. Now every colour of what the view shows or opens over the code is named from the theme. A mark on a word, or on a match, is a line around it: a ground under it took contrast from the code. Left as they are: the strip with the change marks and the scroll bar at rest, which are half see-through and drawn by Monaco in colours of its own. 2026-12-24: implemented, tests first, in [#665](https://github.com/voidbrain/bricks/pull/665). 2026-12-24, second look at #665: three more spots, step B-129-T02: the text cursor was black in dark mode, the line of a found match kept Monaco's yellow, the chosen menu entry was faint. 2026-12-24: B-129-T02 implemented, test first, in [#668](https://github.com/voidbrain/bricks/pull/668).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### B-131

**bx-markdown-editor: beside a long preview the edit box stands far below its label**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #667 merged on green CI; the box stays under its label beside a long preview. Test: e2e/markdown-editor.spec.ts.

| | |
|---|---|
| **Issue** | Seen in 🏗️ Blueprints at 1200 px, with notes of about 100 lines: the label stands at the top and the edit box about 1,350 px lower, level with the end of the preview. The reader sees an empty column. The editor's grid makes the field as tall as the preview, and `bx-form-field` puts all the room between the label and the box. |
| **Reproduce** | Write 100 lines in `bx-markdown-editor` where the preview stands beside the box. |
| **Check** | A browser test at 1200 px: the box is right under its label, and stays in view while the preview is scrolled. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #667 merged on green CI; the box stays under its label beside a long preview. Test: e2e/markdown-editor.spec.ts. 2026-12-24: opened; one step, B-131-T01. Searched first: F-067-T02 built the editor; no record names this. 2026-12-24: implemented, test first, in [#667](https://github.com/voidbrain/bricks/pull/667). 2026-12-24, review of #667: in one column the box stayed over the preview, as it stuck inside the whole editor. Now it sticks inside an element of its own row; tested at 390 px, scrolled.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### B-134

**A resized window goes back to its old size, and the active one stays under the others**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #681 merged on green CI; a resize holds and the active window lies on top. Test: projects/bricks/components/window-layout-overlap.spec.ts.

| | |
|---|---|
| **Issue** | In bx-window-layout a resize whose end touches another window is thrown away whole on the drop, so where windows already overlap no resize holds. The active window gets its frame on top, but its content stays under the window drawn after it (NERV's Coding page, owner 2026-12-25) |
| **Reproduce** | Let two windows overlap. Resize one so that it still overlaps: on release it has its old size. Click the one drawn first: the frame is over the other window, the content under it |
| **Check** | A resize holds: it stops at a window it newly meets, and one that overlapped before does not undo it. The active window lies above the others where they overlap, also over parts with a layer of their own; windows that do not overlap have no layers, as today |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #681 merged on green CI; a resize holds and the active window lies on top. Test: projects/bricks/components/window-layout-overlap.spec.ts. 2026-12-25: opened; first step B-134-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-25 |
| Verification | Pending |
| Reviewed | 2026-12-25 |

</details>

---

### B-135

**An empty bx-calendar narrower than its days cannot be scrolled by keyboard**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #726 merged on green CI; the days take the focus where they scroll, and only there. Test: e2e/calendar-scroll.spec.ts.

| | |
|---|---|
| **Issue** | The week's days keep at least 630 px and scroll sideways in `.bx-cal-scroll` on a narrow screen. Without items nothing inside takes the focus, and the area itself does not either, so a keyboard user cannot reach the days outside it (WCAG 2.1.1; axe: scrollable-region-focusable). With items only the days that hold one are reached. Seen by an axe pass at 390 px in 𖣂 NERV (step F-170-T37). |
| **Reproduce** | Show bx-calendar in the week view without sessions or nights at 390 px and press Tab after the Month button: the days are skipped. axe reports scrollable-region-focusable on `.bx-cal-scroll`. |
| **Check** | At 390 px the days take the focus after the view buttons, with the calendar's name and the theme's focus ring, and the arrow keys scroll them; axe is clean in every theme. Where nothing is hidden (the month's squares, 1440 px) there is no extra stop. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #726 merged on green CI; the days take the focus where they scroll, and only there. Test: e2e/calendar-scroll.spec.ts. 2026-12-27: opened; first step B-135-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### F-043

**Blueprints adoption: what bricks ships for 🏗️ Blueprints**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: its four parts are on main and released (F-043-T01 to T05): bx-file-drop, bx-model-viewer and the wiring board, each with tests and axe green in CI, all in 0.41.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "blueprints all yes", yes to every recommendation of the 🏗️ Blueprints evaluation (coordinator `docs/ideas/blueprints.md`, "Evaluation (F-027-T05, 2026-12-10)"). Every UI part of the blueprint page is built in bricks first: a drop zone, a 3D viewer for STL, 3MF and GLB, and pads, pad-to-pad wires and a tone per item on the board surface. bricks 0.20.0 has no file or 3D viewer, and its board surface (F-021-T07) has boxes, notes, groups and arrows but no pads or tones. This record owns bricks' side only. |
| **Reproduce** | In the catalogue there is no file drop zone, no 3D model viewer, and a board surface box has no pads, no wire from pad to pad and no per-item tone. |
| **Check** | `F-043-T01` `bx-file-drop`, `F-043-T02` `bx-model-viewer` (three.js, lazily loaded entry point) and the Wiring board `bx-wiring-board` (`F-043-T03` pads and pad-to-pad wires, `F-043-T04` tones), its own board on the F-054 board engine, each with tests and axe, in a released version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: its four parts are on main and released (F-043-T01 to T05): bx-file-drop, bx-model-viewer and the wiring board, each with tests and axe green in CI, all in 0.41.0. 2026-12-28: F-043-T04 built on branch coding/f-043-t04-3f56503e, unit tests committed failing first: a `tone` (`ok`, `warn`, `danger`, `info`; `WIRING_TONES`) on a part, a pad or a wire of `bx-wiring-board`, in `wiringBoardSchema` and set by the `tone` operation (null takes it off); each has a sign and a word beside its theme colour, a legend, and a Set mark form in the Wiring list. A wire's kind (F-090-T02) and warning stay readable beside it. Assumptions, cheap to undo: these four names and their English words (Good, To check, Damaged, Good to know; `labels` changes them), and no tone on a note. Catalogue sample "Marks on parts, pads and wires"; the browser tests (tokens and signs in every theme and mode, axe) were written here and run only in the PR's CI. Left to check: those tests in CI, and a look at the sample, as no browser ran in this job. 2026-12-19: F-043-T02 implemented in [#536](https://github.com/voidbrain/bricks/pull/536): bx-model-viewer on three 0.187.0 (owner "Bricks:F-043-T02 yes"), its own lazily loaded entry point `@voidbrain/bricks/model-viewer`; no release yet. 2026-12-15: F-043-T03 implemented on queue/s4-1215: `bx-wiring-board` on the board engine (`applyBoardOps(props, ops, 'wiring')`, pads, pad-to-pad wires, a Wiring list); lands after #437. ([#442](https://github.com/voidbrain/bricks/pull/442)) 2026-12-15 ~22:00: owner in chat on the held branch queue/ba-1215 (board version 2 with pads, wires and tones beside main's F-054 board v2): "add pads and wires to main's version as a feature... but are they related? shouldn't be different boards? rename the wiring one". Decision: the wiring diagram becomes its own board component, bx-wiring-board ("Wiring board", working name), on the same board engine as main's F-054 board v2 (shared canvas, nodes, connectors, pan and zoom, one board-operations API family), not a second "version 2" of the sketch board. Replanned: F-043-T03 renamed "Wiring board: pads and pad-to-pad wires" (2 h), F-043-T04 tones (0.5 h), F-043-T05 splits queue/ba-1215 (1 h): its applyBoardOpsV2 is rebuilt on main's engine, and its other parts (bx-code-view, bx-model-viewer, ui-roles.json, the block bx-button) go out separately. queue/by-1215 merged queue/ba-1215 in (its F-080-T01 image item sits on ba's version 2). Consumers: 🏗️ Blueprints:F-005-T02 wiring view, FPVBuddy:F-027-T02 drone wiring. ([#437](https://github.com/voidbrain/bricks/pull/437)) 2026-12-10: opened at the owner's "blueprints all yes" with three planned steps from the evaluation's table "First records and steps": F-043-T01 (serves blueprints:F-004-T02), F-043-T02 (blueprints:F-004-T02) and F-043-T03 (blueprints:F-005-T02). Nothing started; no priority or order changed. 2026-12-14: F-043-T01 implemented in #350 (bx-file-drop), not yet merged or released. PR / evidence: Opened at the owner's decision, 2026-12-10; its PR is named in the steps; F-043-T01 [#350](https://github.com/voidbrain/bricks/pull/350) (implemented)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-091

**bx-surface: the page may supply a recipe photo's image; the address check stays**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: F-091-T01 is on main with its test (surfaces.spec.ts), read by a reader who did not build it; the release that carries it is named by F-094-T09, which took F-091-T02 over.

| | |
|---|---|
| **Issue** | 𖣂 NERV's recipe photos sit at `/api/photos/<id>`, which needs a bearer token, and an `img` request cannot send one, so the photo never loads (nerv:B-468). The page can fetch the photo itself and hold it as a `blob:` address, but `bx-surface` accepts only `/api/photos/<id>` and refuses the whole recipe card with any other address (review of nerv#2416). That check is right and stays. Searched first: F-013 (image-choice, with its own address pattern) and F-080 (board images) do not cover it. |
| **Reproduce** | Give `bx-surface` a valid recipe surface whose photo address is `blob:…`: the card reads REJECTED. With `/api/photos/<id>` on a page that needs the token, the image stays broken. |
| **Check** | F-091-T01's acceptance, in a released version. Nothing changes for a page that supplies no image. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: F-091-T01 is on main with its test (surfaces.spec.ts), read by a reader who did not build it; the release that carries it is named by F-094-T09, which took F-091-T02 over. 2026-12-22: opened from the review of nerv#2416; first step F-091-T01. P3: NERV has no normal way to reach a recipe card on its page today. nerv:B-468-T01 waits for it. 2026-12-26: F-091-T01 implemented on branch `coding/f-091-t01-77988fd1`: `photoSources`, an optional input of `bx-surface` and `bx-recipe-card`, maps a photo's address (`/api/photos/<id>`) to the image the page supplies. Keyed by address, not by the payload's photo `id`, because the address is what the page fetches. The contract is untouched. Test: `projects/bricks/surfaces/surfaces.spec.ts`, "bx-surface recipe photos supplied by the page". Still open: the browser and axe run in CI, and the release nerv:B-468-T01 needs. 2026-12-30: read against its Check with F-091-T01 closed. The Check asks for a released version, and 0.41.0, the newest, is older: F-091-T02.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

## Closed 2026-12-31

### B-092

**Dependabot alerts 6 and 7 (dompurify 3.4.17, SAFE_FOR_TEMPLATES bypass) have no fix: monaco-editor 0.58.0 pins and vendors the vulnerable copy**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: B-092-T02 is on main (#773): what the builds load is DOMPurify 3.5.1, seen in a build of main on 2026-12-31. Test: tools/editor-library.test.mjs. GitHub closed both alerts (B-092-T01).

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-P): npm audit --omit=dev exit 1, 1 high and 1 moderate (GHSA-qm7q-q8h9-jg8q, GHSA-hrxw-jjj6-2g2j), both dompurify <= 3.4.18 through monaco-editor 0.58.0 (the latest stable; its package.json pins dompurify 3.4.17 exactly, and its ESM build vendors the same copy at esm/vs/base/browser/dompurify/dompurify.js). Dependabot opened alerts 6 and 7 on 2026-12-19 and its security update run 50525673896 failed: no fixable version while monaco pins it. Both advisories need SAFE_FOR_TEMPLATES; in the installed monaco ESM tree the option is named only inside the vendored dompurify.js itself, so no Monaco call site sets it (a grep, not a proof). monaco-editor is an optional peer of @voidbrain/bricks (code-view entry point, F-006-T11); consumers install their own copy. |
| **Reproduce** | npm audit --omit=dev; gh api repos/voidbrain/bricks/dependabot/alerts; grep -rln SAFE_FOR_TEMPLATES node_modules/monaco-editor/esm |
| **Check** | Either monaco-editor moves to a release whose dompurify is >= 3.5.0 (npm audit --omit=dev clean, alerts closed by Dependabot), or the owner dismisses alerts 6 and 7 as vulnerable code not used, with the grep evidence in the dismissal; the outcome is written in this record |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: B-092-T02 is on main (#773): what the builds load is DOMPurify 3.5.1, seen in a build of main on 2026-12-31. Test: tools/editor-library.test.mjs. GitHub closed both alerts (B-092-T01). 2026-12-21: opened; first step B-092-T01. The owner's choice (dismissing an alert is ask-first): - A, dismiss both as not used. Paste: `for n in 6 7; do gh api -X PATCH repos/voidbrain/bricks/dependabot/alerts/$n -f state=dismissed -f dismissed_reason=not_used -f dismissed_comment="monaco-editor 0.58.0 vendors dompurify 3.4.17; no Monaco call site sets SAFE_FOR_TEMPLATES (B-092)"; done`. Expected: `gh api repos/voidbrain/bricks/dependabot/alerts --jq '[.[]|select(.state=="open")]|length'` prints `0`. - B, wait for a monaco-editor release whose dompurify is 3.5.0 or newer. Check: `npm view monaco-editor@latest dependencies.dompurify` (on 2026-12-21 latest 0.58.0 and next 0.59.0-dev-20261220 both say `3.4.17`). 2026-12-22, checked again in the installed Monaco 0.58.0 (the owner's choice above is still open): - Raising the npm package does not help. Nothing in Monaco imports `dompurify`; it runs its own copy, `esm/vs/base/browser/dompurify/dompurify.js`, which says 3.4.17. An npm override to 3.5.0 or newer would close both alerts while the old code still runs. - The option is not used. Every call goes through `doSanitizeHtml` in `domSanitize.js`, whose settings are a fixed set without `SAFE_FOR_TEMPLATES`. One of its two outputs is text that can be parsed again, which matters only with that option. Bricks calls no sanitizer itself. - No Monaco release has the fix: latest 0.58.0 and next 0.59.0-dev-20261222 both name 3.4.17. DOMPurify's newest is 3.5.2. - On their main, the lock files of NERV, Blueprints, FPVBuddy, Clay, Hobo, Grover, OpenBando and Coordinator hold neither Monaco nor DOMPurify. The Bricks package names Monaco as an optional peer. Audit 2026-12-21: [PR #553](https://github.com/voidbrain/bricks/pull/553) 2026-12-29: what the builds of this repository load is DOMPurify 3.5.1 (B-092-T02). The npm override alone would have hidden the notices, as written above; `projects/bricks/tools/editor-library.mjs` also replaces the copy inside Monaco before each build, and the build fails when a built file carries another version. A project that shows the editor needs both: the override, and this script before its own build.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### B-125

**The tests leave their temporary folders on the Mac**
### B-140

**An image address pattern with the g or y flag accepts and refuses the same address in turn**
### B-143

**bx-disclosure loses a second press that comes before the redraw**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: B-125-T01 is on main (#760): a test run leaves no folder of ours, also when a test fails, seen on 2026-12-31. Test: tools/test-tmp.test.mjs.

| | |
|---|---|
| **Issue** | `tools/check-licences.test.mjs` (line 20) and `tools/release-publish-retry.test.mjs` (line 65) make a folder per case and never remove it. On 2026-12-23 the owner's Mac held 8,373 `bricks-licences-` and 3,317 `bricks-publish-` folders, all older than two days; every scan of its temporary folder is slow. |
| **Reproduce** | Count the folders named above in the temporary folder, run the test file, count again. |
| **Check** | After the test run the temporary folder holds no new folder of ours, also when a test fails. NERV's way, one temporary folder for each test file's process (nerv:B-596), covers every file at once. |
💻 **→ Human action required: No**<br />Closed 2026-12-31: contract/surface.ts:419-427 resets lastIndex; contract/surface.spec.ts:297-306 tests g and y patterns (PR #739, train #752).

| | |
|---|---|
| **Issue** | imageUrlPattern, the option a consumer passes to the surface contract, is used with RegExp.test, which keeps its place between calls when the pattern has the g or y flag. The same valid board is then accepted, refused, accepted, refused. |
| **Reproduce** | Probe on 5e5151f9: validateSurfaceResult four times with one board with one image and a pattern with the g flag gives true, false, true, false. contract/surface.ts, imageUrlAllowed. |
| **Check** | A pattern with the g or y flag gives the same answer every time |
💻 **→ Human action required: No**<br />Closed 2026-12-31: PR #759 merged; acceptance confirmed on main in disclosure.ts, e2e/disclosure-second-press.spec.ts and small.spec.ts.

| | |
|---|---|
| **Issue** | `bx-disclosure` binds `[open]="open()"` on its native details element and copies the browser's state back on `toggle`. Between that and the next drawing a second press is lost: the drawing sets the fold back to what the first press left. A person needs a very fast double press, and pressing again helps. A page that is busy, or a test that presses twice, meets it more easily. |
| **Reproduce** | Measured 2026-12-28 in 𖣂 NERV with `@voidbrain/bricks` 0.41.0, in a page that forces the order. The disclosure is open; the summary is pressed, and pressed again inside the first `toggle` event, after the component's own handler and before the drawing. Expected: open again. Seen: closed. Not a fault, but close to it: with both presses in one turn, before any `toggle`, the disclosure stays open, which is right, and the host gets no `openChange`, because nothing changed. |
| **Check** | After two presses, also with the second inside the first `toggle`, the fold on the page, `open()` and the last `openChange` agree and show the last press. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: B-125-T01 is on main (#760): a test run leaves no folder of ours, also when a test fails, seen on 2026-12-31. Test: tools/test-tmp.test.mjs. 2026-12-23: opened; first step B-125-T01. 2026-12-28: B-125-T01 implemented on branch coding/b-125-t01-2e3e4386, failing test first. Test: `tools/test-tmp.test.mjs`. `npm run test:tools` now loads `tools/test-tmp.mjs`, which gives each test file's process one temporary folder and removes it at exit. A test file run alone needs the same flag: `node --import ./tools/test-tmp.mjs --test tools/<name>.test.mjs`. `package.json` changes for this project only. The folders already on the Mac are not touched. Nothing is left to check.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### B-145

**The quick check passes what CI then refuses**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: B-145-T01 is on main (#832): check:fast and the checks of CI are compared, seen on 2026-12-31. Test: tools/check-fast.test.mjs.

| | |
|---|---|
| **Issue** | `npm run check:fast` left out five checks that CI runs: file sizes, conventions, the archive's summary, integrations and tooling. A change could pass here and fail on GitHub, where each round costs a whole run. |
| **Reproduce** | 2026-12-30: #830 failed twice in CI on the size limit of `e2e/catalogue.spec.ts`, after `check:fast` had passed. |
| **Check** | `tools/check-fast.test.mjs` compares the two lists: a check that CI runs by name is in `check:fast`, or stands in the test with the reason why a push cannot wait for it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: B-145-T01 is on main (#832): check:fast and the checks of CI are compared, seen on 2026-12-31. Test: tools/check-fast.test.mjs. 2026-12-30: opened and built, failing test first. The five take about ten seconds together. The same comparison for every project belongs in the harness (project-harness F-173).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

### F-102

**Level bars: a step's level as small bars on the step card, the batch band and the river's pool chips**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: F-102-T01 is on main (#733) with its unit and browser tests, six themes at 1440 and 320 px, run on 2026-12-31.

| | |
|---|---|
| **Issue** | Demand: 𖣂 NERV:F-185-T25: a step has a model tier (small, middle, strong), and the owner asked to see it as a level or an icon on every step card, chip and panel, with the batch's own on its head. `bx-step-card`, `bx-batch-band` and the river's pool chips have no place for a level, so NERV's River says it in words and its treemap tiles and pool chips do not show it. Searched Bricks' records, steps and open PRs 2026-12-28: none covers it; `bx-meter` and `bx-ring-meter` show a measured value, not a level of three |
| **Reproduce** | Give a step card, a batch or a pool step a level: there is no field for it and nothing is drawn |
| **Check** | `bx-level-bars` draws `level` (`BxLevel`: `value`, `max` 3 unless given, `label` in the host's words) as small rising bars, the first `value` filled and the rest outlined in the colour of the text around them, with the words for screen readers and on hover; `silent` leaves the words to the text beside it. `StepCardItem.level` shows it in the full, row, two-line, block and box sizes after the category icon and says it in the card's name (the bar size has no room and leaves it out); `BatchBandItem.level` is a line of its own under the head, bars and words, so the head's room stays as it is, and the zoomed-out band says it in its name; `RiverPoolStep.level` shows it on the pool's chip. Without a level nothing changes. Tokens only, no new one. Failing tests first; every theme, axe, 320 px; catalogue, style guide and changelog in the same change |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: F-102-T01 is on main (#733) with its unit and browser tests, six themes at 1440 and 320 px, run on 2026-12-31. 2026-12-28: opened; first step F-102-T01.
**Next action / closure evidence:** Closed 2026-12-31: contract/surface.ts:419-427 resets lastIndex; contract/surface.spec.ts:297-306 tests g and y patterns (PR #739, train #752). 2026-12-31: 2026-12-31: B-140-T01 verified on main: contract/surface.ts:419-427 resets lastIndex around both pattern tests; contract/surface.spec.ts:297-306 checks g and y patterns give true four times. Nothing is left to check. 2026-12-28: opened; first step B-140-T01.
**Next action / closure evidence:** Closed 2026-12-31: PR #759 merged; acceptance confirmed on main in disclosure.ts, e2e/disclosure-second-press.spec.ts and small.spec.ts. 2026-12-31: 2026-12-31: B-143-T01 verified on main and closed. disclosure.ts:75-92 writes the fold only for what the host asks (the effect, known guard) and onToggle copies the browser's state to open(); e2e/disclosure-second-press.spec.ts covers a second press inside the toggle event and in one turn, with the told text matching the fold; small.spec.ts:164-195 covers the second press before the drawing, host-set open, and a content redraw keeping the fold. The browser test runs in CI only. Nothing is left to check. 2026-12-28: opened; first step B-143-T01. Found while repairing a test that failed on GitHub's machines; that those machines met exactly this order was not seen. 2026-12-28: B-143-T01 implemented on branch records/disclosure-second-press ([#759](https://github.com/voidbrain/bricks/pull/759)), failing tests first. The fold is no longer bound: what the browser told is never written back, and the component writes only what the host asks for. The order of "Reproduce" is a browser test, `e2e/disclosure-second-press.spec.ts`; the catalogue's sample now says what its host was told. Left: merge on green CI, and a release for the projects that use it.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### F-057

**bx-usage-meter: a value against its limit, with a sparkline of the last minutes**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: Closed 2026-12-31. bx-sparkline and bx-usage-meter are in 0.42.0 on npm (release run 52992864779, approved by the owner). Test: projects/bricks/components/usage-meter.spec.ts, e2e/usage-meter.spec.ts. The release itself: #857, tag v0.42.0 on dd650cb3.

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~23:45 (via the coordinator): 'can we show cpu, gpu, memory and disk usage in nerv?'. Bricks first: 𖣂 NERV's host usage panel (NERV:F-215) needs one compact usage meter per metric. Bricks already has bx-meter (bar, threshold mark, tones ok, warn, danger, info, accent), bx-ring-meter (ring, threshold tick) and bx-stat, and bx-line-chart for full charts; there is no sparkline and no part that puts a meter, its limit, a state word and a recent trend together. |
| **Reproduce** | Search on main 7b73b4b: projects/bricks/components has meter.ts, ring-meter.ts, stat.ts, line-chart.ts and no sparkline; no record or step mentions a sparkline or usage meter. |
| **Check** | bx-sparkline and bx-usage-meter are in a release: a usage meter shows a value against its limit as a bar (bx-meter) or a ring (bx-ring-meter), the state in words (ok, high, full) and in colour tokens, and a sparkline of the recent samples; axe clean in every theme; catalogue demos; NERV:F-215-T03 can use it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: Closed 2026-12-31. bx-sparkline and bx-usage-meter are in 0.42.0 on npm (release run 52992864779, approved by the owner). Test: projects/bricks/components/usage-meter.spec.ts, e2e/usage-meter.spec.ts. The release itself: #857, tag v0.42.0 on dd650cb3. 2026-12-13 (bricks#323): opened from NERV:F-215 (host usage panel); first step F-057-T01 (bx-sparkline), then F-057-T02 (bx-usage-meter). Extends bx-meter and bx-ring-meter instead of a new meter. <a id="decision-release"></a>2026-12-31, F-057-T03, a question for the owner: may Bricks 0.42.0 go out? The last release is 0.41.0 of 2026-12-23. Since then 98 notes of changes wait in `changelog/unreleased`: mostly the River, windows, terminals, touch and the keyboard, and new parts such as the usage meter. - **Yes (recommended).** An agent prepares and tags it (F-057-T04). You then approve the publishing once on GitHub (F-057-T05). Two changes break something, both in the River: the labels `pastOpen` and `pastClose`, and the "+ N more" fold of a stacked band. The notes say how to move. - **Not yet.** Say what must be in it first. NERV and Blueprints go on with builds between releases; the other projects stay on 0.41.0. Reply in chat: `bricks approved`, or `F-057-T03: not yet, <what is missing>`.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---
