# Closed backlog — 2027

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 2 | 4 |
<!-- archive-recap:end -->

<a id="archive-week-2026-12-28"></a>
## Closed 2027-01-01

### F-112

**Bricks 0.43.0: what NERV's River needs, on npm**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2027-01-01: released in v0.43.0.

| | |
|---|---|
| **Issue** | NERV pins a next build of bricks (1f5d0c2) since 2027-01-01 for the lines of pull requests that did not land; its own check allows that for three days. bx-figure waits for a release too. |
| **Reproduce** | npm view @voidbrain/bricks version prints 0.42.0, which has no waitingOpen on bx-landing-board and no bx-figure. |
| **Check** | npm view @voidbrain/bricks version prints 0.43.0, and NERV takes it from npm (nerv:F-178-T28). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2027-01-01: Bricks 0.43.0 is on npm since 2027-01-01 23:03 (#871, tag v0.43.0 on d011f183, release run 53203961550 approved by the owner); nerv:F-178-T28 takes it. No test: a release; released in v0.43.0. 2027-01-01: opened; first step F-112-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2027-01-01 |
| Verification | Pending |
| Reviewed | 2027-01-01 |

</details>

---

### B-146

**bx-app-header without links draws an empty navigation**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2027-01-01: released in v0.43.0.

| | |
|---|---|
| **Issue** | The template of bx-app-header draws nav and ul whatever links holds. With an empty list a screen reader meets a navigation called Main navigation with nothing in it. Found on 2026-12-31 by reading projects/bricks/components/app-header.ts, not in a running app. |
| **Reproduce** | Give bx-app-header an empty list of links: nav.bx-app-header-nav with an empty ul is in the page. |
| **Check** | Without links there is no nav; with one link it is as before. Failing test first in projects/bricks/components/app-header.spec.ts. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2027-01-01: Merged in #865, train #870, on green CI. Test: projects/bricks/components/app-header.spec.ts, seen failing with the old file and passing with the new one. Proof seen: 2027-01-01, in the package @voidbrain/bricks 0.43.0 as npm serves it, the template of bx-app-header draws nav only when links has an entry. Looked for elsewhere: every component of this repository with a nav, 3 files, 1 project searched; work-graph draws its own only when a group is open, nav-bar is nothing but its routes, app-header is repaired. Kept away by: the test projects/bricks/components/app-header.spec.ts, which the check verify of CI runs; released in v0.43.0. 2027-01-01: 2027-01-01: B-146-T01 implemented: bx-app-header draws nav and list only when links is not empty; failing spec committed first (c39d7a9f). ng test could not run in the job sandbox (Angular config in the home folder is unreadable), so CI runs the spec. Branch coding/job-b-146-t01-3f001eea. 2026-12-31: opened; first step B-146-T01.

**Estimates:** No remaining effort.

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

### F-007

**Hobo adoption: what bricks ships for Hobo**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2027-01-01: PRs #425 and #642 merged (hobo theme released in 0.41.0); all five steps closed, read on main in #828.

| | |
|---|---|
| **Issue** | Hobo writes its shared components for bricks (Hobo F-010 tracks its move). This record owns bricks' side: what Hobo needs and a migration note. Hobo's look (warm off-white, teal accent) is either `base` or a new theme, decided with the owner when the inventory is done. |
| **Reproduce** | Hobo has its own tokens in src/styles.scss; the [inventory](../inventories/2026-12-02-hobo-ui.md) maps them and sets out the look options. |
| **Check** | An inventory of Hobo's tokens and components mapped to bricks; its look as a theme or `base` (owner's call); a migration note in a released version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2027-01-01: PRs #425 and #642 merged (hobo theme released in 0.41.0); all five steps closed, read on main in #828. 2026-12-26: F-007-T05 implemented, found already on main (checked on branch coding/f-007-t05-5ea19ed1): the hobo entry in changelog 0.41.0 says every app with bx-theme-switch offers Hobo from this release on, since the switch lists every theme; written in #425 before the release (#642). The code agrees: the switch lists VARIANT_THEMES and has no input to limit it. The published entry does not name Clay or the missing input in so many words; it is left as released. 2026-12-22: F-007-T03 joined to main 0.40.0 in [#425](https://github.com/voidbrain/bricks/pull/425): `hobo` is the sixth theme beside `blueprint` (48 combinations), with the two semantic tokens added since (`--bx-series-neutral`, `--bx-font-display`); the note names the parts Hobo asked for that shipped since (`bx-sortable-list` actions, `bx-app-header`, `bx-photo-strip`). The owner chose the look; the listed shifts are for the owner to accept or tune once Hobo switches, not a condition of this step. 2026-12-15: F-007-T03 implemented on branch `queue/bo-1215` (queue BO, [#425](https://github.com/voidbrain/bricks/pull/425)): theme `hobo` (`styles/themes/hobo.css`, Hobo's values in light and dark, accent `teal` only, light by default, auto follows the device) joins `THEMES` and `VARIANT_THEMES`, and the [Hobo migration note](../adoption/hobo.md) lists the visual shifts (focus ring 3 px, body 14 px, title 23 px, breakpoint 768 px, field ground) for the owner to accept or tune. Unreleased: the release that carries it is named in the note and here when published. hobo's dark series blue is raised to `#60a5fa` for AA. 2026-12-17: fresh-context review of #423: the changelog now says F-007-T04 also changes every list's keyboard grab (focus leaving the handle, or the grabbed row leaving `items`, cancels it and emits `reorderCancel`). Recorded for later: Escape after the host removes another row during a grab may restore a missing id (`cancel()` keeps it in `grabStart`; path older than this PR, not reproduced); `docs/adoption/app-shell.md` still shows a hand-rolled header instead of `bx-app-header` (F-064). 2026-12-15 ~22:00: owner in chat, "ok F-007-T04": the trailing actions slot on bx-sortable-list items (F-007-T04, #423, for 🗺️ Hobo:F-027-T02) is approved as an addition to the adopted F-007 plan. ([#437](https://github.com/voidbrain/bricks/pull/437)) 2026-12-15: F-007-T04 implemented in #423 (unit and browser tests; awaits CI). F-007-T04 recorded, the trailing actions slot on `bx-sortable-list` items (gap H3, per-item actions), for 🗺️ Hobo:F-027-T02, on the lane brief of 2026-12-15; an addition to the adopted F-007 plan for a named consumer demand, no step removed; cross-list moves stay Hobo's (a Move-to-day action). No earlier record of H3 in Bricks records, steps, open PRs or remote branches. 2026-12-04: owner chose B, a hobo theme in light and dark (F-007-T02 closed); next F-007-T03. 2026-12-02: F-007-T01 implemented on branch `docs/f-007-t01-nerv-inventory` (no PR opened): the [Hobo UI inventory](../inventories/2026-12-02-hobo-ui.md), Hobo `origin/main` `4d38f2e` read-only against bricks main `191a9f1` and the published `v0.6.0` tag; 64 rows mapped (44 ✅ published, 11 ⏳ in main unreleased, 5 ❌, 4 ➖ stay Hobo), every Hobo colour token has a bricks semantic slot. Gap candidates owned here: **H1** `bx-input` date/time types (trip dates); **H2** `bx-combobox` server-fed suggestions (geocode autocomplete); **H3** `bx-sortable-list` cross-day moves and per-stop actions; **H4** map view — bricks' "no maps" rule vs Hobo F-010's expected move, owner decision; **H5** photo picker/thumbnail strip (`hobo-place-images`, built unwired); **H6** automatic dark (`prefers-color-scheme`) theme mechanism; **H7** release readiness (form-field, list-row, empty-state, filter-bar and the B-002 fix unreleased; the 0.6.0 changelog omits the F-017/F-018 pieces its tag carries). Next: F-007-T02, the owner picks base or a hobo theme; then F-007-T03, the migration note and its release. 2026-11-25: step plan adopted with the record (owner-approved project setup, `workItems.featurePlans`): F-007-T01, F-007-T02, F-007-T03. Verification: Documentation · 2026-12-02 · inventory written read-only (Hobo `4d38f2e`, bricks `191a9f1`/`v0.6.0` tag); local `check:fast`, `check:work`, `check:backlog`, unit tests and build green. Unit/browser checks: not applicable, docs-only PR / evidence: [Hobo UI inventory](../inventories/2026-12-02-hobo-ui.md) in [#55](https://github.com/voidbrain/bricks/pull/55) (merged; named by the 2026-12-02 audit); the mis-scoped NERV refresh (`c90289b`) was reverted (`e96890c`) and kept as [dated evidence](../inventories/2026-12-02-nerv-ui.md) only

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

## Closed 2027-01-02

### B-140

**An image address pattern with the g or y flag accepts and refuses the same address in turn**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2027-01-02: PR #739, train #752. Proof seen: 2027-01-02, the unit tests of the contract (patterns with the g and y flags answer the same four times) pass. Looked for elsewhere: every named pattern used with .test( or .exec( in 13 projects: none found with it; the three that keep their place set it themselves or read on with it. Test: projects/bricks/contract/surface.spec.ts. Kept away by: the test in contract/surface.spec.ts, run by the CI check of every PR.

| | |
|---|---|
| **Issue** | imageUrlPattern, the option a consumer passes to the surface contract, is used with RegExp.test, which keeps its place between calls when the pattern has the g or y flag. The same valid board is then accepted, refused, accepted, refused. |
| **Reproduce** | Probe on 5e5151f9: validateSurfaceResult four times with one board with one image and a pattern with the g flag gives true, false, true, false. contract/surface.ts, imageUrlAllowed. |
| **Check** | A pattern with the g or y flag gives the same answer every time |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2027-01-02: PR #739, train #752. Proof seen: 2027-01-02, the unit tests of the contract (patterns with the g and y flags answer the same four times) pass. Looked for elsewhere: every named pattern used with .test( or .exec( in 13 projects: none found with it; the three that keep their place set it themselves or read on with it. Test: projects/bricks/contract/surface.spec.ts. Kept away by: the test in contract/surface.spec.ts, run by the CI check of every PR. 2026-12-28: opened; first step B-140-T01.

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

### B-143

**bx-disclosure loses a second press that comes before the redraw**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2027-01-02: PR #759. Proof seen: 2027-01-02, e2e/disclosure-second-press.spec.ts passes in a browser. Looked for elsewhere: every details element with a bound open in 13 projects: none found with it; one page of OpenBando binds it, one way, without copying the state back. Test: e2e/disclosure-second-press.spec.ts. Kept away by: the browser test e2e/disclosure-second-press.spec.ts, run by the CI check of every PR.

| | |
|---|---|
| **Issue** | `bx-disclosure` binds `[open]="open()"` on its native details element and copies the browser's state back on `toggle`. Between that and the next drawing a second press is lost: the drawing sets the fold back to what the first press left. A person needs a very fast double press, and pressing again helps. A page that is busy, or a test that presses twice, meets it more easily. |
| **Reproduce** | Measured 2026-12-28 in 𖣂 NERV with `@voidbrain/bricks` 0.41.0, in a page that forces the order. The disclosure is open; the summary is pressed, and pressed again inside the first `toggle` event, after the component's own handler and before the drawing. Expected: open again. Seen: closed. Not a fault, but close to it: with both presses in one turn, before any `toggle`, the disclosure stays open, which is right, and the host gets no `openChange`, because nothing changed. |
| **Check** | After two presses, also with the second inside the first `toggle`, the fold on the page, `open()` and the last `openChange` agree and show the last press. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2027-01-02: PR #759. Proof seen: 2027-01-02, e2e/disclosure-second-press.spec.ts passes in a browser. Looked for elsewhere: every details element with a bound open in 13 projects: none found with it; one page of OpenBando binds it, one way, without copying the state back. Test: e2e/disclosure-second-press.spec.ts. Kept away by: the browser test e2e/disclosure-second-press.spec.ts, run by the CI check of every PR. 2026-12-28: opened; first step B-143-T01. Found while repairing a test that failed on GitHub's machines; that those machines met exactly this order was not seen. 2026-12-28: B-143-T01 implemented on branch records/disclosure-second-press ([#759](https://github.com/voidbrain/bricks/pull/759)), failing tests first. The fold is no longer bound: what the browser told is never written back, and the component writes only what the host asks for. The order of "Reproduce" is a browser test, `e2e/disclosure-second-press.spec.ts`; the catalogue's sample now says what its host was told. Left: merge on green CI, and a release for the projects that use it.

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

### B-149

**A chart that gets another width forgets the value being read**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2027-01-02: PR #892. Proof seen: 2027-01-02, the chart tests of the browser passed 48 of 48, where main was red 5 of 10 times. Looked for elsewhere: all 5 charts of the package, 2 found with it and repaired. Test: projects/bricks/components/chart-width.spec.ts. Kept away by: the unit test chart-width.spec.ts, run by the CI check of every PR.

| | |
|---|---|
| **Issue** | The bar, stacked bar and line charts reset the chosen item whenever their layout is computed again, not only when their data change. A chart that gets another width while an item has the focus or the mouse shows nothing in its readout, and its tab stop goes back to the first item. |
| **Reproduce** | Open the chart page, focus the first segment of a stacked bar chart and press the right arrow before the chart is measured: the readout is empty. 2026-12-31 code, browser test 'bar, stacked bar and donut charts': 3 of 5 runs red on main. |
| **Check** | A chart that gets another width keeps its readout and its tab stop, and lets them go when its data change |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2027-01-02: PR #892. Proof seen: 2027-01-02, the chart tests of the browser passed 48 of 48, where main was red 5 of 10 times. Looked for elsewhere: all 5 charts of the package, 2 found with it and repaired. Test: projects/bricks/components/chart-width.spec.ts. Kept away by: the unit test chart-width.spec.ts, run by the CI check of every PR. 2027-01-02: opened; first step B-149-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2027-01-02 |
| Verification | Pending |
| Reviewed | 2027-01-02 |

</details>

---
