# Closed backlog — 2026

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-07 – 2026-12-13](#archive-week-2026-12-07) | 6 | 3 |
| [2026-11-30 – 2026-12-06](#archive-week-2026-11-30) | 7 | 0 |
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

<a id="archive-week-2026-12-07"></a>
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
