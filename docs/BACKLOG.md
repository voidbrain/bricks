# <a id="top"></a>bricks backlog

Current work ledger, reviewed 2 December 2026 against main `541f0c0` ([log](archive/reconciliation-2026.md); PRs #32–#66 green; 0.8.0 published with the rotated column charts (F-019, closed here) on top of the nice-tick axes (B-003, 0.7.1) and the image-choice surface (F-013, closed); F-010 full audit with enforcement on (#57); F-011 first reviews (#58); F-012 licence gate (#59); F-015 closed (#61)) Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 92.5 h agent + 0.25 h owner across 55 open steps of 18 features and 8 other records. 12.75 h of actual effort recorded on 12 steps. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

### <a id="b-009"></a>[🐞 B-009](#top)

**bx-data-table's scroll region cannot take keyboard focus (axe scrollable-region-focusable, 0.14.0)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-009-T01 — bx-data-table: the scroll region takes keyboard focus (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-07 adopting 0.14.0 in 𖣂 NERV (NERV#1217): on NERV's Summary at 390 px, axe reports scrollable-region-focusable on `bx-data-table > .scroll`. The wrapper scrolls sideways when the table is wider than its box but is not focusable, and in 0.14.0 the table may hold no focusable cell, so a keyboard user cannot scroll it. With 0.13.0 the same NERV check passed. It blocks NERV's adoption of 0.14.0. |
| **Reproduce** | A `bx-data-table` wider than its box (390 px) with no sortable column or action cell: axe reports scrollable-region-focusable on `.scroll`. |
| **Check** | `B-009-T01`: a failing test first; the `.scroll` wrapper is a labelled, focusable region; axe clean in every theme; released as 0.14.1. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-009-t01"></a>B-009-T01 — bx-data-table: the scroll region takes keyboard focus | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | library | [PR #156](https://github.com/voidbrain/bricks/pull/156) |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-009.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-009-T01: [PR #156](https://github.com/voidbrain/bricks/pull/156). bricks#156; NERV#1217 CI job 146504311506 |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="f-006"></a>[✨ F-006](#top)

**NERV adoption: what bricks ships for NERV**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟣 Very large | 19.5 h | — | [F-029-T06](#f-029-t06) | 🤖 | — | — |

💻 **→** Next: F-006-T03 — Migration note for NERV and the release that carries it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV is the first consumer: its genUI surfaces (F-002 ported them) and its Angular dashboard migration (NERV F-130). This record owns only bricks' side: the pieces NERV needs, released with a migration note. The switch itself is NERV's own record. |
| **Reproduce** | NERV renders its own surfaces (web/src/status-card.ts) and dashboard palette. |
| **Check** | An inventory of what NERV uses (tokens, palette combinations, components, surfaces) against bricks; the gaps NERV needs first planned as component steps; NERV's theme variants (light mode, five accents) available if the inventory confirms them; a migration note (token map, `rejected` instead of the global rejection log, fallback text inputs) in a released version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-006-t03"></a>F-006-T03 — Migration note for NERV and the release that carries it | 2 h | 0 h | 2 h | Implemented; verification pending | — | — | adoption | [PR #192](https://github.com/voidbrain/bricks/pull/192) |
| 🟡 Medium | <a id="f-006-t09"></a>F-006-T09 — Chat element: bx-chat inline, and a floating button that opens it as a popover | 3.5 h | 0 h | 3.5 h | Planned | — | — | adoption | [PR #94](https://github.com/voidbrain/bricks/pull/94) recorded |
| 🟡 Medium | <a id="f-006-t10"></a>F-006-T10 — bx-file-tree: a folder tree with lazy folders | 2 h | 0 h | 2 h | Implemented; verification pending | — | — | adoption | [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #197](https://github.com/voidbrain/bricks/pull/197) |
| 🟡 Medium | <a id="f-006-t11"></a>F-006-T11 — bx-code-view: highlighted code and diffs, editable on request | 3 h | 0 h | 3 h | Planned | — | — | adoption | [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded |
| 🟡 Medium | <a id="f-006-t12"></a>F-006-T12 — bx-git-graph: commits in lanes with branch chips | 3 h | 0 h | 3 h | Planned | — | — | adoption | [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded |
| 🟢 Small | <a id="f-006-t13"></a>F-006-T13 — bx-button takes aria-expanded and aria-controls for buttons that show or hide a panel | 1 h | 0 h | 1 h | Implemented; verification pending | — | — | adoption | [PR #195](https://github.com/voidbrain/bricks/pull/195) |
| 🟢 Small | <a id="f-006-t16"></a>F-006-T16 — bx-data-table: an icon cell in the first column opens the row panel | — | 0 h | 1 h | Implemented; verification pending | — | — | library | [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #193](https://github.com/voidbrain/bricks/pull/193) |
| 🟢 Small | <a id="f-006-t17"></a>F-006-T17 — Icons for each step category | — | 0 h | 0 h | Implemented; verification pending | — | [F-006-T18](#f-006-t18) | library | [PR #171](https://github.com/voidbrain/bricks/pull/171); [PR #174](https://github.com/voidbrain/bricks/pull/174) |
| 🟡 Medium | <a id="f-006-t19"></a>F-006-T19 — bx-card fill: the card takes its parent's height and its body scrolls or hands the height to one child | — | 0 h | 2 h | Planned | — | — | library | [PR #188](https://github.com/voidbrain/bricks/pull/188) |
| 🟢 Small | <a id="f-006-t20"></a>F-006-T20 — bx-combobox: an option is active as soon as the list opens | — | 0 h | 1 h | Planned | — | — | library | [PR #188](https://github.com/voidbrain/bricks/pull/188) |
| 🟢 Small | <a id="f-006-t18"></a>F-006-T18 — bx-step-card shows a step's category icon | 1 h | 0 h | 1 h | Planned | [F-006-T17](#f-006-t17) | [F-029-T06](#f-029-t06) | library | [PR #180](https://github.com/voidbrain/bricks/pull/180) |
| 🟣 Very large | **Total** | 39.5 h (16 of 20 steps) | 0 h (0 of 20 steps recorded) | 19.5 h | 9 of 20 completed | | | | |

<details><summary>Done steps (9)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-006-t01"></a>F-006-T01 — Inventory NERV's UI against bricks | 2 h | 0 h | Completed | [PR #13](https://github.com/voidbrain/bricks/pull/13) NERV UI inventory against bricks 0.3.0, recorded in F-006 (feeds nerv:F-130) |
| — | <a id="f-006-t02"></a>F-006-T02 — Eva light mode and the five accents as theme variants | 5 h | 0 h | Completed | [PR #20](https://github.com/voidbrain/bricks/pull/20) theme simple, data-bx-mode and data-bx-accent (20 combinations), catalogue switcher |
| — | <a id="f-006-t04"></a>F-006-T04 — Card header and stat tile | 2.5 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #16](https://github.com/voidbrain/bricks/pull/16) bx-card header (heading, meta slot, eva bar and glow tokens) and bx-stat |
| — | <a id="f-006-t05"></a>F-006-T05 — Compact button, outlined badge, meter, disclosure, inline alert, sr-only and phone columns | 3 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #17](https://github.com/voidbrain/bricks/pull/17) compact button, outlined/dashed badge, meter, disclosure, inline alert, bx-sr-only, bx-columns-phone |
| — | <a id="f-006-t06"></a>F-006-T06 — Timeline and avatar with stack | 2 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #18](https://github.com/voidbrain/bricks/pull/18) bx-timeline, bx-timeline-item, bx-avatar, bx-avatar-stack |
| — | <a id="f-006-t07"></a>F-006-T07 — Message log, composer and listbox menu | 2 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #19](https://github.com/voidbrain/bricks/pull/19) bx-message-log, bx-message, bx-composer, bx-listbox (slash-command combobox) |
| — | <a id="f-006-t08"></a>F-006-T08 — Brand and series colour tokens | 1 h | 0 h | Completed | [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #21](https://github.com/voidbrain/bricks/pull/21) --bx-brand-&#42; and --bx-series-&#42; semantic tokens |
| — | <a id="f-006-t14"></a>F-006-T14 — Icon buttons and icon toggles with a name on hover, and the Workshop toolbar icons | 2.5 h | 0 h | Completed | [PR #125](https://github.com/voidbrain/bricks/pull/125) failing tests first (8fc84b8), then bx-icon-button and the Workshop icons |
| — | <a id="f-006-t15"></a>F-006-T15 — bx-data-table: header hints, icon and mark cells, link and action cells, a row panel in place | 4 h | 0 h | Completed | [PR #146](https://github.com/voidbrain/bricks/pull/146) implemented |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #13](https://github.com/voidbrain/bricks/pull/13) NERV UI inventory against bricks 0.3.0, recorded in F-006 (feeds nerv:F-130) · F-006-T02: [PR #20](https://github.com/voidbrain/bricks/pull/20) theme simple, data-bx-mode and data-bx-accent (20 combinations), catalogue switcher · F-006-T03: [PR #192](https://github.com/voidbrain/bricks/pull/192) · F-006-T04: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #16](https://github.com/voidbrain/bricks/pull/16) bx-card header (heading, meta slot, eva bar and glow tokens) and bx-stat · F-006-T05: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #17](https://github.com/voidbrain/bricks/pull/17) compact button, outlined/dashed badge, meter, disclosure, inline alert, bx-sr-only, bx-columns-phone · F-006-T06: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #18](https://github.com/voidbrain/bricks/pull/18) bx-timeline, bx-timeline-item, bx-avatar, bx-avatar-stack · F-006-T07: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #19](https://github.com/voidbrain/bricks/pull/19) bx-message-log, bx-message, bx-composer, bx-listbox (slash-command combobox) · F-006-T08: [PR #14](https://github.com/voidbrain/bricks/pull/14) plan addition; [PR #21](https://github.com/voidbrain/bricks/pull/21) --bx-brand-&#42; and --bx-series-&#42; semantic tokens · F-006-T09: [PR #94](https://github.com/voidbrain/bricks/pull/94) recorded · F-006-T10: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded; [PR #197](https://github.com/voidbrain/bricks/pull/197) · F-006-T11: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded · F-006-T12: [PR #95](https://github.com/voidbrain/bricks/pull/95) recorded · F-006-T13: [PR #195](https://github.com/voidbrain/bricks/pull/195) · F-006-T14: [PR #125](https://github.com/voidbrain/bricks/pull/125) failing tests first (8fc84b8), then bx-icon-button and the Workshop icons · F-006-T15: [PR #146](https://github.com/voidbrain/bricks/pull/146) implemented · F-006-T16: [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #193](https://github.com/voidbrain/bricks/pull/193) · F-006-T17: [PR #171](https://github.com/voidbrain/bricks/pull/171); [PR #174](https://github.com/voidbrain/bricks/pull/174) · F-006-T18: [PR #180](https://github.com/voidbrain/bricks/pull/180) · F-006-T19: [PR #188](https://github.com/voidbrain/bricks/pull/188) · F-006-T20: [PR #188](https://github.com/voidbrain/bricks/pull/188). F-006-T01 inventory (2026-11-26); [#13](https://github.com/voidbrain/bricks/pull/13); [#16](https://github.com/voidbrain/bricks/pull/16); [#17](https://github.com/voidbrain/bricks/pull/17); [#18](https://github.com/voidbrain/bricks/pull/18); [#19](https://github.com/voidbrain/bricks/pull/19); [#20](https://github.com/voidbrain/bricks/pull/20); [#21](https://github.com/voidbrain/bricks/pull/21); [#108](https://github.com/voidbrain/bricks/pull/108); [#110](https://github.com/voidbrain/bricks/pull/110); [#111](https://github.com/voidbrain/bricks/pull/111); [#125](https://github.com/voidbrain/bricks/pull/125); [#137](https://github.com/voidbrain/bricks/pull/137); [#180](https://github.com/voidbrain/bricks/pull/180) |
| Opened | 2026-11-25 |
| Verification | Browser/accessibility · 2026-11-27 · F-006-T01 (#13), F-006-T02 (#20 CI 45788369718) and F-006-T04–T08 (#16–#19, #21 CI 45789916167) passed CI and catalogue browser suite, released in 0.4.0 (#25); Documentation · Pending (F-006-T03 migration note) |
| Reviewed | 2026-11-27 |

</details>

---
### <a id="f-029"></a>[✨ F-029](#top)

**bx-gantt v2 (readable dates, navigation, compact rows, a Day view, area colours, dragging) and bx-calendar cards**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟣 Very large | 24 h agent + 0.25 h owner | [F-006-T18](#f-006-t18) | — | 🤖 | — | — |

💻 **→** Next: F-029-T01 — bx-gantt: readable dates, sticky header and left column, navigation in week and month (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-07 on NERV's Timeline (𖣂 NERV:F-170-T02, screenshot): the date ticks show raw YYYY-MM-DD and scroll away; week and month views cannot move; the left column spends its width on full titles while bars repeat the ids; every item starts at 00:00 and there is no Day view; area groups ignore the area colours and patterns the work graph defines; bars cannot be dragged. |
| **Reproduce** | NERV Workshop → Steps → Timeline, or the catalogue's Gantt demo. |
| **Check** | `F-029-T01` to `T05` each with unit tests, a Playwright check and axe in every theme; `F-029-T07` is your OK and `F-029-T06` releases 0.18.0 for 𖣂 NERV:F-170-T11. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-029-t01"></a>F-029-T01 — bx-gantt: readable dates, sticky header and left column, navigation in week and month | 3 h | 0 h | 3 h | Planned | — | [F-029-T02](#f-029-t02), [F-029-T03](#f-029-t03), [F-029-T07](#f-029-t07) | library | 🤖 | [PR #157](https://github.com/voidbrain/bricks/pull/157) |
| 🟡 Medium | <a id="f-029-t08"></a>F-029-T08 — bx-calendar: items as cards, more on click | 2.5 h | 0 h | 2.5 h | Planned | — | [F-029-T07](#f-029-t07), [F-029-T10](#f-029-t10), [F-029-T11](#f-029-t11) | library | 🤖 | [PR #158](https://github.com/voidbrain/bricks/pull/158) |
| 🟡 Medium | <a id="f-029-t09"></a>F-029-T09 — bx-gantt: a collapsed group shows its end as a marker | 1.5 h | 0 h | 1.5 h | Planned | — | — | library | 🤖 | [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded |
| 🟡 Medium | <a id="f-029-t02"></a>F-029-T02 — bx-gantt: compact rows, a placeholder in each bar, details on hover and click | 3 h | 0 h | 3 h | Planned | [F-029-T01](#f-029-t01) | [F-029-T04](#f-029-t04), [F-029-T05](#f-029-t05), [F-029-T07](#f-029-t07) | library | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-029-t03"></a>F-029-T03 — bx-gantt: a Day view with hours | 2.5 h | 0 h | 2.5 h | Planned | [F-029-T01](#f-029-t01) | [F-029-T07](#f-029-t07) | library | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-029-t04"></a>F-029-T04 — bx-gantt: area colours and patterns like the work graph | 2 h | 0 h | 2 h | Planned | [F-029-T02](#f-029-t02) | [F-029-T07](#f-029-t07) | library | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-029-t05"></a>F-029-T05 — bx-gantt: drag a bar or a group row, with a draft the consumer confirms | 4 h | 0 h | 4 h | Planned | [F-029-T02](#f-029-t02) | [F-029-T07](#f-029-t07) | library | ⏳ 🤖 | [PR #161](https://github.com/voidbrain/bricks/pull/161) |
| 🟢 Small | <a id="f-029-t07"></a>F-029-T07 — Owner: approve the 0.20.0 release and its npm publish | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | [F-029-T01](#f-029-t01), [F-029-T02](#f-029-t02), [F-029-T03](#f-029-t03), [F-029-T04](#f-029-t04), [F-029-T05](#f-029-t05), [F-029-T08](#f-029-t08) | [F-029-T06](#f-029-t06) | library | ⏳ 🤔 | [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release |
| 🟢 Small | <a id="f-029-t06"></a>F-029-T06 — Release 0.20.0 with the Gantt changes | 0.5 h | 0 h | 0.5 h | Planned | [F-006-T18](#f-006-t18), [F-029-T07](#f-029-t07) | — | library | ⏳ 🤖 | [PR #166](https://github.com/voidbrain/bricks/pull/166); [PR #181](https://github.com/voidbrain/bricks/pull/181); [PR #198](https://github.com/voidbrain/bricks/pull/198); [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release |
| 🟡 Medium | <a id="f-029-t10"></a>F-029-T10 — bx-calendar: a night's free hours as a slot to fill | 2 h | 0 h | 2 h | Planned | [F-029-T08](#f-029-t08) | — | library | ⏳ 🤖 | [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded |
| 🟡 Medium | <a id="f-029-t11"></a>F-029-T11 — bx-calendar: items at their start time, and a night that runs into the next morning | 3 h | 0 h | 3 h | Planned | [F-029-T08](#f-029-t08) | — | library | ⏳ 🤖 | [PR #206](https://github.com/voidbrain/bricks/pull/206) recorded |
| 🟣 Very large | **Total** | 24 h | 0 h (0 of 11 steps recorded) | 24 h agent + 0.25 h owner | 0 of 11 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-029.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-029-T01: [PR #157](https://github.com/voidbrain/bricks/pull/157) · F-029-T05: [PR #161](https://github.com/voidbrain/bricks/pull/161) · F-029-T06: [PR #166](https://github.com/voidbrain/bricks/pull/166); [PR #181](https://github.com/voidbrain/bricks/pull/181); [PR #198](https://github.com/voidbrain/bricks/pull/198); [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release · F-029-T07: [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release · F-029-T08: [PR #158](https://github.com/voidbrain/bricks/pull/158) · F-029-T09: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded · F-029-T10: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded · F-029-T11: [PR #206](https://github.com/voidbrain/bricks/pull/206) recorded. Owner feedback 2026-12-07 (NERV Timeline screenshot); [#177](https://github.com/voidbrain/bricks/pull/177) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="b-010"></a>[🐞 B-010](#top)

**bx-calendar: a session's accessible name leaves out its items, and its words are English only**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-010-T01 — bx-calendar: a session's name holds what it shows, and its words can be translated (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-07 building 𖣂 NERV:F-170-T03: axe reports label-content-name-mismatch on `.bx-cal-session`, because its aria-label is the label, the date and an English move instruction, while the items it shows are not in it. The weekday names and that instruction are English only, with no input to translate them, so NERV's Italian page shows "Mon … Sun". NERV puts the items into the label to stay axe clean. |
| **Reproduce** | A `bx-calendar` session with items: axe reports label-content-name-mismatch; any page language shows English weekdays. |
| **Check** | `B-010-T01`: a failing test first; the name holds the visible label and items (the instruction as a description); translatable weekday names and instruction; axe clean in every theme; released in the next patch. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-010-t01"></a>B-010-T01 — bx-calendar: a session's name holds what it shows, and its words can be translated | 1 h | 0 h | 1 h | Implemented; verification pending | library | [PR #190](https://github.com/voidbrain/bricks/pull/190) |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-010.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-010-T01: [PR #190](https://github.com/voidbrain/bricks/pull/190). Pending |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="b-011"></a>[🐞 B-011](#top)

**bx-data-table: header hints escape the scroll box and widen the page**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-011-T01 — bx-data-table: the scroll box holds the header hints (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-08 building 𖣂 NERV:F-166-T14: a column hint is sr-only text (position absolute) inside its th, and `.scroll` is not positioned, so the hints of columns past the box are placed against the host and the page grows wider than the screen (NERV Summary at 390 px). NERV works around it with `::ng-deep .scroll { position: relative }`. |
| **Reproduce** | A `bx-data-table` with hints on more columns than fit at 390 px: `document.documentElement.scrollWidth` exceeds the window. |
| **Check** | `B-011-T01`: a failing test first (an e2e at 390 px with hinted columns keeps the page within the window); the scroll box holds the hints; released in the next patch. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-011-t01"></a>B-011-T01 — bx-data-table: the scroll box holds the header hints | — | 0 h | 0.5 h | Implemented; verification pending | library | [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #191](https://github.com/voidbrain/bricks/pull/191) |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-011.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-011-T01: [PR #169](https://github.com/voidbrain/bricks/pull/169); [PR #191](https://github.com/voidbrain/bricks/pull/191). Pending |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---
### <a id="b-013"></a>[🐞 B-013](#top)

**bx-batch-band: its button's name does not contain its visible text (axe label-content-name-mismatch)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-013-T01 — bx-batch-band: its button's name contains its visible text (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-09 by NERV F-181-T03 (the batch river page): axe's `label-content-name-mismatch` (WCAG 2.5.3 Label in Name) fails on every `bx-batch-band` button. The button's `aria-label` joins the parts with commas ("Q1·1, Queue 1, running, 0/10 done, 10 h left") while its text runs the parts together with no separator ("Q1·1Queue 1running0/10 done10 h left"), so the visible text is not part of the name. The catalogue's axe runs use the tags wcag2a, wcag2aa, wcag22aa (and best-practice), which leave out this wcag21a rule, so Bricks' own suite never ran it. |
| **Reproduce** | NERV `test/workshop-river.browser.mjs`: axe on the river reports `label-content-name-mismatch` on `bx-batch-band > .bx-bb`; or in the catalogue, axe with the `wcag21a` tag on `[data-testid="river"]`. |
| **Check** | `B-013-T01`: the band's name contains its visible text (no `aria-label` that differs from the content, or separators in the content); the catalogue's band and river axe runs include `wcag21a`; tests committed failing first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-013-t01"></a>B-013-T01 — bx-batch-band: its button's name contains its visible text | — | 0 h | 1 h | Planned | library | [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-013.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-013-T01: [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded. Pending; [#200](https://github.com/voidbrain/bricks/pull/200) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="b-014"></a>[🐞 B-014](#top)

**bx-river on a phone: a queue name with a space makes the tab's aria-controls invalid**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-014-T01 — bx-river on a phone: valid tab ids for any queue name (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-09 by NERV F-181-T03: below 480 px bx-river shows one queue at a time with bx-tabs, using the queue name as the tab id. bx-tabs builds the tab and panel ids from it (`bx-tabs-0-tab-Queue 1`), so a name with a space gives an `aria-controls` of two id references, one missing: axe `aria-valid-attr-value` (critical). The catalogue's river uses "Queue A" too, but its 390 px test runs no axe. |
| **Reproduce** | NERV `test/workshop-river.browser.mjs` at 390 px: axe reports `aria-valid-attr-value` on `#bx-tabs-0-tab-Queue\ 1`; or the catalogue's river at 390 px with axe. |
| **Check** | `B-014-T01`: tab and panel ids are valid whatever the tab id holds (bx-tabs, or bx-river passing an index); the 390 px river test runs axe; a test that fails first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-014-t01"></a>B-014-T01 — bx-river on a phone: valid tab ids for any queue name | — | 0 h | 1 h | Planned | library | [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-014.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-014-T01: [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded. Pending; [#200](https://github.com/voidbrain/bricks/pull/200) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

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
### <a id="f-004"></a>[✨ F-004](#top)

**Publish the package on npm with trusted publishing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | `@voidbrain/bricks` is built (dist/bricks) but not published, so no project can install it. Owner decision 2026-11-25: the public npm registry (not GitHub Packages), with npm trusted publishing (GitHub Actions OIDC, no stored npm token). The owner sets up the npm side; the agent writes the release workflow and checks the first publish. |
| **Reproduce** | `npm view @voidbrain/bricks` finds nothing. |
| **Check** | The owner has an npm account and the npm organisation `voidbrain`; trusted publishing is enabled for voidbrain/bricks and the release workflow; a `v*` tag on main publishes with provenance and no npm token in the repository; 0.1.0 installs in a clean Angular 22 project and its entry points and CSS resolve. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| 🟢 Small | **Total** | 4.25 h | 0.25 h (1 of 7 steps recorded) | 0 h | 7 of 7 completed | | |

<details><summary>Done steps (7)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-004-t01"></a>F-004-T01 — Registry decision: public npm with trusted publishing | 0 h | 0 h | Completed | [PR #1](https://github.com/voidbrain/bricks/pull/1) registry decision recorded |
| 🟢 Small | <a id="f-004-t02"></a>F-004-T02 — 🧑‍🔧 Owner creates or confirms the npm account | 0 h | 0 h | Verified | — |
| 🟢 Small | <a id="f-004-t03"></a>F-004-T03 — 🧑‍🔧 Owner creates the npm organisation voidbrain | 0 h | 0 h | Verified | — |
| — | <a id="f-004-t04"></a>F-004-T04 — Release workflow with npm trusted publishing | 3 h | 0 h | Completed | [PR #6](https://github.com/voidbrain/bricks/pull/6) release.yml; [PR #11](https://github.com/voidbrain/bricks/pull/11) publish without token fallback, pinned npm |
| 🟢 Small | <a id="f-004-t05"></a>F-004-T05 — Owner enables trusted publishing for voidbrain/bricks | 0 h | 0 h | Verified | — |
| — | <a id="f-004-t06"></a>F-004-T06 — First trusted publish (0.3.0) and an install check | 1 h | 0.25 h (stated) | Completed | [PR #123](https://github.com/voidbrain/bricks/pull/123) done |
| — | <a id="f-004-t07"></a>F-004-T07 — AGENTS.md says the package is published | 0.25 h | 0 h | Completed | [PR #123](https://github.com/voidbrain/bricks/pull/123) recorded; [PR #141](https://github.com/voidbrain/bricks/pull/141) implemented |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-004.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-004-T01: [PR #1](https://github.com/voidbrain/bricks/pull/1) registry decision recorded · F-004-T04: [PR #6](https://github.com/voidbrain/bricks/pull/6) release.yml; [PR #11](https://github.com/voidbrain/bricks/pull/11) publish without token fallback, pinned npm · F-004-T06: [PR #123](https://github.com/voidbrain/bricks/pull/123) done · F-004-T07: [PR #123](https://github.com/voidbrain/bricks/pull/123) recorded; [PR #141](https://github.com/voidbrain/bricks/pull/141) implemented. [#1](https://github.com/voidbrain/bricks/pull/1), [#2](https://github.com/voidbrain/bricks/pull/2) (npm organisation created), [#3](https://github.com/voidbrain/bricks/pull/3) (owner steps marked, status Open); [#6](https://github.com/voidbrain/bricks/pull/6), [#11](https://github.com/voidbrain/bricks/pull/11) (publish without token fallback); [#22](https://github.com/voidbrain/bricks/pull/22); [#25](https://github.com/voidbrain/bricks/pull/25) (0.4.0 release, CI 45839961832 and release run 45840855018 green); [#123](https://github.com/voidbrain/bricks/pull/123) |
| Opened | 2026-11-25 |
| Verification | Unit/integration · 2026-11-27 · F-004-T04 and F-004-T05 verified by trusted-publishing releases v0.3.0 (run 45722880536) and v0.4.0 (run 45840855018); F-004-T01 visual check and F-004-T06 scratch Angular 22 install · Pending |
| Reviewed | 2026-11-27 |

</details>

---
### <a id="f-032"></a>[✨ F-032](#top)

**One draft bar for pending changes: Commit, Drop, Re-apply and PR status**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-032-T01 — bx-draft-bar: one Commit, Drop, Re-apply and PR-status bar for pending changes (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-07: NERV F-184-T07 (NERV#1250) merged NERV's three commit bars into one `nerv-draft-bar` in NERV. The owner rule is Bricks first: UI components start in bricks. |
| **Reproduce** | NERV `web/src/draft-bar.ts`; bricks has no draft or commit bar. |
| **Check** | `F-032-T01`: bx-draft-bar with its states, catalogue entry, browser and axe test, minor release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-032-t01"></a>F-032-T01 — bx-draft-bar: one Commit, Drop, Re-apply and PR-status bar for pending changes | 2 h | 0 h | 0 h | Implemented; verification pending | one-version | [PR #168](https://github.com/voidbrain/bricks/pull/168); [PR #170](https://github.com/voidbrain/bricks/pull/170) |
| 🟢 Small | **Total** | 2 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-032.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-032-T01: [PR #168](https://github.com/voidbrain/bricks/pull/168); [PR #170](https://github.com/voidbrain/bricks/pull/170). [#165](https://github.com/voidbrain/bricks/pull/165) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="f-030"></a>[✨ F-030](#top)

**bx-menu: a menu popup for a button or a point, for card menus**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-030-T01 — bx-menu: a menu popup at an anchor or a point (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-07, from 𖣂 NERV:F-164-T04: the Workshop card needs a context menu (⋯ button, right-click, long press, Menu key and Shift+F10, as `bx-work-graph` already emits `menuRequest`), and Bricks has no menu popup to show one. |
| **Reproduce** | The catalogue has no menu component; `bx-work-graph`'s `menuRequest` has nothing to open. |
| **Check** | `F-030-T01`: `bx-menu` opens at an anchor element or a point, items as `role="menu"` / `menuitem`, arrow keys, Home/End, Enter, Escape and outside click close it and return focus; unit tests, a Playwright check and axe in every theme; shipped in the next release for 𖣂 NERV:F-164-T96. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-030-t01"></a>F-030-T01 — bx-menu: a menu popup at an anchor or a point | — | 0 h | 2.5 h | Implemented; verification pending | [PR #160](https://github.com/voidbrain/bricks/pull/160); [PR #196](https://github.com/voidbrain/bricks/pull/196) |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-030.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-030-T01: [PR #160](https://github.com/voidbrain/bricks/pull/160); [PR #196](https://github.com/voidbrain/bricks/pull/196). [#160](https://github.com/voidbrain/bricks/pull/160) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="f-034"></a>[✨ F-034](#top)

**bx-calendar: days off and holidays, and the month view as small day squares**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h | `nerv:F-186-T01` | — | 🤖 | — | — |

💻 **→** Next: F-034-T01 — bx-calendar: days off and holidays, and the month view as small day squares (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-08 in NERV chat: "should also mark day slot not available, already planned? should see formatted dates / names of week in week view, month view small squares? chrismas, weekends, etc?" bx-calendar has no way to mark a day as off or a holiday, and NERV needs it for its availability (NERV F-186). |
| **Reproduce** | Catalogue, bx-calendar: no input marks a day off or a holiday; the week view and the month view as they are today. |
| **Check** | `F-034-T01`: bx-calendar takes days off and holidays (marked with an icon and words, not colour alone), its month view (weekday names in the page's language are B-010) draws each day as a small square with its marks; catalogue entry, unit and browser tests, axe in every theme; shipped in a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-034-t01"></a>F-034-T01 — bx-calendar: days off and holidays, and the month view as small day squares | — | 0 h | 3 h | Implemented; verification pending | `nerv:F-186-T01` | — | one-version | [PR #175](https://github.com/voidbrain/bricks/pull/175); [PR #187](https://github.com/voidbrain/bricks/pull/187) |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-034.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-034-T01: [PR #175](https://github.com/voidbrain/bricks/pull/175); [PR #187](https://github.com/voidbrain/bricks/pull/187). Pending |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---
### <a id="f-035"></a>[✨ F-035](#top)

**A search popover: results by kind, field and project toggles**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-035-T01 — bx-search-popover: results by kind under a search box, field and project toggles (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-07, owner in NERV chat (NERV F-169-T14): NERV's Workshop search should open a popover with one row per kind (records, steps, areas, ideas), each result opening its page, field toggles and project icon toggles inside. Bricks has a combobox with one flat list, no grouped results and no toggles. Bricks first: it is built here, then NERV F-169-T14 wires its data. |
| **Reproduce** | The catalogue has no search popover; `bx-combobox` lists one flat set of options. |
| **Check** | `F-035-T01` with a catalogue entry, unit and browser tests, axe in every theme; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-035-t01"></a>F-035-T01 — bx-search-popover: results by kind under a search box, field and project toggles | 3 h | 0 h | 3 h | Implemented; verification pending | library | [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #185](https://github.com/voidbrain/bricks/pull/185) |
| 🟡 Medium | **Total** | 3 h | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-035.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-035-T01: [PR #177](https://github.com/voidbrain/bricks/pull/177) recorded; [PR #185](https://github.com/voidbrain/bricks/pull/185). Pending; [#177](https://github.com/voidbrain/bricks/pull/177) |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---
### <a id="f-036"></a>[✨ F-036](#top)

**The surface contract as a framework-free entry point**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-036-T01 — A framework-free surface contract entry point: schemas, validation and answer checks (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09, found starting 𖣂 NERV F-004-T11 (Queue A): NERV's shared/surface.ts is read by the backend (plain TypeScript, no framework imports) and the web. It must register the five input surfaces with bricks' schemas and check an answer on the owner's route, but `projects/bricks/surfaces/surface.ts` (framework-free itself) is published only inside `@voidbrain/bricks/surfaces`, whose bundle imports Angular; the answer builders and the `SurfaceAnswer` type live in the Angular card files. NERV would have to copy the schemas, and they would drift. |
| **Reproduce** | `head -3 node_modules/@voidbrain/bricks/fesm2022/voidbrain-bricks-surfaces.mjs` in NERV: the first import is `@angular/core`. |
| **Check** | `F-036-T01`: a secondary entry point with no Angular import (the contract: component ids, schemas, `validateSurfaceResult`, the answer types and an answer validator), re-exported unchanged from `@voidbrain/bricks/surfaces`; a test that the entry's bundle imports no framework; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-036-t01"></a>F-036-T01 — A framework-free surface contract entry point: schemas, validation and answer checks | 2 h | 0 h | 2 h | Planned | library | [PR #184](https://github.com/voidbrain/bricks/pull/184) recorded |
| 🟡 Medium | **Total** | 2 h | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-036.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-036-T01: [PR #184](https://github.com/voidbrain/bricks/pull/184) recorded. Recorded in [#184](https://github.com/voidbrain/bricks/pull/184) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-033"></a>[✨ F-033](#top)

**The batch river: bx-batch-band and bx-river**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 6.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-033-T01 — bx-batch-band: one batch as a band, and as a strip of genes zoomed out (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-08: the owner chose layout A, the vertical river, for NERV's batch river page (NERV F-181-T04; NERV `docs/design/batch-river.md`). It needs two components Bricks does not have. Bricks first: they are built here, then NERV F-181-T03 uses them. |
| **Reproduce** | NERV `docs/design/batch-river.md`, "Bricks components needed": bricks has no batch band and no river. |
| **Check** | `F-033-T01` bx-batch-band and `F-033-T02` bx-river, each with a catalogue entry, unit and browser tests, axe in every theme; a minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-033-t01"></a>F-033-T01 — bx-batch-band: one batch as a band, and as a strip of genes zoomed out | — | 0 h | 2.5 h | Implemented; verification pending | — | [F-033-T02](#f-033-t02) | one-version | [PR #172](https://github.com/voidbrain/bricks/pull/172); [PR #176](https://github.com/voidbrain/bricks/pull/176) |
| 🟡 Medium | <a id="f-033-t02"></a>F-033-T02 — bx-river: the zones, the now line, queue columns, future lanes and the blocker band | — | 0 h | 3.5 h | Implemented; verification pending | [F-033-T01](#f-033-t01) | [F-033-T04](#f-033-t04) | one-version | [PR #172](https://github.com/voidbrain/bricks/pull/172) recorded in; [PR #178](https://github.com/voidbrain/bricks/pull/178) |
| 🟢 Small | <a id="f-033-t04"></a>F-033-T04 — bx-river passes the band words to its bx-batch-band | — | 0 h | 0.5 h | Planned | [F-033-T02](#f-033-t02) | — | one-version | [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded |
| 🔴 Large | **Total** | 3.5 h (1 of 4 steps) | 0 h (0 of 4 steps recorded) | 6.5 h | 1 of 4 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-033-t03"></a>F-033-T03 — bx-river: day lines in the future zone, night bands with free slots, owner marks, and time zoom | 3.5 h | 0 h | Completed | [PR #182](https://github.com/voidbrain/bricks/pull/182); [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6; [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #203](https://github.com/voidbrain/bricks/pull/203) closed after the 0.19.0 release |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-033.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-033-T01: [PR #172](https://github.com/voidbrain/bricks/pull/172); [PR #176](https://github.com/voidbrain/bricks/pull/176) · F-033-T02: [PR #172](https://github.com/voidbrain/bricks/pull/172) recorded in; [PR #178](https://github.com/voidbrain/bricks/pull/178) · F-033-T03: [PR #182](https://github.com/voidbrain/bricks/pull/182); [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6; [PR #201](https://github.com/voidbrain/bricks/pull/201) 0.19.0 release; [PR #203](https://github.com/voidbrain/bricks/pull/203) closed after the 0.19.0 release · F-033-T04: [PR #200](https://github.com/voidbrain/bricks/pull/200) batch 6, recorded. Pending; [#176](https://github.com/voidbrain/bricks/pull/176), [#200](https://github.com/voidbrain/bricks/pull/200) |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---
### <a id="f-003"></a>[✨ F-003](#top)

**Components, patterns and the live-view helper, on demand**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The approved structure names primitives (button, input, select, toggle, badge, tag), components (card, form field, list row, tabs, dialog, toast), patterns (status row, approval card, data table, filters, empty state), foundations (layout, icons) and a live-view helper (render once, update only changed values, keyed rows). Badge and card exist (F-002). The rest is added only on real demand: each step starts when a consuming project needs it and names that project. |
| **Reproduce** | The catalogue (`npm start`) shows the landed pieces in every theme; the data table and filter bar are in it since F-003-T06. |
| **Check** | Each added piece: tokens only, inputs and outputs only, unit tests, in the catalogue in every theme with axe passing, a style-guide line, and the consuming record that asked for it named in its step. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | **Total** | 35 h | 0 h (0 of 7 steps recorded) | 0 h | 7 of 7 completed | |

<details><summary>Done steps (7)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-003-t01"></a>F-003-T01 — Primitives: button, input, select, toggle, tag | 6 h | 0 h | Verified | [PR #7](https://github.com/voidbrain/bricks/pull/7) button, input, select, toggle and tag primitives (first consumer: NERV F-130 dashboard) |
| — | <a id="f-003-t02"></a>F-003-T02 — Components: form field, list row, tabs | 5 h | 0 h | Completed | [PR #47](https://github.com/voidbrain/bricks/pull/47) T02 |
| 🟢 Small | <a id="f-003-t03"></a>F-003-T03 — Live-view helper: render once, update changed values, keyed rows | 4 h | 0 h | Verified | [PR #9](https://github.com/voidbrain/bricks/pull/9) framework-free live-view helper and catalogue demo (demand: NERV B-145 non-Angular live views) |
| — | <a id="f-003-t04"></a>F-003-T04 — Dialog and toast | 5 h | 0 h | Completed | [PR #48](https://github.com/voidbrain/bricks/pull/48) T04 |
| — | <a id="f-003-t05"></a>F-003-T05 — Patterns: status row, approval card, empty state | 5 h | 0 h | Completed | [PR #50](https://github.com/voidbrain/bricks/pull/50) T05 |
| — | <a id="f-003-t06"></a>F-003-T06 — Patterns: data table and filters | 6 h | 0 h | Completed | [PR #52](https://github.com/voidbrain/bricks/pull/52) T06 |
| 🟢 Small | <a id="f-003-t07"></a>F-003-T07 — Foundations: layout and icons | 4 h | 0 h | Verified | [PR #8](https://github.com/voidbrain/bricks/pull/8) layout classes, breakpoints, safe-area tokens and the icon set |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-003.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-003-T01: [PR #7](https://github.com/voidbrain/bricks/pull/7) button, input, select, toggle and tag primitives (first consumer: NERV F-130 dashboard) · F-003-T02: [PR #47](https://github.com/voidbrain/bricks/pull/47) T02 · F-003-T03: [PR #9](https://github.com/voidbrain/bricks/pull/9) framework-free live-view helper and catalogue demo (demand: NERV B-145 non-Angular live views) · F-003-T04: [PR #48](https://github.com/voidbrain/bricks/pull/48) T04 · F-003-T05: [PR #50](https://github.com/voidbrain/bricks/pull/50) T05 · F-003-T06: [PR #52](https://github.com/voidbrain/bricks/pull/52) T06 · F-003-T07: [PR #8](https://github.com/voidbrain/bricks/pull/8) layout classes, breakpoints, safe-area tokens and the icon set. [#7](https://github.com/voidbrain/bricks/pull/7) (F-003-T01), [#8](https://github.com/voidbrain/bricks/pull/8) (F-003-T07), [#9](https://github.com/voidbrain/bricks/pull/9) (F-003-T03): tests and independent reviews 2026-11-25/26 moved verbatim to the [2026 evidence archive](archive/evidence-2026.md#f-003); T02: PR #47; T04: PR #48; T05: PR #50 (their failing-first test details moved verbatim to the archive); T06: [#52](https://github.com/voidbrain/bricks/pull/52) (merged; named by the 2026-12-02 audit); Test: `data-table.spec.ts`, `filter-bar.spec.ts`, F-003 tests in `e2e/catalogue.spec.ts` (`e76f6a2`, failing first) |
| Opened | 2026-11-25 |
| Verification | Unit/integration & Browser/accessibility · 2026-11-26 · F-003-T01 (#7), F-003-T07 (#8) and F-003-T03 (#9) verified on green CI (#22 green CI); F-003-T02 · 2026-12-01 local unit and browser checks passed, CI pending; F-003-T04 · 2026-12-01 local unit and browser checks passed, CI pending; F-003-T05 · 2026-12-02 local unit and browser checks passed, CI pending; F-003-T06 · 2026-12-02 local unit and browser checks passed, CI pending |
| Reviewed | 2026-12-02 |

</details>

---
### <a id="f-011"></a>[✨ F-011](#top)

**Turn on the dormant procedure settings and prove the maintenance workflow runs**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-011-T04 — Confirm the scheduled maintenance run (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The 2026-11-26 dormant-checks sweep (coordinator `docs/audits/2026-11-26-dormant-checks.md`, rows S1, S2, S3, S5, W1) found no periodic reviews (`reviews` unset), coverage regressions that only warn (`coverage.enforce` unset), work-usage measurement off, no `behaviour.runner`, and a daily maintenance workflow that had never run (the repository was created on 2026-11-25). |
| **Reproduce** | `.harness.json` on `main` `d94b3fc`: no `reviews`, no `coverage.enforce`, `workUsage.enabled: false`, `behaviour` `{times: 3}`; `gh run list --workflow maintenance.yml`: no runs. |
| **Check** | `.harness.json` sets `reviews` (token, architecture, skills at 30 days), `coverage.enforce: true`, `workUsage.enabled: true` and `behaviour.runner`; the first architecture review with its outside-landscape comparison is `docs/reviews/architecture/2026-11-26.md`; CI passes with enforcement on (or a real drop is fixed or recorded); a manual maintenance run passed (run 45798439293, 2026-11-26) and a scheduled one runs on 2026-11-27 (F-011-T04). First token and skills reviews: F-011-T03. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-011-t04"></a>F-011-T04 — Confirm the scheduled maintenance run | 0.25 h | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #194](https://github.com/voidbrain/bricks/pull/194) |
| 🟢 Small | **Total** | 2 h | 0 h (0 of 4 steps recorded) | 0.25 h | 3 of 4 completed | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-011-t01"></a>F-011-T01 — Reviews, coverage enforcement, work usage and behaviour runner settings | 0.25 h | 0 h | Completed | [PR #23](https://github.com/voidbrain/bricks/pull/23) settings on |
| — | <a id="f-011-t02"></a>F-011-T02 — First architecture review with outside-landscape comparison | 0.5 h | 0 h | Completed | [PR #23](https://github.com/voidbrain/bricks/pull/23) first architecture review |
| — | <a id="f-011-t03"></a>F-011-T03 — First token and skills reviews | 1 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-011.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-011-T01: [PR #23](https://github.com/voidbrain/bricks/pull/23) settings on · F-011-T02: [PR #23](https://github.com/voidbrain/bricks/pull/23) first architecture review · F-011-T04: [PR #194](https://github.com/voidbrain/bricks/pull/194). [#23](https://github.com/voidbrain/bricks/pull/23) (CI 45799175183 green); T03/T04: branch `feat/f-011-procedure-settings` (PR pending); [#58](https://github.com/voidbrain/bricks/pull/58) |
| Opened | 2026-11-26 |
| Verification | Unit/integration · 2026-12-02 · F-011-T01 and F-011-T02 verified in #23 CI 45799175183 (coverage enforced, architecture review current); manual maintenance run 45798439293 and 2026-11-26 schedule run 45878730658 green; F-011-T04 VERIFIED: schedule runs 2026-11-27, 2026-11-28, 2026-11-29, 2026-11-30 and 2026-12-02 all `success` (`gh run list --workflow maintenance.yml`, 2026-12-02); Pending: F-011-T03 (implemented on this branch, reviews dated 2026-12-02; verified once this PR's CI is green) |
| Reviewed | 2026-12-02 |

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
### <a id="f-038"></a>[✨ F-038](#top)

**Mono: a black, white and grey colour choice for simple (rounded) and eva (square), icons included**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-038-T01 — Mono as a colour choice for simple and eva: greys only, status and chart tones by shape, greyscale images (Planned).

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-09 in chat: "a new mono color / theme? monochromatic, black, white and shades. everything, icons too". Every theme today carries an accent (simple and eva: five accents; base and plain: blue) and coloured status fills and chart tones. Line icons already follow `currentColor`; colour still comes from accents, status fills, chart tones, emoji and images. |
| **Reproduce** | Apply any theme in the catalogue: the accent, the status fills and the chart tones are coloured. |
| **Check** | `F-038-T01`: `mono` is a colour choice beside the five accents (`data-bx-accent="mono"`) that both `simple` (6 px corners) and `eva` (square) take, in dark and light: every colour token black, white or a grey, status tones included; status and chart tones stay distinguishable by icon, word, weight or pattern, never by hue; images and emoji inside a mono root render in greys; WCAG AA in all four combinations (4.5:1 text, 3:1 UI); axe and the contrast checks in the browser suite; the catalogue switcher offers it; style guide and changelog updated. A minor release after the owner's OK. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-038-t01"></a>F-038-T01 — Mono as a colour choice for simple and eva: greys only, status and chart tones by shape, greyscale images | 3.5 h | 0 h | 3.5 h | Planned | library | [PR #204](https://github.com/voidbrain/bricks/pull/204) recorded; [PR #205](https://github.com/voidbrain/bricks/pull/205) mono as a colour |
| 🟡 Medium | **Total** | 3.5 h | 0 h (0 of 1 steps recorded) | 3.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-038.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-038-T01: [PR #204](https://github.com/voidbrain/bricks/pull/204) recorded; [PR #205](https://github.com/voidbrain/bricks/pull/205) mono as a colour. Recorded in [#204](https://github.com/voidbrain/bricks/pull/204) |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-017"></a>[✨ F-017](#top)

**Work graph component: cards in queue order, dependency lines, critical path**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 6.75 h | — | — | 🤖 | — | — |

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
| 🟡 Medium | <a id="f-017-t15"></a>F-017-T15 — bx-work-graph: lasso, Ctrl/Cmd-click and Shift-click selection | — | 0 h | 3 h | Implemented; verification pending | library | [PR #173](https://github.com/voidbrain/bricks/pull/173); [PR #179](https://github.com/voidbrain/bricks/pull/179) |
| 🟡 Medium | <a id="f-017-t16"></a>F-017-T16 — bx-work-graph and bx-step-card: queue mark with a runner icon; Matrix rows by lane | — | 0 h | 3 h | Planned | library | [PR #188](https://github.com/voidbrain/bricks/pull/188) |
| 🔴 Large | **Total** | 32.25 h (14 of 16 steps) | 3 h (2 of 16 steps recorded) | 6.75 h | 13 of 16 completed | | |

<details><summary>Done steps (13)</summary>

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

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-017.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-017-T01: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T02: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T03: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #42](https://github.com/voidbrain/bricks/pull/42); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T04: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #68](https://github.com/voidbrain/bricks/pull/68); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T05: [PR #37](https://github.com/voidbrain/bricks/pull/37) plan; [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T06: [PR #69](https://github.com/voidbrain/bricks/pull/69); [PR #70](https://github.com/voidbrain/bricks/pull/70) plan · F-017-T07: [PR #71](https://github.com/voidbrain/bricks/pull/71) plan; [PR #126](https://github.com/voidbrain/bricks/pull/126) failing tests first (8106956), then labels, nodeFocus, highlight, selectable/menu and focusNode · F-017-T08: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #92](https://github.com/voidbrain/bricks/pull/92) visible-lines rule; [PR #97](https://github.com/voidbrain/bricks/pull/97) line modes · F-017-T09: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #128](https://github.com/voidbrain/bricks/pull/128) failing tests first (1240cba), then the kept focus and the needs/waits roles · F-017-T10: [PR #85](https://github.com/voidbrain/bricks/pull/85) recorded; [PR #147](https://github.com/voidbrain/bricks/pull/147) implemented · F-017-T11: [PR #86](https://github.com/voidbrain/bricks/pull/86) recorded; [PR #132](https://github.com/voidbrain/bricks/pull/132) implemented · F-017-T12: [PR #89](https://github.com/voidbrain/bricks/pull/89) recorded; [PR #90](https://github.com/voidbrain/bricks/pull/90) band and skins recorded; [PR #144](https://github.com/voidbrain/bricks/pull/144) implemented · F-017-T13: [PR #93](https://github.com/voidbrain/bricks/pull/93) recorded; [PR #131](https://github.com/voidbrain/bricks/pull/131) implemented · F-017-T14: [PR #143](https://github.com/voidbrain/bricks/pull/143) implemented · F-017-T15: [PR #173](https://github.com/voidbrain/bricks/pull/173); [PR #179](https://github.com/voidbrain/bricks/pull/179) · F-017-T16: [PR #188](https://github.com/voidbrain/bricks/pull/188). [#70](https://github.com/voidbrain/bricks/pull/70) (plan); Plan: [#37](https://github.com/voidbrain/bricks/pull/37); T01–T03: [#42](https://github.com/voidbrain/bricks/pull/42); T04: [#68](https://github.com/voidbrain/bricks/pull/68); T06: [#69](https://github.com/voidbrain/bricks/pull/69); [#109](https://github.com/voidbrain/bricks/pull/109); [#112](https://github.com/voidbrain/bricks/pull/112); [#114](https://github.com/voidbrain/bricks/pull/114); [#126](https://github.com/voidbrain/bricks/pull/126); [#128](https://github.com/voidbrain/bricks/pull/128); [#129](https://github.com/voidbrain/bricks/pull/129) |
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
### <a id="b-002"></a>[🐞 B-002](#top)

**Combobox popup renders in flow and pushes the page when it opens**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: review and land the fix on `fix/b-combobox-popover`; verification awaits the merged PR's green CI.

| | |
|---|---|
| **Issue** | Owner report 2026-12-02: "bricks select with filter and sort: when opens, should be popover, not moving the rest of the page." The `bx-combobox` popup (sort bar + `bx-listbox`, F-018) renders in flow, so opening it pushes the content below down (211 px measured in the catalogue). |
| **Reproduce** | Catalogue (`npm start`), any theme: click the Model combobox under "Input and select"; the "Form field" section below moves down. The browser test "bx-combobox popup overlays … (B-002)" in `e2e/catalogue.spec.ts` fails on the pre-fix build with that shift. |
| **Check** | Opening the popup moves nothing below (identical bounding box); the popup is absolutely positioned under the input at the control's width, paints above the following content (`elementFromPoint`), and stacks on `--bx-combobox-popover-z`; the listbox keeps its max-height scroll; the ARIA combobox contract is unchanged (focus stays in the input, `aria-activedescendant`, keyboard pick); axe stays clean with the popup open in every theme (the F-018 browser test). |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-002-t01"></a>B-002-T01 — Combobox popup as an overlay that never moves the page | 1 h | 0 h | Completed | [PR #49](https://github.com/voidbrain/bricks/pull/49) B-002 fix |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/B-002.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-002-T01: [PR #49](https://github.com/voidbrain/bricks/pull/49) B-002 fix. — (no PR yet; branch `fix/b-combobox-popover`, commits `e8f7d39` failing tests, `d12e198` fix). Test: `e2e/catalogue.spec.ts` "bx-combobox popup overlays: opening it moves nothing below and it paints above the following content (B-002)"; `projects/bricks/components/combobox.spec.ts` "takes the open popup out of flow so opening it cannot move the page" ; fix: [#49](https://github.com/voidbrain/bricks/pull/49) |
| Opened | 2026-12-02 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-003"></a>[🐞 B-003](#top)

**Chart value axes split the domain into decimals instead of nice ticks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: review and land the fix on `fix/0e-nice-ticks`; verification awaits the merged PR's green CI and the 0.7.1 release.

| | |
|---|---|
| **Issue** | Owner report 2026-12-02, seen in NERV's charts: `linearTicks` (`projects/bricks/components/chart-base.ts`) splits the domain into equal parts, so a counts axis shows decimals (0, 168.48, 336.96, 505.44). Axes need "nice" 1/2/5 × 10ⁿ steps, whole ticks when the plotted values are all integers, and the domain extended to the last nice tick (d3's `nice`) so the labels are round and cover the data. |
| **Reproduce** | A `bx-line-chart` (or `bx-bar-chart`, `bx-stacked-bar-chart`) with integer counts up to ≈ 562: on the pre-fix build its y tick labels are 168.48-style equal splits of the padded domain. The unit tests "nice chart ticks (B-003)" in `projects/bricks/components/chart.spec.ts` fail there. |
| **Check** | `niceLinearTicks(domain, count, { integerValues })` returns 1/2/5 × 10ⁿ ticks plus the domain extended to the first and last tick; integer data gets whole ticks, decimals appear only where the step itself is fractional ([0, 0.9] → 0, 0.2, …, 1); negative domains work ([-37, 12] → −40, −20, 0, 20); zero-span and single-value domains stay safe; the tick count never doubles the request; `linearTicks` keeps its `number[]` signature and returns the same nice ticks. All three charts build their value scale from the extended domain (the line chart's yScale does not clip the top tick) and render round labels; the browser test asserts the catalogue counts bar chart's y labels are integers. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status |
|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status |
|---|---|---|---|---|
| — | <a id="b-003-t01"></a>B-003-T01 — Nice 1/2/5 × 10ⁿ chart ticks with a domain extended to the last tick | 1 h | 0 h | Completed |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/B-003.md)

| Field | Value |
|---|---|
| PR / evidence | — (no PR yet; branch `fix/0e-nice-ticks`, commits `6e07f0d` failing tests, fix commit next). Tests: `projects/bricks/components/chart.spec.ts` "nice chart ticks (B-003)"; `e2e/catalogue.spec.ts` "bar, stacked bar and donut charts …" (B-003 counts-axis assertion).; [#63](https://github.com/voidbrain/bricks/pull/63) |
| Opened | 2026-12-02 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-004"></a>[🐞 B-004](#top)

**Bar chart text shrinks with the chart and is unreadable; bars waste width; hover thickens the outline**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: tag v0.9.1 and the npm publish, then NERV's dependency update closes the consumer leg.

| | |
|---|---|
| **Issue** | Owner 2026-12-03, on NERV's "Steps by repository and state" (`bx-stacked-bar-chart`, vertical, nine repositories): "cannot read. smaller cols would use less space, texts too small", and the chart's outline grows on hover. The SVG scales to its width through its viewBox (`.svg{inline-size:100%;block-size:auto}`), so `--bx-font-size-xs` labels shrink with it; the bars fill each category slot; the hovered segment's stroke switches to the axis colour and focus widens it (`--bx-focus-width`), so the segment looks larger. |
| **Reproduce** | A `bx-stacked-bar-chart` with nine categories in a card about 360 px wide: its category and tick labels render well below the theme's small text size; hovering a segment draws a thicker, darker outline. Same for `bx-bar-chart`. |
| **Check** | Chart text is drawn at the theme's text size whatever the chart's width (labels measured in CSS pixels, not scaled by the viewBox); bars have a maximum thickness, so a few categories do not fill the width and many do not crowd; long category labels wrap or truncate with the full name as a tooltip; hover highlights without changing the outline width (focus keeps a visible ring that does not resize the segment); browser tests assert the rendered label size and that hover leaves the segment's box unchanged; axe clean. NERV's dependency update closes the consumer leg. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-004-t01"></a>B-004-T01 — Readable bar charts: fixed text size, capped bar thickness, steady outline on hover | 2 h | 0 h | Completed | [PR #73](https://github.com/voidbrain/bricks/pull/73) failing tests first (1f36073), then the fix: chartWidth 1:1 layout, CHART&#95;BAR&#95;MAX, fitChartLabel with &lt;title&gt;, hover fill opacity, outline focus ring |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/B-004.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-004-T01: [PR #73](https://github.com/voidbrain/bricks/pull/73) failing tests first (1f36073), then the fix: chartWidth 1:1 layout, CHART&#95;BAR&#95;MAX, fitChartLabel with &lt;title&gt;, hover fill opacity, outline focus ring. [#72](https://github.com/voidbrain/bricks/pull/72) (record); [#73](https://github.com/voidbrain/bricks/pull/73) (B-004-T01 fix); [#74](https://github.com/voidbrain/bricks/pull/74) (release 0.9.1) |
| Opened | 2026-12-03 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-005"></a>[🐞 B-005](#top)

**Chart labels and numbers are 11 px: still too small to read**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: tag v0.9.2 and the npm publish, then NERV's dependency update closes the consumer leg.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 on 𖣂 NERV's charts with Bricks 0.9.1: "barchart better but text and numbers arent still too small?". B-004 fixed the scaling, but `bx-bar-chart` (and the other charts) draw category labels and values at `--bx-font-size-xs` (11 px). |
| **Reproduce** | `projects/bricks/components/`: the chart styles set `font-size: var(--bx-font-size-xs)` for labels and values; open the catalogue bar chart. |
| **Check** | Category labels and values at `--bx-font-size-md` (14 px), axis ticks and legends at least `--bx-font-size-sm` (12 px), in every chart (bar, stacked bar, donut, line); label room and truncation adjusted so nothing overlaps; a browser test fails first on the rendered size; axe clean in every theme; a patch release, then 𖣂 NERV picks it up and the owner looks again (𖣂 NERV:F-149-T02). |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-005-t01"></a>B-005-T01 — Chart labels and values at 14 px, ticks and legends at 12 px | 1 h | 0 h | Completed | [PR #78](https://github.com/voidbrain/bricks/pull/78) Plan; [PR #79](https://github.com/voidbrain/bricks/pull/79) Implemented; [PR #80](https://github.com/voidbrain/bricks/pull/80) release 0.9.2 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-005.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-005-T01: [PR #78](https://github.com/voidbrain/bricks/pull/78) Plan; [PR #79](https://github.com/voidbrain/bricks/pull/79) Implemented; [PR #80](https://github.com/voidbrain/bricks/pull/80) release 0.9.2. Plan: [#78](https://github.com/voidbrain/bricks/pull/78); fix: [#79](https://github.com/voidbrain/bricks/pull/79); release 0.9.2: [#80](https://github.com/voidbrain/bricks/pull/80) |
| Opened | 2026-12-03 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-006"></a>[🐞 B-006](#top)

**Listbox rows shrink and overlap when the list scrolls; a description shares its name's line**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-05, with a screenshot of NERV's Area filter (`bx-combobox`): "issues on rich ui selects". Found while fixing 𖣂 NERV:B-234-T01 on Bricks 0.10.0: the `bx-listbox` host is a flex column capped at `--bx-listbox-max-height`, and `.option` sets `min-block-size: 24px`, which replaces the flex item's automatic minimum, so once the options are taller than the cap every option shrinks to 24 px and its wrapped name and description spill over the next option (axe: "overlapped by another element"). `.option` is also `flex-wrap` with `space-between`, so a short description sits on its name's line and a long one wraps under it: the menu reads unevenly. |
| **Reproduce** | A `bx-combobox` with a dozen options whose labels or descriptions wrap in a 200 px wide field; open it. |
| **Check** | B-006-T01: options keep their content height (never shrink) and scroll inside the list; the description always on its own line under the name; a browser test fails first (option boxes do not overlap, the description below the name, at desktop and 390 px); axe clean in every theme; a patch release for 𖣂 NERV:B-234-T02 to adopt. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status |
|---|---|---|---|---|---|
| — | **Total** | 1.25 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status |
|---|---|---|---|---|
| — | <a id="b-006-t01"></a>B-006-T01 — Listbox options keep their height; the description on its own line | 1 h | 0 h | Completed |
| — | <a id="b-006-t02"></a>B-006-T02 — Ship the listbox fix in the next Bricks release the owner approves | 0.25 h | 0 h | Completed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-006.md)

| Field | Value |
|---|---|
| PR / evidence | 𖣂 NERV:B-234; [#113](https://github.com/voidbrain/bricks/pull/113); [#115](https://github.com/voidbrain/bricks/pull/115); [#117](https://github.com/voidbrain/bricks/pull/117); [#118](https://github.com/voidbrain/bricks/pull/118) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-007"></a>[🐞 B-007](#top)

**A column chart's category icon has no fill: its text contrast measures as black on a dark chart**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-06: B-007-T01 merged in #140 (CI run 47671123767 green) and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | Found 2026-12-06 adopting 0.12.0 in 𖣂 NERV:F-149-T05: `bx-stacked-bar-chart` (and `bx-bar-chart`) draw a category icon as `<text class="icon">` whose style sets a size and font but no `fill`, so it inherits SVG's default black. A colour emoji draws its own colours, but a text glyph is black on a dark chart, and a text contrast check measures 1.06 in the dark theme. 𖣂 NERV sets `fill: var(--text)` on it as a workaround. |
| **Reproduce** | A vertical `bx-stacked-bar-chart` with `categoryIcons` such as `{ Alpha: 'A' }` in a dark theme: the A is black. |
| **Check** | B-007-T01: `.icon` takes `--bx-chart-fg` (or the axis colour) in both charts; a test fails first (the icon's fill is the chart text colour; text contrast in every theme); a release, after which 𖣂 NERV drops its workaround. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-007-t01"></a>B-007-T01 — A column chart's category icon takes the chart text colour | 0.5 h | 0 h | Completed | [PR #140](https://github.com/voidbrain/bricks/pull/140) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-007-T01: [PR #140](https://github.com/voidbrain/bricks/pull/140) implemented. 𖣂 NERV:F-149-T05; [#137](https://github.com/voidbrain/bricks/pull/137) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: B-007-T01 merged in #140 (CI run 47671123767 green) and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-008"></a>[🐞 B-008](#top)

**Hovering any chart inserts the readout line and shifts the legend and content below down**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-07 (closing sweep): B-008-T01 merged in #151 (CI run 47786354665 green; main green since, run 47812798245) and published in @voidbrain/bricks 0.14.0 (tag v0.14.0, #153). Test: `e2e/catalogue.spec.ts` ("hovering or focusing a datum in any chart does not shift the legend or content below (B-008-T01)"), committed failing first.

| | |
|---|---|
| **Issue** | Reported by the owner 2026-12-06 (screenshots of NERV's "Merged PRs over time"): in `bx-chart-frame`, `<p class="readout">` is rendered inside `@if (activeText())`, so when idle the element is absent. Hovering or focusing any datum in `bx-bar-chart`, `bx-stacked-bar-chart`, `bx-donut-chart`, `bx-line-chart`, or `bx-sunburst-chart` inserts the readout between the canvas and the legend/disclosure, pushing the legend and everything below it down. |
| **Reproduce** | Hover or focus a datum in any Bricks chart (`bx-bar-chart`, `bx-stacked-bar-chart`, `bx-donut-chart`, `bx-line-chart`, `bx-sunburst-chart`): the legend and disclosure below move down by ~28 px. |
| **Check** | `B-008-T01`: `bx-chart-frame` keeps the readout element rendered with a reserved single-line height when idle (`min-block-size`), so hovering or focusing a datum produces zero vertical layout shift; failing Playwright test committed first across all chart types, axe clean in every theme. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-008-t01"></a>B-008-T01 — Reserve chart readout height so hovering never shifts layout | 0.5 h | 0 h | Completed | [PR #151](https://github.com/voidbrain/bricks/pull/151) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-008-T01: [PR #151](https://github.com/voidbrain/bricks/pull/151) implemented. [#151](https://github.com/voidbrain/bricks/pull/151); Owner screenshots 2026-12-06 |
| Opened | 2026-12-06 |
| Verification | Closed 2026-12-07: automated checks on green CI |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-012"></a>[🐞 B-012](#top)

**Browser suite: two catalogue tests fail on slow CI runners**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-09: CI runs 48169568223 (#179) and 48160444236 (#178) failed while main stays green. The all-40 Theme · Mode · Accent axe test takes 110–182 s on CI against its 180 s limit, so it times out on a slower runner. The bx-toast test checks visibility and text in two waits against a 600 ms timed toast, so on a slow runner the toast is gone before the text check. |
| **Reproduce** | `gh run view 48169568223 --log-failed`: "Test timeout of 180000ms exceeded" and "toContainText … element(s) not found" at e2e/catalogue.spec.ts. |
| **Check** | `B-012-T01`: the all-40 test has room for a slow runner, and the toast's text and visibility are one check; three CI runs in a row pass. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-012-t01"></a>B-012-T01 — Browser suite: the all-40 and timed-toast tests hold on a slow runner | 0.5 h | 0 h | Completed | [PR #183](https://github.com/voidbrain/bricks/pull/183); [PR #186](https://github.com/voidbrain/bricks/pull/186) closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-012-T01: [PR #183](https://github.com/voidbrain/bricks/pull/183); [PR #186](https://github.com/voidbrain/bricks/pull/186) closed. Pending |
| Opened | 2026-12-09 |
| Verification | Green CI on #183, #179 and #178 |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-001"></a>[✨ F-001](#top)

**Workspace, harness and repository setup**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | bricks needs an Angular 22 workspace (library `bricks` with secondary entry points and the `catalogue` app) and the 🦺 project harness (core + angular), adapted to a library, before content lands. Approved by the owner on 2026-11-25, ahead of NERV's F-130, at the owner's request. |
| **Reproduce** | `npm ci && npm run check:fast && npm test && npm run build && npm run test:browser` on a fresh clone. |
| **Check** | The first PR's CI (`check` job) is green: harness checks, lint, format, unit tests with coverage, type check, library and catalogue build, browser suite. Branch protection and auto-merge are set by the owner. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | 4 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-001-t01"></a>F-001-T01 — Scaffold the workspace and apply harness v10.21.3 | 4 h | 0 h | Completed | [PR #1](https://github.com/voidbrain/bricks/pull/1) workspace, harness and first content; [PR #3](https://github.com/voidbrain/bricks/pull/3) patterns entry point, Hobo leftovers removed |
| — | <a id="f-001-t02"></a>F-001-T02 — Owner sets branch protection and auto-merge | 0 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-001.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-001-T01: [PR #1](https://github.com/voidbrain/bricks/pull/1) workspace, harness and first content; [PR #3](https://github.com/voidbrain/bricks/pull/3) patterns entry point, Hobo leftovers removed. [#1](https://github.com/voidbrain/bricks/pull/1); [#4](https://github.com/voidbrain/bricks/pull/4) |
| Opened | 2026-11-25 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-002"></a>[✨ F-002](#top)

**First content: tokens, themes and NERV's genUI surfaces**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The first release holds (a) tokens (primitive → semantic → component) and the themes base, plain and eva, taken from NERV's style guide and dashboard palette; (b) NERV's four genUI surface cards (status, notice, checklist, recipe) as Angular components with the same schemas and validation as NERV's `shared/surface.ts`, so NERV can switch later; (c) the catalogue showing them in all three themes, with axe checks in CI. NERV itself is not changed. |
| **Reproduce** | `npm start` shows the catalogue; `npm test` and `npm run test:browser` run the checks. |
| **Check** | Every theme defines every semantic token and passes axe (contrast included); the validator accepts and rejects exactly what NERV's does (ported cases plus hostile payloads); each card renders payload text as text; the checklist keeps keyed rows and emits toggles; `bx-surface` rejects an unregistered payload and emits `rejected`; a visual look at the catalogue in each theme. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 9 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-002-t01"></a>F-002-T01 — Tokens, foundations and the base, plain and eva themes | 3 h | 0 h | Completed | [PR #1](https://github.com/voidbrain/bricks/pull/1) tokens and themes |
| — | <a id="f-002-t02"></a>F-002-T02 — Port the four genUI surface cards with their schemas and validation | 4 h | 0 h | Completed | [PR #1](https://github.com/voidbrain/bricks/pull/1) genUI surfaces |
| — | <a id="f-002-t03"></a>F-002-T03 — Catalogue in all three themes with axe in CI | 2 h | 0 h | Completed | [PR #1](https://github.com/voidbrain/bricks/pull/1) catalogue and axe; [PR #3](https://github.com/voidbrain/bricks/pull/3) nested-theme test, review fixes |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-002.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-002-T01: [PR #1](https://github.com/voidbrain/bricks/pull/1) tokens and themes · F-002-T02: [PR #1](https://github.com/voidbrain/bricks/pull/1) genUI surfaces · F-002-T03: [PR #1](https://github.com/voidbrain/bricks/pull/1) catalogue and axe; [PR #3](https://github.com/voidbrain/bricks/pull/3) nested-theme test, review fixes. [#1](https://github.com/voidbrain/bricks/pull/1) |
| Opened | 2026-11-25 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-010"></a>[✨ F-010](#top)

**Full audit and audit enforcement**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | bricks has only a scoped audit (2026-11-25, which checked all eight areas), so no report of kind `full` exists and `audit.enforce` is off. The 2026-11-26 cross-project audit (coordinator, docs/audits/2026-11-26-cross-project.md, proposal 16) proposes a full audit, then enforcement. |
| **Reproduce** | `docs/audits/2026-11-25-baseline.audit.json` has `"kind": "scoped"`; `.harness.json` has `"audit": {"enforce": false}`. |
| **Check** | A report with manifest `kind: full` passes `npm run check:audits`, and `audit.enforce` is true. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status |
|---|---|---|---|---|---|
| — | **Total** | 3.5 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status |
|---|---|---|---|---|
| — | <a id="f-010-t01"></a>F-010-T01 — Next audit as kind full | 3 h | 0 h | Completed |
| — | <a id="f-010-t02"></a>F-010-T02 — Turn audit.enforce on | 0.5 h | 0 h | Completed |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-010.md)

| Field | Value |
|---|---|
| PR / evidence | [#22](https://github.com/voidbrain/bricks/pull/22) (green CI); [#57](https://github.com/voidbrain/bricks/pull/57) |
| Opened | 2026-11-26 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-012"></a>[✨ F-012](#top)

**Licence allow-list check for production dependencies**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | bricks is published as `@voidbrain/bricks`, so the licences of its production dependencies reach every consumer. None of the nine repositories checks the licences of its production dependencies, so an incompatible one could ship unseen. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class B item B4; missing practice M5. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 19). |
| **Reproduce** | Read the CI workflow and `package.json` scripts: no licence check. |
| **Check** | A tool reads the production dependency tree from the lock file and fails on a licence outside an allow-list or an unknown licence, with the allow-list in the repository (F-012-T01); CI runs it on every PR (F-012-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-012-t01"></a>F-012-T01 — Licence allow-list tool | 1.5 h | 0 h | Completed | [PR #24](https://github.com/voidbrain/bricks/pull/24) plan; [PR #51](https://github.com/voidbrain/bricks/pull/51) T01 |
| — | <a id="f-012-t02"></a>F-012-T02 — Run the licence check in CI | 0.5 h | 0 h | Completed | [PR #24](https://github.com/voidbrain/bricks/pull/24) plan |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-012-T01: [PR #24](https://github.com/voidbrain/bricks/pull/24) plan; [PR #51](https://github.com/voidbrain/bricks/pull/51) T01 · F-012-T02: [PR #24](https://github.com/voidbrain/bricks/pull/24) plan. [#24](https://github.com/voidbrain/bricks/pull/24) (plan, green CI); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; 2026-12-02: T01 on branch `feat/f-012-t01-licence` (failing tests, then the check; no PR yet) ; T01: [#51](https://github.com/voidbrain/bricks/pull/51); [#59](https://github.com/voidbrain/bricks/pull/59) |
| Opened | 2026-11-26 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47692030616. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-021"></a>[✨ F-021](#top)

**Panel surfaces: dashboard panels also registered as genUI surface types**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟡 Medium | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-06: all 7 steps (F-021-T01..T07) closed on green CI and published in @voidbrain/bricks 0.10.0 and 0.12.0 (release run 47634922998).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in the 𖣂 NERV chat ("we are defining a lot of fixed angular components. nothing related to genui?", then "ok"): 𖣂 NERV's dashboard panels are fixed components only, so a model answering in chat ("what's blocking 🪴 Grover?") can only reply in text. Bricks' genUI surfaces (status, notice, checklist, recipe; F-002) are the registered set a model may fill. |
| **Reproduce** | `bx-surface` renders four surface types; none matches a dashboard panel's data. |
| **Check** | A dashboard panel with a clear data shape is also a surface type: one JSON schema with validation and size limits, one component used both by the fixed panel and by `bx-surface` for a model's answer; the model only fills data, never markup. First the runway panel (F-021-T01); the blocked list, usage donuts and order get a step each when their panel is planned. Owner 2026-12-03 ("expand to generally useful / nerv case ui elements. dnd tasks to? what else?", then "ok to all"): input surfaces return validated data (ids, numbers, an order, text), never markup, and any action goes through the consumer's approval cards; every pointer action has a keyboard alternative. First five: Choice (T02), Order by drag and drop (T03), Proposal (T04), Owner check (T05), Form (T06). Board (T07, owner "ok" 2026-12-03: planning, brainstorming, flowcharts and code views, both owner and model edit; consumer 𖣂 nerv:F-175). Later, each a step when a consumer needs it: Buckets (drag between groups), Date and time, File drop, Place picker, Rating, and display surfaces (table, timeline, diff, live job progress, 3D preview). Catalogue demo passes axe in every theme; tests committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 14 h | 6.5 h (6 of 7 steps recorded) | 0 h | 7 of 7 completed | |

<details><summary>Done steps (7)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-021-t01"></a>F-021-T01 — Runway surface type: schema, validation and bx-surface rendering | 1 h | 1 h (stated) | Completed | [PR #100](https://github.com/voidbrain/bricks/pull/100) implemented |
| — | <a id="f-021-t02"></a>F-021-T02 — Choice surface: single or multiple choice with an Other text | 1.5 h | 1 h (stated) | Completed | [PR #101](https://github.com/voidbrain/bricks/pull/101) implemented |
| — | <a id="f-021-t03"></a>F-021-T03 — Order surface: reorder a list by drag and drop or up and down keys | 1.5 h | 1 h (stated) | Completed | [PR #102](https://github.com/voidbrain/bricks/pull/102) implemented |
| — | <a id="f-021-t04"></a>F-021-T04 — Proposal surface: Accept, Decline, Postpone until a date, Re-evaluate, with a diff or preview | 1.5 h | 1 h (stated) | Completed | [PR #103](https://github.com/voidbrain/bricks/pull/103) implemented |
| — | <a id="f-021-t05"></a>F-021-T05 — Owner check surface: commands to paste, expected result, Pass or Fail with a note | 1 h | 1 h (stated) | Completed | [PR #104](https://github.com/voidbrain/bricks/pull/104) implemented |
| — | <a id="f-021-t06"></a>F-021-T06 — Form surface: typed fields (number with unit, text, date) with validation | 1.5 h | 1.5 h (stated) | Completed | [PR #82](https://github.com/voidbrain/bricks/pull/82) Plan; [PR #120](https://github.com/voidbrain/bricks/pull/120) surface |
| — | <a id="f-021-t07"></a>F-021-T07 — Board surface: boxes, notes, arrows and groups both the owner and a model edit | 6 h | 0 h | Completed | [PR #83](https://github.com/voidbrain/bricks/pull/83) Plan; [PR #124](https://github.com/voidbrain/bricks/pull/124) surface |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-021.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-021-T01: [PR #100](https://github.com/voidbrain/bricks/pull/100) implemented · F-021-T02: [PR #101](https://github.com/voidbrain/bricks/pull/101) implemented · F-021-T03: [PR #102](https://github.com/voidbrain/bricks/pull/102) implemented · F-021-T04: [PR #103](https://github.com/voidbrain/bricks/pull/103) implemented · F-021-T05: [PR #104](https://github.com/voidbrain/bricks/pull/104) implemented · F-021-T06: [PR #82](https://github.com/voidbrain/bricks/pull/82) Plan; [PR #120](https://github.com/voidbrain/bricks/pull/120) surface · F-021-T07: [PR #83](https://github.com/voidbrain/bricks/pull/83) Plan; [PR #124](https://github.com/voidbrain/bricks/pull/124) surface. Plan: [#81](https://github.com/voidbrain/bricks/pull/81), [#82](https://github.com/voidbrain/bricks/pull/82); [#100](https://github.com/voidbrain/bricks/pull/100); [#101](https://github.com/voidbrain/bricks/pull/101); [#102](https://github.com/voidbrain/bricks/pull/102); [#103](https://github.com/voidbrain/bricks/pull/103); [#104](https://github.com/voidbrain/bricks/pull/104); [#105](https://github.com/voidbrain/bricks/pull/105); [#107](https://github.com/voidbrain/bricks/pull/107); [#120](https://github.com/voidbrain/bricks/pull/120); [#137](https://github.com/voidbrain/bricks/pull/137) |
| Opened | 2026-12-03 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: all 7 steps (F-021-T01..T07) closed on green CI and published in @voidbrain/bricks 0.10.0 and 0.12.0 (release run 47634922998). |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-022"></a>[✨ F-022](#top)

**bx-sortable-list drag catches up with 𖣂 NERV: the row follows the pointer, a gap opens, a drop placeholder**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-06: F-022-T01 (#121) and F-022-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | 2026-12-04, from 𖣂 NERV:B-206 (nerv#1004): 𖣂 NERV keeps a local copy of bx-sortable-list (bricks 0.6.0) until nerv:F-130-T20 swaps to it, and that copy gained drag behaviour bricks lacks: the dragged row follows the pointer (B-194), passed rows slide to open a gap (B-197), the drop slot is measured at grab time so nothing flips (B-206), and a placeholder the size of the row marks the landing (B-206, the owner idea). bricks moves rows in the DOM on each pointer move instead. The swap would lose all four. |
| **Reproduce** | Catalogue, sortable list: drag a row: rows jump instantly to the new order on each move; no row follows the pointer and no placeholder shows the landing. |
| **Check** | bx-sortable-list drags as 𖣂 NERV does after nerv#1004, with a browser test committed failing first; released; nerv:F-130-T20 told the version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2.5 h | 1 h (1 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-022-t01"></a>F-022-T01 — bx-sortable-list drag: the row follows the pointer, a gap opens, a placeholder marks the landing | 2 h | 1 h (stated) | Completed | [PR #84](https://github.com/voidbrain/bricks/pull/84) recorded; [PR #121](https://github.com/voidbrain/bricks/pull/121) drag; [PR #127](https://github.com/voidbrain/bricks/pull/127) closed |
| — | <a id="f-022-t02"></a>F-022-T02 — Agent: release the sortable list drag | 0.5 h | 0 h | Completed | [PR #84](https://github.com/voidbrain/bricks/pull/84) recorded; [PR #142](https://github.com/voidbrain/bricks/pull/142) F-022-T02 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-022.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-022-T01: [PR #84](https://github.com/voidbrain/bricks/pull/84) recorded; [PR #121](https://github.com/voidbrain/bricks/pull/121) drag; [PR #127](https://github.com/voidbrain/bricks/pull/127) closed · F-022-T02: [PR #84](https://github.com/voidbrain/bricks/pull/84) recorded; [PR #142](https://github.com/voidbrain/bricks/pull/142) F-022-T02. Plan: [#84](https://github.com/voidbrain/bricks/pull/84); [#121](https://github.com/voidbrain/bricks/pull/121) |
| Opened | 2026-12-04 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-022-T01 (#121) and F-022-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-023"></a>[✨ F-023](#top)

**Column charts: category icons with the name on hover**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-06: F-023-T01 (#122) and F-023-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | Owner 2026-12-04 in a 𖣂 NERV session, on the Workshop's steps chart: "new variant, can use just the proj icon so dont need to rotate (proper proj name on hover)". Rotated project names are hard to read; each project already has an icon (the coordinator's .solution.json). |
| **Reproduce** | NERV Workshop, Charts: the steps chart rotates its project names. |
| **Check** | F-023-T01's tests and catalogue page; NERV shows icons after F-149-T05. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2.5 h | 1 h (1 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-023-t01"></a>F-023-T01 — Category icons on the column charts, the name on hover | 2 h | 1 h (stated) | Completed | [PR #122](https://github.com/voidbrain/bricks/pull/122) icons; [PR #127](https://github.com/voidbrain/bricks/pull/127) closed |
| — | <a id="f-023-t02"></a>F-023-T02 — Release the icon axis in a version NERV can install | 0.5 h | 0 h | Completed | [PR #142](https://github.com/voidbrain/bricks/pull/142) F-023-T02 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-023.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-023-T01: [PR #122](https://github.com/voidbrain/bricks/pull/122) icons; [PR #127](https://github.com/voidbrain/bricks/pull/127) closed · F-023-T02: [PR #142](https://github.com/voidbrain/bricks/pull/142) F-023-T02. Recorded in [#87](https://github.com/voidbrain/bricks/pull/87); [#122](https://github.com/voidbrain/bricks/pull/122) |
| Opened | 2026-12-04 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-023-T01 (#122) and F-023-T02 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-024"></a>[✨ F-024](#top)

**Gantt-style timeline and calendar components, for NERV's forecast**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟡 Medium | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-06: F-024-T01 (#133, CI 47641385639), F-024-T02 (#134, CI 47643614597) and F-024-T03 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-04 (Bricks first, nerv:F-178), for nerv:F-170's forecast: "calendar? gantt?". NERV plans a Gantt-style timeline and week view (nerv:F-170-T02) and a calendar of owner sessions and night slots (nerv:F-170-T03); by the Bricks-first rule they are built here, not in NERV. bx-timeline is a vertical list, not a time axis. |
| **Reproduce** | No time-axis or calendar component in projects/bricks/components. |
| **Check** | F-024-T01 and T02 tests and catalogue pages; NERV's F-170 uses them. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 7.5 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-024-t01"></a>F-024-T01 — Gantt-style timeline: one bar per item, grouped rows, zoom levels | 4 h | 0 h | Completed | [PR #133](https://github.com/voidbrain/bricks/pull/133) implemented |
| — | <a id="f-024-t02"></a>F-024-T02 — Calendar: sessions and night slots on days | 3 h | 0 h | Completed | [PR #134](https://github.com/voidbrain/bricks/pull/134) implemented |
| — | <a id="f-024-t03"></a>F-024-T03 — Release the timeline and calendar | 0.5 h | 0 h | Completed | [PR #142](https://github.com/voidbrain/bricks/pull/142) F-024-T03 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-024.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-024-T01: [PR #133](https://github.com/voidbrain/bricks/pull/133) implemented · F-024-T02: [PR #134](https://github.com/voidbrain/bricks/pull/134) implemented · F-024-T03: [PR #142](https://github.com/voidbrain/bricks/pull/142) F-024-T03. Recorded in [#88](https://github.com/voidbrain/bricks/pull/88) |
| Opened | 2026-12-04 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-024-T01 (#133, CI 47641385639), F-024-T02 (#134, CI 47643614597) and F-024-T03 closed; published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-026"></a>[✨ F-026](#top)

**A ring meter: a small donut gauge with a letter inside and a pace mark, for NERV's usage bar**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-06: F-026-T01 (#119) closed and published in @voidbrain/bricks 0.12.0 (release run 47634922998).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-03 for nerv:F-170-T06 (usage bar in NERV's header): "small donut for each metric (session 5 hours, week..) S and W inside. 360 is 100%, filled is actual. a tick on the donut shows the ideal (half for 2.5 h) filled color green yellow red if less or more the tick". By the Bricks-first rule (nerv:F-178) the gauge is built here. bx-meter is a bar with a mark; bx-donut-chart is a categorical chart at 200 px with a legend and table. |
| **Reproduce** | No ring-shaped meter in projects/bricks/components. |
| **Check** | F-026-T01 tests and catalogue page; NERV's F-170-T06 uses it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2 h | 1 h | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-026-t01"></a>F-026-T01 — Ring meter: value as a filled arc, a mark, a short text inside, a tone | 2 h | 1 h (stated) | Completed | [PR #119](https://github.com/voidbrain/bricks/pull/119) component; [PR #127](https://github.com/voidbrain/bricks/pull/127) closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-026.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-026-T01: [PR #119](https://github.com/voidbrain/bricks/pull/119) component; [PR #127](https://github.com/voidbrain/bricks/pull/127) closed. Recorded in [#116](https://github.com/voidbrain/bricks/pull/116); [#119](https://github.com/voidbrain/bricks/pull/119) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-026-T01 (#119) closed and published in @voidbrain/bricks 0.12.0 (release run 47634922998). |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-027"></a>[✨ F-027](#top)

**One colour per category in every chart: a consumer picks a sunburst branch's tone, and a violet tone**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-06: F-027-T01 (#139, CI 47654063441) closed and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-06 for nerv:F-164-T85: "nerv is green in sunburst. purple in treemap. i feel nerv is purple or orange". `bx-sunburst-chart` colours a top-level branch by its place among the drawn branches, so the same project changes colour from chart to chart, and no chart tone is purple. `bx-stacked-bar-chart` series already take a `tone`. |
| **Reproduce** | A sunburst whose first branch is NERV draws it in the accent tone, another in green; `CHART_TONES` has no violet. |
| **Check** | F-027-T01: a top-level `SunburstNode` takes an optional `tone` used by its whole branch and its legend entry; a `violet` chart tone (`--bx-series-violet`, every theme, light and dark); tests first; then NERV's F-164-T85 uses it after a release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-027-t01"></a>F-027-T01 — A sunburst branch takes the tone its consumer chose; a violet chart tone | 1 h | 0 h | Completed | [PR #139](https://github.com/voidbrain/bricks/pull/139) F-027-T01 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-027.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-027-T01: [PR #139](https://github.com/voidbrain/bricks/pull/139) F-027-T01. [#139](https://github.com/voidbrain/bricks/pull/139) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-027-T01 (#139, CI 47654063441) closed and published in @voidbrain/bricks 0.13.0 (tag v0.13.0, #142, release run 47674866929). |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-028"></a>[✨ F-028](#top)

**Sunburst zoomed-in branch colours and interactive chart legends**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟡 Medium | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-07 (closing sweep): F-028-T01 and F-028-T02 merged in #152 (CI run 47788040685 green; main green since, run 47812798245) and published in @voidbrain/bricks 0.14.0 (tag v0.14.0, #153).

| | |
|---|---|
| **Issue** | Owner 2026-12-06 (sunburst screenshot): when zooming into a project on `bx-sunburst-chart`, every inner slice kept the outer project's flat colour instead of colouring by area/category (as the treemap does). And clicking a legend item on any Bricks chart did nothing, whereas users want to toggle series or slices on and off from the legend. |
| **Reproduce** | Click a project on `bx-sunburst-chart` (all inner slices share one colour) or click any legend item on a Bricks chart (nothing toggles). |
| **Check** | `F-028-T01` and `F-028-T02`: `bx-sunburst-chart` colours zoomed-in rings by child branch and updates its legend; `bx-chart-frame`, `bx-donut-chart`, `bx-stacked-bar-chart`, `bx-line-chart`, and `bx-sunburst-chart` support interactive, keyboard-accessible legend toggling; unit tests, Playwright browser test across themes with axe clean, `CHANGELOG.md` under `## [Unreleased]`. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-028-t01"></a>F-028-T01 — Sunburst colours zoomed-in rings by child branch and updates its legend | 1 h | 0 h | Completed | [PR #152](https://github.com/voidbrain/bricks/pull/152) implemented |
| — | <a id="f-028-t02"></a>F-028-T02 — Interactive chart legend toggles series and slices on or off | 1 h | 0 h | Completed | [PR #152](https://github.com/voidbrain/bricks/pull/152) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-028.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-028-T01: [PR #152](https://github.com/voidbrain/bricks/pull/152) implemented · F-028-T02: [PR #152](https://github.com/voidbrain/bricks/pull/152) implemented. [#152](https://github.com/voidbrain/bricks/pull/152); Owner feedback 2026-12-06 |
| Opened | 2026-12-06 |
| Verification | Closed 2026-12-07: automated checks on green CI |
| Reviewed | 2026-12-06 |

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
