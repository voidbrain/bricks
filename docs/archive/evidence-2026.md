# Evidence archive 2026

Older evidence moved out of active records, verbatim with its dates (BACKLOG-RULES, "Record and evidence requirements"). Dated history, not current status: the [backlog](../BACKLOG.md) and its record sources own the present.

## F-003

Moved 2026-12-02, evidence older than the 2026-12 reconciliation.

Next action / closure evidence:

2026-11-25: step plan adopted with the record (owner-approved project setup, `workItems.featurePlans`): F-003-T01, F-003-T02, F-003-T03, F-003-T04, F-003-T05, F-003-T06, F-003-T07.

2026-11-25: F-003-T01 implemented in [#7](https://github.com/voidbrain/bricks/pull/7) for first consumer NERV F-130 dashboard (`nerv:F-130`): added `bx-button`, `bx-input`, `bx-select`, `bx-toggle` and `bx-tag` in `@voidbrain/bricks/components` on semantic and component tokens (`--bx-control-*`, `--bx-tag-*`, zero literal colours), rendered all five across `base`, `plain` and `eva` in the catalogue, updated `docs/STYLE-GUIDE.md` and `CHANGELOG.md`, and verified Vitest unit specs plus Playwright axe WCAG 2.2 AA, keyboard operation and 320 px viewport checks.

2026-11-25: F-003-T07 implemented: layout classes (`bx-stack`, `bx-cluster`, `bx-grid`, `bx-columns`, `bx-safe-area`, `bx-gap-n`) on the spacing scale, `BREAKPOINTS` (sm 480, md 768, lg 1024) with `minWidth()`, safe-area tokens `--bx-safe-*`; a 14-icon inline SVG set in `currentColor` (`foundations/icons.ts`) and `bx-icon` (decorative unless labelled), no icon font or CDN. Demand: the approved structure's foundations (layout, icons), which F-003-T02, F-003-T04, F-003-T05 and F-003-T06 build on. Unit and browser tests committed first; the catalogue shows both in all three themes with axe passing.

2026-11-25: F-003-T03 implemented in [#9](https://github.com/voidbrain/bricks/pull/9) (demand: NERV B-145 non-Angular live views): added framework-free `@voidbrain/bricks/live` (`setText`, `setAttr`, `patchKeyedRows`, `createLiveView`) using DOM nodes only (no `innerHTML`), proven by unit and Playwright specs to emit zero mutations on unchanged updates while touching only the single changed value node on updates and keeping moved row elements intact; shown interactively in the catalogue across `base`, `plain` and `eva` with axe passing, and recorded in `docs/STYLE-GUIDE.md` and `CHANGELOG.md`.

2026-11-26: cross-project audit proposal 2, accepted by the owner in chat 2026-11-26 ("accept all 17 proposals"): F-003-T01, F-003-T03 and F-003-T07 verified on the green CI of their merged PRs (#7, #9, #8), so grover:F-020-T03, which waits on F-003-T01, shows ready. PR [#22](https://github.com/voidbrain/bricks/pull/22).

Estimates:

2026-11-25: 21 h agent remaining over 4 open step(s) (F-003-T02, F-003-T04..T06) after F-003-T01, F-003-T03 and F-003-T07, from the step plan adopted that day; owner hours are the owner's own time. Not a measurement.

Next action / closure evidence (superseded by the 2026-12-02 PR lines in the record):

2026-12-01: F-003-T04 implemented on branch `feat/f-003-t04-dialog-toast` (PR not opened yet): `bx-dialog` on the native `<dialog>` (`showModal`/`close`, focus trap and return to the opener, Escape from the browser, `aria-labelledby` heading, body and `[bx-dialog-actions]` slots, `closed` output) and `bx-toast` as a polite live region (`role="status"` `aria-live="polite"`, `message`/`tone`, optional `duration` auto-dismiss, dismiss button, `dismissed` output, never steals focus, reduced motion). Component tokens `--bx-dialog-*`/`--bx-toast-*`, catalogue demos in all four themes, style-guide entries. Demand: nerv's dashboard and chat hand-roll confirm surfaces and transient notices today (`nerv-f150/web/src/nodo.ts` ptt-confirm region, `dashboard/shell.ts` and `update-prompt.ts` `role="status"`, `live-index-card.ts` polite regions; `ui.ts` is the thin layer bricks is meant to replace); NERV mirrors bricks contracts until `nerv:F-130-T18`. Assumptions: `dismissible` defaults to false (a backdrop click closes only on opt-in); the catalogue shows the dialog closed with an Open trigger per theme and the browser suite opens it in every theme to show the opened state, because a modal opened on load would make the rest of the page inert and break the per-theme checks. Failing tests first (`7412abf`). Local checks: unit 175, browser 45 (axe every theme, focus trap/return, Escape, axe while open, reduced motion), build, `check:fast`, `check:work` green; coverage functions 94.6 %, no drop. Next: the PR and its CI.

2026-12-01: F-003-T02 implemented on branch `feat/f-003-t02-components` (PR not opened yet): `bx-form-field`, `bx-list-row` (output `rowSelect`), `bx-tabs` + `bxTabPanel`, component tokens, catalogue demos in all four themes, style-guide entries. Demand: nerv's dashboard hand-rolls these today (`web/src/live-index-card.ts` view-tabs, the owner-turn list rows, settings/model fields); NERV mirrors bricks contracts until `nerv:F-130-T18` consumes the package. Failing tests first (`d9289d0`). Local checks: unit 157+1, browser 42 (axe every theme and all 20 combinations, keyboard, reduced motion), build, `check:fast`, `check:work` green; coverage functions 94.6 %, no drop. Next: the PR and its CI.

PR / evidence (tests and independent reviews of the first steps):

[#7](https://github.com/voidbrain/bricks/pull/7) (F-003-T01); Test: `projects/bricks/components/primitives.spec.ts` and `e2e/catalogue.spec.ts` (`bbe6399`); Review: independent review on PR #7 2026-11-25 (Claude Opus 5.5): tokens, themes, keyboard, focus and exports checked; added `touch` on blur so reactive and signal forms mark controls touched (`projects/bricks/components/forms.spec.ts`); [#8](https://github.com/voidbrain/bricks/pull/8) (F-003-T07); [#9](https://github.com/voidbrain/bricks/pull/9) (F-003-T03); Test: `projects/bricks/live/live.spec.ts` (`83a32d6`); Review: independent review on PR #9 2026-11-26 (Claude Opus 5.5): render-once, changed-value-only and keyed add/move/remove/patch checked against node identity and MutationObserver; exports, purity lint, three themes with axe checked; added duplicate-key, move, N to 0 to N tests and an `on*` attribute guard in `setAttr`, and documented the Angular hosting pattern in `docs/STYLE-GUIDE.md`.
