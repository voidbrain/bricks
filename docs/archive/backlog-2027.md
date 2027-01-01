# Closed backlog — 2027

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 1 | 1 |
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
