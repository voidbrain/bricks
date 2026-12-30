# <a id="top"></a>bricks backlog

Current work ledger, reviewed 28 December 2026 against main `36f34f87` ([log](archive/reconciliation-2026.md); every merged PR named, F-040-T02). Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 167 h agent + 0.5 h owner across 163 open steps of 39 features and 31 other records. 5.25 h of actual effort recorded on 5 steps. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

### <a id="b-096"></a>[🐞 B-096](#top)

**The River jumps when the past or the landers load late**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟣 Very large | 9 h | — | [F-033-T54](#f-033-t54) | 🤖 | — | — |

💻 **→** Next: B-096-T01 — bx-river keeps the reader's place as content arrives above, and folds the past into one line and its last train (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner, 2026-12-22, on the live River: "river loads past work in a separate xhr call in lazy mode. this forces 'now' to jump when past is ready. avoid loading in the above the top". bx-river draws the past, day lines, trains and the landing board above the now line, so whatever arrives there pushes everything under it down. |
| **Reproduce** | Show a bx-river without past trains, then give it landed trains and past batches: the now line moves down by their height. |
| **Check** | What arrives or grows above moves neither the now line nor the first visible card by more than 1 px, at 1440 and 390 px, in both orders of arrival. All of the past is drawn, above the now line, with nothing to open it. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-096-t01"></a>B-096-T01 — bx-river keeps the reader's place as content arrives above, and folds the past into one line and its last train | — | 0 h | 2 h | Implemented; verification pending | — | [F-033-T54](#f-033-t54) | library | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟡 Medium | <a id="b-096-t02"></a>B-096-T02 — bx-river draws the whole past above the now line, which never moves because of it; no open button | — | 0 h | 2 h | Implemented; verification pending | — | — | library | [PR #658](https://github.com/voidbrain/bricks/pull/658) recorded |
| 🟡 Medium | <a id="b-096-t03"></a>B-096-T03 — bx-river in WebKit: the past that arrives while the reader scrolls never throws them away from their place | — | 0 h | 3 h | Implemented; verification pending | — | — | library | [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded |
| 🟢 Small | <a id="b-096-t04"></a>B-096-T04 — bx-river: at the end of the river the area keeps its height, and a refresh keeps the reader there | — | 0 h | 1 h | Implemented; verification pending | — | — | library | [PR #699](https://github.com/voidbrain/bricks/pull/699) recorded; [PR #811](https://github.com/voidbrain/bricks/pull/811) opened by NERV from coding/b-096-t04-490aebcf |
| 🟢 Small | <a id="b-096-t05"></a>B-096-T05 — bx-river in WebKit: landers that go can leave 12 px of empty room above the river | — | 0 h | 1 h | Implemented; verification pending | — | — | library | [PR #710](https://github.com/voidbrain/bricks/pull/710) recorded |
| 🟣 Very large | **Total** | — | 0 h (0 of 5 steps recorded) | 9 h | 0 of 5 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-096.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-096-T01: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · B-096-T02: [PR #658](https://github.com/voidbrain/bricks/pull/658) recorded · B-096-T03: [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded · B-096-T04: [PR #699](https://github.com/voidbrain/bricks/pull/699) recorded; [PR #811](https://github.com/voidbrain/bricks/pull/811) opened by NERV from coding/b-096-t04-490aebcf · B-096-T05: [PR #710](https://github.com/voidbrain/bricks/pull/710) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-046"></a>[🐞 B-046](#top)

**bx-data-table breaks short cells over several lines**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, on NERV's Summary records table: "avoid the fucking breaks in tables!": the ID wraps as F- / 141 under its project icon, '4 of 5 / steps' and '13 / Dec' wrap, while the Title column has room |
| **Reproduce** | bx-data-table with an icon-plus-ID cell, a count and a short date beside a long title, at 1440 px |
| **Check** | Spec failing first: ID, number, count, date, status and action cells never wrap (icon inline before the ID); only the column marked wrap (the title or description) wraps and takes the remaining width; at 390 px the table scrolls sideways instead of breaking short cells; catalogue, axe, every theme; style-guide line: tables never break short cells |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-046-t01"></a>B-046-T01 — bx-data-table: short cells stay on one line; only the wrap column wraps | — | 0 h | Completed | [PR #281](https://github.com/voidbrain/bricks/pull/281) recorded; [PR #283](https://github.com/voidbrain/bricks/pull/283) Queue B batch 19; [PR #284](https://github.com/voidbrain/bricks/pull/284) release 0.27.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-046.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-046-T01: [PR #281](https://github.com/voidbrain/bricks/pull/281) recorded; [PR #283](https://github.com/voidbrain/bricks/pull/283) Queue B batch 19; [PR #284](https://github.com/voidbrain/bricks/pull/284) release 0.27.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="b-051"></a>[🐞 B-051](#top)

**Catalogue axe tests time out on CI: the 44-combination contrast test and others hit 300 s**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-12: 'catalogue › all 44 Theme · Mode · Accent combinations pass axe and keep every text pair at AA' timed out at 300 s on bricks#281 twice (records only) and on the 0.28.0 release PR #287 (with 'bx-image-choice-card passes axe in every theme', 30 s), changes that touch no component; the catalogue grows each batch (B-028-T01 covers the whole-page test's order, not its time) |
| **Reproduce** | CI check job on a records-only PR: e2e/catalogue.spec.ts:2938 times out |
| **Check** | Measured first (the test's time per combination on CI, committed as evidence); then the combination test split or sharded so each part stays well under its timeout, with a test that fails when one part passes 50% of its budget; 20 CI runs green |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 4 steps recorded) | 0 h | 4 of 4 completed | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-051-t01"></a>B-051-T01 — Split the 44-combination contrast test so CI stays under its timeout | — | 0 h | Completed | [PR #287](https://github.com/voidbrain/bricks/pull/287) recorded, seen on #287; [PR #289](https://github.com/voidbrain/bricks/pull/289) batch 21 |
| — | <a id="b-051-t02"></a>B-051-T02 — Split the other catalogue browser tests that pass half their CI budget | — | 0 h | Completed | [PR #301](https://github.com/voidbrain/bricks/pull/301) part: bx-work-graph F-017-T21 matrix test split per width (controls) and per width and theme (axe); it blocked #297 and #301 past half its 30 s budget; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1 |
| — | <a id="b-051-t03"></a>B-051-T03 — Split the two bx-work-graph catalogue tests that pass half their CI budget on main (F-017-T23, F-017-T27) per theme | — | 0 h | Completed | [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="b-051-t04"></a>B-051-T04 — Split the mock compare F-052-T01 and F-052-T02 catalogue tests per theme: they pass half their CI budget | — | 0 h | Completed | [PR #364](https://github.com/voidbrain/bricks/pull/364) recorded and implemented: F-052-T01 and F-052-T02 split per theme; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-051.md) · [Notes](work/notes/B-051/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-051-T01: [PR #287](https://github.com/voidbrain/bricks/pull/287) recorded, seen on #287; [PR #289](https://github.com/voidbrain/bricks/pull/289) batch 21 · B-051-T02: [PR #301](https://github.com/voidbrain/bricks/pull/301) part: bx-work-graph F-017-T21 matrix test split per width (controls) and per width and theme (axe); it blocked #297 and #301 past half its 30 s budget; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1 · B-051-T03: [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · B-051-T04: [PR #364](https://github.com/voidbrain/bricks/pull/364) recorded and implemented: F-052-T01 and F-052-T02 split per theme; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="b-053"></a>[🐞 B-053](#top)

**bx-river's line routing takes about 28 s per route on a river with a thousand milestones**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-346 (NERV#1564, Queue A batch 54, Bricks 0.30.0): on an invented index the live one's shape (8 batch cards, one folded pool group, 1153 `.bx-rv-milestone` labels, a river 34 279 px tall, 44 lines), each `routeLines` run blocks the main thread for about 28 s, and opening the river runs it three times (about 84 s). The CPU profile puts about 80% of the time in `over()`: every grid edge `shortest()` relaxes scans every card and text box, and the grid has a track pair per box edge, so one line costs (boxes × 8)² edges × boxes. Lines whose ends fold into the same pool fold head are routed one by one along the same boxes. The first route also runs before the ResizeObserver has set `width` (0), so the river routes again at once. With only the order lines (14 paths) the same river still takes about 0.6 s per route (1.8 s per open, River 1.36 s against the Timeline's 0.09 s), where 0.29.0 routed it in well under 0.1 s: 0.30.0's text obstacles (`RIVER_TEXTS`, side rails F-033-T16) put every milestone label into the grid. |
| **Reproduce** | NERV's `test/workshop-river-budget.browser.mjs` on NERV#1564 (dependency lines on by default): the River's first band shows after about 28 s and the page stays busy for about 84 s; 'Browser call timed out: Runtime.evaluate'. |
| **Check** | A spec committed failing first: `routeLines` on 8 cards, one fold head, 1150 text obstacles over a 34 000 px river and 44 lines finishes within a bounded time (under 3 s in the unit run: CI measured 539 ms on run 49060765525, 58 ms locally, 13-16 s before the fix), and the river routes once when it opens, not before its width is known |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-053-t01"></a>B-053-T01 — Bound bx-river's line routing time on a river with many text boxes | — | 0 h | Completed | [PR #300](https://github.com/voidbrain/bricks/pull/300) recorded; [PR #301](https://github.com/voidbrain/bricks/pull/301) batch 25: route against nearby row bands only, no route at width 0; [PR #302](https://github.com/voidbrain/bricks/pull/302) released in 0.30.1; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-053.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-053-T01: [PR #300](https://github.com/voidbrain/bricks/pull/300) recorded; [PR #301](https://github.com/voidbrain/bricks/pull/301) batch 25: route against nearby row bands only, no route at width 0; [PR #302](https://github.com/voidbrain/bricks/pull/302) released in 0.30.1; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-056"></a>[🐞 B-056](#top)

**bx-river 0.32.0 takes about twice as long as 0.31.0 to draw NERV's River (line routing)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:F-181-T33 (Queue A batch 57, moving NERV's River from 0.31.0 to 0.32.0): NERV's River budget test (an invented index, 11 projects, about 300 steps, 3 rounds from the Backlog view) draws the River in about 400 ms on 0.32.0 against 175 ms on 0.31.0 (the Timeline 60 to 110 ms; the budget is twice the Timeline plus 50 ms). NERV-side toggles do not move it: no time rail (no `start`), no notes, the pool as List, no dependency lines (only order lines), the toolbar and side column as before: all about 400 ms. The CPU profile of one open: about 150 ms in `routeLines`' grid search (`shortest`, `shared`, `over`) and 64 ms in getBoundingClientRect, so 0.32.0's new texts and rows (queue heads under the now line, the past rows, flow labels, the rail) look like new obstacles and tracks for every route. |
| **Reproduce** | NERV's test/workshop-river-budget.browser.mjs on NERV's queue-a/batch-57 branch (Bricks 0.32.0): 'River ready in 400 ms, budget 190 ms'; the same test on NERV main (0.31.0) passes at 175 ms |
| **Check** | A spec committed failing first that times `routeLines` (or a river open) on a river of 0.32.0's shape against 0.31.0's within a bound; NERV's River budget test passes again on the release |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-056-t01"></a>B-056-T01 — bx-river draws NERV's River as fast as 0.31.0 did | — | 0 h | Completed | [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="b-056-t02"></a>B-056-T02 — bx-river opens with less layout: off-screen items windowed, no forced size read in checkNow | — | 0 h | Completed | [PR #349](https://github.com/voidbrain/bricks/pull/349) recorded; [PR #426](https://github.com/voidbrain/bricks/pull/426) draft of 2026-12-15, replaced; [PR #703](https://github.com/voidbrain/bricks/pull/703) measured, closed as not built |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-056.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-056-T01: [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · B-056-T02: [PR #349](https://github.com/voidbrain/bricks/pull/349) recorded; [PR #426](https://github.com/voidbrain/bricks/pull/426) draft of 2026-12-15, replaced; [PR #703](https://github.com/voidbrain/bricks/pull/703) measured, closed as not built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-073"></a>[🐞 B-073](#top)

**Browser tests that run axe in every theme time out at Playwright's default 30 s on busy CI runners**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-073-T04 — Measure the slowest every-theme browser tests after #331 and split them per theme (Planned).

| | |
|---|---|
| **Issue** | On 2026-12-16 most open PRs and merge train #460 failed the browser suite on one or two tests that run axe in every theme, each a different test from run to run: group panel item actions (F-072-T01), board version 2 (F-054-T01), board shapes (F-054-T05), night chips (B-044-T02), B-048-T01 chart series, F-006-T25 tooltip, every Theme · Mode · Accent, bx-gantt (F-029-T05). Each failed with "Test timeout of 30000ms exceeded" inside an axe pass or the key press after it; all pass locally and on rerun. Cause (measured for B-069 and B-070): every AxeBuilder.analyze() reads the whole catalogue, about 40,000 elements, whatever it includes, so a test with one pass per theme spends most of its 30 s in axe on a busy runner (suite 1.1 h) |
| **Reproduce** | gh run view 49790423919 -R voidbrain/bricks --log-failed (train #460): catalogue.spec.ts:2208 and :4551. Not reproduced locally |
| **Check** | The browser suite passes in 10 consecutive CI runs with no timeout in an axe test; no assertion skipped or loosened |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-073-t04"></a>B-073-T04 — Measure the slowest every-theme browser tests after #331 and split them per theme | — | 0 h | 1 h | Planned | library | [PR #499](https://github.com/voidbrain/bricks/pull/499) recorded; [PR #743](https://github.com/voidbrain/bricks/pull/743) opened by NERV from coding/b-073-t04-7e5484ad |
| 🟢 Small | **Total** | — | 0 h (0 of 4 steps recorded) | 1 h | 3 of 4 completed | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-073-t01"></a>B-073-T01 — Give browser tests a 90 s budget on CI, where each axe pass reads the whole catalogue | — | 0 h | Completed | [PR #462](https://github.com/voidbrain/bricks/pull/462) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="b-073-t02"></a>B-073-T02 — The four every-theme axe tests outside the catalogue keep CI's 90 s budget instead of their own 60 s | — | 0 h | Completed | [PR #486](https://github.com/voidbrain/bricks/pull/486) recorded; [PR #555](https://github.com/voidbrain/bricks/pull/555) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="b-073-t03"></a>B-073-T03 — CI's per-test browser budget rises from 90 s to 120 s, with the explicit 90 s overrides; local runs unchanged | — | 0 h | Completed | [PR #499](https://github.com/voidbrain/bricks/pull/499) recorded; [PR #500](https://github.com/voidbrain/bricks/pull/500) implemented: 120 s on CI in the config and the overrides; the board shapes test's last 90&#95;000 override fixed in batch 30 (queue/q3-b30); [PR #560](https://github.com/voidbrain/bricks/pull/560) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-073.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-073-T01: [PR #462](https://github.com/voidbrain/bricks/pull/462) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · B-073-T02: [PR #486](https://github.com/voidbrain/bricks/pull/486) recorded; [PR #555](https://github.com/voidbrain/bricks/pull/555) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · B-073-T03: [PR #499](https://github.com/voidbrain/bricks/pull/499) recorded; [PR #500](https://github.com/voidbrain/bricks/pull/500) implemented: 120 s on CI in the config and the overrides; the board shapes test's last 90&#95;000 override fixed in batch 30 (queue/q3-b30); [PR #560](https://github.com/voidbrain/bricks/pull/560) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · B-073-T04: [PR #499](https://github.com/voidbrain/bricks/pull/499) recorded; [PR #743](https://github.com/voidbrain/bricks/pull/743) opened by NERV from coding/b-073-t04-7e5484ad. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-080"></a>[🐞 B-080](#top)

**A merge train takes 60-75 min (2 h+ on a busy runner) because the browser suite runs in one job**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-17: trains #473 and #476 ran the browser suite (axe in every theme, tokens, keyboard, 320 px; ~600 tests) for 60 min to 2 h in one job on a shared runner; one lander lands one train at a time, so Bricks lands at most ~5 PRs an hour, slower than agents opened them (23 open, NERV queue C paused at the 20 limit). Owner 2026-12-17: 'ok' to sharding. |
| **Reproduce** | gh run list -R voidbrain/bricks --workflow ci.yml: check runs of 60-120 min. |
| **Check** | The browser suite runs in 3-4 parallel shard jobs, each with its own report and trace on failure; a required 'check' still reports one result for branch protection (a final job needing all shards); main's run time measured before and after (target ~25 min); a time limit per shard about 1.5x its slowest run (with B-079); the same tests run. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-080-t01"></a>B-080-T01 — A merge train takes 60-75 min (2 h+ on a busy runner) because the browser suite runs in one job | — | 0 h | Completed | [PR #480](https://github.com/voidbrain/bricks/pull/480) browser suite in four shards; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="b-080-t02"></a>B-080-T02 — The fifth theme (#331) pushed the catalogue browser shards to 37-40 min, and shard 1 hit the 40 min job limit | — | 0 h | Completed | [PR #501](https://github.com/voidbrain/bricks/pull/501) seven catalogue shards; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-080.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-080-T01: [PR #480](https://github.com/voidbrain/bricks/pull/480) browser suite in four shards; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · B-080-T02: [PR #501](https://github.com/voidbrain/bricks/pull/501) seven catalogue shards; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### <a id="b-101"></a>[🐞 B-101](#top)

**A surface image address with a backslash or a leading control character can load a picture from another site**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The default check of a surface's image address says "relative paths only", but accepts `/\\host/a`, `\\\\host/a` and an address that starts with a control character. A browser reads a backslash as a slash and drops the control character, so the picture comes from another site. A model that writes a surface could so make the page call a site of its choice. Found in the review of #623 (F-080-T01), whose board picture uses the same pattern. |
| **Reproduce** | Give `validateSurfaceResult` an image-choice surface with the image address `/\\evil.test/p.png` and no pattern of the host's own: it is accepted, and `new URL(address, page)` is on evil.test |
| **Check** | The unit tests of B-101-T01's acceptance pass; they fail on main at 63b05391 |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-101-t01"></a>B-101-T01 — A surface image address with a backslash or a leading control character can load a picture from another site | — | 0 h | Completed | [PR #625](https://github.com/voidbrain/bricks/pull/625) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-101.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-101-T01: [PR #625](https://github.com/voidbrain/bricks/pull/625) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-105"></a>[🐞 B-105](#top)

**bx-river: the line from a batch to the next one of its queue does not show**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-105-T01 — Always draw the line between a queue's batches (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The line from each batch to the next of the same queue shows only for the card picked, focused or under the pointer (F-033-T55's review), and never when the later batch also waits on the earlier one, as a dependency takes its place. The NERV owner, on the live River 2026-12-22: 'where are the follow lines?'; decided 2026-12-13: 'keep just the subsequent lines'. |
| **Reproduce** | bx-river with two queued batches of one queue and allLines false: no line between them. With the second depending on the first: a side dependency line only, with allLines true. |
| **Check** | Every batch (not past) has its line to the next of its queue, bottom edge to top edge, with allLines on or off, also where the later one depends on the earlier; on a plan of 4 queues, 20 batches of 10 steps |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-105-t01"></a>B-105-T01 — Always draw the line between a queue's batches | — | 0 h | 0 h | Implemented; verification pending | library | [PR #630](https://github.com/voidbrain/bricks/pull/630) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟢 Small | <a id="b-105-t02"></a>B-105-T02 — One keyboard stop for a card, its lines read from there | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #746](https://github.com/voidbrain/bricks/pull/746) opened by NERV from coding/b-105-t02-64bdfc10 |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.25 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-105.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-105-T01: [PR #630](https://github.com/voidbrain/bricks/pull/630) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · B-105-T02: [PR #746](https://github.com/voidbrain/bricks/pull/746) opened by NERV from coding/b-105-t02-64bdfc10. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-144"></a>[🐞 B-144](#top)

**bx-terminal types letters twice, or the whole line again, when the system handles the keys**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-144-T01 — Failing tests first: the terminal reads each change of its hidden field itself, once (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The owner of 𖣂 NERV, 2026-12-29, typing in its web terminal in Chrome on a Mac: letters came twice and whole lines were typed again, also into the program. When the system's text input handles a key (keyCode 229: predictions, an input method, a phone's keyboard), xterm.js 6.0.0 compares its hidden field with a copy a moment later. Fast keys are read more than once, and when a letter was corrected it sends the whole field again. The screen-reader mode, which `bx-terminal` has on, keeps the typed line in that field. |
| **Reproduce** | Send the keys of "nothing" with keyCode 229 and their changes of the field in one turn. Expected: "nothing". Seen: "nothingothingthinghingingngg". |
| **Check** | Each letter goes out once, however fast; a correction sends only what it changes; keys that the emulator reads itself and composed letters stay as they were. Screen-reader mode stays on. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-144-t01"></a>B-144-T01 — Failing tests first: the terminal reads each change of its hidden field itself, once | 1 h | 0 h | 0 h | Implemented; verification pending | library | [PR #765](https://github.com/voidbrain/bricks/pull/765) built |
| 🟢 Small | <a id="b-144-t02"></a>B-144-T02 — Return with Shift starts a new line in the terminal | 1 h | 0 h | 0 h | Implemented; verification pending | library | [PR #767](https://github.com/voidbrain/bricks/pull/767) built |
| 🟢 Small | **Total** | 2 h | 0 h (0 of 2 steps recorded) | 0 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-144.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-144-T01: [PR #765](https://github.com/voidbrain/bricks/pull/765) built · B-144-T02: [PR #767](https://github.com/voidbrain/bricks/pull/767) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="f-029"></a>[✨ F-029](#top)

**bx-gantt v2 (readable dates, navigation, compact rows, a Day view, area colours, dragging) and bx-calendar cards**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-029-T13 — bx-gantt: a pointer drag scrolls the chart near its edges, and touch drags from a row's label (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-07 on NERV's Timeline (𖣂 NERV:F-170-T02, screenshot): the date ticks show raw YYYY-MM-DD and scroll away; week and month views cannot move; the left column spends its width on full titles while bars repeat the ids; every item starts at 00:00 and there is no Day view; area groups ignore the area colours and patterns the work graph defines; bars cannot be dragged. |
| **Reproduce** | NERV Workshop → Steps → Timeline, or the catalogue's Gantt demo. |
| **Check** | `F-029-T01` to `T05` each with unit tests, a Playwright check and axe in every theme; `F-029-T06` and `F-029-T07` closed 2026-12-21: 0.20.0 shipped on 2026-12-10 ([#220](https://github.com/voidbrain/bricks/pull/220)). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-029-t13"></a>F-029-T13 — bx-gantt: a pointer drag scrolls the chart near its edges, and touch drags from a row's label | — | 0 h | 2 h | Planned | library | 🤖 | [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded |
| 🟢 Small | <a id="f-029-t17"></a>F-029-T17 — Doc comment on calendar viewLabels | 0.25 h | 0 h | 0 h | Implemented; verification pending | library | 🤖 | [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #689](https://github.com/voidbrain/bricks/pull/689) opened by NERV |
| 🟡 Medium | **Total** | 25 h (13 of 17 steps) | 0 h (0 of 17 steps recorded) | 2 h | 15 of 17 completed | | | |

<details><summary>Done steps (15)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-029-t01"></a>F-029-T01 — bx-gantt: readable dates, sticky header and left column, navigation in week and month | 3 h | 0 h | Completed | [PR #157](https://github.com/voidbrain/bricks/pull/157); [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t02"></a>F-029-T02 — bx-gantt: compact rows, a placeholder in each bar, details on hover and click | 3 h | 0 h | Completed | [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13, not started; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #240](https://github.com/voidbrain/bricks/pull/240) Queue A batch 21; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded |
| — | <a id="f-029-t03"></a>F-029-T03 — bx-gantt: a Day view with hours | 2.5 h | 0 h | Completed | [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded |
| — | <a id="f-029-t04"></a>F-029-T04 — bx-gantt: area colours and patterns like the work graph | 2 h | 0 h | Completed | [PR #275](https://github.com/voidbrain/bricks/pull/275) Queue B batch 16; [PR #278](https://github.com/voidbrain/bricks/pull/278) closing sweep: kept; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded |
| — | <a id="f-029-t05"></a>F-029-T05 — bx-gantt: drag a bar or a group row, with a draft the consumer confirms | 4 h | 0 h | Completed | [PR #161](https://github.com/voidbrain/bricks/pull/161); [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-029-t06"></a>F-029-T06 — Release 0.20.0 with the Gantt changes | 0.25 h | 0 h | Completed | [PR #166](https://github.com/voidbrain/bricks/pull/166); [PR #181](https://github.com/voidbrain/bricks/pull/181); [PR #198](https://github.com/voidbrain/bricks/pull/198); [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #570](https://github.com/voidbrain/bricks/pull/570) closed (owner-step triage) |
| — | <a id="f-029-t07"></a>F-029-T07 — Owner: approve the 0.20.0 release and its npm publish | 0 h | 0 h | Completed | [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #570](https://github.com/voidbrain/bricks/pull/570) closed (owner-step triage); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-029-t08"></a>F-029-T08 — bx-calendar: items as cards, more on click | 2.5 h | 0 h | Completed | [PR #158](https://github.com/voidbrain/bricks/pull/158); [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t09"></a>F-029-T09 — bx-gantt: a collapsed group shows its end as a marker | 1.5 h | 0 h | Completed | [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t10"></a>F-029-T10 — bx-calendar: a night's free hours as a slot to fill | 2 h | 0 h | Completed | [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t11"></a>F-029-T11 — bx-calendar: items at their start time, and a night that runs into the next morning | 3 h | 0 h | Completed | [PR #206](https://github.com/voidbrain/bricks/pull/206) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t12"></a>F-029-T12 — bx-gantt: its own words in the page's language, and a swatch only on area rows | — | 0 h | Completed | [PR #355](https://github.com/voidbrain/bricks/pull/355) records the step; [PR #409](https://github.com/voidbrain/bricks/pull/409) records NERV #1746 hitting the same gap; [PR #410](https://github.com/voidbrain/bricks/pull/410) implementation (Queue BG); [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 |
| — | <a id="f-029-t14"></a>F-029-T14 — bx-calendar: a draft step in a night, drawn dashed and said in words | — | 0 h | Completed | [PR #363](https://github.com/voidbrain/bricks/pull/363) recorded; [PR #373](https://github.com/voidbrain/bricks/pull/373) built and landed in train #444; status set on queue/qb-1216; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-029-t15"></a>F-029-T15 — bx-calendar: Week and Month and the view group's name in the host's words | — | 0 h | Completed | [PR #373](https://github.com/voidbrain/bricks/pull/373) recorded; [PR #458](https://github.com/voidbrain/bricks/pull/458) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-029-t16"></a>F-029-T16 — bx-gantt: an item's colorToken, so a host's own area colours show | 1 h | 0 h | Completed | [PR #383](https://github.com/voidbrain/bricks/pull/383) implementation; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-029.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-029-T01: [PR #157](https://github.com/voidbrain/bricks/pull/157); [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T02: [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13, not started; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #240](https://github.com/voidbrain/bricks/pull/240) Queue A batch 21; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded · F-029-T03: [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded · F-029-T04: [PR #275](https://github.com/voidbrain/bricks/pull/275) Queue B batch 16; [PR #278](https://github.com/voidbrain/bricks/pull/278) closing sweep: kept; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded · F-029-T05: [PR #161](https://github.com/voidbrain/bricks/pull/161); [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-029-T06: [PR #166](https://github.com/voidbrain/bricks/pull/166); [PR #181](https://github.com/voidbrain/bricks/pull/181); [PR #198](https://github.com/voidbrain/bricks/pull/198); [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #570](https://github.com/voidbrain/bricks/pull/570) closed (owner-step triage) · F-029-T07: [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #570](https://github.com/voidbrain/bricks/pull/570) closed (owner-step triage); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-029-T08: [PR #158](https://github.com/voidbrain/bricks/pull/158); [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T09: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T10: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T11: [PR #206](https://github.com/voidbrain/bricks/pull/206) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T12: [PR #355](https://github.com/voidbrain/bricks/pull/355) records the step; [PR #409](https://github.com/voidbrain/bricks/pull/409) records NERV #1746 hitting the same gap; [PR #410](https://github.com/voidbrain/bricks/pull/410) implementation (Queue BG); [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 · F-029-T13: [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded · F-029-T14: [PR #363](https://github.com/voidbrain/bricks/pull/363) recorded; [PR #373](https://github.com/voidbrain/bricks/pull/373) built and landed in train #444; status set on queue/qb-1216; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-029-T15: [PR #373](https://github.com/voidbrain/bricks/pull/373) recorded; [PR #458](https://github.com/voidbrain/bricks/pull/458) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-029-T16: [PR #383](https://github.com/voidbrain/bricks/pull/383) implementation; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-029-T17: [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #689](https://github.com/voidbrain/bricks/pull/689) opened by NERV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### <a id="b-106"></a>[🐞 B-106](#top)

**bx-river: with every dependency line on, a real plan is a grey slab**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🔴 Large | 6 h | — | — | 🤖 | — | — |

💻 **→** Next: B-106-T02 — A metro line takes the free row above a card when only an arrowhead stands in the gap behind it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | With allLines on each dependency takes a rail lane of its own, 4 px from the next, so a plan of tens of batches with ten steps each fills the gaps with grey. The NERV owner, on the live River 2026-12-22, asked for the train or metro style, lateral. F-033-T55 built that style for the return lines only; its samples were too small to show this. |
| **Reproduce** | bx-river, 4 queues of 5 batches of 10 steps with many dependencies across queues, allLines true: parallel lines 4 px apart fill the gaps between the columns |
| **Check** | One line per batch waited for, splitting to its targets (ring at the start, dot at a split, arrow at the end), 2 px, rounded corners, a gap at a crossing; parallel lines at least 10 px apart; no line for a dependency implied by the queue's order or by another line; when a gap is full, words on the card and no line; seen by the owner on a real NERV screenshot at 1440 with a plan of the live size |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-106-t02"></a>B-106-T02 — A metro line takes the free row above a card when only an arrowhead stands in the gap behind it | — | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #747](https://github.com/voidbrain/bricks/pull/747) opened by NERV from coding/b-106-t02-e3fcd4dc |
| 🟢 Small | <a id="b-106-t03"></a>B-106-T03 — A line pointed at says why it is there | — | 0 h | 0 h | Implemented; verification pending | — | [B-106-T04](#b-106-t04) | library | [PR #633](https://github.com/voidbrain/bricks/pull/633) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded |
| 🟢 Small | <a id="b-106-t05"></a>B-106-T05 — A picked card says what it waits on when its line has no room | — | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #748](https://github.com/voidbrain/bricks/pull/748) opened by NERV from coding/b-106-t05-6f28d5a2 |
| 🟢 Small | <a id="b-106-t06"></a>B-106-T06 — The River keeps room for its dependency lines where it scrolls sideways | — | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #719](https://github.com/voidbrain/bricks/pull/719) opened by NERV; [PR #815](https://github.com/voidbrain/bricks/pull/815) opened by NERV from coding/b-106-t06-4b3f4313 |
| 🔴 Large | <a id="b-106-t04"></a>B-106-T04 — The lines are drawn after the cards, in small portions, and fade in | — | 0 h | 6 h | Planned | [B-106-T03](#b-106-t03) | — | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 8 steps recorded) | 6 h | 3 of 8 completed | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-106-t01"></a>B-106-T01 — Metro lines for dependencies: one per batch waited for | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed |
| — | <a id="b-106-t07"></a>B-106-T07 — A batch's note can have a longer text for hover and press | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #656](https://github.com/voidbrain/bricks/pull/656) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |
| — | <a id="b-106-t08"></a>B-106-T08 — A dependency's line does not lose its place in a gap to an earlier line | — | 0 h | Completed | [PR #725](https://github.com/voidbrain/bricks/pull/725) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-106.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-106-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed · B-106-T02: [PR #747](https://github.com/voidbrain/bricks/pull/747) opened by NERV from coding/b-106-t02-e3fcd4dc · B-106-T03: [PR #633](https://github.com/voidbrain/bricks/pull/633) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded · B-106-T04: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · B-106-T05: [PR #748](https://github.com/voidbrain/bricks/pull/748) opened by NERV from coding/b-106-t05-6f28d5a2 · B-106-T06: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #719](https://github.com/voidbrain/bricks/pull/719) opened by NERV; [PR #815](https://github.com/voidbrain/bricks/pull/815) opened by NERV from coding/b-106-t06-4b3f4313 · B-106-T07: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #656](https://github.com/voidbrain/bricks/pull/656) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 · B-106-T08: [PR #725](https://github.com/voidbrain/bricks/pull/725) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-098"></a>[✨ F-098](#top)

**A dependency line clicked stays selected until a click elsewhere**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 3 h | — | [F-033-T63](#f-033-t63) | 🤖 | — | — |

💻 **→** Next: F-098-T01 — Select a line by click, tap or key in bx-river, bx-landing-board and bx-work-graph (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The owner of 𖣂 NERV, 2026-12-24, on the live River: "river. (and other with arrows) when i click arrow it should stay selected. deselect clicking out". A line shows its look and its reason only while the pointer is on it. |
| **Reproduce** | Click a line of bx-river or bx-work-graph and move the pointer away: it goes back to its plain look. |
| **Check** | A click or a tap on a line or its arrow, or Enter or Space on it, selects it: it keeps the look and the words a pointer gives it. Another line pointed at shows meanwhile. A click on another line moves the selection; a click anywhere else, in the component or outside it, or Escape lets it go, and the click still does its own work. A drag, a scroll, a refresh and the past that loads keep it; it goes when the line is gone. A screen reader hears the state. In Chromium and WebKit. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-098-t01"></a>F-098-T01 — Select a line by click, tap or key in bx-river, bx-landing-board and bx-work-graph | — | 0 h | 3 h | Implemented; verification pending | — | [F-033-T63](#f-033-t63) | library | [PR #666](https://github.com/voidbrain/bricks/pull/666) recorded; [PR #791](https://github.com/voidbrain/bricks/pull/791) opened by NERV from coding/f-098-t01-82a6c7a8; [PR #800](https://github.com/voidbrain/bricks/pull/800) the missing test |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-098.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-098-T01: [PR #666](https://github.com/voidbrain/bricks/pull/666) recorded; [PR #791](https://github.com/voidbrain/bricks/pull/791) opened by NERV from coding/f-098-t01-82a6c7a8; [PR #800](https://github.com/voidbrain/bricks/pull/800) the missing test. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### <a id="b-015"></a>[🐞 B-015](#top)

**bx-search-popover: an open popover with no result leaves the combobox expanded without aria-controls**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-09 by 𖣂 NERV:F-169-T14 (Workshop search on bx-search-popover, 0.18.0): typing opens the popover at once; while the app's results are on their way, or when nothing matches, the popover shows its empty text, the input has `aria-expanded="true"` and no `aria-controls` (it is set only when options exist). axe reports `aria-required-attr` (critical) on `.bx-sp-input`. |
| **Reproduce** | Type one character in a bx-search-popover whose `results` is empty and run axe on it: `aria-required-attr` on `.bx-sp-input`, "Required ARIA attribute not present: aria-controls". |
| **Check** | `B-015-T01`: the combobox is axe-clean in every state: open with no result (aria-controls names the popup that holds the empty text, or aria-expanded stays false until options exist); a catalogue test with axe that fails first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-015-t01"></a>B-015-T01 — bx-search-popover: axe-clean combobox while the popover is open with no result | — | 0 h | Completed | [PR #202](https://github.com/voidbrain/bricks/pull/202) batch 7, recorded; [PR #358](https://github.com/voidbrain/bricks/pull/358) fix; awaiting CI; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-015.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-015-T01: [PR #202](https://github.com/voidbrain/bricks/pull/202) batch 7, recorded; [PR #358](https://github.com/voidbrain/bricks/pull/358) fix; awaiting CI; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-021"></a>[🐞 B-021](#top)

**bx-work-graph's Text list draws its own rows: no project, area or kind**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09 in chat, on Your turn's Text list: "clean but missing". The Text list (and the List layout) renders its own `bx-wg-row` markup with the rank, ID, state, hours and dependencies only, while the Graph view draws each node as `bx-step-card`; a node's `project`, `projectIcon`, `area` and `kind` never show in the list. The library's own UI reuse rule (project-harness F-139) says a library component is built from the library's parts. |
| **Reproduce** | The catalogue's work graph sample with project, area and kind on its nodes: switch to Text list. |
| **Check** | `B-021-T01`: a spec committed failing first: each Text list row is a `bx-step-card` in its row size with the project icon and name, the area's colour and name, kind, state, hours and slack; dependencies and unlocks stay on the row; the old row markup and its CSS go. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-021-t01"></a>B-021-T01 — bx-work-graph's Text list rows are bx-step-card rows with project, area and kind | 1.5 h | 0 h | Completed | [PR #214](https://github.com/voidbrain/bricks/pull/214) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-021.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-021-T01: [PR #214](https://github.com/voidbrain/bricks/pull/214) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-022"></a>[🐞 B-022](#top)

**bx-work-graph hover flashes: moving between cards resets every card for a moment**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09: hovering a card highlights it with its connected cards and dims the rest; moving to the next card passes through the gap, where `pointerleave` calls `enter(null)` at once, so every card returns to normal for a frame and then dims again. |
| **Reproduce** | The catalogue's work graph: move the pointer from one card to its neighbour. |
| **Check** | `B-022-T01`: a spec with a fake clock committed failing first: leaving a card keeps its highlight for 150 ms; entering another card within it switches straight to that card; after 150 ms over empty space the normal state returns; focus moves switch at once. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-022-t01"></a>B-022-T01 — bx-work-graph: keep the hover highlight 150 ms after leaving a card | 1 h | 0 h | Completed | [PR #215](https://github.com/voidbrain/bricks/pull/215) recorded; [PR #362](https://github.com/voidbrain/bricks/pull/362) implemented; started by a NERV API job; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-022.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-022-T01: [PR #215](https://github.com/voidbrain/bricks/pull/215) recorded; [PR #362](https://github.com/voidbrain/bricks/pull/362) implemented; started by a NERV API job; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-027"></a>[🐞 B-027](#top)

**bx-menu: a menu opened near the right edge wraps its labels; on macOS axe cannot decide a wrapped item's contrast**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by 𖣂 NERV:B-313-T01 (Queue A batch 12): `.bx-menu` is `position: fixed` with no width, so its width shrinks to the room left of where it opens; near the right edge (NERV's card menu at 390 px, opened at x ≈ 223) it is 160 px and a longer label ("Dai priorità a questo") wraps to two lines on macOS fonts. Axe then leaves that item's colour contrast undecided ("partially overlaps other elements"). `place()` clamps x after measuring, so the menu could have its natural width and still fit. With `.bx-menu { inline-size: max-content }` injected, NERV's test passes on a Mac. |
| **Reproduce** | NERV `test/workshop-card-menu.browser.mjs` (it) on a Mac: axe with the menu open at 390 px fails on the second item; or in the catalogue, open a bx-menu at a point near the right edge of a 390 px page with a label longer than 160 px. |
| **Check** | `B-027-T01`: a test committed failing first: a bx-menu opened near the right edge keeps each label on one line (its natural width, at most the viewport minus the edges) and stays inside the screen; axe in every theme at 390 px. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-027-t01"></a>B-027-T01 — bx-menu: a menu opened near the right edge keeps each label on one line | 0.5 h | 0 h | Completed | [PR #230](https://github.com/voidbrain/bricks/pull/230) recorded, Queue A batch 12; [PR #236](https://github.com/voidbrain/bricks/pull/236) Queue A batch 16; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #385](https://github.com/voidbrain/bricks/pull/385) closing sweep 2026-12-14 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-027.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-027-T01: [PR #230](https://github.com/voidbrain/bricks/pull/230) recorded, Queue A batch 12; [PR #236](https://github.com/voidbrain/bricks/pull/236) Queue A batch 16; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #385](https://github.com/voidbrain/bricks/pull/385) closing sweep 2026-12-14. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="b-029"></a>[🐞 B-029](#top)

**bx-menu: reopened after the window shrinks, the menu has no left or top and draws off its place**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 🧱 Bricks:B-027-T01 (Queue A batch 16): in the catalogue at 1280 px a bx-menu opened at a point near the right edge, closed with Escape, then the window set to 390 px and the menu opened again at x = 223: its `style` is empty (no `left`, no `top`), so the fixed menu draws at its static place, off screen (its box at y ≈ 1413 in an 800 px window). Not yet explained; a phone turned with a menu used before could show it. |
| **Reproduce** | The B-027-T01 e2e test with the bounds check put back after the resize (`e2e/catalogue.spec.ts`). |
| **Check** | `B-029-T01`: a test committed failing first: a bx-menu reopened after the window narrows is placed inside the screen (left and top set), in every theme. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.5 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-029-t01"></a>B-029-T01 — bx-menu: reopened after the window narrows, the menu is placed inside the screen | 1 h | 0 h | Completed | [PR #236](https://github.com/voidbrain/bricks/pull/236) recorded, Queue A batch 16; [PR #237](https://github.com/voidbrain/bricks/pull/237) Queue A batch 17; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="b-029-t02"></a>B-029-T02 — Catalogue menu tests open bx-menu with a real MouseEvent, so the point placement is tested | 0.5 h | 0 h | Completed | [PR #237](https://github.com/voidbrain/bricks/pull/237) recorded, Queue A batch 17; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-029.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-029-T01: [PR #236](https://github.com/voidbrain/bricks/pull/236) recorded, Queue A batch 16; [PR #237](https://github.com/voidbrain/bricks/pull/237) Queue A batch 17; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · B-029-T02: [PR #237](https://github.com/voidbrain/bricks/pull/237) recorded, Queue A batch 17; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="b-041"></a>[🐞 B-041](#top)

**bx-river drops a stacked band's step card click**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | bx-batch-band emits stepOpen when a card of its stacked look is clicked, but bx-river's band template binds only (open) and (itemSelect), so a host of bx-river never hears which step card was clicked. Found 2026-12-11 by 𖣂 NERV:F-181-T16 (river v2 Stack): a stacked queue's step cards cannot open NERV's task panel |
| **Reproduce** | Catalogue river sample with stacked set to true: click a step card in a stacked band; bx-river emits nothing (its stepOpen fires only for pool and outside cards) |
| **Check** | B-041-T01: bx-river passes a stacked band's stepOpen on through its own stepOpen output (the card's id); spec committed failing first; no release |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-041-t01"></a>B-041-T01 — bx-river passes a stacked band's step card click on as stepOpen | — | 0 h | Completed | [PR #270](https://github.com/voidbrain/bricks/pull/270) recorded by 𖣂 NERV Queue A batch 34; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0; [PR #280](https://github.com/voidbrain/bricks/pull/280) Queue B batch 18; [PR #284](https://github.com/voidbrain/bricks/pull/284) release 0.27.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-041.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-041-T01: [PR #270](https://github.com/voidbrain/bricks/pull/270) recorded by 𖣂 NERV Queue A batch 34; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0; [PR #280](https://github.com/voidbrain/bricks/pull/280) Queue B batch 18; [PR #284](https://github.com/voidbrain/bricks/pull/284) release 0.27.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="b-043"></a>[🐞 B-043](#top)

**bx-step-card box: the button's name contains its visible text**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | A treemap box (bx-step-card size box) fails axe Label in Name: its visible text runs the id and title together (K-01Draft the form) while its name is 'K-01 · Draft the form'. Found by 🧱 Bricks Queue B batch 17 running axe on bx-work-graph's treemap for F-017-T19. |
| **Reproduce** | Catalogue: the work-graph board in Treemap layout; run axe on it (label-content-name-mismatch on every box). |
| **Check** | A browser test runs axe on the treemap in every theme and at 320 px with no violation. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-043-t01"></a>B-043-T01 — bx-step-card box: the button's name contains its visible text | — | 0 h | Completed | [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-043.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-043-T01: [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="b-052"></a>[🐞 B-052](#top)

**bx-river keeps its old lines when its bands fold or unfold**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-343-T01 (Queue A batch 46, Bricks 0.28.0): after the host switches a river between the stacked look and the batch cards (NERV's All steps toggle, bx-river's stacked queues), the dependency lines keep the paths routed for the previous layout: they end where the cards were, cross the pool's chips and leave the river. A fresh open in either look routes them right. |
| **Reproduce** | In NERV at 1440 px, two queues of four batches with dependencies and the pool, open the River in the stacked look and switch All steps off: the lines still end at the stacked cards' places |
| **Check** | A spec committed failing first: after the stacked queues change, routeLines runs again on the new card boxes, so every line starts at its card's bottom and ends at its card's top in the new layout, inside the river's bounds |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-052-t01"></a>B-052-T01 — Route the river's lines again when its bands fold or unfold | — | 0 h | Completed | [PR #291](https://github.com/voidbrain/bricks/pull/291) recorded; [PR #298](https://github.com/voidbrain/bricks/pull/298) Queue B batch 24; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-052.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-052-T01: [PR #291](https://github.com/voidbrain/bricks/pull/291) recorded; [PR #298](https://github.com/voidbrain/bricks/pull/298) Queue B batch 24; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="b-054"></a>[🐞 B-054](#top)

**bx-river has no way to leave its Zoom and Now to the host's toolbar**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-352 (owner 2026-12-13 on the live River: the Zoom 'is pushed down when ↕ Now button appears. it wasted space even in normal position'): bx-river draws its Zoom select and its Now button in a tools row of its own above its scroll area, and the 36 px Now button makes that row taller while it shows. A host with its own toolbar (NERV's River: Find a step, All steps) cannot put them there: NERV hides .bx-rv-tools with ::ng-deep and redraws both, reading .bx-rv-scroll and .bx-rv-now itself to know when Now shows. |
| **Reproduce** | Catalogue river with the now line scrolled out of view: the tools row above the river grows by the Now button; no input leaves the row out |
| **Check** | A spec committed failing first: an input (tools: false) leaves the tools row out while [(zoom)] still drives the river, and the river says whether the now line is out of view (an output or model) and scrolls to it on a call, so a host can draw both in its own toolbar; the default river keeps its row; axe |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-054-t01"></a>B-054-T01 — Let a host draw bx-river's Zoom and Now in its own toolbar | — | 0 h | Completed | [PR #304](https://github.com/voidbrain/bricks/pull/304) recorded; [PR #376](https://github.com/voidbrain/bricks/pull/376) implemented; started by a NERV API job, stewarded; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-054.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-054-T01: [PR #304](https://github.com/voidbrain/bricks/pull/304) recorded; [PR #376](https://github.com/voidbrain/bricks/pull/376) implemented; started by a NERV API job, stewarded; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-055"></a>[🐞 B-055](#top)

**A bx-river train's head does nothing on a click and its PR links leave the page**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-356 (owner 2026-12-13 on the live River, a landed train in the past: 'the past, but check passed, but click do nothing.. whats up here?'): a train's head (its label and checks badge) is plain text with no output, so a host cannot open the train's detail as a batch band's click opens its batch (open); each PR cell's link opens in the same tab, replacing the host's page. |
| **Reproduce** | Catalogue river with a landed train: click its head or its badge: nothing; click a PR link: the page is replaced |
| **Check** | A spec committed failing first: a train's head is a button (its label and checks in its name) that emits trainOpen with the train, Enter and Space too, as a band's click emits open; a PR link opens in a new tab (target _blank, rel noopener) and says so to screen readers; in the Landing zone and in the past; axe |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-055-t01"></a>B-055-T01 — A train's head opens it; its PR links open a new tab | — | 0 h | Completed | [PR #304](https://github.com/voidbrain/bricks/pull/304) recorded; [PR #377](https://github.com/voidbrain/bricks/pull/377) implemented; started by a NERV API job, stewarded; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #487](https://github.com/voidbrain/bricks/pull/487) closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-055.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-055-T01: [PR #304](https://github.com/voidbrain/bricks/pull/304) recorded; [PR #377](https://github.com/voidbrain/bricks/pull/377) implemented; started by a NERV API job, stewarded; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #487](https://github.com/voidbrain/bricks/pull/487) closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-061"></a>[🐞 B-061](#top)

**River: the now time and a band's start at the same time draw two labels on the rail**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-14 on NERV's live River ('now is doubled', screenshot): with no running band, the rail draws the now time ('18:11') and the first waiting band's start ('18:11') one over the other |
| **Reproduce** | bx-river with only queued bands, each with a start, the first at the nowTime: two .bx-rv-rail labels read 18:11 |
| **Check** | One rail label when the now time and the first later row's time coincide; spec failing first |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-061-t01"></a>B-061-T01 — One rail label when now and a band's start coincide | — | 0 h | Completed | [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-061.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-061-T01: [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-064"></a>[🐞 B-064](#top)

**Every PR that adds a CHANGELOG Unreleased line conflicts with every other one**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Each PR appends its entry at the end of the same ### Added/Changed/Fixed list under ## [Unreleased] in CHANGELOG.md, so any two open PRs touch the same lines: once one lands, all others conflict with main, and the landing train leaves out every member but one (a conflict with the train). On 2026-12-15, 15 green PRs (327 to 380) sat conflicting, almost all only on CHANGELOG.md; landing a train of N took N rounds of merging main by hand, each with its own CI run. |
| **Reproduce** | Open two PRs from the same main that each add a line under ## [Unreleased] ### Added; land one; the other shows CONFLICTING on CHANGELOG.md, and node tools/merge-when-green.mjs on both leaves the second out (exit 8). |
| **Check** | Two PRs that each record a change for the changelog land in one train without a conflict, and the release still writes every entry under its version heading (check:changelog passes). |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-064-t01"></a>B-064-T01 — Conflict-free changelog entries: one fragment file per PR, folded into CHANGELOG.md at release | — | 0 h | Completed | [PR #399](https://github.com/voidbrain/bricks/pull/399) recorded; implemented, proposal A |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-064.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-064-T01: [PR #399](https://github.com/voidbrain/bricks/pull/399) recorded; implemented, proposal A. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-065"></a>[🐞 B-065](#top)

**A bar chart's bar shows its value before its name, so its accessible name fails Label in Name**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | bx-bar-chart renders each bar as a role="button" group named "<label>: <value>" while its visible text reads value first, then label ("3 2026-12-07"). axe reports serious label-content-name-mismatch on every bar, in every theme. No public input avoids it. Found 2026-12-15 by 🚁 FPVBuddy#125 (F-025-T02: the charge cycles per week chart on /batteries), whose axe CI check fails on 0.33.0. |
| **Reproduce** | bx-bar-chart with bars [{ label: '2026-12-07', value: 3 }], vertical or horizontal: axe reports label-content-name-mismatch on the bar group. |
| **Check** | A spec committed failing first: every bar's visible text is contained, in order, in its accessible name, and axe passes label-content-name-mismatch in every theme, vertical and horizontal; CHANGELOG under Unreleased. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-065-t01"></a>B-065-T01 — Failing spec, then a bar name that contains its visible text in order | — | 0 h | Completed | [PR #400](https://github.com/voidbrain/bricks/pull/400) fix; failing spec first; awaiting CI; [PR #412](https://github.com/voidbrain/bricks/pull/412) release 0.34.1 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-065.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-065-T01: [PR #400](https://github.com/voidbrain/bricks/pull/400) fix; failing spec first; awaiting CI; [PR #412](https://github.com/voidbrain/bricks/pull/412) release 0.34.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-066"></a>[🐞 B-066](#top)

**Browser tests share port 4300, so two worktrees running them at once test each other's build**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | playwright.config.ts hard-codes port 4300 for the catalogue test server (and e2e/serve.mjs reads PORT, default 4300); with reuseExistingServer on outside CI, a second lane reuses the first lane's server. 2026-12-15: one lane's browser tests ran against another lane's build and reported false failures. |
| **Reproduce** | Start npm run e2e (or the Playwright suite) in worktree A, then in worktree B while A's server is up: B's tests run against A's build. |
| **Check** | Two worktrees run the browser suite at the same time, each against its own build; a test fails if the config reuses a server that serves another worktree. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0.75 h | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-066-t01"></a>B-066-T01 — Port from BRICKS&#95;E2E&#95;PORT, no reuse of another worktree's server, docs note, test | — | 0.75 h (stated) | Completed | [PR #404](https://github.com/voidbrain/bricks/pull/404) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-066.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-066-T01: [PR #404](https://github.com/voidbrain/bricks/pull/404) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-071"></a>[🐞 B-071](#top)

**bx-data-table group row's fold button has no accessible name when the row's first cell is empty**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | In projects/bricks/patterns/data-table.ts (F-003-T09) the group row's fold button takes its aria-label from the row's first cell text (cellText(cell), line ~227). When that cell is empty, as in a subtotal row that leaves its first column blank, the button has no accessible name and axe fails (button-name). NERV F-198-T07 (Summary areas table: macro-area rows fold) needs the fold named even when the first cell is empty. Found 2026-12-16 while recording follow-ups; not yet seen failing in a NERV page. |
| **Reproduce** | In the catalogue's data-table sample, give a group row an empty first cell (text '') and run axe on the table: the .fold button has no name. |
| **Check** | A group row's fold button is named from a configurable column or a new TableRow groupLabel (the consumer chooses; groupLabel wins when set), falls back to the first cell, and is never unnamed; a spec committed failing first, a browser test with axe in every theme with an empty first cell, the style guide and catalogue sample updated; the release that carries it is named for 𖣂 NERV:F-198-T07. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-071-t01"></a>B-071-T01 — Name a data-table group row's fold button from a configurable column or groupLabel, for 𖣂 NERV:F-198-T07 | — | 0 h | Completed | [PR #456](https://github.com/voidbrain/bricks/pull/456) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-071.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-071-T01: [PR #456](https://github.com/voidbrain/bricks/pull/456) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-072"></a>[🐞 B-072](#top)

**bx-work-graph edge tones browser test (F-017-T29) finds no decision line on a CI run**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-072-T02 — Find the CI-only cause of the missing edge tones line: a report and trace of each failed browser test (Ready).

| | |
|---|---|
| **Issue** | On main CI run 49734115397 (bc6ca81c, the 0.35.0 release commit, 2026-12-16) the browser test 'bx-work-graph edge tones (F-017-T29)' failed in base and plain: no .bx-wg-line[data-tone=decision] within 5 s after scrollIntoViewIfNeeded (element not found); eva and simple passed, it passes locally and passed on the previous main run 49707277554. Candidate cause: bx-work-graph draws only the lines inside the measured on-screen window (onScreen, VIEW_MARGIN 400), measured on scroll and resize in a frame; a stale or late measure on a busy runner leaves the line out |
| **Reproduce** | gh run view 49734115397 -R voidbrain/bricks --log-failed: catalogue.spec.ts:5447 edge tones, base and plain. Not reproduced locally |
| **Check** | The test passes in 20 consecutive CI runs, or the cause is found and fixed with a test that fails first; nothing skipped or loosened |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-072-t02"></a>B-072-T02 — Find the CI-only cause of the missing edge tones line: a report and trace of each failed browser test | — | 0 h | 1 h | Ready | library | [PR #466](https://github.com/voidbrain/bricks/pull/466) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 1 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-072-t01"></a>B-072-T01 — Draw bx-work-graph lines where the graph is after it moves with no scroll | — | 0 h | Completed | [PR #455](https://github.com/voidbrain/bricks/pull/455) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-072.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-072-T01: [PR #455](https://github.com/voidbrain/bricks/pull/455) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · B-072-T02: [PR #466](https://github.com/voidbrain/bricks/pull/466) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-074"></a>[🐞 B-074](#top)

**bx-batch-band: a step tick drawn as an icon shows nothing on hover**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | In bx-batch-band (projects/bricks/components/batch-band.ts) each step tick sets title only when it has no icon ([attr.title]="i.icon ? null : i.name"), so open, running and done ticks (icons) show no tooltip; only skipped ticks (↷) do. Owner 2026-12-16 on the NERV river: 'at least when tick hover' (wants the step's name and state on hover). |
| **Reproduce** | Render bx-batch-band with steps in todo, running and done states and hover a tick: no tooltip; hover a skipped tick: its name and reason show. |
| **Check** | Every tick shows its step's name and state (and a skipped step its reason) on hover and on keyboard focus, in en and it; a spec covers each state |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-074-t01"></a>B-074-T01 — Failing spec, then every tick carries its name and state as its tooltip | — | 0 h | Completed | [PR #467](https://github.com/voidbrain/bricks/pull/467) recorded; [PR #469](https://github.com/voidbrain/bricks/pull/469) implemented; [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-074.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-074-T01: [PR #467](https://github.com/voidbrain/bricks/pull/467) recorded; [PR #469](https://github.com/voidbrain/bricks/pull/469) implemented; [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-075"></a>[🐞 B-075](#top)

**bx-batch-band: a carried step's 'from' link is drawn over its tick**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | In bx-batch-band (projects/bricks/components/batch-band.ts) a step carried from an earlier batch renders its link button (.bx-bb-carry, 'from A·20') inside the fixed-size tick <li>, so the link text wraps onto two lines and overlaps the tick circle; with six carried steps the row reads as six underlined labels over the circles. Seen 2026-12-16 21:08 on the NERV river (queue A batch 21, owner screenshot). |
| **Reproduce** | Render bx-batch-band with several steps that carry a link (carriedFrom) in a 600 px card: each 'from A·20' link wraps and covers its tick. |
| **Check** | A carried step shows its tick unobscured and its 'from' link beside or under the row (or in the tick's tooltip and an accessible name), on one line, in en and it, at 390 px and 1440 px; a visual or layout spec covers six carried steps |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-075-t01"></a>B-075-T01 — Failing layout spec, then a carried step has no text link: the tick is the link, its hover title says where it went | — | 0 h | Completed | [PR #467](https://github.com/voidbrain/bricks/pull/467) recorded; [PR #469](https://github.com/voidbrain/bricks/pull/469) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-075.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-075-T01: [PR #467](https://github.com/voidbrain/bricks/pull/467) recorded; [PR #469](https://github.com/voidbrain/bricks/pull/469) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-077"></a>[🐞 B-077](#top)

**A step card's meta line runs past the card's edge**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Seen 2026-12-17 in 𖣂 NERV#1878's screenshot (River, a carried step card in a batch band): the meta line 'code · skipped in A·1: waits on a design · to do · 1 h · ~12:00' runs past the card's right edge. It did so before NERV#1878 too. |
| **Reproduce** | bx-step-card at size row inside a 300 px batch band with a long meta line. |
| **Check** | A failing spec first: the meta line stays inside the card (wraps or ellipsis with the full text in its title), en and it, at 390 and 1440 px |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-077-t01"></a>B-077-T01 — A step card's meta line runs past the card's edge | — | 0 h | Completed | [PR #470](https://github.com/voidbrain/bricks/pull/470) recorded; [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="b-077-t02"></a>B-077-T02 — Two-line step card: a wrap option so the meta line ends visible | — | 0 h | Completed | [PR #539](https://github.com/voidbrain/bricks/pull/539) recorded; [PR #562](https://github.com/voidbrain/bricks/pull/562) opened by NERV; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-077.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-077-T01: [PR #470](https://github.com/voidbrain/bricks/pull/470) recorded; [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · B-077-T02: [PR #539](https://github.com/voidbrain/bricks/pull/539) recorded; [PR #562](https://github.com/voidbrain/bricks/pull/562) opened by NERV; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### <a id="b-083"></a>[🐞 B-083](#top)

**The catalogue app unit test renders the whole catalogue past vitest's 5 s on CI**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | projects/catalogue/src/app/app.spec.ts renders every theme's whole catalogue in one test under vitest's default 5 s; it timed out in verify on train #490 (run with #486, #485, #331) and train #494 (#488, #489, #487, #416, #410), breaking both trains. |
| **Reproduce** | CI verify job on a loaded runner: 'TestTimeoutError: Test timed out in 5000ms' at app.spec.ts:6; locally it passes in a few seconds. |
| **Check** | The test has a budget that fits the whole catalogue on CI (30 s) with every assertion kept, and verify passes on the next trains |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-083-t01"></a>B-083-T01 — Give the catalogue app unit test a 30 s budget, every assertion kept | — | 0 h | Completed | [PR #496](https://github.com/voidbrain/bricks/pull/496) recorded; [PR #500](https://github.com/voidbrain/bricks/pull/500) implemented: app.spec.ts carries the 30&#95;000 budget with every assertion kept (verified on main in queue/q3-b30); 'verify passes on the next trains' is for CI to show, so the step stays implemented; [PR #583](https://github.com/voidbrain/bricks/pull/583) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-083.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-083-T01: [PR #496](https://github.com/voidbrain/bricks/pull/496) recorded; [PR #500](https://github.com/voidbrain/bricks/pull/500) implemented: app.spec.ts carries the 30&#95;000 budget with every assertion kept (verified on main in queue/q3-b30); 'verify passes on the next trains' is for CI to show, so the step stays implemented; [PR #583](https://github.com/voidbrain/bricks/pull/583) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="b-086"></a>[🐞 B-086](#top)

**Rome time-zone chart test waits 5 s for a lazily loaded full catalogue and fails at random**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Since #532 loads the catalogue sections lazily, the e2e test "local time axis reads the viewer zone: a Rome context labels CET, not UTC (F-016)" opens the whole five-theme page in a fresh context and waits only 5 s for the base line chart; on CI it failed on #536 (job 155781028648) and #539 with "element(s) not found". The clock plays no part: the data and the checked instant are fixed. |
| **Reproduce** | `BRICKS_E2E_PORT=4391 npx playwright test e2e/catalogue.spec.ts -g "Rome context" --repeat-each 10` on main at 8f4ff160: 1 of 10 failed locally; with a faked clock at 23:30, 00:30, 12:30 UTC, 31 Dec 23:59 and the March DST night it passed every time. |
| **Check** | The test opens the base theme alone (`?theme=base`), waits for its section, and passes 30 of 30 with `--repeat-each 30`. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-086-t01"></a>B-086-T01 — Rome time-zone chart test waits 5 s for a lazily loaded full catalogue and fails at random | — | 0 h | Completed | [PR #542](https://github.com/voidbrain/bricks/pull/542) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-086.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-086-T01: [PR #542](https://github.com/voidbrain/bricks/pull/542) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-19 |
| Verification | Pending |
| Reviewed | 2026-12-19 |

</details>

---

### <a id="b-091"></a>[🐞 B-091](#top)

**code-view unit tests fail intermittently under coverage: Monaco's diff editor throws 'AbstractContextKeyService has been disposed' after the view is destroyed**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-S): on eaaf892e, npx ng test bricks with --coverage (the CI verify step) ended exit 1 in 2 of 3 local runs: 1124 tests pass, then Vitest reports an unhandled 'Error: AbstractContextKeyService has been disposed' from monaco-editor's diffEditor gutterFeature.js:51 (MenuImpl.getActions after dispose), originating in projects/bricks/code-view/code-view.spec.ts. Without coverage, 0 of 3 runs failed. CI's 'Test, with coverage' step failed the same way on the code-view branch (runs 50479613537, 50487967470, 2026-12-19); main has been green since. code-view.ts:255 disposes the view, then the models, while the diff editor's gutter still reads its menu: an app that destroys a diff view soon after it opens may log the same uncaught error (not checked in a browser). |
| **Reproduce** | Run npx ng test bricks --watch=false --coverage --coverage-reporters=json-summary --coverage-include='projects/bricks/**/*.ts' --coverage-exclude='**/*.spec.ts' --coverage-exclude='**/public-api.ts' three times: 'AbstractContextKeyService has been disposed' in at least one |
| **Check** | A test that destroys a diff view right after it renders fails first with the unhandled error; the fix (teardown order or waiting for the editor's pending work) makes ten coverage runs in a row exit 0; CI green |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-091-t01"></a>B-091-T01 — Destroying a code-view diff leaves no Monaco error after dispose | — | 0 h | Completed | [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-091.md) · [Notes](work/notes/B-091/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-091-T01: [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="b-092"></a>[🐞 B-092](#top)

**Dependabot alerts 6 and 7 (dompurify 3.4.17, SAFE_FOR_TEMPLATES bypass) have no fix: monaco-editor 0.58.0 pins and vendors the vulnerable copy**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h owner | — | — | 🤖 | — | 🤔 |

💻 **→** Next: B-092-T02 — The editor's inner copy of the library is replaced by the fixed version before every build (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-P): npm audit --omit=dev exit 1, 1 high and 1 moderate (GHSA-qm7q-q8h9-jg8q, GHSA-hrxw-jjj6-2g2j), both dompurify <= 3.4.18 through monaco-editor 0.58.0 (the latest stable; its package.json pins dompurify 3.4.17 exactly, and its ESM build vendors the same copy at esm/vs/base/browser/dompurify/dompurify.js). Dependabot opened alerts 6 and 7 on 2026-12-19 and its security update run 50525673896 failed: no fixable version while monaco pins it. Both advisories need SAFE_FOR_TEMPLATES; in the installed monaco ESM tree the option is named only inside the vendored dompurify.js itself, so no Monaco call site sets it (a grep, not a proof). monaco-editor is an optional peer of @voidbrain/bricks (code-view entry point, F-006-T11); consumers install their own copy. |
| **Reproduce** | npm audit --omit=dev; gh api repos/voidbrain/bricks/dependabot/alerts; grep -rln SAFE_FOR_TEMPLATES node_modules/monaco-editor/esm |
| **Check** | Either monaco-editor moves to a release whose dompurify is >= 3.5.0 (npm audit --omit=dev clean, alerts closed by Dependabot), or the owner dismisses alerts 6 and 7 as vulnerable code not used, with the grep evidence in the dismissal; the outcome is written in this record |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-092-t01"></a>B-092-T01 — Owner decision: dismiss Dependabot alerts 6 and 7 as not used, or wait for a monaco-editor release with dompurify 3.5 | — | 0 h | 0 h agent + 0.25 h owner | Planned | maintenance | [🤔](work/records/B-092.md) | [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #626](https://github.com/voidbrain/bricks/pull/626) recorded |
| 🟢 Small | <a id="b-092-t02"></a>B-092-T02 — The editor's inner copy of the library is replaced by the fixed version before every build | — | 0 h | 0 h | Implemented; verification pending | maintenance | 🤖 | [PR #773](https://github.com/voidbrain/bricks/pull/773) built |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.25 h owner | 0 of 2 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-092.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-092-T01: [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #626](https://github.com/voidbrain/bricks/pull/626) recorded · B-092-T02: [PR #773](https://github.com/voidbrain/bricks/pull/773) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="b-093"></a>[🐞 B-093](#top)

**bx-landing-board: its h4 skips a heading level in a host's page, and no space around the middle dot**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV's trial placement of the board (NERV:F-238-T04). The repository names are always an h4, so under an h2 the page skips a level and axe's heading-order fails. The spaces around the middle dot are lost: Angular drops whitespace between inline elements, so a PR and its reason read '#9 Queue A batch 14·sent back', and a train's PR and its check state the same. |
| **Reproduce** | Place bx-landing-board under an h2 and run axe with best-practice; read any waiting PR row, or a PR or job row of a train, in the catalogue's Landing board on 0.40.0. |
| **Check** | B-093-T01 (the host sets the heading level) and B-093-T02 (spaces around the dot), each with a spec committed failing first; catalogue, axe at 390 and 1440 px. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-093-t01"></a>B-093-T01 — bx-landing-board: the host sets the heading level of the repository names | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="b-093-t02"></a>B-093-T02 — bx-landing-board: the words of a row are apart, on screen and as text | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-093.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-093-T01: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · B-093-T02: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-100"></a>[🐞 B-100](#top)

**A whole-page browser test sometimes waits 6 s for a sample that is there after 1 s**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | e2e/catalogue.spec.ts: the shared setup goes on as soon as the five theme sections exist, while their deferred samples are still being drawn. A check that starts in the first 0.12 s then hangs about 5 s, past its limit. On main at b0ccfd93: 4 of 14 page loads, and 3 of 48 runs of the F-017-T17 fold tests failed. |
| **Reproduce** | Run the catalogue tests F-017-T16 and F-017-T17 several times on a Mac; now and then one fails with 'element(s) not found' on a head that the saved page shows |
| **Check** | The setup waits until each section's last deferred sample stands; 24 page loads in a row show no stall, and the fold tests pass four times running |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-100-t01"></a>B-100-T01 — A whole-page browser test sometimes waits 6 s for a sample that is there after 1 s | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-100.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-100-T01: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-102"></a>[🐞 B-102](#top)

**On a phone the open bx-chat-popover covers the only button that closes it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Below 480 px the open panel of `bx-chat-popover` is a bottom sheet fixed over the round button, the only control that closes it. A tap can no longer close the chat; Escape does, which a phone does not have. F-006-T09 asks that the button closes it. |
| **Reproduce** | Open the chat popover at 390 px and try to close it by touch |
| **Check** | A tap closes the panel at 390 px, and the focus is on the round button |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-102-t01"></a>B-102-T01 — On a phone the open bx-chat-popover covers the only button that closes it | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-102.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-102-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-103"></a>[🐞 B-103](#top)

**bx-chat-popover takes the focus when the page draws it already open**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The panel of `bx-chat-popover` focuses its first field whenever it is drawn open, also the first time, because the component starts from "was closed". A host that keeps the chat open from page to page makes it anew on each page, so the focus jumps to the chat after every page change. |
| **Reproduce** | Draw `<bx-chat-popover [open]="true">` with a field inside and read `document.activeElement`: the field has the focus |
| **Check** | The focus stays where it was at the first draw, and still moves in when the chat is opened later |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-103-t01"></a>B-103-T01 — bx-chat-popover takes the focus when the page draws it already open | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-103.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-103-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-104"></a>[🐞 B-104](#top)

**bx-river writes the id "null" on a part that needs none**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | `bx-river` binds the id of its lower half as a property. Where the river has no queue tabs the value is null, and the element gets the id "null": every such river on a page repeats it. |
| **Reproduce** | Open the catalogue and count the elements of `document.querySelectorAll('[id="null"]')` |
| **Check** | None is left; the check of ids in "the page around the theme sections" (e2e/catalogue.spec.ts) passes |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-104-t01"></a>B-104-T01 — bx-river writes the id "null" on a part that needs none | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-104.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-104-T01: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-108"></a>[🐞 B-108](#top)

**bx-window-layout: parts of another window are painted over the dragged one**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-22, seen in the drawing of 𖣂 NERV's Coding page (NERV:F-174): while a window is dragged over another, the text of a terminal and a `bx-alert` in the lower window are painted over it. `.bx-wl-window` is `position: absolute` with no z-index and no stacking context, so the z-index of its content competes with the other windows. |
| **Reproduce** | Google Chrome 159.0.8154.113, headless, macOS, scale 2, Bricks next build 054ae9a (0.40.0); main 8c2d2744 has the same CSS. Four windows from `[layout]`; drag the last one by its title bar over a window that holds a `bx-terminal` or a `bx-alert`. |
| **Check** | `B-108-T01`: the browser test fails before and passes after. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-108-t01"></a>B-108-T01 — The dragged window is on top | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-108.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-108-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-109"></a>[🐞 B-109](#top)

**bx-terminal: the line with the cursor is not fully painted (to reproduce)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.75 h | — | — | 🤖 | — | — |

💻 **→** Next: B-109-T01 — Reproduce the unpainted cursor line, then fix it (Ready).

| | |
|---|---|
| **Issue** | 2026-12-22, seen in the drawing of 𖣂 NERV's Coding page (NERV:F-174), not confirmed: the last line was `~/.nerv-app $ ` but only `~/` was painted. The DOM had the whole text at the right width and nothing with a background covered it; no cursor showed in any window. Hiding and showing the rows did not help; with the cursor on the next, empty line the text was painted in full. Cause unknown. |
| **Reproduce** | To reproduce. Seen in headless Google Chrome 159.0.8154.113 on macOS, scale 2, 1440 px, `@xterm/xterm` installed from npm that day, with Bricks next build 054ae9a and a local build of ee853ee9. Not tried in a normal browser window. |
| **Check** | `B-109-T01`: reproduced and fixed, or closed with the evidence that it is the test browser. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-109-t01"></a>B-109-T01 — Reproduce the unpainted cursor line, then fix it | — | 0 h | 0.75 h | Ready | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.75 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-109.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-109-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-111"></a>[🐞 B-111](#top)

**Action rows of bx-timeline shrink to their text, so short ones break over several lines**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | An action row of bx-timeline that can open is only as wide as its text, not as the timeline. A short title such as 'read 12 files' then breaks into three lines (icon, title, time) even at 1440 px, and the times do not line up. Found while drawing the job panel for NERV:F-216-T03. |
| **Reproduce** | Catalogue, Timeline, 'A coding job as action rows' at 1440 px: the row 'read 3 files' takes three lines |
| **Check** | The browser test of B-111-T01 passes in every layout theme; it fails on main at 65f04e05 |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-111-t01"></a>B-111-T01 — An action row fills the timeline's width: a short one stays on one line, its time at the end | — | 0 h | Completed | [PR #636](https://github.com/voidbrain/bricks/pull/636) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-111.md) · [Notes](work/notes/B-111/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-111-T01: [PR #636](https://github.com/voidbrain/bricks/pull/636) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-112"></a>[🐞 B-112](#top)

**bx-code-view: brackets hard to read on a dark theme, a wide scroll strip on a phone, a red line above a new file's diff**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Four faults of `bx-code-view`'s diff, seen on 2026-12-22 in real screenshots while drawing NERV F-216-T04 (monaco-editor 0.58.0, dark theme, invented files): - brackets are dark blue and green, in colours no `--bx-code-*` token gives, and hard to read on a dark ground; - at 390 px the scroll strip with the change marks takes about 30 px of a diff about 300 px wide; - a file that is new (`original` is an empty text) starts with an empty red line, as if a line had been deleted; - a white box stands around the first line of each side (the line of the cursor). |
| **Reproduce** | Show `bx-code-view` with `original` and `code` in a dark theme; at 390 px with `diffLayout` inline; and with `original` set to an empty text. |
| **Check** | A browser test for each step passes and failed before the fix; a real screenshot at 1440 and 390 px in a dark and a light theme shows all four gone. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 5 steps recorded) | 0 h | 5 of 5 completed | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-112-t01"></a>B-112-T01 — bx-code-view: brackets take a --bx-code-&#42; colour in every theme | — | 0 h | Completed | [PR #638](https://github.com/voidbrain/bricks/pull/638) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="b-112-t02"></a>B-112-T02 — bx-code-view: a narrow or no scroll strip beside a diff on a phone | — | 0 h | Completed | [PR #638](https://github.com/voidbrain/bricks/pull/638) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="b-112-t03"></a>B-112-T03 — bx-code-view: a new or deleted file's diff shows no empty line of the other side | — | 0 h | Completed | [PR #638](https://github.com/voidbrain/bricks/pull/638) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="b-112-t04"></a>B-112-T04 — bx-code-view: no box around the line of the cursor | — | 0 h | Completed | [PR #638](https://github.com/voidbrain/bricks/pull/638) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |
| — | <a id="b-112-t05"></a>B-112-T05 — The browser test of the diff's sideways scroll at 390 px runs out of time on a slow machine | — | 0 h | Completed | [PR #662](https://github.com/voidbrain/bricks/pull/662) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-112.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-112-T01: [PR #638](https://github.com/voidbrain/bricks/pull/638) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · B-112-T02: [PR #638](https://github.com/voidbrain/bricks/pull/638) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · B-112-T03: [PR #638](https://github.com/voidbrain/bricks/pull/638) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · B-112-T04: [PR #638](https://github.com/voidbrain/bricks/pull/638) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 · B-112-T05: [PR #662](https://github.com/voidbrain/bricks/pull/662) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-119"></a>[🐞 B-119](#top)

**Agent rules and the impact map describe Bricks and its consumers as they are on main**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The impact map says version 1 of the genUI contract must stay identical to a NERV file that is gone, against the rule that a new component id stays version 1; the rules also name the wrong Angular folder, leave out two consumers, make FPVBuddy wait for a finished upgrade and call the built F-003 parts planned. |
| **Reproduce** | Read .harness.json (impact row surfaces, first outside entry), AGENTS.md (procedures and area tables) and docs/agents/areas.md at 3cd9f207 (prompt audit, 2026-12-23). |
| **Check** | Each of these lines matches main and the consumers' package.json; the impact map page is built from the rows. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-119-t01"></a>B-119-T01 — Agent rules and the impact map describe Bricks as it is on main | — | 0 h | Completed | [PR #648](https://github.com/voidbrain/bricks/pull/648) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-119.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-119-T01: [PR #648](https://github.com/voidbrain/bricks/pull/648) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-120"></a>[🐞 B-120](#top)

**bx-river: the arrow between a queue's batches points down, while the page reads up**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-120-T01 — Turn the arrows between a queue's batches to point up (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The grey line between a queue's batches (B-105-T01) runs from the earlier batch's bottom edge down to the later one's top edge. NERV's River reads from the bottom up and its arrows go up (NERV docs/design/river-v2.md), so this one points against all the others. The NERV owner said yes on 2026-12-23 to turning it around. |
| **Reproduce** | Open the catalogue's River at a live plan's size, and the what-if river: the arrowheads of the grey lines point down |
| **Check** | Every grey line starts at the later batch's top edge and has its arrowhead at the earlier one's bottom edge, for every queue, with the dependency lines on or off and beside a what-if; still grey, 2 px and straight; the red and amber lines are unchanged, and no other line runs through an arrowhead |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-120-t01"></a>B-120-T01 — Turn the arrows between a queue's batches to point up (failing test first) | — | 0 h | 0 h | Implemented; verification pending | library | [PR #650](https://github.com/voidbrain/bricks/pull/650) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-120.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-120-T01: [PR #650](https://github.com/voidbrain/bricks/pull/650) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-121"></a>[🐞 B-121](#top)

**River: what goes back is not said and drawn as the approved drawing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-121-T01 — River returns as the approved drawing: whole words, +N in the row, the hand, not in a queue, fixed outside the queues (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Beside the return-lines drawing the NERV owner approved on 2026-12-22 (NERV docs/design/river-v2/return-lines-1440.png), with a plan as large as the live one: "carried from Q-01·1" is cut at 1440 px, the "+1" of more PRs stands on a row of its own, a PR sent back has an arrow in place of the hand, and a PR that is fixed outside the queues has no words. The owner on 2026-12-23: "nobody on it" becomes "not in a queue". |
| **Reproduce** | Open NERV's River at 1440 px with a lander that waits on four PRs, one of them sent back, and a step carried to the next batch |
| **Check** | The words of what went back are whole at 1440 and 390 px; "+N" stands in the chips' row; the sent-back icon is a hand; with no batch on it the card says "not in a queue" (dashed chip), or "fixed outside the queues" (plain red border) when the host says so |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-121-t01"></a>B-121-T01 — River returns as the approved drawing: whole words, +N in the row, the hand, not in a queue, fixed outside the queues | — | 0 h | 0 h | Implemented; verification pending | library | [PR #650](https://github.com/voidbrain/bricks/pull/650) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-121.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-121-T01: [PR #650](https://github.com/voidbrain/bricks/pull/650) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-122"></a>[🐞 B-122](#top)

**A step card's edge with a pattern looks dashed, as if it were a state**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The two-line and one-line rows of `bx-step-card` draw an area's pattern as gaps in the edge's colour, 4 px wide. The NERV owner took the "band" edge for a dashed state. On 2026-12-23 he chose pattern A of NERV's picture (no gaps, a paler tone of the same colour) and 8 px ("try 8px"). |
| **Reproduce** | The catalogue's step card section, "The edge: an area's colour and pattern" |
| **Check** | No pattern has a gap and each differs from the others in every theme, dark, light and mono; the edge is 8 px wide |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-122-t01"></a>B-122-T01 — A step card's edge: 8 px, patterns as a paler tone with no gaps, and the area in its name | — | 0 h | Completed | [PR #652](https://github.com/voidbrain/bricks/pull/652) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-122.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-122-T01: [PR #652](https://github.com/voidbrain/bricks/pull/652) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-123"></a>[🐞 B-123](#top)

**Theme eva is not NERV's old EVA dashboard: bigger text, more space**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | NERV:B-405 (owner 2026-12-23: the new dashboard's Eva 'must be same as old'). Theme eva has the old dashboard's colours, but base's type scale (11 to 16 px where the old page has 9 to 12), spacing and letters, and buttons and fields 36 px high (old 26). |
| **Reproduce** | Open the catalogue in eva at 1440 px and compare with NERV's old dashboard; e2e/eva-old-look.spec.ts measures it |
| **Check** | e2e/eva-old-look.spec.ts: eva has the old page's sizes, corners, spacing and letters in dark and light; base is unchanged; chart text keeps B-005's sizes |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-123-t01"></a>B-123-T01 — Eva takes the old dashboard's type scale, spacing and letters; charts keep sizes of their own (failing test first) | — | 0 h | Completed | [PR #653](https://github.com/voidbrain/bricks/pull/653) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-123.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-123-T01: [PR #653](https://github.com/voidbrain/bricks/pull/653) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-124"></a>[🐞 B-124](#top)

**With forced colours (Windows high contrast) every step card edge looks the same**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-124-T01 — A step card's edge keeps its area's pattern with forced colours (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The edge of `bx-step-card` shows an area by colour and pattern. With forced colours (Windows high contrast) all six patterns look the same, so only the card's name says the area. Older than B-122; found by the review of #652 (2026-12-23). |
| **Reproduce** | The catalogue's step card section, "The edge: an area's colour and pattern" (B-122), with `forced-colors: active` emulated |
| **Check** | With forced colours each of the six patterns differs from the others |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-124-t01"></a>B-124-T01 — A step card's edge keeps its area's pattern with forced colours | — | 0 h | 0 h | Implemented; verification pending | library | [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-124.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-124-T01: [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-126"></a>[🐞 B-126](#top)

**bx-train-panel draws neither the CI jobs nor the reruns of its train**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | `bx-train-panel` takes a `RiverTrain`, whose `jobs` and `reruns` (F-033-T17) `bx-river` draws in its train, but the panel's template reads neither. 𖣂 NERV's landing board only counts the jobs, so the rest is nowhere (NERV:F-238-T10). |
| **Reproduce** | Give `bx-train-panel` a train with `jobs` and `reruns`: neither is on the page |
| **Check** | Each job is named with its state in words, the failed one links to its run, and the reruns are said; without them nothing changes |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-126-t01"></a>B-126-T01 — bx-train-panel names its train's CI jobs and reruns (failing test first) | — | 0 h | Completed | [PR #656](https://github.com/voidbrain/bricks/pull/656) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-126.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-126-T01: [PR #656](https://github.com/voidbrain/bricks/pull/656) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-127"></a>[🐞 B-127](#top)

**bx-window-layout: a window narrower than the minimum is pushed out of the area by its left edge**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-127-T01 — bx-window-layout: a window below the minimum size stays in the area while its edge is dragged (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Seen by the review of NERV #2589: with several windows side by side, each under 320 px wide, dragging the left edge of the first pushes it up to 320 px out of the area while the button is held; at the drop it comes back and overlaps its neighbour. Read in the code, not yet run: `resizeShared` lets a left edge go no further than the window's right edge less `min`; for a window already narrower than `min` at the area's left, that place is below 0. The top edge is worked out the same way. |
| **Reproduce** | In `bx-window-layout`, four windows side by side in an area 1000 px wide (250 px each): drag the left edge of the first. |
| **Check** | No window leaves the area while an edge is dragged, and none overlaps another after the drop, also where windows are below the minimum size. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-127-t01"></a>B-127-T01 — bx-window-layout: a window below the minimum size stays in the area while its edge is dragged (failing test first) | — | 0 h | 1 h | Implemented; verification pending | library | [PR #734](https://github.com/voidbrain/bricks/pull/734) opened by NERV from coding/b-127-t01-191e8ab5 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-127.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-127-T01: [PR #734](https://github.com/voidbrain/bricks/pull/734) opened by NERV from coding/b-127-t01-191e8ab5. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### <a id="b-129"></a>[🐞 B-129](#top)

**bx-code-view: in dark mode a pale edge between the two texts of a diff**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Seen in dark mode in 𖣂 NERV: a light shadow at the inner edges of both texts of a side-by-side diff. Monaco keeps one theme for the page, and ours is based on its light one, so every colour `bx-code-view` does not name stays Monaco's light colour: the shadow (`#DDDDDD`). Two more are nearly black on a dark ground: the hatching where one side has no lines, and the thumb of the scrollbar while it is dragged. |
| **Reproduce** | Show `bx-code-view` with `original` and `code`, `side-by-side`, in a dark theme. |
| **Check** | A browser test in light and dark, side by side and inline: shadow, line, hatching and thumb take the theme's own colours. A second one opens the sticky line, the marks, the menu, the find field, the command list and the message: no ground of the other mode, every text at least 4.5:1. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-129-t01"></a>B-129-T01 — bx-code-view: the edge between both texts, the hatching and the scroll thumb take the theme's colours | — | 0 h | Completed | [PR #665](https://github.com/voidbrain/bricks/pull/665) recorded |
| — | <a id="b-129-t02"></a>B-129-T02 — bx-code-view: the cursor, the line of a found match and the chosen menu entry take the theme's colours | — | 0 h | Completed | [PR #668](https://github.com/voidbrain/bricks/pull/668) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-129.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-129-T01: [PR #665](https://github.com/voidbrain/bricks/pull/665) recorded · B-129-T02: [PR #668](https://github.com/voidbrain/bricks/pull/668) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### <a id="b-130"></a>[🐞 B-130](#top)

**bx-message-log: the newest message goes out of view when the log gets less high**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-130-T01 — bx-message-log keeps its end in view as its own height changes (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Seen in 𖣂 NERV's Home at 390 px: a question card appears below the log, the log gets less high, and the newest answer loses its last 71 px. The log scrolls to its end for a new message, not for a change of its own height. |
| **Reproduce** | Scroll `bx-message-log` to its end, then make its box less high. |
| **Check** | A browser test at 390 px: at the end the log stays at the end as its height changes both ways; a reader who scrolled up does not move. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-130-t01"></a>B-130-T01 — bx-message-log keeps its end in view as its own height changes | — | 0 h | 0.5 h | Implemented; verification pending | library | [PR #665](https://github.com/voidbrain/bricks/pull/665) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-130.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-130-T01: [PR #665](https://github.com/voidbrain/bricks/pull/665) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### <a id="b-131"></a>[🐞 B-131](#top)

**bx-markdown-editor: beside a long preview the edit box stands far below its label**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Seen in 🏗️ Blueprints at 1200 px, with notes of about 100 lines: the label stands at the top and the edit box about 1,350 px lower, level with the end of the preview. The reader sees an empty column. The editor's grid makes the field as tall as the preview, and `bx-form-field` puts all the room between the label and the box. |
| **Reproduce** | Write 100 lines in `bx-markdown-editor` where the preview stands beside the box. |
| **Check** | A browser test at 1200 px: the box is right under its label, and stays in view while the preview is scrolled. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-131-t01"></a>B-131-T01 — bx-markdown-editor: the box stays under its label and in reach beside a long preview | — | 0 h | Completed | [PR #667](https://github.com/voidbrain/bricks/pull/667) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-131.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-131-T01: [PR #667](https://github.com/voidbrain/bricks/pull/667) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### <a id="b-133"></a>[🐞 B-133](#top)

**A popover opens past the edge of a narrow screen**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-133-T02 — An open panel stays inside the screen when its opener moves (Implemented; verification pending).

| | |
|---|---|
| **Issue** | bx-popover opens from its parent's start or end edge and never looks at the screen. bx-toolbar-overflow always uses the end edge, so with its button at the start of a 390 px screen the panel is cut off (NERV:B-514, the owner's language select) |
| **Reproduce** | At 390 px open a toolbar's more button that sits at the start edge: the panel starts left of the screen |
| **Check** | The panel and its first control lie whole inside the screen and the nearest clipping container at 390 and 320 px, from either edge, also right to left and after a resize; nothing moves where it already fits |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-133-t02"></a>B-133-T02 — An open panel stays inside the screen when its opener moves | — | 0 h | 0 h | Implemented; verification pending | library | [PR #768](https://github.com/voidbrain/bricks/pull/768) built |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-133-t01"></a>B-133-T01 — Keep the open panel inside its clipping container and the screen | — | 0 h | Completed | [PR #673](https://github.com/voidbrain/bricks/pull/673) implementation |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-133.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-133-T01: [PR #673](https://github.com/voidbrain/bricks/pull/673) implementation · B-133-T02: [PR #768](https://github.com/voidbrain/bricks/pull/768) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-25 |
| Verification | Pending |
| Reviewed | 2026-12-25 |

</details>

---

### <a id="b-134"></a>[🐞 B-134](#top)

**A resized window goes back to its old size, and the active one stays under the others**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | In bx-window-layout a resize whose end touches another window is thrown away whole on the drop, so where windows already overlap no resize holds. The active window gets its frame on top, but its content stays under the window drawn after it (NERV's Coding page, owner 2026-12-25) |
| **Reproduce** | Let two windows overlap. Resize one so that it still overlaps: on release it has its old size. Click the one drawn first: the frame is over the other window, the content under it |
| **Check** | A resize holds: it stops at a window it newly meets, and one that overlapped before does not undo it. The active window lies above the others where they overlap, also over parts with a layer of their own; windows that do not overlap have no layers, as today |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-134-t01"></a>B-134-T01 — A resized window goes back to its old size, and the active one stays under the others | — | 0 h | Completed | [PR #681](https://github.com/voidbrain/bricks/pull/681) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-134.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-134-T01: [PR #681](https://github.com/voidbrain/bricks/pull/681) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-25 |
| Verification | Pending |
| Reviewed | 2026-12-25 |

</details>

---

### <a id="b-135"></a>[🐞 B-135](#top)

**An empty bx-calendar narrower than its days cannot be scrolled by keyboard**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The week's days keep at least 630 px and scroll sideways in `.bx-cal-scroll` on a narrow screen. Without items nothing inside takes the focus, and the area itself does not either, so a keyboard user cannot reach the days outside it (WCAG 2.1.1; axe: scrollable-region-focusable). With items only the days that hold one are reached. Seen by an axe pass at 390 px in 𖣂 NERV (step F-170-T37). |
| **Reproduce** | Show bx-calendar in the week view without sessions or nights at 390 px and press Tab after the Month button: the days are skipped. axe reports scrollable-region-focusable on `.bx-cal-scroll`. |
| **Check** | At 390 px the days take the focus after the view buttons, with the calendar's name and the theme's focus ring, and the arrow keys scroll them; axe is clean in every theme. Where nothing is hidden (the month's squares, 1440 px) there is no extra stop. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-135-t01"></a>B-135-T01 — The calendar's days take the focus while they scroll sideways | — | 0 h | Completed | [PR #726](https://github.com/voidbrain/bricks/pull/726) implemented; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-135.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-135-T01: [PR #726](https://github.com/voidbrain/bricks/pull/726) implemented; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### <a id="b-137"></a>[🐞 B-137](#top)

**bx-window-layout: another pointer moves or ends a drag, and a cancelled drag is kept**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-137-T01 — Failing test first: a drag listens to its own pointer only, and a cancel puts the window back (Implemented; verification pending).

| | |
|---|---|
| **Issue** | While a window is dragged or resized, any pointer's move or lift on the page counts: a second finger or a mouse takes the window to its own place. A drag that the browser cancels is kept where the cancel event says, which can be the area's corner. |
| **Reproduce** | Probe on 5e5151f9 (area 1000 x 600, window at 0.1, 0.1): pointer 1 presses the title at 200,100 and moves to 210,100; pointer 2 lifts at 600,300: the layout is committed at 0.5, 0.433. Pointer 1 presses again and is cancelled at 0,0: the window is committed at 0, 0. dragTo and endDrag (window-layout.ts) are on the document and never compare pointerId; bx-dock, bx-gantt, bx-river and bx-board-card do. |
| **Check** | Another pointer changes nothing during a drag; a cancelled drag puts the window back where it was; a lifted one still commits |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-137-t01"></a>B-137-T01 — Failing test first: a drag listens to its own pointer only, and a cancel puts the window back | — | 0 h | 1 h | Implemented; verification pending | library | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #738](https://github.com/voidbrain/bricks/pull/738) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-137.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-137-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #738](https://github.com/voidbrain/bricks/pull/738) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-142"></a>[🐞 B-142](#top)

**A card inside a filled card becomes a scroll area no key can reach**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-142-T01 — bx-card fill: the rules reach the card's own parts only (Implemented; verification pending).

| | |
|---|---|
| **Issue** | `bx-card`'s `fill` rules name `.bx-card`, `.bx-card-body` and `.bx-card-grow` anywhere below the filled card, so they reach the cards inside it too. Each inner body gets `overflow: auto` and may shrink under its content: a scroll area with nothing in it that takes the focus, so no key can reach it. Found by CI's axe run on 𖣂 NERV#2927 (2026-12-28), on the River's plan cards inside the Workshop's filled card. |
| **Reproduce** | Put a `bx-card` with a heading inside a `bx-card` with `fill`: the inner body's computed `overflow` is `auto`; outside it is `visible`. |
| **Check** | A card inside a filled card has the same layout and height as outside one, in every theme, with and without `flow` on the outer card; the filled card's own body still scrolls. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-142-t01"></a>B-142-T01 — bx-card fill: the rules reach the card's own parts only | — | 0 h | 0 h | Implemented; verification pending | library | [PR #737](https://github.com/voidbrain/bricks/pull/737) built |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-142.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-142-T01: [PR #737](https://github.com/voidbrain/bricks/pull/737) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="f-036"></a>[✨ F-036](#top)

**The surface contract as a framework-free entry point**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-036-T02 — AGENTS.md and the documentation rule name the contract's new path, with a maintenance review (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09, found starting 𖣂 NERV F-004-T11 (Queue A): NERV's shared/surface.ts is read by the backend (plain TypeScript, no framework imports) and the web. It must register the five input surfaces with bricks' schemas and check an answer on the owner's route, but `projects/bricks/surfaces/surface.ts` (framework-free itself) is published only inside `@voidbrain/bricks/surfaces`, whose bundle imports Angular; the answer builders and the `SurfaceAnswer` type live in the Angular card files. NERV would have to copy the schemas, and they would drift. |
| **Reproduce** | `head -3 node_modules/@voidbrain/bricks/fesm2022/voidbrain-bricks-surfaces.mjs` in NERV: the first import is `@angular/core`. |
| **Check** | `F-036-T01`: a secondary entry point with no Angular import (the contract: component ids, schemas, `validateSurfaceResult`, the answer types and an answer validator), re-exported unchanged from `@voidbrain/bricks/surfaces`; a test that the entry's bundle imports no framework; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-036-t02"></a>F-036-T02 — AGENTS.md and the documentation rule name the contract's new path, with a maintenance review | — | 0 h | 0.25 h | Planned | library | [PR #239](https://github.com/voidbrain/bricks/pull/239) recorded |
| 🟢 Small | **Total** | 2 h (1 of 2 steps) | 0 h (0 of 2 steps recorded) | 0.25 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-036-t01"></a>F-036-T01 — A framework-free surface contract entry point: schemas, validation and answer checks | 2 h | 0 h | Completed | [PR #184](https://github.com/voidbrain/bricks/pull/184) recorded; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-036.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-036-T01: [PR #184](https://github.com/voidbrain/bricks/pull/184) recorded; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-036-T02: [PR #239](https://github.com/voidbrain/bricks/pull/239) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="f-044"></a>[✨ F-044](#top)

**bx-data-table: a cell that starts with a colour square in an area's colour**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-166-T30 (owner 2026-12-10 on NERV's Summary areas table: "add a square with color / area theme") needs each area row to start with a square in the area's colour, the one the Workshop's cards use (`WorkGraphAreaStyle.colorSlot`, `AREA_COLOR_TOKEN`). A `TableCell` has no colour: `icon` has an icon and a name only, and F-042-T02's planned tone is a chart tone, not an area colour slot. |
| **Reproduce** | `TableCell` in `patterns`: string, icon, mark, link, actions; none takes a colour. |
| **Check** | `F-044-T01`: a cell names its text and an area colour slot and draws a square in that slot's token before the text, `aria-hidden`, the text kept in words; the square has 3:1 against the table's surface in every theme or a border that has; failing tests first; catalogue; axe in every theme; CHANGELOG. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 3.5 h (3 of 9 steps) | 0 h (0 of 9 steps recorded) | 0 h | 9 of 9 completed | |

<details><summary>Done steps (9)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-044-t01"></a>F-044-T01 — bx-data-table: a cell with a colour square in an area colour slot before its text | 1 h | 0 h | Completed | [PR #230](https://github.com/voidbrain/bricks/pull/230) recorded, Queue A batch 12; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-044-t02"></a>F-044-T02 — bx-data-table area cell takes any colour token, so a consumer draws its own area colours | 1 h | 0 h | Completed | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10 |
| — | <a id="f-044-t03"></a>F-044-T03 — bx-data-table meter cell: a progress bar with its number, also on group rows | 1.5 h | 0 h | Completed | [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-044-t04"></a>F-044-T04 — bx-data-table: an action's accessible name apart from its visible label | — | 0 h | Completed | [PR #310](https://github.com/voidbrain/bricks/pull/310) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 |
| — | <a id="f-044-t05"></a>F-044-T05 — bx-data-table: a text cell with a tooltip and screen-reader line, and marks of its own | — | 0 h | Completed | [PR #313](https://github.com/voidbrain/bricks/pull/313) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-044-t06"></a>F-044-T06 — bx-data-table: a column head as an icon, its name and description on hover and focus; mark columns centred | — | 0 h | Completed | [PR #365](https://github.com/voidbrain/bricks/pull/365) recorded; [PR #373](https://github.com/voidbrain/bricks/pull/373) built and landed in train #444; status set on queue/qb-1216; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-044-t07"></a>F-044-T07 — bx-data-table: a selected-row state, accessible and themed | — | 0 h | Completed | [PR #369](https://github.com/voidbrain/bricks/pull/369) recorded; [PR #373](https://github.com/voidbrain/bricks/pull/373) built and landed in train #444; status set on queue/qb-1216; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-044-t08"></a>F-044-T08 — bx-data-table: a text cell can start with an icon in a status colour | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-044-t09"></a>F-044-T09 — bx-data-table: a text cell shows its longer form on hover and on keyboard focus | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-044.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-044-T01: [PR #230](https://github.com/voidbrain/bricks/pull/230) recorded, Queue A batch 12; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-044-T02: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10 · F-044-T03: [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-044-T04: [PR #310](https://github.com/voidbrain/bricks/pull/310) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 · F-044-T05: [PR #313](https://github.com/voidbrain/bricks/pull/313) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-044-T06: [PR #365](https://github.com/voidbrain/bricks/pull/365) recorded; [PR #373](https://github.com/voidbrain/bricks/pull/373) built and landed in train #444; status set on queue/qb-1216; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-044-T07: [PR #369](https://github.com/voidbrain/bricks/pull/369) recorded; [PR #373](https://github.com/voidbrain/bricks/pull/373) built and landed in train #444; status set on queue/qb-1216; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-044-T08: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-044-T09: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-045"></a>[✨ F-045](#top)

**bx-group-panel: one panel for any group of steps (a batch, an owner session, a night run)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-181-T10 (owner 2026-12-09: "are calendar panels and river's panels different?") needs one panel that NERV's river and its calendar both open for a group of steps: its kind, its queue or session, start and length, then one row per step with what runs on it, and the group's actions. Bricks has the parts (`bx-step-card` rows, `bx-button`) but no panel that holds a group: NERV draws its own `rv-panel` today, and the calendar has none. |
| **Reproduce** | `components`: no component takes a group (kind, heading, start, length, steps, actions); `bx-river` emits a selection and leaves the panel to the host. |
| **Check** | `F-045-T01`: `bx-group-panel` with a heading, the group's kind and times in words, a `bx-step-card` row per step (emits `stepOpen`), host-given actions (emits `action`), a close button (emits `closed`), and its own scroll; failing tests first; catalogue; axe in every theme; CHANGELOG. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2.5 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-045-t01"></a>F-045-T01 — bx-group-panel: a group of steps with its kind, times, step rows and actions | 2 h | 0 h | Completed | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #235](https://github.com/voidbrain/bricks/pull/235) Queue A batch 15; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-045-t02"></a>F-045-T02 — bx-group-panel: an expandable detail on a step's own row | — | 0 h | Completed | [PR #544](https://github.com/voidbrain/bricks/pull/544) recorded; [PR #548](https://github.com/voidbrain/bricks/pull/548) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-045-t03"></a>F-045-T03 — bx-group-panel: a step's own content, always shown on its row (a tick strip) | 0.5 h | 0 h | Completed | [PR #700](https://github.com/voidbrain/bricks/pull/700) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-045.md) · [Notes](work/notes/F-045/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-045-T01: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #235](https://github.com/voidbrain/bricks/pull/235) Queue A batch 15; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-045-T02: [PR #544](https://github.com/voidbrain/bricks/pull/544) recorded; [PR #548](https://github.com/voidbrain/bricks/pull/548) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-045-T03: [PR #700](https://github.com/voidbrain/bricks/pull/700) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="f-051"></a>[✨ F-051](#top)

**bx-toolbar: groups of controls on one row, apart by a separator, wrapping only when out of room**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, on the NERV Workshop toolbar: "i asked you to separate buttons but to use toolbars, not to go new line". NERV put its page switches on a row of their own (nerv:F-210-T01); there is no Bricks toolbar, so each host lays groups out by hand |
| **Reproduce** | NERV's Workshop at 1440 px: the page switches sit on one row, filters and actions on a second, though both fit on one |
| **Check** | bx-toolbar with bx-toolbar-group children: role=toolbar, one row, groups apart by a themed separator and token gap, wraps a whole group (never splits one) only when the row is out of room, arrow keys move between controls (roving tabindex), Home and End; holds icon buttons, toggles, selects and inputs with labels beside them (not above); catalogue in every theme, axe, 1440 and 390 px; spec failing first |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-051-t01"></a>F-051-T01 — bx-toolbar and bx-toolbar-group | 1 h | 0 h | Completed | [PR #281](https://github.com/voidbrain/bricks/pull/281) recorded; [PR #283](https://github.com/voidbrain/bricks/pull/283) Queue B batch 19; [PR #284](https://github.com/voidbrain/bricks/pull/284) release 0.27.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-051.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-051-T01: [PR #281](https://github.com/voidbrain/bricks/pull/281) recorded; [PR #283](https://github.com/voidbrain/bricks/pull/283) Queue B batch 19; [PR #284](https://github.com/voidbrain/bricks/pull/284) release 0.27.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="f-055"></a>[✨ F-055](#top)

**Harness reconcile to v13.1.1 and records as JSON**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Bricks was on Harness 13.0.0 with Markdown records; the owner asked on 2026-12-13 ("ok harness all", "convert Bricks ... (records from Markdown to JSON)", "adopt all the new mandatory checks") for 13.1.1 and JSON records. |
| **Reproduce** | node tools/check-harness.mjs reported v13.1.1 out (two copied files behind: tools/merge-when-green.mjs, docs/agents/parallel-work.md); docs/work/records held 49 Markdown records. |
| **Check** | node tools/check-harness.mjs --strict exits 0 on v13.1.1; every record is <ID>.json plus <ID>.md prose (work-items migrate); the built ledger and the steps view show every record, step status, prs, dependsOn and acceptance as before; CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-055-t01"></a>F-055-T01 — Reconcile to 13.1.1 and convert the records to JSON with work-items migrate | — | 0 h | Completed | [PR #318](https://github.com/voidbrain/bricks/pull/318) Harness reconcile to 13.1.1 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-055.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-055-T01: [PR #318](https://github.com/voidbrain/bricks/pull/318) Harness reconcile to 13.1.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-058"></a>[✨ F-058](#top)

**Activity timeline: one row per agent action, with icons, results, folding runs and a tick strip**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~23:55 (via the coordinator): 'ok job panel'. 𖣂 NERV:F-216 replaces the raw text waterfall of a coding job with a structured timeline of agent actions (read, edit, ran a command, ran tests with N passed and M failed, opened a PR), each with an icon, its result and its time, errors highlighted and runs of the same kind folded; owner details 23:58: vertical, newest at the bottom with auto-scroll that stops when the owner scrolls up, readable at 390 px, rows that open to their details, expand all and collapse all, errors and failed tests open from the start, and a small horizontal strip of ticks coloured by result in the panel header and on the River's running step. Bricks first: the part starts here. Bricks has bx-timeline and bx-timeline-item (time, tone marker, meta slot, body, detail, actions) and bx-disclosure, but no icon per row, no expandable details, no folding of runs, no live append and no tick strip; the icon set has search, error, check, chat, code, docs, folder, runner, collapse-all and expand-all, and lacks read, edit, write, terminal (run a command), test pass, test fail, commit, pull request, thinking and waiting. |
| **Reproduce** | Search on main 7b73b4b: projects/bricks/components/timeline.ts has no icon, expand, fold or live append; foundations/icons.ts lacks the ten icons named; no record or step mentions an activity timeline (bricks:F-050 bx-trace is a span tree and waterfall on a time axis, not an action list). |
| **Check** | bx-timeline extended (not a second timeline) with action rows, folding, expand and collapse all, live append and auto-scroll, and a tick strip, in a release; the ten icons in the set; states in words; every theme; axe clean; 390 px; catalogue demos; 𖣂 NERV:F-216-T03 can use it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-058-t01"></a>F-058-T01 — Action rows on bx-timeline: icon per kind, result, expandable details, folded runs, expand and collapse all | — | 0 h | Completed | [PR #324](https://github.com/voidbrain/bricks/pull/324) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-058-t02"></a>F-058-T02 — Live append with auto-scroll, and a tick strip of actions coloured by result | — | 0 h | Completed | [PR #324](https://github.com/voidbrain/bricks/pull/324) recorded; [PR #636](https://github.com/voidbrain/bricks/pull/636) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-058.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-058-T01: [PR #324](https://github.com/voidbrain/bricks/pull/324) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-058-T02: [PR #324](https://github.com/voidbrain/bricks/pull/324) recorded; [PR #636](https://github.com/voidbrain/bricks/pull/636) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-059"></a>[✨ F-059](#top)

**Reconcile to 🦺 Harness 13.2.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v13.2.0 (2026-12-14) changes copied tools (backlog-index tar from a file, merged-worktree warning, record-number clashes, work-items refusals) and three adapted backlog pages; this repository is on 13.1.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v13.2.0; CI's work-items check step has GH_TOKEN; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-059-t01"></a>F-059-T01 — Copy the changed files from v13.2.0, carry the adapted diffs, move the stamp | — | 0 h | Completed | [PR #329](https://github.com/voidbrain/bricks/pull/329) Harness v13.2.0 reconcile; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-059.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-059-T01: [PR #329](https://github.com/voidbrain/bricks/pull/329) Harness v13.2.0 reconcile; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-060"></a>[✨ F-060](#top)

**Reconcile Harness v14.0.0 (archive check in CI)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.0.0 (2026-12-14, with 13.2.1) is a major: check:tooling fails while a project carrying tools/archive-recap.mjs has no check:archive-recap CI step; the archive check refuses interleaved record blocks; copied tools changed and adapted pages gain the UI-library bullet and UI families. This repository is on 13.2.0 once F-059 (PR #329) lands. |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v14.0.0; CI runs check:archive-recap; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-060-t01"></a>F-060-T01 — Copy the changed files from v14.0.0, carry the adapted diffs, add the archive check to CI, move the stamp | — | 0 h | Completed | [PR #335](https://github.com/voidbrain/bricks/pull/335) Harness v14.0.0 reconcile; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-060.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-060-T01: [PR #335](https://github.com/voidbrain/bricks/pull/335) Harness v14.0.0 reconcile; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-061"></a>[✨ F-061](#top)

**bx-filter-chip: a chip that shows "N of M" and opens a toggle list**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | NERV (owner 2026-12-14 in chat: "in graph page (and other) i cannot filter by project?", then "ok filter"): NERV's only project filter is the project toggles inside the Workshop search popover (bx-search-popover, F-035-T01, closed), invisible until search opens. NERV shows the active filter as a chip in the panel head that opens the same toggles (one filter, now visible). No Bricks part shows a filter's state as "N of M" and opens its toggles. |
| **Reproduce** | The catalogue (npm start) has bx-search-popover with project icon toggles inside the popover, but no chip that shows how many of the options are on outside it. |
| **Check** | bx-filter-chip in the catalogue in every theme: the chip reads "3 of 11 projects" (the noun an input), a click or Enter opens a toggle list of the options (aria-pressed, icon and name), [(on)] two-way, an "all" reset; Italian and English strings as inputs; axe passing; style-guide line; CHANGELOG under Unreleased. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 5 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-061-t01"></a>F-061-T01 — bx-filter-chip: "N of M" chip that opens a toggle list | 2 h | 0 h | Completed | [PR #337](https://github.com/voidbrain/bricks/pull/337) recorded; [PR #345](https://github.com/voidbrain/bricks/pull/345) implemented; [PR #429](https://github.com/voidbrain/bricks/pull/429) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-061-t02"></a>F-061-T02 — bx-popover: one popover part for bx-toolbar-overflow and bx-filter-chip | 1.5 h | 0 h | Completed | [PR #429](https://github.com/voidbrain/bricks/pull/429) recorded; [PR #430](https://github.com/voidbrain/bricks/pull/430) implemented (Queue BT2); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-061-t03"></a>F-061-T03 — A pressed toggle with an icon and a name (aria-pressed) | 1.5 h | 0 h | Completed | [PR #429](https://github.com/voidbrain/bricks/pull/429) implemented, queue BV; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-061.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-061-T01: [PR #337](https://github.com/voidbrain/bricks/pull/337) recorded; [PR #345](https://github.com/voidbrain/bricks/pull/345) implemented; [PR #429](https://github.com/voidbrain/bricks/pull/429) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-061-T02: [PR #429](https://github.com/voidbrain/bricks/pull/429) recorded; [PR #430](https://github.com/voidbrain/bricks/pull/430) implemented (Queue BT2); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-061-T03: [PR #429](https://github.com/voidbrain/bricks/pull/429) implemented, queue BV; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-062"></a>[✨ F-062](#top)

**Ship the role map (ui-roles.json) in the npm package, so consumers' check:conventions refuses hand-built roles**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner decision 2026-12-14 for Harness F-139 ("Bricks itself"): the role map of what bricks provides (tablist → bx-tabs, dialog → bx-dialog, …) ships in the @voidbrain/bricks package, as a file bricks owns and versions with each release. Harness F-139-T02's check:conventions reads it from the installed package (conventions.uiRoles, e.g. node_modules/@voidbrain/bricks/ui-roles.json), so it works offline in CI. The package ships no such file today. |
| **Reproduce** | npm pack the library: no ui-roles.json in the tarball |
| **Check** | ui-roles.json at the package root: { version: 1, roles: [{ role, part, match }] }, match a tag ("dialog") or an ARIA role ("[role=tablist]"), one entry per role bricks provides (tablist, switch, dialog, disclosure, sortable list, chart, step card, panel shell, as far as each has markup to match), each part an exported selector; a test checks every part exists; in the tarball of the next release; bricks sets conventions.uiRoles to its own file so only the part itself may build its role |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-062-t01"></a>F-062-T01 — Write ui-roles.json, ship it in the package, test its parts, and point bricks' own conventions.uiRoles at it | — | 0 h | Completed | [PR #338](https://github.com/voidbrain/bricks/pull/338) recorded; [PR #421](https://github.com/voidbrain/bricks/pull/421) implemented (queue BQ); [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-062.md) · [Notes](work/notes/F-062/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-062-T01: [PR #338](https://github.com/voidbrain/bricks/pull/338) recorded; [PR #421](https://github.com/voidbrain/bricks/pull/421) implemented (queue BQ); [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-075"></a>[✨ F-075](#top)

**bx-topology-map: nodes and links with live state, keyboard and every theme**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-075-T02 — bx-topology-map: every link tone told apart without colour, and a packet travels once (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-15 on 𖣂 NERV:F-130-T32 (the bases topology map on /full): "bricks" = the step waits for Bricks parts, with no NERV interim. Bricks has bx-work-graph (cards in queue order and dependency lines) but no part that draws a network of nodes placed by an ID and the links between them, with a live state per node and link. NERV built the map for T32 in commit 36de89511 on branch queue/nod (kept, not merged); it is the reference for what the part must do: each base placed from its ID, routes to the main base and quieter mesh lines, packets on heartbeats, motion stopped by reduced motion and a hidden page. |
| **Reproduce** | Search on origin/main 2026-12-15: projects/bricks/components has no topology or network map part; bx-work-graph draws work items, not a network; no record or step names a topology map. |
| **Check** | A bx-topology-map part (nodes and links as data, a state per node and link in words and tone, optional packets on a link, a selected node), keyboard (arrows between nodes, Enter selects), named for screen readers, reduced motion and a hidden page stop the motion, every theme, axe clean in every theme, 320 px, catalogue demo with invented data, released; 𖣂 NERV:F-130-T32 can use it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-075-t02"></a>F-075-T02 — bx-topology-map: every link tone told apart without colour, and a packet travels once | — | 0 h | 1 h | Implemented; verification pending | library | [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #573; [PR #573](https://github.com/voidbrain/bricks/pull/573) opened by NERV; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 1 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-075-t01"></a>F-075-T01 — bx-topology-map: nodes, links, live state, keyboard, axe in every theme | — | 0 h | Completed | [PR #415](https://github.com/voidbrain/bricks/pull/415) recorded; [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-075.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-075-T01: [PR #415](https://github.com/voidbrain/bricks/pull/415) recorded; [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-075-T02: [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #573; [PR #573](https://github.com/voidbrain/bricks/pull/573) opened by NERV; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-076"></a>[✨ F-076](#top)

**bx-heartbeat-trace: a live pulse line for a running thing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-15 on 𖣂 NERV:F-130-T31 (EVA cages with heartbeats on /full): "bricks" = the step waits for Bricks parts, with no NERV interim. NERV's old dashboard (live.js) draws a heartbeat trace on a canvas per EVA cage; bricks has bx-meter, bx-ring-meter and bx-line-chart (a full chart), and the planned sparkline of bricks:F-057, but no pulse line that animates with beats and shows a stopped or missing heartbeat. |
| **Reproduce** | Search on origin/main 2026-12-15: projects/bricks/components has no heartbeat or pulse part; bx-line-chart and bricks:F-057 draw values over time, not a beat trace; no record or step names a heartbeat trace. |
| **Check** | A bx-heartbeat-trace part (beats as timestamps or a rate, a state alive, late or stopped in words and tone, the trace not redrawn from scratch when a poll brings the same state), reduced motion and a hidden page stop the motion, named for screen readers, every theme, axe clean in every theme, catalogue demo with invented data, released; 𖣂 NERV:F-130-T31 can use it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-076-t01"></a>F-076-T01 — bx-heartbeat-trace: a live pulse line, states in words, axe in every theme | — | 0 h | Completed | [PR #415](https://github.com/voidbrain/bricks/pull/415) recorded; [PR #449](https://github.com/voidbrain/bricks/pull/449) PR (queue QB); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-076.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-076-T01: [PR #415](https://github.com/voidbrain/bricks/pull/415) recorded; [PR #449](https://github.com/voidbrain/bricks/pull/449) PR (queue QB); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-081"></a>[✨ F-081](#top)

**Line chart gaps for missing points**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Needed by NERV F-199-T01 (branch queue/w2-1215, commit f3a69b0ff): bx-line-chart draws a straight line across a missing point (for example a week with no data), so a chart cannot show "no data" as a gap. Searched Bricks records, tasks, open PRs and remote branches (queue/bl-1215 touched the line chart for F-069 fullPointTime only): no step covers it. |
| **Reproduce** | Give bx-line-chart a series with a null value between two numbers: the line is drawn straight from the point before to the point after, as if the value existed. |
| **Check** | A point with value null breaks the line (no segment across it) and has no marker; the accessible table or summary says "no data" for it, in en and it; a unit test and a browser axe test hold. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-081-t01"></a>F-081-T01 — bx-line-chart: a null point breaks the line, has no marker and reads "no data" (en, it) | — | 0 h | Completed | [PR #402](https://github.com/voidbrain/bricks/pull/402) implementation: null points break the line, table says emptyText; unit and browser axe tests; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-081.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-081-T01: [PR #402](https://github.com/voidbrain/bricks/pull/402) implementation: null points break the line, table says emptyText; unit and browser axe tests; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-084"></a>[✨ F-084](#top)

**bx-status-card says its status in the consumer's words: a labels input**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-130-T19 (moving NERV's chat surfaces to bx-surface, 2026-12-15 queue R7) was skipped: bx-status-card shows the status as a bare badge ('ok') with no labels input, while NERV's own card reads 'Status: ok' / 'Stato: ok' (NERV owner fix 2026-11-27: a bare 'ok' said nothing). Its fallback title 'Status' and the state words are fixed English too (noted by F-066-T01's lane, queue BV). |
| **Reproduce** | Render bx-status-card (or bx-surface) with a nerv-status-card payload: the badge reads 'ok' and no input changes the words or adds a 'Stato:' prefix |
| **Check** | bx-status-card takes labels (status prefix, ok, waiting, error, fallback title, invalid text; English defaults), bx-surface passes labels.status; a consumer shows 'Stato: ok', the badge's accessible name includes the prefix; nothing changes for a consumer that passes nothing; unit spec, browser axe in every theme, catalogue demo in Italian and English, style-guide row, changelog fragment |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-084-t01"></a>F-084-T01 — bx-status-card labels input and bx-surface labels.status, failing spec first | — | 0 h | Completed | [PR #434](https://github.com/voidbrain/bricks/pull/434) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-084.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-084-T01: [PR #434](https://github.com/voidbrain/bricks/pull/434) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-085"></a>[✨ F-085](#top)

**Reconcile harness v14.8.1 (from 14.2.2)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.8.1 (2026-12-16) is out; this repository is on 14.2.2: 33 copied tools and pages changed, worktree-sweep.mjs and parallel-work-tasks.md are new, records-json.md is a new adapted page, and AGENTS, BACKLOG-RULES, STYLE-GUIDE, records.md, angular.md and ci.yml changed in the template |
| **Reproduce** | node tools/check-harness.mjs lists the files to update and reconcile |
| **Check** | check-harness --strict matches v14.8.1; uiRoles baseline recorded in conventions.uiReconciled; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-085-t01"></a>F-085-T01 — Copy the changed files from v14.8.1, carry the adapted diffs, move the stamp | — | 0 h | Completed | [PR #452](https://github.com/voidbrain/bricks/pull/452) recorded; [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 |
| — | <a id="f-085-t02"></a>F-085-T02 — Reconcile v14.8.2 and list Bricks' token sources | — | 0 h | Completed | [PR #475](https://github.com/voidbrain/bricks/pull/475) reconcile v14.8.2, uiTokenMap; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-085-t03"></a>F-085-T03 — Reconcile Harness v14.9.1 (with 14.9.0) from 14.8.2 | — | 0 h | Completed | [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #572](https://github.com/voidbrain/bricks/pull/572) reconcile v14.9.1 (from 14.8.2, with 14.9.0); [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-085.md) · [Notes](work/notes/F-085/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-085-T01: [PR #452](https://github.com/voidbrain/bricks/pull/452) recorded; [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 · F-085-T02: [PR #475](https://github.com/voidbrain/bricks/pull/475) reconcile v14.8.2, uiTokenMap; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-085-T03: [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #572](https://github.com/voidbrain/bricks/pull/572) reconcile v14.9.1 (from 14.8.2, with 14.9.0); [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="f-086"></a>[✨ F-086](#top)

**The batch band shows a second line the host fills, with an optional link**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-086-T01 — The batch band shows a second line the host fills, with an optional link (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Asked by 𖣂 NERV:F-238-T02 (NERV#1885, owner 2026-12-17: 'Finished while PRs wait to merge? what is their situation? how many checks done/to do?'): bx-batch-band has one note line cut with an ellipsis and no link, so NERV squeezes 'Steps finished · 1 waiting for review · 1 checks 9/14 ⏳ · Train #78' onto it, truncated at 390 px. |
| **Reproduce** | bx-batch-band with a long note at 390 px: the note is cut and has no link. |
| **Check** | A failing spec first: an optional second line of host words that wraps (no ellipsis) and an optional link (label, href or an emitted event, new-tab notice for screen readers), en and it, at 390 and 1440 px, axe clean; the one-line note is unchanged when the second line is absent |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-086-t01"></a>F-086-T01 — The batch band shows a second line the host fills, with an optional link | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #471](https://github.com/voidbrain/bricks/pull/471) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-086.md) · [Notes](work/notes/F-086/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-086-T01: [PR #471](https://github.com/voidbrain/bricks/pull/471) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### <a id="f-087"></a>[✨ F-087](#top)

**Next build: every merge to main attaches a packed tarball to a GitHub prerelease, so consumers adopt the same hour**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-087-T02 — areas.md: how a consumer pins a next build (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-18 in chat ("ok both"). Every Bricks-first change waits through 4-5 hops before a consumer has it: the Bricks PR and its merge train, a release PR, the owner's npm environment approval (F-004-T05), a NERV adoption PR (e.g. 𖣂 NERV:F-181-T48), then the NERV PR that uses it. release.yml (F-004-T04, closed) runs only on a pushed vX.Y.Z tag and publishes to npm. Related, not duplicates: F-004 (release workflow, closed 2026-12-11), B-030 (publish retry on Rekor 5xx), F-006 (what Bricks ships for NERV). |
| **Reproduce** | Merge a component change to main: no installable build of it exists until a vX.Y.Z tag is pushed, the release run's publish job is approved by the owner and npm has it; gh release list -R voidbrain/bricks shows only v* releases. |
| **Check** | F-087-T01: every push to main builds and packs the library and attaches the tarball to a GitHub prerelease tagged next-<shortsha>; nothing is published to npm and no job uses the npm environment or id-token: write, so no owner approval; old next-* prereleases are pruned keeping the last 10; a test (like tools/release-workflow.test.mjs) or a dry-run check of the workflow fails first. Consumed by 𖣂 NERV:F-178-T18. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-087-t02"></a>F-087-T02 — areas.md: how a consumer pins a next build | — | 0 h | 0.5 h | Implemented; verification pending | adoption | [PR #531](https://github.com/voidbrain/bricks/pull/531) owner answer recorded; [PR #475](https://github.com/voidbrain/bricks/pull/475) carried it with the harness reconcile, merged 2026-12-19; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.5 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-087-t01"></a>F-087-T01 — Next-build workflow: pack on every main merge, attach to a next-&lt;shortsha&gt; prerelease, prune to the last 10 (test first) | — | 0 h | Completed | [PR #511](https://github.com/voidbrain/bricks/pull/511) recorded; [PR #525](https://github.com/voidbrain/bricks/pull/525) queue coding job; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-087.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-087-T01: [PR #511](https://github.com/voidbrain/bricks/pull/511) recorded; [PR #525](https://github.com/voidbrain/bricks/pull/525) queue coding job; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-087-T02: [PR #531](https://github.com/voidbrain/bricks/pull/531) owner answer recorded; [PR #475](https://github.com/voidbrain/bricks/pull/475) carried it with the harness reconcile, merged 2026-12-19; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="f-088"></a>[✨ F-088](#top)

**The catalogue runs as an installed app on the Mac**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-22 in chat: "on nerv or standalone a dashboard to open apps? even run if npm not running?", then "launcher ok". NERV plans one Apps page (nerv:F-265) that starts, stops and opens each app without a terminal. Today the catalogue opens only with `npm start` (ng serve) in a terminal. |
| **Reproduce** | Without a terminal, open the catalogue on the Mac: nothing answers. |
| **Check** | One command installs a built catalogue outside the checkout; it starts and stops without npm on a loopback port of its own, not 4200, and answers with its name, version and last use. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-088-t01"></a>F-088-T01 — Install, start and stop the built catalogue without npm | 1 h | 0 h | Completed | [PR #616](https://github.com/voidbrain/bricks/pull/616) recorded; [PR #680](https://github.com/voidbrain/bricks/pull/680) made ready; [PR #683](https://github.com/voidbrain/bricks/pull/683) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-088.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-088-T01: [PR #616](https://github.com/voidbrain/bricks/pull/616) recorded; [PR #680](https://github.com/voidbrain/bricks/pull/680) made ready; [PR #683](https://github.com/voidbrain/bricks/pull/683) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-094"></a>[✨ F-094](#top)

**Seven gaps for OpenBando: button colours, own pictures, compact fields, segmented control, range, file button, menu parts**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.75 h | — | — | 🤖 | — | — |

💻 **→** Next: F-094-T02 — A picture of the page's own in an option, the tool palette and the icon button (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-22, from 🏚️ OpenBando F-060: it moves its hand-built parts to Bricks and lists what Bricks lacks in docs/agents/areas/bricks.md, "Requests to Bricks" (commit b3a77c99, openbando#362). R5, the floating panel, is F-056-T06 and comes first; the other seven are here. |
| **Reproduce** | Look in `projects/bricks/components` on main 8c2d2744 for what the steps name: `button.ts` has no colour tokens of its own, and there is no segmented control or range part. The rest is from OpenBando's reading of the source. |
| **Check** | Each step's own acceptance; released, and OpenBando's page names the version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-094-t02"></a>F-094-T02 — A picture of the page's own in an option, the tool palette and the icon button | — | 0 h | 0.5 h | Implemented; verification pending | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | <a id="f-094-t04"></a>F-094-T04 — bx-segmented: one choice of a few words, as radios | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #754](https://github.com/voidbrain/bricks/pull/754) opened by NERV from coding/f-094-t04-7add77be |
| 🟢 Small | <a id="f-094-t08"></a>F-094-T08 — bx-menu: a colour mark before a choice's words | — | 0 h | 0 h | Implemented; verification pending | library | [PR #716](https://github.com/voidbrain/bricks/pull/716) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 8 steps recorded) | 0.75 h | 5 of 8 completed | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-094-t01"></a>F-094-T01 — bx-button: colour tokens for its fill, hover and danger look | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-094-t03"></a>F-094-T03 — A compact size for bx-input, bx-select and bx-checkbox | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #679](https://github.com/voidbrain/bricks/pull/679) implemented |
| — | <a id="f-094-t05"></a>F-094-T05 — bx-range: a slider with its label and value | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #676](https://github.com/voidbrain/bricks/pull/676) implemented |
| — | <a id="f-094-t06"></a>F-094-T06 — A file picker as a small button, with bx-file-drop's checks | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #678](https://github.com/voidbrain/bricks/pull/678) implemented |
| — | <a id="f-094-t07"></a>F-094-T07 — bx-menu: heading, separator, danger item and a shadow token | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #675](https://github.com/voidbrain/bricks/pull/675) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-094.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-094-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-094-T02: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded · F-094-T03: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #679](https://github.com/voidbrain/bricks/pull/679) implemented · F-094-T04: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #754](https://github.com/voidbrain/bricks/pull/754) opened by NERV from coding/f-094-t04-7add77be · F-094-T05: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #676](https://github.com/voidbrain/bricks/pull/676) implemented · F-094-T06: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #678](https://github.com/voidbrain/bricks/pull/678) implemented · F-094-T07: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #675](https://github.com/voidbrain/bricks/pull/675) implemented · F-094-T08: [PR #716](https://github.com/voidbrain/bricks/pull/716) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-099"></a>[✨ F-099](#top)

**bx-step-card box: a fill the host chooses, and the hours, queue, runner, working and note marks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Demand: 𖣂 NERV:F-178-T15 (split from F-178-T07, part c; checked against 0.41.0 on 2026-12-27): the treemap's tiles as `bx-step-card` size box. The size is right since B-062-T01, but the box's fill is its own (14 % of the tone), and it draws no hours, queue, runner, working or note, so a host's tile would say less than before. Searched Bricks' records, steps and open PRs 2026-12-27: none covers it |
| **Reproduce** | A `bx-step-card` size box whose item has `meta` and `queue`: neither shows; no property sets its fill |
| **Check** | The host sets the box's fill with `--bx-sc-fill`; without it the box keeps the fill it has. The box shows meta, queue, runner, working and note in the host's words, each whole or not at all when the box is too small, never over the ID and title; the accessible name says them all, whatever fits. Failing tests first; every theme, axe, 320 px; catalogue, style guide and changelog in the same change |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-099-t01"></a>F-099-T01 — Fill and marks of the box size | — | 0 h | Completed | [PR #717](https://github.com/voidbrain/bricks/pull/717) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-099.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-099-T01: [PR #717](https://github.com/voidbrain/bricks/pull/717) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### <a id="f-100"></a>[✨ F-100](#top)

**bx-search-popover: a result drawn as a step card row**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Demand: 𖣂 NERV:F-178-T17 (split from F-178-T07, part e; checked against 0.41.0 on 2026-12-27): the search results draw every step through `bx-step-card` size row. `bx-search-popover` (F-035-T01) draws them with `bx-listbox` as plain text. Searched Bricks' records, steps and open PRs 2026-12-27: none covers it; marking the typed words in a card's title is F-017-T36 |
| **Reproduce** | A `bx-search-popover` with a step among its results: the option shows icon, ID and title as text, no state, category or hours |
| **Check** | A result with a step item is drawn as a `bx-step-card` row inside its option, with the typed words marked; a result without one stays as it is. No button stands inside an option: the card there is not interactive, and the keyboard, the click and the ARIA of the combobox do not change. Failing tests first; every theme, axe, 320 px; catalogue, style guide and changelog in the same change |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-100-t01"></a>F-100-T01 — Step results as bx-step-card rows | — | 0 h | Completed | [PR #717](https://github.com/voidbrain/bricks/pull/717) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-100.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-100-T01: [PR #717](https://github.com/voidbrain/bricks/pull/717) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### <a id="f-101"></a>[✨ F-101](#top)

**bx-card in plain flow for a page's own content; its head and title type as tokens**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Demand: 𖣂 NERV:F-178-T08: its 27 panels leave NERV's own frame for `bx-card` and must look as they do today. Five things of that frame `bx-card` cannot do: no line under the title, a title of weight 600, a body that lays its content out as a plain block (the card's body is a flex column with a gap, so margins add up and inline parts each take a row), no clipping (`overflow: hidden` cuts a focus ring at the edge and holds a sticky part inside the card), and a head whose parts sit on one baseline and whose meta may take the space left (the card's meta is a box of its own, centred). Searched Bricks' records, steps and open PRs 2026-12-27: none covers it |
| **Reproduce** | A `bx-card` with a heading in the Plain theme: a line under the title that has the border's colour and cannot go without the border; two paragraphs with margins in its body stand further apart than in a plain block; a sticky child does not stick to the page |
| **Check** | `--bx-card-header-line` sets the line under the title (`none` takes it away), `--bx-card-header-align` how the head's parts line up, `--bx-card-header-gap` the space under the head in plain flow (it folds with the first part's margin), `--bx-card-title-weight` and `--bx-card-title-line-height` the title's type; none is declared anywhere, so a card without them is as before in every theme. With `flow` the body is a plain block, the meta's parts stand in the head itself (one may take the space left) and nothing is clipped; with `fill` as well the card takes the height and its `bx-card-grow` part does its own scrolling. Failing tests first; every theme, axe, 320 px; catalogue, style guide and changelog in the same change |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-101-t01"></a>F-101-T01 — bx-card in plain flow for a page's own content; its head and title type as tokens | — | 0 h | Completed | [PR #729](https://github.com/voidbrain/bricks/pull/729) built; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-101.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-101-T01: [PR #729](https://github.com/voidbrain/bricks/pull/729) built; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### <a id="f-102"></a>[✨ F-102](#top)

**Level bars: a step's level as small bars on the step card, the batch band and the river's pool chips**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-102-T01 — Level bars: a step's level as small bars on the step card, the batch band and the river's pool chips (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Demand: 𖣂 NERV:F-185-T25: a step has a model tier (small, middle, strong), and the owner asked to see it as a level or an icon on every step card, chip and panel, with the batch's own on its head. `bx-step-card`, `bx-batch-band` and the river's pool chips have no place for a level, so NERV's River says it in words and its treemap tiles and pool chips do not show it. Searched Bricks' records, steps and open PRs 2026-12-28: none covers it; `bx-meter` and `bx-ring-meter` show a measured value, not a level of three |
| **Reproduce** | Give a step card, a batch or a pool step a level: there is no field for it and nothing is drawn |
| **Check** | `bx-level-bars` draws `level` (`BxLevel`: `value`, `max` 3 unless given, `label` in the host's words) as small rising bars, the first `value` filled and the rest outlined in the colour of the text around them, with the words for screen readers and on hover; `silent` leaves the words to the text beside it. `StepCardItem.level` shows it in the full, row, two-line, block and box sizes after the category icon and says it in the card's name (the bar size has no room and leaves it out); `BatchBandItem.level` is a line of its own under the head, bars and words, so the head's room stays as it is, and the zoomed-out band says it in its name; `RiverPoolStep.level` shows it on the pool's chip. Without a level nothing changes. Tokens only, no new one. Failing tests first; every theme, axe, 320 px; catalogue, style guide and changelog in the same change |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-102-t01"></a>F-102-T01 — Level bars: a step's level as small bars on the step card, the batch band and the river's pool chips | — | 0 h | 0 h | Implemented; verification pending | library | [PR #733](https://github.com/voidbrain/bricks/pull/733) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-102.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-102-T01: [PR #733](https://github.com/voidbrain/bricks/pull/733) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="f-105"></a>[✨ F-105](#top)

**Places for a status and controls in bx-app-header**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-105-T01 — Places for a status and controls in bx-app-header (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 𖣂 NERV has three headers of its own beside `bx-app-header`, which holds only a brand and links. NERV's owner, 2026-12-29: "dont duplicate things, use bricks, dont repeat". Its header also says whether NERV is connected and holds usage rings, buttons, a menu and a clock. |
| **Reproduce** | Put content inside `bx-app-header`: it does not show. |
| **Check** | Content marked `bxAppHeaderStatus` shows after the brand, other content after the links, all inside the banner. A header without content looks as before. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-105-t01"></a>F-105-T01 — Places for a status and controls in bx-app-header | 1 h | 0 h | 0 h | Implemented; verification pending | library | [PR #768](https://github.com/voidbrain/bricks/pull/768) built |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-105.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-105-T01: [PR #768](https://github.com/voidbrain/bricks/pull/768) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="b-049"></a>[🐞 B-049](#top)

**bx-river lines cross cards, chips and the column beside the river, and share paths**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: B-049-T01 — Route bx-river's lines in the gutters, never over a card or chip, inside the river, one track per line (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-12, two River screenshots after NERV#1535 and NERV#1539 (🧱 Bricks 0.25.0/0.26.0, B-040 closed): lines cross the batch cards and the pool's step chips, run over the column beside the river (NERV's plan column and batch panel) and over their titles, and stack in bundles at the batch rows. The owner's rule (2026-12-11): lines run in the gaps between cards, never over text, no two lines sharing a path. The routing is bx-river's (routeLines), so NERV cannot fix it (𖣂 NERV:B-343-T01). |
| **Reproduce** | bx-river with two queues of four batches (bands showing their steps as cards, the stacked look), the pool below with chips that depend on band steps, at 1440 px, the host's column beside it |
| **Check** | A spec committed failing first: no line segment crosses a band, a step card or a pool chip box; every segment stays inside the river's box; two lines never share a segment (each offset in its gutter); axe; 320 px |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-049-t01"></a>B-049-T01 — Route bx-river's lines in the gutters, never over a card or chip, inside the river, one track per line | — | 0 h | 3 h | Implemented; verification pending | library | [PR #282](https://github.com/voidbrain/bricks/pull/282) recorded by 𖣂 NERV Queue A batch 40; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-049.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-049-T01: [PR #282](https://github.com/voidbrain/bricks/pull/282) recorded by 𖣂 NERV Queue A batch 40; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="b-076"></a>[🐞 B-076](#top)

**bx-river-pool draws a collapsed group's milestones and cuts long time labels**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-076-T01 — bx-river-pool draws a collapsed group's milestones and cuts long time labels (Planned).

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-435-T03 (NERV#1879, 2026-12-17; owner: 'why minimized days still show tasks?', 'word cut out'): a collapsed group still shows its milestone rows, and the time column is a fixed 6rem (the line at 6.5rem), so 'tomorrow ~02:05' loses its start. NERV works around both (openMilestones; a wrapped label) until this lands. |
| **Reproduce** | bx-river-pool with a collapsed group that has milestones, and a time label longer than 6rem (en 'tomorrow ~23:00 ▾', it 'la prossima settimana ▸'). |
| **Check** | A failing spec first: a collapsed group draws no milestone row; the time column and its line size to the longest label, uncut, en and it, at 390 and 1440 px |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-076-t01"></a>B-076-T01 — bx-river-pool draws a collapsed group's milestones and cuts long time labels | — | 0 h | 1.5 h | Planned | library | [PR #470](https://github.com/voidbrain/bricks/pull/470) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-076.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-076-T01: [PR #470](https://github.com/voidbrain/bricks/pull/470) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### <a id="f-006"></a>[✨ F-006](#top)

**NERV adoption: what bricks ships for NERV**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 1.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-006-T27 — Compact bx-card that stretches to its row, and a 44 px bx-button for touch (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV is the first consumer: its genUI surfaces (F-002 ported them) and its Angular dashboard migration (NERV F-130). This record owns only bricks' side: the pieces NERV needs, released with a migration note. The switch itself is NERV's own record. |
| **Reproduce** | NERV renders its own surfaces (web/src/status-card.ts) and dashboard palette. |
| **Check** | An inventory of what NERV uses (tokens, palette combinations, components, surfaces) against bricks; the gaps NERV needs first planned as component steps; NERV's theme variants (light mode, five accents) available if the inventory confirms them; a migration note (token map, `rejected` instead of the global rejection log, fallback text inputs) in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-006-t27"></a>F-006-T27 — Compact bx-card that stretches to its row, and a 44 px bx-button for touch | 1 h | 0 h | 1 h | Implemented; verification pending | — | — | adoption | [PR #616](https://github.com/voidbrain/bricks/pull/616) recorded; [PR #628](https://github.com/voidbrain/bricks/pull/628) built; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟢 Small | <a id="f-006-t29"></a>F-006-T29 — bx-file-tree: ask for a menu on a row, by right-click and by keyboard | — | 0 h | 0 h | Implemented; verification pending | — | [F-006-T33](#f-006-t33) | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #691](https://github.com/voidbrain/bricks/pull/691) opened by NERV; [PR #792](https://github.com/voidbrain/bricks/pull/792) opened by NERV from coding/f-006-t29-d736e021 |
| 🟢 Small | <a id="f-006-t30"></a>F-006-T30 — bx-code-view: open at a line, the line in view and marked | — | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #728](https://github.com/voidbrain/bricks/pull/728) built |
| 🟢 Small | <a id="f-006-t31"></a>F-006-T31 — bx-git-graph: ask for a menu on a commit, by right-click and by keyboard, and mark a second commit | — | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #736](https://github.com/voidbrain/bricks/pull/736) opened by NERV from coding/f-006-t31-129f9086 |
| 🟢 Small | <a id="f-006-t32"></a>F-006-T32 — bx-disclosure: a host can give the open row its own ground and padding | — | 0 h | 0.25 h | Implemented; verification pending | — | — | library | [PR #646](https://github.com/voidbrain/bricks/pull/646) recorded; [PR #740](https://github.com/voidbrain/bricks/pull/740) opened by NERV from coding/f-006-t32-eec7553c |
| 🟢 Small | <a id="f-006-t33"></a>F-006-T33 — bx-file-tree: a row that can be dragged out of the tree | — | 0 h | 0 h | Implemented; verification pending | [F-006-T29](#f-006-t29) | — | library | [PR #721](https://github.com/voidbrain/bricks/pull/721) recorded |
| 🟢 Small | <a id="f-006-t34"></a>F-006-T34 — bx-schema-diagram: a database's tables and their foreign keys, drawn | — | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #723](https://github.com/voidbrain/bricks/pull/723) recorded |
| 🟢 Small | <a id="f-006-t35"></a>F-006-T35 — bx-button: its key and its description, said on the inner button | — | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #731](https://github.com/voidbrain/bricks/pull/731) built |
| 🟡 Medium | **Total** | 39.5 h (19 of 35 steps) | 0 h (0 of 35 steps recorded) | 1.25 h | 27 of 35 completed | | | | |

<details><summary>Done steps (27)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-006-t01"></a>F-006-T01 — Inventory NERV's UI against bricks | 2 h | 0 h | Completed | [PR #13](https://github.com/voidbrain/bricks/pull/13) NERV UI inventory against bricks 0.3.0, recorded in F-006 (feeds nerv:F-130) |
| — | <a id="f-006-t02"></a>F-006-T02 — Eva light mode and the five accents as theme variants | 5 h | 0 h | Completed | [PR #20](https://github.com/voidbrain/bricks/pull/20) theme simple, data-bx-mode and data-bx-accent (20 combinations), catalogue switcher |
| — | <a id="f-006-t03"></a>F-006-T03 — Migration note for NERV and the release that carries it | 2 h | 0 h | Completed | [PR #192](https://github.com/voidbrain/bricks/pull/192) |
| — | <a id="f-006-t04"></a>F-006-T04 — Card header and stat tile | 2.5 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #16](https://github.com/voidbrain/bricks/pull/16) bx-card header (heading, meta slot, eva bar and glow tokens) and bx-stat |
| — | <a id="f-006-t05"></a>F-006-T05 — Compact button, outlined badge, meter, disclosure, inline alert, sr-only and phone columns | 3 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #17](https://github.com/voidbrain/bricks/pull/17) compact button, outlined/dashed badge, meter, disclosure, inline alert, bx-sr-only, bx-columns-phone |
| — | <a id="f-006-t06"></a>F-006-T06 — Timeline and avatar with stack | 2 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #18](https://github.com/voidbrain/bricks/pull/18) bx-timeline, bx-timeline-item, bx-avatar, bx-avatar-stack |
| — | <a id="f-006-t07"></a>F-006-T07 — Message log, composer and listbox menu | 2 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #19](https://github.com/voidbrain/bricks/pull/19) bx-message-log, bx-message, bx-composer, bx-listbox (slash-command combobox) |
| — | <a id="f-006-t08"></a>F-006-T08 — Brand and series colour tokens | 1 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #21](https://github.com/voidbrain/bricks/pull/21) --bx-brand-&#42; and --bx-series-&#42; semantic tokens |
| — | <a id="f-006-t09"></a>F-006-T09 — Chat element: bx-chat inline, and a floating button that opens it as a popover | 3.5 h | 0 h | Completed | [PR #94](https://github.com/voidbrain/bricks/pull/94) recorded; [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #225](https://github.com/voidbrain/bricks/pull/225) batch 11; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-006-t10"></a>F-006-T10 — bx-file-tree: a folder tree with lazy folders | 2 h | 0 h | Completed | [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #197](https://github.com/voidbrain/bricks/pull/197) |
| — | <a id="f-006-t11"></a>F-006-T11 — bx-code-view: highlighted code and diffs, editable on request | 2 h | 0 h | Completed | [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #531](https://github.com/voidbrain/bricks/pull/531) owner answer recorded; [PR #535](https://github.com/voidbrain/bricks/pull/535) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-006-t12"></a>F-006-T12 — bx-git-graph: commits in lanes with branch chips | 2 h | 0 h | Completed | [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-006-t13"></a>F-006-T13 — bx-button takes aria-expanded and aria-controls for buttons that show or hide a panel | 1 h | 0 h | Completed | [PR #195](https://github.com/voidbrain/bricks/pull/195) |
| — | <a id="f-006-t14"></a>F-006-T14 — Icon buttons and icon toggles with a name on hover, and the Workshop toolbar icons | 2.5 h | 0 h | Completed | [PR #125](https://github.com/voidbrain/bricks/pull/125) failing tests first (8fc84b8), then bx-icon-button and the Workshop icons |
| — | <a id="f-006-t15"></a>F-006-T15 — bx-data-table: header hints, icon and mark cells, link and action cells, a row panel in place | 4 h | 0 h | Completed | [PR #146](https://github.com/voidbrain/bricks/pull/146) implemented |
| — | <a id="f-006-t16"></a>F-006-T16 — bx-data-table: an icon cell in the first column opens the row panel | 1 h | 0 h | Completed | [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #193](https://github.com/voidbrain/bricks/pull/193) |
| — | <a id="f-006-t17"></a>F-006-T17 — Icons for each step category | 0 h | 0 h | Completed | [PR #171](https://github.com/voidbrain/bricks/pull/171); [PR #174](https://github.com/voidbrain/bricks/pull/174) |
| — | <a id="f-006-t18"></a>F-006-T18 — bx-step-card shows a step's category icon | 1 h | 0 h | Completed | [PR #180](https://github.com/voidbrain/bricks/pull/180); [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-006-t19"></a>F-006-T19 — bx-card fill: the card takes its parent's height and its body scrolls or hands the height to one child | — | 0 h | Completed | [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-006-t20"></a>F-006-T20 — bx-combobox: an option is active as soon as the list opens | — | 0 h | Completed | [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-006-t21"></a>F-006-T21 — bx-dialog: a non-modal side sheet for a detail panel beside the content | — | 0 h | Completed | [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep |
| — | <a id="f-006-t22"></a>F-006-T22 — bx-toolbar: a ⋯ overflow that holds the controls a narrow row cannot fit | — | 0 h | Completed | [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-006-t23"></a>F-006-T23 — bx-stat tone input and action slot | — | 0 h | Completed | [PR #340](https://github.com/voidbrain/bricks/pull/340) recorded; [PR #346](https://github.com/voidbrain/bricks/pull/346) implemented |
| — | <a id="f-006-t24"></a>F-006-T24 — bx-chat-popover keeps clear of the page's own bottom panel | — | 0 h | Completed | [PR #360](https://github.com/voidbrain/bricks/pull/360) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-006-t25"></a>F-006-T25 — bx-icon-button: a tap opens and closes its tooltip on touch devices | — | 0 h | Completed | [PR #374](https://github.com/voidbrain/bricks/pull/374) recorded; [PR #458](https://github.com/voidbrain/bricks/pull/458) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-006-t26"></a>F-006-T26 — bx-dialog: the side sheet tells its host its width | — | 0 h | Completed | [PR #449](https://github.com/voidbrain/bricks/pull/449) PR (queue QB); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-006-t28"></a>F-006-T28 — A busy state for bx-button, bx-icon-button and a bx-menu item | — | 0 h | Completed | [PR #622](https://github.com/voidbrain/bricks/pull/622) recorded; [PR #692](https://github.com/voidbrain/bricks/pull/692) opened by NERV; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-006.md) · [Notes](work/notes/F-006/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #13](https://github.com/voidbrain/bricks/pull/13) NERV UI inventory against bricks 0.3.0, recorded in F-006 (feeds nerv:F-130) · F-006-T02: [PR #20](https://github.com/voidbrain/bricks/pull/20) theme simple, data-bx-mode and data-bx-accent (20 combinations), catalogue switcher · F-006-T03: [PR #192](https://github.com/voidbrain/bricks/pull/192) · F-006-T04: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #16](https://github.com/voidbrain/bricks/pull/16) bx-card header (heading, meta slot, eva bar and glow tokens) and bx-stat · F-006-T05: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #17](https://github.com/voidbrain/bricks/pull/17) compact button, outlined/dashed badge, meter, disclosure, inline alert, bx-sr-only, bx-columns-phone · F-006-T06: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #18](https://github.com/voidbrain/bricks/pull/18) bx-timeline, bx-timeline-item, bx-avatar, bx-avatar-stack · F-006-T07: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #19](https://github.com/voidbrain/bricks/pull/19) bx-message-log, bx-message, bx-composer, bx-listbox (slash-command combobox) · F-006-T08: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #21](https://github.com/voidbrain/bricks/pull/21) --bx-brand-&#42; and --bx-series-&#42; semantic tokens · F-006-T09: [PR #94](https://github.com/voidbrain/bricks/pull/94) recorded; [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #225](https://github.com/voidbrain/bricks/pull/225) batch 11; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T10: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #197](https://github.com/voidbrain/bricks/pull/197) · F-006-T11: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #531](https://github.com/voidbrain/bricks/pull/531) owner answer recorded; [PR #535](https://github.com/voidbrain/bricks/pull/535) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-006-T12: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-006-T13: [PR #195](https://github.com/voidbrain/bricks/pull/195) · F-006-T14: [PR #125](https://github.com/voidbrain/bricks/pull/125) failing tests first (8fc84b8), then bx-icon-button and the Workshop icons · F-006-T15: [PR #146](https://github.com/voidbrain/bricks/pull/146) implemented · F-006-T16: [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #193](https://github.com/voidbrain/bricks/pull/193) · F-006-T17: [PR #171](https://github.com/voidbrain/bricks/pull/171); [PR #174](https://github.com/voidbrain/bricks/pull/174) · F-006-T18: [PR #180](https://github.com/voidbrain/bricks/pull/180); [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T19: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T20: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T21: [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep · F-006-T22: [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-006-T23: [PR #340](https://github.com/voidbrain/bricks/pull/340) recorded; [PR #346](https://github.com/voidbrain/bricks/pull/346) implemented · F-006-T24: [PR #360](https://github.com/voidbrain/bricks/pull/360) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-006-T25: [PR #374](https://github.com/voidbrain/bricks/pull/374) recorded; [PR #458](https://github.com/voidbrain/bricks/pull/458) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-006-T26: [PR #449](https://github.com/voidbrain/bricks/pull/449) PR (queue QB); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-006-T27: [PR #616](https://github.com/voidbrain/bricks/pull/616) recorded; [PR #628](https://github.com/voidbrain/bricks/pull/628) built; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-006-T28: [PR #622](https://github.com/voidbrain/bricks/pull/622) recorded; [PR #692](https://github.com/voidbrain/bricks/pull/692) opened by NERV; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed · F-006-T29: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #691](https://github.com/voidbrain/bricks/pull/691) opened by NERV; [PR #792](https://github.com/voidbrain/bricks/pull/792) opened by NERV from coding/f-006-t29-d736e021 · F-006-T30: [PR #728](https://github.com/voidbrain/bricks/pull/728) built · F-006-T31: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #736](https://github.com/voidbrain/bricks/pull/736) opened by NERV from coding/f-006-t31-129f9086 · F-006-T32: [PR #646](https://github.com/voidbrain/bricks/pull/646) recorded; [PR #740](https://github.com/voidbrain/bricks/pull/740) opened by NERV from coding/f-006-t32-eec7553c · F-006-T33: [PR #721](https://github.com/voidbrain/bricks/pull/721) recorded · F-006-T34: [PR #723](https://github.com/voidbrain/bricks/pull/723) recorded · F-006-T35: [PR #731](https://github.com/voidbrain/bricks/pull/731) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-040"></a>[✨ F-040](#top)

**Reconcile Bricks with project-harness v12.4.0, and bring the backlog ledger up to main**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-040-T02 — Bring the backlog ledger up to main: every merged PR named (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-D): `check:freshness` says Bricks sits on template v10.27.0 while v12.4.0 is out (34 copied or adapted files flagged, AGENTS.md and BACKLOG-RULES.md among them), and the ledger is behind main by 141 merged PRs (#208 back). The open code-scanning alert #1 (js/regex-injection, `tools/work-usage.mjs:975`, a copied tool) is the template's 🦺 project-harness:B-142, so it closes with the copied fix. Bricks has no `new.mjs` yet: records are written by hand. |
| **Reproduce** | `npm run check:freshness` in Bricks. |
| **Check** | `F-040-T01`: copied files match v12.4.0, adapted files reconciled by hand from the template diff, `.harness.json` names v12.4.0, `check:freshness` lists no template drift. `F-040-T02`: the ledger names every merged PR (`npm run reconcile:draft`), `check:freshness` reports no merged PR missing. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-040-t02"></a>F-040-T02 — Bring the backlog ledger up to main: every merged PR named | 1 h | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #762](https://github.com/voidbrain/bricks/pull/762) opened by NERV from coding/f-040-t02-201d5c81 |
| 🟢 Small | <a id="f-040-t03"></a>F-040-T03 — Close the finished records | — | 0 h | 1 h | Planned | maintenance | — |
| 🟡 Medium | **Total** | 4 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 1.25 h | 1 of 3 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-040-t01"></a>F-040-T01 — The UI baseline (project-harness F-139-T04) once a harness release carries it | 3 h | 0 h | Completed | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #217](https://github.com/voidbrain/bricks/pull/217) recorded; [PR #322](https://github.com/voidbrain/bricks/pull/322) 2026-12-13 gap review proposals 4; [PR #637](https://github.com/voidbrain/bricks/pull/637) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-040.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-040-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #217](https://github.com/voidbrain/bricks/pull/217) recorded; [PR #322](https://github.com/voidbrain/bricks/pull/322) 2026-12-13 gap review proposals 4; [PR #637](https://github.com/voidbrain/bricks/pull/637) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · F-040-T02: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #762](https://github.com/voidbrain/bricks/pull/762) opened by NERV from coding/f-040-t02-201d5c81. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="f-050"></a>[✨ F-050](#top)

**bx-trace: a run's steps as a tree and a waterfall**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-050-T01 — bx-trace: nested steps on a time axis, with model, tokens and duration, built from the Clay draft (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS: "Their trace view ... a draft before? ... using Clay?". NERV will show each coding job and Misato turn as a trace (nerv:F-211): nested steps on a time axis with model, tokens and duration. Bricks has no part for it; the view is drafted in 🗿 Clay first (clay:F-006). |
| **Reproduce** | catalogue: no trace part. |
| **Check** | F-050-T01: a spec committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-050-t01"></a>F-050-T01 — bx-trace: nested steps on a time axis, with model, tokens and duration, built from the Clay draft | 2 h | 0 h | 2 h | Planned | library | [PR #274](https://github.com/voidbrain/bricks/pull/274) recorded |
| 🟡 Medium | **Total** | 2 h | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-050.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-050-T01: [PR #274](https://github.com/voidbrain/bricks/pull/274) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="f-095"></a>[✨ F-095](#top)

**bx-window-layout: snap lines while dragging, and a place in the title bar**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-095-T03 — bx-window-layout: a window maximizes, and minimizes to a small bar (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-22, from the drawing of 𖣂 NERV's Coding page (NERV:F-174): `bx-window-layout` (F-037-T02) snaps within 12 px, but nothing shows where; and its title bar takes only text (`bxWindowTitle`), so an agent's state, its last message and a close button have no place there. |
| **Reproduce** | Read `projects/bricks/components/window-layout.ts` on main 8c2d2744; or drag a window in the catalogue's Window layout. |
| **Check** | Every step's acceptance; NERV's Coding page beside the owner's pictures. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-095-t03"></a>F-095-T03 — bx-window-layout: a window maximizes, and minimizes to a small bar | — | 0 h | 2 h | Implemented; verification pending | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #654](https://github.com/voidbrain/bricks/pull/654) recorded; [PR #655](https://github.com/voidbrain/bricks/pull/655) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 8 steps recorded) | 2 h | 7 of 8 completed | | |

<details><summary>Done steps (7)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-095-t01"></a>F-095-T01 — bx-window-layout: snap lines while dragging | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded |
| — | <a id="f-095-t02"></a>F-095-T02 — bx-window-layout: a place at the end of the title bar for state and close | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded |
| — | <a id="f-095-t04"></a>F-095-T04 — bx-window-layout: the active window is clearly marked | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded |
| — | <a id="f-095-t05"></a>F-095-T05 — On a phone the window tabs are one line that scrolls | — | 0 h | Completed | [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded |
| — | <a id="f-095-t06"></a>F-095-T06 — The page can bring a window to the front | — | 0 h | Completed | [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded |
| — | <a id="f-095-t07"></a>F-095-T07 — A window layout can lie over a page that stays usable where no window stands | — | 0 h | Completed | [PR #684](https://github.com/voidbrain/bricks/pull/684) implemented |
| — | <a id="f-095-t08"></a>F-095-T08 — An outlined badge reads well on the active window's title bar in light mode | — | 0 h | Completed | [PR #724](https://github.com/voidbrain/bricks/pull/724) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-095.md) · [Notes](work/notes/F-095/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-095-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T02: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T03: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #654](https://github.com/voidbrain/bricks/pull/654) recorded; [PR #655](https://github.com/voidbrain/bricks/pull/655) recorded · F-095-T04: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T05: [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T06: [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T07: [PR #684](https://github.com/voidbrain/bricks/pull/684) implemented · F-095-T08: [PR #724](https://github.com/voidbrain/bricks/pull/724) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-084"></a>[🐞 B-084](#top)

**Browser catalogue shards time out under load: 9 different tests failed across 4 PRs on 2026-12-18**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 5.75 h | — | — | 🤖 | — | — |

💻 **→** Next: B-084-T04 — Measure the catalogue shard CI median from a CI report and count ten train runs within budget (Planned).

| | |
|---|---|
| **Issue** | Lander run 2026-12-18 (after train #513): #512 (F-033-T23 planner, F-073-T01 landings), #505 (F-053-T01 blueprint theme), #507 (F-023-T01 column charts), #511 (F-017-T29 edge tones x4) failed their browser shards with timeouts (Test timeout of 120000ms at frame.evaluate; getComputedStyle on a missing element) while their shards ran 18-27 min. Same pattern as B-069 and B-070 (axe calls time out in merge trains), now across many tests, so the cause is shared load, not one test. |
| **Reproduce** | Land four or more Bricks PRs in one lander run: browser shards run 18-27 min and different catalogue tests time out each run. |
| **Check** | One measured cause (runner CPU, shard size, axe per theme, Angular build per shard) and a change that keeps every catalogue shard under its budget in ten consecutive train runs; no test timeout raised without the cause; B-069 and B-070 closed or folded in. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-084-t04"></a>B-084-T04 — Measure the catalogue shard CI median from a CI report and count ten train runs within budget | — | 0 h | 0.5 h | Planned | maintenance | [PR #597](https://github.com/voidbrain/bricks/pull/597) recorded |
| 🟢 Small | <a id="b-084-t08"></a>B-084-T08 — Component PRs run the browser tests of what they change and of what uses it, through the shared planner | — | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #763](https://github.com/voidbrain/bricks/pull/763) opened by NERV from coding/b-084-t08-e0b0b500 |
| 🟡 Medium | <a id="b-084-t09"></a>B-084-T09 — Drop the repeated theme checks listed in B-084-T06, nothing more | — | 0 h | 1.5 h | Implemented; verification pending | maintenance | [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #609](https://github.com/voidbrain/bricks/pull/609) built it, merged 2026-12-22; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded |
| 🟢 Small | <a id="b-084-t10"></a>B-084-T10 — Deal the catalogue's browser tests in turn over the seven shards | — | 0 h | 1 h | Implemented; verification pending | maintenance | [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #610](https://github.com/voidbrain/bricks/pull/610) built it, merged 2026-12-22; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded |
| 🟡 Medium | <a id="b-084-t19"></a>B-084-T19 — No browser test waits on the whole catalogue page for something that appears later | — | 0 h | 1.5 h | Implemented; verification pending | library | [PR #710](https://github.com/voidbrain/bricks/pull/710) recorded |
| 🟢 Small | <a id="b-084-t26"></a>B-084-T26 — Compare a test's time with a week of its own times | — | 0 h | 1 h | Planned | library | [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded |
| 🟢 Small | <a id="b-084-t29"></a>B-084-T29 — The browser tests of one component open that component's samples alone; the other spec files take half the time | 1 h | 0 h | 0 h | Implemented; verification pending | maintenance | [PR #706](https://github.com/voidbrain/bricks/pull/706) recorded |
| 🔴 Large | **Total** | 1 h (1 of 30 steps) | 0 h (0 of 30 steps recorded) | 5.75 h | 23 of 30 completed | | |

<details><summary>Done steps (23)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-084-t01"></a>B-084-T01 — Measure the catalogue shards' time per test and find what grew; propose the fix | — | 0 h | Completed | [PR #516](https://github.com/voidbrain/bricks/pull/516) recorded; [PR #518](https://github.com/voidbrain/bricks/pull/518) axe batched in the calendar tests; cause measured; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="b-084-t02"></a>B-084-T02 — Catalogue loads one theme per test: ?theme= renders only that section; per-theme tests and the axe batches use it | — | 0 h | Completed | [PR #518](https://github.com/voidbrain/bricks/pull/518) ?theme= in the catalogue; 517 of 644 catalogue tests open one theme; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 |
| — | <a id="b-084-t03"></a>B-084-T03 — Close the review notes of #518: a guard for @one-theme tests, the variant overflow check, the swipe axe message, the median | — | 0 h | Completed | [PR #520](https://github.com/voidbrain/bricks/pull/520) recorded; [PR #524](https://github.com/voidbrain/bricks/pull/524) items 1-3; item 4 (CI median) open; [PR #551](https://github.com/voidbrain/bricks/pull/551) derived closing 2026-12-20 |
| — | <a id="b-084-t05"></a>B-084-T05 — F-051-T01's bx-toolbar browser test opens one theme per page | — | 0 h | Completed | [PR #599](https://github.com/voidbrain/bricks/pull/599) recorded; [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="b-084-t06"></a>B-084-T06 — 🤔 Owner decision: run fewer browser tests per PR (by what changed), drop repeated theme checks, deal the shards evenly | — | 0 h | Completed | [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #644](https://github.com/voidbrain/bricks/pull/644) decision recorded |
| — | <a id="b-084-t07"></a>B-084-T07 — Records and docs PRs run no browser job; main skips a tree its train or PR passed in full; trains run everything | — | 0 h | Completed | [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t11"></a>B-084-T11 — F-033-T08's river flow browser test opens one theme per page | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="b-084-t12"></a>B-084-T12 — The accessibility test of the page around the theme sections runs in two parts | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="b-084-t13"></a>B-084-T13 — The table's group row browser tests open one theme per page | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="b-084-t14"></a>B-084-T14 — The batch band and river Next band browser tests open one theme per page | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t15"></a>B-084-T15 — The river queue status browser test runs one width per page | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t16"></a>B-084-T16 — The board route unit tests have room under coverage | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t17"></a>B-084-T17 — The browser tests over half their limit open one theme per page | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t18"></a>B-084-T18 — CI says when a browser or unit test takes more than half its limit | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded |
| — | <a id="b-084-t20"></a>B-084-T20 — A spec file on fake time gives the next one its frames back | — | 0 h | Completed | [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t21"></a>B-084-T21 — The treemap size test opens one theme and reads both sizes at once | — | 0 h | Completed | [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t22"></a>B-084-T22 — No browser test goes through the themes on the whole catalogue page | — | 0 h | Completed | [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t23"></a>B-084-T23 — A theme loop in a helper that a test calls is refused too | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t24"></a>B-084-T24 — The theme-loop check follows helpers of other files | — | 0 h | Completed | [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded; [PR #698](https://github.com/voidbrain/bricks/pull/698) opened by NERV; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |
| — | <a id="b-084-t25"></a>B-084-T25 — The browser tests at 45 to 67 s open one theme per page | — | 0 h | Completed | [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |
| — | <a id="b-084-t27"></a>B-084-T27 — The WebKit tests run in a browser job of their own | — | 0 h | Completed | [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded |
| — | <a id="b-084-t28"></a>B-084-T28 — A records PR lands in the code train that is ready with it | — | 0 h | Completed | [PR #705](https://github.com/voidbrain/bricks/pull/705) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |
| — | <a id="b-084-t30"></a>B-084-T30 — The catalogue's own browser tests open one section alone where they check one component | — | 0 h | Completed | [PR #706](https://github.com/voidbrain/bricks/pull/706) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-084.md) · [Notes](work/notes/B-084/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-084-T01: [PR #516](https://github.com/voidbrain/bricks/pull/516) recorded; [PR #518](https://github.com/voidbrain/bricks/pull/518) axe batched in the calendar tests; cause measured; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · B-084-T02: [PR #518](https://github.com/voidbrain/bricks/pull/518) ?theme= in the catalogue; 517 of 644 catalogue tests open one theme; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 · B-084-T03: [PR #520](https://github.com/voidbrain/bricks/pull/520) recorded; [PR #524](https://github.com/voidbrain/bricks/pull/524) items 1-3; item 4 (CI median) open; [PR #551](https://github.com/voidbrain/bricks/pull/551) derived closing 2026-12-20 · B-084-T04: [PR #597](https://github.com/voidbrain/bricks/pull/597) recorded · B-084-T05: [PR #599](https://github.com/voidbrain/bricks/pull/599) recorded; [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · B-084-T06: [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #644](https://github.com/voidbrain/bricks/pull/644) decision recorded · B-084-T07: [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T08: [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #763](https://github.com/voidbrain/bricks/pull/763) opened by NERV from coding/b-084-t08-e0b0b500 · B-084-T09: [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #609](https://github.com/voidbrain/bricks/pull/609) built it, merged 2026-12-22; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded · B-084-T10: [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #610](https://github.com/voidbrain/bricks/pull/610) built it, merged 2026-12-22; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded · B-084-T11: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · B-084-T12: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · B-084-T13: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · B-084-T14: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T15: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T16: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T17: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T18: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded · B-084-T19: [PR #710](https://github.com/voidbrain/bricks/pull/710) recorded · B-084-T20: [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T21: [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T22: [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T23: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T24: [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded; [PR #698](https://github.com/voidbrain/bricks/pull/698) opened by NERV; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 · B-084-T25: [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 · B-084-T26: [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded · B-084-T27: [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded · B-084-T28: [PR #705](https://github.com/voidbrain/bricks/pull/705) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 · B-084-T29: [PR #706](https://github.com/voidbrain/bricks/pull/706) recorded · B-084-T30: [PR #706](https://github.com/voidbrain/bricks/pull/706) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="f-090"></a>[✨ F-090](#top)

**Wiring board: fits a phone and its drawing, draws wire kinds with a legend, and picks a wire in its own lane**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 7 h | — | — | 🤖 | — | — |

💻 **→** Next: F-090-T01 — Wiring board: names above the parts, a board that fits the phone and its drawing's height, a heading level, and page scrolling by finger (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The owner approved the 🏗️ Blueprints wiring and top view drawing on 2026-12-22 (chat, "yes", passed on by the coordinating session): blueprints:F-005-T02 shows a build's wiring read-only at 1440 and 390 px. bx-wiring-board cannot draw it yet: a part's name sits in the middle of its box among the pads, the board has one fixed height, its title is always an h3, a finger on it cannot scroll the page, every wire looks the same, and wires run over each other with no way to pick one. Searched first: F-043-T03 (pads and wires, closed) and F-043-T04 (a tone for a damaged part, pad or wire, planned) do not cover it. |
| **Reproduce** | In the catalogue, give bx-wiring-board a read-only board with a dozen parts and forty wires at 390 px: names cover pads, the drawing is shrunk or cut in a fixed frame, the page does not scroll from it, and no wire can be told from its neighbour. |
| **Check** | Beside the approved drawing (F-005-T02 of Blueprints; the approved drawing is wiring-and-top-view-1440-drawing.png, -1440-drawing-dark.png, -1440-drawing-wire-picked.png, -390-drawing.png and -390-drawing-wire-picked.png (invented toy build), kept in voidbrain/Blueprints docs/design/wiring/ with their page.json sources), the catalogue's invented sample matches at 1440 and 390 px in light and dark; F-090-T01 to F-090-T03 each with unit tests, a browser test with axe, a catalogue sample, the style guide line and a changelog fragment, in a released version; an editable board keeps working as today. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-090-t01"></a>F-090-T01 — Wiring board: names above the parts, a board that fits the phone and its drawing's height, a heading level, and page scrolling by finger | — | 0 h | 2 h | Implemented; verification pending | — | [F-090-T02](#f-090-t02) | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #777](https://github.com/voidbrain/bricks/pull/777) opened by NERV from coding/f-090-t01-ed41619f |
| 🟡 Medium | <a id="f-090-t02"></a>F-090-T02 — Wiring board: a kind per wire, drawn with its own colour and line, and a legend in words | — | 0 h | 1.5 h | Implemented; verification pending | [F-090-T01](#f-090-t01) | [F-090-T03](#f-090-t03) | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #779](https://github.com/voidbrain/bricks/pull/779) opened by NERV from coding/f-090-t02-1fa7e657 |
| 🟡 Medium | <a id="f-090-t03"></a>F-090-T03 — Wiring board: each wire in its own lane, and a wire picked and named in words, also read-only | — | 0 h | 2.5 h | Implemented; verification pending | [F-090-T02](#f-090-t02) | [F-090-T04](#f-090-t04) | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded |
| 🟢 Small | <a id="f-090-t04"></a>F-090-T04 — Wiring board: arrow-key moves stay quick on a large board, and a shared pad goes from wire to wire | — | 0 h | 1 h | Ready | [F-090-T03](#f-090-t03) | — | library | — |
| 🔴 Large | **Total** | — | 0 h (0 of 4 steps recorded) | 7 h | 0 of 4 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-090.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-090-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #777](https://github.com/voidbrain/bricks/pull/777) opened by NERV from coding/f-090-t01-ed41619f · F-090-T02: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #779](https://github.com/voidbrain/bricks/pull/779) opened by NERV from coding/f-090-t02-1fa7e657 · F-090-T03: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-033"></a>[✨ F-033](#top)

**The batch river: bx-batch-band and bx-river**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟣 Very large | 59 h | [B-096-T01](#b-096-t01), [F-098-T01](#f-098-t01) | — | 🤖 | — | — |

💻 **→** Next: F-033-T07 — bx-river: a Landing zone with trains and their PR cells, and the past grouped by train with day lines (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-08: the owner chose layout A, the vertical river, for NERV's batch river page (NERV F-181-T04; NERV `docs/design/batch-river.md`). It needs two components Bricks does not have. Bricks first: they are built here, then NERV F-181-T03 uses them. |
| **Reproduce** | NERV `docs/design/batch-river.md`, "Bricks components needed": bricks has no batch band and no river. |
| **Check** | `F-033-T01` bx-batch-band and `F-033-T02` bx-river, each with a catalogue entry, unit and browser tests, axe in every theme; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-033-t07"></a>F-033-T07 — bx-river: a Landing zone with trains and their PR cells, and the past grouped by train with day lines | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | — | library | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #796](https://github.com/voidbrain/bricks/pull/796) opened by NERV from coding/f-033-t07-35c03b21 |
| 🟡 Medium | <a id="f-033-t08"></a>F-033-T08 — bx-river: the future below the queues, unassigned steps under estimate labels with project icons, expanding groups and milestones; the future day strips go | 3.5 h | 0 h | 3.5 h | Implemented; verification pending | — | [F-033-T05](#f-033-t05) | library | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-033-t05"></a>F-033-T05 — bx-river: dependency lines without a selection, and an outside column where lines to unqueued steps end | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | [F-033-T08](#f-033-t08) | — | library | [PR #212](https://github.com/voidbrain/bricks/pull/212) recorded; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-033-t09"></a>F-033-T09 — bx-batch-band: one icon per step, a dashed look for queued bands, and a stacked look with full step cards | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | [F-033-T11](#f-033-t11) | library | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #788](https://github.com/voidbrain/bricks/pull/788) opened by NERV from coding/f-033-t09-88ad7576 |
| 🟡 Medium | <a id="f-033-t11"></a>F-033-T11 — bx-river: narrower queue columns, a later queue's dashed head, Stack per queue and for all, the zoom as a named select and a Now button | 3 h | 0 h | 3 h | Implemented; verification pending | [F-033-T09](#f-033-t09) | — | library | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #246](https://github.com/voidbrain/bricks/pull/246) owner: Day and Week; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #252](https://github.com/voidbrain/bricks/pull/252) owner: six levels; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #797](https://github.com/voidbrain/bricks/pull/797) opened by NERV from coding/f-033-t11-4f715865 |
| 🟡 Medium | <a id="f-033-t12"></a>F-033-T12 — bx-river: what-if change labels on what moved, a summary line with Apply and Discard, and a toggle to an A/B split | 2 h | 0 h | 2 h | Implemented; verification pending | — | — | library | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #249](https://github.com/voidbrain/bricks/pull/249) NERV Queue B batch 7; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-033-t15"></a>F-033-T15 — bx-river: every future group and milestone folds, the fold state given by the host, and a folded group's lines end at its head | — | 0 h | 3 h | Implemented; verification pending | — | — | library | [PR #290](https://github.com/voidbrain/bricks/pull/290) recorded; [PR #295](https://github.com/voidbrain/bricks/pull/295) Queue B batch 23 (skipped, question); [PR #298](https://github.com/voidbrain/bricks/pull/298) Queue B batch 24; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-033-t16"></a>F-033-T16 — bx-river: side rails, each dependency line leaves its row and enters the target's row from the side, through the gutters and the gaps between rows; a wider gap between queue columns | — | 0 h | 3 h | Implemented; verification pending | — | — | library | [PR #295](https://github.com/voidbrain/bricks/pull/295) Queue B batch 23; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #798](https://github.com/voidbrain/bricks/pull/798) opened by NERV from coding/f-033-t16-8a3d0423 |
| 🟡 Medium | <a id="f-033-t18"></a>F-033-T18 — bx-river: a running batch's arrow up to the Landing zone, saying it lands with the next train | — | 0 h | 2 h | Implemented; verification pending | — | — | library | [PR #297](https://github.com/voidbrain/bricks/pull/297) Queue A batch 52; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1; [PR #305](https://github.com/voidbrain/bricks/pull/305) released in 0.31.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-033-t19"></a>F-033-T19 — bx-river: the past as one compact line per landed train, with its scroll-up head | — | 0 h | 2 h | Implemented; verification pending | — | — | library | [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #803](https://github.com/voidbrain/bricks/pull/803) opened by NERV from coding/f-033-t19-b4fb3b43 |
| 🟡 Medium | <a id="f-033-t21"></a>F-033-T21 — bx-batch-band and bx-river heads: the mock's compact band and queue head | — | 0 h | 2.5 h | Implemented; verification pending | — | — | library | [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-033-t22"></a>F-033-T22 — bx-river pool: the mock's flow rows and a Flow or List switch | — | 0 h | 3.5 h | Implemented; verification pending | — | — | library | [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-033-t27"></a>F-033-T27 — River Landing as the mock: a compact train box, its merged count at the right of the zone head | — | 0 h | 1.5 h | Implemented; verification pending | — | — | library | [PR #332](https://github.com/voidbrain/bricks/pull/332) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T25; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #804](https://github.com/voidbrain/bricks/pull/804) opened by NERV from coding/f-033-t27-5811887e |
| 🟡 Medium | <a id="f-033-t28"></a>F-033-T28 — bx-river: a past batch in no train shows under a day line for its day, and a past band leaves out hours left | — | 0 h | 1.5 h | Implemented; verification pending | — | — | library | [PR #341](https://github.com/voidbrain/bricks/pull/341) recorded; [PR #430](https://github.com/voidbrain/bricks/pull/430) implemented (Queue BT2), specs first; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-033-t30"></a>F-033-T30 — Stacked batch band and step card as the mock, second look: no meter or note, running outlines, kind edges, the owner's face | — | 0 h | 2 h | Implemented; verification pending | — | — | library | [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #816](https://github.com/voidbrain/bricks/pull/816) opened by NERV from coding/f-033-t30-e0fd9606 |
| 🟢 Small | <a id="f-033-t32"></a>F-033-T32 — River Landing train head as the mock: plain bold name, '· started', the zone head's train word lowercase | — | 0 h | 1 h | Implemented; verification pending | — | — | library | [PR #424](https://github.com/voidbrain/bricks/pull/424) recorded, then implemented on branch records/f033-t32-train-head (queue BS 2026-12-15); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #817](https://github.com/voidbrain/bricks/pull/817) opened by NERV from coding/f-033-t32-49bcfd03 |
| 🟡 Medium | <a id="f-033-t43"></a>F-033-T43 — Landing board: a lander row and a train row, one card per repository, each train card under its lander | — | 0 h | 4 h | Implemented; verification pending | — | — | library | [PR #512](https://github.com/voidbrain/bricks/pull/512) recorded; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #563](https://github.com/voidbrain/bricks/pull/563) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #818](https://github.com/voidbrain/bricks/pull/818) opened by NERV from coding/f-033-t43-123b37e4 |
| 🟡 Medium | <a id="f-033-t44"></a>F-033-T44 — bx-river queue head: an optional status line under the name, in the host's words, with a tone (working, waiting, stuck) | — | 0 h | 1.5 h | Implemented; verification pending | — | — | library | [PR #541](https://github.com/voidbrain/bricks/pull/541) record; [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟢 Small | <a id="f-033-t46"></a>F-033-T46 — bx-card quiet head: the card titles take a size the page can set (NERV's River needs 14 px, the quiet card draws 12 px) | — | 0 h | 1 h | Implemented; verification pending | — | — | library | [PR #550](https://github.com/voidbrain/bricks/pull/550) record; [PR #619](https://github.com/voidbrain/bricks/pull/619) opened by NERV; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #819](https://github.com/voidbrain/bricks/pull/819) opened by NERV from coding/f-033-t46-3be8fc0c |
| 🟢 Small | <a id="f-033-t48"></a>F-033-T48 — bx-landing-board PR line: the review word stays visible at 390 px beside a long title | — | 0 h | 1 h | Planned | — | — | library | [PR #599](https://github.com/voidbrain/bricks/pull/599) recorded; [PR #606](https://github.com/voidbrain/bricks/pull/606) moved to the landing board |
| 🟡 Medium | <a id="f-033-t51"></a>F-033-T51 — bx-river and bx-landing-board on a phone: one repository by tabs, trains above the lander, the now line, then the queue tabs | — | 0 h | 2 h | Implemented; verification pending | — | — | library | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #820](https://github.com/voidbrain/bricks/pull/820) opened by NERV from coding/f-033-t51-050d95bb |
| 🟢 Small | <a id="f-033-t52"></a>F-033-T52 — bx-river: queue columns and gaps shrink to fit beside a panel, one width for queues, landers and trains | — | 0 h | 1 h | Implemented; verification pending | — | [F-033-T54](#f-033-t54) | library | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #789](https://github.com/voidbrain/bricks/pull/789) opened by NERV from coding/f-033-t52-a2e93d06 |
| 🟡 Medium | <a id="f-033-t54"></a>F-033-T54 — River compact look: landers as chips, trains as one card, the Stack button on the title line, a train's project mark | — | 0 h | 2 h | Implemented; verification pending | [F-033-T52](#f-033-t52), [B-096-T01](#b-096-t01) | [F-033-T55](#f-033-t55) | library | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #790](https://github.com/voidbrain/bricks/pull/790) opened by NERV from coding/f-033-t54-8130097d |
| 🟡 Medium | <a id="f-033-t55"></a>F-033-T55 — River return lines: a PR sent back or a failed train to the batch that fixes it, a skipped step to the batch that took it | — | 0 h | 2 h | Implemented; verification pending | [F-033-T54](#f-033-t54) | — | library | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟢 Small | <a id="f-033-t57"></a>F-033-T57 — bx-batch-band: a long batch label runs over its status badge and the next band | — | 0 h | 0.5 h | Implemented; verification pending | — | — | library | [PR #687](https://github.com/voidbrain/bricks/pull/687) opened by NERV; [PR #821](https://github.com/voidbrain/bricks/pull/821) opened by NERV from coding/f-033-t57-a26fd291 |
| 🟢 Small | <a id="f-033-t58"></a>F-033-T58 — River: beside a project's mark a chip or step card shows its ID without the project | — | 0 h | 0.5 h | Implemented; verification pending | — | — | library | [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟢 Small | <a id="f-033-t62"></a>F-033-T62 — bx-river: with five or more batches a step needs, no line loops around the first date's heading | — | 0 h | 1 h | Planned | — | — | library | — |
| 🟡 Medium | <a id="f-033-t63"></a>F-033-T63 — bx-river: a quiet queue: its waiting batches and lines are muted, with a pause sign | — | 0 h | 3 h | Implemented; verification pending | [F-098-T01](#f-098-t01) | — | library | [PR #669](https://github.com/voidbrain/bricks/pull/669) recorded; [PR #822](https://github.com/voidbrain/bricks/pull/822) opened by NERV from coding/f-033-t63-fe084055 |
| 🟡 Medium | <a id="f-033-t65"></a>F-033-T65 — bx-river: a quiet word with a status fits on a phone, and a row without a first time does not borrow another's | — | 0 h | 1.5 h | Planned | — | — | library | [PR #672](https://github.com/voidbrain/bricks/pull/672) recorded |
| 🟢 Small | <a id="f-033-t66"></a>F-033-T66 — bx-river: two batches of one queue that follow each other keep the river's gap, with room for the arrow | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #805](https://github.com/voidbrain/bricks/pull/805) opened by NERV from coding/f-033-t66-56ef5632 |
| 🟢 Small | <a id="f-033-t67"></a>F-033-T67 — bx-river: opening a batch moves only what is below it in its own queue | 3 h | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #695](https://github.com/voidbrain/bricks/pull/695) recorded; [PR #806](https://github.com/voidbrain/bricks/pull/806) opened by NERV from coding/f-033-t67-55c85602 |
| 🟢 Small | <a id="f-033-t68"></a>F-033-T68 — bx-batch-band: an open batch is one list, with no "+ N more" fold | 0.5 h | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #807](https://github.com/voidbrain/bricks/pull/807) opened by NERV from coding/f-033-t68-a41ea52d |
| 🟢 Small | <a id="f-033-t69"></a>F-033-T69 — bx-river: the pool's head stays in view while the river scrolls sideways, and that it does is visible | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #709](https://github.com/voidbrain/bricks/pull/709) implemented; [PR #808](https://github.com/voidbrain/bricks/pull/808) opened by NERV from coding/f-033-t69-8531561c |
| 🟢 Small | <a id="f-033-t70"></a>F-033-T70 — bx-batch-band: a waiting band counts its steps, and a line of its own before the note | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #711](https://github.com/voidbrain/bricks/pull/711) implemented; [PR #809](https://github.com/voidbrain/bricks/pull/809) opened by NERV from coding/f-033-t70-a0f36ecb |
| 🟢 Small | <a id="f-033-t71"></a>F-033-T71 — bx-batch-band: a waiting band says its steps in a narrow column too | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | library | [PR #715](https://github.com/voidbrain/bricks/pull/715) recorded; [PR #810](https://github.com/voidbrain/bricks/pull/810) opened by NERV from coding/f-033-t71-4e27775f |
| 🟣 Very large | **Total** | 41.25 h (22 of 71 steps) | 0 h (0 of 71 steps recorded) | 59 h | 36 of 71 completed | | | | |

<details><summary>Done steps (36)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-033-t01"></a>F-033-T01 — bx-batch-band: one batch as a band, and as a strip of genes zoomed out | 2.5 h | 0 h | Completed | [PR #172](https://github.com/voidbrain/bricks/pull/172); [PR #176](https://github.com/voidbrain/bricks/pull/176) |
| — | <a id="f-033-t02"></a>F-033-T02 — bx-river: the zones, the now line, queue columns, future lanes and the blocker band | 3.5 h | 0 h | Completed | [PR #172](https://github.com/voidbrain/bricks/pull/172) recorded in; [PR #178](https://github.com/voidbrain/bricks/pull/178) |
| — | <a id="f-033-t03"></a>F-033-T03 — bx-river: day lines in the future zone, night bands with free slots, owner marks, and time zoom | 3.5 h | 0 h | Completed | [PR #182](https://github.com/voidbrain/bricks/pull/182); [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6; [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #203](https://github.com/voidbrain/bricks/pull/203) closed after the 0.19.0 release |
| — | <a id="f-033-t04"></a>F-033-T04 — bx-river passes the band words to its bx-batch-band | — | 0 h | Completed | [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded; [PR #216](https://github.com/voidbrain/bricks/pull/216) batch 9; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-033-t06"></a>F-033-T06 — bx-river: blocked work as a folded Blocked group of rows, not red danger bands | 1.5 h | 0 h | Completed | [PR #213](https://github.com/voidbrain/bricks/pull/213) recorded; [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-033-t10"></a>F-033-T10 — bx-calendar: the same cell size in week and month, nights and sessions side by side in a cell, and a day or slot that takes a dropped step | 2.5 h | 0 h | Completed | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t13"></a>F-033-T13 — bx-calendar: a click on a session or a night emits it, so the host opens its group panel | 1 h | 0 h | Completed | [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t14"></a>F-033-T14 — bx-batch-band and bx-river: a skipped step shows ↷ with its reason, and a carried step shows where it came from | 1.5 h | 0 h | Completed | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-033-t17"></a>F-033-T17 — bx-river trains: each CI job by name with its state in words, the reruns so far and an expected merge time; PR cells with project, ID and title | — | 0 h | Completed | [PR #296](https://github.com/voidbrain/bricks/pull/296) Queue A batch 50, recorded; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1; [PR #305](https://github.com/voidbrain/bricks/pull/305) released in 0.31.0 |
| — | <a id="f-033-t20"></a>F-033-T20 — bx-river: a time axis on the left of the queues, with day lines across | — | 0 h | Completed | [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t23"></a>F-033-T23 — bx-calendar planner as NERV's approved mock: Week &#124; Month beside the host's toggles, a week from the anchor day, Day off and Holiday optional | — | 0 h | Completed | [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t24"></a>F-033-T24 — bx-batch-band step ticks as NERV's approved mock: bordered ✓ squares, a ringed dot for the step now, empty circles to do | — | 0 h | Completed | [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t25"></a>F-033-T25 — Planner day cells as the mock: night and session side by side in one row, equal cells, the face icon for a session | — | 0 h | Completed | [PR #315](https://github.com/voidbrain/bricks/pull/315) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T26 and T27; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t26"></a>F-033-T26 — Stacked batch band as the mock: done steps folded first, only the next steps as cards, a queued band folded to its count | — | 0 h | Completed | [PR #332](https://github.com/voidbrain/bricks/pull/332) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T25; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #517](https://github.com/voidbrain/bricks/pull/517) closed on the screenshot check |
| — | <a id="f-033-t29"></a>F-033-T29 — River side panels as the mock: bx-card with a quiet head, and a slot card without the step card's 88 px minimum | — | 0 h | Completed | [PR #343](https://github.com/voidbrain/bricks/pull/343) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t31"></a>F-033-T31 — River: a Stack toggle on each band, none on the queue heads; lands with the next train under the head, right-aligned and muted | — | 0 h | Completed | [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t33"></a>F-033-T33 — bx-step-card two-line row: a long meta is cut with an ellipsis inside the card, its whole text kept | 0.75 h | 0 h | Completed | [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-033-t34"></a>F-033-T34 — bx-batch-band stacked: a band whose steps have no cards (a past band) draws each step's state | 0.5 h | 0 h | Completed | [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-033-t35"></a>F-033-T35 — bx-batch-band: a carried step shows why it was skipped in the batch it came from | 0.5 h | 0 h | Completed | [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-033-t36"></a>F-033-T36 — bx-river PR cell as NERV's mock: a state icon first, the project icon, a plain link, a middle dot before the state, checks N of M | — | 0 h | Completed | [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 |
| — | <a id="f-033-t37"></a>F-033-T37 — bx-train-panel: a train's detail beside the river, its PRs as links opening a new tab, Close and Escape emit closed | — | 0 h | Completed | [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 |
| — | <a id="f-033-t38"></a>F-033-T38 — bx-calendar: a night slot carries named icon-button actions (for example Pause, Stop, Resume) and emits the chosen action with the slot | — | 0 h | Completed | [PR #488](https://github.com/voidbrain/bricks/pull/488) records PR; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #503](https://github.com/voidbrain/bricks/pull/503) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release |
| — | <a id="f-033-t39"></a>F-033-T39 — bx-train-panel: the close button's tooltip shows only on hover or :focus-visible, never on programmatic focus, and never covers the panel's facts | — | 0 h | Completed | [PR #502](https://github.com/voidbrain/bricks/pull/502) records PR; [PR #513](https://github.com/voidbrain/bricks/pull/513) merge train that landed the records PR; the implementation is not in it; [PR #569](https://github.com/voidbrain/bricks/pull/569) opened by NERV; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 |
| — | <a id="f-033-t40"></a>F-033-T40 — bx-meter takes optional segments (ok, danger with a cross, running animated, neutral); bx-river's train head shows CI jobs with it | — | 0 h | Completed | [PR #506](https://github.com/voidbrain/bricks/pull/506) recorded; [PR #538](https://github.com/voidbrain/bricks/pull/538) implementation; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t41"></a>F-033-T41 — bx-river: an optional Next band, under the running bands, for the timed batches after them | — | 0 h | Completed | [PR #507](https://github.com/voidbrain/bricks/pull/507) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-033-t42"></a>F-033-T42 — bx-landing-board PR line: the review state (approved, review running, outdated) in the host's words | — | 0 h | Completed | [PR #508](https://github.com/voidbrain/bricks/pull/508) records PR; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #540](https://github.com/voidbrain/bricks/pull/540) first version, closed unmerged: replaced by #603; [PR #606](https://github.com/voidbrain/bricks/pull/606) rewritten for the landing board; [PR #702](https://github.com/voidbrain/bricks/pull/702) opened by NERV; [PR #718](https://github.com/voidbrain/bricks/pull/718) closed |
| — | <a id="f-033-t45"></a>F-033-T45 — A stacked band can keep its note line (stackedNote), for hosts that stack by default | — | 0 h | Completed | [PR #543](https://github.com/voidbrain/bricks/pull/543) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-033-t47"></a>F-033-T47 — bx-batch-band tick: an optional detail line in the host's words, added to the tick's name and title | — | 0 h | Completed | [PR #575](https://github.com/voidbrain/bricks/pull/575) record; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); supersedes #575; [PR #588](https://github.com/voidbrain/bricks/pull/588) implemented (River close-out); [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release |
| — | <a id="f-033-t49"></a>F-033-T49 — bx-river and bx-landing-board: landers as wide as a queue column above the now line, trains stacked above them, arrows up from the queues | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #696](https://github.com/voidbrain/bricks/pull/696) recorded |
| — | <a id="f-033-t50"></a>F-033-T50 — bx-landing-board: PR links, failed checks by name, and a train that opens its details | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #696](https://github.com/voidbrain/bricks/pull/696) recorded |
| — | <a id="f-033-t53"></a>F-033-T53 — bx-landing-board: a failed check's name links to its run | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="f-033-t56"></a>F-033-T56 — River: Zoom goes; the list of steps in no batch gets "Group by" on its own head | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-033-t59"></a>F-033-T59 — bx-batch-band: a stacked band keeps its progress bar under the head | — | 0 h | Completed | [PR #659](https://github.com/voidbrain/bricks/pull/659) recorded |
| — | <a id="f-033-t60"></a>F-033-T60 — bx-river: a lane between the dates and the steps in no batch, for every line that ends there | — | 0 h | Completed | [PR #661](https://github.com/voidbrain/bricks/pull/661) recorded |
| — | <a id="f-033-t61"></a>F-033-T61 — bx-river: a line to a step in no batch runs down the middle of the gap beside the batches | — | 0 h | Completed | [PR #662](https://github.com/voidbrain/bricks/pull/662) recorded |
| — | <a id="f-033-t64"></a>F-033-T64 — bx-river: a quiet queue shows no start time, and its word is seen on a phone | — | 0 h | Completed | [PR #670](https://github.com/voidbrain/bricks/pull/670) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-033.md) · [Notes](work/notes/F-033/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-033-T01: [PR #172](https://github.com/voidbrain/bricks/pull/172); [PR #176](https://github.com/voidbrain/bricks/pull/176) · F-033-T02: [PR #172](https://github.com/voidbrain/bricks/pull/172) recorded in; [PR #178](https://github.com/voidbrain/bricks/pull/178) · F-033-T03: [PR #182](https://github.com/voidbrain/bricks/pull/182); [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6; [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #203](https://github.com/voidbrain/bricks/pull/203) closed after the 0.19.0 release · F-033-T04: [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded; [PR #216](https://github.com/voidbrain/bricks/pull/216) batch 9; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-033-T05: [PR #212](https://github.com/voidbrain/bricks/pull/212) recorded; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T06: [PR #213](https://github.com/voidbrain/bricks/pull/213) recorded; [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-033-T07: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #796](https://github.com/voidbrain/bricks/pull/796) opened by NERV from coding/f-033-t07-35c03b21 · F-033-T08: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T09: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #788](https://github.com/voidbrain/bricks/pull/788) opened by NERV from coding/f-033-t09-88ad7576 · F-033-T10: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T11: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #246](https://github.com/voidbrain/bricks/pull/246) owner: Day and Week; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #252](https://github.com/voidbrain/bricks/pull/252) owner: six levels; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #797](https://github.com/voidbrain/bricks/pull/797) opened by NERV from coding/f-033-t11-4f715865 · F-033-T12: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #249](https://github.com/voidbrain/bricks/pull/249) NERV Queue B batch 7; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T13: [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T14: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T15: [PR #290](https://github.com/voidbrain/bricks/pull/290) recorded; [PR #295](https://github.com/voidbrain/bricks/pull/295) Queue B batch 23 (skipped, question); [PR #298](https://github.com/voidbrain/bricks/pull/298) Queue B batch 24; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T16: [PR #295](https://github.com/voidbrain/bricks/pull/295) Queue B batch 23; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #798](https://github.com/voidbrain/bricks/pull/798) opened by NERV from coding/f-033-t16-8a3d0423 · F-033-T17: [PR #296](https://github.com/voidbrain/bricks/pull/296) Queue A batch 50, recorded; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1; [PR #305](https://github.com/voidbrain/bricks/pull/305) released in 0.31.0 · F-033-T18: [PR #297](https://github.com/voidbrain/bricks/pull/297) Queue A batch 52; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1; [PR #305](https://github.com/voidbrain/bricks/pull/305) released in 0.31.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T19: [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #803](https://github.com/voidbrain/bricks/pull/803) opened by NERV from coding/f-033-t19-b4fb3b43 · F-033-T20: [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T21: [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T22: [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T23: [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T24: [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T25: [PR #315](https://github.com/voidbrain/bricks/pull/315) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T26 and T27; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T26: [PR #332](https://github.com/voidbrain/bricks/pull/332) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T25; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #517](https://github.com/voidbrain/bricks/pull/517) closed on the screenshot check · F-033-T27: [PR #332](https://github.com/voidbrain/bricks/pull/332) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T25; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #804](https://github.com/voidbrain/bricks/pull/804) opened by NERV from coding/f-033-t27-5811887e · F-033-T28: [PR #341](https://github.com/voidbrain/bricks/pull/341) recorded; [PR #430](https://github.com/voidbrain/bricks/pull/430) implemented (Queue BT2), specs first; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T29: [PR #343](https://github.com/voidbrain/bricks/pull/343) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T30: [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #816](https://github.com/voidbrain/bricks/pull/816) opened by NERV from coding/f-033-t30-e0fd9606 · F-033-T31: [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T32: [PR #424](https://github.com/voidbrain/bricks/pull/424) recorded, then implemented on branch records/f033-t32-train-head (queue BS 2026-12-15); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #817](https://github.com/voidbrain/bricks/pull/817) opened by NERV from coding/f-033-t32-49bcfd03 · F-033-T33: [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T34: [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T35: [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T36: [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 · F-033-T37: [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 · F-033-T38: [PR #488](https://github.com/voidbrain/bricks/pull/488) records PR; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #503](https://github.com/voidbrain/bricks/pull/503) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release · F-033-T39: [PR #502](https://github.com/voidbrain/bricks/pull/502) records PR; [PR #513](https://github.com/voidbrain/bricks/pull/513) merge train that landed the records PR; the implementation is not in it; [PR #569](https://github.com/voidbrain/bricks/pull/569) opened by NERV; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 · F-033-T40: [PR #506](https://github.com/voidbrain/bricks/pull/506) recorded; [PR #538](https://github.com/voidbrain/bricks/pull/538) implementation; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T41: [PR #507](https://github.com/voidbrain/bricks/pull/507) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T42: [PR #508](https://github.com/voidbrain/bricks/pull/508) records PR; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #540](https://github.com/voidbrain/bricks/pull/540) first version, closed unmerged: replaced by #603; [PR #606](https://github.com/voidbrain/bricks/pull/606) rewritten for the landing board; [PR #702](https://github.com/voidbrain/bricks/pull/702) opened by NERV; [PR #718](https://github.com/voidbrain/bricks/pull/718) closed · F-033-T43: [PR #512](https://github.com/voidbrain/bricks/pull/512) recorded; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #563](https://github.com/voidbrain/bricks/pull/563) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #818](https://github.com/voidbrain/bricks/pull/818) opened by NERV from coding/f-033-t43-123b37e4 · F-033-T44: [PR #541](https://github.com/voidbrain/bricks/pull/541) record; [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-033-T45: [PR #543](https://github.com/voidbrain/bricks/pull/543) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T46: [PR #550](https://github.com/voidbrain/bricks/pull/550) record; [PR #619](https://github.com/voidbrain/bricks/pull/619) opened by NERV; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #819](https://github.com/voidbrain/bricks/pull/819) opened by NERV from coding/f-033-t46-3be8fc0c · F-033-T47: [PR #575](https://github.com/voidbrain/bricks/pull/575) record; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); supersedes #575; [PR #588](https://github.com/voidbrain/bricks/pull/588) implemented (River close-out); [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release · F-033-T48: [PR #599](https://github.com/voidbrain/bricks/pull/599) recorded; [PR #606](https://github.com/voidbrain/bricks/pull/606) moved to the landing board · F-033-T49: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #696](https://github.com/voidbrain/bricks/pull/696) recorded · F-033-T50: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #696](https://github.com/voidbrain/bricks/pull/696) recorded · F-033-T51: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #820](https://github.com/voidbrain/bricks/pull/820) opened by NERV from coding/f-033-t51-050d95bb · F-033-T52: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #789](https://github.com/voidbrain/bricks/pull/789) opened by NERV from coding/f-033-t52-a2e93d06 · F-033-T53: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · F-033-T54: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #790](https://github.com/voidbrain/bricks/pull/790) opened by NERV from coding/f-033-t54-8130097d · F-033-T55: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-033-T56: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-033-T57: [PR #687](https://github.com/voidbrain/bricks/pull/687) opened by NERV; [PR #821](https://github.com/voidbrain/bricks/pull/821) opened by NERV from coding/f-033-t57-a26fd291 · F-033-T58: [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-033-T59: [PR #659](https://github.com/voidbrain/bricks/pull/659) recorded · F-033-T60: [PR #661](https://github.com/voidbrain/bricks/pull/661) recorded · F-033-T61: [PR #662](https://github.com/voidbrain/bricks/pull/662) recorded · F-033-T63: [PR #669](https://github.com/voidbrain/bricks/pull/669) recorded; [PR #822](https://github.com/voidbrain/bricks/pull/822) opened by NERV from coding/f-033-t63-fe084055 · F-033-T64: [PR #670](https://github.com/voidbrain/bricks/pull/670) recorded · F-033-T65: [PR #672](https://github.com/voidbrain/bricks/pull/672) recorded · F-033-T66: [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #805](https://github.com/voidbrain/bricks/pull/805) opened by NERV from coding/f-033-t66-56ef5632 · F-033-T67: [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #695](https://github.com/voidbrain/bricks/pull/695) recorded; [PR #806](https://github.com/voidbrain/bricks/pull/806) opened by NERV from coding/f-033-t67-55c85602 · F-033-T68: [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #807](https://github.com/voidbrain/bricks/pull/807) opened by NERV from coding/f-033-t68-a41ea52d · F-033-T69: [PR #709](https://github.com/voidbrain/bricks/pull/709) implemented; [PR #808](https://github.com/voidbrain/bricks/pull/808) opened by NERV from coding/f-033-t69-8531561c · F-033-T70: [PR #711](https://github.com/voidbrain/bricks/pull/711) implemented; [PR #809](https://github.com/voidbrain/bricks/pull/809) opened by NERV from coding/f-033-t70-a0f36ecb · F-033-T71: [PR #715](https://github.com/voidbrain/bricks/pull/715) recorded; [PR #810](https://github.com/voidbrain/bricks/pull/810) opened by NERV from coding/f-033-t71-4e27775f. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### <a id="b-016"></a>[🐞 B-016](#top)

**Component parts use generic class names (panel, tab, tablist) that a host page's global CSS can reach**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-09, 𖣂 NERV B-291: `bx-tabs` names its tab panel `class="panel"`; NERV's global `.panel` rules (border, background, radius) reached it, so a frame appeared under the tabs and the rows touched it (Machines · mesh, Pilots, Skills). Emulated encapsulation keeps a component's styles in, not a host's global styles out; a generic name invites the collision in every project. NERV fixed its side by narrowing its rules. |
| **Reproduce** | In the catalogue, add a page-level rule `.panel { border: 1px solid red }`: the tab panel of `bx-tabs` shows the red border. |
| **Check** | `B-016-T01`: every component's internal class names carry the `bx-` prefix of their component (for example `bx-tabs-panel`, `bx-tabs-tab`), so a host's generic global rules cannot reach them; a spec or browser test with a hostile page rule fails first; no public selector or token changes (a patch release), CHANGELOG says so. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-016-t01"></a>B-016-T01 — Prefix components' internal class names so a host's global CSS cannot reach them | 1.5 h | 0 h | Completed | [PR #205](https://github.com/voidbrain/bricks/pull/205) recorded; [PR #415](https://github.com/voidbrain/bricks/pull/415) owner approval recorded; [PR #504](https://github.com/voidbrain/bricks/pull/504) owner answer: one job; [PR #505](https://github.com/voidbrain/bricks/pull/505) implemented, one job; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-016-T01: [PR #205](https://github.com/voidbrain/bricks/pull/205) recorded; [PR #415](https://github.com/voidbrain/bricks/pull/415) owner approval recorded; [PR #504](https://github.com/voidbrain/bricks/pull/504) owner answer: one job; [PR #505](https://github.com/voidbrain/bricks/pull/505) implemented, one job; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-017"></a>[🐞 B-017](#top)

**Sunburst: after a click zooms in, the hover readout sticks on the ring that was under the mouse; a long legend label wraps centred and breaks its value**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09 (screenshot of NERV's Summary, "Hours left by project, area and record"): "when i click hobo in sunburst the area i'm on with mouse triggers dynamic label 'hobo > Places, trips...' that freezes. if i hover label it disappear and then label still working on hover of areas". Likely cause: the zoom redraws the arcs (tracked by index), so the arc under the pointer is replaced and its `mouseleave` never fires; `roving.hovered` keeps the old index and `activeReadout` shows it until another enter or leave. The same screenshot: the legend row "Later: multi-user, self-hosted routing, Google place data" wraps centred and its value breaks as "10.7 / %". |
| **Reproduce** | Catalogue sunburst: click a top-level slice with the pointer resting on it after the zoom; move the pointer off the chart: the readout keeps the old path. Give a legend item a label longer than the legend width. |
| **Check** | `B-017-T01`: a failing spec first: after a zoom (click or Enter) the hovered state clears, and leaving the chart's drawing area clears it too (one leave handler on the drawing, not only per arc); a long legend label wraps left-aligned under its swatch and the value (h · %) never breaks inside itself; the readout's reserved height (B-008) holds; axe; every theme; a patch release. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-017-t01"></a>B-017-T01 — Sunburst: clear the hover readout on zoom and on leaving the chart; legend labels wrap left with an unbroken value | 1.5 h | 0 h | Completed | [PR #208](https://github.com/voidbrain/bricks/pull/208) recorded; [PR #361](https://github.com/voidbrain/bricks/pull/361) implemented; started by a NERV API job; [PR #412](https://github.com/voidbrain/bricks/pull/412) release 0.34.1; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-017.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-017-T01: [PR #208](https://github.com/voidbrain/bricks/pull/208) recorded; [PR #361](https://github.com/voidbrain/bricks/pull/361) implemented; started by a NERV API job; [PR #412](https://github.com/voidbrain/bricks/pull/412) release 0.34.1; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-018"></a>[🐞 B-018](#top)

**AGENTS.md lists three themes and no live entry point, and its contract rule forbids the additive component ids the changelog ships**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-E; FD-2 of 2026-12-02 still open): AGENTS.md "Architecture" names the themes "base, plain, eva" while `themes.ts:6` has four (`simple` too) and leaves out the `live` entry point; AGENTS.md:13 and docs/agents/areas.md:23 say any change to the surface contract is a new version, while AGENTS.md:24 ("A surface") and the changelog (0.7.0 on, "the surface contract stays version 1 (additive component id)") add component ids to version 1: twelve ids today, seven added since the last audit, none of the first five schemas edited. |
| **Reproduce** | Read AGENTS.md lines 5, 13 and 24 against `projects/bricks/themes/themes.ts:6`, `projects/bricks/package.json` exports and `surface.ts` `REGISTERED_COMPONENTS`. |
| **Check** | `B-018-T01`: AGENTS.md lists the four themes and the `live` entry point; AGENTS.md and areas.md say that a new component id with its own schema stays version 1 and that editing an existing schema is a new version; rule review (docs/agents/rule-review.md) for the AGENTS change. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-018-t01"></a>B-018-T01 — AGENTS.md: four themes, the live entry point, and additive component ids in version 1 | 0.5 h | 0 h | Completed | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #379](https://github.com/voidbrain/bricks/pull/379) docs fixed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-018.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-018-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #379](https://github.com/voidbrain/bricks/pull/379) docs fixed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-019"></a>[🐞 B-019](#top)

**The root package.json version stays 0.5.0 while the library is at 0.19.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-F; FD-5 of 2026-12-02 still open): `package.json:3` says 0.5.0, `projects/bricks/package.json` says 0.19.0; F-005-T02 (the release procedure) closed without deciding it. Nothing reads the root version, but a reader of the root manifest sees a version that was never current after 0.5.0. |
| **Reproduce** | `node -p "require('./package.json').version"` beside the library manifest. |
| **Check** | `B-019-T01`: the root manifest either follows each release (the release procedure in docs/agents/areas.md bumps both, with a test in `tools/` that fails on a mismatch) or says it is not versioned (`"private": true` with version 0.0.0 and a note); the choice in the record. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-019-t01"></a>B-019-T01 — The root manifest follows each release, or says it is not versioned | 0.5 h | 0 h | Completed | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #379](https://github.com/voidbrain/bricks/pull/379) decided: the root stays private at version 0.0.0 (no version broke npm sbom); test in tools/root-manifest.test.mjs |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-019.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-019-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #379](https://github.com/voidbrain/bricks/pull/379) decided: the root stays private at version 0.0.0 (no version broke npm sbom); test in tools/root-manifest.test.mjs. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-020"></a>[🐞 B-020](#top)

**The catalogue's initial bundle is 588 kB, over its 500 kB warning budget**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-G): `npm run build` exit 0 with "bundle initial exceeded maximum budget. Budget 500.00 kB was not met by 87.95 kB with a total of 587.95 kB"; on 2026-12-02 it was 358.82 kB. The catalogue loads every component and sample eagerly, and fifteen components arrived since. The library's own entry points are not measured by this budget. |
| **Reproduce** | `npm run build` in Bricks. |
| **Check** | `B-020-T01`: the cause measured (which chunks grew); the catalogue loads its pages lazily or the budget is raised with the reason written beside it in `angular.json`; the build prints no budget warning; the browser suite passes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-020-t01"></a>B-020-T01 — Bring the catalogue under its bundle budget, or raise it with the reason | 1 h | 0 h | Completed | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #532](https://github.com/voidbrain/bricks/pull/532) redo of #380 on 2026-12-19 main: 74 lazy sections, one shared CatalogueState, gantt-move re-export file; initial 1.01 MB -&gt; 207.10 kB (draft, owner review); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-020.md) · [Notes](work/notes/B-020/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-020-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #532](https://github.com/voidbrain/bricks/pull/532) redo of #380 on 2026-12-19 main: 74 lazy sections, one shared CatalogueState, gantt-move re-export file; initial 1.01 MB -&gt; 207.10 kB (draft, owner review); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-024"></a>[🐞 B-024](#top)

**bx-search-popover: a project toggle whose icon is a letter has a name that does not contain its visible text**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by 𖣂 NERV:B-307-T01 (Queue B): a project toggle with an icon shows the icon as its text and takes the project's name as `aria-label`. axe treats an emoji as a symbol, so 🧱 passes. A letter used as an icon does not pass: 𖣂, NERV's mark, is a Bamum letter. axe then reports `label-content-name-mismatch` ("Text inside the element is not included in the accessible name") on `button[aria-label="NERV"]`. The NERV Workshop shows that toggle for the owner's own projects. |
| **Reproduce** | bx-search-popover with `projects` `[{ id: 'nerv', label: 'NERV', icon: '𖣂' }]`, popover open: axe reports label-content-name-mismatch on the toggle. |
| **Check** | `B-024-T01`: a browser test committed failing first: a toggle whose icon is a letter passes axe, and screen readers still read the project's name. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-024-t01"></a>B-024-T01 — bx-search-popover: a project toggle's icon is hidden from the name and its label is read as text | 1 h | 0 h | Completed | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-024.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-024-T01: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="b-026"></a>[🐞 B-026](#top)

**Browser suite: the proposal surface's axe run once found the eva primary button below contrast on a loaded machine**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by NERV Queue C batch 1: a full `npm run test:browser` on a loaded Mac failed "proposal surface (F-021-T04): keyboard and axe in every theme" once with `color-contrast` on the eva theme's primary Send button (`bx-proposal-card > .send > .button[data-variant="primary"]`); the same test passed three times alone. Clue, not confirmed: axe may read the button mid-transition (its focus or hover after the keyboard steps) while the machine is slow. |
| **Reproduce** | Not reproduced alone: `npx playwright test -g "proposal surface" --repeat-each 3` passes; it failed once in a full run under load (111 passed, 1 failed). |
| **Check** | `B-026-T01`: find whether the colour is read mid-transition (CPU throttling, or the computed colours logged when axe fails); a fix with a failing test first, or the reason it cannot recur. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-026-t01"></a>B-026-T01 — Find why the eva primary button reads below contrast under load; fix with a failing test first | — | 0 h | Completed | [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1, recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-026.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-026-T01: [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1, recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="b-028"></a>[🐞 B-028](#top)

**The catalogue's whole-page axe test times out at 30 s when it runs first in the browser suite**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-11 on bricks#232 (Queue A batch 13): in CI the whole-page axe test timed out at 30 s as the first test of the browser suite, then passed on rerun; the run before the 0.21.0 merge passed. A cold first page load plus axe over the whole catalogue may not fit 30 s. |
| **Reproduce** | Run the browser suite in CI with the whole-page axe test first; watch for the 30 s timeout (it does not fail every run). |
| **Check** | `B-028-T01`: the whole-page axe test passes as the first test in five CI runs in a row without a rerun; the timeout is raised only with a measured reason. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-028-t01"></a>B-028-T01 — The whole-page axe test passes as the first browser test in CI | 0.5 h | 0 h | Completed | [PR #233](https://github.com/voidbrain/bricks/pull/233) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-028.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-028-T01: [PR #233](https://github.com/voidbrain/bricks/pull/233) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="b-030"></a>[🐞 B-030](#top)

**Release: npm publish fails when the Sigstore transparency log answers 500, and each retry needs a new owner approval**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-11 releasing 0.22.0 (run 48738306578): `npm publish --provenance` failed three times with `TLOG_CREATE_ENTRY_ERROR`, rekor.sigstore.dev answering 500 to the provenance entry (three attempts each), while Rekor accepted hashedrekord and DSSE entries signed with a plain key at the same time. Nothing was published; each rerun of the publish job waits for the owner's npm environment approval again. |
| **Reproduce** | The publish job of `.github/workflows/release.yml` while Rekor answers 5xx to the provenance entry. |
| **Check** | `B-030-T01`: the publish step retries a failed provenance signing with a wait (a few minutes apart, a bounded number of times) inside the one approved job, and fails with a plain error naming Rekor when it gives up; a test of the retry script fails first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-030-t01"></a>B-030-T01 — The release's publish step retries a failed provenance signing inside the approved job | 1 h | 0 h | Completed | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #257](https://github.com/voidbrain/bricks/pull/257) NERV Queue B batch 11 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-030.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-030-T01: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #257](https://github.com/voidbrain/bricks/pull/257) NERV Queue B batch 11. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="b-031"></a>[🐞 B-031](#top)

**bx-calendar: an arrow key on a week session card emits sessionMove twice**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 🧱 Bricks:F-033-T13 (Queue A batch 25): in the week view a session is a `bx-step-card` that has both `(keydown)` on its host and `(cardKey)` bound to `onSessionKey`; a keydown on the card's button bubbles to the host and is also re-emitted as `cardKey`, so one ArrowRight emits `sessionMove` twice (the same date both times, so a host that sets the date is not hurt; a host that adds a day per event moves two). Drag start is bound twice the same way. |
| **Reproduce** | `calendar.spec.ts`, "moving a session by arrow keys or by drag emits only sessionMove": in the week view one ArrowRight on the card's button gives two moves. |
| **Check** | `B-031-T01`: a test committed failing first: one arrow key on a week session card emits one `sessionMove`. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-031-t01"></a>B-031-T01 — bx-calendar: one arrow key on a week session card emits one sessionMove | 0.5 h | 0 h | Completed | [PR #250](https://github.com/voidbrain/bricks/pull/250) recorded, Queue A batch 25; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-031.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-031-T01: [PR #250](https://github.com/voidbrain/bricks/pull/250) recorded, Queue A batch 25; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="b-045"></a>[🐞 B-045](#top)

**CHANGELOG lists F-029-T04 under 0.25.0, though it merged after the v0.25.0 tag**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-12 in the closing sweep: #275 (F-029-T04, bx-gantt area colours) merged after #273 tagged v0.25.0, but its CHANGELOG line sits under [0.25.0] instead of [Unreleased]; the v0.25.0 tag's CHANGELOG has no F-029-T04 line and npm 0.25.0 lacks the change. check:changelog did not catch it. |
| **Reproduce** | git show v0.25.0:CHANGELOG.md \| grep F-029-T04 (nothing) vs. CHANGELOG.md on main (listed under 0.25.0) |
| **Check** | B-045-T01: a check test committed failing first |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-045-t01"></a>B-045-T01 — check:changelog fails when a released section differs from its tag; the F-029-T04 line moves to Unreleased | — | 0 h | Completed | [PR #278](https://github.com/voidbrain/bricks/pull/278) recorded; [PR #279](https://github.com/voidbrain/bricks/pull/279) changelog line moved to 0.26.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-045.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-045-T01: [PR #278](https://github.com/voidbrain/bricks/pull/278) recorded; [PR #279](https://github.com/voidbrain/bricks/pull/279) changelog line moved to 0.26.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="b-050"></a>[🐞 B-050](#top)

**F-048's thin scrollbars do not reach a host that maps Bricks tokens with data-bx-host**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | NERV owner 2026-12-11 on the River (the river and the page each drew a vertical scrollbar): "thinking about hide them when not scrolling dragging." F-048 (thin, themed, shown only while hovered or focused) applies under [data-bx-theme] only; NERV's workspace maps the Bricks tokens on wrappers marked data-bx-host and never sets data-bx-theme, whose other foundations (type, focus, tokens) would restyle its pages, so NERV cannot adopt the scrollbars (𖣂 NERV:F-181-T27). |
| **Reproduce** | A page with no data-bx-theme, a wrapper marked data-bx-host holding a scroll area: its scrollbar is the browser's default |
| **Check** | A spec committed failing first: a scroll area inside [data-bx-host] (no data-bx-theme) gets scrollbar-width thin and a transparent colour until hovered or focused, then --bx-scrollbar-thumb; nothing else of the foundations changes there; the style guide says so |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-050-t01"></a>B-050-T01 — F-048's scrollbars under data-bx-host too | — | 0 h | Completed | [PR #282](https://github.com/voidbrain/bricks/pull/282) recorded by 𖣂 NERV Queue A batch 40; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-050.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-050-T01: [PR #282](https://github.com/voidbrain/bricks/pull/282) recorded by 𖣂 NERV Queue A batch 40; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="b-057"></a>[🐞 B-057](#top)

**Maintenance of 2026-12-13: open Dependabot PRs, a code-scanning alert, estimate calibration**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The coordinator's health on 2026-12-13 reads for Bricks: dependency-currency due (Dependabot #262 setup-node 7.1.0 -> 7.2.0 in release.yml, #263 download-artifact 7.0.0 -> 8.0.2 in the copied backlog-views.yml), security-alerts due (code-scanning #1 js/regex-injection in the copied tools/work-usage.mjs:975, project-harness:B-142) and estimate-calibration due (median actual/baseline 0.63 over 16 closed steps; F-004-T06 0.13x and F-014-T03 0.1x). |
| **Reproduce** | gh pr list -R voidbrain/bricks --author app/dependabot; gh api repos/voidbrain/bricks/code-scanning/alerts?state=open; node tools/work-items.mjs calibrate |
| **Check** | release.yml on setup-node 7.2.0 and #262 closed; #263 and alert #1 close with the next harness reconcile that carries project-harness #466 and B-142; open steps like the missed samples re-estimated and workItems.estimation.since moved to 2026-12-13. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-057-t01"></a>B-057-T01 — Bump setup-node in release.yml and re-estimate open steps from the calibration | — | 0 h | Completed | [PR #321](https://github.com/voidbrain/bricks/pull/321) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-057.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-057-T01: [PR #321](https://github.com/voidbrain/bricks/pull/321) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-058"></a>[🐞 B-058](#top)

**river-lines timing test fails under a loaded machine**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The B-056 timing test in projects/bricks/components/river-lines.spec.ts (routes across the text about as fast as without it) compares two millisecond timings with a 1.5x margin; under a loaded machine it failed once on 2026-12-14 (59.9 ms against a 56.4 ms limit) while running npm test for F-043-T01, and passed alone at once |
| **Reproduce** | Run npm test while other builds or browser suites run on the same machine; the test can fail with expected N to be less than 1.5 x without |
| **Check** | The test fails only on a real slowdown of routing, not on machine load (for example a median of several runs, or a measure that does not depend on wall-clock time), and passes ten runs under load |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0.75 h | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-058-t01"></a>B-058-T01 — Make the B-056 routing timing test robust to machine load | — | 0.75 h (stated) | Completed | [PR #351](https://github.com/voidbrain/bricks/pull/351) recorded; [PR #404](https://github.com/voidbrain/bricks/pull/404) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-058.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-058-T01: [PR #351](https://github.com/voidbrain/bricks/pull/351) recorded; [PR #404](https://github.com/voidbrain/bricks/pull/404) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-059"></a>[🐞 B-059](#top)

**README's entry-point table lists 8 components and 4 surface cards; the library ships 56 component files and 12 cards**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-14 full audit (FD-I): README.md:15 lists eight components (bx-button to bx-badge) and README.md:20 four cards plus bx-surface; projects/bricks/components/ has 56 component files and projects/bricks/surfaces/ 12 cards (board, checklist, choice, form, image-choice, notice, order, owner-check, proposal, recipe, runway, status). A consumer reading the README does not learn that bx-river, bx-calendar, bx-gantt, bx-work-graph or bx-chat-popover exist; the style guide and catalogue are the only index. |
| **Reproduce** | Compare README.md lines 15 and 20 with ls projects/bricks/components and projects/bricks/surfaces |
| **Check** | B-059-T01: the README table names the component families and points at the catalogue and STYLE-GUIDE for the full list, with a check that fails when an exported component is missing from the style guide's index; check:fast passes |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-059-t01"></a>B-059-T01 — README entry-point table: name every family and link the catalogue and the style guide | — | 0 h | Completed | [PR #378](https://github.com/voidbrain/bricks/pull/378) recorded by the 2026-12-14 full audit |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-059.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-059-T01: [PR #378](https://github.com/voidbrain/bricks/pull/378) recorded by the 2026-12-14 full audit. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-060"></a>[🐞 B-060](#top)

**bx-river component styles are over the 8 kB style budget**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | On main (707b951, 2026-12-14) `ng build catalogue` warns: the component styles of projects/bricks/components/river.ts are 9.02 kB against the anyComponentStyle warning budget of 8 kB (angular.json; the error budget is 10 kB). Another river feature can push it past the error budget and fail the build. |
| **Reproduce** | `npx ng build catalogue` and read the anyComponentStyle warning naming river.ts. |
| **Check** | The build shows no budget warning for river.ts (the styles split by part, shared rules moved to the theme, or unused rules removed), with the river browser tests unchanged and green. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-060-t01"></a>B-060-T01 — Bring bx-river's component styles under the 8 kB budget | — | 0 h | Completed | [PR #381](https://github.com/voidbrain/bricks/pull/381) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="b-060-t02"></a>B-060-T02 — bx-river: the look of its lines in a sheet of its own | — | 0 h | Completed | [PR #670](https://github.com/voidbrain/bricks/pull/670) recorded; [PR #693](https://github.com/voidbrain/bricks/pull/693) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-060.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-060-T01: [PR #381](https://github.com/voidbrain/bricks/pull/381) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · B-060-T02: [PR #670](https://github.com/voidbrain/bricks/pull/670) recorded; [PR #693](https://github.com/voidbrain/bricks/pull/693) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-062"></a>[🐞 B-062](#top)

**bx-work-graph treemap: each step card fills only the top of its tile**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Seen 2026-12-15 on screenshots of the catalogue's treemaps (Queue BRK, F-017-T24): the tile boxes are sized by hours, but the box step card inside stays about 72 px tall at the tile's top, so a large tile reads as a small card over empty space and two tiles of different weight look alike |
| **Reproduce** | Catalogue, Board work graph, Layout Treemap (or Work by project): K-01 (3 h) and K-03 (2 h) show cards of the same height; the space below each is empty |
| **Check** | Each treemap step card fills its tile (block size 100% down to .bx-sc), a browser test compares a card's box to its tile's in every theme, axe clean |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-062-t01"></a>B-062-T01 — Treemap step cards fill their tiles | — | 0 h | Completed | [PR #554](https://github.com/voidbrain/bricks/pull/554) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-062.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-062-T01: [PR #554](https://github.com/voidbrain/bricks/pull/554) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-063"></a>[🐞 B-063](#top)

**bx-menu does not re-place itself when its items change while it is open**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-185-T28 (2026-12-14): the Suggest runner item changes while the card menu is open; bx-menu places itself only when it opens, so NERV redraws the open menu with focus kept on its trigger as a workaround. |
| **Reproduce** | Open a bx-menu near the viewport edge and add items while it is open: the menu runs off screen until reopened. |
| **Check** | Test committed failing first: an open bx-menu whose items change re-places within the viewport and keeps focus; NERV then drops its workaround |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-063-t01"></a>B-063-T01 — Re-place an open bx-menu when its items change | — | 0 h | Completed | [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-063.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-063-T01: [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-067"></a>[🐞 B-067](#top)

**Suspected flake: e2e river-lines.spec failed once in a full npm test**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-15, lane F-081 (branch records/line-gap): river-lines.spec failed once in a full npm test, then passed 11/11 run alone. Cause unknown; may be load timing, or the port collision of the sibling record (another lane's server). |
| **Reproduce** | Run the full npm test repeatedly (or the spec under CPU load) and watch river-lines.spec. |
| **Check** | river-lines.spec passes 20 full-suite runs, or under load, or the timing cause is fixed with a test that failed first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0.75 h | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-067-t01"></a>B-067-T01 — Reproduce under load (20 full runs), find the timing cause, fix failing-first or close as not reproducible with the run counts | — | 0.75 h (stated) | Completed | [PR #404](https://github.com/voidbrain/bricks/pull/404) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-067.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-067-T01: [PR #404](https://github.com/voidbrain/bricks/pull/404) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-069"></a>[🐞 B-069](#top)

**Flaky browser test: board shapes (F-054-T05) times out at its axe call in a merge train**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The catalogue browser test 'board shapes (F-054-T05): an ellipse and a line named in words, the line restyled by S and its end moved by keys, a freehand lasso selects what it encloses; axe in every theme' (e2e/catalogue.spec.ts:4539) failed once in the train run 49684925749 (merge train #446, PR #437 + #438, 2026-12-16 ~01:28 UTC) with 'Test timeout of 30000ms exceeded' and 'page.evaluate: Test timeout of 30000ms exceeded' at the AxeBuilder.analyze() call (spec line 4583), right after the lasso assertions; the run's browser suite took 1.2 h and 472 of 474 tests passed. The same train's PR run (refs/pull/446/head, run 49684919889) passed. The trains #445 (run 49684157431) and #447 (run 49698515017) did not fail in this test: both stopped earlier on check:conventions (five hand-built dialog/disclosure/combobox/toolbar findings), so the 'on and off in #445-#447' reading is only #446 on the logs. |
| **Reproduce** | gh run view 49684925749 -R voidbrain/bricks --log-failed: failure 2) board shapes (F-054-T05), Test timeout of 30000ms exceeded at e2e/catalogue.spec.ts:4583. Not reproduced locally. |
| **Check** | The test passes in 20 consecutive CI runs of the browser suite on main or trains, or its timeout cause (a slow runner, an axe call on a page left busy by the lasso, a shared worker) is found and fixed; no test is skipped or its assertion loosened. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-069-t01"></a>B-069-T01 — Find why board shapes (F-054-T05) times out at axe in a train run and make it stable | — | 0 h | Completed | [PR #448](https://github.com/voidbrain/bricks/pull/448) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-069.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-069-T01: [PR #448](https://github.com/voidbrain/bricks/pull/448) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-070"></a>[🐞 B-070](#top)

**Flaky browser test: calendar planner night chips (B-044-T02) at 320 px times out at its axe call in a merge train**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The catalogue browser test 'calendar planner night chips (B-044-T02): at 320 px a session and a night on one day keep their time inside the chip; axe decides its contrast; wider cells are unchanged' (e2e/catalogue.spec.ts:3530) failed once in the train run 49684925749 (merge train #446, 2026-12-16 ~01:13 UTC) with 'Test timeout of 30000ms exceeded' and 'browserContext.newPage: Target page, context or browser has been closed' at the AxeBuilder call (spec line 3557); the same run lost the board shapes test (B-069) 15 minutes later, in a browser suite that took 1.2 h. The same train's PR run (run 49684919889) passed. B-044-T02 itself is closed as decided (the overlap is accepted), but this test stays in the suite and flakes. Trains #445 and #447 did not fail in it (both stopped on check:conventions). |
| **Reproduce** | gh run view 49684925749 -R voidbrain/bricks --log-failed: failure 1) calendar planner night chips (B-044-T02), Test timeout of 30000ms exceeded at e2e/catalogue.spec.ts:3557. Not reproduced locally. |
| **Check** | The test passes in 20 consecutive CI runs of the browser suite, or its timeout cause is found and fixed (compare B-068-T01's 90 s timeout for the every-theme axe groups); no test is skipped or its assertion loosened. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-070-t01"></a>B-070-T01 — Find why the calendar planner night chips test (B-044-T02) times out at axe in a train run and make it stable | — | 0 h | Completed | [PR #448](https://github.com/voidbrain/bricks/pull/448) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-070.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-070-T01: [PR #448](https://github.com/voidbrain/bricks/pull/448) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-078"></a>[🐞 B-078](#top)

**Two focus rings name a --bx-focus-ring token no theme defines**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found by the review of #469 (2026-12-17): batch-band.ts:301 and toolbar.ts:204 draw focus with var(--bx-focus-ring, var(--bx-accent)); no theme defines --bx-focus-ring (they define --bx-focus), so the ring is always the accent, not the theme's focus colour, and overrides foundations.css:9-11. |
| **Reproduce** | Focus the batch band's head button or a toolbar control in the eva theme: the ring is the accent, not --bx-focus. |
| **Check** | A failing spec first: both rings compute to the theme's --bx-focus in every theme |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-078-t01"></a>B-078-T01 — Two focus rings name a --bx-focus-ring token no theme defines | — | 0 h | Completed | [PR #470](https://github.com/voidbrain/bricks/pull/470) recorded; [PR #582](https://github.com/voidbrain/bricks/pull/582) fix; [PR #586](https://github.com/voidbrain/bricks/pull/586) records; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded |
| — | <a id="b-078-t02"></a>B-078-T02 — Four more focus rings name the token no theme defines | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #674](https://github.com/voidbrain/bricks/pull/674) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-078.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-078-T01: [PR #470](https://github.com/voidbrain/bricks/pull/470) recorded; [PR #582](https://github.com/voidbrain/bricks/pull/582) fix; [PR #586](https://github.com/voidbrain/bricks/pull/586) records; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded · B-078-T02: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #674](https://github.com/voidbrain/bricks/pull/674) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### <a id="b-079"></a>[🐞 B-079](#top)

**CI sets no time limit, so a truly stuck run would block the landing lane for up to 6 h**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-17: the Browser suite step hung twice (release #472 run 50033288637 at 2 h, train #473 run 50050213782 at 2 h; main takes 50-80 min). ci.yml sets no timeout-minutes, so GitHub waits up to 6 h; both times the lander held the lock and every Bricks PR waited. |
| **Reproduce** | gh api repos/voidbrain/bricks/actions/runs/50050213782/jobs: Browser suite in_progress for 2 h. |
| **Check** | ci.yml sets timeout-minutes on the check job (about 1.5x main's slowest run) and on the browser step; a hung run fails and reports instead of waiting; the cause of the hang is found (the Browser report on failure step saves the trace). |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-079-t01"></a>B-079-T01 — ci.yml sets a time limit on the check job | — | 0 h | Completed | [PR #474](https://github.com/voidbrain/bricks/pull/474) record; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-079.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-079-T01: [PR #474](https://github.com/voidbrain/bricks/pull/474) record; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### <a id="b-081"></a>[🐞 B-081](#top)

**Keyboard scroll at 320 px (copy block, B-009 data table) flakes on CI**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | e2e 'copy block (F-047-T01)' fails on CI at the last step: after pre.focus() and ArrowRight, expect.poll(scrollLeft) stays 0 for 5 s. Seen three times in a day on unrelated PRs: train #483 (run 50169804849), #459 (run 50169835071) and #416 (run 50183570692); each passed on re-run or was not touched by the PR. The same symptom (scrollLeft stays 0 after a key at 320 px, `toBeGreaterThan(0)`) hits 'B-009: a data table wider than a 320 px phone scrolls from the keyboard' (catalogue.spec.ts:1460): #480's first run (coordinator, re-run passed), #459 (run 50169835071) and #487 (run 50186718445). |
| **Reproduce** | CI only so far: the catalogue shard that holds catalogue.spec.ts:736 on a loaded runner; locally on macOS it passes. Compare: the viewport is set to 320 px just before, so the pre may not have laid out (or kept focus) when the key goes in. |
| **Check** | Both tests pass in 20 consecutive CI shard runs, or the cause is found and fixed (wait for the 320 px layout, or scroll by a key the pre handles); no assertion skipped or loosened |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-081-t01"></a>B-081-T01 — Find why keyboard scroll at 320 px stays at 0 on CI (copy block, B-009 data table) and make it stable | — | 0 h | Completed | [PR #489](https://github.com/voidbrain/bricks/pull/489) recorded; [PR #509](https://github.com/voidbrain/bricks/pull/509) fix; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-081.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-081-T01: [PR #489](https://github.com/voidbrain/bricks/pull/489) recorded; [PR #509](https://github.com/voidbrain/bricks/pull/509) fix; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="b-082"></a>[🐞 B-082](#top)

**The search popover every-theme axe test still passes its 90 s budget on CI**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | B-068 gave e2e 'search popover (B-015-T01): axe-clean … in every theme' 90 s; it timed out at 90 s on a loaded runner in train #483 (run 50169804849) and on #416 (run 50183570692), neither touching the search popover. |
| **Reproduce** | CI only: the catalogue shard holding catalogue.spec.ts's search popover test, while other PR runs share the runner pool; read the trace saved by the browser job. |
| **Check** | The test passes in 20 consecutive CI shard runs, or the slow step is named from a trace and fixed (for example one axe pass per theme scoped to the popover); no assertion skipped or loosened |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-082-t01"></a>B-082-T01 — Find the slow step of the search popover axe test from a CI trace and make it fit its budget | — | 0 h | Completed | [PR #489](https://github.com/voidbrain/bricks/pull/489) recorded; [PR #498](https://github.com/voidbrain/bricks/pull/498) recorded; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-082.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-082-T01: [PR #489](https://github.com/voidbrain/bricks/pull/489) recorded; [PR #498](https://github.com/voidbrain/bricks/pull/498) recorded; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="b-085"></a>[🐞 B-085](#top)

**step-card.ts styles exceed their 8 kB component style budget (9.30 kB)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-19 by the B-020-T01 redo (#532): npm run build warns that step-card.ts component styles are 9.30 kB against the 8 kB anyComponentStyle budget; already on main before #532 |
| **Reproduce** | npm run build on main: the anyComponentStyle warning names step-card.ts at 9.30 kB |
| **Check** | The build shows no style budget warning for step-card.ts, with the budget unchanged or raised with its reason recorded |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-085-t01"></a>B-085-T01 — Bring step-card.ts styles under the 8 kB budget (shared tokens or a split), or raise its budget with the reason | — | 0 h | Completed | [PR #534](https://github.com/voidbrain/bricks/pull/534) recorded; [PR #584](https://github.com/voidbrain/bricks/pull/584) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-085.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-085-T01: [PR #534](https://github.com/voidbrain/bricks/pull/534) recorded; [PR #584](https://github.com/voidbrain/bricks/pull/584) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-19 |
| Verification | Pending |
| Reviewed | 2026-12-19 |

</details>

---

### <a id="b-087"></a>[🐞 B-087](#top)

**The app shell page names ^0.34.0 as the latest published version; npm's latest is 0.38.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | docs/adoption/app-shell.md (section 1, Version) says the range ^0.34.0 is 'the latest published version', but npm has published 0.35.0 to 0.38.0 since. Harness's Angular add-on (project-harness:F-142-T06, project-harness#629) installs the shell at the page's range, so every new project starts on 0.34.x. |
| **Reproduce** | Read docs/adoption/app-shell.md section 1, then run: npm view @voidbrain/bricks version (prints 0.38.0) |
| **Check** | app-shell.md names the current published minor as its range (install line included), its file blocks still render against that version, and the changelog notes the change |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-087-t01"></a>B-087-T01 — Raise the app shell page's range to the current release and check its start example against it | — | 0 h | Completed | [PR #552](https://github.com/voidbrain/bricks/pull/552); [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-087.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-087-T01: [PR #552](https://github.com/voidbrain/bricks/pull/552); [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### <a id="b-088"></a>[🐞 B-088](#top)

**AGENTS and README name four themes and eight entry points; the package ships five themes (blueprint) and eleven entry points (terminal, code-view, model-viewer); the coverage table is the 2026-12-09 figure**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-O): AGENTS.md:7 lists the entry points tokens, themes (base, plain, eva, simple), foundations, live, components, patterns, contract and surfaces, and AGENTS.md:113 the themes base, plain, eva and simple; README.md:12 says THEMES is base, plain, eva, simple and README.md:74 lists the library folders without live/, patterns/, terminal/, code-view/ and model-viewer/. projects/bricks/package.json exports ./terminal, ./code-view and ./model-viewer, and themes/themes.ts:6 THEMES has blueprint (styles/themes/blueprint.css, since 2026-12-17). docs/agents/coverage.md still shows 70 files at 96.9 % lines (written 2026-12-09); the unit run on eaaf892e covers 113 files at 95.4 % lines, 88.1 % branches. B-018-T01 fixed the same kind of drift on 2026-12-15; new entry points and a theme landed after it without the docs. |
| **Reproduce** | Compare AGENTS.md:7 and :113 and README.md:12 and :74 with the exports in projects/bricks/package.json and THEMES in projects/bricks/themes/themes.ts; npm run coverage rewrites docs/agents/coverage.md with the current figures |
| **Check** | AGENTS.md and README name every entry point in projects/bricks/package.json exports and every name in THEMES; docs/agents/coverage.md regenerated by npm run coverage; a check (test:tools, like the B-059 docs-index test) fails when an export or a theme is missing from README; check:fast passes |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-088-t01"></a>B-088-T01 — AGENTS, README and the coverage table name every entry point and theme, with a check | — | 0 h | Completed | [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #591](https://github.com/voidbrain/bricks/pull/591) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-088.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-088-T01: [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #591](https://github.com/voidbrain/bricks/pull/591) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="b-089"></a>[🐞 B-089](#top)

**@angular/router is a root dependency nothing imports**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-Q): package.json dependencies list @angular/router ^22.3.0 since the first commit (54e9258f); git grep finds no import of it in projects/, e2e/, angular.json or the tsconfigs (bx-nav-bar is router-agnostic on purpose, F-009-T04). check:conventions reports unused exports, not unused dependencies. |
| **Reproduce** | git grep -n "from '@angular/router" -- projects e2e |
| **Check** | @angular/router removed from package.json and package-lock.json; npm ci, build, npm test and test:browser pass |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-089-t01"></a>B-089-T01 — Remove the unused @angular/router dependency | — | 0 h | Completed | [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #592](https://github.com/voidbrain/bricks/pull/592) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-089.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-089-T01: [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #592](https://github.com/voidbrain/bricks/pull/592) opened by NERV; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="b-090"></a>[🐞 B-090](#top)

**Investigate: applyBoardOps applies operations to a readOnly board, which the card keeps to pan and zoom**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-090-T01 — Decide who enforces readOnly for board operations and write it in the contract (Planned).

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-R), a hypothesis: board-card.ts:148 says a model changes a board only through applyBoardOps in the consumer and readOnly (a generated view such as a code graph) keeps pan and zoom only; the card hides its editing for readOnly, but applyBoardOps (contract/surface.ts:1570) applies a move to a board whose props have readOnly: true and returns ok (probe on eaaf892e). Unknown: whether the contract is meant to refuse it or each consumer checks readOnly before calling it (NERV's caller is another repository and was not read). |
| **Reproduce** | applyBoardOps({title:'t', readOnly:true, items:[{id:'a',kind:'box',x:0,y:0,w:40,h:40,label:'a'}], links:[]}, [{op:'move',by:'x',id:'a',x:5,y:5}], 1) returns ok: true with the item moved |
| **Check** | Decided and written in the contract's doc comment: applyBoardOps refuses every operation on a readOnly board (with a failing test first and a changelog line), or readOnly is the consumer's to enforce, said in the applyBoardOps comment |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-090-t01"></a>B-090-T01 — Decide who enforces readOnly for board operations and write it in the contract | — | 0 h | 0.5 h | Planned | library | [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-090.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-090-T01: [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="b-094"></a>[🐞 B-094](#top)

**icon-button: a two-finger touch leaves the button ignoring mouse hover until its next press**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-094-T01 — Clear the tapping flag when the last touch ends; failing browser test first (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Review of #458 (2026-12-22): since its tap tooltip, a touch that ends without a click or a cancel (two fingers) leaves the tapping flag set, so that bx-icon-button shows no tooltip on mouse hover until it is pressed again. Same review, a note: a second pen tap does not close the tooltip. Applies once #458 lands. |
| **Reproduce** | On a device with touch and mouse: touch a bx-icon-button with two fingers, lift them, then hover it with the mouse: no tooltip. |
| **Check** | A browser test with two touch points fails first, then passes: hover shows the tooltip after the touch ends; tap, long press and Escape behave as before. The pen case is tested or recorded as accepted. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-094-t01"></a>B-094-T01 — Clear the tapping flag when the last touch ends; failing browser test first | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #701](https://github.com/voidbrain/bricks/pull/701) opened by NERV |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-094.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-094-T01: [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #701](https://github.com/voidbrain/bricks/pull/701) opened by NERV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-095"></a>[🐞 B-095](#top)

**board-card: role=toolbar has no arrow keys**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-095-T01 — Use bx-toolbar in the board card; failing keyboard test first (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Review of #421 (2026-12-22): surfaces/board-card.ts:159 builds its own role=toolbar, but arrow keys, Home and End do not move between its buttons as the toolbar pattern asks; bx-toolbar already does this. |
| **Reproduce** | Catalogue, board surface: focus Add box and press ArrowRight: focus stays. |
| **Check** | The board card uses bx-toolbar (or the role goes, with the reason recorded); a failing browser test first covers ArrowRight, Home and End; the hand-built toolbar count for board-card.ts in docs/ui-baseline.json falls to 0 if #421 has landed. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-095-t01"></a>B-095-T01 — Use bx-toolbar in the board card; failing keyboard test first | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #722](https://github.com/voidbrain/bricks/pull/722) opened by NERV |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-095.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-095-T01: [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #722](https://github.com/voidbrain/bricks/pull/722) opened by NERV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-097"></a>[🐞 B-097](#top)

**bx-menu does not mark its anchor as open, and cannot be closed by keyboard when every item is disabled**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | From 𖣂 NERV:F-178-T21 (found by the review of nerv#2247 on 2026-12-22, proposed in nerv#2402). bx-menu never sets aria-expanded on its anchor, so each consumer keeps its own copy of the open state. When every item is disabled nothing takes focus: projects/bricks/components/menu.ts focuses the first enabled item only, and Escape is heard only inside the menu, so it does not close. Searched 2026-12-22: B-027, B-029 and B-063 are about the menu's place and size; no record covers this. Read in the code, not yet reproduced in a browser. |
| **Reproduce** | Open a bx-menu whose items are all disabled from a button: focus stays on the button and Escape does not close the menu. Open any bx-menu from its anchor: the anchor has no aria-expanded. |
| **Check** | A browser test, committed failing first, passes: with every item disabled the menu itself takes focus, closes on Escape and Tab, and gives focus back; the anchor has aria-haspopup and aria-expanded while the menu is open and correct values after it closes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-097-t01"></a>B-097-T01 — bx-menu says on its anchor that it is open, and takes focus and closes on Escape with every item disabled | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-097.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-097-T01: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-098"></a>[🐞 B-098](#top)

**bx-ring-meter: the tick stays visible when it lies on the filled arc**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-22 by the review of nerv:B-515-T01. When the value is past the threshold (use ahead of pace), the tick (.bx-ring-meter-mark, --bx-meter-mark, by default the text colour) lies on the filled arc and is faint: contrast 1.75 in NERV's Simple dark and 1.2 in its Eva dark, as measured by that review. On the unused part it is clear. The line is in projects/bricks/components/ring-meter.ts. Searched the same day: F-026-T01 built the ring and is closed, F-057-T02 only reuses it. Not part of it: amber on NERV's Eva light track (2.55) is NERV's palette, noted in nerv:B-515. |
| **Reproduce** | A bx-ring-meter with value 90 and threshold 50 in a dark theme: the tick on the filled arc is hard to see. |
| **Check** | A browser test, committed failing first, measures the tick against what is next to it, on the arc and on the track, at 3:1 or more in every tone, theme and mode (for example with a thin outline around the tick in the surface colour); the value and threshold geometry is unchanged; axe clean; the catalogue has an example with the tick on the arc; the tick of bx-meter (.bx-meter-mark) is checked for the same fault, and fixed or recorded |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-098-t01"></a>B-098-T01 — bx-ring-meter: the threshold tick reads at 3:1 on the filled arc too | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-098.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-098-T01: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-099"></a>[🐞 B-099](#top)

**The first code view test times out on a busy Mac**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | code-view.spec.ts: the first test loads the whole Monaco editor inside its own 25 s wait. On 2026-12-22 it timed out twice on a Mac at load 40 to 70, once in the full run and once alone, while the tests after it, on the same load, passed; on a quiet Mac the whole file takes 2 s. |
| **Reproduce** | npx ng test bricks --watch=false --include='projects/bricks/code-view/code-view.spec.ts' while the machine is at load 60 or more |
| **Check** | Monaco loads once before the tests, with its own limit; each test keeps its 25 s wait and its checks unchanged |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-099-t01"></a>B-099-T01 — The first code view test times out on a busy Mac | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-099.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-099-T01: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-107"></a>[🐞 B-107](#top)

**bx-batch-band: on a card under 200 px the status covers the first digit of the count**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Under 12.5rem the meta's gap is 3px while the hidden start time takes back a 4px gap, so the count starts 1 px left of the box that clips it: 0/10 reads as )/10 (F-033-T54). Seen by the coordinator on a picture of 2026-12-22 |
| **Reproduce** | bx-river at 1000 px with four queues: the count of a waiting card starts left of .bx-bb-meta |
| **Check** | Browser test over every theme: no count starts left of its box |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-107-t01"></a>B-107-T01 — The hidden start time takes back the gap that is there | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="b-107-t02"></a>B-107-T02 — The hidden start time draws nothing over the count | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-107.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-107-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · B-107-T02: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-110"></a>[🐞 B-110](#top)

**bx-dialog: a dialog opened again within a frame of its close shuts by itself**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-110-T01 — A dialog reopened within a frame of its close stays open (Implemented; verification pending).

| | |
|---|---|
| **Issue** | `bx-dialog` closes the native dialog when `open` turns false. The browser sends the dialog's `close` event about one frame later, and `onClose()` then sets `open` to false without looking whether the dialog was opened again in between. So a dialog reopened within that frame shuts by itself, and `closed` is emitted for it. Seen on 2026-12-22 in the browser test of nerv:F-265-T05, 3 of 3 runs that reopened the dialog in a loop; the event log was: open, close event of the earlier close, closed, a second close event. A person cannot tap that fast; code that chains two dialogs, and tests, can. |
| **Reproduce** | Bind `[open]` to a signal. Set it true, wait for the dialog, set it false, and set it true again right after the native dialog has closed. The dialog appears and shuts within a frame. |
| **Check** | A component test in a real browser closes and reopens the dialog without waiting for a frame: it stays open and `closed` is emitted once. It fails before the fix. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-110-t01"></a>B-110-T01 — A dialog reopened within a frame of its close stays open | — | 0 h | 0.5 h | Implemented; verification pending | maintenance | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #714](https://github.com/voidbrain/bricks/pull/714) |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-110.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-110-T01: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #714](https://github.com/voidbrain/bricks/pull/714). — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-116"></a>[🐞 B-116](#top)

**A timeline row that wraps leaves its time alone under the icon**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | On a phone an action row with a note ('212 passed') has no room for note and time: the time alone wraps and stands at the row's start, under the icon, while the other rows keep it at the end. Found on 2026-12-23 by the coordinator in the pictures of NERV F-216-T10 |
| **Reproduce** | Open the catalogue's Timeline actions at 390 px; e2e/timeline-row-end.spec.ts measures it |
| **Check** | e2e/timeline-row-end.spec.ts: where a row wraps, note and time go together, at the row's end |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-116-t01"></a>B-116-T01 — Note and time wrap together at the end of the row (failing test first) | — | 0 h | Completed | [PR #641](https://github.com/voidbrain/bricks/pull/641) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-116.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-116-T01: [PR #641](https://github.com/voidbrain/bricks/pull/641) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-118"></a>[🐞 B-118](#top)

**bx-code-view: on Linux the number of an empty last line is too dim to read**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Monaco draws the number of a file's empty last line dimmed on Linux only (its renderFinalNewline is 'dimmed' there and 'on' elsewhere), and bx-code-view gives that dimmed number no colour of its own. The contrast is below what axe allows. Found on 2026-12-23 in NERV's Changes tab: PR voidbrain/nerv#2514, CI run 51289302218, browser group r; on a Mac the same test passes |
| **Reproduce** | On Linux, open a file or a diff that ends with a newline in bx-code-view and run axe: color-contrast names .line-numbers.dimmed-line-number |
| **Check** | On Linux: axe finds nothing on a file and a diff that end with a newline, in every theme |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-118-t01"></a>B-118-T01 — bx-code-view gives the last line's number the colour of the other numbers (failing test first) | — | 0 h | Completed | [PR #646](https://github.com/voidbrain/bricks/pull/646) recorded; [PR #728](https://github.com/voidbrain/bricks/pull/728) built; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-118.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-118-T01: [PR #646](https://github.com/voidbrain/bricks/pull/646) recorded; [PR #728](https://github.com/voidbrain/bricks/pull/728) built; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-125"></a>[🐞 B-125](#top)

**The tests leave their temporary folders on the Mac**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-125-T01 — The test run removes the temporary folders it makes (Implemented; verification pending).

| | |
|---|---|
| **Issue** | `tools/check-licences.test.mjs` (line 20) and `tools/release-publish-retry.test.mjs` (line 65) make a folder per case and never remove it. On 2026-12-23 the owner's Mac held 8,373 `bricks-licences-` and 3,317 `bricks-publish-` folders, all older than two days; every scan of its temporary folder is slow. |
| **Reproduce** | Count the folders named above in the temporary folder, run the test file, count again. |
| **Check** | After the test run the temporary folder holds no new folder of ours, also when a test fails. NERV's way, one temporary folder for each test file's process (nerv:B-596), covers every file at once. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-125-t01"></a>B-125-T01 — The test run removes the temporary folders it makes | 0.5 h | 0 h | 0 h | Implemented; verification pending | maintenance | [PR #651](https://github.com/voidbrain/bricks/pull/651) recorded; [PR #760](https://github.com/voidbrain/bricks/pull/760) opened by NERV from coding/b-125-t01-2e3e4386 |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-125.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-125-T01: [PR #651](https://github.com/voidbrain/bricks/pull/651) recorded; [PR #760](https://github.com/voidbrain/bricks/pull/760) opened by NERV from coding/b-125-t01-2e3e4386. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-132"></a>[🐞 B-132](#top)

**bx-combobox: Enter right after typing goes to the list as it was before**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-132-T01 — Failing test first, then Enter chooses from the field's own filtered list (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-24 by 𖣂 NERV's CI (voidbrain/nerv#2628). The field hands Enter to its listbox, whose options and marked row change only at the next change detection. Enter within that frame does nothing when the old list was empty, and could choose an option of the old list otherwise. |
| **Reproduce** | Type words that match nothing, then a version's name, and press Enter at once with the CPU slowed 20 times: the value does not change (seen in NERV's compare window) |
| **Check** | Enter right after typing always takes the first enabled option for the words typed, without a render between, and never one that no longer matches |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-132-t01"></a>B-132-T01 — Failing test first, then Enter chooses from the field's own filtered list | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #672](https://github.com/voidbrain/bricks/pull/672) recorded; [PR #735](https://github.com/voidbrain/bricks/pull/735) opened by NERV from coding/b-132-t01-bba94679 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-132.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-132-T01: [PR #672](https://github.com/voidbrain/bricks/pull/672) recorded; [PR #735](https://github.com/voidbrain/bricks/pull/735) opened by NERV from coding/b-132-t01-bba94679. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### <a id="b-136"></a>[🐞 B-136](#top)

**The catalogue's first load is over its 500 kB budget again, and the build says nothing that stops it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-136-T01 — Failing test first: public-api.ts re-exports no value by name; the catalogue's first load is under 500 kB again (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The production build of the catalogue prints an initial total of 1.02 MB against a warning budget of 500 kB; it was 212.16 kB on 2026-12-21, after B-020-T01. The second build warning is step-card.ts, 10.78 kB of styles over the 10 kB that B-085-T01 set on 2026-12-21. |
| **Reproduce** | npm run build at 5e5151f9: 'bundle initial exceeded maximum budget'. By CI's build logs the total went from 218.26 kB (a97bcd61) to 930.43 kB with #640 (1811f1f6), the merge that added a named re-export of bx-dock to projects/bricks/components/public-api.ts. A named re-export there kept every component of the entry point in the first load before (B-020). B-106-T06 (7d181f62) added a second one, of river-needs. Measured on a copy of 5e5151f9 with both written as export *: 228.68 kB. |
| **Check** | npm run build prints no budget warning, and a test fails when public-api.ts gets a named re-export of values |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-136-t01"></a>B-136-T01 — Failing test first: public-api.ts re-exports no value by name; the catalogue's first load is under 500 kB again | — | 0 h | 0 h | Implemented; verification pending | library | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | <a id="b-136-t02"></a>B-136-T02 — step-card.ts styles fit their 10 kB budget again, or the budget is raised with its reason | — | 0 h | 1 h | Implemented; verification pending | library | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 1 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-136.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-136-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded · B-136-T02: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-138"></a>[🐞 B-138](#top)

**bx-wiring-board: a part or pad whose id has a space cannot be wired**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-138-T01 — Failing test first: a wire between ids with spaces (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The surface contract takes ids of 1 to 120 characters, spaces included. The board joins part and pad with a space and splits at spaces to make the wire, so the wire is refused and nothing is said to the reader. |
| **Reproduce** | Probe on 5e5151f9: Enter on a pad of part 'motor1' and on a pad of 'esc' emits one connect operation; with the part 'motor 1', or the pad 'p 1', it emits none. wiring-board.ts, wire() and pick(). |
| **Check** | Parts and pads with spaces in their ids are wired by pointer and by keyboard, as the others |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-138-t01"></a>B-138-T01 — Failing test first: a wire between ids with spaces | — | 0 h | 0 h | Implemented; verification pending | library | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-138.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-138-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-139"></a>[🐞 B-139](#top)

**The browser plan of a PR is made by the PR's own copy of the planner**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-139-T01 — Failing workflow test first: the plan job of a PR runs main's copy of browser-plan.mjs (Implemented; verification pending).

| | |
|---|---|
| **Issue** | In CI the records-only decision of the verify job runs main's copy of its planner, so a change to the planner cannot skip its own tests. The plan job, which decides whether the browser jobs run, uses the copy in the PR. |
| **Reproduce** | Read .github/workflows/ci.yml: the plan job runs node tools/browser-plan.mjs from the checkout; the verify job runs git show origin/main:tools/verification.mjs. Read, not seen to fail. |
| **Check** | On a PR the plan job runs main's copy, a test of the workflow says so, and a doubt still runs every browser job |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-139-t01"></a>B-139-T01 — Failing workflow test first: the plan job of a PR runs main's copy of browser-plan.mjs | 0.5 h | 0 h | 0 h | Implemented; verification pending | maintenance | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #761](https://github.com/voidbrain/bricks/pull/761) opened by NERV from coding/b-139-t01-0678dd79 |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-139.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-139-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #761](https://github.com/voidbrain/bricks/pull/761) opened by NERV from coding/b-139-t01-0678dd79. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-140"></a>[🐞 B-140](#top)

**An image address pattern with the g or y flag accepts and refuses the same address in turn**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-140-T01 — Failing test first: imageUrlAllowed does not depend on the pattern's lastIndex (Implemented; verification pending).

| | |
|---|---|
| **Issue** | imageUrlPattern, the option a consumer passes to the surface contract, is used with RegExp.test, which keeps its place between calls when the pattern has the g or y flag. The same valid board is then accepted, refused, accepted, refused. |
| **Reproduce** | Probe on 5e5151f9: validateSurfaceResult four times with one board with one image and a pattern with the g flag gives true, false, true, false. contract/surface.ts, imageUrlAllowed. |
| **Check** | A pattern with the g or y flag gives the same answer every time |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-140-t01"></a>B-140-T01 — Failing test first: imageUrlAllowed does not depend on the pattern's lastIndex | — | 0 h | 0 h | Implemented; verification pending | library | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #739](https://github.com/voidbrain/bricks/pull/739) opened by NERV from coding/b-140-t01-45327605 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-140.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-140-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #739](https://github.com/voidbrain/bricks/pull/739) opened by NERV from coding/b-140-t01-45327605. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-143"></a>[🐞 B-143](#top)

**bx-disclosure loses a second press that comes before the redraw**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-143-T01 — bx-disclosure follows the last press, however fast (Implemented; verification pending).

| | |
|---|---|
| **Issue** | `bx-disclosure` binds `[open]="open()"` on its native details element and copies the browser's state back on `toggle`. Between that and the next drawing a second press is lost: the drawing sets the fold back to what the first press left. A person needs a very fast double press, and pressing again helps. A page that is busy, or a test that presses twice, meets it more easily. |
| **Reproduce** | Measured 2026-12-28 in 𖣂 NERV with `@voidbrain/bricks` 0.41.0, in a page that forces the order. The disclosure is open; the summary is pressed, and pressed again inside the first `toggle` event, after the component's own handler and before the drawing. Expected: open again. Seen: closed. Not a fault, but close to it: with both presses in one turn, before any `toggle`, the disclosure stays open, which is right, and the host gets no `openChange`, because nothing changed. |
| **Check** | After two presses, also with the second inside the first `toggle`, the fold on the page, `open()` and the last `openChange` agree and show the last press. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-143-t01"></a>B-143-T01 — bx-disclosure follows the last press, however fast | 1 h | 0 h | 0 h | Implemented; verification pending | library | [PR #759](https://github.com/voidbrain/bricks/pull/759) implemented |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-143.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-143-T01: [PR #759](https://github.com/voidbrain/bricks/pull/759) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="f-025"></a>[✨ F-025](#top)

**Every theme in light and dark, and an Auto mode that follows the device**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-025-T03 — Release light and dark for every theme, with Auto (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-04: "bricks has no dark mode? should.". Today simple and eva have light and dark (variant themes); base is light only, plain dark only, and no theme follows the device's setting (no prefers-color-scheme). |
| **Reproduce** | projects/bricks/themes/themes.ts: VARIANT_THEMES = simple, eva; base.css has no dark values; plain.css no light. |
| **Check** | F-025-T01 and T02 tests; the catalogue in both modes; NERV offers Auto after nerv:F-178-T05. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-025-t03"></a>F-025-T03 — Release light and dark for every theme, with Auto | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | library | [PR #425](https://github.com/voidbrain/bricks/pull/425) queue BO, awaiting CI; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded |
| 🟢 Small | **Total** | 5 h | 0 h (0 of 3 steps recorded) | 0.5 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-025-t01"></a>F-025-T01 — base gains a dark mode and plain a light mode | 3 h | 0 h | Completed | [PR #135](https://github.com/voidbrain/bricks/pull/135) implemented |
| — | <a id="f-025-t02"></a>F-025-T02 — Auto mode: a theme follows the device's light or dark setting | 1.5 h | 0 h | Completed | [PR #145](https://github.com/voidbrain/bricks/pull/145) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #135](https://github.com/voidbrain/bricks/pull/135) implemented · F-025-T02: [PR #145](https://github.com/voidbrain/bricks/pull/145) implemented · F-025-T03: [PR #425](https://github.com/voidbrain/bricks/pull/425) queue BO, awaiting CI; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-04 |
| Verification | Pending |
| Reviewed | 2026-12-04 |

</details>

---

### <a id="f-037"></a>[✨ F-037](#top)

**A browser terminal and windows with magnetic borders, for NERV's Coding page**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-037-T03 — bx-terminal shows its scroll bar all the time, keeps 10,000 lines, and can mark a line and go to it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-09, from 𖣂 NERV F-174-T01 (web terminals design, `docs/decisions/web-terminals.md`, proposed): NERV's Coding page needs terminal windows that move, resize and snap to each other and the page edges (the owner's "windows with magnetic borders", the herdr port). Bricks has neither a terminal view nor a window layout; NERV builds UI pieces in Bricks first. |
| **Reproduce** | No `bx-terminal` or window layout component in `projects/bricks/components/`. |
| **Check** | `F-037-T01`: `bx-terminal`, a themed terminal view (bytes in, keystrokes and resize out; no socket inside). `F-037-T02`: `bx-window-layout`, free windows with snap, shared-edge resize, presets, keyboard moves and a layout in and out. Each in the catalogue in every theme, axe clean, 320 px; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-037-t03"></a>F-037-T03 — bx-terminal shows its scroll bar all the time, keeps 10,000 lines, and can mark a line and go to it | 2 h | 0 h | 0 h | Implemented; verification pending | library | [PR #799](https://github.com/voidbrain/bricks/pull/799) planned; [PR #802](https://github.com/voidbrain/bricks/pull/802) recorded |
| 🟢 Small | **Total** | 6 h | 0 h (0 of 3 steps recorded) | 0 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-037-t01"></a>F-037-T01 — bx-terminal: a themed terminal view | 1.5 h | 0 h | Completed | [PR #189](https://github.com/voidbrain/bricks/pull/189) recorded; [PR #481](https://github.com/voidbrain/bricks/pull/481) dependency; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-037-t02"></a>F-037-T02 — bx-window-layout: windows with magnetic borders | 2.5 h | 0 h | Completed | [PR #189](https://github.com/voidbrain/bricks/pull/189) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-037.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-037-T01: [PR #189](https://github.com/voidbrain/bricks/pull/189) recorded; [PR #481](https://github.com/voidbrain/bricks/pull/481) dependency; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-037-T02: [PR #189](https://github.com/voidbrain/bricks/pull/189) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-037-T03: [PR #799](https://github.com/voidbrain/bricks/pull/799) planned; [PR #802](https://github.com/voidbrain/bricks/pull/802) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="f-042"></a>[✨ F-042](#top)

**Project colours for nine projects: a ninth chart tone, and a tone on the data table's icon cell**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-042-T03 — A chart's category icon takes a colour, so it reads in the dark theme (Planned).

| | |
|---|---|
| **Issue** | 𖣂 NERV:B-271 (owner 2026-12-08: "treemap not using shared colors") gives each of the solution's nine projects a fixed colour from one table. `CHART_TONES` has eight tones apart from `accent`, which follows the theme's accent and so repeats a project colour, so the ninth project (🧱 Bricks itself, NERV's `--eva03`) has no chart tone and the charts colour it by its place. NERV's Projects compared table (`bx-data-table`) shows a project as an icon cell, which takes no tone, so the table cannot show the project's colour. |
| **Reproduce** | `CHART_TONES` lists accent, green, orange, blue, violet, info, ok, warn, danger; a `TableCell` of kind `icon` has no `tone`. |
| **Check** | `F-042-T01`: a neutral chart tone (`neutral`, a new `--bx-series-neutral` token in every theme, light and dark, distinct from the other tones and 3:1 on chart surfaces). `F-042-T02`: an icon cell takes an optional `ChartTone`, drawn as a swatch before the icon, `aria-hidden`, the name kept in words. Failing tests first; catalogue; axe; CHANGELOG. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-042-t03"></a>F-042-T03 — A chart's category icon takes a colour, so it reads in the dark theme | — | 0 h | 1 h | Planned | library | [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded |
| 🟢 Small | **Total** | 1.5 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 1 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-042-t01"></a>F-042-T01 — A neutral chart tone for a ninth series | 1 h | 0 h | Completed | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-042-t02"></a>F-042-T02 — An icon cell in bx-data-table takes a tone | 0.5 h | 0 h | Completed | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #440](https://github.com/voidbrain/bricks/pull/440) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-042.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-042-T01: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-042-T02: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #440](https://github.com/voidbrain/bricks/pull/440) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-042-T03: [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-052"></a>[✨ F-052](#top)

**bx-mock-compare: an approved mock beside the built screenshot, dated, with whether they match**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | NERV F-181-T34 (owner 2026-12-13, 'ok mock rule', with Harness F-145): the task panel shows a feature's approved mock pictures beside the latest side-by-side screenshot of the build, each dated, and says in words whether they match; Bricks has no part for it, so NERV built a local interim (web/src/mock-compare.ts) |
| **Reproduce** | Look for a Bricks part that shows one or more pictures beside another with captions, dates and a match line: none |
| **Check** | bx-mock-compare: pictures (src, alt, caption, date) and one built screenshot or an empty slot, a match line in words (matches or not yet); grid that wraps at 320 px; catalogue demo, e2e with axe in every theme; NERV replaces its interim |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-052-t01"></a>F-052-T01 — bx-mock-compare with catalogue demo and e2e (axe, every theme) | — | 0 h | Completed | [PR #308](https://github.com/voidbrain/bricks/pull/308) recorded; [PR #325](https://github.com/voidbrain/bricks/pull/325) Bricks queue batch 1; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-052-t02"></a>F-052-T02 — bx-mock-compare overlay: the built screenshot over the mock with a fade slider | — | 0 h | Completed | [PR #316](https://github.com/voidbrain/bricks/pull/316) recorded; [PR #325](https://github.com/voidbrain/bricks/pull/325) Bricks queue batch 1; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-052.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-052-T01: [PR #308](https://github.com/voidbrain/bricks/pull/308) recorded; [PR #325](https://github.com/voidbrain/bricks/pull/325) Bricks queue batch 1; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-052-T02: [PR #316](https://github.com/voidbrain/bricks/pull/316) recorded; [PR #325](https://github.com/voidbrain/bricks/pull/325) Bricks queue batch 1; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-057"></a>[✨ F-057](#top)

**bx-usage-meter: a value against its limit, with a sparkline of the last minutes**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-057-T02 — bx-usage-meter: a bar or ring against its limit, a state word and a sparkline (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~23:45 (via the coordinator): 'can we show cpu, gpu, memory and disk usage in nerv?'. Bricks first: 𖣂 NERV's host usage panel (NERV:F-215) needs one compact usage meter per metric. Bricks already has bx-meter (bar, threshold mark, tones ok, warn, danger, info, accent), bx-ring-meter (ring, threshold tick) and bx-stat, and bx-line-chart for full charts; there is no sparkline and no part that puts a meter, its limit, a state word and a recent trend together. |
| **Reproduce** | Search on main 7b73b4b: projects/bricks/components has meter.ts, ring-meter.ts, stat.ts, line-chart.ts and no sparkline; no record or step mentions a sparkline or usage meter. |
| **Check** | bx-sparkline and bx-usage-meter are in a release: a usage meter shows a value against its limit as a bar (bx-meter) or a ring (bx-ring-meter), the state in words (ok, high, full) and in colour tokens, and a sparkline of the recent samples; axe clean in every theme; catalogue demos; NERV:F-215-T03 can use it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-057-t02"></a>F-057-T02 — bx-usage-meter: a bar or ring against its limit, a state word and a sparkline | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #323](https://github.com/voidbrain/bricks/pull/323) recorded; [PR #755](https://github.com/voidbrain/bricks/pull/755) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.25 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-057-t01"></a>F-057-T01 — bx-sparkline: a small trend line of recent samples, no axes | — | 0 h | Completed | [PR #323](https://github.com/voidbrain/bricks/pull/323) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-057.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-057-T01: [PR #323](https://github.com/voidbrain/bricks/pull/323) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-057-T02: [PR #323](https://github.com/voidbrain/bricks/pull/323) recorded; [PR #755](https://github.com/voidbrain/bricks/pull/755) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-063"></a>[✨ F-063](#top)

**Photo strip part: thumbnails with alt text and a Remove button each (Hobo gap H5)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 🗺️ Hobo:B-003 (2026-12-14) wires Hobo's place photos into its place editor with its own hobo-place-images (a native file input, a thumbnail grid, Remove per photo), because Bricks has no image-strip part; the Hobo UI inventory (docs/inventories/2026-12-02-hobo-ui.md, H5) said to add one on demand when Hobo wires it, and that demand is now |
| **Reproduce** | Search projects/bricks for an image grid or photo strip: only bx-image-choice-card (a radio gallery) and bx-file-drop (F-043-T01, planned) exist |
| **Check** | A bricks part draws image thumbnails (src, alt) with a named Remove button each, busy and error states, inputs and outputs only, in every theme in light and dark, with axe; files are picked with bx-file-drop (F-043-T01); Hobo's hobo-place-images can be replaced by it without changing the page's behaviour |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-063-t01"></a>F-063-T01 — Photo strip part with catalogue demo and e2e (axe, every theme), after bx-file-drop | — | 0 h | Completed | [PR #339](https://github.com/voidbrain/bricks/pull/339) recorded; [PR #353](https://github.com/voidbrain/bricks/pull/353) implemented; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-063.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-063-T01: [PR #339](https://github.com/voidbrain/bricks/pull/339) recorded; [PR #353](https://github.com/voidbrain/bricks/pull/353) implemented; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-064"></a>[✨ F-064](#top)

**App shell a new Angular project starts from: documented version, layout and theme tokens**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-14 in chat: "F-142 all", accepting the five proposed steps of project-harness:F-142 (evaluation docs/evaluations/2026-12-14-new-project-wiring.md in voidbrain/project-harness, step 4). Today a new Angular project in the ecosystem wires Bricks by hand: which version, which layout parts, which theme tokens. Bricks owns a documented app shell a new project starts from; Harness's Angular add-on installs it (project-harness:F-142). Related: F-006 (what Bricks ships for NERV). |
| **Reproduce** | Start a new Angular project with apply-harness and try to give it the Bricks look: no document says which Bricks version, layout parts and theme tokens to start from |
| **Check** | A documented app shell (Bricks version, layout parts, theme tokens) with a minimal start example a new Angular project copies or installs, named in the package docs; Harness's Angular add-on step (project-harness:F-142) can install it from that document |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-064-t01"></a>F-064-T01 — Document and ship the app shell a new Angular project starts from (version, layout, theme tokens) | — | 0 h | Completed | [PR #342](https://github.com/voidbrain/bricks/pull/342) recorded; [PR #413](https://github.com/voidbrain/bricks/pull/413) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0 |
| — | <a id="f-064-t02"></a>F-064-T02 — bx-app-header: the app's header nav, brand on the left, links on the right | — | 0 h | Completed | [PR #423](https://github.com/voidbrain/bricks/pull/423) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-064.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-064-T01: [PR #342](https://github.com/voidbrain/bricks/pull/342) recorded; [PR #413](https://github.com/voidbrain/bricks/pull/413) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0 · F-064-T02: [PR #423](https://github.com/voidbrain/bricks/pull/423) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-065"></a>[✨ F-065](#top)

**Reconcile Harness 14.0.0 -> 14.2.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.1.0 and v14.2.0 (2026-12-14) are minors: procedure pages split by trigger, check:conventions role map and hand-built UI baseline (F-139), work:close outcome fix, and the copied docs/agents/skills.md gains "Adopted external skills" (modern-web-guidance pinned 1.0.4, telemetry off) with a grader fix in tools/behaviour.mjs. This branch is on 14.0.0 (#335) |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.2.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-065-t01"></a>F-065-T01 — Copy the changed files from v14.2.0, carry the adapted diffs, move the stamp | — | 0 h | Completed | [PR #352](https://github.com/voidbrain/bricks/pull/352) Harness v14.2.0 reconcile; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-065.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-065-T01: [PR #352](https://github.com/voidbrain/bricks/pull/352) Harness v14.2.0 reconcile; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-066"></a>[✨ F-066](#top)

**A list surface for chat: nerv-list-card with rows of label, detail and status**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | FPVBuddy:F-009-T03 (2026-12-14) returns battery chat surfaces from the genUI catalogue; a pack list can only be one summary nerv-status-card, because the catalogue has no surface with one status per row (nerv-checklist-card rows are to-do items, not states). |
| **Reproduce** | Return a list of batteries from an MCP tool as a surface: no catalogue component shows each row with its own status |
| **Check** | A nerv-list-card surface (title plus rows of label, detail and status) in the contract schemas and validateSurfaceResult, rendered by a bx- component; catalogue, axe, every theme; style-guide line |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-066-t01"></a>F-066-T01 — nerv-list-card surface and component, failing spec first | — | 0 h | Completed | [PR #368](https://github.com/voidbrain/bricks/pull/368) recorded; [PR #429](https://github.com/voidbrain/bricks/pull/429) implemented, queue BV; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-066.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-066-T01: [PR #368](https://github.com/voidbrain/bricks/pull/368) recorded; [PR #429](https://github.com/voidbrain/bricks/pull/429) implemented, queue BV; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-067"></a>[✨ F-067](#top)

**Editable table with paste and Markdown editor for 🏗️ Blueprints' BOM page**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-067-T03 — Release the version that carries F-067 (bx-edit-table, bx-markdown-editor) for 🏗️ Blueprints:F-004-T01 (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 🏗️ Blueprints:F-004-T01 needs an Angular page that edits BOM rows (part, quantity, supplier, link, owned), takes a pasted spreadsheet and writes notes in Markdown. Bricks has a data table (F-003-T06) but no editable table with paste, and no Markdown editor. Bricks first: these parts are built here. |
| **Reproduce** | The catalogue has no table whose cells are edited in place or that takes pasted rows, and no Markdown editor. |
| **Check** | `F-067-T01` editable table with paste and `F-067-T02` Markdown editor, each with tests and axe, in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-067-t03"></a>F-067-T03 — Release the version that carries F-067 (bx-edit-table, bx-markdown-editor) for 🏗️ Blueprints:F-004-T01 | — | 0 h | 1 h | Implemented; verification pending | library | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded |
| 🟢 Small | <a id="f-067-t05"></a>F-067-T05 — bx-edit-table: a choice column, a cell with a short fixed list | — | 0 h | 0 h | Implemented; verification pending | library | [PR #727](https://github.com/voidbrain/bricks/pull/727) built |
| 🟢 Small | **Total** | 2 h (2 of 6 steps) | 0 h (0 of 6 steps recorded) | 1 h | 4 of 6 completed | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-067-t01"></a>F-067-T01 — Editable table: edit rows in place, add and remove rows, paste rows from a spreadsheet | 1 h | 0 h | Completed | [PR #370](https://github.com/voidbrain/bricks/pull/370) planned; [PR #432](https://github.com/voidbrain/bricks/pull/432) implemented, branch queue/bu-1215; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-067-t02"></a>F-067-T02 — Markdown editor: write notes in Markdown with a preview | 1 h | 0 h | Completed | [PR #370](https://github.com/voidbrain/bricks/pull/370) planned; [PR #432](https://github.com/voidbrain/bricks/pull/432) implemented, branch queue/bu-1215; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-067-t04"></a>F-067-T04 — bx-edit-table gives text and link columns the free width, and number and yes/no columns only what they need | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-067-t06"></a>F-067-T06 — The Markdown preview draws tables | — | 0 h | Completed | [PR #685](https://github.com/voidbrain/bricks/pull/685) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-067.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-067-T01: [PR #370](https://github.com/voidbrain/bricks/pull/370) planned; [PR #432](https://github.com/voidbrain/bricks/pull/432) implemented, branch queue/bu-1215; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-067-T02: [PR #370](https://github.com/voidbrain/bricks/pull/370) planned; [PR #432](https://github.com/voidbrain/bricks/pull/432) implemented, branch queue/bu-1215; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-067-T03: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded · F-067-T04: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-067-T05: [PR #727](https://github.com/voidbrain/bricks/pull/727) built · F-067-T06: [PR #685](https://github.com/voidbrain/bricks/pull/685) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-068"></a>[✨ F-068](#top)

**Reconcile Harness 14.2.0 -> 14.2.1**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.2.1 (2026-12-14) is a patch: the copied tools/work-items.mjs makes work:pr refuse a record ID of a JSON record unless --all-steps (B-175; a wrong call named 56 steps in one PR), tools/verification.mjs gains a JSDoc block, docs/agents/pull-requests.md names the step form. This repository is on 14.2.0 (stacked on #352) |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.1; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-068-t01"></a>F-068-T01 — Copy the changed files from v14.2.1 and move the stamp | — | 0 h | Completed | [PR #371](https://github.com/voidbrain/bricks/pull/371) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-068.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-068-T01: [PR #371](https://github.com/voidbrain/bricks/pull/371) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-069"></a>[✨ F-069](#top)

**A chart point's label can show the full date and time on a range over 48 h**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | formatChartTime (projects/bricks/components/chart-base.ts) labels a point HH:mm within a 48 h span and only MM-DD beyond it, so a point on a week-long line chart cannot say its time. 🛒 Grover:F-029 (Grover:F-029-T05, finding from Grover#165) keeps its own localStamp helper for the full date and time until Bricks offers this. |
| **Reproduce** | A bx-line-chart over a range longer than 48 h: a point's label reads MM-DD with no time of day. |
| **Check** | A chart (bx-line-chart first) can label a point with the full date and time on a range over 48 h, in UTC or the viewer's local zone (F-016), opt-in so today's labels stay; unit tests in chart-base and a catalogue example; Grover told the version so Grover:F-029-T05 can drop localStamp. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-069-t01"></a>F-069-T01 — Offer a full date and time point label on a chart range over 48 h | — | 0 h | Completed | [PR #381](https://github.com/voidbrain/bricks/pull/381) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-069.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-069-T01: [PR #381](https://github.com/voidbrain/bricks/pull/381) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-070"></a>[✨ F-070](#top)

**bx-language-switch: an en/it language switch for every app**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The owner uses every module in Italian (nerv:F-008, owner 2026-11-26) and FPVBuddy opens F-108 for an Italian interface with a language switch. Searched 2026-12-14: Bricks has no language switch (the Bricks docs, catalogue and components name none), and NERV's `nerv-language-control` is a project-local select. A switch used by more than one app belongs in Bricks (owner: Bricks first). |
| **Reproduce** | Search `projects/bricks/components` and the STYLE-GUIDE for a language or locale switch: none. FPVBuddy F-108-T02 needs one. |
| **Check** | A `bx-language-switch` component (English and Italian by default, other `options` allowed) built on native radios: named group, keyboard, screen-reader names; tested in Bricks (unit, browser, axe) and released; FPVBuddy F-108-T03 only wires it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-070-t01"></a>F-070-T01 — bx-language-switch (en, it) with keyboard and screen-reader names, tested and released | — | 0 h | Completed | [PR #389](https://github.com/voidbrain/bricks/pull/389) recorded; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-070.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-070-T01: [PR #389](https://github.com/voidbrain/bricks/pull/389) recorded; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-071"></a>[✨ F-071](#top)

**Reconcile Harness 14.2.1 -> 14.2.2**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.2.2 (2026-12-14) is a patch, released at agent speed: the copied tools/merge-when-green.mjs regenerates the archive recap in a merge train (B-177, which broke Bricks train #384) and, in an Angular project, tools/check-conventions.mjs skips files git ignores (B-176). This repository is on 14.2.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.2; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-071-t01"></a>F-071-T01 — Copy the changed files from v14.2.2 and move the stamp | — | 0 h | Completed | [PR #392](https://github.com/voidbrain/bricks/pull/392) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-071.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-071-T01: [PR #392](https://github.com/voidbrain/bricks/pull/392) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-072"></a>[✨ F-072](#top)

**bx-group-panel: a per-item actions menu beside the panel-wide actions**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-185-T18 (Queue NWK, 2026-12-15) needs Park and Move to queue N on each step of a batch panel; bx-group-panel takes actions for the whole group only. |
| **Reproduce** | Render a bx-group-panel with items: there is no way to give one item its own actions. |
| **Check** | Each item can carry its own actions menu (bx-menu), keyboard reachable, named for screen readers, emitting the item and action; catalogue demo; unit and e2e tests with axe in every theme |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-072-t01"></a>F-072-T01 — Per-item actions menu in bx-group-panel | — | 0 h | Completed | [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-072.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-072-T01: [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-073"></a>[✨ F-073](#top)

**bx-calendar: a lane for trains and landings at their expected merge time**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-191-T04 (Queue NWK, 2026-12-15) shows merge trains and landings on the Timeline calendar; bx-calendar has lanes only for owner sessions and night runs. |
| **Reproduce** | Give bx-calendar a train with an expected merge time: there is no lane or item kind for it. |
| **Check** | A landing item kind (a train or a single PR, its PR count, expected merge time, state) in its own lane, keyboard reachable, with an action event; catalogue demo; unit and e2e tests with axe in every theme |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-073-t01"></a>F-073-T01 — Landing item kind and lane in bx-calendar | — | 0 h | Completed | [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-073.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-073-T01: [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-074"></a>[✨ F-074](#top)

**Folded queue icons and pool marks take an owner kind (to do, to decide)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-178-T12 (Queue N2, 2026-12-14): owner steps show 🧑‍🔧 to do and 🤔 to decide everywhere in NERV except the river's folded queue icons and pool marks, which are Bricks parts that draw 🧑 from a yes/no owner flag. |
| **Reproduce** | Render bx-river folded queues and pool marks for an owner step: they show 🧑 whatever its kind. |
| **Check** | The parts take an owner kind (do, decide) instead of a boolean and draw 🧑‍🔧 or 🤔 with the matching screen-reader words; the boolean keeps working for older hosts; tests with axe |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-074-t01"></a>F-074-T01 — Owner kind on folded queue icons and pool marks | — | 0 h | Completed | [PR #456](https://github.com/voidbrain/bricks/pull/456) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-074-t02"></a>F-074-T02 — The browser test of the owner kinds waits until the river is drawn | — | 0 h | Completed | [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-074.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-074-T01: [PR #456](https://github.com/voidbrain/bricks/pull/456) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-074-T02: [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-077"></a>[✨ F-077](#top)

**bx-input and bx-select: number and empty values, and the phone keypad**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 📟 Grover:F-020-T03 (Queue BN, 2026-12-15) edits doses and thresholds: it needs a number input that gives a number or null and a decimal keypad on a phone, and selects whose values are numbers or none; bx-input and bx-select hold text only and bx-input has no inputmode. |
| **Reproduce** | Bind a number to a `type="number"` bx-input: it gives back a string; there is no way to set `inputmode`; a bx-select option's value must be a string. |
| **Check** | A number bx-input bound to a number or null gives a number, or null when emptied (strings stay strings), `inputMode` sets the keypad, bx-select options take number and null values; catalogue demo; unit and browser tests with axe in every theme; style guide and changelog |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-077-t01"></a>F-077-T01 — bx-input and bx-select hold numbers and empty values; bx-input takes inputMode | — | 0 h | Completed | [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-077.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-077-T01: [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-078"></a>[✨ F-078](#top)

**bx-sortable-list: a trailing-actions slot on each row**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-078-T01 — Trailing-actions slot on bx-sortable-list rows (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 🗺️ Hobo:F-027-T02 (Queue BN, 2026-12-15) puts its own buttons (edit, remove) at the end of each row of a sortable list; bx-sortable-list rows take a label only. |
| **Reproduce** | Render a bx-sortable-list: there is no place for a host's controls at the end of a row. |
| **Check** | Each row can carry the host's trailing actions (a projected template with the row's item), outside the drag handle, keyboard reachable without moving the row, named for screen readers; catalogue demo; unit and browser tests with axe in every theme; style guide and changelog |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-078-t01"></a>F-078-T01 — Trailing-actions slot on bx-sortable-list rows | — | 0 h | 0 h | Implemented; verification pending | library | [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-078.md) · [Notes](work/notes/F-078/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-078-T01: [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-079"></a>[✨ F-079](#top)

**App header: navigation links**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-079-T01 — Navigation links in the app header (after checking F-064) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 🗺️ Hobo:F-027-T02 (Queue BN, 2026-12-15) needs its section links in the app header; the Bricks header has no navigation. F-064 (the documented app shell) owns the header a new project starts from, so this builds on it: check F-064 first. |
| **Reproduce** | Start from the Bricks app shell and add section links to the header: there is no navigation part for them. |
| **Check** | The app header takes navigation links (label, link, the current one marked with aria-current and not by colour alone), wraps or folds on a phone, keyboard reachable; F-064's shell document names it; catalogue demo; unit and browser tests with axe in every theme; style guide and changelog |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-079-t01"></a>F-079-T01 — Navigation links in the app header (after checking F-064) | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-079.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-079-T01: [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-080"></a>[✨ F-080](#top)

**Board surface: an image item, in board format version 2**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-080-T02 — The owner removes a picture from the board (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 🗿 Clay:F-002-T07 (Queue BN, 2026-12-15) places pictures on its board; the board surface has boxes, notes, groups and arrows, no image. Owner decision 2026-12-15: "a", board format version 2, so the image item goes into the version-2 board contract. F-043-T03 (Queue BA, branch queue/ba-1215) writes that version 2 for pads, wires and tones: this step builds on it and never writes a second version 2. |
| **Reproduce** | Give the board surface an image: the version-1 schema refuses it (`additionalProperties: false`). |
| **Check** | An image item (source, alt text, position and size) in the version-2 board schema written by F-043-T03, validated, added and removed by the board operations, drawn with its alt text and moved by keyboard; version 1 unchanged; catalogue demo; unit and browser tests with axe in every theme; style guide and changelog |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-080-t02"></a>F-080-T02 — The owner removes a picture from the board | — | 0 h | 0 h | Implemented; verification pending | library | [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-080-t01"></a>F-080-T01 — Image item on the board, in the version-2 board contract | — | 0 h | Completed | [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #623](https://github.com/voidbrain/bricks/pull/623) opened by NERV; [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-080.md) · [Notes](work/notes/F-080/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-080-T01: [PR #419](https://github.com/voidbrain/bricks/pull/419) recorded; [PR #623](https://github.com/voidbrain/bricks/pull/623) opened by NERV; [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-080-T02: [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-082"></a>[✨ F-082](#top)

**Board: a freehand pen layer (pointer and pen strokes, undo, erase)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-082-T01 — Board: freehand pen strokes, undo and eraser in the board format (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-15: 🗿 Clay F-002-T03 (freehand drawing: a rough rectangle snaps to a box; voidbrain/Clay#35) was skipped because the board surface (nerv-board-card, F-021-T07, F-054) has no freehand pen. F-054-T05 (ellipse, line, lasso selection) and F-056-T02 (bx-tool-palette) are close but neither draws a stroke. Bricks first: Clay needs the pen here, not a Clay-only part. Consumer: 🗿 Clay F-002-T03. |
| **Reproduce** | In the catalogue board demo, press a pointer or pen on the board and drag: nothing is drawn; no pen tool, stroke item, undo or eraser exists |
| **Check** | A pen tool on the board surface draws freehand strokes with a pointer, touch or pen (pressure optional); undo of the last stroke and an eraser that removes the strokes it touches; the pen and eraser reachable by keyboard (a tool shortcut and a focusable control, as in bx-tool-palette); strokes serialised in the board format (a stroke item with its points, in the board version 2 schema and its validated operations, so a host such as Clay reads them back); unit and browser tests, axe clean in every theme, light and dark; catalogue demo |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-082-t01"></a>F-082-T01 — Board: freehand pen strokes, undo and eraser in the board format | — | 0 h | 0 h | Implemented; verification pending | library | [PR #431](https://github.com/voidbrain/bricks/pull/431) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-082.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-082-T01: [PR #431](https://github.com/voidbrain/bricks/pull/431) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-089"></a>[✨ F-089](#top)

**bx-proposal-card shows a line diff itself and can refuse one answer with its reason**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-089-T01 — bx-proposal-card: a line diff from two texts, and one answer refused with its reason (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Asked 2026-12-22 by 🗿 Clay from the review of voidbrain/Clay#69. The card (F-021-T04, closed) takes ready-made diff lines, at most 200, so each host works out the changed lines itself, and it cannot say that one answer is not possible. Clay has a working version: projects/clay/src/spec/diff.ts and projects/clay/src/prompt/agent-prompt.ts on its branch feat/f-004-t03-agent-prompt. Searched the same day: no open step covers it; B-026 and F-036-T01 only name the card, and bx-code-view (F-006-T11) has a Monaco diff. |
| **Reproduce** | Give bx-proposal-card two versions of a text: it has no input for them. Try to disable only Approve with a reason: it has no input for that either. |
| **Check** | Tests committed failing first: (1) the host gives the text before and after and the card shows the changed lines with a few around them; a line over 500 characters shows in pieces marked as going on, a final line break counts, and lines left out are counted in words; (2) the host can disable one answer (Approve) with a reason that is read with the choice, and a choice already made is taken back; (3) one answer per surface, also on a double click; (4) axe clean in every theme, Italian and English labels |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-089-t01"></a>F-089-T01 — bx-proposal-card: a line diff from two texts, and one answer refused with its reason | 2 h | 0 h | 0.5 h | Implemented; verification pending | library | [PR #745](https://github.com/voidbrain/bricks/pull/745) opened by NERV from coding/f-089-t01-2bf7cfa2 |
| 🟢 Small | **Total** | 2 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-089.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-089-T01: [PR #745](https://github.com/voidbrain/bricks/pull/745) opened by NERV from coding/f-089-t01-2bf7cfa2. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-091"></a>[✨ F-091](#top)

**bx-surface: the page may supply a recipe photo's image; the address check stays**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-091-T01 — bx-surface and bx-recipe-card take an optional image supplied by the page for a photo (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 𖣂 NERV's recipe photos sit at `/api/photos/<id>`, which needs a bearer token, and an `img` request cannot send one, so the photo never loads (nerv:B-468). The page can fetch the photo itself and hold it as a `blob:` address, but `bx-surface` accepts only `/api/photos/<id>` and refuses the whole recipe card with any other address (review of nerv#2416). That check is right and stays. Searched first: F-013 (image-choice, with its own address pattern) and F-080 (board images) do not cover it. |
| **Reproduce** | Give `bx-surface` a valid recipe surface whose photo address is `blob:…`: the card reads REJECTED. With `/api/photos/<id>` on a page that needs the token, the image stays broken. |
| **Check** | F-091-T01's acceptance, in a released version. Nothing changes for a page that supplies no image. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-091-t01"></a>F-091-T01 — bx-surface and bx-recipe-card take an optional image supplied by the page for a photo | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #622](https://github.com/voidbrain/bricks/pull/622) recorded; [PR #755](https://github.com/voidbrain/bricks/pull/755) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-091.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-091-T01: [PR #622](https://github.com/voidbrain/bricks/pull/622) recorded; [PR #755](https://github.com/voidbrain/bricks/pull/755) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-097"></a>[✨ F-097](#top)

**Harness 14.15.0: parallel PRs no longer conflict over maintenance reviews**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Every reviewed change rewrote one file, docs/agents/maintenance-review.json, so parallel PRs conflicted there. Harness 14.15.0 (project-harness B-227) writes each review to a file of its own. Owner 2026-12-23 in chat: "ok, update NERV and Bricks now, others with next change". |
| **Reproduce** | Two open PRs that each record a maintenance review conflict in docs/agents/maintenance-review.json. |
| **Check** | check-harness matches v14.15.0, and a review is written as a new file in docs/agents/maintenance-reviews/. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-097-t01"></a>F-097-T01 — Copy the changed files from v14.15.0 and move the stamp | — | 0 h | Completed | [PR #657](https://github.com/voidbrain/bricks/pull/657) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-097.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-097-T01: [PR #657](https://github.com/voidbrain/bricks/pull/657) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-104"></a>[✨ F-104](#top)

**Two ring meters in one place, one inside the other**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-104-T01 — Ring stack: a ring meter inside another (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 𖣂 NERV's header shows two allowance windows for each agent, each a ring with its reset time beside it, all on one line. Its owner, 2026-12-29: "can have session and week in 2 small lines or the 2 rings one inside other and 2 lines for the exp". |
| **Reproduce** | Open NERV's header with two agents that have a session and a week window: four rings and four times in a row. |
| **Check** | `bx-ring-stack` draws a second `bx-ring-meter` inside the first. Both keep their name, tooltip, value and tick, and read in every theme, light and dark. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-104-t01"></a>F-104-T01 — Ring stack: a ring meter inside another | 1 h | 0 h | 0 h | Implemented; verification pending | library | [PR #767](https://github.com/voidbrain/bricks/pull/767) built |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-104.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-104-T01: [PR #767](https://github.com/voidbrain/bricks/pull/767) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="f-003"></a>[✨ F-003](#top)

**Components, patterns and the live-view helper, on demand**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-003-T11 — bx-form-field in a row: equal control height and controls aligned at the bottom (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The approved structure names primitives (button, input, select, toggle, badge, tag), components (card, form field, list row, tabs, dialog, toast), patterns (status row, approval card, data table, filters, empty state), foundations (layout, icons) and a live-view helper (render once, update only changed values, keyed rows). Badge and card exist (F-002). The rest is added only on real demand: each step starts when a consuming project needs it and names that project. |
| **Reproduce** | The catalogue (`npm start`) shows the landed pieces in every theme; the data table and filter bar are in it since F-003-T06. |
| **Check** | Each added piece: tokens only, inputs and outputs only, unit tests, in the catalogue in every theme with axe passing, a style-guide line, and the consuming record that asked for it named in its step. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-003-t11"></a>F-003-T11 — bx-form-field in a row: equal control height and controls aligned at the bottom | — | 0 h | 1.5 h | Implemented; verification pending | library | [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #556; [PR #556](https://github.com/voidbrain/bricks/pull/556) opened by NERV; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟡 Medium | **Total** | 37.5 h (9 of 12 steps) | 0 h (0 of 12 steps recorded) | 1.5 h | 11 of 12 completed | | |

<details><summary>Done steps (11)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-003-t01"></a>F-003-T01 — Primitives: button, input, select, toggle, tag | 6 h | 0 h | Completed | [PR #7](https://github.com/voidbrain/bricks/pull/7) button, input, select, toggle and tag primitives (first consumer: NERV F-130 dashboard); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-003-t02"></a>F-003-T02 — Components: form field, list row, tabs | 5 h | 0 h | Completed | [PR #47](https://github.com/voidbrain/bricks/pull/47) T02 |
| — | <a id="f-003-t03"></a>F-003-T03 — Live-view helper: render once, update changed values, keyed rows | 4 h | 0 h | Completed | [PR #9](https://github.com/voidbrain/bricks/pull/9) framework-free live-view helper and catalogue demo (demand: NERV B-145 non-Angular live views); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-003-t04"></a>F-003-T04 — Dialog and toast | 5 h | 0 h | Completed | [PR #48](https://github.com/voidbrain/bricks/pull/48) T04 |
| — | <a id="f-003-t05"></a>F-003-T05 — Patterns: status row, approval card, empty state | 5 h | 0 h | Completed | [PR #50](https://github.com/voidbrain/bricks/pull/50) T05 |
| — | <a id="f-003-t06"></a>F-003-T06 — Patterns: data table and filters | 6 h | 0 h | Completed | [PR #52](https://github.com/voidbrain/bricks/pull/52) T06 |
| — | <a id="f-003-t07"></a>F-003-T07 — Foundations: layout and icons | 4 h | 0 h | Completed | [PR #8](https://github.com/voidbrain/bricks/pull/8) layout classes, breakpoints, safe-area tokens and the icon set; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-003-t08"></a>F-003-T08 — bx-data-table: a cell's sort value, so dates sort by day | 1 h | 0 h | Completed | [PR #224](https://github.com/voidbrain/bricks/pull/224) recorded; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-003-t09"></a>F-003-T09 — bx-data-table: group rows that fold, with a chevron button (aria-expanded), and the folds bound by the consumer | 1.5 h | 0 h | Completed | [PR #254](https://github.com/voidbrain/bricks/pull/254) recorded, NERV Queue B batch 9; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-003-t10"></a>F-003-T10 — bx-tabs: a tablist-only variant (tabs without panels), for 𖣂 NERV:F-178-T03 | — | 0 h | Completed | [PR #438](https://github.com/voidbrain/bricks/pull/438) recorded; [PR #441](https://github.com/voidbrain/bricks/pull/441) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-003-t12"></a>F-003-T12 — bx-data-table column options: no wrap, emphasis, muted; an action keeps its label on one line | — | 0 h | Completed | [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #558; [PR #558](https://github.com/voidbrain/bricks/pull/558) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-003.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-003-T01: [PR #7](https://github.com/voidbrain/bricks/pull/7) button, input, select, toggle and tag primitives (first consumer: NERV F-130 dashboard); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T02: [PR #47](https://github.com/voidbrain/bricks/pull/47) T02 · F-003-T03: [PR #9](https://github.com/voidbrain/bricks/pull/9) framework-free live-view helper and catalogue demo (demand: NERV B-145 non-Angular live views); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T04: [PR #48](https://github.com/voidbrain/bricks/pull/48) T04 · F-003-T05: [PR #50](https://github.com/voidbrain/bricks/pull/50) T05 · F-003-T06: [PR #52](https://github.com/voidbrain/bricks/pull/52) T06 · F-003-T07: [PR #8](https://github.com/voidbrain/bricks/pull/8) layout classes, breakpoints, safe-area tokens and the icon set; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T08: [PR #224](https://github.com/voidbrain/bricks/pull/224) recorded; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T09: [PR #254](https://github.com/voidbrain/bricks/pull/254) recorded, NERV Queue B batch 9; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-003-T10: [PR #438](https://github.com/voidbrain/bricks/pull/438) recorded; [PR #441](https://github.com/voidbrain/bricks/pull/441) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-003-T11: [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #556; [PR #556](https://github.com/voidbrain/bricks/pull/556) opened by NERV; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-003-T12: [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #558; [PR #558](https://github.com/voidbrain/bricks/pull/558) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### <a id="f-007"></a>[✨ F-007](#top)

**Hobo adoption: what bricks ships for Hobo**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-007-T03 — Migration note for Hobo and the release that carries it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Hobo writes its shared components for bricks (Hobo F-010 tracks its move). This record owns bricks' side: what Hobo needs and a migration note. Hobo's look (warm off-white, teal accent) is either `base` or a new theme, decided with the owner when the inventory is done. |
| **Reproduce** | Hobo has its own tokens in src/styles.scss; the [inventory](inventories/2026-12-02-hobo-ui.md) maps them and sets out the look options. |
| **Check** | An inventory of Hobo's tokens and components mapped to bricks; its look as a theme or `base` (owner's call); a migration note in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-007-t03"></a>F-007-T03 — Migration note for Hobo and the release that carries it | 3 h | 0 h | 3 h | Implemented; verification pending | adoption | 🤖 | [PR #425](https://github.com/voidbrain/bricks/pull/425) queue BO, awaiting CI; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟢 Small | <a id="f-007-t05"></a>F-007-T05 — Changelog: every app with bx-theme-switch will offer Hobo | — | 0 h | 0 h | Implemented; verification pending | library | 🤖 | [PR #425](https://github.com/voidbrain/bricks/pull/425) the changelog sentence (c5a04046, 839169ea); [PR #642](https://github.com/voidbrain/bricks/pull/642) released in 0.41.0; [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #688](https://github.com/voidbrain/bricks/pull/688) opened by NERV |
| 🟡 Medium | **Total** | 5 h (3 of 5 steps) | 0 h (0 of 5 steps recorded) | 3 h | 3 of 5 completed | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-007-t01"></a>F-007-T01 — Inventory Hobo's UI and map its tokens | 2 h | 0 h | Completed | [PR #55](https://github.com/voidbrain/bricks/pull/55) T01 |
| — | <a id="f-007-t02"></a>F-007-T02 — Owner picks Hobo's look: base or a Hobo theme | 0 h | 0 h | Completed | [PR #91](https://github.com/voidbrain/bricks/pull/91) owner chose B |
| — | <a id="f-007-t04"></a>F-007-T04 — bx-sortable-list: a trailing actions slot on each item (inventory gap H3) | — | 0 h | Completed | [PR #423](https://github.com/voidbrain/bricks/pull/423) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-007.md) · [Notes](work/notes/F-007/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #55](https://github.com/voidbrain/bricks/pull/55) T01 · F-007-T02: [PR #91](https://github.com/voidbrain/bricks/pull/91) owner chose B · F-007-T03: [PR #425](https://github.com/voidbrain/bricks/pull/425) queue BO, awaiting CI; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-007-T04: [PR #423](https://github.com/voidbrain/bricks/pull/423) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-007-T05: [PR #425](https://github.com/voidbrain/bricks/pull/425) the changelog sentence (c5a04046, 839169ea); [PR #642](https://github.com/voidbrain/bricks/pull/642) released in 0.41.0; [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #688](https://github.com/voidbrain/bricks/pull/688) opened by NERV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-008"></a>[✨ F-008](#top)

**Grover adoption: what bricks ships for Grover**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-008-T04 — Theme grover: Grover's green look in light and dark (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Grover (Angular) adopts bricks for its UI. This record owns bricks' side: an inventory of Grover's UI against bricks and a migration note in a released version. |
| **Reproduce** | Grover has its own styles and components. |
| **Check** | An inventory of Grover's tokens and components mapped to bricks; gaps planned in F-003; a migration note in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-008-t04"></a>F-008-T04 — Theme grover: Grover's green look in light and dark | — | 0 h | 0 h | Implemented; verification pending | — | [F-008-T02](#f-008-t02) | adoption | [PR #756](https://github.com/voidbrain/bricks/pull/756) recorded; [PR #758](https://github.com/voidbrain/bricks/pull/758) implemented; [PR #795](https://github.com/voidbrain/bricks/pull/795) opened by NERV from coding/f-008-t04-59b828f8 |
| 🟡 Medium | <a id="f-008-t02"></a>F-008-T02 — Migration note for Grover and the release that carries it | 2 h | 0 h | 2 h | Planned | [F-008-T04](#f-008-t04) | — | adoption | [PR #199](https://github.com/voidbrain/bricks/pull/199); [PR #756](https://github.com/voidbrain/bricks/pull/756) opened by NERV from coding/f-008-t02-4b56203e |
| 🟡 Medium | **Total** | 5 h (3 of 4 steps) | 0 h (0 of 4 steps recorded) | 2 h | 2 of 4 completed | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-008-t01"></a>F-008-T01 — Inventory Grover's UI against bricks | 2 h | 0 h | Completed | [PR #56](https://github.com/voidbrain/bricks/pull/56) T01 |
| — | <a id="f-008-t03"></a>F-008-T03 — Date, time and checkbox inputs for Grover (Gap G1) | 1 h | 0 h | Completed | [PR #148](https://github.com/voidbrain/bricks/pull/148) F-008-T03 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #56](https://github.com/voidbrain/bricks/pull/56) T01 · F-008-T02: [PR #199](https://github.com/voidbrain/bricks/pull/199); [PR #756](https://github.com/voidbrain/bricks/pull/756) opened by NERV from coding/f-008-t02-4b56203e · F-008-T03: [PR #148](https://github.com/voidbrain/bricks/pull/148) F-008-T03 · F-008-T04: [PR #756](https://github.com/voidbrain/bricks/pull/756) recorded; [PR #758](https://github.com/voidbrain/bricks/pull/758) implemented; [PR #795](https://github.com/voidbrain/bricks/pull/795) opened by NERV from coding/f-008-t04-59b828f8. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-06 |

</details>

---

### <a id="f-009"></a>[✨ F-009](#top)

**FPVBuddy adoption: what bricks ships for FPVBuddy**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 2.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-009-T02 — Migration note for FPVBuddy (after its Angular 22 upgrade) and the release that carries it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | FPVBuddy is on Angular 21; bricks' peer range is Angular ^22.3.0, so FPVBuddy installs bricks only after its own Angular 21 → 22 upgrade (FPVBuddy's backlog). bricks does not wait on it: the inventory and the note can be ready first. This record owns bricks' side only. |
| **Reproduce** | FPVBuddy has its own styles and components on Angular 21. |
| **Check** | An inventory of FPVBuddy's UI mapped to bricks; a migration note stating the Angular 22 prerequisite, in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-009-t02"></a>F-009-T02 — Migration note for FPVBuddy (after its Angular 22 upgrade) and the release that carries it | 2 h | 0 h | 2 h | Implemented; verification pending | adoption | [PR #757](https://github.com/voidbrain/bricks/pull/757) opened by NERV from coding/f-009-t02-5da16213 |
| 🟢 Small | <a id="f-009-t06"></a>F-009-T06 — Style guide: hiding a block button | — | 0 h | 0.25 h | Implemented; verification pending | adoption | [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #690](https://github.com/voidbrain/bricks/pull/690) opened by NERV |
| 🟡 Medium | **Total** | 5 h (3 of 6 steps) | 0 h (0 of 6 steps recorded) | 2.25 h | 4 of 6 completed | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-009-t01"></a>F-009-T01 — Inventory FPVBuddy's UI against bricks | 2 h | 0 h | Completed | [PR #136](https://github.com/voidbrain/bricks/pull/136) implemented |
| — | <a id="f-009-t03"></a>F-009-T03 — bx-button fills its container's width when asked (a block button) | 1 h | 0 h | Completed | [PR #366](https://github.com/voidbrain/bricks/pull/366) recorded; [PR #526](https://github.com/voidbrain/bricks/pull/526) queue coding job; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-009-t04"></a>F-009-T04 — bx-nav-bar: a bottom route bar for phone apps | — | 0 h | Completed | [PR #450](https://github.com/voidbrain/bricks/pull/450) recorded; [PR #456](https://github.com/voidbrain/bricks/pull/456) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-009-t05"></a>F-009-T05 — A display (headline) font token | — | 0 h | Completed | [PR #450](https://github.com/voidbrain/bricks/pull/450) recorded; [PR #456](https://github.com/voidbrain/bricks/pull/456) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-009.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-009-T01: [PR #136](https://github.com/voidbrain/bricks/pull/136) implemented · F-009-T02: [PR #757](https://github.com/voidbrain/bricks/pull/757) opened by NERV from coding/f-009-t02-5da16213 · F-009-T03: [PR #366](https://github.com/voidbrain/bricks/pull/366) recorded; [PR #526](https://github.com/voidbrain/bricks/pull/526) queue coding job; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-009-T04: [PR #450](https://github.com/voidbrain/bricks/pull/450) recorded; [PR #456](https://github.com/voidbrain/bricks/pull/456) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-009-T05: [PR #450](https://github.com/voidbrain/bricks/pull/450) recorded; [PR #456](https://github.com/voidbrain/bricks/pull/456) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-009-T06: [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #690](https://github.com/voidbrain/bricks/pull/690) opened by NERV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### <a id="f-017"></a>[✨ F-017](#top)

**Work graph component: cards in queue order, dependency lines, critical path**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-017-T29 — bx-work-graph: an edge tone (ok, decision, dim, faded) so a host colours or dims one line, for the Sephirot routes (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner request 2026-11-27 (chat, "ok" to record it across three repositories): one view of the solution's work as a dependency graph, the critical path highlighted and each step's slack shown, laid out in swimlanes by who acts, with two looks (plain, and an Eva "skill tree" skin where finishing a step "unlocks" what depends on it). Explicitly not a Gantt (no calendar dates: work starts when an agent slot frees or the owner has time) and not PERT (no three-point estimates: one estimate per step, plus the recorded actual time). No equivalent record existed in the three repositories (searched `critical path`, `dependency graph`, `swimlane`, `skill tree` in docs on origin/main). Three records: 🚦 coordinator:F-026 (the computation and its read contract), 🧱 bricks:F-017 (the graph component), 𖣂 nerv:F-160 (the view on the "Work across projects" card, nerv:F-147, and the skin). This record is the component: a plain SVG dependency graph (docs/decisions/charts.md), keyboard-accessible, with a text list fallback, tokens and light/dark, that shares F-015's sortable interaction for the in-lane drag. Related: [F-015](work/records/F-017.md#f-015), coordinator:F-026, nerv:F-160. |
| **Reproduce** | Bricks has charts and (planned, F-015) a sortable list, but no component that draws nodes and dependencies, marks a critical path or reorders inside a lane. |
| **Check** | bx-work-graph draws cards in queue order (rank) with dependency lines and the critical path from a generic input, has a text list (F-017-T01 to T04), has the Workshop v2 card (title opens, checkbox, ⋯ menu, drag-handle room, Eva state glyph; T06), and ships in a release (T05). No dates, no PERT. Re-planned 2026-12-02: the owner's Workshop v2 decision (nerv:F-164) replaced lanes, dependency-depth columns and the in-lane reorder. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-017-t29"></a>F-017-T29 — bx-work-graph: an edge tone (ok, decision, dim, faded) so a host colours or dims one line, for the Sephirot routes | 2 h | 0 h | 2 h | Implemented; verification pending | library | [PR #433](https://github.com/voidbrain/bricks/pull/433) implemented; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟢 Small | <a id="f-017-t33"></a>F-017-T33 — bx-work-graph: an 'outside' highlight for a card the host's filters leave out | — | 0 h | 1 h | Planned | library | [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded |
| 🟢 Small | <a id="f-017-t35"></a>F-017-T35 — bx-work-graph tree: group rows that move and rows that drag | — | 0 h | 0 h | Implemented; verification pending | library | [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟡 Medium | **Total** | 45.5 h (21 of 36 steps) | 3 h (2 of 36 steps recorded) | 3 h | 33 of 36 completed | | |

<details><summary>Done steps (33)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-017-t01"></a>F-017-T01 — Decision note: the work graph component's inputs, layout and skin hook | 0.5 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| — | <a id="f-017-t02"></a>F-017-T02 — Layout function for the work graph, failing test first | 3 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| — | <a id="f-017-t03"></a>F-017-T03 — bx-work-graph: the drawing, the text list and node selection | 3 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| — | <a id="f-017-t04"></a>F-017-T04 — Lay the work graph out by queue order, with dependency lines | 2.5 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #68](https://github.com/voidbrain/bricks/pull/68); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| — | <a id="f-017-t05"></a>F-017-T05 — Release the work graph component | 0.5 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #70](https://github.com/voidbrain/bricks/pull/70) plan; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-017-t06"></a>F-017-T06 — Work graph card: title opens, checkbox, ⋯ menu, drag-handle room, Eva state glyph | 2 h | 0 h | Completed | [PR #69](https://github.com/voidbrain/bricks/pull/69); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| — | <a id="f-017-t07"></a>F-017-T07 — Work graph: translatable text, a focus output for lineage, and optional card controls | 2.5 h | 1.5 h (stated) | Completed | [PR #71](https://github.com/voidbrain/bricks/pull/71) plan; [PR #126](https://github.com/voidbrain/bricks/pull/126) failing tests first (8106956), then labels, nodeFocus, highlight, selectable/menu and focusNode |
| — | <a id="f-017-t08"></a>F-017-T08 — Lines routed in the gaps between cards, with an arrowhead at each target | 3.5 h | 0 h | Completed | [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #92](https://github.com/voidbrain/bricks/pull/92) visible-lines rule; [PR #97](https://github.com/voidbrain/bricks/pull/97) line modes |
| — | <a id="f-017-t09"></a>F-017-T09 — Highlight roles and a kept focus: what a card needs, what waits on it | 2.5 h | 1.5 h (stated) | Completed | [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #128](https://github.com/voidbrain/bricks/pull/128) failing tests first (1240cba), then the kept focus and the needs/waits roles |
| — | <a id="f-017-t10"></a>F-017-T10 — Any node and edge kind, for the Sephirot and Boards | 3 h | 0 h | Completed | [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #147](https://github.com/voidbrain/bricks/pull/147) implemented |
| — | <a id="f-017-t11"></a>F-017-T11 — The work graph's layouts: situation tree, matrix with Kanban columns, treemap, tree and list rows | 3 h | 0 h | Completed | [PR #86](https://github.com/voidbrain/bricks/pull/86) recorded; [PR #132](https://github.com/voidbrain/bricks/pull/132) implemented |
| — | <a id="f-017-t12"></a>F-017-T12 — A card's coloured area zone holding the project icon; one colour and pattern per area | 2 h | 0 h | Completed | [PR #89](https://github.com/voidbrain/bricks/pull/89) recorded; [PR #90](https://github.com/voidbrain/bricks/pull/90) band and skins recorded; [PR #144](https://github.com/voidbrain/bricks/pull/144) implemented |
| — | <a id="f-017-t13"></a>F-017-T13 — The work graph reports what is on screen and scrolls to a step; a list row marks itself in view | 2 h | 0 h | Completed | [PR #93](https://github.com/voidbrain/bricks/pull/93) recorded; [PR #131](https://github.com/voidbrain/bricks/pull/131) implemented |
| — | <a id="f-017-t14"></a>F-017-T14 — The work graph colours treemap boxes by project or area, with a colour legend | 2 h | 0 h | Completed | [PR #143](https://github.com/voidbrain/bricks/pull/143) implemented |
| — | <a id="f-017-t15"></a>F-017-T15 — bx-work-graph: lasso, Ctrl/Cmd-click and Shift-click selection | 3 h | 0 h | Completed | [PR #173](https://github.com/voidbrain/bricks/pull/173); [PR #179](https://github.com/voidbrain/bricks/pull/179) |
| — | <a id="f-017-t16"></a>F-017-T16 — bx-work-graph and bx-step-card: queue mark with a runner icon; Matrix rows by lane | — | 0 h | Completed | [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #225](https://github.com/voidbrain/bricks/pull/225) batch 11; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-017-t17"></a>F-017-T17 — bx-work-graph matrix: fold a row or column head | 1.5 h | 0 h | Completed | [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 |
| — | <a id="f-017-t18"></a>F-017-T18 — bx-work-graph kanban: a To verify column | 1 h | 0 h | Completed | [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 |
| — | <a id="f-017-t19"></a>F-017-T19 — bx-work-graph treemap: colour by category and box size by hours or steps | 1.5 h | 0 h | Completed | [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 |
| — | <a id="f-017-t20"></a>F-017-T20 — bx-work-graph: move earlier and later buttons on a card | 1.5 h | 0 h | Completed | [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 |
| — | <a id="f-017-t21"></a>F-017-T21 — bx-work-graph: matrix cells draw the full step card | — | 0 h | Completed | [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0 |
| — | <a id="f-017-t22"></a>F-017-T22 — bx-work-graph: tree and list rows take the host's row body, move and menu | — | 0 h | Completed | [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #627](https://github.com/voidbrain/bricks/pull/627) opened by NERV; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed |
| — | <a id="f-017-t23"></a>F-017-T23 — bx-work-graph: host content in a matrix head and a folded cell | — | 0 h | Completed | [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-017-t24"></a>F-017-T24 — bx-work-graph: the treemap drills down by project and area | — | 0 h | Completed | [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-017-t25"></a>F-017-T25 — bx-work-graph and bx-step-card: a waiting mark for a step done but not finished | — | 0 h | Completed | [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0 |
| — | <a id="f-017-t26"></a>F-017-T26 — bx-work-graph: the card menu opens on right click and a touch long press | — | 0 h | Completed | [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0 |
| — | <a id="f-017-t27"></a>F-017-T27 — bx-work-graph queue layout: the full card fits NERV's Graph (move buttons clear of the meta, host names in labels, wrapped titles, a style per line kind) | 3 h | 0 h | Completed | [PR #292](https://github.com/voidbrain/bricks/pull/292) recorded; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-017-t28"></a>F-017-T28 — bx-work-graph: fold and open an area of the graph, with Collapse all and Expand all over every area | — | 0 h | Completed | [PR #436](https://github.com/voidbrain/bricks/pull/436) implemented; adopted from queue/by-1215 alone; review 2026-12-17 asked for changes, made 2026-12-22; code not landed; [PR #468](https://github.com/voidbrain/bricks/pull/468) step recorded on main without its code; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-017-t30"></a>F-017-T30 — bx-work-graph treemap: a light group keeps its steps visible | — | 0 h | Completed | [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #557](https://github.com/voidbrain/bricks/pull/557) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 |
| — | <a id="f-017-t31"></a>F-017-T31 — bx-step-card and bx-work-graph: a host tooltip on a card and a row | — | 0 h | Completed | [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #559](https://github.com/voidbrain/bricks/pull/559) opened by NERV; [PR #576](https://github.com/voidbrain/bricks/pull/576) derived closing 2026-12-21; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release |
| — | <a id="f-017-t32"></a>F-017-T32 — bx-work-graph: pick order on the checkbox and per-card select and menu | — | 0 h | Completed | [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) unpushed work found, branch pushed; [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-017-t34"></a>F-017-T34 — bx-work-graph: pass a host's accessible name to each card and row | — | 0 h | Completed | [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #561; [PR #561](https://github.com/voidbrain/bricks/pull/561) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release |
| — | <a id="f-017-t36"></a>F-017-T36 — Search marks in the title of a row card | — | 0 h | Completed | [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded; [PR #717](https://github.com/voidbrain/bricks/pull/717) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-017.md) · [Notes](work/notes/F-017/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-017-T01: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T02: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T03: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T04: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #68](https://github.com/voidbrain/bricks/pull/68); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T05: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #70](https://github.com/voidbrain/bricks/pull/70) plan; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-017-T06: [PR #69](https://github.com/voidbrain/bricks/pull/69); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T07: [PR #71](https://github.com/voidbrain/bricks/pull/71) plan; [PR #126](https://github.com/voidbrain/bricks/pull/126) failing tests first (8106956), then labels, nodeFocus, highlight, selectable/menu and focusNode · F-017-T08: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #92](https://github.com/voidbrain/bricks/pull/92) visible-lines rule; [PR #97](https://github.com/voidbrain/bricks/pull/97) line modes · F-017-T09: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #128](https://github.com/voidbrain/bricks/pull/128) failing tests first (1240cba), then the kept focus and the needs/waits roles · F-017-T10: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #147](https://github.com/voidbrain/bricks/pull/147) implemented · F-017-T11: [PR #86](https://github.com/voidbrain/bricks/pull/86) recorded; [PR #132](https://github.com/voidbrain/bricks/pull/132) implemented · F-017-T12: [PR #89](https://github.com/voidbrain/bricks/pull/89) recorded; [PR #90](https://github.com/voidbrain/bricks/pull/90) band and skins recorded; [PR #144](https://github.com/voidbrain/bricks/pull/144) implemented · F-017-T13: [PR #93](https://github.com/voidbrain/bricks/pull/93) recorded; [PR #131](https://github.com/voidbrain/bricks/pull/131) implemented · F-017-T14: [PR #143](https://github.com/voidbrain/bricks/pull/143) implemented · F-017-T15: [PR #173](https://github.com/voidbrain/bricks/pull/173); [PR #179](https://github.com/voidbrain/bricks/pull/179) · F-017-T16: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #225](https://github.com/voidbrain/bricks/pull/225) batch 11; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-017-T17: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 · F-017-T18: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 · F-017-T19: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 · F-017-T20: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 · F-017-T21: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0 · F-017-T22: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #627](https://github.com/voidbrain/bricks/pull/627) opened by NERV; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed · F-017-T23: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-017-T24: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-017-T25: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0 · F-017-T26: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0 · F-017-T27: [PR #292](https://github.com/voidbrain/bricks/pull/292) recorded; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-017-T28: [PR #436](https://github.com/voidbrain/bricks/pull/436) implemented; adopted from queue/by-1215 alone; review 2026-12-17 asked for changes, made 2026-12-22; code not landed; [PR #468](https://github.com/voidbrain/bricks/pull/468) step recorded on main without its code; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-017-T29: [PR #433](https://github.com/voidbrain/bricks/pull/433) implemented; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-017-T30: [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #557](https://github.com/voidbrain/bricks/pull/557) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 · F-017-T31: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #559](https://github.com/voidbrain/bricks/pull/559) opened by NERV; [PR #576](https://github.com/voidbrain/bricks/pull/576) derived closing 2026-12-21; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release · F-017-T32: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) unpushed work found, branch pushed; [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-017-T33: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded · F-017-T34: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #561; [PR #561](https://github.com/voidbrain/bricks/pull/561) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release · F-017-T35: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded · F-017-T36: [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded; [PR #717](https://github.com/voidbrain/bricks/pull/717) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-27 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-043"></a>[✨ F-043](#top)

**Blueprints adoption: what bricks ships for 🏗️ Blueprints**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-043-T04 — Wiring board: a tone per part, pad or wire (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "blueprints all yes", yes to every recommendation of the 🏗️ Blueprints evaluation (coordinator `docs/ideas/blueprints.md`, "Evaluation (F-027-T05, 2026-12-10)"). Every UI part of the blueprint page is built in bricks first: a drop zone, a 3D viewer for STL, 3MF and GLB, and pads, pad-to-pad wires and a tone per item on the board surface. bricks 0.20.0 has no file or 3D viewer, and its board surface (F-021-T07) has boxes, notes, groups and arrows but no pads or tones. This record owns bricks' side only. |
| **Reproduce** | In the catalogue there is no file drop zone, no 3D model viewer, and a board surface box has no pads, no wire from pad to pad and no per-item tone. |
| **Check** | `F-043-T01` `bx-file-drop`, `F-043-T02` `bx-model-viewer` (three.js, lazily loaded entry point) and the Wiring board `bx-wiring-board` (`F-043-T03` pads and pad-to-pad wires, `F-043-T04` tones), its own board on the F-054 board engine, each with tests and axe, in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-043-t04"></a>F-043-T04 — Wiring board: a tone per part, pad or wire | 0.5 h | 0 h | 0.25 h | Implemented; verification pending | adoption | [PR #437](https://github.com/voidbrain/bricks/pull/437) owner answer 2026-12-15; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟢 Small | <a id="f-043-t05"></a>F-043-T05 — Split queue/ba-1215: its parts other than the board go out in their own PRs from main | — | 0 h | 1 h | Planned | adoption | [PR #437](https://github.com/voidbrain/bricks/pull/437) owner answer 2026-12-15 |
| 🟢 Small | <a id="f-043-t06"></a>F-043-T06 — Viewer follow-ups: tests for the 3MF size cap and GLB texture disposal, axe on the error lines, Italian text | 1.5 h | 0 h | 0 h | Implemented; verification pending | library | [PR #537](https://github.com/voidbrain/bricks/pull/537) step recorded; [PR #750](https://github.com/voidbrain/bricks/pull/750) opened by NERV from coding/f-043-t06-29efc7ab; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded |
| 🟡 Medium | **Total** | 7 h (5 of 6 steps) | 0 h (0 of 6 steps recorded) | 1.25 h | 3 of 6 completed | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-043-t01"></a>F-043-T01 — bx-file-drop: drop or pick files, keyboard and axe | 1 h | 0 h | Completed | [PR #227](https://github.com/voidbrain/bricks/pull/227) planned; [PR #350](https://github.com/voidbrain/bricks/pull/350) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-043-t02"></a>F-043-T02 — bx-model-viewer: STL, 3MF and GLB with three.js, a lazily loaded entry point, orbit by pointer and keys | 2 h | 0 h | Completed | [PR #227](https://github.com/voidbrain/bricks/pull/227) planned; [PR #531](https://github.com/voidbrain/bricks/pull/531) owner answer recorded; [PR #536](https://github.com/voidbrain/bricks/pull/536) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release |
| — | <a id="f-043-t03"></a>F-043-T03 — Wiring board: pads and pad-to-pad wires | 2 h | 0 h | Completed | [PR #227](https://github.com/voidbrain/bricks/pull/227) planned; [PR #437](https://github.com/voidbrain/bricks/pull/437) owner answer 2026-12-15; [PR #442](https://github.com/voidbrain/bricks/pull/442) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-043.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-043-T01: [PR #227](https://github.com/voidbrain/bricks/pull/227) planned; [PR #350](https://github.com/voidbrain/bricks/pull/350) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-043-T02: [PR #227](https://github.com/voidbrain/bricks/pull/227) planned; [PR #531](https://github.com/voidbrain/bricks/pull/531) owner answer recorded; [PR #536](https://github.com/voidbrain/bricks/pull/536) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release · F-043-T03: [PR #227](https://github.com/voidbrain/bricks/pull/227) planned; [PR #437](https://github.com/voidbrain/bricks/pull/437) owner answer 2026-12-15; [PR #442](https://github.com/voidbrain/bricks/pull/442) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-043-T04: [PR #437](https://github.com/voidbrain/bricks/pull/437) owner answer 2026-12-15; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded · F-043-T05: [PR #437](https://github.com/voidbrain/bricks/pull/437) owner answer 2026-12-15 · F-043-T06: [PR #537](https://github.com/voidbrain/bricks/pull/537) step recorded; [PR #750](https://github.com/voidbrain/bricks/pull/750) opened by NERV from coding/f-043-t06-29efc7ab; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-053"></a>[✨ F-053](#top)

**Blueprint theme: paper, report layout, typewriter type and technical-drawing lines, light and dark**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-053-T02 — Blueprint theme: report layout and technical-drawing lines with dimension marks, catalogue pages (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~21:45 in chat, for 🏗️ Blueprints: 'blueprint style like paper, report, typewriter, technical drawings'. Bricks has base, plain, eva and simple themes; none looks like a drawing sheet or a typed report, and a look is a Bricks theme (Bricks first), never a Blueprints-only style. |
| **Reproduce** | Open the catalogue's theme switcher: base, plain, eva and simple only; no paper, typewriter or drawing-line look |
| **Check** | data-bx-theme='blueprint' in light (paper: off-white sheet, dark ink, faint grid) and dark (blueprint blue: deep blue sheet, white and cyan lines) with Auto; typewriter type (a self-hosted open-licence font in docs/licences.json, a monospace fallback); report layout (title block, numbered sections, ruled tables) and technical-drawing lines and dimension marks as theme styles on existing parts; WCAG AA (4.5:1 text, 3:1 UI parts), axe clean in both modes; catalogue pages in the theme; style guide Themes section and CHANGELOG; published in a release |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-053-t02"></a>F-053-T02 — Blueprint theme: report layout and technical-drawing lines with dimension marks, catalogue pages | — | 0 h | 3 h | Implemented; verification pending | library | [PR #316](https://github.com/voidbrain/bricks/pull/316) recorded; [PR #624](https://github.com/voidbrain/bricks/pull/624) opened by NERV; [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #775](https://github.com/voidbrain/bricks/pull/775) opened by NERV from coding/f-053-t02-ff4b4863 |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 3 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-053-t01"></a>F-053-T01 — Blueprint theme tokens in light (paper) and dark (blueprint blue), typewriter type, paper and grid backgrounds, axe contrast, catalogue switcher | — | 0 h | Completed | [PR #316](https://github.com/voidbrain/bricks/pull/316) recorded; [PR #331](https://github.com/voidbrain/bricks/pull/331) Bricks queue batch 5; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-053.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-053-T01: [PR #316](https://github.com/voidbrain/bricks/pull/316) recorded; [PR #331](https://github.com/voidbrain/bricks/pull/331) Bricks queue batch 5; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-053-T02: [PR #316](https://github.com/voidbrain/bricks/pull/316) recorded; [PR #624](https://github.com/voidbrain/bricks/pull/624) opened by NERV; [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #775](https://github.com/voidbrain/bricks/pull/775) opened by NERV from coding/f-053-t02-ff4b4863. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-096"></a>[✨ F-096](#top)

**Coding page: selected lines in the code view, and drop marks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-096-T01 — The code view tells which lines are selected, and holds a small bar beside them (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-23, for 𖣂 NERV's Coding page (NERV:F-174-T39 and T50): `bx-code-view` tells its host nothing about selected lines, and neither `bx-file-tree` nor any other part can say what a dragged file would do in each place; `bx-file-drop` is one zone of its own. |
| **Reproduce** | Read projects/bricks/components/code-view.ts, file-tree.ts and file-drop.ts on main 0cf825c4. |
| **Check** | Every step's acceptance; NERV's Coding page beside the owner's pictures coding-selection-1440.png, coding-selection-compare-1440.png and coding-drop-1440.png. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-096-t01"></a>F-096-T01 — The code view tells which lines are selected, and holds a small bar beside them | — | 0 h | 0 h | Implemented; verification pending | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #764](https://github.com/voidbrain/bricks/pull/764) built |
| 🟡 Medium | <a id="f-096-t02"></a>F-096-T02 — Drop marks: what a dragged file would do on a folder, over an area, or not at all | — | 0 h | 1.5 h | Planned | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 1.5 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-096.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-096-T01: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #764](https://github.com/voidbrain/bricks/pull/764) built · F-096-T02: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-056"></a>[✨ F-056](#top)

**Editor parts: a floating panel, a drawing tool palette and a theme switch**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 5.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-056-T02 — bx-tool-palette: a vertical tool strip, one tool active, shortcuts and tooltips (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~22:30 (via the coordinator), for 🗿 Clay: 'a Photoshop-style tool palette' (vertical strip, one tool active, shortcuts, tooltips), 'a floating panel you can drag and minimize by clicking its title bar, keeping its position' (🗺️ OpenBando has its own, not from Bricks), and 'a style switcher: switch the board's and the mock's Bricks theme live'. Bricks has none of these as parts: bx-toolbar is a horizontal row, the catalogue's theme switcher is three bx-select fields local to the catalogue app. |
| **Reproduce** | Search projects/bricks for a floating panel, a tool palette or a theme switch component: none |
| **Check** | bx-floating-panel, bx-tool-palette and bx-theme-switch in the library, each with a catalogue demo, unit and browser tests, axe clean in every theme, keyboard paths, Italian and English labels; released; 🗿 Clay and 🗺️ OpenBando adopt them |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-056-t02"></a>F-056-T02 — bx-tool-palette: a vertical tool strip, one tool active, shortcuts and tooltips | — | 0 h | 0.25 h | Implemented; verification pending | — | — | library | [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #422](https://github.com/voidbrain/bricks/pull/422) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-056-t06"></a>F-056-T06 — bx-floating-panel: the host sets and reads place and size after load | — | 0 h | 2 h | Implemented; verification pending | — | [F-056-T07](#f-056-t07) | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #742](https://github.com/voidbrain/bricks/pull/742) opened by NERV from coding/f-056-t06-47963d95; [PR #793](https://github.com/voidbrain/bricks/pull/793) opened by NERV from coding/f-056-t06-f82adbda |
| 🟡 Medium | <a id="f-056-t07"></a>F-056-T07 — bx-floating-panel: docks inside its area | — | 0 h | 3 h | Planned | [F-056-T06](#f-056-t06) | — | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 7 steps recorded) | 5.25 h | 4 of 7 completed | | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-056-t01"></a>F-056-T01 — bx-floating-panel: drag by the title bar, minimise by clicking it, position kept | — | 0 h | Completed | [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-056-t03"></a>F-056-T03 — bx-theme-switch: theme, mode and accent from the themes API, live | — | 0 h | Completed | [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #330](https://github.com/voidbrain/bricks/pull/330) Bricks queue batch 4; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release |
| — | <a id="f-056-t04"></a>F-056-T04 — bx-floating-panel: a cancelled drag does not swallow the next key on the title bar | — | 0 h | Completed | [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #593](https://github.com/voidbrain/bricks/pull/593) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) 0.40.0 release; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release |
| — | <a id="f-056-t05"></a>F-056-T05 — bx-dock: one column of panels that fold, reorder, float, snap back and resize | — | 0 h | Completed | [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-056.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-056-T01: [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-056-T02: [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #422](https://github.com/voidbrain/bricks/pull/422) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-056-T03: [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #330](https://github.com/voidbrain/bricks/pull/330) Bricks queue batch 4; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release · F-056-T04: [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #593](https://github.com/voidbrain/bricks/pull/593) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) 0.40.0 release; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release · F-056-T05: [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed · F-056-T06: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #742](https://github.com/voidbrain/bricks/pull/742) opened by NERV from coding/f-056-t06-47963d95; [PR #793](https://github.com/voidbrain/bricks/pull/793) opened by NERV from coding/f-056-t06-f82adbda · F-056-T07: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-103"></a>[✨ F-103](#top)

**Harness 14.16.0, and the architecture review due since 2026-12-26**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 7.25 h | — | — | 🤖 | — | ⏳ 🤔 |

💻 **→** Next: F-103-T01 — Reconcile Harness 14.16.0 from 14.15.0 and move the stamp (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The stamp is 14.15.0 and the template is at 14.16.0 (released 2026-12-27). The last architecture review is of 2026-11-26, and reviews.architecture.days is 30. |
| **Reproduce** | npm run check:freshness at 5e5151f9 |
| **Check** | check:freshness names neither the template version nor the architecture review |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-103-t01"></a>F-103-T01 — Reconcile Harness 14.16.0 from 14.15.0 and move the stamp | — | 0 h | 1 h | Implemented; verification pending | — | — | maintenance | 🤖 | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #749](https://github.com/voidbrain/bricks/pull/749) implemented |
| 🟢 Small | <a id="f-103-t02"></a>F-103-T02 — Architecture review with the outside-landscape comparison, due since 2026-12-26 | — | 0 h | 1 h | Planned | — | — | maintenance | 🤖 | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded |
| 🟢 Small | <a id="f-103-t03"></a>F-103-T03 — Harness 14.16.0 to 15.0.0: every rule has something behind it, and every check is on | — | 0 h | 0 h | Implemented; verification pending | — | — | maintenance | 🤖 | [PR #772](https://github.com/voidbrain/bricks/pull/772) built |
| 🟢 Small | <a id="f-103-t04"></a>F-103-T04 — The rules still open in docs/rules-enforced.json get their check, one by one | — | 0 h | 0.25 h | Implemented; verification pending | — | — | maintenance | 🤖 | [PR #772](https://github.com/voidbrain/bricks/pull/772) step planned; [PR #780](https://github.com/voidbrain/bricks/pull/780) opened by NERV from coding/f-103-t04-b014cc4f |
| 🟢 Small | <a id="f-103-t05"></a>F-103-T05 — Bring the always-loaded files under 3,500 tokens, and &#96;areas.md&#96; under 2,000 | — | 0 h | 0 h | Implemented; verification pending | — | — | maintenance | 🤖 | [PR #784](https://github.com/voidbrain/bricks/pull/784) built; [PR #786](https://github.com/voidbrain/bricks/pull/786) the queue's records joined |
| 🟡 Medium | <a id="f-103-t06"></a>F-103-T06 — Try Angular Aria on one part | — | 0 h | 4 h | Planned | — | — | maintenance | 🤖 | — |
| 🟢 Small | <a id="f-103-t07"></a>F-103-T07 — A decision page for outside libraries in Bricks | — | 0 h | 0 h | Implemented; verification pending | — | [F-103-T08](#f-103-t08) | maintenance | 🤖 | [PR #781](https://github.com/voidbrain/bricks/pull/781) opened by NERV from coding/f-103-t07-b1da6fc7 |
| 🟢 Small | <a id="f-103-t09"></a>F-103-T09 — Harness 16.0.1: dead code, literal colours and private data stop the pull request | — | 0 h | 0 h | Implemented; verification pending | — | — | maintenance | 🤖 | [PR #783](https://github.com/voidbrain/bricks/pull/783) built |
| 🟢 Small | <a id="f-103-t10"></a>F-103-T10 — Harness 17.0.0: a reading limit that refuses, and no way round the checks | — | 0 h | 0 h | Implemented; verification pending | — | — | maintenance | 🤖 | [PR #785](https://github.com/voidbrain/bricks/pull/785) built |
| 🟢 Small | <a id="f-103-t11"></a>F-103-T11 — Harness 18.0.1: procedure pages and findings have answers, heavy runs wait their turn | — | 0 h | 1 h | Implemented; verification pending | — | — | maintenance | 🤖 | [PR #812](https://github.com/voidbrain/bricks/pull/812) built |
| 🟢 Small | <a id="f-103-t08"></a>F-103-T08 — Owner: review docs/decisions/charts.md, docs/decisions/outside-libraries.md, docs/decisions/work-graph.md | — | 0 h | 0 h | Planned | [F-103-T07](#f-103-t07) | — | — | ⏳ 🤔 | [PR #781](https://github.com/voidbrain/bricks/pull/781) opened by NERV from coding/f-103-t07-b1da6fc7 |
| 🔴 Large | **Total** | — | 0 h (0 of 11 steps recorded) | 7.25 h | 0 of 11 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-103.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-103-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #749](https://github.com/voidbrain/bricks/pull/749) implemented · F-103-T02: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded · F-103-T03: [PR #772](https://github.com/voidbrain/bricks/pull/772) built · F-103-T04: [PR #772](https://github.com/voidbrain/bricks/pull/772) step planned; [PR #780](https://github.com/voidbrain/bricks/pull/780) opened by NERV from coding/f-103-t04-b014cc4f · F-103-T05: [PR #784](https://github.com/voidbrain/bricks/pull/784) built; [PR #786](https://github.com/voidbrain/bricks/pull/786) the queue's records joined · F-103-T07: [PR #781](https://github.com/voidbrain/bricks/pull/781) opened by NERV from coding/f-103-t07-b1da6fc7 · F-103-T08: [PR #781](https://github.com/voidbrain/bricks/pull/781) opened by NERV from coding/f-103-t07-b1da6fc7 · F-103-T09: [PR #783](https://github.com/voidbrain/bricks/pull/783) built · F-103-T10: [PR #785](https://github.com/voidbrain/bricks/pull/785) built · F-103-T11: [PR #812](https://github.com/voidbrain/bricks/pull/812) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="f-054"></a>[✨ F-054](#top)

**Board surface for diagrams: project cards, resizable rectangles, text labels, arrow styles, side snapping and spread arrow ends**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 10 h | — | — | 🤖 | — | — |

💻 **→** Next: F-054-T07 — Board: the diagram look, right-angle arrows, each alone from one card to another (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~22:00 (via the coordinator): 'when Clay is working, I want to create a schema of the NERV ecosystem', on 🗿 Clay's board (Clay:F-002-T05). The board surface (F-021-T07, nerv-board-card) has boxes, notes, groups and centre-to-centre arrows only: no resize operation, no free text label, no project card, one arrow style, no arrow end on a card's side and no spreading of arrows that meet at one point. |
| **Reproduce** | In the catalogue board demo: an item cannot be resized; arrows are solid only and aim at item centres; two arrows into the same item overlap |
| **Check** | The board schema and its validated operations gain: a resize operation with handles (pointer and keyboard); a text label item; a project card item (icon, title, description field); arrow styles solid, dashed and dotted; arrow ends snapped to a card's N, S, E or W side; several arrows meeting the same side point spread slightly apart. Unit and browser tests, axe clean in every theme, catalogue demo, released |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-054-t07"></a>F-054-T07 — Board: the diagram look, right-angle arrows, each alone from one card to another | — | 0 h | 4 h | Implemented; verification pending | — | [F-054-T08](#f-054-t08) | library | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟡 Medium | <a id="f-054-t08"></a>F-054-T08 — Board, diagram look: small cards say what they are in the middle, in their own colour, readable when the board is fitted | — | 0 h | 2 h | Implemented; verification pending | [F-054-T07](#f-054-t07) | — | library | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟡 Medium | <a id="f-054-t09"></a>F-054-T09 — bx-board-card takes an edit from its host and keeps the reader's view | — | 0 h | 2 h | Planned | — | — | library | — |
| 🟡 Medium | <a id="f-054-t10"></a>F-054-T10 — Board: a tight second row still gets its arrows around the cards | — | 0 h | 2 h | Implemented; verification pending | — | — | library | [PR #741](https://github.com/voidbrain/bricks/pull/741) opened by NERV from coding/f-054-t10-262db197 |
| 🟣 Very large | **Total** | — | 0 h (0 of 10 steps recorded) | 10 h | 6 of 10 completed | | | | |

<details><summary>Done steps (6)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-054-t01"></a>F-054-T01 — Board: resize operation with handles (pointer and keyboard) and a free text label item | — | 0 h | Completed | [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #327](https://github.com/voidbrain/bricks/pull/327) Bricks queue batch 2; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-054-t02"></a>F-054-T02 — Board: a project card item (icon, title, description field) | — | 0 h | Completed | [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #327](https://github.com/voidbrain/bricks/pull/327) Bricks queue batch 2; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-054-t03"></a>F-054-T03 — Board: arrow styles (solid, dashed, dotted) and ends snapped to a card's N, S, E or W side | — | 0 h | Completed | [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #328](https://github.com/voidbrain/bricks/pull/328) Bricks queue batch 3; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-054-t04"></a>F-054-T04 — Board: arrows meeting the same side point spread slightly apart; release | — | 0 h | Completed | [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #328](https://github.com/voidbrain/bricks/pull/328) Bricks queue batch 3; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release |
| — | <a id="f-054-t05"></a>F-054-T05 — Board: ellipse and line shapes, and lasso selection | — | 0 h | Completed | [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #406](https://github.com/voidbrain/bricks/pull/406) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-054-t06"></a>F-054-T06 — Board: an arrow takes a named theme colour, with a legend that says what each colour means | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-054.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-054-T01: [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #327](https://github.com/voidbrain/bricks/pull/327) Bricks queue batch 2; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-054-T02: [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #327](https://github.com/voidbrain/bricks/pull/327) Bricks queue batch 2; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-054-T03: [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #328](https://github.com/voidbrain/bricks/pull/328) Bricks queue batch 3; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-054-T04: [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #328](https://github.com/voidbrain/bricks/pull/328) Bricks queue batch 3; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release · F-054-T05: [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #406](https://github.com/voidbrain/bricks/pull/406) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-054-T06: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-054-T07: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-054-T08: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-054-T10: [PR #741](https://github.com/voidbrain/bricks/pull/741) opened by NERV from coding/f-054-t10-262db197. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-106"></a>[✨ F-106](#top)

**A pixel theme, like the screen of NERV Mosaico**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 9 h | — | — | 🤖 | — | — |

💻 **→** Next: F-106-T01 — Pictures of the pixel theme for the owner to choose from (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-29: "i like this chart v, maybe we need to plan a pixel theme for nerv too, like done with mosaico". NERV Mosaico's screen has a pixel look (a pixel font, square dots, no shadows, light and dark) that the owner likes; Bricks has seven themes and none of them is like it, so NERV's pages cannot match its own device. |
| **Reproduce** | projects/bricks/themes/themes.ts on main: base, plain, eva, simple, blueprint, hobo, grover. No theme has a pixel font or draws charts in square steps. |
| **Check** | A `pixel` theme in Bricks, chosen by the same theme menu as the others, light and dark; every component is readable and axe clean in it; NERV offers it on every page and its charts are drawn in blocks. Nothing is restyled inside a project. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-106-t01"></a>F-106-T01 — Pictures of the pixel theme for the owner to choose from | — | 0 h | 2 h | Planned | — | [F-106-T02](#f-106-t02) | library | [PR #771](https://github.com/voidbrain/bricks/pull/771) step planned |
| 🟡 Medium | <a id="f-106-t02"></a>F-106-T02 — The pixel theme: tokens, font and square shapes, light and dark | — | 0 h | 4 h | Planned | [F-106-T01](#f-106-t01) | [F-106-T03](#f-106-t03) | library | [PR #771](https://github.com/voidbrain/bricks/pull/771) step planned |
| 🟡 Medium | <a id="f-106-t03"></a>F-106-T03 — Charts and meters drawn in blocks under the pixel theme | — | 0 h | 3 h | Planned | [F-106-T02](#f-106-t02) | — | library | [PR #771](https://github.com/voidbrain/bricks/pull/771) step planned |
| 🟣 Very large | **Total** | — | 0 h (0 of 3 steps recorded) | 9 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-106.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-106-T01: [PR #771](https://github.com/voidbrain/bricks/pull/771) step planned · F-106-T02: [PR #771](https://github.com/voidbrain/bricks/pull/771) step planned · F-106-T03: [PR #771](https://github.com/voidbrain/bricks/pull/771) step planned. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="b-141"></a>[🐞 B-141](#top)

**The contract rule and the area notes say less than what is done**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h agent + 0.25 h owner | — | — | ⏳ | — | 🤔 |

🧑 **→** Next: [🤔](work/records/B-141.md) B-141-T02 — Owner decision: which additions to a contract schema keep its version (Planned).

| | |
|---|---|
| **Issue** | AGENTS.md says that editing an existing schema or its validation is a new contract version. Since 2026-12-21 board version 2 took optional fields and operations (colour, legend, look, images; F-054, F-080), the wiring board took kind and warning, and B-101 made the image address check of an existing schema stricter, all without a new version. docs/agents/areas.md also says that CI runs axe in the check job; it runs in the browser jobs. |
| **Reproduce** | git diff cef245aac 5e5151f9 -- projects/bricks/contract/surface.ts, against AGENTS.md (Architecture, the genUI surface contract) and docs/agents/areas.md (Browser tests) |
| **Check** | The rule says which additions keep the version and how a stricter check is announced, and the axe line names the browser jobs |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-141-t02"></a>B-141-T02 — Owner decision: which additions to a contract schema keep its version | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [B-141-T01](#b-141-t01) | maintenance | [🤔](work/records/B-141.md) | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded |
| 🟢 Small | <a id="b-141-t01"></a>B-141-T01 — AGENTS.md says which contract additions keep the version, as the owner answers; areas.md names the browser jobs for axe | — | 0 h | 0.5 h | Planned | [B-141-T02](#b-141-t02) | — | maintenance | ⏳ 🤖 | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.5 h agent + 0.25 h owner | 0 of 2 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-141.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-141-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded · B-141-T02: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

## Other changes

None yet.

## How to use this file

| Status | Requirements | Next statuses and conditions | Priority cue |
|---|---|---|---|
| **🔴 Open** | Reproducible bug or agreed capability; scope and next action recorded. | - **Investigate** if cause/scope is uncertain<br>- **Implemented** when code is complete<br>- **Blocked** if a named dependency prevents progress<br>- **Closed** if cancelled/superseded, with reason. | Coloured |
| **🟠 Investigate** | Report and unanswered question recorded; next diagnostic identified. | - **Open** when scope/cause is established<br>- **Implemented** when fixed<br>- **Blocked** if evidence/dependency is unavailable<br>- **Closed** if duplicate/not reproducible after documented investigation, with reason. | Coloured |
| **🟡 Implemented** | Code exists; required verification remains pending. | - **Verified** when all acceptance checks pass (automated ones: the merged PR's green CI run)<br>- Open or Investigate if a check fails<br>- **Blocked** if a required check cannot proceed. | Coloured |
| **🟢 Verified** | All acceptance checks passed; date, method and evidence recorded, including human/device checks when required. | - **Closed** when no action remains and resolution is recorded<br>- **Open** or **Investigate** if new evidence invalidates verification. Do not leave completed items here indefinitely. | Coloured |
| **🟣 Blocked** | Specific blocker, affected work/check and resume condition recorded. | - Return to **Open**, **Investigate** or **Implemented** when unblocked<br>- **Verified** only after all checks pass<br>- **Closed** if cancelled/superseded, with reason. | Grey ◻️ |
| **🔵 Closed** | Resolution recorded and item closed; the record stays in place (from F-154-T02; until then `work:close` archives it). | - **Open** or **Investigate** if reopened by new evidence<br>Retain ID, original Opened date and historical closure record. | Grey ◻️ |

Follow [Backlog rules](BACKLOG-RULES.md) for updating records, reconciling PR/CI evidence, stale-state review, closure/archiving, human dependencies and table validation. Preserve stable IDs and existing user edits.

Each item shows its ID and title, a summary table (status with its colour, priority, effort size; with source-owned records also remaining time, Depends on, Unlocks and Procedures and Decisions, 🧑 where the record or one of its ready steps waits on that kind of human action), the human or next action, and Issue / Reproduce / Check. Expand the closed details for next actions, estimate rationale, PR history, dates and verification. Effort, from the remaining agent hours (owner time apart): 🟢 Small ≤1 h · 🟡 Medium ≤4 h · 🔴 Large ≤8 h · 🟣 Very large more; work still estimated in days: 🟢 Small ≤1 day · 🟡 Medium 2–3 days · 🔴 Large ≥4 days. Status and verification evidence describe progress; effort is an estimate of work still required. A `---` line ends every item.
