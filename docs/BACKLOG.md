# <a id="top"></a>bricks backlog

Current work ledger, reviewed 28 December 2026 against main `36f34f87` ([log](archive/reconciliation-2026.md); every merged PR named, F-040-T02). Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 80.5 h agent + 0.5 h owner across 71 open steps of 25 features and 18 other records. 3 h of actual effort recorded on 2 steps. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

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

### <a id="b-096"></a>[🐞 B-096](#top)

**The River jumps when the past or the landers load late**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0.5 h agent + 0.25 h owner | — | — | 🤖 | — | — |

💻 **→** Next: B-096-T04 — bx-river: at the end of the river the area keeps its height, and a refresh keeps the reader there (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner, 2026-12-22, on the live River: "river loads past work in a separate xhr call in lazy mode. this forces 'now' to jump when past is ready. avoid loading in the above the top". bx-river draws the past, day lines, trains and the landing board above the now line, so whatever arrives there pushes everything under it down. |
| **Reproduce** | Show a bx-river without past trains, then give it landed trains and past batches: the now line moves down by their height. |
| **Check** | What arrives or grows above moves neither the now line nor the first visible card by more than 1 px, at 1440 and 390 px, in both orders of arrival. All of the past is drawn, above the now line, with nothing to open it. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-096-t03"></a>B-096-T03 — Owner: scroll the River on the iPhone and the Mac, 10 minutes: does it ever jump away? | — | 0 h | 0 h agent + 0.25 h owner | Implemented; verification pending | library | [🧑‍🔧](https://github.com/voidbrain/nerv/blob/main/docs/acceptance/owner-list-2026-12-30.md#sitting-river) | [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30; [PR #840](https://github.com/voidbrain/bricks/pull/840) what is left for the owner |
| 🟢 Small | <a id="b-096-t04"></a>B-096-T04 — bx-river: at the end of the river the area keeps its height, and a refresh keeps the reader there | — | 0 h | 0.25 h | Implemented; verification pending | library | 🤖 | [PR #699](https://github.com/voidbrain/bricks/pull/699) recorded; [PR #811](https://github.com/voidbrain/bricks/pull/811) opened by NERV from coding/b-096-t04-490aebcf; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | <a id="b-096-t05"></a>B-096-T05 — bx-river in WebKit: landers that go can leave 12 px of empty room above the river | — | 0 h | 0.25 h | Implemented; verification pending | library | 🤖 | [PR #710](https://github.com/voidbrain/bricks/pull/710) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | **Total** | — | 0 h (0 of 5 steps recorded) | 0.5 h agent + 0.25 h owner | 2 of 5 completed | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-096-t01"></a>B-096-T01 — bx-river keeps the reader's place as content arrives above, and folds the past into one line and its last train | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="b-096-t02"></a>B-096-T02 — bx-river draws the whole past above the now line, which never moves because of it; no open button | — | 0 h | Completed | [PR #658](https://github.com/voidbrain/bricks/pull/658) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30; [PR #840](https://github.com/voidbrain/bricks/pull/840) joined and closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-096.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-096-T01: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-096-T02: [PR #658](https://github.com/voidbrain/bricks/pull/658) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30; [PR #840](https://github.com/voidbrain/bricks/pull/840) joined and closed · B-096-T03: [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30; [PR #840](https://github.com/voidbrain/bricks/pull/840) what is left for the owner · B-096-T04: [PR #699](https://github.com/voidbrain/bricks/pull/699) recorded; [PR #811](https://github.com/voidbrain/bricks/pull/811) opened by NERV from coding/b-096-t04-490aebcf; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-096-T05: [PR #710](https://github.com/voidbrain/bricks/pull/710) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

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
| 🟡 Medium | **Total** | 25 h (13 of 17 steps) | 0 h (0 of 17 steps recorded) | 2 h | 16 of 17 completed | | | |

<details><summary>Done steps (16)</summary>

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
| — | <a id="f-029-t17"></a>F-029-T17 — Doc comment on calendar viewLabels | 0.25 h | 0 h | Completed | [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #689](https://github.com/voidbrain/bricks/pull/689) opened by NERV; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-029.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-029-T01: [PR #157](https://github.com/voidbrain/bricks/pull/157); [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T02: [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13, not started; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #240](https://github.com/voidbrain/bricks/pull/240) Queue A batch 21; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded · F-029-T03: [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded · F-029-T04: [PR #275](https://github.com/voidbrain/bricks/pull/275) Queue B batch 16; [PR #278](https://github.com/voidbrain/bricks/pull/278) closing sweep: kept; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded · F-029-T05: [PR #161](https://github.com/voidbrain/bricks/pull/161); [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-029-T06: [PR #166](https://github.com/voidbrain/bricks/pull/166); [PR #181](https://github.com/voidbrain/bricks/pull/181); [PR #198](https://github.com/voidbrain/bricks/pull/198); [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #570](https://github.com/voidbrain/bricks/pull/570) closed (owner-step triage) · F-029-T07: [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #570](https://github.com/voidbrain/bricks/pull/570) closed (owner-step triage); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-029-T08: [PR #158](https://github.com/voidbrain/bricks/pull/158); [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T09: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T10: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T11: [PR #206](https://github.com/voidbrain/bricks/pull/206) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T12: [PR #355](https://github.com/voidbrain/bricks/pull/355) records the step; [PR #409](https://github.com/voidbrain/bricks/pull/409) records NERV #1746 hitting the same gap; [PR #410](https://github.com/voidbrain/bricks/pull/410) implementation (Queue BG); [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 · F-029-T13: [PR #359](https://github.com/voidbrain/bricks/pull/359) recorded · F-029-T14: [PR #363](https://github.com/voidbrain/bricks/pull/363) recorded; [PR #373](https://github.com/voidbrain/bricks/pull/373) built and landed in train #444; status set on queue/qb-1216; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-029-T15: [PR #373](https://github.com/voidbrain/bricks/pull/373) recorded; [PR #458](https://github.com/voidbrain/bricks/pull/458) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-029-T16: [PR #383](https://github.com/voidbrain/bricks/pull/383) implementation; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-029-T17: [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #689](https://github.com/voidbrain/bricks/pull/689) opened by NERV; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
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
| 🔴 Open | 🔺 P1 | 🔴 Large | 6.75 h | — | — | 🤖 | — | — |

💻 **→** Next: B-106-T02 — A metro line takes the free row above a card when only an arrowhead stands in the gap behind it (Planned).

| | |
|---|---|
| **Issue** | With allLines on each dependency takes a rail lane of its own, 4 px from the next, so a plan of tens of batches with ten steps each fills the gaps with grey. The NERV owner, on the live River 2026-12-22, asked for the train or metro style, lateral. F-033-T55 built that style for the return lines only; its samples were too small to show this. |
| **Reproduce** | bx-river, 4 queues of 5 batches of 10 steps with many dependencies across queues, allLines true: parallel lines 4 px apart fill the gaps between the columns |
| **Check** | One line per batch waited for, splitting to its targets (ring at the start, dot at a split, arrow at the end), 2 px, rounded corners, a gap at a crossing; parallel lines at least 10 px apart; no line for a dependency implied by the queue's order or by another line; when a gap is full, words on the card and no line; seen by the owner on a real NERV screenshot at 1440 with a plan of the live size |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-106-t02"></a>B-106-T02 — A metro line takes the free row above a card when only an arrowhead stands in the gap behind it | — | 0 h | 0.25 h | Planned | — | — | library | [PR #747](https://github.com/voidbrain/bricks/pull/747) opened by NERV from coding/b-106-t02-e3fcd4dc; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | <a id="b-106-t03"></a>B-106-T03 — A line pointed at says why it is there | — | 0 h | 0.5 h | Planned | — | [B-106-T04](#b-106-t04) | library | [PR #633](https://github.com/voidbrain/bricks/pull/633) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🔴 Large | <a id="b-106-t04"></a>B-106-T04 — The lines are drawn after the cards, in small portions, and fade in | — | 0 h | 6 h | Planned | [B-106-T03](#b-106-t03) | — | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 8 steps recorded) | 6.75 h | 5 of 8 completed | | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-106-t01"></a>B-106-T01 — Metro lines for dependencies: one per batch waited for | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed |
| — | <a id="b-106-t05"></a>B-106-T05 — A picked card says what it waits on when its line has no room | — | 0 h | Completed | [PR #748](https://github.com/voidbrain/bricks/pull/748) opened by NERV from coding/b-106-t05-6f28d5a2; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="b-106-t06"></a>B-106-T06 — The River keeps room for its dependency lines where it scrolls sideways | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #719](https://github.com/voidbrain/bricks/pull/719) opened by NERV; [PR #815](https://github.com/voidbrain/bricks/pull/815) opened by NERV from coding/b-106-t06-4b3f4313; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="b-106-t07"></a>B-106-T07 — A batch's note can have a longer text for hover and press | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #656](https://github.com/voidbrain/bricks/pull/656) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |
| — | <a id="b-106-t08"></a>B-106-T08 — A dependency's line does not lose its place in a gap to an earlier line | — | 0 h | Completed | [PR #725](https://github.com/voidbrain/bricks/pull/725) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-106.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-106-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed · B-106-T02: [PR #747](https://github.com/voidbrain/bricks/pull/747) opened by NERV from coding/b-106-t02-e3fcd4dc; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-106-T03: [PR #633](https://github.com/voidbrain/bricks/pull/633) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-106-T04: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · B-106-T05: [PR #748](https://github.com/voidbrain/bricks/pull/748) opened by NERV from coding/b-106-t05-6f28d5a2; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-106-T06: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #719](https://github.com/voidbrain/bricks/pull/719) opened by NERV; [PR #815](https://github.com/voidbrain/bricks/pull/815) opened by NERV from coding/b-106-t06-4b3f4313; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-106-T07: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #656](https://github.com/voidbrain/bricks/pull/656) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 · B-106-T08: [PR #725](https://github.com/voidbrain/bricks/pull/725) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-072"></a>[🐞 B-072](#top)

**bx-work-graph edge tones browser test (F-017-T29) finds no decision line on a CI run**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | [F-017-T29](#f-017-t29) | 🤖 | — | — |

💻 **→** Next: B-072-T02 — Find the CI-only cause of the missing edge tones line: a report and trace of each failed browser test (Ready).

| | |
|---|---|
| **Issue** | On main CI run 49734115397 (bc6ca81c, the 0.35.0 release commit, 2026-12-16) the browser test 'bx-work-graph edge tones (F-017-T29)' failed in base and plain: no .bx-wg-line[data-tone=decision] within 5 s after scrollIntoViewIfNeeded (element not found); eva and simple passed, it passes locally and passed on the previous main run 49707277554. Candidate cause: bx-work-graph draws only the lines inside the measured on-screen window (onScreen, VIEW_MARGIN 400), measured on scroll and resize in a frame; a stale or late measure on a busy runner leaves the line out |
| **Reproduce** | gh run view 49734115397 -R voidbrain/bricks --log-failed: catalogue.spec.ts:5447 edge tones, base and plain. Not reproduced locally |
| **Check** | The test passes in 20 consecutive CI runs, or the cause is found and fixed with a test that fails first; nothing skipped or loosened |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-072-t02"></a>B-072-T02 — Find the CI-only cause of the missing edge tones line: a report and trace of each failed browser test | — | 0 h | 1 h | Ready | — | [F-017-T29](#f-017-t29) | library | [PR #466](https://github.com/voidbrain/bricks/pull/466) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 1 h | 1 of 2 completed | | | | |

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

### <a id="b-076"></a>[🐞 B-076](#top)

**bx-river-pool draws a collapsed group's milestones and cuts long time labels**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | [F-033-T15](#f-033-t15), [F-033-T22](#f-033-t22) | 🤖 | — | — |

💻 **→** Next: B-076-T01 — bx-river-pool draws a collapsed group's milestones and cuts long time labels (Planned).

| | |
|---|---|
| **Issue** | Found by 𖣂 NERV:B-435-T03 (NERV#1879, 2026-12-17; owner: 'why minimized days still show tasks?', 'word cut out'): a collapsed group still shows its milestone rows, and the time column is a fixed 6rem (the line at 6.5rem), so 'tomorrow ~02:05' loses its start. NERV works around both (openMilestones; a wrapped label) until this lands. |
| **Reproduce** | bx-river-pool with a collapsed group that has milestones, and a time label longer than 6rem (en 'tomorrow ~23:00 ▾', it 'la prossima settimana ▸'). |
| **Check** | A failing spec first: a collapsed group draws no milestone row; the time column and its line size to the longest label, uncut, en and it, at 390 and 1440 px |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-076-t01"></a>B-076-T01 — bx-river-pool draws a collapsed group's milestones and cuts long time labels | — | 0 h | 1.5 h | Planned | — | [F-033-T15](#f-033-t15), [F-033-T22](#f-033-t22) | library | [PR #470](https://github.com/voidbrain/bricks/pull/470) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | | | |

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

### <a id="b-092"></a>[🐞 B-092](#top)

**Dependabot alerts 6 and 7 (dompurify 3.4.17, SAFE_FOR_TEMPLATES bypass) have no fix: monaco-editor 0.58.0 pins and vendors the vulnerable copy**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-092-T02 — The editor's inner copy of the library is replaced by the fixed version before every build (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-21 full audit (FD-P): npm audit --omit=dev exit 1, 1 high and 1 moderate (GHSA-qm7q-q8h9-jg8q, GHSA-hrxw-jjj6-2g2j), both dompurify <= 3.4.18 through monaco-editor 0.58.0 (the latest stable; its package.json pins dompurify 3.4.17 exactly, and its ESM build vendors the same copy at esm/vs/base/browser/dompurify/dompurify.js). Dependabot opened alerts 6 and 7 on 2026-12-19 and its security update run 50525673896 failed: no fixable version while monaco pins it. Both advisories need SAFE_FOR_TEMPLATES; in the installed monaco ESM tree the option is named only inside the vendored dompurify.js itself, so no Monaco call site sets it (a grep, not a proof). monaco-editor is an optional peer of @voidbrain/bricks (code-view entry point, F-006-T11); consumers install their own copy. |
| **Reproduce** | npm audit --omit=dev; gh api repos/voidbrain/bricks/dependabot/alerts; grep -rln SAFE_FOR_TEMPLATES node_modules/monaco-editor/esm |
| **Check** | Either monaco-editor moves to a release whose dompurify is >= 3.5.0 (npm audit --omit=dev clean, alerts closed by Dependabot), or the owner dismisses alerts 6 and 7 as vulnerable code not used, with the grep evidence in the dismissal; the outcome is written in this record |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-092-t02"></a>B-092-T02 — The editor's inner copy of the library is replaced by the fixed version before every build | — | 0 h | 0 h | Implemented; verification pending | maintenance | 🤖 | [PR #773](https://github.com/voidbrain/bricks/pull/773) built |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 1 of 2 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-092-t01"></a>B-092-T01 — Owner decision: dismiss Dependabot alerts 6 and 7 as not used, or wait for a monaco-editor release with dompurify 3.5 | — | 0 h | Completed | [PR #553](https://github.com/voidbrain/bricks/pull/553) recorded by the 2026-12-21 full audit; [PR #626](https://github.com/voidbrain/bricks/pull/626) recorded |

</details>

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

### <a id="b-121"></a>[🐞 B-121](#top)

**River: what goes back is not said and drawn as the approved drawing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-121-T01 — River returns as the approved drawing: whole words, +N in the row, the hand, not in a queue, fixed outside the queues (Planned).

| | |
|---|---|
| **Issue** | Beside the return-lines drawing the NERV owner approved on 2026-12-22 (NERV docs/design/river-v2/return-lines-1440.png), with a plan as large as the live one: "carried from Q-01·1" is cut at 1440 px, the "+1" of more PRs stands on a row of its own, a PR sent back has an arrow in place of the hand, and a PR that is fixed outside the queues has no words. The owner on 2026-12-23: "nobody on it" becomes "not in a queue". |
| **Reproduce** | Open NERV's River at 1440 px with a lander that waits on four PRs, one of them sent back, and a step carried to the next batch |
| **Check** | The words of what went back are whole at 1440 and 390 px; "+N" stands in the chips' row; the sent-back icon is a hand; with no batch on it the card says "not in a queue" (dashed chip), or "fixed outside the queues" (plain red border) when the host says so |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-121-t01"></a>B-121-T01 — River returns as the approved drawing: whole words, +N in the row, the hand, not in a queue, fixed outside the queues | — | 0 h | 0.5 h | Planned | library | [PR #650](https://github.com/voidbrain/bricks/pull/650) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-121.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-121-T01: [PR #650](https://github.com/voidbrain/bricks/pull/650) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-130"></a>[🐞 B-130](#top)

**bx-message-log: the newest message goes out of view when the log gets less high**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-130-T01 — bx-message-log keeps its end in view as its own height changes (Planned).

| | |
|---|---|
| **Issue** | Seen in 𖣂 NERV's Home at 390 px: a question card appears below the log, the log gets less high, and the newest answer loses its last 71 px. The log scrolls to its end for a new message, not for a change of its own height. |
| **Reproduce** | Scroll `bx-message-log` to its end, then make its box less high. |
| **Check** | A browser test at 390 px: at the end the log stays at the end as its height changes both ways; a reader who scrolled up does not move. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-130-t01"></a>B-130-T01 — bx-message-log keeps its end in view as its own height changes | — | 0 h | 0.25 h | Planned | library | [PR #665](https://github.com/voidbrain/bricks/pull/665) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-130.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-130-T01: [PR #665](https://github.com/voidbrain/bricks/pull/665) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-24 |
| Verification | Pending |
| Reviewed | 2026-12-24 |

</details>

---

### <a id="f-006"></a>[✨ F-006](#top)

**NERV adoption: what bricks ships for NERV**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-006-T32 — bx-disclosure: a host can give the open row its own ground and padding (Planned).

| | |
|---|---|
| **Issue** | NERV is the first consumer: its genUI surfaces (F-002 ported them) and its Angular dashboard migration (NERV F-130). This record owns only bricks' side: the pieces NERV needs, released with a migration note. The switch itself is NERV's own record. |
| **Reproduce** | NERV renders its own surfaces (web/src/status-card.ts) and dashboard palette. |
| **Check** | An inventory of what NERV uses (tokens, palette combinations, components, surfaces) against bricks; the gaps NERV needs first planned as component steps; NERV's theme variants (light mode, five accents) available if the inventory confirms them; a migration note (token map, `rejected` instead of the global rejection log, fallback text inputs) in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-006-t32"></a>F-006-T32 — bx-disclosure: a host can give the open row its own ground and padding | — | 0 h | 0.25 h | Planned | library | [PR #646](https://github.com/voidbrain/bricks/pull/646) recorded; [PR #740](https://github.com/voidbrain/bricks/pull/740) opened by NERV from coding/f-006-t32-eec7553c; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | <a id="f-006-t36"></a>F-006-T36 — The runway card shows what NERV's own panel shows: steps without an estimate, blocks one can open, source problems | — | 0 h | 0 h | Implemented; verification pending | library | [PR #830](https://github.com/voidbrain/bricks/pull/830) built |
| 🟢 Small | **Total** | 39.5 h (19 of 36 steps) | 0 h (0 of 36 steps recorded) | 0.25 h | 34 of 36 completed | | |

<details><summary>Done steps (34)</summary>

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
| — | <a id="f-006-t27"></a>F-006-T27 — Compact bx-card that stretches to its row, and a 44 px bx-button for touch | 1 h | 0 h | Completed | [PR #616](https://github.com/voidbrain/bricks/pull/616) recorded; [PR #628](https://github.com/voidbrain/bricks/pull/628) built; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-006-t28"></a>F-006-T28 — A busy state for bx-button, bx-icon-button and a bx-menu item | — | 0 h | Completed | [PR #622](https://github.com/voidbrain/bricks/pull/622) recorded; [PR #692](https://github.com/voidbrain/bricks/pull/692) opened by NERV; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed |
| — | <a id="f-006-t29"></a>F-006-T29 — bx-file-tree: ask for a menu on a row, by right-click and by keyboard | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #691](https://github.com/voidbrain/bricks/pull/691) opened by NERV; [PR #792](https://github.com/voidbrain/bricks/pull/792) opened by NERV from coding/f-006-t29-d736e021; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-006-t30"></a>F-006-T30 — bx-code-view: open at a line, the line in view and marked | — | 0 h | Completed | [PR #728](https://github.com/voidbrain/bricks/pull/728) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-006-t31"></a>F-006-T31 — bx-git-graph: ask for a menu on a commit, by right-click and by keyboard, and mark a second commit | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #736](https://github.com/voidbrain/bricks/pull/736) opened by NERV from coding/f-006-t31-129f9086; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-006-t33"></a>F-006-T33 — bx-file-tree: a row that can be dragged out of the tree | — | 0 h | Completed | [PR #721](https://github.com/voidbrain/bricks/pull/721) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-006-t34"></a>F-006-T34 — bx-schema-diagram: a database's tables and their foreign keys, drawn | — | 0 h | Completed | [PR #723](https://github.com/voidbrain/bricks/pull/723) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-006-t35"></a>F-006-T35 — bx-button: its key and its description, said on the inner button | — | 0 h | Completed | [PR #731](https://github.com/voidbrain/bricks/pull/731) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-006.md) · [Notes](work/notes/F-006/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #13](https://github.com/voidbrain/bricks/pull/13) NERV UI inventory against bricks 0.3.0, recorded in F-006 (feeds nerv:F-130) · F-006-T02: [PR #20](https://github.com/voidbrain/bricks/pull/20) theme simple, data-bx-mode and data-bx-accent (20 combinations), catalogue switcher · F-006-T03: [PR #192](https://github.com/voidbrain/bricks/pull/192) · F-006-T04: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #16](https://github.com/voidbrain/bricks/pull/16) bx-card header (heading, meta slot, eva bar and glow tokens) and bx-stat · F-006-T05: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #17](https://github.com/voidbrain/bricks/pull/17) compact button, outlined/dashed badge, meter, disclosure, inline alert, bx-sr-only, bx-columns-phone · F-006-T06: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #18](https://github.com/voidbrain/bricks/pull/18) bx-timeline, bx-timeline-item, bx-avatar, bx-avatar-stack · F-006-T07: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #19](https://github.com/voidbrain/bricks/pull/19) bx-message-log, bx-message, bx-composer, bx-listbox (slash-command combobox) · F-006-T08: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #21](https://github.com/voidbrain/bricks/pull/21) --bx-brand-&#42; and --bx-series-&#42; semantic tokens · F-006-T09: [PR #94](https://github.com/voidbrain/bricks/pull/94) recorded; [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #225](https://github.com/voidbrain/bricks/pull/225) batch 11; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T10: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #197](https://github.com/voidbrain/bricks/pull/197) · F-006-T11: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #531](https://github.com/voidbrain/bricks/pull/531) owner answer recorded; [PR #535](https://github.com/voidbrain/bricks/pull/535) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-006-T12: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-006-T13: [PR #195](https://github.com/voidbrain/bricks/pull/195) · F-006-T14: [PR #125](https://github.com/voidbrain/bricks/pull/125) failing tests first (8fc84b8), then bx-icon-button and the Workshop icons · F-006-T15: [PR #146](https://github.com/voidbrain/bricks/pull/146) implemented · F-006-T16: [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #193](https://github.com/voidbrain/bricks/pull/193) · F-006-T17: [PR #171](https://github.com/voidbrain/bricks/pull/171); [PR #174](https://github.com/voidbrain/bricks/pull/174) · F-006-T18: [PR #180](https://github.com/voidbrain/bricks/pull/180); [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T19: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T20: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T21: [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile; [PR #390](https://github.com/voidbrain/bricks/pull/390) closing sweep · F-006-T22: [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-006-T23: [PR #340](https://github.com/voidbrain/bricks/pull/340) recorded; [PR #346](https://github.com/voidbrain/bricks/pull/346) implemented · F-006-T24: [PR #360](https://github.com/voidbrain/bricks/pull/360) recorded; [PR #414](https://github.com/voidbrain/bricks/pull/414) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-006-T25: [PR #374](https://github.com/voidbrain/bricks/pull/374) recorded; [PR #458](https://github.com/voidbrain/bricks/pull/458) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-006-T26: [PR #449](https://github.com/voidbrain/bricks/pull/449) PR (queue QB); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-006-T27: [PR #616](https://github.com/voidbrain/bricks/pull/616) recorded; [PR #628](https://github.com/voidbrain/bricks/pull/628) built; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-006-T28: [PR #622](https://github.com/voidbrain/bricks/pull/622) recorded; [PR #692](https://github.com/voidbrain/bricks/pull/692) opened by NERV; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed · F-006-T29: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #691](https://github.com/voidbrain/bricks/pull/691) opened by NERV; [PR #792](https://github.com/voidbrain/bricks/pull/792) opened by NERV from coding/f-006-t29-d736e021; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-006-T30: [PR #728](https://github.com/voidbrain/bricks/pull/728) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-006-T31: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #736](https://github.com/voidbrain/bricks/pull/736) opened by NERV from coding/f-006-t31-129f9086; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-006-T32: [PR #646](https://github.com/voidbrain/bricks/pull/646) recorded; [PR #740](https://github.com/voidbrain/bricks/pull/740) opened by NERV from coding/f-006-t32-eec7553c; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-006-T33: [PR #721](https://github.com/voidbrain/bricks/pull/721) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-006-T34: [PR #723](https://github.com/voidbrain/bricks/pull/723) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-006-T35: [PR #731](https://github.com/voidbrain/bricks/pull/731) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-006-T36: [PR #830](https://github.com/voidbrain/bricks/pull/830) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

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

### <a id="f-040"></a>[✨ F-040](#top)

**Reconcile Bricks with project-harness v12.4.0, and bring the backlog ledger up to main**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-040-T03 — Close the finished records (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-D): `check:freshness` says Bricks sits on template v10.27.0 while v12.4.0 is out (34 copied or adapted files flagged, AGENTS.md and BACKLOG-RULES.md among them), and the ledger is behind main by 141 merged PRs (#208 back). The open code-scanning alert #1 (js/regex-injection, `tools/work-usage.mjs:975`, a copied tool) is the template's 🦺 project-harness:B-142, so it closes with the copied fix. Bricks has no `new.mjs` yet: records are written by hand. |
| **Reproduce** | `npm run check:freshness` in Bricks. |
| **Check** | `F-040-T01`: copied files match v12.4.0, adapted files reconciled by hand from the template diff, `.harness.json` names v12.4.0, `check:freshness` lists no template drift. `F-040-T02`: the ledger names every merged PR (`npm run reconcile:draft`), `check:freshness` reports no merged PR missing. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-040-t03"></a>F-040-T03 — Close the finished records | — | 0 h | 1 h | Planned | maintenance | [PR #824](https://github.com/voidbrain/bricks/pull/824) opened by NERV from coding/f-040-t03-8d0eb5ae |
| 🟢 Small | **Total** | 4 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 1 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-040-t01"></a>F-040-T01 — The UI baseline (project-harness F-139-T04) once a harness release carries it | 3 h | 0 h | Completed | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #217](https://github.com/voidbrain/bricks/pull/217) recorded; [PR #322](https://github.com/voidbrain/bricks/pull/322) 2026-12-13 gap review proposals 4; [PR #637](https://github.com/voidbrain/bricks/pull/637) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="f-040-t02"></a>F-040-T02 — Bring the backlog ledger up to main: every merged PR named | 1 h | 0 h | Completed | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #762](https://github.com/voidbrain/bricks/pull/762) opened by NERV from coding/f-040-t02-201d5c81; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-040.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-040-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #217](https://github.com/voidbrain/bricks/pull/217) recorded; [PR #322](https://github.com/voidbrain/bricks/pull/322) 2026-12-13 gap review proposals 4; [PR #637](https://github.com/voidbrain/bricks/pull/637) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · F-040-T02: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #762](https://github.com/voidbrain/bricks/pull/762) opened by NERV from coding/f-040-t02-201d5c81; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-040-T03: [PR #824](https://github.com/voidbrain/bricks/pull/824) opened by NERV from coding/f-040-t03-8d0eb5ae. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="f-075"></a>[✨ F-075](#top)

**bx-topology-map: nodes and links with live state, keyboard and every theme**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-075-T02 — bx-topology-map: every link tone told apart without colour, and a packet travels once (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-15 on 𖣂 NERV:F-130-T32 (the bases topology map on /full): "bricks" = the step waits for Bricks parts, with no NERV interim. Bricks has bx-work-graph (cards in queue order and dependency lines) but no part that draws a network of nodes placed by an ID and the links between them, with a live state per node and link. NERV built the map for T32 in commit 36de89511 on branch queue/nod (kept, not merged); it is the reference for what the part must do: each base placed from its ID, routes to the main base and quieter mesh lines, packets on heartbeats, motion stopped by reduced motion and a hidden page. |
| **Reproduce** | Search on origin/main 2026-12-15: projects/bricks/components has no topology or network map part; bx-work-graph draws work items, not a network; no record or step names a topology map. |
| **Check** | A bx-topology-map part (nodes and links as data, a state per node and link in words and tone, optional packets on a link, a selected node), keyboard (arrows between nodes, Enter selects), named for screen readers, reduced motion and a hidden page stop the motion, every theme, axe clean in every theme, 320 px, catalogue demo with invented data, released; 𖣂 NERV:F-130-T32 can use it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-075-t02"></a>F-075-T02 — bx-topology-map: every link tone told apart without colour, and a packet travels once | — | 0 h | 0.25 h | Planned | library | [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #573; [PR #573](https://github.com/voidbrain/bricks/pull/573) opened by NERV; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.25 h | 1 of 2 completed | | |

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
| PR / evidence | Steps: F-075-T01: [PR #415](https://github.com/voidbrain/bricks/pull/415) recorded; [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-075-T02: [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #573; [PR #573](https://github.com/voidbrain/bricks/pull/573) opened by NERV; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-094"></a>[✨ F-094](#top)

**Seven gaps for OpenBando: button colours, own pictures, compact fields, segmented control, range, file button, menu parts**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-094-T09 — The release that carries F-094 is named here and on OpenBando's page (Planned).

| | |
|---|---|
| **Issue** | 2026-12-22, from 🏚️ OpenBando F-060: it moves its hand-built parts to Bricks and lists what Bricks lacks in docs/agents/areas/bricks.md, "Requests to Bricks" (commit b3a77c99, openbando#362). R5, the floating panel, is F-056-T06 and comes first; the other seven are here. |
| **Reproduce** | Look in `projects/bricks/components` on main 8c2d2744 for what the steps name: `button.ts` has no colour tokens of its own, and there is no segmented control or range part. The rest is from OpenBando's reading of the source. |
| **Check** | Each step's own acceptance; released, and OpenBando's page names the version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-094-t09"></a>F-094-T09 — The release that carries F-094 is named here and on OpenBando's page | — | 0 h | 0.25 h | Planned | library | [PR #831](https://github.com/voidbrain/bricks/pull/831) recorded; [PR #837](https://github.com/voidbrain/bricks/pull/837) read against newer work |
| 🟢 Small | **Total** | — | 0 h (0 of 9 steps recorded) | 0.25 h | 8 of 9 completed | | |

<details><summary>Done steps (8)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-094-t01"></a>F-094-T01 — bx-button: colour tokens for its fill, hover and danger look | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-094-t02"></a>F-094-T02 — A picture of the page's own in an option, the tool palette and the icon button | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-094-t03"></a>F-094-T03 — A compact size for bx-input, bx-select and bx-checkbox | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #679](https://github.com/voidbrain/bricks/pull/679) implemented |
| — | <a id="f-094-t04"></a>F-094-T04 — bx-segmented: one choice of a few words, as radios | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #754](https://github.com/voidbrain/bricks/pull/754) opened by NERV from coding/f-094-t04-7add77be; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-094-t05"></a>F-094-T05 — bx-range: a slider with its label and value | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #676](https://github.com/voidbrain/bricks/pull/676) implemented |
| — | <a id="f-094-t06"></a>F-094-T06 — A file picker as a small button, with bx-file-drop's checks | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #678](https://github.com/voidbrain/bricks/pull/678) implemented |
| — | <a id="f-094-t07"></a>F-094-T07 — bx-menu: heading, separator, danger item and a shadow token | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #675](https://github.com/voidbrain/bricks/pull/675) implemented |
| — | <a id="f-094-t08"></a>F-094-T08 — bx-menu: a colour mark before a choice's words | — | 0 h | Completed | [PR #716](https://github.com/voidbrain/bricks/pull/716) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-094.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-094-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-094-T02: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-094-T03: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #679](https://github.com/voidbrain/bricks/pull/679) implemented · F-094-T04: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #754](https://github.com/voidbrain/bricks/pull/754) opened by NERV from coding/f-094-t04-7add77be; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-094-T05: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #676](https://github.com/voidbrain/bricks/pull/676) implemented · F-094-T06: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #678](https://github.com/voidbrain/bricks/pull/678) implemented · F-094-T07: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #675](https://github.com/voidbrain/bricks/pull/675) implemented · F-094-T08: [PR #716](https://github.com/voidbrain/bricks/pull/716) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-094-T09: [PR #831](https://github.com/voidbrain/bricks/pull/831) recorded; [PR #837](https://github.com/voidbrain/bricks/pull/837) read against newer work. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-095"></a>[✨ F-095](#top)

**bx-window-layout: snap lines while dragging, and a place in the title bar**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-095-T09 — NERV's Coding page is compared with the pictures the owner said yes to (Planned).

| | |
|---|---|
| **Issue** | 2026-12-22, from the drawing of 𖣂 NERV's Coding page (NERV:F-174): `bx-window-layout` (F-037-T02) snaps within 12 px, but nothing shows where; and its title bar takes only text (`bxWindowTitle`), so an agent's state, its last message and a close button have no place there. |
| **Reproduce** | Read `projects/bricks/components/window-layout.ts` on main 8c2d2744; or drag a window in the catalogue's Window layout. |
| **Check** | Every step's acceptance; NERV's Coding page beside the owner's pictures. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-095-t09"></a>F-095-T09 — NERV's Coding page is compared with the pictures the owner said yes to | — | 0 h | 0.25 h | Planned | library | [PR #831](https://github.com/voidbrain/bricks/pull/831) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 9 steps recorded) | 0.25 h | 8 of 9 completed | | |

<details><summary>Done steps (8)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-095-t01"></a>F-095-T01 — bx-window-layout: snap lines while dragging | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded |
| — | <a id="f-095-t02"></a>F-095-T02 — bx-window-layout: a place at the end of the title bar for state and close | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded |
| — | <a id="f-095-t03"></a>F-095-T03 — bx-window-layout: a window maximizes, and minimizes to a small bar | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #654](https://github.com/voidbrain/bricks/pull/654) recorded; [PR #655](https://github.com/voidbrain/bricks/pull/655) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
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
| PR / evidence | Steps: F-095-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T02: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T03: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #654](https://github.com/voidbrain/bricks/pull/654) recorded; [PR #655](https://github.com/voidbrain/bricks/pull/655) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-095-T04: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T05: [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T06: [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded · F-095-T07: [PR #684](https://github.com/voidbrain/bricks/pull/684) implemented · F-095-T08: [PR #724](https://github.com/voidbrain/bricks/pull/724) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 · F-095-T09: [PR #831](https://github.com/voidbrain/bricks/pull/831) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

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

### <a id="f-109"></a>[✨ F-109](#top)

**A document of the host's shown as a page: formatted text, a picture, or an HTML page shut in a frame**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-109-T01 — bx-document-view (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV:B-647-T06 shows a file that a link in a terminal leads to: Markdown it formatted itself, a picture, and an HTML drawing that must run and must not reach the page around it. Bricks has bx-code-view for a file's text and no part for its page. |
| **Reproduce** | Look in the catalogue for a part that shows formatted text with its links, or a page in a frame: there is none. |
| **Check** | bx-document-view shows one of the three, scrolls inside itself, hands every pressed link to the host and follows none; a page runs in a frame without the origin of the page around it; every theme, axe clean |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-109-t01"></a>F-109-T01 — bx-document-view | — | 0 h | 1 h | Implemented; verification pending | library | [PR #838](https://github.com/voidbrain/bricks/pull/838) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-109.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-109-T01: [PR #838](https://github.com/voidbrain/bricks/pull/838) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

### <a id="b-084"></a>[🐞 B-084](#top)

**Browser catalogue shards time out under load: 9 different tests failed across 4 PRs on 2026-12-18**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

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
| 🟢 Small | <a id="b-084-t26"></a>B-084-T26 — Compare a test's time with a week of its own times | — | 0 h | 1 h | Planned | library | [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded |
| 🟡 Medium | **Total** | 1 h (1 of 30 steps) | 0 h (0 of 30 steps recorded) | 1.5 h | 28 of 30 completed | | |

<details><summary>Done steps (28)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-084-t01"></a>B-084-T01 — Measure the catalogue shards' time per test and find what grew; propose the fix | — | 0 h | Completed | [PR #516](https://github.com/voidbrain/bricks/pull/516) recorded; [PR #518](https://github.com/voidbrain/bricks/pull/518) axe batched in the calendar tests; cause measured; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="b-084-t02"></a>B-084-T02 — Catalogue loads one theme per test: ?theme= renders only that section; per-theme tests and the axe batches use it | — | 0 h | Completed | [PR #518](https://github.com/voidbrain/bricks/pull/518) ?theme= in the catalogue; 517 of 644 catalogue tests open one theme; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 |
| — | <a id="b-084-t03"></a>B-084-T03 — Close the review notes of #518: a guard for @one-theme tests, the variant overflow check, the swipe axe message, the median | — | 0 h | Completed | [PR #520](https://github.com/voidbrain/bricks/pull/520) recorded; [PR #524](https://github.com/voidbrain/bricks/pull/524) items 1-3; item 4 (CI median) open; [PR #551](https://github.com/voidbrain/bricks/pull/551) derived closing 2026-12-20 |
| — | <a id="b-084-t05"></a>B-084-T05 — F-051-T01's bx-toolbar browser test opens one theme per page | — | 0 h | Completed | [PR #599](https://github.com/voidbrain/bricks/pull/599) recorded; [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="b-084-t06"></a>B-084-T06 — 🤔 Owner decision: run fewer browser tests per PR (by what changed), drop repeated theme checks, deal the shards evenly | — | 0 h | Completed | [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #644](https://github.com/voidbrain/bricks/pull/644) decision recorded |
| — | <a id="b-084-t07"></a>B-084-T07 — Records and docs PRs run no browser job; main skips a tree its train or PR passed in full; trains run everything | — | 0 h | Completed | [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t08"></a>B-084-T08 — Component PRs run the browser tests of what they change and of what uses it, through the shared planner | — | 0 h | Completed | [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #763](https://github.com/voidbrain/bricks/pull/763) opened by NERV from coding/b-084-t08-e0b0b500; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="b-084-t09"></a>B-084-T09 — Drop the repeated theme checks listed in B-084-T06, nothing more | — | 0 h | Completed | [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #609](https://github.com/voidbrain/bricks/pull/609) built it, merged 2026-12-22; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="b-084-t10"></a>B-084-T10 — Deal the catalogue's browser tests in turn over the seven shards | — | 0 h | Completed | [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #610](https://github.com/voidbrain/bricks/pull/610) built it, merged 2026-12-22; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="b-084-t11"></a>B-084-T11 — F-033-T08's river flow browser test opens one theme per page | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="b-084-t12"></a>B-084-T12 — The accessibility test of the page around the theme sections runs in two parts | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="b-084-t13"></a>B-084-T13 — The table's group row browser tests open one theme per page | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="b-084-t14"></a>B-084-T14 — The batch band and river Next band browser tests open one theme per page | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t15"></a>B-084-T15 — The river queue status browser test runs one width per page | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t16"></a>B-084-T16 — The board route unit tests have room under coverage | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t17"></a>B-084-T17 — The browser tests over half their limit open one theme per page | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t18"></a>B-084-T18 — CI says when a browser or unit test takes more than half its limit | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded |
| — | <a id="b-084-t19"></a>B-084-T19 — No browser test waits on the whole catalogue page for something that appears later | — | 0 h | Completed | [PR #710](https://github.com/voidbrain/bricks/pull/710) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="b-084-t20"></a>B-084-T20 — A spec file on fake time gives the next one its frames back | — | 0 h | Completed | [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t21"></a>B-084-T21 — The treemap size test opens one theme and reads both sizes at once | — | 0 h | Completed | [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t22"></a>B-084-T22 — No browser test goes through the themes on the whole catalogue page | — | 0 h | Completed | [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t23"></a>B-084-T23 — A theme loop in a helper that a test calls is refused too | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 |
| — | <a id="b-084-t24"></a>B-084-T24 — The theme-loop check follows helpers of other files | — | 0 h | Completed | [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded; [PR #698](https://github.com/voidbrain/bricks/pull/698) opened by NERV; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |
| — | <a id="b-084-t25"></a>B-084-T25 — The browser tests at 45 to 67 s open one theme per page | — | 0 h | Completed | [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 |
| — | <a id="b-084-t27"></a>B-084-T27 — The WebKit tests run in a browser job of their own | — | 0 h | Completed | [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded |
| — | <a id="b-084-t28"></a>B-084-T28 — A records PR lands in the code train that is ready with it | — | 0 h | Completed | [PR #705](https://github.com/voidbrain/bricks/pull/705) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |
| — | <a id="b-084-t29"></a>B-084-T29 — The browser tests of one component open that component's samples alone; the other spec files take half the time | 1 h | 0 h | Completed | [PR #706](https://github.com/voidbrain/bricks/pull/706) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="b-084-t30"></a>B-084-T30 — The catalogue's own browser tests open one section alone where they check one component | — | 0 h | Completed | [PR #706](https://github.com/voidbrain/bricks/pull/706) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-084.md) · [Notes](work/notes/B-084/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-084-T01: [PR #516](https://github.com/voidbrain/bricks/pull/516) recorded; [PR #518](https://github.com/voidbrain/bricks/pull/518) axe batched in the calendar tests; cause measured; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · B-084-T02: [PR #518](https://github.com/voidbrain/bricks/pull/518) ?theme= in the catalogue; 517 of 644 catalogue tests open one theme; [PR #522](https://github.com/voidbrain/bricks/pull/522) derived closing 2026-12-19 · B-084-T03: [PR #520](https://github.com/voidbrain/bricks/pull/520) recorded; [PR #524](https://github.com/voidbrain/bricks/pull/524) items 1-3; item 4 (CI median) open; [PR #551](https://github.com/voidbrain/bricks/pull/551) derived closing 2026-12-20 · B-084-T04: [PR #597](https://github.com/voidbrain/bricks/pull/597) recorded · B-084-T05: [PR #599](https://github.com/voidbrain/bricks/pull/599) recorded; [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · B-084-T06: [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #644](https://github.com/voidbrain/bricks/pull/644) decision recorded · B-084-T07: [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T08: [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #763](https://github.com/voidbrain/bricks/pull/763) opened by NERV from coding/b-084-t08-e0b0b500; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-084-T09: [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #609](https://github.com/voidbrain/bricks/pull/609) built it, merged 2026-12-22; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-084-T10: [PR #608](https://github.com/voidbrain/bricks/pull/608) recorded; [PR #610](https://github.com/voidbrain/bricks/pull/610) built it, merged 2026-12-22; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-084-T11: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · B-084-T12: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · B-084-T13: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · B-084-T14: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T15: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T16: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T17: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T18: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded · B-084-T19: [PR #710](https://github.com/voidbrain/bricks/pull/710) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-084-T20: [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T21: [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T22: [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T23: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #645](https://github.com/voidbrain/bricks/pull/645) closing sweep 2026-12-23 · B-084-T24: [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded; [PR #698](https://github.com/voidbrain/bricks/pull/698) opened by NERV; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 · B-084-T25: [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded; [PR #663](https://github.com/voidbrain/bricks/pull/663) derived closing 2026-12-24 · B-084-T26: [PR #643](https://github.com/voidbrain/bricks/pull/643) recorded · B-084-T27: [PR #664](https://github.com/voidbrain/bricks/pull/664) recorded · B-084-T28: [PR #705](https://github.com/voidbrain/bricks/pull/705) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 · B-084-T29: [PR #706](https://github.com/voidbrain/bricks/pull/706) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · B-084-T30: [PR #706](https://github.com/voidbrain/bricks/pull/706) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="f-033"></a>[✨ F-033](#top)

**The batch river: bx-batch-band and bx-river**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 4 h | [B-076-T01](#b-076-t01) | — | 🤖 | — | — |

💻 **→** Next: F-033-T48 — bx-landing-board PR line: the review word stays visible at 390 px beside a long title (Planned).

| | |
|---|---|
| **Issue** | 2026-12-08: the owner chose layout A, the vertical river, for NERV's batch river page (NERV F-181-T04; NERV `docs/design/batch-river.md`). It needs two components Bricks does not have. Bricks first: they are built here, then NERV F-181-T03 uses them. |
| **Reproduce** | NERV `docs/design/batch-river.md`, "Bricks components needed": bricks has no batch band and no river. |
| **Check** | `F-033-T01` bx-batch-band and `F-033-T02` bx-river, each with a catalogue entry, unit and browser tests, axe in every theme; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-033-t15"></a>F-033-T15 — bx-river: every future group and milestone folds, the fold state given by the host, and a folded group's lines end at its head | — | 0 h | 0.25 h | Implemented; verification pending | [B-076-T01](#b-076-t01) | — | library | 🤖 | [PR #290](https://github.com/voidbrain/bricks/pull/290) recorded; [PR #295](https://github.com/voidbrain/bricks/pull/295) Queue B batch 23 (skipped, question); [PR #298](https://github.com/voidbrain/bricks/pull/298) Queue B batch 24; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | <a id="f-033-t22"></a>F-033-T22 — bx-river pool: the mock's flow rows and a Flow or List switch | — | 0 h | 0.25 h | Implemented; verification pending | [B-076-T01](#b-076-t01) | — | library | 🤖 | [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | <a id="f-033-t48"></a>F-033-T48 — bx-landing-board PR line: the review word stays visible at 390 px beside a long title | — | 0 h | 1 h | Planned | — | — | library | 🤖 | [PR #599](https://github.com/voidbrain/bricks/pull/599) recorded; [PR #606](https://github.com/voidbrain/bricks/pull/606) moved to the landing board |
| 🟢 Small | <a id="f-033-t62"></a>F-033-T62 — bx-river: with five or more batches a step needs, no line loops around the first date's heading | — | 0 h | 1 h | Planned | — | — | library | 🤖 | — |
| 🟡 Medium | <a id="f-033-t65"></a>F-033-T65 — bx-river: a quiet word with a status fits on a phone, and a row without a first time does not borrow another's | — | 0 h | 1.5 h | Planned | — | — | library | 🤖 | [PR #672](https://github.com/voidbrain/bricks/pull/672) recorded |
| 🟡 Medium | **Total** | 41.25 h (22 of 71 steps) | 0 h (0 of 71 steps recorded) | 4 h | 66 of 71 completed | | | | | |

<details><summary>Done steps (66)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-033-t01"></a>F-033-T01 — bx-batch-band: one batch as a band, and as a strip of genes zoomed out | 2.5 h | 0 h | Completed | [PR #172](https://github.com/voidbrain/bricks/pull/172); [PR #176](https://github.com/voidbrain/bricks/pull/176) |
| — | <a id="f-033-t02"></a>F-033-T02 — bx-river: the zones, the now line, queue columns, future lanes and the blocker band | 3.5 h | 0 h | Completed | [PR #172](https://github.com/voidbrain/bricks/pull/172) recorded in; [PR #178](https://github.com/voidbrain/bricks/pull/178) |
| — | <a id="f-033-t03"></a>F-033-T03 — bx-river: day lines in the future zone, night bands with free slots, owner marks, and time zoom | 3.5 h | 0 h | Completed | [PR #182](https://github.com/voidbrain/bricks/pull/182); [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6; [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #203](https://github.com/voidbrain/bricks/pull/203) closed after the 0.19.0 release |
| — | <a id="f-033-t04"></a>F-033-T04 — bx-river passes the band words to its bx-batch-band | — | 0 h | Completed | [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded; [PR #216](https://github.com/voidbrain/bricks/pull/216) batch 9; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-033-t05"></a>F-033-T05 — bx-river: dependency lines without a selection, and an outside column where lines to unqueued steps end | 2.5 h | 0 h | Completed | [PR #212](https://github.com/voidbrain/bricks/pull/212) recorded; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t06"></a>F-033-T06 — bx-river: blocked work as a folded Blocked group of rows, not red danger bands | 1.5 h | 0 h | Completed | [PR #213](https://github.com/voidbrain/bricks/pull/213) recorded; [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-033-t07"></a>F-033-T07 — bx-river: a Landing zone with trains and their PR cells, and the past grouped by train with day lines | 2.5 h | 0 h | Completed | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #796](https://github.com/voidbrain/bricks/pull/796) opened by NERV from coding/f-033-t07-35c03b21; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t08"></a>F-033-T08 — bx-river: the future below the queues, unassigned steps under estimate labels with project icons, expanding groups and milestones; the future day strips go | 3.5 h | 0 h | Completed | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t09"></a>F-033-T09 — bx-batch-band: one icon per step, a dashed look for queued bands, and a stacked look with full step cards | 2.5 h | 0 h | Completed | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #788](https://github.com/voidbrain/bricks/pull/788) opened by NERV from coding/f-033-t09-88ad7576; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t10"></a>F-033-T10 — bx-calendar: the same cell size in week and month, nights and sessions side by side in a cell, and a day or slot that takes a dropped step | 2.5 h | 0 h | Completed | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t11"></a>F-033-T11 — bx-river: narrower queue columns, a later queue's dashed head, Stack per queue and for all, the zoom as a named select and a Now button | 3 h | 0 h | Completed | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #246](https://github.com/voidbrain/bricks/pull/246) owner: Day and Week; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #252](https://github.com/voidbrain/bricks/pull/252) owner: six levels; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #797](https://github.com/voidbrain/bricks/pull/797) opened by NERV from coding/f-033-t11-4f715865; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t12"></a>F-033-T12 — bx-river: what-if change labels on what moved, a summary line with Apply and Discard, and a toggle to an A/B split | 2 h | 0 h | Completed | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #249](https://github.com/voidbrain/bricks/pull/249) NERV Queue B batch 7; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t13"></a>F-033-T13 — bx-calendar: a click on a session or a night emits it, so the host opens its group panel | 1 h | 0 h | Completed | [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t14"></a>F-033-T14 — bx-batch-band and bx-river: a skipped step shows ↷ with its reason, and a carried step shows where it came from | 1.5 h | 0 h | Completed | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-033-t16"></a>F-033-T16 — bx-river: side rails, each dependency line leaves its row and enters the target's row from the side, through the gutters and the gaps between rows; a wider gap between queue columns | — | 0 h | Completed | [PR #295](https://github.com/voidbrain/bricks/pull/295) Queue B batch 23; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #798](https://github.com/voidbrain/bricks/pull/798) opened by NERV from coding/f-033-t16-8a3d0423; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t17"></a>F-033-T17 — bx-river trains: each CI job by name with its state in words, the reruns so far and an expected merge time; PR cells with project, ID and title | — | 0 h | Completed | [PR #296](https://github.com/voidbrain/bricks/pull/296) Queue A batch 50, recorded; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1; [PR #305](https://github.com/voidbrain/bricks/pull/305) released in 0.31.0 |
| — | <a id="f-033-t18"></a>F-033-T18 — bx-river: a running batch's arrow up to the Landing zone, saying it lands with the next train | — | 0 h | Completed | [PR #297](https://github.com/voidbrain/bricks/pull/297) Queue A batch 52; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1; [PR #305](https://github.com/voidbrain/bricks/pull/305) released in 0.31.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t19"></a>F-033-T19 — bx-river: the past as one compact line per landed train, with its scroll-up head | — | 0 h | Completed | [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #803](https://github.com/voidbrain/bricks/pull/803) opened by NERV from coding/f-033-t19-b4fb3b43; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t20"></a>F-033-T20 — bx-river: a time axis on the left of the queues, with day lines across | — | 0 h | Completed | [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t21"></a>F-033-T21 — bx-batch-band and bx-river heads: the mock's compact band and queue head | — | 0 h | Completed | [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t23"></a>F-033-T23 — bx-calendar planner as NERV's approved mock: Week &#124; Month beside the host's toggles, a week from the anchor day, Day off and Holiday optional | — | 0 h | Completed | [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t24"></a>F-033-T24 — bx-batch-band step ticks as NERV's approved mock: bordered ✓ squares, a ringed dot for the step now, empty circles to do | — | 0 h | Completed | [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t25"></a>F-033-T25 — Planner day cells as the mock: night and session side by side in one row, equal cells, the face icon for a session | — | 0 h | Completed | [PR #315](https://github.com/voidbrain/bricks/pull/315) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T26 and T27; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t26"></a>F-033-T26 — Stacked batch band as the mock: done steps folded first, only the next steps as cards, a queued band folded to its count | — | 0 h | Completed | [PR #332](https://github.com/voidbrain/bricks/pull/332) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T25; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #517](https://github.com/voidbrain/bricks/pull/517) closed on the screenshot check |
| — | <a id="f-033-t27"></a>F-033-T27 — River Landing as the mock: a compact train box, its merged count at the right of the zone head | — | 0 h | Completed | [PR #332](https://github.com/voidbrain/bricks/pull/332) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T25; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #804](https://github.com/voidbrain/bricks/pull/804) opened by NERV from coding/f-033-t27-5811887e; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t28"></a>F-033-T28 — bx-river: a past batch in no train shows under a day line for its day, and a past band leaves out hours left | — | 0 h | Completed | [PR #341](https://github.com/voidbrain/bricks/pull/341) recorded; [PR #430](https://github.com/voidbrain/bricks/pull/430) implemented (Queue BT2), specs first; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t29"></a>F-033-T29 — River side panels as the mock: bx-card with a quiet head, and a slot card without the step card's 88 px minimum | — | 0 h | Completed | [PR #343](https://github.com/voidbrain/bricks/pull/343) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t30"></a>F-033-T30 — Stacked batch band and step card as the mock, second look: no meter or note, running outlines, kind edges, the owner's face | — | 0 h | Completed | [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #816](https://github.com/voidbrain/bricks/pull/816) opened by NERV from coding/f-033-t30-e0fd9606; [PR #826](https://github.com/voidbrain/bricks/pull/826) read and closed |
| — | <a id="f-033-t31"></a>F-033-T31 — River: a Stack toggle on each band, none on the queue heads; lands with the next train under the head, right-aligned and muted | — | 0 h | Completed | [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 |
| — | <a id="f-033-t32"></a>F-033-T32 — River Landing train head as the mock: plain bold name, '· started', the zone head's train word lowercase | — | 0 h | Completed | [PR #424](https://github.com/voidbrain/bricks/pull/424) recorded, then implemented on branch records/f033-t32-train-head (queue BS 2026-12-15); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #817](https://github.com/voidbrain/bricks/pull/817) opened by NERV from coding/f-033-t32-49bcfd03 |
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
| — | <a id="f-033-t43"></a>F-033-T43 — Landing board: a lander row and a train row, one card per repository, each train card under its lander | — | 0 h | Completed | [PR #512](https://github.com/voidbrain/bricks/pull/512) recorded; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #563](https://github.com/voidbrain/bricks/pull/563) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #818](https://github.com/voidbrain/bricks/pull/818) opened by NERV from coding/f-033-t43-123b37e4 |
| — | <a id="f-033-t44"></a>F-033-T44 — bx-river queue head: an optional status line under the name, in the host's words, with a tone (working, waiting, stuck) | — | 0 h | Completed | [PR #541](https://github.com/voidbrain/bricks/pull/541) record; [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t45"></a>F-033-T45 — A stacked band can keep its note line (stackedNote), for hosts that stack by default | — | 0 h | Completed | [PR #543](https://github.com/voidbrain/bricks/pull/543) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-033-t46"></a>F-033-T46 — bx-card quiet head: the card titles take a size the page can set (NERV's River needs 14 px, the quiet card draws 12 px) | — | 0 h | Completed | [PR #550](https://github.com/voidbrain/bricks/pull/550) record; [PR #619](https://github.com/voidbrain/bricks/pull/619) opened by NERV; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #819](https://github.com/voidbrain/bricks/pull/819) opened by NERV from coding/f-033-t46-3be8fc0c |
| — | <a id="f-033-t47"></a>F-033-T47 — bx-batch-band tick: an optional detail line in the host's words, added to the tick's name and title | — | 0 h | Completed | [PR #575](https://github.com/voidbrain/bricks/pull/575) record; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); supersedes #575; [PR #588](https://github.com/voidbrain/bricks/pull/588) implemented (River close-out); [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release |
| — | <a id="f-033-t49"></a>F-033-T49 — bx-river and bx-landing-board: landers as wide as a queue column above the now line, trains stacked above them, arrows up from the queues | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #696](https://github.com/voidbrain/bricks/pull/696) recorded |
| — | <a id="f-033-t50"></a>F-033-T50 — bx-landing-board: PR links, failed checks by name, and a train that opens its details | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #696](https://github.com/voidbrain/bricks/pull/696) recorded |
| — | <a id="f-033-t51"></a>F-033-T51 — bx-river and bx-landing-board on a phone: one repository by tabs, trains above the lander, the now line, then the queue tabs | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #820](https://github.com/voidbrain/bricks/pull/820) opened by NERV from coding/f-033-t51-050d95bb |
| — | <a id="f-033-t52"></a>F-033-T52 — bx-river: queue columns and gaps shrink to fit beside a panel, one width for queues, landers and trains | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #789](https://github.com/voidbrain/bricks/pull/789) opened by NERV from coding/f-033-t52-a2e93d06; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t53"></a>F-033-T53 — bx-landing-board: a failed check's name links to its run | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 |
| — | <a id="f-033-t54"></a>F-033-T54 — River compact look: landers as chips, trains as one card, the Stack button on the title line, a train's project mark | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #790](https://github.com/voidbrain/bricks/pull/790) opened by NERV from coding/f-033-t54-8130097d; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t55"></a>F-033-T55 — River return lines: a PR sent back or a failed train to the batch that fixes it, a skipped step to the batch that took it | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t56"></a>F-033-T56 — River: Zoom goes; the list of steps in no batch gets "Group by" on its own head | — | 0 h | Completed | [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-033-t57"></a>F-033-T57 — bx-batch-band: a long batch label runs over its status badge and the next band | — | 0 h | Completed | [PR #687](https://github.com/voidbrain/bricks/pull/687) opened by NERV; [PR #821](https://github.com/voidbrain/bricks/pull/821) opened by NERV from coding/f-033-t57-a26fd291 |
| — | <a id="f-033-t58"></a>F-033-T58 — River: beside a project's mark a chip or step card shows its ID without the project | — | 0 h | Completed | [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t59"></a>F-033-T59 — bx-batch-band: a stacked band keeps its progress bar under the head | — | 0 h | Completed | [PR #659](https://github.com/voidbrain/bricks/pull/659) recorded |
| — | <a id="f-033-t60"></a>F-033-T60 — bx-river: a lane between the dates and the steps in no batch, for every line that ends there | — | 0 h | Completed | [PR #661](https://github.com/voidbrain/bricks/pull/661) recorded |
| — | <a id="f-033-t61"></a>F-033-T61 — bx-river: a line to a step in no batch runs down the middle of the gap beside the batches | — | 0 h | Completed | [PR #662](https://github.com/voidbrain/bricks/pull/662) recorded |
| — | <a id="f-033-t63"></a>F-033-T63 — bx-river: a quiet queue: its waiting batches and lines are muted, with a pause sign | — | 0 h | Completed | [PR #669](https://github.com/voidbrain/bricks/pull/669) recorded; [PR #822](https://github.com/voidbrain/bricks/pull/822) opened by NERV from coding/f-033-t63-fe084055 |
| — | <a id="f-033-t64"></a>F-033-T64 — bx-river: a quiet queue shows no start time, and its word is seen on a phone | — | 0 h | Completed | [PR #670](https://github.com/voidbrain/bricks/pull/670) recorded |
| — | <a id="f-033-t66"></a>F-033-T66 — bx-river: two batches of one queue that follow each other keep the river's gap, with room for the arrow | 1 h | 0 h | Completed | [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #805](https://github.com/voidbrain/bricks/pull/805) opened by NERV from coding/f-033-t66-56ef5632; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t67"></a>F-033-T67 — bx-river: opening a batch moves only what is below it in its own queue | 3 h | 0 h | Completed | [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #695](https://github.com/voidbrain/bricks/pull/695) recorded; [PR #806](https://github.com/voidbrain/bricks/pull/806) opened by NERV from coding/f-033-t67-55c85602; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30; [PR #840](https://github.com/voidbrain/bricks/pull/840) joined and closed |
| — | <a id="f-033-t68"></a>F-033-T68 — bx-batch-band: an open batch is one list, with no "+ N more" fold | 0.5 h | 0 h | Completed | [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #807](https://github.com/voidbrain/bricks/pull/807) opened by NERV from coding/f-033-t68-a41ea52d; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t69"></a>F-033-T69 — bx-river: the pool's head stays in view while the river scrolls sideways, and that it does is visible | 1 h | 0 h | Completed | [PR #709](https://github.com/voidbrain/bricks/pull/709) implemented; [PR #808](https://github.com/voidbrain/bricks/pull/808) opened by NERV from coding/f-033-t69-8531561c; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t70"></a>F-033-T70 — bx-batch-band: a waiting band counts its steps, and a line of its own before the note | 1 h | 0 h | Completed | [PR #711](https://github.com/voidbrain/bricks/pull/711) implemented; [PR #809](https://github.com/voidbrain/bricks/pull/809) opened by NERV from coding/f-033-t70-a0f36ecb; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-033-t71"></a>F-033-T71 — bx-batch-band: a waiting band says its steps in a narrow column too | 1 h | 0 h | Completed | [PR #715](https://github.com/voidbrain/bricks/pull/715) recorded; [PR #810](https://github.com/voidbrain/bricks/pull/810) opened by NERV from coding/f-033-t71-4e27775f; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-033.md) · [Notes](work/notes/F-033/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-033-T01: [PR #172](https://github.com/voidbrain/bricks/pull/172); [PR #176](https://github.com/voidbrain/bricks/pull/176) · F-033-T02: [PR #172](https://github.com/voidbrain/bricks/pull/172) recorded in; [PR #178](https://github.com/voidbrain/bricks/pull/178) · F-033-T03: [PR #182](https://github.com/voidbrain/bricks/pull/182); [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6; [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #203](https://github.com/voidbrain/bricks/pull/203) closed after the 0.19.0 release · F-033-T04: [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded; [PR #216](https://github.com/voidbrain/bricks/pull/216) batch 9; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-033-T05: [PR #212](https://github.com/voidbrain/bricks/pull/212) recorded; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T06: [PR #213](https://github.com/voidbrain/bricks/pull/213) recorded; [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-033-T07: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #796](https://github.com/voidbrain/bricks/pull/796) opened by NERV from coding/f-033-t07-35c03b21; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T08: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T09: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #788](https://github.com/voidbrain/bricks/pull/788) opened by NERV from coding/f-033-t09-88ad7576; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T10: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T11: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #246](https://github.com/voidbrain/bricks/pull/246) owner: Day and Week; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #252](https://github.com/voidbrain/bricks/pull/252) owner: six levels; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #797](https://github.com/voidbrain/bricks/pull/797) opened by NERV from coding/f-033-t11-4f715865; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T12: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #249](https://github.com/voidbrain/bricks/pull/249) NERV Queue B batch 7; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T13: [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T14: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T15: [PR #290](https://github.com/voidbrain/bricks/pull/290) recorded; [PR #295](https://github.com/voidbrain/bricks/pull/295) Queue B batch 23 (skipped, question); [PR #298](https://github.com/voidbrain/bricks/pull/298) Queue B batch 24; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T16: [PR #295](https://github.com/voidbrain/bricks/pull/295) Queue B batch 23; [PR #299](https://github.com/voidbrain/bricks/pull/299) released in 0.30.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #798](https://github.com/voidbrain/bricks/pull/798) opened by NERV from coding/f-033-t16-8a3d0423; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T17: [PR #296](https://github.com/voidbrain/bricks/pull/296) Queue A batch 50, recorded; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1; [PR #305](https://github.com/voidbrain/bricks/pull/305) released in 0.31.0 · F-033-T18: [PR #297](https://github.com/voidbrain/bricks/pull/297) Queue A batch 52; [PR #303](https://github.com/voidbrain/bricks/pull/303) Queue D batch 1; [PR #305](https://github.com/voidbrain/bricks/pull/305) released in 0.31.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T19: [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #803](https://github.com/voidbrain/bricks/pull/803) opened by NERV from coding/f-033-t19-b4fb3b43; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T20: [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T21: [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T22: [PR #306](https://github.com/voidbrain/bricks/pull/306) recorded; [PR #307](https://github.com/voidbrain/bricks/pull/307) Queue A, implemented 2026-12-13, spec first; [PR #309](https://github.com/voidbrain/bricks/pull/309) release 0.32.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T23: [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T24: [PR #311](https://github.com/voidbrain/bricks/pull/311) recorded; [PR #314](https://github.com/voidbrain/bricks/pull/314) implemented, Queue A river mock 2; [PR #315](https://github.com/voidbrain/bricks/pull/315) release 0.33.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T25: [PR #315](https://github.com/voidbrain/bricks/pull/315) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T26 and T27; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T26: [PR #332](https://github.com/voidbrain/bricks/pull/332) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T25; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #517](https://github.com/voidbrain/bricks/pull/517) closed on the screenshot check · F-033-T27: [PR #332](https://github.com/voidbrain/bricks/pull/332) recorded; [PR #333](https://github.com/voidbrain/bricks/pull/333) implemented, River as the mock with F-033-T25; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #804](https://github.com/voidbrain/bricks/pull/804) opened by NERV from coding/f-033-t27-5811887e; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T28: [PR #341](https://github.com/voidbrain/bricks/pull/341) recorded; [PR #430](https://github.com/voidbrain/bricks/pull/430) implemented (Queue BT2), specs first; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T29: [PR #343](https://github.com/voidbrain/bricks/pull/343) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T30: [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #816](https://github.com/voidbrain/bricks/pull/816) opened by NERV from coding/f-033-t30-e0fd9606; [PR #826](https://github.com/voidbrain/bricks/pull/826) read and closed · F-033-T31: [PR #382](https://github.com/voidbrain/bricks/pull/382) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T32: [PR #424](https://github.com/voidbrain/bricks/pull/424) recorded, then implemented on branch records/f033-t32-train-head (queue BS 2026-12-15); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #817](https://github.com/voidbrain/bricks/pull/817) opened by NERV from coding/f-033-t32-49bcfd03 · F-033-T33: [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T34: [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T35: [PR #435](https://github.com/voidbrain/bricks/pull/435) recorded and implemented (Bricks lane CA); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T36: [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 · F-033-T37: [PR #451](https://github.com/voidbrain/bricks/pull/451) PR (queue QB2); [PR #485](https://github.com/voidbrain/bricks/pull/485) derived closing 2026-12-18 · F-033-T38: [PR #488](https://github.com/voidbrain/bricks/pull/488) records PR; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #503](https://github.com/voidbrain/bricks/pull/503) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release · F-033-T39: [PR #502](https://github.com/voidbrain/bricks/pull/502) records PR; [PR #513](https://github.com/voidbrain/bricks/pull/513) merge train that landed the records PR; the implementation is not in it; [PR #569](https://github.com/voidbrain/bricks/pull/569) opened by NERV; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 · F-033-T40: [PR #506](https://github.com/voidbrain/bricks/pull/506) recorded; [PR #538](https://github.com/voidbrain/bricks/pull/538) implementation; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-033-T41: [PR #507](https://github.com/voidbrain/bricks/pull/507) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T42: [PR #508](https://github.com/voidbrain/bricks/pull/508) records PR; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #540](https://github.com/voidbrain/bricks/pull/540) first version, closed unmerged: replaced by #603; [PR #606](https://github.com/voidbrain/bricks/pull/606) rewritten for the landing board; [PR #702](https://github.com/voidbrain/bricks/pull/702) opened by NERV; [PR #718](https://github.com/voidbrain/bricks/pull/718) closed · F-033-T43: [PR #512](https://github.com/voidbrain/bricks/pull/512) recorded; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); [PR #563](https://github.com/voidbrain/bricks/pull/563) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #818](https://github.com/voidbrain/bricks/pull/818) opened by NERV from coding/f-033-t43-123b37e4 · F-033-T44: [PR #541](https://github.com/voidbrain/bricks/pull/541) record; [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T45: [PR #543](https://github.com/voidbrain/bricks/pull/543) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-033-T46: [PR #550](https://github.com/voidbrain/bricks/pull/550) record; [PR #619](https://github.com/voidbrain/bricks/pull/619) opened by NERV; [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #819](https://github.com/voidbrain/bricks/pull/819) opened by NERV from coding/f-033-t46-3be8fc0c · F-033-T47: [PR #575](https://github.com/voidbrain/bricks/pull/575) record; [PR #581](https://github.com/voidbrain/bricks/pull/581) ready (River close-out); supersedes #575; [PR #588](https://github.com/voidbrain/bricks/pull/588) implemented (River close-out); [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release · F-033-T48: [PR #599](https://github.com/voidbrain/bricks/pull/599) recorded; [PR #606](https://github.com/voidbrain/bricks/pull/606) moved to the landing board · F-033-T49: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #696](https://github.com/voidbrain/bricks/pull/696) recorded · F-033-T50: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #696](https://github.com/voidbrain/bricks/pull/696) recorded · F-033-T51: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #820](https://github.com/voidbrain/bricks/pull/820) opened by NERV from coding/f-033-t51-050d95bb · F-033-T52: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #789](https://github.com/voidbrain/bricks/pull/789) opened by NERV from coding/f-033-t52-a2e93d06; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T53: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #631](https://github.com/voidbrain/bricks/pull/631) derived closing 2026-12-23 · F-033-T54: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #790](https://github.com/voidbrain/bricks/pull/790) opened by NERV from coding/f-033-t54-8130097d; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T55: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T56: [PR #614](https://github.com/voidbrain/bricks/pull/614) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-033-T57: [PR #687](https://github.com/voidbrain/bricks/pull/687) opened by NERV; [PR #821](https://github.com/voidbrain/bricks/pull/821) opened by NERV from coding/f-033-t57-a26fd291 · F-033-T58: [PR #618](https://github.com/voidbrain/bricks/pull/618) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T59: [PR #659](https://github.com/voidbrain/bricks/pull/659) recorded · F-033-T60: [PR #661](https://github.com/voidbrain/bricks/pull/661) recorded · F-033-T61: [PR #662](https://github.com/voidbrain/bricks/pull/662) recorded · F-033-T63: [PR #669](https://github.com/voidbrain/bricks/pull/669) recorded; [PR #822](https://github.com/voidbrain/bricks/pull/822) opened by NERV from coding/f-033-t63-fe084055 · F-033-T64: [PR #670](https://github.com/voidbrain/bricks/pull/670) recorded · F-033-T65: [PR #672](https://github.com/voidbrain/bricks/pull/672) recorded · F-033-T66: [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #805](https://github.com/voidbrain/bricks/pull/805) opened by NERV from coding/f-033-t66-56ef5632; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T67: [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #695](https://github.com/voidbrain/bricks/pull/695) recorded; [PR #806](https://github.com/voidbrain/bricks/pull/806) opened by NERV from coding/f-033-t67-55c85602; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30; [PR #840](https://github.com/voidbrain/bricks/pull/840) joined and closed · F-033-T68: [PR #694](https://github.com/voidbrain/bricks/pull/694) recorded; [PR #807](https://github.com/voidbrain/bricks/pull/807) opened by NERV from coding/f-033-t68-a41ea52d; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T69: [PR #709](https://github.com/voidbrain/bricks/pull/709) implemented; [PR #808](https://github.com/voidbrain/bricks/pull/808) opened by NERV from coding/f-033-t69-8531561c; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T70: [PR #711](https://github.com/voidbrain/bricks/pull/711) implemented; [PR #809](https://github.com/voidbrain/bricks/pull/809) opened by NERV from coding/f-033-t70-a0f36ecb; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-033-T71: [PR #715](https://github.com/voidbrain/bricks/pull/715) recorded; [PR #810](https://github.com/voidbrain/bricks/pull/810) opened by NERV from coding/f-033-t71-4e27775f; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### <a id="f-050"></a>[✨ F-050](#top)

**bx-trace: a run's steps as a tree and a waterfall**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2.5 h agent + 0.25 h owner | — | — | 🤖 | — | ⏳ 🤔 |

💻 **→** Next: F-050-T03 — Pictures of the draft trace page, for the owner to look at (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS: "Their trace view ... a draft before? ... using Clay?". NERV will show each coding job and Misato turn as a trace (nerv:F-211): nested steps on a time axis with model, tokens and duration. Bricks has no part for it; the view is drafted in 🗿 Clay first (clay:F-006). |
| **Reproduce** | catalogue: no trace part. |
| **Check** | F-050-T01: a spec committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-050-t03"></a>F-050-T03 — Pictures of the draft trace page, for the owner to look at | — | 0 h | 0.5 h | Planned | — | [F-050-T02](#f-050-t02) | library | 🤖 | [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30 |
| 🟢 Small | <a id="f-050-t02"></a>F-050-T02 — Owner decision: is the draft page of bx-trace right, and what should change? | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-050-T03](#f-050-t03) | [F-050-T01](#f-050-t01) | library | ⏳ 🤔 | [PR #827](https://github.com/voidbrain/bricks/pull/827); [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30 |
| 🟡 Medium | <a id="f-050-t01"></a>F-050-T01 — bx-trace: nested steps on a time axis, with model, tokens and duration, built from the Clay draft | 2 h | 0 h | 2 h | Planned | [F-050-T02](#f-050-t02) | — | library | ⏳ 🤖 | [PR #274](https://github.com/voidbrain/bricks/pull/274) recorded; [PR #837](https://github.com/voidbrain/bricks/pull/837) read against newer work |
| 🟡 Medium | **Total** | 2 h (1 of 3 steps) | 0 h (0 of 3 steps recorded) | 2.5 h agent + 0.25 h owner | 0 of 3 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-050.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-050-T01: [PR #274](https://github.com/voidbrain/bricks/pull/274) recorded; [PR #837](https://github.com/voidbrain/bricks/pull/837) read against newer work · F-050-T02: [PR #827](https://github.com/voidbrain/bricks/pull/827); [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30 · F-050-T03: [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="f-090"></a>[✨ F-090](#top)

**Wiring board: fits a phone and its drawing, draws wire kinds with a legend, and picks a wire in its own lane**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-090-T03 — Wiring board: each wire in its own lane, and a wire picked and named in words, also read-only (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The owner approved the 🏗️ Blueprints wiring and top view drawing on 2026-12-22 (chat, "yes", passed on by the coordinating session): blueprints:F-005-T02 shows a build's wiring read-only at 1440 and 390 px. bx-wiring-board cannot draw it yet: a part's name sits in the middle of its box among the pads, the board has one fixed height, its title is always an h3, a finger on it cannot scroll the page, every wire looks the same, and wires run over each other with no way to pick one. Searched first: F-043-T03 (pads and wires, closed) and F-043-T04 (a tone for a damaged part, pad or wire, planned) do not cover it. |
| **Reproduce** | In the catalogue, give bx-wiring-board a read-only board with a dozen parts and forty wires at 390 px: names cover pads, the drawing is shrunk or cut in a fixed frame, the page does not scroll from it, and no wire can be told from its neighbour. |
| **Check** | Beside the approved drawing (F-005-T02 of Blueprints; the approved drawing is wiring-and-top-view-1440-drawing.png, -1440-drawing-dark.png, -1440-drawing-wire-picked.png, -390-drawing.png and -390-drawing-wire-picked.png (invented toy build), kept in voidbrain/Blueprints docs/design/wiring/ with their page.json sources), the catalogue's invented sample matches at 1440 and 390 px in light and dark; F-090-T01 to F-090-T03 each with unit tests, a browser test with axe, a catalogue sample, the style guide line and a changelog fragment, in a released version; an editable board keeps working as today. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-090-t03"></a>F-090-T03 — Wiring board: each wire in its own lane, and a wire picked and named in words, also read-only | — | 0 h | 0.5 h | Implemented; verification pending | — | [F-090-T04](#f-090-t04) | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | <a id="f-090-t04"></a>F-090-T04 — Wiring board: arrow-key moves stay quick on a large board, and a shared pad goes from wire to wire | — | 0 h | 1 h | Ready | [F-090-T03](#f-090-t03) | — | library | — |
| 🟡 Medium | **Total** | — | 0 h (0 of 4 steps recorded) | 1.5 h | 2 of 4 completed | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-090-t01"></a>F-090-T01 — Wiring board: names above the parts, a board that fits the phone and its drawing's height, a heading level, and page scrolling by finger | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #777](https://github.com/voidbrain/bricks/pull/777) opened by NERV from coding/f-090-t01-ed41619f; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-090-t02"></a>F-090-T02 — Wiring board: a kind per wire, drawn with its own colour and line, and a legend in words | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #779](https://github.com/voidbrain/bricks/pull/779) opened by NERV from coding/f-090-t02-1fa7e657; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-090.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-090-T01: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #777](https://github.com/voidbrain/bricks/pull/777) opened by NERV from coding/f-090-t01-ed41619f; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-090-T02: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #779](https://github.com/voidbrain/bricks/pull/779) opened by NERV from coding/f-090-t02-1fa7e657; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-090-T03: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-111"></a>[✨ F-111](#top)

**A picture with a caption that opens large**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 4 h | — | — | 🤖 | — | — |

💻 **→** Next: F-111-T01 — A picture part with alt text, caption and a large view, built on bx-dialog (Planned).

| | |
|---|---|
| **Issue** | Bricks has no part for a photo or drawing in a page with its caption. bx-picture draws an icon, bx-photo-strip takes photos in, bx-image-choice-card is a choice. Blueprints builds figure, img and figcaption by hand in its page and its gallery: 8 of the 9 hand-built parts it has left. |
| **Reproduce** | Look in the catalogue for a part that shows an image with alt text and a caption, and shows it large on request: there is none. |
| **Check** | The part is in the catalogue in every theme with axe clean, and Blueprints can replace its three kinds of hand-built part with it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-111-t01"></a>F-111-T01 — A picture part with alt text, caption and a large view, built on bx-dialog | — | 0 h | 4 h | Planned | library |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 4 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-111.md)

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-31 |
| Verification | Pending |
| Reviewed | 2026-12-31 |

</details>

---

### <a id="f-107"></a>[✨ F-107](#top)

**Group and train panels can stand in a dock without their own frame, title and Close**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-107-T01 — docked on bx-group-panel and bx-train-panel; the dock's focus ring round its bar; a panel keeps its scroll (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV:F-261 puts its opened batch and landing in bx-dock. The dock's bar already gives the panel a title, a frame and a Close button; bx-group-panel and bx-train-panel draw their own again inside it, so a reader sees two titles, two frames and two Close buttons. The bar's focus ring is drawn on the title's text, not round the bar, and a wheel at the end of a panel's scroll moves the page behind it. |
| **Reproduce** | Put a bx-group-panel in an ng-template bxDockPanel with closable: two buttons close it and its title is there twice. Tab to a dock title: the ring crosses the words. |
| **Check** | With docked, bx-group-panel and bx-train-panel draw no frame, title or Close and leave Escape to the dock; without it nothing changes. The dock's ring goes round the whole bar and a scrolling panel keeps its scroll; every theme, axe clean |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-107-t01"></a>F-107-T01 — docked on bx-group-panel and bx-train-panel; the dock's focus ring round its bar; a panel keeps its scroll | — | 0 h | 2 h | Implemented; verification pending | library | [PR #825](https://github.com/voidbrain/bricks/pull/825) recorded |
| 🟡 Medium | <a id="f-107-t02"></a>F-107-T02 — bx-calendar's own view and week controls can stand in the dock's bar | — | 0 h | 2 h | Planned | library | [PR #825](https://github.com/voidbrain/bricks/pull/825) recorded |
| 🟢 Small | <a id="f-107-t03"></a>F-107-T03 — bx-dock's gutter is the page's gap: 14 px where the page has 14 | — | 0 h | 1 h | Planned | library | [PR #825](https://github.com/voidbrain/bricks/pull/825) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 3 steps recorded) | 5 h | 0 of 3 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-107.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-107-T01: [PR #825](https://github.com/voidbrain/bricks/pull/825) recorded · F-107-T02: [PR #825](https://github.com/voidbrain/bricks/pull/825) recorded · F-107-T03: [PR #825](https://github.com/voidbrain/bricks/pull/825) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

### <a id="f-108"></a>[✨ F-108](#top)

**Lines over months: bx-line-chart on a phone, and a line of states**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟣 Very large | 10 h | — | — | 🤖 | — | — |

💻 **→** Next: F-108-T01 — bx-line-chart lays out in its measured width, with ticks at weeks or months (Planned).

| | |
|---|---|
| **Issue** | Asked by 🛩️ FPVBuddy:F-025 (the owner, 2026-12-30, about its drawing of a battery over time: "yes, right as drawn, discharged red after one day"). `bx-line-chart` cannot draw it: it lays out at a fixed width of 800, so its text shrinks on a phone; its time axis has no ticks at weeks or months; its marks repeat after four lines; a line cannot change colour along the way; band names stand outside the plot. Bricks has no line over named states. |
| **Reproduce** | `projects/bricks/components/line-chart.ts` on main: `VIEW_WIDTH = 800`, while `chart-base.ts` already measures the drawn width for other charts; `CHART_SHAPES` has four marks; a series has one `tone`. Show six lines over six months at 390 px. |
| **Check** | Both charts of the drawing in FPVBuddy (`docs/design/F-025/battery-over-time.html`) can be made from Bricks parts with invented data, at 390 px and on a computer, with nothing drawn by hand in the app; every theme, axe clean, 320 px; existing uses of `bx-line-chart` keep their meaning |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-108-t01"></a>F-108-T01 — bx-line-chart lays out in its measured width, with ticks at weeks or months | — | 0 h | 3 h | Planned | — | [F-108-T02](#f-108-t02), [F-108-T03](#f-108-t03) | library | [PR #836](https://github.com/voidbrain/bricks/pull/836) recorded |
| 🟡 Medium | <a id="f-108-t02"></a>F-108-T02 — bx-line-chart tells six lines apart, and a line can change colour from a point on | — | 0 h | 3 h | Planned | [F-108-T01](#f-108-t01) | — | library | [PR #836](https://github.com/voidbrain/bricks/pull/836) recorded |
| 🟡 Medium | <a id="f-108-t03"></a>F-108-T03 — bx-state-line: one stepped line over named levels on the time axis | — | 0 h | 4 h | Planned | [F-108-T01](#f-108-t01) | — | library | [PR #836](https://github.com/voidbrain/bricks/pull/836) recorded |
| 🟣 Very large | **Total** | — | 0 h (0 of 3 steps recorded) | 10 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-108.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-108-T01: [PR #836](https://github.com/voidbrain/bricks/pull/836) recorded · F-108-T02: [PR #836](https://github.com/voidbrain/bricks/pull/836) recorded · F-108-T03: [PR #836](https://github.com/voidbrain/bricks/pull/836) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

### <a id="b-146"></a>[🐞 B-146](#top)

**bx-app-header without links draws an empty navigation**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | [F-110-T01](#f-110-t01) | 🤖 | — | — |

💻 **→** Next: B-146-T01 — Failing test first: no nav in bx-app-header without links (Planned).

| | |
|---|---|
| **Issue** | The template of bx-app-header draws nav and ul whatever links holds. With an empty list a screen reader meets a navigation called Main navigation with nothing in it. Found on 2026-12-31 by reading projects/bricks/components/app-header.ts, not in a running app. |
| **Reproduce** | Give bx-app-header an empty list of links: nav.bx-app-header-nav with an empty ul is in the page. |
| **Check** | Without links there is no nav; with one link it is as before. Failing test first in projects/bricks/components/app-header.spec.ts. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-146-t01"></a>B-146-T01 — Failing test first: no nav in bx-app-header without links | — | 0 h | 0.5 h | Planned | — | [F-110-T01](#f-110-t01) | library |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-146.md)

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-31 |
| Verification | Pending |
| Reviewed | 2026-12-31 |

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

### <a id="b-138"></a>[🐞 B-138](#top)

**bx-wiring-board: a part or pad whose id has a space cannot be wired**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-138-T01 — Failing test first: a wire between ids with spaces (Planned).

| | |
|---|---|
| **Issue** | The surface contract takes ids of 1 to 120 characters, spaces included. The board joins part and pad with a space and splits at spaces to make the wire, so the wire is refused and nothing is said to the reader. |
| **Reproduce** | Probe on 5e5151f9: Enter on a pad of part 'motor1' and on a pad of 'esc' emits one connect operation; with the part 'motor 1', or the pad 'p 1', it emits none. wiring-board.ts, wire() and pick(). |
| **Check** | Parts and pads with spaces in their ids are wired by pointer and by keyboard, as the others |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-138-t01"></a>B-138-T01 — Failing test first: a wire between ids with spaces | — | 0 h | 0.25 h | Planned | library | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-138.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-138-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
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

### <a id="b-141"></a>[🐞 B-141](#top)

**The contract rule and the area notes say less than what is done**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-141-T01 — AGENTS.md says which contract additions keep the version, as the owner answers; areas.md names the browser jobs for axe (Planned).

| | |
|---|---|
| **Issue** | AGENTS.md says that editing an existing schema or its validation is a new contract version. Since 2026-12-21 board version 2 took optional fields and operations (colour, legend, look, images; F-054, F-080), the wiring board took kind and warning, and B-101 made the image address check of an existing schema stricter, all without a new version. docs/agents/areas.md also says that CI runs axe in the check job; it runs in the browser jobs. |
| **Reproduce** | git diff cef245aac 5e5151f9 -- projects/bricks/contract/surface.ts, against AGENTS.md (Architecture, the genUI surface contract) and docs/agents/areas.md (Browser tests) |
| **Check** | The rule says which additions keep the version and how a stricter check is announced, and the axe line names the browser jobs |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-141-t01"></a>B-141-T01 — AGENTS.md says which contract additions keep the version, as the owner answers; areas.md names the browser jobs for axe | — | 0 h | 0.5 h | Planned | maintenance | 🤖 | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.5 h | 1 of 2 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-141-t02"></a>B-141-T02 — Owner decision: which additions to a contract schema keep its version | — | 0 h | Completed | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-141.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-141-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded · B-141-T02: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30. — |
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

### <a id="b-145"></a>[🐞 B-145](#top)

**The quick check passes what CI then refuses**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-145-T01 — check:fast runs what CI's checks run (Implemented; verification pending).

| | |
|---|---|
| **Issue** | `npm run check:fast` left out five checks that CI runs: file sizes, conventions, the archive's summary, integrations and tooling. A change could pass here and fail on GitHub, where each round costs a whole run. |
| **Reproduce** | 2026-12-30: #830 failed twice in CI on the size limit of `e2e/catalogue.spec.ts`, after `check:fast` had passed. |
| **Check** | `tools/check-fast.test.mjs` compares the two lists: a check that CI runs by name is in `check:fast`, or stands in the test with the reason why a push cannot wait for it. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-145-t01"></a>B-145-T01 — check:fast runs what CI's checks run | 0.5 h | 0 h | 0 h | Implemented; verification pending | maintenance | [PR #832](https://github.com/voidbrain/bricks/pull/832) built |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-145.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-145-T01: [PR #832](https://github.com/voidbrain/bricks/pull/832) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

### <a id="f-003"></a>[✨ F-003](#top)

**Components, patterns and the live-view helper, on demand**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-003-T11 — bx-form-field in a row: equal control height and controls aligned at the bottom (Planned).

| | |
|---|---|
| **Issue** | The approved structure names primitives (button, input, select, toggle, badge, tag), components (card, form field, list row, tabs, dialog, toast), patterns (status row, approval card, data table, filters, empty state), foundations (layout, icons) and a live-view helper (render once, update only changed values, keyed rows). Badge and card exist (F-002). The rest is added only on real demand: each step starts when a consuming project needs it and names that project. |
| **Reproduce** | The catalogue (`npm start`) shows the landed pieces in every theme; the data table and filter bar are in it since F-003-T06. |
| **Check** | Each added piece: tokens only, inputs and outputs only, unit tests, in the catalogue in every theme with axe passing, a style-guide line, and the consuming record that asked for it named in its step. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-003-t11"></a>F-003-T11 — bx-form-field in a row: equal control height and controls aligned at the bottom | — | 0 h | 0.25 h | Planned | library | [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #556; [PR #556](https://github.com/voidbrain/bricks/pull/556) opened by NERV; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | **Total** | 37.5 h (9 of 12 steps) | 0 h (0 of 12 steps recorded) | 0.25 h | 11 of 12 completed | | |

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
| PR / evidence | Steps: F-003-T01: [PR #7](https://github.com/voidbrain/bricks/pull/7) button, input, select, toggle and tag primitives (first consumer: NERV F-130 dashboard); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T02: [PR #47](https://github.com/voidbrain/bricks/pull/47) T02 · F-003-T03: [PR #9](https://github.com/voidbrain/bricks/pull/9) framework-free live-view helper and catalogue demo (demand: NERV B-145 non-Angular live views); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T04: [PR #48](https://github.com/voidbrain/bricks/pull/48) T04 · F-003-T05: [PR #50](https://github.com/voidbrain/bricks/pull/50) T05 · F-003-T06: [PR #52](https://github.com/voidbrain/bricks/pull/52) T06 · F-003-T07: [PR #8](https://github.com/voidbrain/bricks/pull/8) layout classes, breakpoints, safe-area tokens and the icon set; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T08: [PR #224](https://github.com/voidbrain/bricks/pull/224) recorded; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T09: [PR #254](https://github.com/voidbrain/bricks/pull/254) recorded, NERV Queue B batch 9; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-003-T10: [PR #438](https://github.com/voidbrain/bricks/pull/438) recorded; [PR #441](https://github.com/voidbrain/bricks/pull/441) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-003-T11: [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #556; [PR #556](https://github.com/voidbrain/bricks/pull/556) opened by NERV; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-003-T12: [PR #546](https://github.com/voidbrain/bricks/pull/546) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #558; [PR #558](https://github.com/voidbrain/bricks/pull/558) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded. — |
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
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Hobo writes its shared components for bricks (Hobo F-010 tracks its move). This record owns bricks' side: what Hobo needs and a migration note. Hobo's look (warm off-white, teal accent) is either `base` or a new theme, decided with the owner when the inventory is done. |
| **Reproduce** | Hobo has its own tokens in src/styles.scss; the [inventory](inventories/2026-12-02-hobo-ui.md) maps them and sets out the look options. |
| **Check** | An inventory of Hobo's tokens and components mapped to bricks; its look as a theme or `base` (owner's call); a migration note in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | 5 h (3 of 5 steps) | 0 h (0 of 5 steps recorded) | 0 h | 5 of 5 completed | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-007-t01"></a>F-007-T01 — Inventory Hobo's UI and map its tokens | 2 h | 0 h | Completed | [PR #55](https://github.com/voidbrain/bricks/pull/55) T01 |
| — | <a id="f-007-t02"></a>F-007-T02 — Owner picks Hobo's look: base or a Hobo theme | 0 h | 0 h | Completed | [PR #91](https://github.com/voidbrain/bricks/pull/91) owner chose B |
| — | <a id="f-007-t03"></a>F-007-T03 — Migration note for Hobo and the release that carries it | 3 h | 0 h | Completed | [PR #425](https://github.com/voidbrain/bricks/pull/425) queue BO, awaiting CI; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30 |
| — | <a id="f-007-t04"></a>F-007-T04 — bx-sortable-list: a trailing actions slot on each item (inventory gap H3) | — | 0 h | Completed | [PR #423](https://github.com/voidbrain/bricks/pull/423) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-007-t05"></a>F-007-T05 — Changelog: every app with bx-theme-switch will offer Hobo | — | 0 h | Completed | [PR #425](https://github.com/voidbrain/bricks/pull/425) the changelog sentence (c5a04046, 839169ea); [PR #642](https://github.com/voidbrain/bricks/pull/642) released in 0.41.0; [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #688](https://github.com/voidbrain/bricks/pull/688) opened by NERV; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-007.md) · [Notes](work/notes/F-007/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #55](https://github.com/voidbrain/bricks/pull/55) T01 · F-007-T02: [PR #91](https://github.com/voidbrain/bricks/pull/91) owner chose B · F-007-T03: [PR #425](https://github.com/voidbrain/bricks/pull/425) queue BO, awaiting CI; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30 · F-007-T04: [PR #423](https://github.com/voidbrain/bricks/pull/423) implemented; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-007-T05: [PR #425](https://github.com/voidbrain/bricks/pull/425) the changelog sentence (c5a04046, 839169ea); [PR #642](https://github.com/voidbrain/bricks/pull/642) released in 0.41.0; [PR #606](https://github.com/voidbrain/bricks/pull/606) recorded; [PR #688](https://github.com/voidbrain/bricks/pull/688) opened by NERV; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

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
| 🟢 Small | <a id="f-057-t02"></a>F-057-T02 — bx-usage-meter: a bar or ring against its limit, a state word and a sparkline | — | 0 h | 0.25 h | Implemented; verification pending | library | [PR #323](https://github.com/voidbrain/bricks/pull/323) recorded; [PR #755](https://github.com/voidbrain/bricks/pull/755) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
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
| PR / evidence | Steps: F-057-T01: [PR #323](https://github.com/voidbrain/bricks/pull/323) recorded; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-057-T02: [PR #323](https://github.com/voidbrain/bricks/pull/323) recorded; [PR #755](https://github.com/voidbrain/bricks/pull/755) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-008"></a>[✨ F-008](#top)

**Grover adoption: what bricks ships for Grover**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-008-T02 — Migration note for Grover and the release that carries it (Planned).

| | |
|---|---|
| **Issue** | Grover (Angular) adopts bricks for its UI. This record owns bricks' side: an inventory of Grover's UI against bricks and a migration note in a released version. |
| **Reproduce** | Grover has its own styles and components. |
| **Check** | An inventory of Grover's tokens and components mapped to bricks; gaps planned in F-003; a migration note in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-008-t02"></a>F-008-T02 — Migration note for Grover and the release that carries it | 2 h | 0 h | 2 h | Planned | adoption | [PR #199](https://github.com/voidbrain/bricks/pull/199); [PR #756](https://github.com/voidbrain/bricks/pull/756) opened by NERV from coding/f-008-t02-4b56203e |
| 🟡 Medium | **Total** | 5 h (3 of 4 steps) | 0 h (0 of 4 steps recorded) | 2 h | 3 of 4 completed | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-008-t01"></a>F-008-T01 — Inventory Grover's UI against bricks | 2 h | 0 h | Completed | [PR #56](https://github.com/voidbrain/bricks/pull/56) T01 |
| — | <a id="f-008-t03"></a>F-008-T03 — Date, time and checkbox inputs for Grover (Gap G1) | 1 h | 0 h | Completed | [PR #148](https://github.com/voidbrain/bricks/pull/148) F-008-T03 |
| — | <a id="f-008-t04"></a>F-008-T04 — Theme grover: Grover's green look in light and dark | — | 0 h | Completed | [PR #756](https://github.com/voidbrain/bricks/pull/756) recorded; [PR #758](https://github.com/voidbrain/bricks/pull/758) implemented; [PR #795](https://github.com/voidbrain/bricks/pull/795) opened by NERV from coding/f-008-t04-59b828f8; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #56](https://github.com/voidbrain/bricks/pull/56) T01 · F-008-T02: [PR #199](https://github.com/voidbrain/bricks/pull/199); [PR #756](https://github.com/voidbrain/bricks/pull/756) opened by NERV from coding/f-008-t02-4b56203e · F-008-T03: [PR #148](https://github.com/voidbrain/bricks/pull/148) F-008-T03 · F-008-T04: [PR #756](https://github.com/voidbrain/bricks/pull/756) recorded; [PR #758](https://github.com/voidbrain/bricks/pull/758) implemented; [PR #795](https://github.com/voidbrain/bricks/pull/795) opened by NERV from coding/f-008-t04-59b828f8; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-06 |

</details>

---

### <a id="f-017"></a>[✨ F-017](#top)

**Work graph component: cards in queue order, dependency lines, critical path**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.25 h | [B-072-T02](#b-072-t02) | — | 🤖 | — | — |

💻 **→** Next: F-017-T33 — bx-work-graph: an 'outside' highlight for a card the host's filters leave out (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-27 (chat, "ok" to record it across three repositories): one view of the solution's work as a dependency graph, the critical path highlighted and each step's slack shown, laid out in swimlanes by who acts, with two looks (plain, and an Eva "skill tree" skin where finishing a step "unlocks" what depends on it). Explicitly not a Gantt (no calendar dates: work starts when an agent slot frees or the owner has time) and not PERT (no three-point estimates: one estimate per step, plus the recorded actual time). No equivalent record existed in the three repositories (searched `critical path`, `dependency graph`, `swimlane`, `skill tree` in docs on origin/main). Three records: 🚦 coordinator:F-026 (the computation and its read contract), 🧱 bricks:F-017 (the graph component), 𖣂 nerv:F-160 (the view on the "Work across projects" card, nerv:F-147, and the skin). This record is the component: a plain SVG dependency graph (docs/decisions/charts.md), keyboard-accessible, with a text list fallback, tokens and light/dark, that shares F-015's sortable interaction for the in-lane drag. Related: [F-015](work/records/F-017.md#f-015), coordinator:F-026, nerv:F-160. |
| **Reproduce** | Bricks has charts and (planned, F-015) a sortable list, but no component that draws nodes and dependencies, marks a critical path or reorders inside a lane. |
| **Check** | bx-work-graph draws cards in queue order (rank) with dependency lines and the critical path from a generic input, has a text list (F-017-T01 to T04), has the Workshop v2 card (title opens, checkbox, ⋯ menu, drag-handle room, Eva state glyph; T06), and ships in a release (T05). No dates, no PERT. Re-planned 2026-12-02: the owner's Workshop v2 decision (nerv:F-164) replaced lanes, dependency-depth columns and the in-lane reorder. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-017-t29"></a>F-017-T29 — bx-work-graph: an edge tone (ok, decision, dim, faded) so a host colours or dims one line, for the Sephirot routes | 2 h | 0 h | 0.25 h | Implemented; verification pending | [B-072-T02](#b-072-t02) | — | library | [PR #433](https://github.com/voidbrain/bricks/pull/433) implemented; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟢 Small | <a id="f-017-t33"></a>F-017-T33 — bx-work-graph: an 'outside' highlight for a card the host's filters leave out | — | 0 h | 1 h | Planned | — | — | library | [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded |
| 🟡 Medium | **Total** | 45.5 h (21 of 36 steps) | 3 h (2 of 36 steps recorded) | 1.25 h | 34 of 36 completed | | | | |

<details><summary>Done steps (34)</summary>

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
| — | <a id="f-017-t35"></a>F-017-T35 — bx-work-graph tree: group rows that move and rows that drag | — | 0 h | Completed | [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-017-t36"></a>F-017-T36 — Search marks in the title of a row card | — | 0 h | Completed | [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded; [PR #717](https://github.com/voidbrain/bricks/pull/717) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-017.md) · [Notes](work/notes/F-017/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-017-T01: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T02: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T03: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T04: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #68](https://github.com/voidbrain/bricks/pull/68); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T05: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #70](https://github.com/voidbrain/bricks/pull/70) plan; [PR #416](https://github.com/voidbrain/bricks/pull/416) implementation; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-017-T06: [PR #69](https://github.com/voidbrain/bricks/pull/69); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T07: [PR #71](https://github.com/voidbrain/bricks/pull/71) plan; [PR #126](https://github.com/voidbrain/bricks/pull/126) failing tests first (8106956), then labels, nodeFocus, highlight, selectable/menu and focusNode · F-017-T08: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #92](https://github.com/voidbrain/bricks/pull/92) visible-lines rule; [PR #97](https://github.com/voidbrain/bricks/pull/97) line modes · F-017-T09: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #128](https://github.com/voidbrain/bricks/pull/128) failing tests first (1240cba), then the kept focus and the needs/waits roles · F-017-T10: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #147](https://github.com/voidbrain/bricks/pull/147) implemented · F-017-T11: [PR #86](https://github.com/voidbrain/bricks/pull/86) recorded; [PR #132](https://github.com/voidbrain/bricks/pull/132) implemented · F-017-T12: [PR #89](https://github.com/voidbrain/bricks/pull/89) recorded; [PR #90](https://github.com/voidbrain/bricks/pull/90) band and skins recorded; [PR #144](https://github.com/voidbrain/bricks/pull/144) implemented · F-017-T13: [PR #93](https://github.com/voidbrain/bricks/pull/93) recorded; [PR #131](https://github.com/voidbrain/bricks/pull/131) implemented · F-017-T14: [PR #143](https://github.com/voidbrain/bricks/pull/143) implemented · F-017-T15: [PR #173](https://github.com/voidbrain/bricks/pull/173); [PR #179](https://github.com/voidbrain/bricks/pull/179) · F-017-T16: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #225](https://github.com/voidbrain/bricks/pull/225) batch 11; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-017-T17: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 · F-017-T18: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 · F-017-T19: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 · F-017-T20: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17; [PR #279](https://github.com/voidbrain/bricks/pull/279) release 0.26.0 · F-017-T21: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0 · F-017-T22: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #627](https://github.com/voidbrain/bricks/pull/627) opened by NERV; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed · F-017-T23: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-017-T24: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-017-T25: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0 · F-017-T26: [PR #285](https://github.com/voidbrain/bricks/pull/285) recorded, Queue A batch 43; [PR #286](https://github.com/voidbrain/bricks/pull/286) NERV Queue B batch 20; [PR #287](https://github.com/voidbrain/bricks/pull/287) release 0.28.0 · F-017-T27: [PR #292](https://github.com/voidbrain/bricks/pull/292) recorded; [PR #293](https://github.com/voidbrain/bricks/pull/293) Queue B batch 22; [PR #294](https://github.com/voidbrain/bricks/pull/294) released in 0.29.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22 · F-017-T28: [PR #436](https://github.com/voidbrain/bricks/pull/436) implemented; adopted from queue/by-1215 alone; review 2026-12-17 asked for changes, made 2026-12-22; code not landed; [PR #468](https://github.com/voidbrain/bricks/pull/468) step recorded on main without its code; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-017-T29: [PR #433](https://github.com/voidbrain/bricks/pull/433) implemented; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-017-T30: [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #557](https://github.com/voidbrain/bricks/pull/557) opened by NERV; [PR #594](https://github.com/voidbrain/bricks/pull/594) derived closing 2026-12-22 · F-017-T31: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #559](https://github.com/voidbrain/bricks/pull/559) opened by NERV; [PR #576](https://github.com/voidbrain/bricks/pull/576) derived closing 2026-12-21; [PR #574](https://github.com/voidbrain/bricks/pull/574) 0.39.0 release · F-017-T32: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #611](https://github.com/voidbrain/bricks/pull/611) unpushed work found, branch pushed; [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-017-T33: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded · F-017-T34: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #580](https://github.com/voidbrain/bricks/pull/580) records 2026-12-21: set ready (no open dependencies or owner decisions) so a Claude agent can claim and fix job PR #561; [PR #561](https://github.com/voidbrain/bricks/pull/561) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) recorded; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release · F-017-T35: [PR #521](https://github.com/voidbrain/bricks/pull/521) recorded; [PR #753](https://github.com/voidbrain/bricks/pull/753) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-017-T36: [PR #647](https://github.com/voidbrain/bricks/pull/647) recorded; [PR #717](https://github.com/voidbrain/bricks/pull/717) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) recorded; [PR #730](https://github.com/voidbrain/bricks/pull/730) derived closing 2026-12-28. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-27 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-054"></a>[✨ F-054](#top)

**Board surface for diagrams: project cards, resizable rectangles, text labels, arrow styles, side snapping and spread arrow ends**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-054-T08 — Board, diagram look: small cards say what they are in the middle, in their own colour, readable when the board is fitted (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~22:00 (via the coordinator): 'when Clay is working, I want to create a schema of the NERV ecosystem', on 🗿 Clay's board (Clay:F-002-T05). The board surface (F-021-T07, nerv-board-card) has boxes, notes, groups and centre-to-centre arrows only: no resize operation, no free text label, no project card, one arrow style, no arrow end on a card's side and no spreading of arrows that meet at one point. |
| **Reproduce** | In the catalogue board demo: an item cannot be resized; arrows are solid only and aim at item centres; two arrows into the same item overlap |
| **Check** | The board schema and its validated operations gain: a resize operation with handles (pointer and keyboard); a text label item; a project card item (icon, title, description field); arrow styles solid, dashed and dotted; arrow ends snapped to a card's N, S, E or W side; several arrows meeting the same side point spread slightly apart. Unit and browser tests, axe clean in every theme, catalogue demo, released |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-054-t08"></a>F-054-T08 — Board, diagram look: small cards say what they are in the middle, in their own colour, readable when the board is fitted | — | 0 h | 0.5 h | Planned | library | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟡 Medium | <a id="f-054-t09"></a>F-054-T09 — bx-board-card takes an edit from its host and keeps the reader's view | — | 0 h | 2 h | Planned | library | — |
| 🟡 Medium | **Total** | — | 0 h (0 of 10 steps recorded) | 2.5 h | 8 of 10 completed | | |

<details><summary>Done steps (8)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-054-t01"></a>F-054-T01 — Board: resize operation with handles (pointer and keyboard) and a free text label item | — | 0 h | Completed | [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #327](https://github.com/voidbrain/bricks/pull/327) Bricks queue batch 2; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-054-t02"></a>F-054-T02 — Board: a project card item (icon, title, description field) | — | 0 h | Completed | [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #327](https://github.com/voidbrain/bricks/pull/327) Bricks queue batch 2; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-054-t03"></a>F-054-T03 — Board: arrow styles (solid, dashed, dotted) and ends snapped to a card's N, S, E or W side | — | 0 h | Completed | [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #328](https://github.com/voidbrain/bricks/pull/328) Bricks queue batch 3; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-054-t04"></a>F-054-T04 — Board: arrows meeting the same side point spread slightly apart; release | — | 0 h | Completed | [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #328](https://github.com/voidbrain/bricks/pull/328) Bricks queue batch 3; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release |
| — | <a id="f-054-t05"></a>F-054-T05 — Board: ellipse and line shapes, and lasso selection | — | 0 h | Completed | [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #406](https://github.com/voidbrain/bricks/pull/406) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-054-t06"></a>F-054-T06 — Board: an arrow takes a named theme colour, with a legend that says what each colour means | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| — | <a id="f-054-t07"></a>F-054-T07 — Board: the diagram look, right-angle arrows, each alone from one card to another | — | 0 h | Completed | [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-054-t10"></a>F-054-T10 — Board: a tight second row still gets its arrows around the cards | — | 0 h | Completed | [PR #741](https://github.com/voidbrain/bricks/pull/741) opened by NERV from coding/f-054-t10-262db197; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-054.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-054-T01: [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #327](https://github.com/voidbrain/bricks/pull/327) Bricks queue batch 2; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-054-T02: [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #327](https://github.com/voidbrain/bricks/pull/327) Bricks queue batch 2; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-054-T03: [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #328](https://github.com/voidbrain/bricks/pull/328) Bricks queue batch 3; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-054-T04: [PR #317](https://github.com/voidbrain/bricks/pull/317) recorded; [PR #328](https://github.com/voidbrain/bricks/pull/328) Bricks queue batch 3; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release · F-054-T05: [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #406](https://github.com/voidbrain/bricks/pull/406) implementation; [PR #439](https://github.com/voidbrain/bricks/pull/439) release 0.35.0; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-054-T06: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded · F-054-T07: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-054-T08: [PR #621](https://github.com/voidbrain/bricks/pull/621) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-054-T10: [PR #741](https://github.com/voidbrain/bricks/pull/741) opened by NERV from coding/f-054-t10-262db197; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main. — |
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

💻 **→** Next: F-096-T02 — Drop marks: what a dragged file would do on a folder, over an area, or not at all (Planned).

| | |
|---|---|
| **Issue** | 2026-12-23, for 𖣂 NERV's Coding page (NERV:F-174-T39 and T50): `bx-code-view` tells its host nothing about selected lines, and neither `bx-file-tree` nor any other part can say what a dragged file would do in each place; `bx-file-drop` is one zone of its own. |
| **Reproduce** | Read projects/bricks/components/code-view.ts, file-tree.ts and file-drop.ts on main 0cf825c4. |
| **Check** | Every step's acceptance; NERV's Coding page beside the owner's pictures coding-selection-1440.png, coding-selection-compare-1440.png and coding-drop-1440.png. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-096-t02"></a>F-096-T02 — Drop marks: what a dragged file would do on a folder, over an area, or not at all | — | 0 h | 1.5 h | Planned | library | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 1.5 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-096-t01"></a>F-096-T01 — The code view tells which lines are selected, and holds a small bar beside them | — | 0 h | Completed | [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #764](https://github.com/voidbrain/bricks/pull/764) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-096.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-096-T01: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #764](https://github.com/voidbrain/bricks/pull/764) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-096-T02: [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-110"></a>[✨ F-110](#top)

**bx-app-header has a place for the page's title**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | [B-146-T01](#b-146-t01) | — | ⏳ | — | — |

💻 **→** Next: F-110-T01 — A place for the page's title in bx-app-header, shown with bx-language-switch (Planned).

| | |
|---|---|
| **Issue** | bx-app-header holds a brand link, a status, links and the host's controls. An app without a menu, whose header says the name of the page shown and lets the reader choose the language, has no place for that name, so it builds a header of its own (FPVBuddy:F-117-T23). The language switch is there already: bx-language-switch can stand among the controls after the links, but no example shows it. |
| **Reproduce** | Build a header with the page's title and a language switch from bx-app-header: the title fits only in the brand link or in the place for a status. |
| **Check** | The title has a place of its own in the header, the catalogue shows it together with bx-language-switch, and FPVBuddy can drop its own header element. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-110-t01"></a>F-110-T01 — A place for the page's title in bx-app-header, shown with bx-language-switch | — | 0 h | 2 h | Planned | [B-146-T01](#b-146-t01) | — | library |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-110.md)

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-31 |
| Verification | Pending |
| Reviewed | 2026-12-31 |

</details>

---

### <a id="f-056"></a>[✨ F-056](#top)

**Editor parts: a floating panel, a drawing tool palette and a theme switch**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 6.75 h | — | — | 🤖 | — | — |

💻 **→** Next: F-056-T02 — bx-tool-palette: a vertical tool strip, one tool active, shortcuts and tooltips (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~22:30 (via the coordinator), for 🗿 Clay: 'a Photoshop-style tool palette' (vertical strip, one tool active, shortcuts, tooltips), 'a floating panel you can drag and minimize by clicking its title bar, keeping its position' (🗺️ OpenBando has its own, not from Bricks), and 'a style switcher: switch the board's and the mock's Bricks theme live'. Bricks has none of these as parts: bx-toolbar is a horizontal row, the catalogue's theme switcher is three bx-select fields local to the catalogue app. |
| **Reproduce** | Search projects/bricks for a floating panel, a tool palette or a theme switch component: none |
| **Check** | bx-floating-panel, bx-tool-palette and bx-theme-switch in the library, each with a catalogue demo, unit and browser tests, axe clean in every theme, keyboard paths, Italian and English labels; released; 🗿 Clay and 🗺️ OpenBando adopt them |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-056-t02"></a>F-056-T02 — bx-tool-palette: a vertical tool strip, one tool active, shortcuts and tooltips | — | 0 h | 0.25 h | Planned | library | [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #422](https://github.com/voidbrain/bricks/pull/422) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| 🟡 Medium | <a id="f-056-t07"></a>F-056-T07 — bx-floating-panel: docks inside its area | — | 0 h | 3 h | Planned | library | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded |
| 🟡 Medium | <a id="f-056-t08"></a>F-056-T08 — The whole dock column minimises and comes loose as one; each panel shows its two buttons | — | 0 h | 3 h | Planned | library | [PR #841](https://github.com/voidbrain/bricks/pull/841) recorded |
| 🟢 Small | <a id="f-056-t09"></a>F-056-T09 — The dragged panel lies over the drop place, not under it | — | 0 h | 0.5 h | Planned | library | [PR #841](https://github.com/voidbrain/bricks/pull/841) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 9 steps recorded) | 6.75 h | 5 of 9 completed | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-056-t01"></a>F-056-T01 — bx-floating-panel: drag by the title bar, minimise by clicking it, position kept | — | 0 h | Completed | [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep |
| — | <a id="f-056-t03"></a>F-056-T03 — bx-theme-switch: theme, mode and accent from the themes API, live | — | 0 h | Completed | [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #330](https://github.com/voidbrain/bricks/pull/330) Bricks queue batch 4; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release |
| — | <a id="f-056-t04"></a>F-056-T04 — bx-floating-panel: a cancelled drag does not swallow the next key on the title bar | — | 0 h | Completed | [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #593](https://github.com/voidbrain/bricks/pull/593) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) 0.40.0 release; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release |
| — | <a id="f-056-t05"></a>F-056-T05 — bx-dock: one column of panels that fold, reorder, float, snap back and resize | — | 0 h | Completed | [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed |
| — | <a id="f-056-t06"></a>F-056-T06 — bx-floating-panel: the host sets and reads place and size after load | — | 0 h | Completed | [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #742](https://github.com/voidbrain/bricks/pull/742) opened by NERV from coding/f-056-t06-47963d95; [PR #793](https://github.com/voidbrain/bricks/pull/793) opened by NERV from coding/f-056-t06-f82adbda; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-056.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-056-T01: [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #459](https://github.com/voidbrain/bricks/pull/459) PR (Queue BRK); [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep · F-056-T02: [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #422](https://github.com/voidbrain/bricks/pull/422) recorded; [PR #568](https://github.com/voidbrain/bricks/pull/568) closing sweep; [PR #611](https://github.com/voidbrain/bricks/pull/611) closing sweep 2026-12-22; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-056-T03: [PR #319](https://github.com/voidbrain/bricks/pull/319) recorded; [PR #330](https://github.com/voidbrain/bricks/pull/330) Bricks queue batch 4; [PR #401](https://github.com/voidbrain/bricks/pull/401) release 0.34.0; [PR #408](https://github.com/voidbrain/bricks/pull/408) closed on the v0.34.0 release · F-056-T04: [PR #478](https://github.com/voidbrain/bricks/pull/478) recorded; [PR #593](https://github.com/voidbrain/bricks/pull/593) opened by NERV; [PR #595](https://github.com/voidbrain/bricks/pull/595) 0.40.0 release; [PR #597](https://github.com/voidbrain/bricks/pull/597) closed on the 0.40.0 release · F-056-T05: [PR #640](https://github.com/voidbrain/bricks/pull/640) recorded; [PR #642](https://github.com/voidbrain/bricks/pull/642) recorded; [PR #720](https://github.com/voidbrain/bricks/pull/720) Verified on main and closed · F-056-T06: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded; [PR #742](https://github.com/voidbrain/bricks/pull/742) opened by NERV from coding/f-056-t06-47963d95; [PR #793](https://github.com/voidbrain/bricks/pull/793) opened by NERV from coding/f-056-t06-f82adbda; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-056-T07: [PR #632](https://github.com/voidbrain/bricks/pull/632) recorded · F-056-T08: [PR #841](https://github.com/voidbrain/bricks/pull/841) recorded · F-056-T09: [PR #841](https://github.com/voidbrain/bricks/pull/841) recorded. — |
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
| 🔴 Open | 🔹 P3 | 🔴 Large | 7.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-103-T06 — Try Angular Aria on one part (Planned).

| | |
|---|---|
| **Issue** | The stamp is 14.15.0 and the template is at 14.16.0 (released 2026-12-27). The last architecture review is of 2026-11-26, and reviews.architecture.days is 30. |
| **Reproduce** | npm run check:freshness at 5e5151f9 |
| **Check** | check:freshness names neither the template version nor the architecture review |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-103-t06"></a>F-103-T06 — Try Angular Aria on one part | — | 0 h | 4 h | Planned | maintenance | 🤖 | — |
| 🟢 Small | <a id="f-103-t12"></a>F-103-T12 — Harness 18.2.0 and 18.3.0: written instructions are counted, the lander can ask first, the switches have their own job | — | 0 h | 0.25 h | Implemented; verification pending | maintenance | 🤖 | [PR #843](https://github.com/voidbrain/bricks/pull/843) built |
| 🟢 Small | <a id="f-103-t13"></a>F-103-T13 — Harness 18.4.0 and 18.5.0: dropped errors, fixed waits and names that do not exist are counted, a repair answers eight lines | — | 0 h | 0 h | Implemented; verification pending | maintenance | 🤖 | [PR #845](https://github.com/voidbrain/bricks/pull/845) built; [PR #846](https://github.com/voidbrain/bricks/pull/846) correction |
| 🟡 Medium | <a id="f-103-t14"></a>F-103-T14 — The page check runs: pageCheck and its browser test | — | 0 h | 3 h | Planned | maintenance | 🤖 | — |
| 🟢 Small | <a id="f-103-t15"></a>F-103-T15 — Bricks takes harness 18.6.0, and its own copy of the lander is merged with the new one | — | 0 h | 0 h | Implemented; verification pending | maintenance | 🤖 | [PR #851](https://github.com/voidbrain/bricks/pull/851) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 15 steps recorded) | 7.25 h | 10 of 15 completed | | | |

<details><summary>Done steps (10)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-103-t01"></a>F-103-T01 — Reconcile Harness 14.16.0 from 14.15.0 and move the stamp | — | 0 h | Completed | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #749](https://github.com/voidbrain/bricks/pull/749) implemented; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-103-t02"></a>F-103-T02 — Architecture review with the outside-landscape comparison, due since 2026-12-26 | — | 0 h | Completed | [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #837](https://github.com/voidbrain/bricks/pull/837) read against newer work, closed |
| — | <a id="f-103-t03"></a>F-103-T03 — Harness 14.16.0 to 15.0.0: every rule has something behind it, and every check is on | — | 0 h | Completed | [PR #772](https://github.com/voidbrain/bricks/pull/772) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-103-t04"></a>F-103-T04 — The rules still open in docs/rules-enforced.json get their check, one by one | — | 0 h | Completed | [PR #772](https://github.com/voidbrain/bricks/pull/772) step planned; [PR #780](https://github.com/voidbrain/bricks/pull/780) opened by NERV from coding/f-103-t04-b014cc4f; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-103-t05"></a>F-103-T05 — Bring the always-loaded files under 3,500 tokens, and &#96;areas.md&#96; under 2,000 | — | 0 h | Completed | [PR #784](https://github.com/voidbrain/bricks/pull/784) built; [PR #786](https://github.com/voidbrain/bricks/pull/786) the queue's records joined; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-103-t07"></a>F-103-T07 — A decision page for outside libraries in Bricks | — | 0 h | Completed | [PR #781](https://github.com/voidbrain/bricks/pull/781) opened by NERV from coding/f-103-t07-b1da6fc7; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-103-t08"></a>F-103-T08 — Owner: review docs/decisions/charts.md, docs/decisions/outside-libraries.md, docs/decisions/work-graph.md | — | 0 h | Completed | [PR #781](https://github.com/voidbrain/bricks/pull/781) opened by NERV from coding/f-103-t07-b1da6fc7; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30 |
| — | <a id="f-103-t09"></a>F-103-T09 — Harness 16.0.1: dead code, literal colours and private data stop the pull request | — | 0 h | Completed | [PR #783](https://github.com/voidbrain/bricks/pull/783) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-103-t10"></a>F-103-T10 — Harness 17.0.0: a reading limit that refuses, and no way round the checks | — | 0 h | Completed | [PR #785](https://github.com/voidbrain/bricks/pull/785) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |
| — | <a id="f-103-t11"></a>F-103-T11 — Harness 18.0.1: procedure pages and findings have answers, heavy runs wait their turn | — | 0 h | Completed | [PR #812](https://github.com/voidbrain/bricks/pull/812) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-103.md) · [Notes](work/notes/F-103/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-103-T01: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #749](https://github.com/voidbrain/bricks/pull/749) implemented; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-103-T02: [PR #732](https://github.com/voidbrain/bricks/pull/732) recorded; [PR #837](https://github.com/voidbrain/bricks/pull/837) read against newer work, closed · F-103-T03: [PR #772](https://github.com/voidbrain/bricks/pull/772) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-103-T04: [PR #772](https://github.com/voidbrain/bricks/pull/772) step planned; [PR #780](https://github.com/voidbrain/bricks/pull/780) opened by NERV from coding/f-103-t04-b014cc4f; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-103-T05: [PR #784](https://github.com/voidbrain/bricks/pull/784) built; [PR #786](https://github.com/voidbrain/bricks/pull/786) the queue's records joined; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-103-T07: [PR #781](https://github.com/voidbrain/bricks/pull/781) opened by NERV from coding/f-103-t07-b1da6fc7; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-103-T08: [PR #781](https://github.com/voidbrain/bricks/pull/781) opened by NERV from coding/f-103-t07-b1da6fc7; [PR #835](https://github.com/voidbrain/bricks/pull/835) the owner's answers of 2026-12-30 · F-103-T09: [PR #783](https://github.com/voidbrain/bricks/pull/783) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-103-T10: [PR #785](https://github.com/voidbrain/bricks/pull/785) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-103-T11: [PR #812](https://github.com/voidbrain/bricks/pull/812) built; [PR #828](https://github.com/voidbrain/bricks/pull/828) read on main · F-103-T12: [PR #843](https://github.com/voidbrain/bricks/pull/843) built · F-103-T13: [PR #845](https://github.com/voidbrain/bricks/pull/845) built; [PR #846](https://github.com/voidbrain/bricks/pull/846) correction · F-103-T15: [PR #851](https://github.com/voidbrain/bricks/pull/851) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-31 |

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
