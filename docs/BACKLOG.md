# <a id="top"></a>bricks backlog

Current work ledger, reviewed 11 December 2026 against main `9ccf17a` ([log](archive/reconciliation-2026.md); PRs #67–#240 green; 0.20.0 and 0.21.0 published; 8 records closed (7 on their release), 19 closed records archived; 12 steps merged after 0.21.0 stay Implemented until a release carries them). Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 119.25 h agent + 0.25 h owner across 76 open steps of 20 features and 25 other records. 3 h of actual effort recorded on 2 steps. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

### <a id="f-029"></a>[✨ F-029](#top)

**bx-gantt v2 (readable dates, navigation, compact rows, a Day view, area colours, dragging) and bx-calendar cards**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟣 Very large | 12 h agent + 0.25 h owner | — | — | 🤖 | — | ⏳ 🤔 |

💻 **→** Next: F-029-T02 — bx-gantt: compact rows, a placeholder in each bar, details on hover and click (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-07 on NERV's Timeline (𖣂 NERV:F-170-T02, screenshot): the date ticks show raw YYYY-MM-DD and scroll away; week and month views cannot move; the left column spends its width on full titles while bars repeat the ids; every item starts at 00:00 and there is no Day view; area groups ignore the area colours and patterns the work graph defines; bars cannot be dragged. |
| **Reproduce** | NERV Workshop → Steps → Timeline, or the catalogue's Gantt demo. |
| **Check** | `F-029-T01` to `T05` each with unit tests, a Playwright check and axe in every theme; `F-029-T07` is your OK and `F-029-T06` releases 0.18.0 for 𖣂 NERV:F-170-T11. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-029-t02"></a>F-029-T02 — bx-gantt: compact rows, a placeholder in each bar, details on hover and click | 3 h | 0 h | 3 h | Implemented; verification pending | — | [F-029-T04](#f-029-t04), [F-029-T05](#f-029-t05), [F-029-T07](#f-029-t07) | library | 🤖 | [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13, not started; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #240](https://github.com/voidbrain/bricks/pull/240) Queue A batch 21; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟡 Medium | <a id="f-029-t03"></a>F-029-T03 — bx-gantt: a Day view with hours | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | [F-029-T07](#f-029-t07) | library | 🤖 | [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟡 Medium | <a id="f-029-t04"></a>F-029-T04 — bx-gantt: area colours and patterns like the work graph | 2 h | 0 h | 2 h | Implemented; verification pending | [F-029-T02](#f-029-t02) | [F-029-T07](#f-029-t07) | library | 🤖 | [PR #275](https://github.com/voidbrain/bricks/pull/275) Queue B batch 16 |
| 🟡 Medium | <a id="f-029-t05"></a>F-029-T05 — bx-gantt: drag a bar or a group row, with a draft the consumer confirms | 4 h | 0 h | 4 h | Planned | [F-029-T02](#f-029-t02) | [F-029-T07](#f-029-t07) | library | ⏳ 🤖 | [PR #161](https://github.com/voidbrain/bricks/pull/161) |
| 🟢 Small | <a id="f-029-t07"></a>F-029-T07 — Owner: approve the 0.20.0 release and its npm publish | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | [F-029-T02](#f-029-t02), [F-029-T03](#f-029-t03), [F-029-T04](#f-029-t04), [F-029-T05](#f-029-t05) | [F-029-T06](#f-029-t06) | library | ⏳ 🤔 | [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release |
| 🟢 Small | <a id="f-029-t06"></a>F-029-T06 — Release 0.20.0 with the Gantt changes | 0.5 h | 0 h | 0.5 h | Planned | [F-029-T07](#f-029-t07) | — | library | ⏳ 🤖 | [PR #166](https://github.com/voidbrain/bricks/pull/166); [PR #181](https://github.com/voidbrain/bricks/pull/181); [PR #198](https://github.com/voidbrain/bricks/pull/198); [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release |
| 🟣 Very large | **Total** | 24 h | 0 h (0 of 11 steps recorded) | 12 h agent + 0.25 h owner | 5 of 11 completed | | | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-029-t01"></a>F-029-T01 — bx-gantt: readable dates, sticky header and left column, navigation in week and month | 3 h | 0 h | Completed | [PR #157](https://github.com/voidbrain/bricks/pull/157); [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t08"></a>F-029-T08 — bx-calendar: items as cards, more on click | 2.5 h | 0 h | Completed | [PR #158](https://github.com/voidbrain/bricks/pull/158); [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t09"></a>F-029-T09 — bx-gantt: a collapsed group shows its end as a marker | 1.5 h | 0 h | Completed | [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t10"></a>F-029-T10 — bx-calendar: a night's free hours as a slot to fill | 2 h | 0 h | Completed | [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-029-t11"></a>F-029-T11 — bx-calendar: items at their start time, and a night that runs into the next morning | 3 h | 0 h | Completed | [PR #206](https://github.com/voidbrain/bricks/pull/206) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-029.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-029-T01: [PR #157](https://github.com/voidbrain/bricks/pull/157); [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T02: [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13, not started; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #240](https://github.com/voidbrain/bricks/pull/240) Queue A batch 21; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T03: [PR #229](https://github.com/voidbrain/bricks/pull/229) NERV Queue B batch 6; [PR #232](https://github.com/voidbrain/bricks/pull/232) batch 13; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T04: [PR #275](https://github.com/voidbrain/bricks/pull/275) Queue B batch 16 · F-029-T05: [PR #161](https://github.com/voidbrain/bricks/pull/161) · F-029-T06: [PR #166](https://github.com/voidbrain/bricks/pull/166); [PR #181](https://github.com/voidbrain/bricks/pull/181); [PR #198](https://github.com/voidbrain/bricks/pull/198); [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release · F-029-T07: [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release · F-029-T08: [PR #158](https://github.com/voidbrain/bricks/pull/158); [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T09: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #218](https://github.com/voidbrain/bricks/pull/218) batch 10; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T10: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-029-T11: [PR #206](https://github.com/voidbrain/bricks/pull/206) recorded; [PR #224](https://github.com/voidbrain/bricks/pull/224) batch 4; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile. Owner feedback 2026-12-07 (NERV Timeline screenshot); [#177](https://github.com/voidbrain/bricks/pull/177) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="b-015"></a>[🐞 B-015](#top)

**bx-search-popover: an open popover with no result leaves the combobox expanded without aria-controls**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-015-T01 — bx-search-popover: axe-clean combobox while the popover is open with no result (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-09 by 𖣂 NERV:F-169-T14 (Workshop search on bx-search-popover, 0.18.0): typing opens the popover at once; while the app's results are on their way, or when nothing matches, the popover shows its empty text, the input has `aria-expanded="true"` and no `aria-controls` (it is set only when options exist). axe reports `aria-required-attr` (critical) on `.bx-sp-input`. |
| **Reproduce** | Type one character in a bx-search-popover whose `results` is empty and run axe on it: `aria-required-attr` on `.bx-sp-input`, "Required ARIA attribute not present: aria-controls". |
| **Check** | `B-015-T01`: the combobox is axe-clean in every state: open with no result (aria-controls names the popup that holds the empty text, or aria-expanded stays false until options exist); a catalogue test with axe that fails first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-015-t01"></a>B-015-T01 — bx-search-popover: axe-clean combobox while the popover is open with no result | — | 0 h | 1 h | Planned | library | [PR #202](https://github.com/voidbrain/bricks/pull/202) batch 7, recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-015.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-015-T01: [PR #202](https://github.com/voidbrain/bricks/pull/202) batch 7, recorded. [#202](https://github.com/voidbrain/bricks/pull/202) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="b-022"></a>[🐞 B-022](#top)

**bx-work-graph hover flashes: moving between cards resets every card for a moment**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-022-T01 — bx-work-graph: keep the hover highlight 150 ms after leaving a card (Planned).

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09: hovering a card highlights it with its connected cards and dims the rest; moving to the next card passes through the gap, where `pointerleave` calls `enter(null)` at once, so every card returns to normal for a frame and then dims again. |
| **Reproduce** | The catalogue's work graph: move the pointer from one card to its neighbour. |
| **Check** | `B-022-T01`: a spec with a fake clock committed failing first: leaving a card keeps its highlight for 150 ms; entering another card within it switches straight to that card; after 150 ms over empty space the normal state returns; focus moves switch at once. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-022-t01"></a>B-022-T01 — bx-work-graph: keep the hover highlight 150 ms after leaving a card | 1 h | 0 h | 1 h | Planned | library | [PR #215](https://github.com/voidbrain/bricks/pull/215) recorded |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-022.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-022-T01: [PR #215](https://github.com/voidbrain/bricks/pull/215) recorded. Recorded in [#215](https://github.com/voidbrain/bricks/pull/215) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="b-027"></a>[🐞 B-027](#top)

**bx-menu: a menu opened near the right edge wraps its labels; on macOS axe cannot decide a wrapped item's contrast**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-027-T01 — bx-menu: a menu opened near the right edge keeps each label on one line (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-10 by 𖣂 NERV:B-313-T01 (Queue A batch 12): `.bx-menu` is `position: fixed` with no width, so its width shrinks to the room left of where it opens; near the right edge (NERV's card menu at 390 px, opened at x ≈ 223) it is 160 px and a longer label ("Dai priorità a questo") wraps to two lines on macOS fonts. Axe then leaves that item's colour contrast undecided ("partially overlaps other elements"). `place()` clamps x after measuring, so the menu could have its natural width and still fit. With `.bx-menu { inline-size: max-content }` injected, NERV's test passes on a Mac. |
| **Reproduce** | NERV `test/workshop-card-menu.browser.mjs` (it) on a Mac: axe with the menu open at 390 px fails on the second item; or in the catalogue, open a bx-menu at a point near the right edge of a 390 px page with a label longer than 160 px. |
| **Check** | `B-027-T01`: a test committed failing first: a bx-menu opened near the right edge keeps each label on one line (its natural width, at most the viewport minus the edges) and stays inside the screen; axe in every theme at 390 px. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-027-t01"></a>B-027-T01 — bx-menu: a menu opened near the right edge keeps each label on one line | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | library | [PR #230](https://github.com/voidbrain/bricks/pull/230) recorded, Queue A batch 12; [PR #236](https://github.com/voidbrain/bricks/pull/236) Queue A batch 16; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-027.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-027-T01: [PR #230](https://github.com/voidbrain/bricks/pull/230) recorded, Queue A batch 12; [PR #236](https://github.com/voidbrain/bricks/pull/236) Queue A batch 16; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile. Recorded in [#230](https://github.com/voidbrain/bricks/pull/230) |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---
### <a id="b-033"></a>[🐞 B-033](#top)

**A bx-step-card row whose project mark is a word runs it into the ID, so the row fails axe Label in Name**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-033-T01 — A row step card's read text keeps the mark apart from the ID, so a word or letter mark passes Label in Name (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV:F-181-T10 (the group panel on 0.23.0): a row card with `projectMark` "Alpha" (a project with no icon, its name as the mark) renders the aria-hidden mark span straight before the ID span with no space, so the row's read text is "AlphaAlpha:F-001-T21 …" and axe reports `label-content-name-mismatch` ("Text inside the element is not included in the accessible name"). An emoji mark passes (axe drops symbols); a letter mark such as 𖣂 fails the same way (as B-024). 𖣂 NERV now passes only a real icon as the mark. |
| **Reproduce** | `bx-step-card` size `row` with `projectMark: 'Alpha'`, `projectLabel: 'Alpha'`, `id: 'Alpha:F-001-T21'`: axe (wcag21a) reports label-content-name-mismatch on `.bx-sc-row-btn`. |
| **Check** | `B-033-T01`: a spec committed failing first (a row with a word mark and with 𖣂 keeps a space between the mark and the ID in its read text, and passes axe label-content-name-mismatch in every theme); CHANGELOG under Unreleased. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-033-t01"></a>B-033-T01 — A row step card's read text keeps the mark apart from the ID, so a word or letter mark passes Label in Name | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | library | [PR #256](https://github.com/voidbrain/bricks/pull/256) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-033.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-033-T01: [PR #256](https://github.com/voidbrain/bricks/pull/256) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#256](https://github.com/voidbrain/bricks/pull/256) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-034"></a>[🐞 B-034](#top)

**A bx-step-card row with a long meta squeezes its title to nothing and runs past the row on a phone**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-034-T01 — A row step card keeps its title visible and its meta inside the row at phone width (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV:F-181-T13 (the group panel at 390 px): a row card whose meta is long ("1 h · ▶ running now · claimed · 15:18") keeps the meta at its full width (no `min-inline-size: 0`), so the title shrinks to 0 px and the meta overflows the button (right edge 358 px in a 335 px button). axe then reports `label-content-name-mismatch`: the visible text (ID, then meta) is no longer a run of the name. 𖣂 NERV works around it with a meta that shrinks with an ellipsis (`::ng-deep .bx-sc-meta-text`). |
| **Reproduce** | `bx-step-card` size `row` in a 300 px container with a 30-character title and a 40-character meta: the title's client width is 0 and the meta's right edge is past the button's. |
| **Check** | `B-034-T01`: a spec or e2e test committed failing first (at 320 px the title keeps some width, the meta ends in an ellipsis inside the row, axe passes in every theme); CHANGELOG under Unreleased; 𖣂 NERV drops its workaround after the release. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-034-t01"></a>B-034-T01 — A row step card keeps its title visible and its meta inside the row at phone width | 1 h | 0 h | 1 h | Implemented; verification pending | library | [PR #256](https://github.com/voidbrain/bricks/pull/256) recorded; [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-034.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-034-T01: [PR #256](https://github.com/voidbrain/bricks/pull/256) recorded; [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#256](https://github.com/voidbrain/bricks/pull/256) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-035"></a>[🐞 B-035](#top)

**bx-river draws a stray ">" before every queue name in its heads (0.23.0)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-035-T01 — bx-river's queue heads show no stray character (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV (Queue A batch 31, the 0.23.0 bump): `river.ts` has a second `>` line after the `.bx-rv-head` opening tag, so each head's text reads "> Queue 2 Stack". NERV's browser test now reads the head's `.bx-rv-head-name`, so it does not see it; the owner does. |
| **Reproduce** | Any `bx-river` with two queues on a wide window: `.bx-rv-head` textContent starts with ">". |
| **Check** | `B-035-T01`: a spec committed failing first (a head's text is its name, its start and the Stack word, with no ">"); CHANGELOG under Unreleased. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-035-t01"></a>B-035-T01 — bx-river's queue heads show no stray character | 0.25 h | 0 h | 0.25 h | Implemented; verification pending | library | [PR #256](https://github.com/voidbrain/bricks/pull/256) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟢 Small | **Total** | 0.25 h | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-035.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-035-T01: [PR #256](https://github.com/voidbrain/bricks/pull/256) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#256](https://github.com/voidbrain/bricks/pull/256) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-038"></a>[🐞 B-038](#top)

**bx-icon-button's tooltip runs past its container at the right edge and reads as a second button**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-038-T01 — bx-icon-button's tooltip runs past its container at the right edge and reads as a second button (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV (owner screenshot of the river plan column's group panel, ~18:40: "back? anyway not clickable."): the panel's close `bx-icon-button`, named "Back" by the host, shows its tooltip under the X, anchored at the button's start (`inset-inline-start: 0`, `white-space: nowrap`); at the right edge of a 320 px column it runs past the container, which then scrolls sideways, and its bordered box looks like a button that does nothing. 𖣂 NERV's side is NERV:B-325. |
| **Reproduce** | A `bx-group-panel` (or any `bx-icon-button` at the inline end of a 320 px container with `overflow: auto`) with a close label of 4+ characters: hover or focus the X: the container gains a horizontal scrollbar. |
| **Check** | `B-038-T01`: a spec or e2e test committed failing first: a tooltip of a button at the inline end of its container stays inside the container and the screen (aligned to the button's end, or placed where it fits), adds no scroll, and does not look like a button (no button border); every theme, axe; CHANGELOG under Unreleased. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-038-t01"></a>B-038-T01 — bx-icon-button's tooltip runs past its container at the right edge and reads as a second button | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | library | [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #269](https://github.com/voidbrain/bricks/pull/269) Queue B batch 14; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-038.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-038-T01: [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #269](https://github.com/voidbrain/bricks/pull/269) Queue B batch 14; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#265](https://github.com/voidbrain/bricks/pull/265) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-041"></a>[🐞 B-041](#top)

**bx-river drops a stacked band's step card click**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-041-T01 — bx-river passes a stacked band's step card click on as stepOpen (Planned).

| | |
|---|---|
| **Issue** | bx-batch-band emits stepOpen when a card of its stacked look is clicked, but bx-river's band template binds only (open) and (itemSelect), so a host of bx-river never hears which step card was clicked. Found 2026-12-11 by 𖣂 NERV:F-181-T16 (river v2 Stack): a stacked queue's step cards cannot open NERV's task panel |
| **Reproduce** | Catalogue river sample with stacked set to true: click a step card in a stacked band; bx-river emits nothing (its stepOpen fires only for pool and outside cards) |
| **Check** | B-041-T01: bx-river passes a stacked band's stepOpen on through its own stepOpen output (the card's id); spec committed failing first; no release |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-041-t01"></a>B-041-T01 — bx-river passes a stacked band's step card click on as stepOpen | — | 0 h | 0.5 h | Planned | library | [PR #270](https://github.com/voidbrain/bricks/pull/270) recorded by 𖣂 NERV Queue A batch 34; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-041.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-041-T01: [PR #270](https://github.com/voidbrain/bricks/pull/270) recorded by 𖣂 NERV Queue A batch 34; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. [bricks#270](https://github.com/voidbrain/bricks/pull/270) (records) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-042"></a>[🐞 B-042](#top)

**bx-calendar: a selected day cannot be deselected**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-042-T01 — bx-calendar: a click on the selected day, or Escape, deselects it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-11 on the NERV River's plan column (bx-calendar in planner mode): "once i click a day i cannot deselect". bx-calendar's day click always sets selectedDay to that day (calendar.ts, `this.selectedDay.set(iso)`): there is no way back to no day selected, so the host's day section stays open. |
| **Reproduce** | catalogue calendar, planner mode: click a day, click it again: it stays selected. |
| **Check** | B-042-T01: a test committed failing first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-042-t01"></a>B-042-T01 — bx-calendar: a click on the selected day, or Escape, deselects it | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | library | [PR #271](https://github.com/voidbrain/bricks/pull/271) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-042.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-042-T01: [PR #271](https://github.com/voidbrain/bricks/pull/271) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#271](https://github.com/voidbrain/bricks/pull/271) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-043"></a>[🐞 B-043](#top)

**bx-step-card box: the button's name contains its visible text**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-043-T01 — bx-step-card box: the button's name contains its visible text (Implemented; verification pending).

| | |
|---|---|
| **Issue** | A treemap box (bx-step-card size box) fails axe Label in Name: its visible text runs the id and title together (K-01Draft the form) while its name is 'K-01 · Draft the form'. Found by 🧱 Bricks Queue B batch 17 running axe on bx-work-graph's treemap for F-017-T19. |
| **Reproduce** | Catalogue: the work-graph board in Treemap layout; run axe on it (label-content-name-mismatch on every box). |
| **Check** | A browser test runs axe on the treemap in every theme and at 320 px with no violation. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-043-t01"></a>B-043-T01 — bx-step-card box: the button's name contains its visible text | — | 0 h | 0.5 h | Implemented; verification pending | library | [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-043.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-043-T01: [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17. — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---
### <a id="b-021"></a>[🐞 B-021](#top)

**bx-work-graph's Text list draws its own rows: no project, area or kind**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-021-T01 — bx-work-graph's Text list rows are bx-step-card rows with project, area and kind (Planned).

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09 in chat, on Your turn's Text list: "clean but missing". The Text list (and the List layout) renders its own `bx-wg-row` markup with the rank, ID, state, hours and dependencies only, while the Graph view draws each node as `bx-step-card`; a node's `project`, `projectIcon`, `area` and `kind` never show in the list. The library's own UI reuse rule (project-harness F-139) says a library component is built from the library's parts. |
| **Reproduce** | The catalogue's work graph sample with project, area and kind on its nodes: switch to Text list. |
| **Check** | `B-021-T01`: a spec committed failing first: each Text list row is a `bx-step-card` in its row size with the project icon and name, the area's colour and name, kind, state, hours and slack; dependencies and unlocks stay on the row; the old row markup and its CSS go. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-021-t01"></a>B-021-T01 — bx-work-graph's Text list rows are bx-step-card rows with project, area and kind | 1.5 h | 0 h | 1.5 h | Planned | library | [PR #214](https://github.com/voidbrain/bricks/pull/214) recorded |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-021.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-021-T01: [PR #214](https://github.com/voidbrain/bricks/pull/214) recorded. Recorded in [#214](https://github.com/voidbrain/bricks/pull/214) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="b-029"></a>[🐞 B-029](#top)

**bx-menu: reopened after the window shrinks, the menu has no left or top and draws off its place**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-029-T01 — bx-menu: reopened after the window narrows, the menu is placed inside the screen (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 🧱 Bricks:B-027-T01 (Queue A batch 16): in the catalogue at 1280 px a bx-menu opened at a point near the right edge, closed with Escape, then the window set to 390 px and the menu opened again at x = 223: its `style` is empty (no `left`, no `top`), so the fixed menu draws at its static place, off screen (its box at y ≈ 1413 in an 800 px window). Not yet explained; a phone turned with a menu used before could show it. |
| **Reproduce** | The B-027-T01 e2e test with the bounds check put back after the resize (`e2e/catalogue.spec.ts`). |
| **Check** | `B-029-T01`: a test committed failing first: a bx-menu reopened after the window narrows is placed inside the screen (left and top set), in every theme. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-029-t01"></a>B-029-T01 — bx-menu: reopened after the window narrows, the menu is placed inside the screen | 1 h | 0 h | 1 h | Implemented; verification pending | — | [B-029-T02](#b-029-t02) | library | [PR #236](https://github.com/voidbrain/bricks/pull/236) recorded, Queue A batch 16; [PR #237](https://github.com/voidbrain/bricks/pull/237) Queue A batch 17; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟢 Small | <a id="b-029-t02"></a>B-029-T02 — Catalogue menu tests open bx-menu with a real MouseEvent, so the point placement is tested | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | [B-029-T01](#b-029-t01) | — | library | [PR #237](https://github.com/voidbrain/bricks/pull/237) recorded, Queue A batch 17; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 2 steps recorded) | 1.5 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-029.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-029-T01: [PR #236](https://github.com/voidbrain/bricks/pull/236) recorded, Queue A batch 16; [PR #237](https://github.com/voidbrain/bricks/pull/237) Queue A batch 17; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · B-029-T02: [PR #237](https://github.com/voidbrain/bricks/pull/237) recorded, Queue A batch 17; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile. Recorded in [#236](https://github.com/voidbrain/bricks/pull/236) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-037"></a>[🐞 B-037](#top)

**No guard catches a Bricks control drawn in light colours in a dark host: component tokens keep the :root values when a host remaps only the base tokens**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-037-T01 — No guard catches a Bricks control drawn in light colours in a dark host: component tokens keep the :root values when a host remaps only the base tokens (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV (owner screenshot of the river, ~18:40: the Zoom select is white in a dark theme): "zoom missing nerv token i guess. this is not the first time. didn't we have a fail first test?". bx-river draws its Zoom with `bx-select`, which paints `--bx-control-bg` and `--bx-control-fg`; tokens.css declares those on `:root` and `[data-bx-theme]` as `var(--bx-surface-sunken)` and `var(--bx-text)`, and a custom property resolves where it is declared. A host that maps only the base tokens on a wrapper, with no `data-bx-theme` (as 𖣂 NERV's river does), keeps Bricks' light base values for every control. The catalogue always sets `data-bx-theme`, so its axe, nested-theme and "every component token resolves" tests cannot see it. 𖣂 NERV's own fix and guard are NERV:B-299-T01. |
| **Reproduce** | A wrapper without `data-bx-theme` that sets `--bx-surface-sunken: #101c25` and `--bx-text: #edf0e8` around a `bx-river` (or any `bx-select`, `bx-input`, `bx-button`): the select's computed background is #f7f8fa. |
| **Check** | `B-037-T01`: an e2e test committed failing first: in every theme in dark mode, and in a host wrapper that remaps only the base tokens, no select, input, textarea or button in the catalogue (native or Bricks) has the user agent's colours or a background lighter than its surface; then the fix (Bricks' choice: component tokens follow a remapped base, or one documented host hook such as `data-bx-theme` on the wrapper, said in STYLE-GUIDE); CHANGELOG under Unreleased. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-037-t01"></a>B-037-T01 — No guard catches a Bricks control drawn in light colours in a dark host: component tokens keep the :root values when a host remaps only the base tokens | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | library | [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #269](https://github.com/voidbrain/bricks/pull/269) Queue B batch 14; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-037.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-037-T01: [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #269](https://github.com/voidbrain/bricks/pull/269) Queue B batch 14; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#265](https://github.com/voidbrain/bricks/pull/265) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-039"></a>[🐞 B-039](#top)

**bx-calendar's planner cuts a session or night chip to one letter ("O.") in narrow day cells**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-039-T01 — bx-calendar's planner cuts a session or night chip to one letter ("O.") in narrow day cells (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 𖣂 NERV (owner screenshot of the river plan column, ~18:40: "calendar too, i know will be fixed but 3 scrollbars? a lot of space wasted"): in the planner look (F-033-T10) a compact chip prints its start and label ("Owner session"); in a 320 px host the square week cells are about 40 px wide and the chip shows "O.", which says nothing. The same evening the owner showed the Timeline calendar in Month view: chips cut to "19:00 Propo…", the grid at about half the width and the view buttons off the right edge (NERV:B-326-T02). 𖣂 NERV's side is NERV:B-326. |
| **Reproduce** | `bx-calendar` with `planner` in Week view, 320 px wide, a session labelled "Owner session" at 19:00: the chip reads "O." |
| **Check** | `B-039-T01`: a spec or e2e test committed failing first: in a cell too narrow for its label, a chip shows its layer icon (session or night) and its start time instead of a cut word, the full words stay its accessible name and title; at 320 px and in Month too; every theme, axe; CHANGELOG under Unreleased. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-039-t01"></a>B-039-T01 — bx-calendar's planner cuts a session or night chip to one letter ("O.") in narrow day cells | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | library | [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #269](https://github.com/voidbrain/bricks/pull/269) Queue B batch 14; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-039.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-039-T01: [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #269](https://github.com/voidbrain/bricks/pull/269) Queue B batch 14; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#265](https://github.com/voidbrain/bricks/pull/265) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-040"></a>[🐞 B-040](#top)

**bx-river: dependency lines overlap, start and end at odd points and show no direction (a second line style beside bx-work-graph's)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-040-T01 — bx-river draws its lines with bx-work-graph's line style, through one shared line part (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-11 on the NERV River (screenshot, Week zoom, 3 queues): "lines will be fixed too in final layout? overlapping, weid start end point, no arrows". bx-river draws every link as a curve from the middle of one batch card to the middle of another: lines run through other cards and their text, several share one path, some end in empty space, and nothing says which side waits on which. |
| **Reproduce** | catalogue river sample (or NERV River, Week zoom) with links across three queues and to the pool. |
| **Check** | B-040-T01: a test committed failing first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-040-t01"></a>B-040-T01 — bx-river draws its lines with bx-work-graph's line style, through one shared line part | 3.5 h | 0 h | 3.5 h | Implemented; verification pending | library | [PR #266](https://github.com/voidbrain/bricks/pull/266) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟡 Medium | **Total** | 3.5 h | 0 h (0 of 1 steps recorded) | 3.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-040.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-040-T01: [PR #266](https://github.com/voidbrain/bricks/pull/266) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#266](https://github.com/voidbrain/bricks/pull/266) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="f-036"></a>[✨ F-036](#top)

**The surface contract as a framework-free entry point**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-036-T01 — A framework-free surface contract entry point: schemas, validation and answer checks (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-09, found starting 𖣂 NERV F-004-T11 (Queue A): NERV's shared/surface.ts is read by the backend (plain TypeScript, no framework imports) and the web. It must register the five input surfaces with bricks' schemas and check an answer on the owner's route, but `projects/bricks/surfaces/surface.ts` (framework-free itself) is published only inside `@voidbrain/bricks/surfaces`, whose bundle imports Angular; the answer builders and the `SurfaceAnswer` type live in the Angular card files. NERV would have to copy the schemas, and they would drift. |
| **Reproduce** | `head -3 node_modules/@voidbrain/bricks/fesm2022/voidbrain-bricks-surfaces.mjs` in NERV: the first import is `@angular/core`. |
| **Check** | `F-036-T01`: a secondary entry point with no Angular import (the contract: component ids, schemas, `validateSurfaceResult`, the answer types and an answer validator), re-exported unchanged from `@voidbrain/bricks/surfaces`; a test that the entry's bundle imports no framework; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-036-t01"></a>F-036-T01 — A framework-free surface contract entry point: schemas, validation and answer checks | 2 h | 0 h | 2 h | Implemented; verification pending | — | [F-036-T02](#f-036-t02) | library | [PR #184](https://github.com/voidbrain/bricks/pull/184) recorded; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟢 Small | <a id="f-036-t02"></a>F-036-T02 — AGENTS.md and the documentation rule name the contract's new path, with a maintenance review | — | 0 h | 0.25 h | Planned | [F-036-T01](#f-036-t01) | — | library | [PR #239](https://github.com/voidbrain/bricks/pull/239) recorded |
| 🟡 Medium | **Total** | 2 h (1 of 2 steps) | 0 h (0 of 2 steps recorded) | 2.25 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-036.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-036-T01: [PR #184](https://github.com/voidbrain/bricks/pull/184) recorded; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-036-T02: [PR #239](https://github.com/voidbrain/bricks/pull/239) recorded. Recorded in [#184](https://github.com/voidbrain/bricks/pull/184) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-040"></a>[✨ F-040](#top)

**Reconcile Bricks with project-harness v12.4.0, and bring the backlog ledger up to main**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 4 h | `project-harness:F-140-T01` | — | ⏳ | — | — |

💻 **→** Next: F-040-T01 — The UI baseline (project-harness F-139-T04) once a harness release carries it (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-D): `check:freshness` says Bricks sits on template v10.27.0 while v12.4.0 is out (34 copied or adapted files flagged, AGENTS.md and BACKLOG-RULES.md among them), and the ledger is behind main by 141 merged PRs (#208 back). The open code-scanning alert #1 (js/regex-injection, `tools/work-usage.mjs:975`, a copied tool) is the template's 🦺 project-harness:B-142, so it closes with the copied fix. Bricks has no `new.mjs` yet: records are written by hand. |
| **Reproduce** | `npm run check:freshness` in Bricks. |
| **Check** | `F-040-T01`: copied files match v12.4.0, adapted files reconciled by hand from the template diff, `.harness.json` names v12.4.0, `check:freshness` lists no template drift. `F-040-T02`: the ledger names every merged PR (`npm run reconcile:draft`), `check:freshness` reports no merged PR missing. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-040-t01"></a>F-040-T01 — The UI baseline (project-harness F-139-T04) once a harness release carries it | 3 h | 0 h | 3 h | Planned | `project-harness:F-140-T01` | [F-040-T02](#f-040-t02) | maintenance | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #217](https://github.com/voidbrain/bricks/pull/217) recorded |
| 🟢 Small | <a id="f-040-t02"></a>F-040-T02 — Bring the backlog ledger up to main: every merged PR named | 1 h | 0 h | 1 h | Planned | [F-040-T01](#f-040-t01) | — | maintenance | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit |
| 🟡 Medium | **Total** | 4 h | 0 h (0 of 2 steps recorded) | 4 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-040.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-040-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit; [PR #217](https://github.com/voidbrain/bricks/pull/217) recorded · F-040-T02: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit. Recorded in [#210](https://github.com/voidbrain/bricks/pull/210) (full audit 2026-12-09) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-044"></a>[✨ F-044](#top)

**bx-data-table: a cell that starts with a colour square in an area's colour**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-044-T01 — bx-data-table: a cell with a colour square in an area colour slot before its text (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-166-T30 (owner 2026-12-10 on NERV's Summary areas table: "add a square with color / area theme") needs each area row to start with a square in the area's colour, the one the Workshop's cards use (`WorkGraphAreaStyle.colorSlot`, `AREA_COLOR_TOKEN`). A `TableCell` has no colour: `icon` has an icon and a name only, and F-042-T02's planned tone is a chart tone, not an area colour slot. |
| **Reproduce** | `TableCell` in `patterns`: string, icon, mark, link, actions; none takes a colour. |
| **Check** | `F-044-T01`: a cell names its text and an area colour slot and draws a square in that slot's token before the text, `aria-hidden`, the text kept in words; the square has 3:1 against the table's surface in every theme or a border that has; failing tests first; catalogue; axe in every theme; CHANGELOG. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-044-t01"></a>F-044-T01 — bx-data-table: a cell with a colour square in an area colour slot before its text | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-044-T02](#f-044-t02) | library | [PR #230](https://github.com/voidbrain/bricks/pull/230) recorded, Queue A batch 12; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟢 Small | <a id="f-044-t02"></a>F-044-T02 — bx-data-table area cell takes any colour token, so a consumer draws its own area colours | 1 h | 0 h | 1 h | Implemented; verification pending | [F-044-T01](#f-044-t01) | — | library | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10 |
| 🟡 Medium | <a id="f-044-t03"></a>F-044-T03 — bx-data-table meter cell: a progress bar with its number, also on group rows | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | — | library | [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10 |
| 🟡 Medium | **Total** | 3.5 h | 0 h (0 of 3 steps recorded) | 3.5 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-044.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-044-T01: [PR #230](https://github.com/voidbrain/bricks/pull/230) recorded, Queue A batch 12; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-044-T02: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10 · F-044-T03: [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10. Recorded in [#230](https://github.com/voidbrain/bricks/pull/230) |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---
### <a id="f-045"></a>[✨ F-045](#top)

**bx-group-panel: one panel for any group of steps (a batch, an owner session, a night run)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-045-T01 — bx-group-panel: a group of steps with its kind, times, step rows and actions (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-181-T10 (owner 2026-12-09: "are calendar panels and river's panels different?") needs one panel that NERV's river and its calendar both open for a group of steps: its kind, its queue or session, start and length, then one row per step with what runs on it, and the group's actions. Bricks has the parts (`bx-step-card` rows, `bx-button`) but no panel that holds a group: NERV draws its own `rv-panel` today, and the calendar has none. |
| **Reproduce** | `components`: no component takes a group (kind, heading, start, length, steps, actions); `bx-river` emits a selection and leaves the panel to the host. |
| **Check** | `F-045-T01`: `bx-group-panel` with a heading, the group's kind and times in words, a `bx-step-card` row per step (emits `stepOpen`), host-given actions (emits `action`), a close button (emits `closed`), and its own scroll; failing tests first; catalogue; axe in every theme; CHANGELOG. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-045-t01"></a>F-045-T01 — bx-group-panel: a group of steps with its kind, times, step rows and actions | 2 h | 0 h | 2 h | Implemented; verification pending | library | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #235](https://github.com/voidbrain/bricks/pull/235) Queue A batch 15; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟡 Medium | **Total** | 2 h | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-045.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-045-T01: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #235](https://github.com/voidbrain/bricks/pull/235) Queue A batch 15; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile. Recorded in [#234](https://github.com/voidbrain/bricks/pull/234); implemented in [#235](https://github.com/voidbrain/bricks/pull/235) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="f-047"></a>[✨ F-047](#top)

**bx-copy-block: a code block with a copy button, for commands and chat text the owner pastes**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-047-T01 — bx-copy-block: a code block with a copy button, for commands and chat text the owner pastes (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Asked 2026-12-11 by 𖣂 NERV's owner (screenshot of the "To paste in each session" list, ~18:40): "they have id, no icon, no formatting. a "code" section for each copy past, button to copy". Bricks has no such part (F-006-T11 bx-code-view is a Monaco editor, too heavy for this); 𖣂 NERV:F-207-T01 puts one in each owner step. |
| **Reproduce** | No Bricks component shows a short command or chat text as code with a copy button. |
| **Check** | `F-047-T01`: `bx-copy-block`: monospace text in a block on `--bx-surface-sunken`, a `bx-icon-button` copy named in the host's words that puts exactly the text on the clipboard and says "Copied" politely; long lines scroll inside the block at 320 px; spec first; every theme, axe; catalogue sample; STYLE-GUIDE; CHANGELOG; released only with the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-047-t01"></a>F-047-T01 — bx-copy-block: a code block with a copy button, for commands and chat text the owner pastes | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | library | [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #269](https://github.com/voidbrain/bricks/pull/269) Queue B batch 14; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-047.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-047-T01: [PR #265](https://github.com/voidbrain/bricks/pull/265) recorded; [PR #269](https://github.com/voidbrain/bricks/pull/269) Queue B batch 14; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#265](https://github.com/voidbrain/bricks/pull/265) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="f-048"></a>[✨ F-048](#top)

**Scrollbars that show only while scrolling or hovering, as a theme setting**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-048-T01 — Thin themed scrollbars, hidden until the area is scrolled, hovered or focused (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-11 on the NERV River (screenshot with two vertical scrollbars side by side): "so i dont need to worry about scrollbars, right? thinking about hide them when not scrolling dragging." Bricks has no scrollbar style: every scroll area draws the browser's scrollbar, always visible. |
| **Reproduce** | catalogue, any scroll area, every theme. |
| **Check** | F-048-T01: a test committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-048-t01"></a>F-048-T01 — Thin themed scrollbars, hidden until the area is scrolled, hovered or focused | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | library | [PR #266](https://github.com/voidbrain/bricks/pull/266) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-048.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-048-T01: [PR #266](https://github.com/voidbrain/bricks/pull/266) recorded; [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. Recorded in [#266](https://github.com/voidbrain/bricks/pull/266) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="f-049"></a>[✨ F-049](#top)

**bx-gantt takes the host's own controls in its bar, and a host can leave its title out**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-049-T01 — bx-gantt: a slot for the host's controls in its bar, and an option to leave the visible title out (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 𖣂 NERV:B-327 (owner 2026-12-11, the Timeline): "Propose the fastest order is a button in timeline. i just wanted to keep the buttons at the top of the table since some are atop some below." Every control of NERV's forecast table should sit in one bar at the top of it: the host's Propose the fastest order with its Confirm and Discard beside bx-gantt's zoom, Previous, Today, Next and Timeline or Table. bx-gantt's head (.bx-gantt-head) has no content slot, so a host can only put its controls above or below the whole Gantt; and its title (label) repeats a host section heading that says the same words ("Forecast: when each step lands" twice). |
| **Reproduce** | Catalogue: a bx-gantt inside a titled section with a host button: the button can only sit outside the Gantt's bar, and the label shows as a second title |
| **Check** | A catalogue example and a component test: content projected into bx-gantt (for example [bx-gantt-actions]) is drawn in its bar beside the zoom, navigation and view groups, in the bar's order and wrapping with it on a phone; a host can hide the visible title while label still names the groups and the region; axe; then a release NERV can pin |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-049-t01"></a>F-049-T01 — bx-gantt: a slot for the host's controls in its bar, and an option to leave the visible title out | — | 0 h | 1.5 h | Implemented; verification pending | library | [PR #267](https://github.com/voidbrain/bricks/pull/267) recorded (NERV Queue A batch 33); [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0 |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-049.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-049-T01: [PR #267](https://github.com/voidbrain/bricks/pull/267) recorded (NERV Queue A batch 33); [PR #272](https://github.com/voidbrain/bricks/pull/272) Queue B batch 15; [PR #273](https://github.com/voidbrain/bricks/pull/273) release 0.25.0. — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="f-050"></a>[✨ F-050](#top)

**bx-trace: a run's steps as a tree and a waterfall**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h | `clay:F-006-T01` | — | ⏳ | — | — |

💻 **→** Next: F-050-T01 — bx-trace: nested steps on a time axis, with model, tokens and duration, built from the Clay draft (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS: "Their trace view ... a draft before? ... using Clay?". NERV will show each coding job and Misato turn as a trace (nerv:F-211): nested steps on a time axis with model, tokens and duration. Bricks has no part for it; the view is drafted in 🗿 Clay first (clay:F-006). |
| **Reproduce** | catalogue: no trace part. |
| **Check** | F-050-T01: a spec committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-050-t01"></a>F-050-T01 — bx-trace: nested steps on a time axis, with model, tokens and duration, built from the Clay draft | 3 h | 0 h | 3 h | Planned | `clay:F-006-T01` | — | library | [PR #274](https://github.com/voidbrain/bricks/pull/274) recorded |
| 🟡 Medium | **Total** | 3 h | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-050.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-050-T01: [PR #274](https://github.com/voidbrain/bricks/pull/274) recorded. Recorded in [#274](https://github.com/voidbrain/bricks/pull/274) |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---
### <a id="f-006"></a>[✨ F-006](#top)

**NERV adoption: what bricks ships for NERV**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟣 Very large | 11 h | — | — | 🤖 | — | — |

💻 **→** Next: F-006-T11 — bx-code-view: highlighted code and diffs, editable on request (Planned).

| | |
|---|---|
| **Issue** | NERV is the first consumer: its genUI surfaces (F-002 ported them) and its Angular dashboard migration (NERV F-130). This record owns only bricks' side: the pieces NERV needs, released with a migration note. The switch itself is NERV's own record. |
| **Reproduce** | NERV renders its own surfaces (web/src/status-card.ts) and dashboard palette. |
| **Check** | An inventory of what NERV uses (tokens, palette combinations, components, surfaces) against bricks; the gaps NERV needs first planned as component steps; NERV's theme variants (light mode, five accents) available if the inventory confirms them; a migration note (token map, `rejected` instead of the global rejection log, fallback text inputs) in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-006-t11"></a>F-006-T11 — bx-code-view: highlighted code and diffs, editable on request | 3 h | 0 h | 3 h | Planned | adoption | [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded |
| 🟡 Medium | <a id="f-006-t12"></a>F-006-T12 — bx-git-graph: commits in lanes with branch chips | 3 h | 0 h | 3 h | Planned | adoption | [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded |
| 🟡 Medium | <a id="f-006-t19"></a>F-006-T19 — bx-card fill: the card takes its parent's height and its body scrolls or hands the height to one child | — | 0 h | 2 h | Implemented; verification pending | library | [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟢 Small | <a id="f-006-t20"></a>F-006-T20 — bx-combobox: an option is active as soon as the list opens | — | 0 h | 1 h | Implemented; verification pending | library | [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟡 Medium | <a id="f-006-t21"></a>F-006-T21 — bx-dialog: a non-modal side sheet for a detail panel beside the content | — | 0 h | 2 h | Implemented; verification pending | library | [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟣 Very large | **Total** | 40.5 h (18 of 21 steps) | 0 h (0 of 21 steps recorded) | 11 h | 16 of 21 completed | | |

<details><summary>Done steps (16)</summary>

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
| — | <a id="f-006-t13"></a>F-006-T13 — bx-button takes aria-expanded and aria-controls for buttons that show or hide a panel | 1 h | 0 h | Completed | [PR #195](https://github.com/voidbrain/bricks/pull/195) |
| — | <a id="f-006-t14"></a>F-006-T14 — Icon buttons and icon toggles with a name on hover, and the Workshop toolbar icons | 2.5 h | 0 h | Completed | [PR #125](https://github.com/voidbrain/bricks/pull/125) failing tests first (8fc84b8), then bx-icon-button and the Workshop icons |
| — | <a id="f-006-t15"></a>F-006-T15 — bx-data-table: header hints, icon and mark cells, link and action cells, a row panel in place | 4 h | 0 h | Completed | [PR #146](https://github.com/voidbrain/bricks/pull/146) implemented |
| — | <a id="f-006-t16"></a>F-006-T16 — bx-data-table: an icon cell in the first column opens the row panel | 1 h | 0 h | Completed | [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #193](https://github.com/voidbrain/bricks/pull/193) |
| — | <a id="f-006-t17"></a>F-006-T17 — Icons for each step category | 0 h | 0 h | Completed | [PR #171](https://github.com/voidbrain/bricks/pull/171); [PR #174](https://github.com/voidbrain/bricks/pull/174) |
| — | <a id="f-006-t18"></a>F-006-T18 — bx-step-card shows a step's category icon | 1 h | 0 h | Completed | [PR #180](https://github.com/voidbrain/bricks/pull/180); [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #13](https://github.com/voidbrain/bricks/pull/13) NERV UI inventory against bricks 0.3.0, recorded in F-006 (feeds nerv:F-130) · F-006-T02: [PR #20](https://github.com/voidbrain/bricks/pull/20) theme simple, data-bx-mode and data-bx-accent (20 combinations), catalogue switcher · F-006-T03: [PR #192](https://github.com/voidbrain/bricks/pull/192) · F-006-T04: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #16](https://github.com/voidbrain/bricks/pull/16) bx-card header (heading, meta slot, eva bar and glow tokens) and bx-stat · F-006-T05: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #17](https://github.com/voidbrain/bricks/pull/17) compact button, outlined/dashed badge, meter, disclosure, inline alert, bx-sr-only, bx-columns-phone · F-006-T06: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #18](https://github.com/voidbrain/bricks/pull/18) bx-timeline, bx-timeline-item, bx-avatar, bx-avatar-stack · F-006-T07: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #19](https://github.com/voidbrain/bricks/pull/19) bx-message-log, bx-message, bx-composer, bx-listbox (slash-command combobox) · F-006-T08: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #21](https://github.com/voidbrain/bricks/pull/21) --bx-brand-&#42; and --bx-series-&#42; semantic tokens · F-006-T09: [PR #94](https://github.com/voidbrain/bricks/pull/94) recorded; [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #225](https://github.com/voidbrain/bricks/pull/225) batch 11; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T10: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #197](https://github.com/voidbrain/bricks/pull/197) · F-006-T11: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded · F-006-T12: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded · F-006-T13: [PR #195](https://github.com/voidbrain/bricks/pull/195) · F-006-T14: [PR #125](https://github.com/voidbrain/bricks/pull/125) failing tests first (8fc84b8), then bx-icon-button and the Workshop icons · F-006-T15: [PR #146](https://github.com/voidbrain/bricks/pull/146) implemented · F-006-T16: [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #193](https://github.com/voidbrain/bricks/pull/193) · F-006-T17: [PR #171](https://github.com/voidbrain/bricks/pull/171); [PR #174](https://github.com/voidbrain/bricks/pull/174) · F-006-T18: [PR #180](https://github.com/voidbrain/bricks/pull/180); [PR #219](https://github.com/voidbrain/bricks/pull/219) batch 3; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T19: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T20: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-006-T21: [PR #238](https://github.com/voidbrain/bricks/pull/238) NERV Queue A batch 18; [PR #239](https://github.com/voidbrain/bricks/pull/239) Queue A batch 19; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile. F-006-T01 inventory (2026-11-26); [#13](https://github.com/voidbrain/bricks/pull/13); [#16](https://github.com/voidbrain/bricks/pull/16); [#17](https://github.com/voidbrain/bricks/pull/17); [#18](https://github.com/voidbrain/bricks/pull/18); [#19](https://github.com/voidbrain/bricks/pull/19); [#20](https://github.com/voidbrain/bricks/pull/20); [#21](https://github.com/voidbrain/bricks/pull/21); [#108](https://github.com/voidbrain/bricks/pull/108); [#110](https://github.com/voidbrain/bricks/pull/110); [#111](https://github.com/voidbrain/bricks/pull/111); [#125](https://github.com/voidbrain/bricks/pull/125); [#137](https://github.com/voidbrain/bricks/pull/137); [#180](https://github.com/voidbrain/bricks/pull/180) |
| Opened | 2026-11-25 |
| Verification | Browser/accessibility · 2026-11-27 · F-006-T01 (#13), F-006-T02 (#20 CI 45788369718) and F-006-T04–T08 (#16–#19, #21 CI 45789916167) passed CI and catalogue browser suite, released in 0.4.0 (#25); Documentation · Pending (F-006-T03 migration note) |
| Reviewed | 2026-11-27 |

</details>

---
### <a id="f-033"></a>[✨ F-033](#top)

**The batch river: bx-batch-band and bx-river**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟣 Very large | 21 h | — | — | 🤖 | — | — |

💻 **→** Next: F-033-T07 — bx-river: a Landing zone with trains and their PR cells, and the past grouped by train with day lines (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-08: the owner chose layout A, the vertical river, for NERV's batch river page (NERV F-181-T04; NERV `docs/design/batch-river.md`). It needs two components Bricks does not have. Bricks first: they are built here, then NERV F-181-T03 uses them. |
| **Reproduce** | NERV `docs/design/batch-river.md`, "Bricks components needed": bricks has no batch band and no river. |
| **Check** | `F-033-T01` bx-batch-band and `F-033-T02` bx-river, each with a catalogue entry, unit and browser tests, axe in every theme; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-033-t07"></a>F-033-T07 — bx-river: a Landing zone with trains and their PR cells, and the past grouped by train with day lines | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | — | library | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24 |
| 🟡 Medium | <a id="f-033-t08"></a>F-033-T08 — bx-river: the future below the queues, unassigned steps under estimate labels with project icons, expanding groups and milestones; the future day strips go | 3.5 h | 0 h | 3.5 h | Implemented; verification pending | — | [F-033-T05](#f-033-t05) | library | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24 |
| 🟡 Medium | <a id="f-033-t05"></a>F-033-T05 — bx-river: dependency lines without a selection, and an outside column where lines to unqueued steps end | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | [F-033-T08](#f-033-t08) | — | library | [PR #212](https://github.com/voidbrain/bricks/pull/212) recorded; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25 |
| 🟡 Medium | <a id="f-033-t09"></a>F-033-T09 — bx-batch-band: one icon per step, a dashed look for queued bands, and a stacked look with full step cards | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | [F-033-T11](#f-033-t11), [F-033-T14](#f-033-t14) | library | [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24 |
| 🟡 Medium | <a id="f-033-t10"></a>F-033-T10 — bx-calendar: the same cell size in week and month, nights and sessions side by side in a cell, and a day or slot that takes a dropped step | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | — | library | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24 |
| 🟡 Medium | <a id="f-033-t11"></a>F-033-T11 — bx-river: narrower queue columns, a later queue's dashed head, Stack per queue and for all, the zoom as a named select and a Now button | 3 h | 0 h | 3 h | Implemented; verification pending | [F-033-T09](#f-033-t09) | — | library | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #246](https://github.com/voidbrain/bricks/pull/246) owner: Day and Week; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #252](https://github.com/voidbrain/bricks/pull/252) owner: six levels |
| 🟡 Medium | <a id="f-033-t12"></a>F-033-T12 — bx-river: what-if change labels on what moved, a summary line with Apply and Discard, and a toggle to an A/B split | 2 h | 0 h | 2 h | Implemented; verification pending | — | — | library | [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #249](https://github.com/voidbrain/bricks/pull/249) NERV Queue B batch 7 |
| 🟢 Small | <a id="f-033-t13"></a>F-033-T13 — bx-calendar: a click on a session or a night emits it, so the host opens its group panel | 1 h | 0 h | 1 h | Implemented; verification pending | — | — | library | [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25 |
| 🟡 Medium | <a id="f-033-t14"></a>F-033-T14 — bx-batch-band and bx-river: a skipped step shows ↷ with its reason, and a carried step shows where it came from | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | [F-033-T09](#f-033-t09) | — | library | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10 |
| 🟣 Very large | **Total** | 32 h (13 of 14 steps) | 0 h (0 of 14 steps recorded) | 21 h | 5 of 14 completed | | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-033-t01"></a>F-033-T01 — bx-batch-band: one batch as a band, and as a strip of genes zoomed out | 2.5 h | 0 h | Completed | [PR #172](https://github.com/voidbrain/bricks/pull/172); [PR #176](https://github.com/voidbrain/bricks/pull/176) |
| — | <a id="f-033-t02"></a>F-033-T02 — bx-river: the zones, the now line, queue columns, future lanes and the blocker band | 3.5 h | 0 h | Completed | [PR #172](https://github.com/voidbrain/bricks/pull/172) recorded in; [PR #178](https://github.com/voidbrain/bricks/pull/178) |
| — | <a id="f-033-t03"></a>F-033-T03 — bx-river: day lines in the future zone, night bands with free slots, owner marks, and time zoom | 3.5 h | 0 h | Completed | [PR #182](https://github.com/voidbrain/bricks/pull/182); [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6; [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #203](https://github.com/voidbrain/bricks/pull/203) closed after the 0.19.0 release |
| — | <a id="f-033-t04"></a>F-033-T04 — bx-river passes the band words to its bx-batch-band | — | 0 h | Completed | [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded; [PR #216](https://github.com/voidbrain/bricks/pull/216) batch 9; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-033-t06"></a>F-033-T06 — bx-river: blocked work as a folded Blocked group of rows, not red danger bands | 1.5 h | 0 h | Completed | [PR #213](https://github.com/voidbrain/bricks/pull/213) recorded; [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-033.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-033-T01: [PR #172](https://github.com/voidbrain/bricks/pull/172); [PR #176](https://github.com/voidbrain/bricks/pull/176) · F-033-T02: [PR #172](https://github.com/voidbrain/bricks/pull/172) recorded in; [PR #178](https://github.com/voidbrain/bricks/pull/178) · F-033-T03: [PR #182](https://github.com/voidbrain/bricks/pull/182); [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6; [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #203](https://github.com/voidbrain/bricks/pull/203) closed after the 0.19.0 release · F-033-T04: [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded; [PR #216](https://github.com/voidbrain/bricks/pull/216) batch 9; [PR #220](https://github.com/voidbrain/bricks/pull/220) 0.20.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-033-T05: [PR #212](https://github.com/voidbrain/bricks/pull/212) recorded; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25 · F-033-T06: [PR #213](https://github.com/voidbrain/bricks/pull/213) recorded; [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-033-T07: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24 · F-033-T08: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24 · F-033-T09: [PR #234](https://github.com/voidbrain/bricks/pull/234) recorded; [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24 · F-033-T10: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24 · F-033-T11: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #246](https://github.com/voidbrain/bricks/pull/246) owner: Day and Week; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25; [PR #252](https://github.com/voidbrain/bricks/pull/252) owner: six levels · F-033-T12: [PR #244](https://github.com/voidbrain/bricks/pull/244) river v2 second pass; [PR #249](https://github.com/voidbrain/bricks/pull/249) NERV Queue B batch 7 · F-033-T13: [PR #245](https://github.com/voidbrain/bricks/pull/245) Queue A batch 24; [PR #250](https://github.com/voidbrain/bricks/pull/250) Queue A batch 25 · F-033-T14: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10. Pending; [#176](https://github.com/voidbrain/bricks/pull/176), [#200](https://github.com/voidbrain/bricks/pull/200), [#244](https://github.com/voidbrain/bricks/pull/244), [#245](https://github.com/voidbrain/bricks/pull/245) |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---
### <a id="b-018"></a>[🐞 B-018](#top)

**AGENTS.md lists three themes and no live entry point, and its contract rule forbids the additive component ids the changelog ships**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-018-T01 — AGENTS.md: four themes, the live entry point, and additive component ids in version 1 (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-E; FD-2 of 2026-12-02 still open): AGENTS.md "Architecture" names the themes "base, plain, eva" while `themes.ts:6` has four (`simple` too) and leaves out the `live` entry point; AGENTS.md:13 and docs/agents/areas.md:23 say any change to the surface contract is a new version, while AGENTS.md:24 ("A surface") and the changelog (0.7.0 on, "the surface contract stays version 1 (additive component id)") add component ids to version 1: twelve ids today, seven added since the last audit, none of the first five schemas edited. |
| **Reproduce** | Read AGENTS.md lines 5, 13 and 24 against `projects/bricks/themes/themes.ts:6`, `projects/bricks/package.json` exports and `surface.ts` `REGISTERED_COMPONENTS`. |
| **Check** | `B-018-T01`: AGENTS.md lists the four themes and the `live` entry point; AGENTS.md and areas.md say that a new component id with its own schema stays version 1 and that editing an existing schema is a new version; rule review (docs/agents/rule-review.md) for the AGENTS change. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-018-t01"></a>B-018-T01 — AGENTS.md: four themes, the live entry point, and additive component ids in version 1 | 0.5 h | 0 h | 0.5 h | Planned | library | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-018.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-018-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit. Recorded in [#210](https://github.com/voidbrain/bricks/pull/210) (full audit 2026-12-09) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="b-019"></a>[🐞 B-019](#top)

**The root package.json version stays 0.5.0 while the library is at 0.19.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-019-T01 — The root manifest follows each release, or says it is not versioned (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-F; FD-5 of 2026-12-02 still open): `package.json:3` says 0.5.0, `projects/bricks/package.json` says 0.19.0; F-005-T02 (the release procedure) closed without deciding it. Nothing reads the root version, but a reader of the root manifest sees a version that was never current after 0.5.0. |
| **Reproduce** | `node -p "require('./package.json').version"` beside the library manifest. |
| **Check** | `B-019-T01`: the root manifest either follows each release (the release procedure in docs/agents/areas.md bumps both, with a test in `tools/` that fails on a mismatch) or says it is not versioned (`"private": true` with version 0.0.0 and a note); the choice in the record. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-019-t01"></a>B-019-T01 — The root manifest follows each release, or says it is not versioned | 0.5 h | 0 h | 0.5 h | Planned | maintenance | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-019.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-019-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit. Recorded in [#210](https://github.com/voidbrain/bricks/pull/210) (full audit 2026-12-09) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="b-020"></a>[🐞 B-020](#top)

**The catalogue's initial bundle is 588 kB, over its 500 kB warning budget**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-020-T01 — Bring the catalogue under its bundle budget, or raise it with the reason (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09 full audit (docs/audits/2026-12-09-full.md, FD-G): `npm run build` exit 0 with "bundle initial exceeded maximum budget. Budget 500.00 kB was not met by 87.95 kB with a total of 587.95 kB"; on 2026-12-02 it was 358.82 kB. The catalogue loads every component and sample eagerly, and fifteen components arrived since. The library's own entry points are not measured by this budget. |
| **Reproduce** | `npm run build` in Bricks. |
| **Check** | `B-020-T01`: the cause measured (which chunks grew); the catalogue loads its pages lazily or the budget is raised with the reason written beside it in `angular.json`; the build prints no budget warning; the browser suite passes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-020-t01"></a>B-020-T01 — Bring the catalogue under its bundle budget, or raise it with the reason | 1 h | 0 h | 1 h | Planned | maintenance | [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-020.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-020-T01: [PR #210](https://github.com/voidbrain/bricks/pull/210) recorded by the full audit. Recorded in [#210](https://github.com/voidbrain/bricks/pull/210) (full audit 2026-12-09) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="b-024"></a>[🐞 B-024](#top)

**bx-search-popover: a project toggle whose icon is a letter has a name that does not contain its visible text**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-024-T01 — bx-search-popover: a project toggle's icon is hidden from the name and its label is read as text (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-10 by 𖣂 NERV:B-307-T01 (Queue B): a project toggle with an icon shows the icon as its text and takes the project's name as `aria-label`. axe treats an emoji as a symbol, so 🧱 passes. A letter used as an icon does not pass: 𖣂, NERV's mark, is a Bamum letter. axe then reports `label-content-name-mismatch` ("Text inside the element is not included in the accessible name") on `button[aria-label="NERV"]`. The NERV Workshop shows that toggle for the owner's own projects. |
| **Reproduce** | bx-search-popover with `projects` `[{ id: 'nerv', label: 'NERV', icon: '𖣂' }]`, popover open: axe reports label-content-name-mismatch on the toggle. |
| **Check** | `B-024-T01`: a browser test committed failing first: a toggle whose icon is a letter passes axe, and screen readers still read the project's name. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-024-t01"></a>B-024-T01 — bx-search-popover: a project toggle's icon is hidden from the name and its label is read as text | 1 h | 0 h | 1 h | Planned | library | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-024.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-024-T01: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded. Recorded in [#252](https://github.com/voidbrain/bricks/pull/252) |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---
### <a id="b-026"></a>[🐞 B-026](#top)

**Browser suite: the proposal surface's axe run once found the eva primary button below contrast on a loaded machine**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-026-T01 — Find why the eva primary button reads below contrast under load; fix with a failing test first (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-10 by NERV Queue C batch 1: a full `npm run test:browser` on a loaded Mac failed "proposal surface (F-021-T04): keyboard and axe in every theme" once with `color-contrast` on the eva theme's primary Send button (`bx-proposal-card > .send > .button[data-variant="primary"]`); the same test passed three times alone. Clue, not confirmed: axe may read the button mid-transition (its focus or hover after the keyboard steps) while the machine is slow. |
| **Reproduce** | Not reproduced alone: `npx playwright test -g "proposal surface" --repeat-each 3` passes; it failed once in a full run under load (111 passed, 1 failed). |
| **Check** | `B-026-T01`: find whether the colour is read mid-transition (CPU throttling, or the computed colours logged when axe fails); a fix with a failing test first, or the reason it cannot recur. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-026-t01"></a>B-026-T01 — Find why the eva primary button reads below contrast under load; fix with a failing test first | — | 0 h | 1 h | Planned | library | [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1, recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-026.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-026-T01: [PR #226](https://github.com/voidbrain/bricks/pull/226) Queue C batch 1, recorded. Pending; recorded in [#226](https://github.com/voidbrain/bricks/pull/226) |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---
### <a id="b-028"></a>[🐞 B-028](#top)

**The catalogue's whole-page axe test times out at 30 s when it runs first in the browser suite**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-028-T01 — The whole-page axe test passes as the first browser test in CI (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-11 on bricks#232 (Queue A batch 13): in CI the whole-page axe test timed out at 30 s as the first test of the browser suite, then passed on rerun; the run before the 0.21.0 merge passed. A cold first page load plus axe over the whole catalogue may not fit 30 s. |
| **Reproduce** | Run the browser suite in CI with the whole-page axe test first; watch for the 30 s timeout (it does not fail every run). |
| **Check** | `B-028-T01`: the whole-page axe test passes as the first test in five CI runs in a row without a rerun; the timeout is raised only with a measured reason. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-028-t01"></a>B-028-T01 — The whole-page axe test passes as the first browser test in CI | 0.5 h | 0 h | 1 h | Planned | library | [PR #233](https://github.com/voidbrain/bricks/pull/233) recorded |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-028.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-028-T01: [PR #233](https://github.com/voidbrain/bricks/pull/233) recorded. Recorded in [#233](https://github.com/voidbrain/bricks/pull/233) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-030"></a>[🐞 B-030](#top)

**Release: npm publish fails when the Sigstore transparency log answers 500, and each retry needs a new owner approval**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-030-T01 — The release's publish step retries a failed provenance signing inside the approved job (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-11 releasing 0.22.0 (run 48738306578): `npm publish --provenance` failed three times with `TLOG_CREATE_ENTRY_ERROR`, rekor.sigstore.dev answering 500 to the provenance entry (three attempts each), while Rekor accepted hashedrekord and DSSE entries signed with a plain key at the same time. Nothing was published; each rerun of the publish job waits for the owner's npm environment approval again. |
| **Reproduce** | The publish job of `.github/workflows/release.yml` while Rekor answers 5xx to the provenance entry. |
| **Check** | `B-030-T01`: the publish step retries a failed provenance signing with a wait (a few minutes apart, a bounded number of times) inside the one approved job, and fails with a plain error naming Rekor when it gives up; a test of the retry script fails first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-030-t01"></a>B-030-T01 — The release's publish step retries a failed provenance signing inside the approved job | 1 h | 0 h | 1 h | Implemented; verification pending | maintenance | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #257](https://github.com/voidbrain/bricks/pull/257) NERV Queue B batch 11 |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-030.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-030-T01: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded; [PR #257](https://github.com/voidbrain/bricks/pull/257) NERV Queue B batch 11. Recorded in [#252](https://github.com/voidbrain/bricks/pull/252) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="b-031"></a>[🐞 B-031](#top)

**bx-calendar: an arrow key on a week session card emits sessionMove twice**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-031-T01 — bx-calendar: one arrow key on a week session card emits one sessionMove (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-11 by 🧱 Bricks:F-033-T13 (Queue A batch 25): in the week view a session is a `bx-step-card` that has both `(keydown)` on its host and `(cardKey)` bound to `onSessionKey`; a keydown on the card's button bubbles to the host and is also re-emitted as `cardKey`, so one ArrowRight emits `sessionMove` twice (the same date both times, so a host that sets the date is not hurt; a host that adds a day per event moves two). Drag start is bound twice the same way. |
| **Reproduce** | `calendar.spec.ts`, "moving a session by arrow keys or by drag emits only sessionMove": in the week view one ArrowRight on the card's button gives two moves. |
| **Check** | `B-031-T01`: a test committed failing first: one arrow key on a week session card emits one `sessionMove`. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-031-t01"></a>B-031-T01 — bx-calendar: one arrow key on a week session card emits one sessionMove | 0.5 h | 0 h | 0.5 h | Planned | library | [PR #250](https://github.com/voidbrain/bricks/pull/250) recorded, Queue A batch 25 |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-031.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-031-T01: [PR #250](https://github.com/voidbrain/bricks/pull/250) recorded, Queue A batch 25. Recorded in [#250](https://github.com/voidbrain/bricks/pull/250) |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---
### <a id="f-025"></a>[✨ F-025](#top)

**Every theme in light and dark, and an Auto mode that follows the device**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-025-T03 — Release light and dark for every theme, with Auto (Planned).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-04: "bricks has no dark mode? should.". Today simple and eva have light and dark (variant themes); base is light only, plain dark only, and no theme follows the device's setting (no prefers-color-scheme). |
| **Reproduce** | projects/bricks/themes/themes.ts: VARIANT_THEMES = simple, eva; base.css has no dark values; plain.css no light. |
| **Check** | F-025-T01 and T02 tests; the catalogue in both modes; NERV offers Auto after nerv:F-178-T05. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-025-t03"></a>F-025-T03 — Release light and dark for every theme, with Auto | 0.5 h | 0 h | 0.5 h | Planned | library | — |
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
| PR / evidence | Steps: F-025-T01: [PR #135](https://github.com/voidbrain/bricks/pull/135) implemented · F-025-T02: [PR #145](https://github.com/voidbrain/bricks/pull/145) implemented. Recorded in [#91](https://github.com/voidbrain/bricks/pull/91) |
| Opened | 2026-12-04 |
| Verification | Pending |
| Reviewed | 2026-12-04 |

</details>

---
### <a id="b-016"></a>[🐞 B-016](#top)

**Component parts use generic class names (panel, tab, tablist) that a host page's global CSS can reach**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-016-T01 — Prefix components' internal class names so a host's global CSS cannot reach them (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09, 𖣂 NERV B-291: `bx-tabs` names its tab panel `class="panel"`; NERV's global `.panel` rules (border, background, radius) reached it, so a frame appeared under the tabs and the rows touched it (Machines · mesh, Pilots, Skills). Emulated encapsulation keeps a component's styles in, not a host's global styles out; a generic name invites the collision in every project. NERV fixed its side by narrowing its rules. |
| **Reproduce** | In the catalogue, add a page-level rule `.panel { border: 1px solid red }`: the tab panel of `bx-tabs` shows the red border. |
| **Check** | `B-016-T01`: every component's internal class names carry the `bx-` prefix of their component (for example `bx-tabs-panel`, `bx-tabs-tab`), so a host's generic global rules cannot reach them; a spec or browser test with a hostile page rule fails first; no public selector or token changes (a patch release), CHANGELOG says so. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-016-t01"></a>B-016-T01 — Prefix components' internal class names so a host's global CSS cannot reach them | 1.5 h | 0 h | 1.5 h | Planned | library | [PR #205](https://github.com/voidbrain/bricks/pull/205) recorded |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-016-T01: [PR #205](https://github.com/voidbrain/bricks/pull/205) recorded. Recorded in [#205](https://github.com/voidbrain/bricks/pull/205) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="b-017"></a>[🐞 B-017](#top)

**Sunburst: after a click zooms in, the hover readout sticks on the ring that was under the mouse; a long legend label wraps centred and breaks its value**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-017-T01 — Sunburst: clear the hover readout on zoom and on leaving the chart; legend labels wrap left with an unbroken value (Planned).

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09 (screenshot of NERV's Summary, "Hours left by project, area and record"): "when i click hobo in sunburst the area i'm on with mouse triggers dynamic label 'hobo > Places, trips...' that freezes. if i hover label it disappear and then label still working on hover of areas". Likely cause: the zoom redraws the arcs (tracked by index), so the arc under the pointer is replaced and its `mouseleave` never fires; `roving.hovered` keeps the old index and `activeReadout` shows it until another enter or leave. The same screenshot: the legend row "Later: multi-user, self-hosted routing, Google place data" wraps centred and its value breaks as "10.7 / %". |
| **Reproduce** | Catalogue sunburst: click a top-level slice with the pointer resting on it after the zoom; move the pointer off the chart: the readout keeps the old path. Give a legend item a label longer than the legend width. |
| **Check** | `B-017-T01`: a failing spec first: after a zoom (click or Enter) the hovered state clears, and leaving the chart's drawing area clears it too (one leave handler on the drawing, not only per arc); a long legend label wraps left-aligned under its swatch and the value (h · %) never breaks inside itself; the readout's reserved height (B-008) holds; axe; every theme; a patch release. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-017-t01"></a>B-017-T01 — Sunburst: clear the hover readout on zoom and on leaving the chart; legend labels wrap left with an unbroken value | 1.5 h | 0 h | 1.5 h | Planned | library | [PR #208](https://github.com/voidbrain/bricks/pull/208) recorded |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-017.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-017-T01: [PR #208](https://github.com/voidbrain/bricks/pull/208) recorded. — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-003"></a>[✨ F-003](#top)

**Components, patterns and the live-view helper, on demand**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-003-T08 — bx-data-table: a cell's sort value, so dates sort by day (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The approved structure names primitives (button, input, select, toggle, badge, tag), components (card, form field, list row, tabs, dialog, toast), patterns (status row, approval card, data table, filters, empty state), foundations (layout, icons) and a live-view helper (render once, update only changed values, keyed rows). Badge and card exist (F-002). The rest is added only on real demand: each step starts when a consuming project needs it and names that project. |
| **Reproduce** | The catalogue (`npm start`) shows the landed pieces in every theme; the data table and filter bar are in it since F-003-T06. |
| **Check** | Each added piece: tokens only, inputs and outputs only, unit tests, in the catalogue in every theme with axe passing, a style-guide line, and the consuming record that asked for it named in its step. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-003-t08"></a>F-003-T08 — bx-data-table: a cell's sort value, so dates sort by day | 1 h | 0 h | 1 h | Implemented; verification pending | library | [PR #224](https://github.com/voidbrain/bricks/pull/224) recorded; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| 🟡 Medium | <a id="f-003-t09"></a>F-003-T09 — bx-data-table: group rows that fold, with a chevron button (aria-expanded), and the folds bound by the consumer | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | library | [PR #254](https://github.com/voidbrain/bricks/pull/254) recorded, NERV Queue B batch 9; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10 |
| 🟡 Medium | **Total** | 37.5 h | 0 h (0 of 9 steps recorded) | 2.5 h | 7 of 9 completed | | |

<details><summary>Done steps (7)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-003-t01"></a>F-003-T01 — Primitives: button, input, select, toggle, tag | 6 h | 0 h | Completed | [PR #7](https://github.com/voidbrain/bricks/pull/7) button, input, select, toggle and tag primitives (first consumer: NERV F-130 dashboard); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-003-t02"></a>F-003-T02 — Components: form field, list row, tabs | 5 h | 0 h | Completed | [PR #47](https://github.com/voidbrain/bricks/pull/47) T02 |
| — | <a id="f-003-t03"></a>F-003-T03 — Live-view helper: render once, update changed values, keyed rows | 4 h | 0 h | Completed | [PR #9](https://github.com/voidbrain/bricks/pull/9) framework-free live-view helper and catalogue demo (demand: NERV B-145 non-Angular live views); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |
| — | <a id="f-003-t04"></a>F-003-T04 — Dialog and toast | 5 h | 0 h | Completed | [PR #48](https://github.com/voidbrain/bricks/pull/48) T04 |
| — | <a id="f-003-t05"></a>F-003-T05 — Patterns: status row, approval card, empty state | 5 h | 0 h | Completed | [PR #50](https://github.com/voidbrain/bricks/pull/50) T05 |
| — | <a id="f-003-t06"></a>F-003-T06 — Patterns: data table and filters | 6 h | 0 h | Completed | [PR #52](https://github.com/voidbrain/bricks/pull/52) T06 |
| — | <a id="f-003-t07"></a>F-003-T07 — Foundations: layout and icons | 4 h | 0 h | Completed | [PR #8](https://github.com/voidbrain/bricks/pull/8) layout classes, breakpoints, safe-area tokens and the icon set; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-003.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-003-T01: [PR #7](https://github.com/voidbrain/bricks/pull/7) button, input, select, toggle and tag primitives (first consumer: NERV F-130 dashboard); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T02: [PR #47](https://github.com/voidbrain/bricks/pull/47) T02 · F-003-T03: [PR #9](https://github.com/voidbrain/bricks/pull/9) framework-free live-view helper and catalogue demo (demand: NERV B-145 non-Angular live views); [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T04: [PR #48](https://github.com/voidbrain/bricks/pull/48) T04 · F-003-T05: [PR #50](https://github.com/voidbrain/bricks/pull/50) T05 · F-003-T06: [PR #52](https://github.com/voidbrain/bricks/pull/52) T06 · F-003-T07: [PR #8](https://github.com/voidbrain/bricks/pull/8) layout classes, breakpoints, safe-area tokens and the icon set; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T08: [PR #224](https://github.com/voidbrain/bricks/pull/224) recorded; [PR #234](https://github.com/voidbrain/bricks/pull/234) batch 14; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-003-T09: [PR #254](https://github.com/voidbrain/bricks/pull/254) recorded, NERV Queue B batch 9; [PR #255](https://github.com/voidbrain/bricks/pull/255) NERV Queue B batch 10. [#7](https://github.com/voidbrain/bricks/pull/7) (F-003-T01), [#8](https://github.com/voidbrain/bricks/pull/8) (F-003-T07), [#9](https://github.com/voidbrain/bricks/pull/9) (F-003-T03): tests and independent reviews 2026-11-25/26 moved verbatim to the [2026 evidence archive](archive/evidence-2026.md#f-003); T02: PR #47; T04: PR #48; T05: PR #50 (their failing-first test details moved verbatim to the archive); T06: [#52](https://github.com/voidbrain/bricks/pull/52) (merged; named by the 2026-12-02 audit); Test: `data-table.spec.ts`, `filter-bar.spec.ts`, F-003 tests in `e2e/catalogue.spec.ts` (`e76f6a2`, failing first) |
| Opened | 2026-11-25 |
| Verification | Unit/integration & Browser/accessibility · 2026-11-26 · F-003-T01 (#7), F-003-T07 (#8) and F-003-T03 (#9) verified on green CI (#22 green CI); F-003-T02 · 2026-12-01 local unit and browser checks passed, CI pending; F-003-T04 · 2026-12-01 local unit and browser checks passed, CI pending; F-003-T05 · 2026-12-02 local unit and browser checks passed, CI pending; F-003-T06 · 2026-12-02 local unit and browser checks passed, CI pending |
| Reviewed | 2026-12-02 |

</details>

---
### <a id="f-007"></a>[✨ F-007](#top)

**Hobo adoption: what bricks ships for Hobo**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-007-T03 — Migration note for Hobo and the release that carries it (Planned).

| | |
|---|---|
| **Issue** | Hobo writes its shared components for bricks (Hobo F-010 tracks its move). This record owns bricks' side: what Hobo needs and a migration note. Hobo's look (warm off-white, teal accent) is either `base` or a new theme, decided with the owner when the inventory is done. |
| **Reproduce** | Hobo has its own tokens in src/styles.scss; the [inventory](inventories/2026-12-02-hobo-ui.md) maps them and sets out the look options. |
| **Check** | An inventory of Hobo's tokens and components mapped to bricks; its look as a theme or `base` (owner's call); a migration note in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-007-t03"></a>F-007-T03 — Migration note for Hobo and the release that carries it | 3 h | 0 h | 3 h | Planned | adoption | 🤖 | — |
| 🟡 Medium | **Total** | 5 h | 0 h (0 of 3 steps recorded) | 3 h | 2 of 3 completed | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-007-t01"></a>F-007-T01 — Inventory Hobo's UI and map its tokens | 2 h | 0 h | Completed | [PR #55](https://github.com/voidbrain/bricks/pull/55) T01 |
| — | <a id="f-007-t02"></a>F-007-T02 — Owner picks Hobo's look: base or a Hobo theme | 0 h | 0 h | Completed | [PR #91](https://github.com/voidbrain/bricks/pull/91) owner chose B |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #55](https://github.com/voidbrain/bricks/pull/55) T01 · F-007-T02: [PR #91](https://github.com/voidbrain/bricks/pull/91) owner chose B. [Hobo UI inventory](inventories/2026-12-02-hobo-ui.md) in [#55](https://github.com/voidbrain/bricks/pull/55) (merged; named by the 2026-12-02 audit); the mis-scoped NERV refresh (`c90289b`) was reverted (`e96890c`) and kept as [dated evidence](inventories/2026-12-02-nerv-ui.md) only |
| Opened | 2026-11-25 |
| Verification | Documentation · 2026-12-02 · inventory written read-only (Hobo `4d38f2e`, bricks `191a9f1`/`v0.6.0` tag); local `check:fast`, `check:work`, `check:backlog`, unit tests and build green. Unit/browser checks: not applicable, docs-only |
| Reviewed | 2026-12-02 |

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
| 🟡 Medium | <a id="f-008-t02"></a>F-008-T02 — Migration note for Grover and the release that carries it | 2 h | 0 h | 2 h | Planned | adoption | [PR #199](https://github.com/voidbrain/bricks/pull/199) |
| 🟡 Medium | **Total** | 5 h | 0 h (0 of 3 steps recorded) | 2 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-008-t01"></a>F-008-T01 — Inventory Grover's UI against bricks | 2 h | 0 h | Completed | [PR #56](https://github.com/voidbrain/bricks/pull/56) T01 |
| — | <a id="f-008-t03"></a>F-008-T03 — Date, time and checkbox inputs for Grover (Gap G1) | 1 h | 0 h | Completed | [PR #148](https://github.com/voidbrain/bricks/pull/148) F-008-T03 |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #56](https://github.com/voidbrain/bricks/pull/56) T01 · F-008-T02: [PR #199](https://github.com/voidbrain/bricks/pull/199) · F-008-T03: [PR #148](https://github.com/voidbrain/bricks/pull/148) F-008-T03. [Grover UI inventory](inventories/2026-12-02-grover-ui.md) in [#56](https://github.com/voidbrain/bricks/pull/56) (merged; named by the 2026-12-02 audit); F-008-T03 in [#148](https://github.com/voidbrain/bricks/pull/148) |
| Opened | 2026-11-25 |
| Verification | Documentation · 2026-12-02 · inventory written read-only (Grover `a860cb7`, bricks `c56e851`/`v0.5.0`/`v0.6.0` tags); local `check:fast`, `check:work`, `check:backlog` and unit tests green. Unit/browser checks: not applicable, docs-only |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-009"></a>[✨ F-009](#top)

**FPVBuddy adoption: what bricks ships for FPVBuddy**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-009-T02 — Migration note for FPVBuddy (after its Angular 22 upgrade) and the release that carries it (Planned).

| | |
|---|---|
| **Issue** | FPVBuddy is on Angular 21; bricks' peer range is Angular ^22.3.0, so FPVBuddy installs bricks only after its own Angular 21 → 22 upgrade (FPVBuddy's backlog). bricks does not wait on it: the inventory and the note can be ready first. This record owns bricks' side only. |
| **Reproduce** | FPVBuddy has its own styles and components on Angular 21. |
| **Check** | An inventory of FPVBuddy's UI mapped to bricks; a migration note stating the Angular 22 prerequisite, in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-009-t02"></a>F-009-T02 — Migration note for FPVBuddy (after its Angular 22 upgrade) and the release that carries it | 2 h | 0 h | 2 h | Planned | adoption | — |
| 🟡 Medium | **Total** | 4 h | 0 h (0 of 2 steps recorded) | 2 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-009-t01"></a>F-009-T01 — Inventory FPVBuddy's UI against bricks | 2 h | 0 h | Completed | [PR #136](https://github.com/voidbrain/bricks/pull/136) implemented |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-009.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-009-T01: [PR #136](https://github.com/voidbrain/bricks/pull/136) implemented. — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---
### <a id="f-042"></a>[✨ F-042](#top)

**Project colours for nine projects: a ninth chart tone, and a tone on the data table's icon cell**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-042-T01 — A neutral chart tone for a ninth series (Planned).

| | |
|---|---|
| **Issue** | 𖣂 NERV:B-271 (owner 2026-12-08: "treemap not using shared colors") gives each of the solution's nine projects a fixed colour from one table. `CHART_TONES` has eight tones apart from `accent`, which follows the theme's accent and so repeats a project colour, so the ninth project (🧱 Bricks itself, NERV's `--eva03`) has no chart tone and the charts colour it by its place. NERV's Projects compared table (`bx-data-table`) shows a project as an icon cell, which takes no tone, so the table cannot show the project's colour. |
| **Reproduce** | `CHART_TONES` lists accent, green, orange, blue, violet, info, ok, warn, danger; a `TableCell` of kind `icon` has no `tone`. |
| **Check** | `F-042-T01`: a neutral chart tone (`neutral`, a new `--bx-series-neutral` token in every theme, light and dark, distinct from the other tones and 3:1 on chart surfaces). `F-042-T02`: an icon cell takes an optional `ChartTone`, drawn as a swatch before the icon, `aria-hidden`, the name kept in words. Failing tests first; catalogue; axe; CHANGELOG. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-042-t01"></a>F-042-T01 — A neutral chart tone for a ninth series | 1 h | 0 h | 1 h | Planned | — | [F-042-T02](#f-042-t02) | library | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded |
| 🟢 Small | <a id="f-042-t02"></a>F-042-T02 — An icon cell in bx-data-table takes a tone | 0.5 h | 0 h | 0.5 h | Planned | [F-042-T01](#f-042-t01) | — | library | [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 2 steps recorded) | 1.5 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-042.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-042-T01: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded · F-042-T02: [PR #252](https://github.com/voidbrain/bricks/pull/252) recorded. Recorded in [#252](https://github.com/voidbrain/bricks/pull/252) from 𖣂 NERV:B-271-T01, 2026-12-10 |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---
### <a id="f-017"></a>[✨ F-017](#top)

**Work graph component: cards in queue order, dependency lines, critical path**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 6.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-017-T05 — Release the work graph component (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-27 (chat, "ok" to record it across three repositories): one view of the solution's work as a dependency graph, the critical path highlighted and each step's slack shown, laid out in swimlanes by who acts, with two looks (plain, and an Eva "skill tree" skin where finishing a step "unlocks" what depends on it). Explicitly not a Gantt (no calendar dates: work starts when an agent slot frees or the owner has time) and not PERT (no three-point estimates: one estimate per step, plus the recorded actual time). No equivalent record existed in the three repositories (searched `critical path`, `dependency graph`, `swimlane`, `skill tree` in docs on origin/main). Three records: 🚦 coordinator:F-026 (the computation and its read contract), 🧱 bricks:F-017 (the graph component), 𖣂 nerv:F-160 (the view on the "Work across projects" card, nerv:F-147, and the skin). This record is the component: a plain SVG dependency graph (docs/decisions/charts.md), keyboard-accessible, with a text list fallback, tokens and light/dark, that shares F-015's sortable interaction for the in-lane drag. Related: [F-015](work/records/F-017.md#f-015), coordinator:F-026, nerv:F-160. |
| **Reproduce** | Bricks has charts and (planned, F-015) a sortable list, but no component that draws nodes and dependencies, marks a critical path or reorders inside a lane. |
| **Check** | bx-work-graph draws cards in queue order (rank) with dependency lines and the critical path from a generic input, has a text list (F-017-T01 to T04), has the Workshop v2 card (title opens, checkbox, ⋯ menu, drag-handle room, Eva state glyph; T06), and ships in a release (T05). No dates, no PERT. Re-planned 2026-12-02: the owner's Workshop v2 decision (nerv:F-164) replaced lanes, dependency-depth columns and the in-lane reorder. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-017-t05"></a>F-017-T05 — Release the work graph component | 0.75 h | 0 h | 0.75 h | Planned | library | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| 🟡 Medium | <a id="f-017-t17"></a>F-017-T17 — bx-work-graph matrix: fold a row or column head | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | library | [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17 |
| 🟢 Small | <a id="f-017-t18"></a>F-017-T18 — bx-work-graph kanban: a To verify column | 1 h | 0 h | 1 h | Implemented; verification pending | library | [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17 |
| 🟡 Medium | <a id="f-017-t19"></a>F-017-T19 — bx-work-graph treemap: colour by category and box size by hours or steps | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | library | [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17 |
| 🟡 Medium | <a id="f-017-t20"></a>F-017-T20 — bx-work-graph: move earlier and later buttons on a card | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | library | [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17 |
| 🔴 Large | **Total** | 40.75 h (19 of 20 steps) | 3 h (2 of 20 steps recorded) | 6.25 h | 15 of 20 completed | | |

<details><summary>Done steps (15)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-017-t01"></a>F-017-T01 — Decision note: the work graph component's inputs, layout and skin hook | 0.5 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| — | <a id="f-017-t02"></a>F-017-T02 — Layout function for the work graph, failing test first | 3 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| — | <a id="f-017-t03"></a>F-017-T03 — bx-work-graph: the drawing, the text list and node selection | 3 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
| — | <a id="f-017-t04"></a>F-017-T04 — Lay the work graph out by queue order, with dependency lines | 2.5 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #68](https://github.com/voidbrain/bricks/pull/68); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan |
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

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-017.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-017-T01: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T02: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T03: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T04: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #68](https://github.com/voidbrain/bricks/pull/68); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T05: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T06: [PR #69](https://github.com/voidbrain/bricks/pull/69); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T07: [PR #71](https://github.com/voidbrain/bricks/pull/71) plan; [PR #126](https://github.com/voidbrain/bricks/pull/126) failing tests first (8106956), then labels, nodeFocus, highlight, selectable/menu and focusNode · F-017-T08: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #92](https://github.com/voidbrain/bricks/pull/92) visible-lines rule; [PR #97](https://github.com/voidbrain/bricks/pull/97) line modes · F-017-T09: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #128](https://github.com/voidbrain/bricks/pull/128) failing tests first (1240cba), then the kept focus and the needs/waits roles · F-017-T10: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #147](https://github.com/voidbrain/bricks/pull/147) implemented · F-017-T11: [PR #86](https://github.com/voidbrain/bricks/pull/86) recorded; [PR #132](https://github.com/voidbrain/bricks/pull/132) implemented · F-017-T12: [PR #89](https://github.com/voidbrain/bricks/pull/89) recorded; [PR #90](https://github.com/voidbrain/bricks/pull/90) band and skins recorded; [PR #144](https://github.com/voidbrain/bricks/pull/144) implemented · F-017-T13: [PR #93](https://github.com/voidbrain/bricks/pull/93) recorded; [PR #131](https://github.com/voidbrain/bricks/pull/131) implemented · F-017-T14: [PR #143](https://github.com/voidbrain/bricks/pull/143) implemented · F-017-T15: [PR #173](https://github.com/voidbrain/bricks/pull/173); [PR #179](https://github.com/voidbrain/bricks/pull/179) · F-017-T16: [PR #188](https://github.com/voidbrain/bricks/pull/188); [PR #225](https://github.com/voidbrain/bricks/pull/225) batch 11; [PR #231](https://github.com/voidbrain/bricks/pull/231) 0.21.0 release; [PR #241](https://github.com/voidbrain/bricks/pull/241) Queue A batch 22 reconcile · F-017-T17: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17 · F-017-T18: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17 · F-017-T19: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17 · F-017-T20: [PR #276](https://github.com/voidbrain/bricks/pull/276) recorded; [PR #277](https://github.com/voidbrain/bricks/pull/277) Queue B batch 17. [#70](https://github.com/voidbrain/bricks/pull/70) (plan); Plan: [#37](https://github.com/voidbrain/bricks/pull/37); T01–T03: [#42](https://github.com/voidbrain/bricks/pull/42); T04: [#68](https://github.com/voidbrain/bricks/pull/68); T06: [#69](https://github.com/voidbrain/bricks/pull/69); [#109](https://github.com/voidbrain/bricks/pull/109); [#112](https://github.com/voidbrain/bricks/pull/112); [#114](https://github.com/voidbrain/bricks/pull/114); [#126](https://github.com/voidbrain/bricks/pull/126); [#128](https://github.com/voidbrain/bricks/pull/128); [#129](https://github.com/voidbrain/bricks/pull/129) |
| Opened | 2026-11-27 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---
### <a id="f-037"></a>[✨ F-037](#top)

**A browser terminal and windows with magnetic borders, for NERV's Coding page**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 6 h | — | — | 🤖 | — | — |

💻 **→** Next: F-037-T01 — bx-terminal: a themed terminal view (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09, from 𖣂 NERV F-174-T01 (web terminals design, `docs/decisions/web-terminals.md`, proposed): NERV's Coding page needs terminal windows that move, resize and snap to each other and the page edges (the owner's "windows with magnetic borders", the herdr port). Bricks has neither a terminal view nor a window layout; NERV builds UI pieces in Bricks first. |
| **Reproduce** | No `bx-terminal` or window layout component in `projects/bricks/components/`. |
| **Check** | `F-037-T01`: `bx-terminal`, a themed terminal view (bytes in, keystrokes and resize out; no socket inside). `F-037-T02`: `bx-window-layout`, free windows with snap, shared-edge resize, presets, keyboard moves and a layout in and out. Each in the catalogue in every theme, axe clean, 320 px; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-037-t01"></a>F-037-T01 — bx-terminal: a themed terminal view | 2.5 h | 0 h | 2.5 h | Planned | library | [PR #189](https://github.com/voidbrain/bricks/pull/189) recorded |
| 🟡 Medium | <a id="f-037-t02"></a>F-037-T02 — bx-window-layout: windows with magnetic borders | 3.5 h | 0 h | 3.5 h | Planned | library | [PR #189](https://github.com/voidbrain/bricks/pull/189) recorded |
| 🔴 Large | **Total** | 6 h | 0 h (0 of 2 steps recorded) | 6 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-037.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-037-T01: [PR #189](https://github.com/voidbrain/bricks/pull/189) recorded · F-037-T02: [PR #189](https://github.com/voidbrain/bricks/pull/189) recorded. Recorded in [#189](https://github.com/voidbrain/bricks/pull/189) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-043"></a>[✨ F-043](#top)

**Blueprints adoption: what bricks ships for 🏗️ Blueprints**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 7 h | — | — | 🤖 | — | — |

💻 **→** Next: F-043-T01 — bx-file-drop: drop or pick files, keyboard and axe (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: "blueprints all yes", yes to every recommendation of the 🏗️ Blueprints evaluation (coordinator `docs/ideas/blueprints.md`, "Evaluation (F-027-T05, 2026-12-10)"). Every UI part of the blueprint page is built in bricks first: a drop zone, a 3D viewer for STL, 3MF and GLB, and pads, pad-to-pad wires and a tone per item on the board surface. bricks 0.20.0 has no file or 3D viewer, and its board surface (F-021-T07) has boxes, notes, groups and arrows but no pads or tones. This record owns bricks' side only. |
| **Reproduce** | In the catalogue there is no file drop zone, no 3D model viewer, and a board surface box has no pads, no wire from pad to pad and no per-item tone. |
| **Check** | `F-043-T01` `bx-file-drop`, `F-043-T02` `bx-model-viewer` (three.js, lazily loaded entry point) and `F-043-T03` board surface pads, wires and tones, each with tests and axe, in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-043-t01"></a>F-043-T01 — bx-file-drop: drop or pick files, keyboard and axe | 1.5 h | 0 h | 1.5 h | Planned | adoption | [PR #227](https://github.com/voidbrain/bricks/pull/227) planned |
| 🟡 Medium | <a id="f-043-t02"></a>F-043-T02 — bx-model-viewer: STL, 3MF and GLB with three.js, a lazily loaded entry point, orbit by pointer and keys | 3 h | 0 h | 3 h | Planned | adoption | [PR #227](https://github.com/voidbrain/bricks/pull/227) planned |
| 🟡 Medium | <a id="f-043-t03"></a>F-043-T03 — Board surface: pads on a box, wires pad to pad, a tone per item | 2.5 h | 0 h | 2.5 h | Planned | adoption | [PR #227](https://github.com/voidbrain/bricks/pull/227) planned |
| 🔴 Large | **Total** | 7 h | 0 h (0 of 3 steps recorded) | 7 h | 0 of 3 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-043.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-043-T01: [PR #227](https://github.com/voidbrain/bricks/pull/227) planned · F-043-T02: [PR #227](https://github.com/voidbrain/bricks/pull/227) planned · F-043-T03: [PR #227](https://github.com/voidbrain/bricks/pull/227) planned. Opened at the owner's decision, 2026-12-10; its PR is named in the steps |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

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
| **🔵 Closed** | Resolution recorded and item archived. | - **Open** or **Investigate** if reopened by new evidence<br>Retain ID, original Opened date and historical closure record. | Grey ◻️ |

Follow [Backlog rules](BACKLOG-RULES.md) for updating records, reconciling PR/CI evidence, stale-state review, closure/archiving, human dependencies and table validation. Preserve stable IDs and existing user edits.

Each item shows its ID and title, a summary table (status with its colour, priority, effort size; with source-owned records also remaining time, Depends on, Unlocks and Procedures and Decisions, 🧑 where the record or one of its ready steps waits on that kind of human action), the human or next action, and Issue / Reproduce / Check. Expand the closed details for next actions, estimate rationale, PR history, dates and verification. Effort, from the remaining agent hours (owner time apart): 🟢 Small ≤1 h · 🟡 Medium ≤4 h · 🔴 Large ≤8 h · 🟣 Very large more; work still estimated in days: 🟢 Small ≤1 day · 🟡 Medium 2–3 days · 🔴 Large ≥4 days. Status and verification evidence describe progress; effort is an estimate of work still required. A `---` line ends every item.
