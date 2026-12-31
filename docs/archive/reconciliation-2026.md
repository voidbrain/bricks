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

## 2026-12-11 — main `9ccf17a`

[#241](https://github.com/voidbrain/bricks/pull/241): Queue A batch 22 reconcile: PRs #67 to #240 (169) merged on green CI (`npm run reconcile:draft`, none failed). The header moves from `541f0c0` to `9ccf17a`.

- Closed on their release (`work:close --release`): B-013, B-014, B-025 in 0.21.0 (release run 48676956629); B-023, F-038, F-039, F-041 in 0.20.0 (release run 48520632887); F-004 on its verified owner steps (trusted publishing since 0.3.0, release run 45722880536).
- Steps closed in open records: F-006-T09, F-017-T16, F-029-T01, F-029-T10, F-029-T11, F-033-T06 (0.21.0); F-006-T18, F-029-T08, F-029-T09, F-033-T04 (0.20.0); F-003-T01, F-003-T03, F-003-T07 (verified 2026-11-26, published since 0.3.0).
- Archived: B-002 to B-008, B-012, F-001, F-002, F-010, F-012, F-021 to F-024, F-026 to F-028 were already marked Closed (sweeps of 2026-12-06 to 2026-12-09) but still in the active records; they move to the archive under their closing day. The owner steps of F-001 and F-004 link the archive now.
- Stay Implemented, merged after v0.21.0 and in no release yet: B-027-T01, B-029-T01, B-029-T02, F-003-T08, F-006-T19, F-006-T20, F-006-T21, F-029-T02, F-029-T03, F-036-T01, F-044-T01, F-045-T01. They close with the release that carries them (the owner's OK).
- Named by no record, and needing none: #67, #138, #149, #150, #159 (closing sweeps), #96, #154, #155 (records only), #130 (release 0.12.0), #106 (dependency bump).
- Left for later, outside a reconcile: the harness is on v10.27.0 and v12.9.2 is out (a harness reconcile with its own review); `check:freshness` asks to re-estimate the open steps (median actual/baseline 0.63).

[#260](https://github.com/voidbrain/bricks/pull/260) (NERV Queue B batch 13): Harness 10.27.0 → 13.0.0 reconcile with built backlog views (B-032-T01 implemented): docs/BACKLOG.md leaves git and is published on `backlog-views` from the first push to main after this PR; `tools/axe-routes.mjs` declined (the catalogue is the one route and already runs axe in every theme).

## 2026-12-12 — closing sweep #278

[#278](https://github.com/voidbrain/bricks/pull/278), records only, on main `dcf4f89`: closed on release v0.25.0 (#273, tag v0.25.0, npm 0.25.0; each step's PRs #265, #269, #272 merged with main CI green on the first attempt; acceptance automated): B-033, B-034, B-035, B-037, B-038, B-039, B-040, B-042, F-047, F-048, F-049. Kept: F-029-T04 (#275 merged after the v0.25.0 tag, so no release carries it; its CHANGELOG line under [0.25.0] is B-045), B-041-T01 (planned), B-043 (bricks#277 open). Recorded: B-044 (planner chip time overflows its 37 px chip, blocks nerv:B-326-T01; found by NERV#1535) and B-045. Not swept here: the steps merged after v0.21.0 that 0.22.0 to 0.24.0 may carry (the list of 2026-12-11 above, F-033-T05 to T14, F-003-T09, F-044-T02, F-044-T03, B-030-T01); the header stays on `9ccf17a` until a full reconcile.

## 2026-12-13 — main `38e1af5`

Health sweep #320: PRs #221–#314 (65) merged with no failing check; 10 implemented steps closed on green main CI. Harness reconcile not done here.

[#320](https://github.com/voidbrain/bricks/pull/320), records only, solution health sweep of 2026-12-13 on main `38e1af5`: the CI of every PR merged since the previous entry was read (none failed); PRs named by no record until this entry, all records-only sweeps, reconciles, releases or dependency bumps: #221 (css-what bump), #242, #253, #261 (releases 0.22.0 to 0.24.0).

Closed, each with its PRs and the green main run of its last PR's landing commit on the step: B-030-T01, B-043-T01, B-051-T01, F-017-T17, F-017-T19, F-017-T20, F-017-T21, F-017-T25, F-017-T26, F-044-T02. B-030 and B-043 have every step closed; they are archived after #318 (records as JSON) lands, to avoid a conflict with it.

Kept implemented: 42 held by their own notes (most wait for a release or a NERV adoption), F-033-T09 and F-033-T21 to F-033-T24 (owner or live checks). Closures need the step's merge in v0.32.0.

The records are still Markdown tables on Harness 13.0.0; #318 (F-055-T01) migrates them.
## 2026-12-13 — merge train #326

Merge train #326: #317, #319, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-14 — merge train #347

Merge train #347: #332, #337, #338, #340, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-14 — merge train #354

Merge train #354: #342, #343, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-14 — merge train #356

Merge train #356: #335, #325, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-14 — merge train #357

Merge train #357: #349, #351, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #393

Merge train #393: #390, #389, #385, #383, #381, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #394

Merge train #394: #379, #378, #377, #375, #374, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #395

Merge train #395: #370, #369, #368, #365, #360, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #397

Merge train #397: #358, #341, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #405

Merge train #405: #401, #327, #328, #345, #346, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #407

Merge train #407: #355, #361, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #411

Merge train #411: #399, #400, #408, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #417

Merge train #417: #412, #409, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #420

Merge train #420: #353, #359, #362, #415, #413, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #427

Merge train #427: #414, #406, #404, #376, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #443

Merge train #443: #429, #431, #432, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #444

Merge train #444: #371, #363, #373, #433, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-16 — merge train #461

Merge train #461: #456, #437, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-16 — merge train #463

Merge train #463: #440, #434, #402, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-16 — merge train #465

Merge train #465: #462, #441, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-17 — derived step closing #453

Derived step closing #453 (coordinator F-034-T02, opened 2026-12-16): B-018-T01, B-019-T01, B-054-T01, B-059-T01, B-064-T01, B-065-T01, F-006-T23, F-060-T01, F-063-T01, F-064-T01, F-066-T01 and F-068-T01 closed: each read implemented on main and every PR it names merged on green CI.
## 2026-12-17 — merge train #473

Merge train #473: #451, #435, #449, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-17 — merge train #479

Merge train #479: #474, #478, #453, #452, #466, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.
- 2026-12-17: release 0.36.0 ([#472](https://github.com/voidbrain/bricks/pull/472)): version bump and changelog only; owner's standing release OK (2026-12-15).

## 2026-12-17 — merge train #482

Merge train #482: #481, #422, #430, #382, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-18 — merge train #491

Merge train #491: #486, #485, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-18 — merge train #495

Merge train #495: #488, #489, #487, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-18 — merge train #500

Merge train #500: #499, #496, #498, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-18 — merge train #513

Merge train #513: #502, #506, #331, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-18 — merge train #519

Merge train #519: #511, #512, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-18 — merge train #523

Merge train #523: #521, #522, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.
- Record viewer follow-ups F-043-T06 from the #535/#536 reviews (#537).
- 2026-12-19: release 0.37.0 ([#533](https://github.com/voidbrain/bricks/pull/533)): version bump and changelog only; owner's standing release OK (2026-12-15 "ok release all"). Ships F-033-T31 (Stack toggle on each band; breaking for bx-river stacked, allowed in a 0.x minor), F-033-T30, F-033-T41 and the fragments since 0.36.0.

## 2026-12-19 — merge train #545

Merge train #545: #537, #544, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.
- 2026-12-19: release 0.38.0 ([#547](https://github.com/voidbrain/bricks/pull/547)): version bump and changelog only; owner's standing release OK (2026-12-15 "ok release all"). Ships F-033-T45 (`stackedNote` on bx-river and bx-batch-band, owner 2026-12-19 "keep the band notes", for 𖣂 NERV:F-181-T53) and B-020-T01.

## 2026-12-19 — merge train #549

Merge train #549: #548, #541, #535, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — full audit #553

Full audit 2026-12-21 ([#553](https://github.com/voidbrain/bricks/pull/553)) on baseline `eaaf892e`: report `docs/audits/2026-12-21-full.md`; new B-088, B-089, B-090, B-091, B-092 and F-085-T03; notes on B-020, B-051 and B-091. Audit only: no reconcile while the bricks queue lands (the backlog stays 90 merged PRs behind main, F-040-T02).

## 2026-12-21 — merge train #566

Merge train #566: #538, #562, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — closing sweep #568

Closing sweep ([#568](https://github.com/voidbrain/bricks/pull/568)) against main `1d3ba61`: 86 implemented steps closed on green PR CI, each in a release tag (release run named per step), with 22 consecutive first-attempt green main CI runs as flake evidence; F-029-T07 closed as superseded; 35 kept implemented with a reason (30 mock or visual, F-033-T28 owner visual check, F-006-T11 and F-045-T02 unreleased, F-017-T29 flake with B-072-T02, F-056-T02 unchecked fit); B-077-T02, B-020-T01 and B-080-T01 reconciled to implemented. The 64 records with every step closed stay in place, as Harness 14.9.0 (F-154) keeps them; reconciling to 14.9.0 is separate.

2026-12-22, main merged in (970a6fe6): F-051-T01 is kept implemented after all (its browser test timed out four times since, B-084), and so is F-017-T28 (its code is only in draft #436; #468 merged the record alone), so the sweep closes 84 implemented steps and keeps 37; F-006-T11 and F-045-T02 shipped in 0.39.0 since.
## 2026-12-21 — 🦺 Harness 14.8.2 → 14.9.1 reconcile ([#572](https://github.com/voidbrain/bricks/pull/572))

F-085-T03: reconciled to Harness 14.9.1, taking 14.9.0 with it. Copied from the tag byte for byte (each was byte-equal to its v14.8.2 source before): tools/merge-when-green.mjs (records-only PRs land in their own trains first, F-159-T01; fork PRs never join, B-199-T01), tools/work-items.mjs and tools/task-claims.mjs (B-197-T01; a claim never holds the AGENTS.md placeholder resource `npm run new` writes, B-201-T01), tools/check-conventions.mjs (F-157-T01/T02; inert until a docs/entities.json registry exists), docs/agents/audit.md, audit-findings.md, audit-outputs.md, session-start.md, architecture-review.md, parallel-work-landing.md and parallel-work-tasks.md. Adapted from the template diff, project lines kept: the F-154-T01 closing rule (a closed record stays in place from F-154-T02; the year archive is frozen; until then `work:close` archives as before) in BACKLOG-RULES, the Closed row of docs/work/layout.json (docs/BACKLOG.md is git-ignored and built from it), docs/archive/README.md and docs/backlog/closure.md, ledger-header.md, ordering.md, records-json.md, records.md, review.md, steps.md; docs/agents/angular.md. Nine applied cleanly; BACKLOG-RULES took the two template lines by hand (its header differs). Nothing stays forked; no conflicting rule left for the owner. CI runs tests on every PR, so no records-only path list to align with the lander. Maintenance review recorded (inputs changed by template copies only). Run on the coordinator's order although the template backlog is not empty (18 open records), so the B-201 claims fix reaches parallel agents.

## 2026-12-21 — merge train #578

Merge train #578: #572, #569, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — merge train #579

Merge train #579: #557, #554, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — merge train #585

Merge train #585: #580, #581, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — merge train #587

Merge train #587: #586, #583, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — merge train #590

Merge train #590: #582, #588, #563, #561, #558, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-22 — merge train #598

Merge train #598: #597, #568, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-22 — merge train #605

Merge train #605: #599, #591, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-22 — closing sweep #611, main `3beb3c0`

Closing sweep ([#611](https://github.com/voidbrain/bricks/pull/611)). Merged since `1d3ba61`, each on green PR CI: #570, #559, #560, #555, #576, #584, #574, #503, #594, #593, #592, #595 and #597, #568, #599, #591, with the trains #578, #579, #585, #587, #590, #598 and #605 (a train is named here, its PRs in their own records). Main's own CI failed on five pushes of 2026-12-21 (1d3ba61e, 274351cc, 3d695870, cefe6061, 55fc8589): browser tests that load all themes on one page failed, most at their time limit (F-033-T08, F-033-T09, F-051-T01, F-047-T01, F-003-T09, F-006-T22), all B-084's.

26 steps closed (the planned B-079-T01 among them, done by #480), 23 kept implemented, each with its reason in the step. New evidence against the sweep of 2026-12-21: 𖣂 NERV's side-by-side pictures of Bricks 0.39.0 with the approved River mock, looked at again here, close the calendar, tick, rail, card and Stack steps; for five others the earlier "visual" reason did not match their acceptance. Kept: what open #603 and draft #607 replace, open bugs (B-072, B-076, B-091), tests that wait for B-084, and parts not yet shown. F-017-T28 is untouched: its code and its record are in open #436.

Checked again the same day against main `054ae9a7` (#614, the river with its landing board): all 26 stay closed. Each step's tests are still in the code and passed, all eight browser jobs, on #614's run 51073733263, whose tree is main's; main's own run therefore skipped them. What #614 moved is not in a closed step's acceptance: the Stack toggle is still one per batch, now on the title line (F-033-T31), and the Landing zone's trains keep both meters (F-033-T40). #603 and #607 are now in main through #614, so the steps kept open for them wait for the next sweep.

## 2026-12-22 — merge train #612

Merge train #612: #526, #421, #556, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-22 — merge train #613

Merge train #613: #608, #609, #610, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-22 — Archive entries B-068 and B-044 whole again (#615)

Records only: a merge of two entries added at the same place had moved the closing lines of B-068 into B-044 (project-harness B-219). Both are back as they were, B-068 from 1b75bb98a546 and B-044 from 2265fb978e75, with every line main had since kept.

## 2026-12-22 — merge train #617

Merge train #617: #611, #615, #616, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-23 — merge train #639

Merge train #639: #638, #637, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-23 — main `339c5ba`

Closing sweep #645, records only: PRs #617–#642 merged. Closed B-113, B-114, F-092 and the steps of B-084 and F-040 that need no release; library steps wait for 0.41.0 on npm.

## 2026-12-28 — three early PRs no record named (F-040-T02)

Every merge commit on main at `36f34f8` was compared with the records, the steps and the archives: 661 merged PRs, three of them named nowhere. All three merged on 2026-12-02: [#61](https://github.com/voidbrain/bricks/pull/61) closed F-015, [#62](https://github.com/voidbrain/bricks/pull/62) closed F-013 and F-016, and [#64](https://github.com/voidbrain/bricks/pull/64) released 0.7.1 (B-003). Only the first commit of the repository reached main without a PR.

## 2026-12-28 — main `36f34f8`

Reconcile for F-040-T02: 73 PRs merged since `339c5ba`, from #643 to #759, each named by a record or a step. Their CI results were not read here (no GitHub access in the job); F-040-T02 keeps that open.

## 2026-12-31 — merge train #847

Merge train #847: #833, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.
