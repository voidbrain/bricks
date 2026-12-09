# Reconciliation log 2026

## 2026-11-26 — main `616bb47`

Reconciled to main: PRs #18 (F-006-T06) and #19 (F-006-T07) merged with CI green (checked with `npm run ci:status`); the records already carry their evidence.

## 2026-11-26 — main `65e4f97`

Reconciled to main: PRs #15 (harness v10.21.4), #16 (F-006-T04) and #17 (F-006-T05) merged with CI green (checked with `npm run ci:status`); the records already carry their evidence.

## 2026-11-26 — main `56b6327`

Reconciled to main: PR #14 merged with CI green (checked with `npm run ci:status`); the records already carry their evidence. Harness reconciled from v10.21.3 to v10.21.4 (#15).

## 2026-11-26 — main `498fca3`

Reconciled to main: PRs #1 to #13 merged with CI green (checked with `npm run ci:status`), including the release PRs #10 (0.2.0) and #12 (0.3.0); the records already carry their evidence.

## 2026-11-26 — main `0b9f6f3`

PR #26 reconciles the harness to v10.24.1 (from 10.21.4); the owner authorised it in chat on 2026-11-26 ("ok to all") although the template backlog is not empty. CI pending at this entry.

## 2026-11-26 — harness v10.24.2

PR #28 reconciles the harness to v10.24.2 (from 10.24.1; project-harness B-129). The owner approved on 2026-11-26 ("yep") that coordinator-only harness files are not copied into ordinary projects: the copies of the solution dashboard, refresh and gaps pages are deleted and dropped from `.harness.json` `copied`; the procedures table and `solution-profile.md` name them as coordinator paths; AGENTS.md's solution-profile row no longer says "(refresh inside)". CI pending at this entry.

## 2026-11-27 — main `0f04e9b`

PRs #20–#30 merged on green CI. Closed B-001 (#23) and steps F-004-T04 (#6, #11), F-005-T01 (#5), F-006-T01/T02/T04–T08 (#13, #16–#21) and F-011-T01/T02 (#23); #25 released 0.4.0 (run 45840855018); #26, #28 harness reconciles (no record).

## 2026-11-27 — main `d76419f`

PR #31 merged on green CI (run 45920237382): reconciled PRs #20–#30 and archived B-001.

## 2026-11-27 — main `49230fe`

PRs #29 to #34 merged on green CI. Closed F-014 (charts): 0.5.0 on npm (`npm view @voidbrain/bricks@0.5.0 version` prints 0.5.0; release run 45967712772, npm environment approved by the owner).

## 2026-12-01 — main `eaffa4f`

PRs #35–#39 merged on green CI (#35 F-014 close; #36 F-016 plan; #37 F-017 plan; #38 relative template path; #39 F-018 plan). Reconciling `project-harness v10.26.0` (from v10.24.2: optional step `runner` field, B-127, F-110).

## 2026-12-02 — main `2c0c6ca`

PRs #32–#60 green: 0.6.0 ships the sortable list (F-015); 0.7.0 ships image-choice (F-013) and the local-time axis (F-016); F-010 full audit, enforcement on (#57); F-011 token and skills reviews (#58); F-012 licence gate (#59); F-017 work-graph (#42); F-018 combobox (#41).

## 2026-12-02 — main `6f446af`

Closed F-013 (image-choice surface) and F-016 (local-time chart axis): both ship in @voidbrain/bricks@0.7.0 — tag v0.7.0 on the release merge, publish green with the owner's npm approval, latest moved; consumers nerv:F-143 and grover:F-029 adopt from this version.

## 2026-12-02 — main `541f0c0`

Closed F-019 (side-by-side column charts): #65 shipped rotated labels and the guarded orientation input, released in 0.8.0 (tag v0.8.0 on the #66 merge, publish green with the owner approval, latest on npm). NERV's side-by-side layout consumes it next.

## 2026-12-03 — harness v10.27.0

PR [#75](https://github.com/voidbrain/bricks/pull/75) reconciles `project-harness` to v10.27.0 (from v10.26.0: optional step `areas` field in work-items/parallel-work/steps). One-time owner exception (🚦 Coordinator:F-035-T01): reconciled although the harness backlog is not empty; 10.27.1 and 11.0.0 skipped.

## 2026-12-03 — areas (🚦 Coordinator:F-035-T03)

PR [#76](https://github.com/voidbrain/bricks/pull/76) adds `docs/areas.json` (this project's ordered area list) and tags every open step with its record's area. Owner decision 2026-12-03; the owner confirms the lists in 🚦 Coordinator:F-035-T04.

## 2026-12-09 — areas pass

[#209](https://github.com/voidbrain/bricks/pull/209): each open step without an area takes the area of its record (owner 2026-12-09, NERV chat); the lasting fix is project-harness:B-150.

## 2026-12-09 — merge train #211

[#211](https://github.com/voidbrain/bricks/pull/211): #207, #209 merged together from main and tested by one CI run (owner 2026-12-09: trains in every project).
