# Changelog

All notable changes to `@voidbrain/bricks` are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0 a minor version may break: each entry says what breaks and how to move.

`npm run check:changelog` fails when the version in `projects/bricks/package.json` has no `## [X.Y.Z] - YYYY-MM-DD` heading here. The release that publishes a version sets its date to the release day.

A change adds its entry as its own file in `changelog/unreleased/`, never as a line here, so open PRs do not conflict (B-064): the file is named by its record ID and a short slug (`F-001-T01-widget.md`) and holds one or more `### Added`, `### Changed`, `### Removed`, `### Fixed` or `### Breaking` headings, each with `- ` lines; `npm run check:changelog` checks it. One fragment per record and PR: a second PR for the same record uses a distinct slug; only `.md` files are fragments (dotfiles are ignored). The release PR runs `npm run changelog:release -- X.Y.Z`, which puts the lines under `## [Unreleased]` and then every fragment, by file name, under `## [X.Y.Z] - YYYY-MM-DD` and deletes the fragments; the release PR then adds its one-line summary. A step whose acceptance asks for "CHANGELOG under Unreleased" (or a CHANGELOG line) meets it with a fragment.

## [Unreleased]

## [0.35.0] - 2026-12-16

### Added
- `bx-river` `tools` (B-054-T01, for 𖣂 NERV:B-352, default true): `[tools]="false"` leaves the tools row (Zoom and Now) out so a host draws them in its own toolbar; `[(zoom)]` still drives the river, `nowAway` (a model) says whether the now line is out of view, and `toNow()` scrolls to it.
- `bx-chat-popover` `bottomInset` (F-006-T24, for 𖣂 NERV:B-321-T01): the height in px of the page's own bottom panel (a bottom sheet, a docked detail panel); the floating button, the open panel and the phone's bottom sheet sit that much higher and the panel's max height shrinks by as much, at every width. Default 0: nothing breaks.
- bx-work-graph edge tones (F-017-T29, for 𖣂 NERV's Sephirot routes, nerv:F-130-T07): a `WorkGraphEdge` takes an optional `tone` (`ok`, `decision`, `dim`, `faded`) that draws that one line in `--bx-ok`, `--bx-warn`, `--bx-text-muted` or `--bx-border` with its own weight or dash and arrowhead, and adds the tone's word to the line's accessible name (`labels`: `toneOk`, `toneDecision`, `toneDim`, `toneFaded`; English taken, decision, conditional, not taken). The shared dependency lines take `tone` and `toneWords`. An edge without a tone is unchanged.
- `bx-gantt` moves (F-029-T05, for 𖣂 NERV:F-170-T13): with `movable`, a bar or a group row is dragged with the pointer (the others shift to show where it lands) or moved with its handle's keyboard path (Space picks up, arrows move, Space drops, Escape cancels, each step announced); a drop emits `itemMove` (`{ id, group, before? }`) or `groupMove` (`{ group, before? }`) and commits nothing. `draft` (item ids and group keys) marks the moved rows with a dashed outline and the word Draft, so the host shows Confirm and Discard; `moveLabels` holds every word, English by default. `moveGanttItem` and `moveGanttGroup` apply a move to the items. A group row's toggle now sits in a sticky cell beside its handle. On touch a drag starts from a handle or a bar. Nothing else changes without `movable`.
- `bx-calendar` draft steps (F-029-T14, for 𖣂 NERV:F-170-T33): a `CalendarItem`'s `draft` draws its card dashed and says `draftLabel` ("Draft" by default) before the title and in its name; `bx-step-card`'s `StepCardItem.draft` does it for any block card. Nothing breaks.
- A `neutral` chart tone (F-042-T01, for 𖣂 NERV:B-271-T01): `CHART_TONES` gains `neutral`, drawn with the new semantic token `--bx-series-neutral` (a grey, in every theme, light and dark, at least 4.5:1 on every surface), so nine series or projects get nine tones, none following the accent. Nothing breaks; a theme of a consumer's own defines `--bx-series-neutral` too.
- `bx-data-table` icon column heads and centred columns (F-044-T06, for 𖣂 NERV:F-166-T26): a `TableColumn`'s `icon` (a Bricks icon name or a short symbol) draws the head as the icon alone, its label and hint in a tooltip on hover and focus (Escape hides it), the label still its accessible name, sorting unchanged; `align: 'center'` centres a column's head and cells. Nothing breaks.
- `bx-data-table` `selectedRow` (F-044-T07, for 𖣂 NERV:F-166-T43): the row the host names is `aria-current` and drawn on a tinted surface with an accent bar at its start; none by default; sorting and folding keep it. Nothing breaks.
- Board shapes and lasso (F-054-T05, version 2 boards, for 🗿 Clay's tool palette): an `ellipse` item and a `line` item (from `x`, `y` to `x + w`, `y + h`, either way, at least 20 long; a `style` solid, dashed or dotted, no head; no link joins it), added by Add ellipse and Add line; the `resize` operation moves a line's end and the `arrow` operation sets a line's style (S by keyboard). A Lasso toggle draws a freehand loop on the board that selects the items it encloses (Shift adds). `boardSurfaceSchemaV2` takes the new kinds, a line's `style` and negative sizes for a line. New `lasso` icon.
- `bx-button` pressed toggle (F-061-T03): bound with `[(on)]` it reports `aria-pressed`, a click flips it, and the on state shows as a filled box with a bar under the text, not by colour alone; its text is its name (an icon beside it `aria-hidden`, B-024). Unset, a button is unchanged. Nothing breaks.
- `bx-photo-strip` (F-063-T01, for 🗺️ Hobo:B-003): photos as thumbnails (`PhotoStripPhoto`: `id`, `src`, `alt`) with a Remove button each, named with the photo's alt or its `removeLabel`, and a `bx-file-drop` to add more; `filesChosen`, `photoRemoved`, `busy` (a spinner, buttons focusable but inert), `error` (an alert); focus goes to the next Remove button, or the add button, when a removed photo leaves `photos`; `labels` (`PhotoStripLabels`, English by default). `bx-file-drop` gains `focus()`. Nothing breaks.
- The app shell a new Angular project starts from (F-064-T01, for project-harness:F-142): `docs/adoption/app-shell.md` names the version range, the CSS to load, the theme root and its attributes, the layout parts and a start example (`index.html`, `styles.css`, `app.ts`), linked from the README. Documentation only; nothing breaks.
- List surface (F-066-T01, for 🚁 FPVBuddy:F-009-T03's battery packs): `nerv-list-card`, a title and 1 to 50 rows, each with a `label`, an optional `detail` and its own `status` (`ok`, `waiting`, `error`; `LIST_ROW_STATUSES`), with `listSurfaceSchema` and validation in `validateSurfaceResult` (unique row ids), rendered by `bx-list-card` as one `bx-status-row` per row with the status in words (`ListLabels`: status words, `fallbackTitle`, `invalid`; English defaults) and by `bx-surface` (`labels.list`). A new component id, so the contract stays version 1. Nothing breaks.
- `bx-edit-table` (F-067-T01, for 🏗️ Blueprints:F-004-T01, the BOM page): rows edited in place like a small spreadsheet, bound with `[(rows)]` (`EditRow`), over typed columns (`EditColumn`: `text`, `number`, `link`, `yes-no`), each cell a native control named with its column and row ("Quantity, row 2"), the table named by `caption`; Add row (focus to its first cell) and a Remove button per row (focus to the next Remove, or Add row); the up and down arrows (not in a number cell, which steps) and Enter move to the same column in the next row; a typed link that is not http or https stays in its cell marked invalid and never reaches `rows` (`isLink`). Tab-separated rows pasted from a spreadsheet are added at the end (a header line and blank lines skipped, plain decimals with a decimal comma taken, 1,000 or 12.345 refused as ambiguous), at most 1,000 per paste, and announced with how many were left out; a bad cell is named with its row and column in an alert and nothing is added. `parsePastedRows` reads such a paste on its own; `labels` (`EditTableLabels`, English by default). Nothing breaks.
- `bx-markdown-editor` (F-067-T02, for 🏗️ Blueprints:F-004-T01, the BOM page's notes): a labelled text area (`label`, `hint`, `rows`) bound with `[(value)]` and a named Preview region that renders the Markdown as it is typed: headings (a `#` heading at `headingLevel`, default 3), paragraphs, bullet and numbered lists, fenced code (an unclosed fence is text), bold, italic (not inside snake_case words), inline code and http, https or mailto links. It is drawn as text by the template, never as HTML, so raw HTML in the input shows as typed; `parseMarkdown` reads the same subset in linear time into blocks on its own. `labels` (`MarkdownEditorLabels`: `preview`, `empty`, English by default). No new dependency. Nothing breaks.
- `bx-line-chart` `fullPointTime` (F-069-T01, for 🛒 Grover:F-029-T05): on a time axis, each point's name, the readout and the data table say the full date and time, `YYYY-MM-DD HH:mm` in `timeZone` (UTC or the viewer's zone), on any span; the ticks keep their short labels. `formatChartStamp` in `chart-base`. Off by default: nothing changes.
- `bx-group-panel` item actions (F-072-T01, for 𖣂 NERV:F-185-T18): `itemActions` (step id → `MenuItem`s) puts a ⋯ button on those steps, named `labels.itemActions` (default "Actions for") plus the step's id and title, opening its own `bx-menu`; a choice emits `itemAction` with `stepId` and `action`; Escape inside the menu no longer closes the panel. Nothing breaks.

### Changed
- `bx-work-graph` keeps a card's hover highlight for 150 ms after the pointer leaves it (B-022-T01, reported by 𖣂 NERV): moving to the next card no longer flashes the normal state in the gap, and `nodeFocus` emits `null` after the same delay; focus moves still switch at once. Nothing breaks.
- `bx-filter-chip` (F-061-T03): its options are pressed `bx-button`s (`aria-pressed`) in place of `bx-toggle` switches (`role="switch"`, `aria-checked`), as F-061's Check asks; `[(on)]` and every input are unchanged. A consumer test that finds an option by the switch role now finds it as a button.

## [0.34.1] - 2026-12-15

### Fixed
- `bx-sunburst-chart` readout (B-017-T01): a pointer zoom (a click on an arc or the centre) moves focus to the centre, not to the first arc, so the readout no longer holds that arc's path after the click; leaving the drawing clears the hover. Keyboard zoom (Enter, Escape) still focuses an arc. A long chart legend label wraps left-aligned and its value ("10.7 h · 3 %") never breaks inside itself.
- `bx-bar-chart` bar names (B-065-T01, for 🚁 FPVBuddy#125): each bar's category text now comes before its value in the DOM, so its name ("2026-12-07: 3") contains its drawn text in order and axe's label-content-name-mismatch (WCAG 2.5.3) passes; the chart looks the same. A bar whose category is cut is named by the drawn text and value, then the full category in parentheses. Nothing breaks.

## [0.34.0] - 2026-12-15

### Added
- `bx-input` and `bx-select` numbers and empty values (F-077-T01, for 📟 Grover:F-020-T03): a `number` `bx-input` bound to a number or null gives a number, or null when emptied (bound to a string it keeps giving strings), and shows null as empty; `inputMode` sets the phone keypad (`InputMode`: `decimal`, `numeric` and the rest); `SelectOption` values may be numbers or null (`SelectValue`) and `bx-select` gives back the chosen option's own value. Nothing breaks.
- `bx-batch-band` and `bx-river` owner kinds (F-074-T01, for 𖣂 NERV:F-178-T12): a step's `ownerKind` (`do` or `decide`, `OwnerKind`) draws 🧑‍🔧 or 🤔 (`OWNER_KIND_MARK`) on the band's step tick and the river's pool chip, said "yours to do" or "yours to decide" (new words `ownerDo`, `ownerDecide`); it implies `owner`, and the `owner` flag alone keeps its 🧑 and "yours". Nothing breaks.
- `bx-calendar` `landings` (F-073-T01, for 𖣂 NERV:F-191-T04): merge trains and single PRs (`CalendarLanding`: `kind` train or pr, `prs` count, expected merge time `at`, `state` queued, running, merged or failed) as buttons in each day's own landings lane, in the week, month and planner, ordered by time, the state in words and repeated by the border; `lanes.landings` heads the lane, `landingLabels` takes the host's words, a click or Enter emits `landingSelect`. Nothing breaks.
- `bx-language-switch` (F-070-T01, for FPVBuddy:F-108-T02): a named radio group of language codes (`EN | IT` by default; `options` for others) on native radios, so Tab and the arrow keys are the browser's; `[(value)]` carries the code, `label` names the group in the host's language, `disabled`; each option is named by its language in its own words. Nothing breaks.
- `bx-file-drop` (F-043-T01, for 🏗️ Blueprints:F-004-T02): drop files on a zone or choose them with the native picker from a real button (keyboard and screen readers); `accept` and `maxBytes` refuse a file with its name and a visible, announced reason, and the rest come out as `filesChosen`; the picker is cleared after each choice; the hint describes the button; `multiple` (off refuses the extra files with a reason), `disabled` (`aria-disabled`, focus kept) and `labels` (`FileDropLabels`, English by default). Nothing breaks.
- `bx-mock-compare` (F-052-T01 and T02, for 𖣂 NERV:F-181-T34 and 🗿 Clay:F-001-T04): approved mock pictures (`MockPicture`: `src`, `alt`, `caption`, an optional `date` with its ISO `datetime`) beside the latest built screenshot, or an empty slot that says `emptyLabel`, in a grid that wraps at 320 px; a match line in the host's words (`state`), coloured by `matches` and never by colour alone. With a screenshot, a Beside | Over switch (`[(mode)]`): Over lays the screenshot on the chosen mock picture (`[(chosen)]`, a Mock select when there are several) with a labelled fade slider 0 to 100 % (`[(fade)]`, keyboard and pointer).
- Board surface version 2 (F-054-T01, T02, for 🗿 Clay:F-002-T05, the NERV ecosystem schema): `nerv-board-card` takes `version: 2`, with a free `text` label item and a `project` card item (title, `icon` as a Bricks icon name or an emoji, `description`), and the operations `resize` (Alt with arrow keys or the corner handle of a selected item) and `describe` (D on a project card). `applyBoardOps` takes the board's version as a third argument (default 1); `boardSurfaceSchemaV2`, `BOARD_ITEM_KINDS_V2`, `BOARD_OP_KINDS_V2`. Version 1 boards are unchanged and still refuse every version 2 kind, field and operation.
- Board arrows (F-054-T03, T04, version 2 boards): a link's `style` (`solid`, `dashed`, `dotted`; solid when missing) and ends fixed to an item's side (`fromSide`, `toSide`: `n`, `s`, `e`, `w`), set by the `arrow` operation (null aims an end at the centre again); ends that share a side spread 12 units apart around its midpoint, ordered so they do not cross, and follow the item when it moves or resizes. A Connections disclosure under the board says each style in words and sets style and sides by keyboard; an arrow's end handle dragged near a side snaps to it.
- `bx-step-card` row on two lines (F-033-T26): `twoLines` puts the project mark, category icon, ID and title (cut with an ellipsis) on the first line and the item's `stateWord` then its `meta` (at the end) on the second, both muted and cut; the name is unchanged.
- `bx-theme-switch` (F-056-T03, for 🗿 Clay:F-001-T06, one mock seen in each theme): Theme, Mode and Accent selects over the themes API: every theme in `VARIANT_THEMES`, the mode choices auto, dark and light, and only the accents `THEME_ACCENTS` allows for the chosen theme; each choice checked by `themeChoice` and bound with `[(choice)]`; given a `target` element it sets that element's theme, mode and accent attributes live (`applyThemeChoice`, auto following the system). `idPrefix` names the three select ids. The catalogue's own switcher is now this part (and offers auto).
- `bx-river` `trainMeter` (F-033-T27, default on, as the owner kept it on 2026-12-11) and a `RiverTrain`'s optional `started` (the host's words, "22:10") after `labels.started` ("started").
- `bx-gantt` item `colorToken` (F-029-T16, for 𖣂 NERV:F-170-T36): with `areaOrder`, a CSS custom property (such as `--app-area-2`) the bar, its group swatch and its folded summary draw in place of the area's slot colour (a group takes its first item's token), so a host's own area colours show; the pattern still comes from `areaOrder`, and a value that is not a custom property is ignored. `WorkGraphAreaStyle` gains the same optional `colorToken`, which `bx-step-card` draws. Nothing breaks.
- `bx-filter-chip` (F-061-T01, for 𖣂 NERV's panel-head project filter, F-217): a chip that reads "3 of 11 projects" ("All projects" with every option on) and opens a panel of `bx-toggle`s, one per option (icon hidden from the name, the label read as text), with a reset that switches every option on; `[(on)]` two-way, Escape or a click outside closes it and returns focus to the chip; `noun`, `ofWord`, `allText` and `resetLabel` translate it. Nothing breaks.
- The `face` icon (F-033-T25): a line face on the 24 px box, for the owner's session in `bx-calendar`'s planner.
- `bx-stat` `tone` and action slot (F-006-T23, for 🛒 Grover's stat tiles): `tone` `ok`, `warn` or `bad` colours the tile's start edge from the theme's tone tokens and says the tone in a `bx-badge` beside the value (`toneWord` in the host's words, Italian or English); `[bx-stat-action]` content sits at the tile's foot. Nothing changes without them; nothing breaks.

### Changed
- `bx-river` trains (B-055-T01, for 𖣂 NERV): a train's head is a button that emits `trainOpen` with the train (Landing zone and past rows; a past row's click still folds it too); PR links open in a new tab (`target="_blank"`, `rel="noopener"`) and say so to screen readers with `labels.newTab` (default English "opens in a new tab"). Breaks: `RiverLabels` has the new required `newTab`; a host that passes its own words (Italian) sets `newTab` too, or screen readers hear the English default.
- `bx-batch-band` stacked as NERV's approved mock (F-033-T26, for 𖣂 NERV:F-181-T33): a stacked band draws no step icons; its done steps fold first into "✓ N done", at most `openCards` (default 4) open steps show as two-line cards and the rest fold into "+ N more" (`labels.more`); a queued stacked band folds every card into "8 steps · 16 h" (`labels.stepCount`, `labels.hours`) that opens on a click.
- `bx-river` Landing as NERV's approved mock (F-033-T27, for 𖣂 NERV:F-181-T33): the zone head carries each landing train and its merged count at its right end ("Train #1478 · 1 of 3 merged"); the train is one bordered box, its head (label, state badge, "started 22:10 · about 22:40") over one row of PR chips, with the meter between them unless `trainMeter` is off; the meter's words moved to the zone head.
- `bx-calendar` planner cells as NERV's approved mock (F-033-T25, for 𖣂 NERV:F-181-T33): the night first and the session beside it in one row of icons down to a cell about two icons wide (it stacked them below 6em before), every cell of a row as tall as the tallest, the session as the `face` icon, and a chip too narrow for its time shows its icon alone (the time stays in its name and title).

### Fixed
- `bx-calendar` planner chips' time (B-044-T02, for 𖣂 NERV:B-326-T01, the 320 px plan column): the time paints above the night chip's state words, which sat over it and left axe unable to decide its contrast. Nothing else changes.

## [0.33.0] - 2026-12-13

### Added
- `bx-toolbar-overflow` (F-006-T22, for 𖣂 NERV:F-181-T35): the controls a narrow toolbar row cannot fit behind a ⋯ button named by `label` (`aria-expanded`); it opens a popover under the button at the inline end holding any projected controls (a switch, a button, a form opener); Escape or a click outside closes it and focus inside goes back to the button. `bx-toolbar`'s arrow keys skip controls inside a `hidden` element. Nothing breaks.
- `bx-calendar` planner as NERV's approved mock (F-033-T23, for 𖣂 NERV:F-181-T33): `showLabel` (default on) can leave the title out, `dayMarks` (default on) the Day off and Holiday buttons, `weekFrom: 'anchor'` (default `'monday'`) starts the week on the anchor day with the weekday names in that order, host controls marked `bx-calendar-tools` sit at the far end of the head row beside Week | Month, and `legend` puts one muted line in the host's words under the days. Nothing changes by default.

### Changed
- `bx-batch-band` step ticks as NERV's approved mock (F-033-T24, for 𖣂 NERV:F-181-T33): each step sits in an equal box on one row: done a ✓ on a green tint in a green frame, the step now a filled dot in a doubled accent ring, the owner's step its face icon in a violet frame, each step to do an empty circle; the "you" mark is a small violet tag over the box's top corner. Two new icons, `dot` and `circle`. Each step's name keeps its state in words. Breaks: the step now is no longer the `runner` icon and a step to do no longer `chevron-right`; the step list no longer wraps.

### Fixed
- `bx-river` opens about as fast as 0.31.0 again (B-056, found by 𖣂 NERV:F-181-T33): 0.32.0's pool head runs across the river between the bands and the pool, so every line from a band to the pool crossed it and each route searched the whole grid; NERV's River opened in about 420 ms against 160 ms on 0.31.0. A route now counts the full-width texts it must cross from the start, the river keeps its routed lines when the host sets equal inputs again (0.32.0 routed twice per open), and the search uses plain loops and typed arrays. Routing NERV's River takes about 30 ms, not 2 × 140 ms; the River opens in about 210 ms. Every line is drawn where it was. Nothing breaks.

## [0.32.0] - 2026-12-13

### Added
- `bx-river` time axis (F-033-T20, for 𖣂 NERV:F-181-T33): a `RiverBatch` takes an optional `start` (epoch ms) and `day` (the host's words, "Fri 12"), and a `BatchBandItem` an optional `time` (the host's words, "07:30"). Once any band has a start a narrow rail left of the queues shows each row's time, the new `nowTime` input ("22:30") beside the running bands, and a day line with its calendar icon runs across the queues where the day changes. With a start on every queued and future band they sit at their times after the running bands (one row per start, no Queued zone, the Running label gives way to the rail); else the zones keep their order and each shows its earliest start. No rail and nothing else changes without a start.
- `bx-batch-band` and `bx-river` heads as NERV's approved mock (F-033-T21, for 𖣂 NERV:F-181-T33): a `BatchBandItem`'s optional `note` (the host's words, "F-181-T13 now · F-170-T16 ~00:40") is one muted line under the step icons; a `RiverQueue`'s optional `meta` (its runner, "claude") is muted beside its name; `queueMenus` puts a ⋯ button on every queue head ("More for Queue A", new word `more`) that emits `queueMenu` with the queue's name and a point. `bx-batch-band` takes `showQueue` (default on).
- `bx-river` pool flow (F-033-T22, for 𖣂 NERV:F-181-T33): the pool's head shows `labels.pool` with a Flow | List switch (`[(poolView)]`, `'list'` by default, the first pass's grouped list; the type `RiverPoolView`). The flow draws each group as one row: its label in a left column with a ring on a line, its chips (an owner's chip outlined, its title kept in its name but out of sight) up to `poolRowLimit` and a "+ N more" chip that opens the row, a folded group as a bordered "21 steps · about 40 h · click to open", milestones as outlined ◆ chips, day lines between. A `RiverPoolGroup` takes optional `hours` for a counted group with no steps. Blocked and Parked close the pool on one line; with a pool, its head replaces the Future label. New words `poolView`, `flow`, `list`, `about`, `clickOpen` and `moreSteps` ("+ {n} more"). Nothing else breaks.

### Changed
- `bx-river` draws the past as NERV's approved mock does (F-033-T19, for 𖣂 NERV:F-181-T33): each landed train is one bordered row, "Train #1471 · landed 19:40 · 2 PRs · checks passed" (its label, its PR count and its checks in words), with its PRs in the row's title; a click opens it to its PR cells and the batches it carried (`aria-expanded`). No meter and no PR chips on a landed train; day lines stay. With landed trains the past's head is "▲ Past … by train": `labels.past` on the left and the new `labels.pastBy` ("by train") on the right. New words `pastBy`, `pr`, `prs` and `trainChecks` ("checks {state}"). Breaks: a landed train's batches show only once its row is opened, and the past's groups are `.bx-rv-past` with a `.bx-rv-past-row` button, no longer `.bx-rv-train` with a head and a meter.
- `bx-batch-band`'s head is one line (F-033-T21): label, queue, status badge, then its `time`, the count and the hours left ("21:30 · 3/10 done · 9 h left"), cut with an ellipsis when the column is narrow (the band's title and name keep every word); the meter stays under it (owner 2026-12-11) and a "you" mark sits above its icon, so the step icons keep to one row. In `bx-river` the queue heads sit under the now line, above the running bands, and each band leaves its queue's name to its column head (`showQueue` off; the name then ends with the queue). A band's name gains its `time` after the status. Breaks: a river band's accessible name no longer has the queue second ("B·1, waiting, …, Queue B"), and the counts are no longer under the meter.

## [0.31.0] - 2026-12-13

### Added
- `bx-river` trains say more for a host's Landing zone (F-033-T17, for 𖣂 NERV:F-191-T03): a train's optional `jobs` (`RiverTrainJob`: `name`, `state`, optional `detail` and `href`) show each CI job by name with its state in words (`RIVER_JOB_STATES`: queued, running, passed, failed, rerun, cancelled, the last "cancelled with no runner" by default), a failed job's name a link to its run; optional `reruns` ("2 reruns", "1 rerun") and `expectedMerge` (the host's words) in the train's head; a PR cell's optional `projectMark`, `projectLabel` and `title` beside its ID, the whole as its tooltip. New words `jobs`, `rerun` and `reruns`. Nothing breaks.
- `bx-river`: a running batch's optional `lands` (F-033-T18, for 𖣂 NERV:F-181-T18), the host's words such as "lands with the next train", draws an arrow up to the Landing zone with those words above its band, on one line with an ellipsis and the full text as its title; nothing is drawn without the field, on a batch that is not running, or while no train lands. Dependency lines go round the words. Nothing breaks.

## [0.30.1] - 2026-12-13

### Fixed
- `bx-river` routes its dependency lines in well under a second on a tall river (B-053-T01, found by 𖣂 NERV:B-346 on NERV#1564): a river the live index's shape (8 bands, a folded group, about 1150 milestone labels, 44 lines, 34 000 px tall) took about 15 s to 28 s per route and routed three times as it opened; now about 60 ms. Each run is tested only against the cards and texts near it, the tracks run beside the rows of cards but no longer beside every text (texts stay obstacles: no line crosses one), and the river routes once its width is known, not before. A line may take the mirror image of its old route at the same length (one line in the catalogue river leaves its band on the other side). Nothing breaks.

## [0.30.0] - 2026-12-13

### Added
- `bx-river` folds (F-033-T15, for 𖣂 NERV:F-181-T28, owner 2026-12-12): every pool group with steps and every milestone given the new optional `steps` (the pool step ids it waits on) is a fold button (`aria-expanded`, click, Enter or Space) named by its label, its count and its hours, the sum of its chips' hours read from their `meta` ("next week · 6 steps · 7 h"); a milestone unfolded lists its steps as chips. The open groups and milestones are `[(openGroups)]` (ids; null, the default, keeps groups without a `count` open), so the host keeps them on the device. A folded group's dependency lines end at its head instead of at hidden chips. New words `step` (a count of one) and `hours`. A group with steps now always shows its count and hours in its label; nothing else breaks.

### Fixed
- `bx-river` routes its dependency lines again when the host switches an input that moves the cards (B-052-T01, found by 𖣂 NERV:B-343-T01 with its All steps toggle): the stacked look, the pool and its folded groups, milestones, trains, Blocked, Parked, lanes and the A/B split; the lines no longer end where the cards were. Nothing breaks.

## [0.29.0] - 2026-12-13

### Added
- `bx-work-graph` queue layout for a host's Graph (F-017-T27, for 𖣂 NERV:F-164-T48 sitting 2, the Graph tab on Bricks): a node's optional `shortName` (for example the step ID without its project) names its move buttons and lines ("Move later F-001-T01"); `cardHeight` gives the cards the host's height, so a `nodeTemplate` body shows a title on up to three lines (the default title wraps on up to three lines too); `dashedKinds` draws the edge kinds the host names dotted (`2 4`), so order lines do not read as dependencies; `bx-step-card` takes host actions (`[bxStepCardActions]`) in a foot beside its meta.
- `bx-work-graph` matrix cells draw each step as the full `bx-step-card` (F-017-T21, for 𖣂 NERV:F-164-T48, whose Kanban keeps its marks on Bricks): the host's `nodeTemplate` body, the checkbox (`selectedIds`, `selectionToggle`), the ⋯ menu, the Menu key, Shift+F10 and a right click (`menuRequest`) and the move buttons (`movable`, `move`), as on the queue layout, in place of a plain id and title button; `focusNode` focuses a matrix card's title.
- `bx-work-graph` host content in the matrix (F-017-T23, for 𖣂 NERV:F-164-T48, which shows "n hidden · Show" in its Done and To verify heads and a recap in folded cells): `matrixHeadTemplate` draws the host's content after a row or column head's words (given the head's steps, `kind` and `key`), outside its fold button; `matrixFoldTemplate` draws a folded cell's recap (given its steps, `row` and `column`) as a button that unfolds the cell, in place of an empty cell.

### Changed
- `bx-river` side rails (F-033-T16, for 𖣂 NERV's river, owner 2026-12-13: "go side rails then. more space between queues cards"): a dependency line leaves its row (a band, or a line of pool chips less than 8 px apart) at the left or right edge, runs in a rail lane beside its column, crosses only through the gaps between rows and enters the target's row from the side, ending at the row's edge instead of the exact chip; it never crosses a text (zone labels, day lines, group labels, milestones, starts, the now label) or the pool's time axis. Order lines (one batch to the next in a queue) still run from bottom edge to top edge. `routeLines` takes an optional fifth argument, `obstacles` (boxes no line crosses), reads a line's `kind` (`queue` for an order line), and its `gutters` are now every rail lane's x (no longer a centre with three lanes around it). The queue columns are further apart: the new token `--bx-river-gap` (2.5rem, was `--bx-space-3`) sets the gap. Nothing else breaks.
- `bx-work-graph` move buttons sit in the card's foot beside the meta words, moving above or below them when the card is narrow, never over them (F-017-T27). The card meta no longer repeats the state word when the slack is unknown ("ready · 1h", was "ready · 1h · ready"), and a done card with no actual hours says "done" once (was "done · done"). Nothing breaks.

## [0.28.0] - 2026-12-12

River lines in the gutters (B-049), the Graph's waiting mark and card menu (F-017-T25, F-017-T26), thin scrollbars under data-bx-host (B-050), for 𖣂 NERV (owner 2026-12-12). `routeLines` takes a required `bounds` argument.

### Added
- `bx-work-graph` card menu on a right click and a touch long press (F-017-T26, for 𖣂 NERV:F-164-T48, which opens its card menu these ways today): besides the ⋯ button, the ContextMenu key and Shift+F10, a right click on a card and a touch held 500 ms (drifting less than 8 px) emit `menuRequest`; the browser's own menu is suppressed only while `menu` is on.
- `bx-work-graph` and `bx-step-card` waiting mark (F-017-T25, for 𖣂 NERV:F-164-T48, the Graph tab on Bricks): a node's or item's optional `waiting`, the host's words for a step done but not finished (in an open PR, to verify), draws the full card with diagonal stripes and a muted id and title, restored on hover and focus, and shows the words on the card so the pattern is never the only cue.

### Fixed
- Scrollbars under a host wrapper (`data-bx-host`, no theme) are thin and hidden until hovered or focused, then drawn in `--bx-scrollbar-thumb` from the host's colours, as under a theme root (B-050-T01, for 𖣂 NERV's views, which map the tokens on their own wrapper); nothing else of the foundations applies there.
- `bx-river` dependency lines no longer cross a band, a step card or a pool chip, leave the river or run in bundles (B-049-T01, for 𖣂 NERV:B-343-T01, owner 2026-12-12 with two River screenshots): `routeLines` finds each route on a grid of tracks in the gutters between columns, beside every card and chip and in the gaps between rows, inside the river's own box (its new `bounds`), and gives each line its own track, never closer than 2 px to another on a common run.

## [0.27.0] - 2026-12-12

Toolbar, table and chart fixes for 𖣂 NERV (owner 2026-12-12): bx-toolbar on one row (F-051), table order column (B-047), short cells on one line (B-046), 36 distinct chart series (B-048), the planner chip's time (B-044) and stacked river card clicks (B-041). **Behaviour change:** bx-data-table cells no longer wrap unless their column sets `wrap`; mark long-text columns.

### Added
- `bx-toolbar` and `bx-toolbar-group` (F-051-T01, for 𖣂 NERV's Workshop toolbar, owner 2026-12-12: "i asked you to separate buttons but to use toolbars, not to go new line"): a named `role="toolbar"` whose groups sit on one row apart by a themed separator (new tokens `--bx-toolbar-gap`, `--bx-toolbar-separator`), a whole group moving to the next line only when the row is out of room; one tab stop with ArrowLeft, ArrowRight, Home and End across the groups, the keys left to text fields and selects; labels beside their controls. Nothing breaks.
- `bx-data-table` order column (B-047-T01, for 𖣂 NERV's Summary areas and records tables, owner 2026-12-12: "when you order by another how do you reorder by priority?"): a `TableColumn` with `order` holds the host's own order (a rank number); it is shown, sortable and the default sort, so before any click and after a header's third click its header says ascending (`aria-sort`, chevron) and the rows come in the host's order; its own first click reverses it. Without an `order` column nothing changes.

### Fixed
- Chart series past six no longer repeat the first ones (B-048-T01, for 𖣂 NERV's Summary chart of eleven projects, owner 2026-12-12: "shouldnt project color pattern be unique?"): `seriesPattern` steps the fill pattern once per full turn of the six default tones, so the first 36 series of `bx-stacked-bar-chart` and `bx-donut-chart` each have their own tone and pattern pair in the chart, the legend and the data table; the first six look as before. Series seven to twelve change pattern.
- `bx-data-table` no longer breaks short cells over several lines (B-046-T01, for 𖣂 NERV's Summary records table, owner 2026-12-12): every cell stays on one line (IDs with their icon, numbers, counts, days, states, actions), and only the column marked with the new `TableColumn` `wrap` (a title or description) wraps and takes the remaining width (at least 12rem); a table wider than its box scrolls sideways. Breaking for hosts that relied on long text wrapping in any column: mark that column `wrap`.
- `bx-calendar` planner chips with a start time fit a narrow cell (B-044-T01, for 𖣂 NERV:B-326-T01, the 320 px plan column): a chip narrower than 4em, too narrow for its icon and time on one line, shows the time alone, so it no longer wraps to a second line that overflows the square cell (axe could not judge the time's contrast). The chip's name is unchanged. Nothing breaks.
- `bx-river` passes a stacked band's step card click on (B-041-T01, found by 𖣂 NERV:F-181-T16, river v2 Stack): a click on a step card in a band's stacked look now emits the river's `stepOpen` with the card's id, as pool chips and Parked rows do. Nothing breaks.

## [0.26.0] - 2026-12-12

Work graph parts for 𖣂 NERV's Graph tab (F-017-T17..T20: matrix fold, To verify column, treemap by category and size, move buttons), bx-gantt area colours (F-029-T04, listed under 0.25.0 by mistake and shipped here, B-045) and the treemap label fix (B-043).

### Added
- `bx-work-graph` matrix heads fold (F-017-T17, for 𖣂 NERV:F-164-T48, the Graph tab on bx-work-graph): each row and column head is a button with `aria-expanded` that folds its cells; a folded head shows how many cards it holds, and a folded column narrows. The fold comes in through `matrixFolded` (`WorkGraphMatrixFold`: `rows` and `columns` keys) and goes out through `foldChange` with the whole fold, so the host keeps it. Nothing breaks.
- `bx-work-graph` Kanban To verify column (F-017-T18, for 𖣂 NERV:F-164-T48): `WorkGraphKanbanColumn` gains `to-verify` (merged, only its closing left), drawn right after `in-pr`; the Kanban column heads come from the new `inProgress`, `inPr`, `toVerify` and `planned` words (`done` reused; English defaults keep today's text, To verify reads "to verify"); `showToVerify` false drops the column and puts its cards in Done (`layoutMatrix`'s new `toVerify` option). Breaking for hosts that list every `WorkGraphKanbanColumn` in a `Record` or a `switch`: add `to-verify`.
- `bx-work-graph` treemap by category, sized by hours or steps (F-017-T19, for 𖣂 NERV:F-164-T48): `WorkGraphTreemapColorBy` gains `category` (a node's `categoryLabel`, else its `categoryIcon`): one tone per category, each box shows its category icon, and the legend names each category beside its icon (`WorkGraphLegendItem.iconName`), so the boxes read without colour; the new `treemapSizeBy` (`hours` by default, or `steps`, one equal box each; `layoutTreemap`'s `sizeBy` option). `bx-step-card` in `box` size shows a category icon when the item has one. Breaking only for typed hosts that switch over every `WorkGraphTreemapColorBy`, or call `workGraphColorLegend` through a narrowed type: add `category`.
- `bx-work-graph` Move earlier and Move later on a card (F-017-T20, for 𖣂 NERV:F-164-T48, the Graph tab's move buttons): with the new `movable` input each open card in the queue, situation, fixed and free layouts shows two small icon buttons, named "Move earlier {id}" and "Move later {id}" from the new `moveEarlier` and `moveLater` words; a press emits `move` with the card's id and `direction` (`earlier` or `later`), and the host decides the new order. The first open card cannot go earlier and the last cannot go later (`aria-disabled`); done cards have none. Off by default: nothing breaks.
- `bx-gantt` area colours and patterns (F-029-T04, for 𖣂 NERV's Timeline, owner 2026-12-07: "uses ids and not using colors / stripes"): with an `areaOrder` input each bar and group takes `workGraphAreaStyle` (`WORK_GRAPH_AREA_COLORS` × `WORK_GRAPH_AREA_PATTERNS`) from the item's new `colorKey` (else its `group`), so an area looks the same in the work graph and the timeline; a group shows a swatch and its display name, the item's new `groupLabel`, apart from its key; `bx-step-card` in `bar` size draws its area's pattern. Without `areaOrder` nothing changes.

### Fixed
- `bx-step-card` boxes (the treemap's) read their ID and title apart (B-043-T01, found by 🧱 Bricks Queue B batch 17 running axe on `bx-work-graph`'s treemap): a space now follows the mark, the category icon and the ID, and a box with a category icon has its label in its name, so the name holds the visible text (axe Label in Name).

## [0.25.0] - 2026-12-12

River, calendar and colour fixes for 𖣂 NERV: dependency lines in bx-work-graph's style through one shared part (B-040), thin themed scrollbars (F-048), a host slot in the gantt bar (F-049), a code block with Copy (F-047), dark-host control colours (B-037), tooltips inside their panel (B-038), calendar chips with their text and day deselect (B-039, B-042), Stack card clicks (B-041) and row card fixes (B-033, B-034, B-035).

### Added
- `bx-gantt` bar actions and an optional title (F-049-T01, for 𖣂 NERV B-327: the Timeline's own controls in the gantt's bar): content marked `bx-gantt-actions` is drawn in the bar after the zoom, navigation and view groups, in their order and wrapping with them on a phone; `showTitle` (true by default) set to false leaves the visible title out, while `label` still names the control groups and the chart. Nothing breaks.
- Thin themed scrollbars (F-048-T01, 𖣂 NERV owner on the river's two side-by-side scrollbars: "hide them when not scrolling"): every scroll area under a theme root draws thin scrollbars in `--bx-scrollbar-thumb` and `--bx-scrollbar-track` (new component tokens) only while it is hovered (a wheel or a drag) or holds keyboard focus; hidden, they keep their room, so nothing shifts. Mono keeps them visible, and forced colours use the system's. A programmatic scroll with neither shows none. Nothing breaks; a host scroll area under a theme root takes the style too.
- `bx-copy-block` (F-047-T01, for 𖣂 NERV F-207-T01, the commands and chat text an owner step asks to paste): monospace text on the sunken surface with a copy button named in the host's words (`copyLabel`); the button puts exactly `text` on the clipboard and a polite status says `copiedLabel` ("Copied"); long lines scroll inside the block at 320 px. A new `copy` icon.

### Fixed
- `bx-calendar`'s planner deselects its day (B-042-T01, 𖣂 NERV owner on the river's plan column: "once i click a day i cannot deselect"): a click (or Enter or Space) on the selected day, or Escape in the grid, sets `selectedDay` to null and emits `daySelect` with null, in the week and the month. Breaking for typed hosts: `daySelect` now emits `string | null`.
- `bx-river`'s queue heads no longer start with a stray ">" (B-035-T01, found by 𖣂 NERV Queue A batch 31), and a later queue's name and start read as two words.
- `bx-step-card` rows keep their whole title and their meta inside the row at phone width (B-034-T01, found by 𖣂 NERV:F-181-T13 at 390 px: the title shrank to 0 px and the meta ran past the button; 𖣂 NERV's owner: "items can say more, be bigger"): the title wraps instead of ending in an ellipsis, and a row too narrow for its meta puts it on a second line. Rows with a long title are taller. 𖣂 NERV can drop its `.bx-sc-meta-text` workaround after the release.
- `bx-step-card` rows read a word or letter project mark apart from the ID (B-033-T01, found by 𖣂 NERV:F-181-T10: "AlphaAlpha:F-001-T21" failed axe Label in Name): a space follows the mark, and a mark with a letter in it (a word, or a letter such as 𖣂) that differs from `projectLabel` is named after the label, so the row's text stays a run of its name. An emoji mark reads as before.
- `bx-river` draws its dependency lines with `bx-work-graph`'s line style (B-040-T01, 𖣂 NERV owner on the river: "overlapping, weird start end point, no arrows"): both now use one shared part (STYLE-GUIDE, "Dependency lines"), with the arrowhead, the 12 px hit path, a name per line ("Line from a2 to b1", from the new `lineFrom` and `lineTo` river labels) and a new `lineSelect` output. Each line runs from the bottom edge of the card needed to the top edge of the card that waits (or its pool chip), through the gaps and the gutters between queue columns, never over a card, and parallel lines are spread apart. Breaking for hosts that styled or queried `.bx-rv-line` (`data-kind`, `data-strong`): the lines are `.bx-wg-line` groups (`data-edge-kind`, `.lit` for the selection's, `data-role="waits"` dashed), and they are now in the tab order.
- `bx-calendar` chips no longer cut their words (B-039-T01, 𖣂 NERV B-326: "O." in the 320 px planner, "19:00 Propo…" in the Timeline's Month): a month or planner chip shows its layer icon (session or night), its start time and its words, wrapped; a chip too narrow for words (under 4.5em) shows only the icon and the time, and a narrow planner cell stacks the session over the night. The words stay the chip's accessible name and title (a night chip now has an `aria-label`). The month grid fills the calendar's width instead of stopping at 42rem.
- `bx-icon-button`'s tooltip stays inside its container (B-038-T01, 𖣂 NERV B-325: the river group panel's close tooltip ran past a 320 px column, scrolled it sideways and looked like a second button): it aligns to the button's end when the button sits in the inline-end half of its clipping container, stays inside that container and the screen, and is drawn as text on `--bx-text` with no border.
- A host that remaps the semantic tokens on its own wrapper (B-037-T01, 𖣂 NERV B-299: the river's Zoom select drawn white in a dark theme) marks it with the new `data-bx-host` attribute: component tokens are declared there too, so `bx-select`, `bx-input` and every other control resolve from the host's colours instead of keeping the theme root's light ones. Set the wrapper's `color-scheme` to its mode as well (STYLE-GUIDE, "Themes"). A browser test fails for any select, input, textarea or button drawn light, or in the user agent's black text, in every theme's dark mode and in a dark host wrapper.

## [0.24.0] - 2026-12-11

Summary table, batch band and release parts for 𖣂 NERV: bx-data-table folding group rows, the area cell's colour token and the meter cell (F-003-T09, F-044-T02, F-044-T03), skipped and carried steps on batch bands (F-033-T14), bx-swipe-confirm (F-046-T01), the publish step retrying Sigstore (B-030) and the combobox test fix (B-036).

### Added
- `bx-swipe-confirm` (F-046-T01, for 𖣂 NERV F-191-T10): swipe to confirm a consequential action, with a tap fallback. A drag of the thumb to the end of the track (pointer or touch) emits `confirm` once; a partial drag springs back; a button beside the track, named with `label`, confirms by a tap, a key or a screen reader (the track itself is hidden from readers); `hint` gives the track's words; `disabled`. After a confirm it stays done; draw a new one to ask again. Nothing breaks.
- `bx-data-table` group rows that fold (F-003-T09, for 𖣂 NERV F-198-T07): a row's `group` names the id of its group row; the group row's first cell gets a chevron button (named with the row, `aria-expanded`) that folds the rows under it, and `[(folded)]` binds the folded group ids, so the consumer keeps them across reloads and offers Expand all and Collapse all. A sort keeps each row under its group row. Rows without a group draw as before. Nothing breaks.
- `bx-data-table` area cell colour token (F-044-T02, for 𖣂 NERV F-166-T30): `TableAreaCell` takes `colorToken`, any CSS colour custom property (such as `--app-area-3`), instead of `colorSlot`, so a consumer draws its own area colours without overriding Bricks tokens; a name that is not `--name` draws no colour. The square's border keeps 3:1 as before. Nothing breaks for `colorSlot` users; `TableAreaCell` is now a type alias of the two forms.
- `bx-data-table` meter cell (F-044-T03, for 𖣂 NERV F-198-T08): `TableMeterCell` (`value`, `max`, the number as `label`, `words` naming the bar for screen readers, an optional `colorToken` for the bar) draws a `bx-meter` beside its number; the column sorts by `value`; a group row can carry one; at 320 px the bar shrinks before the number wraps. Nothing breaks, except that a `switch` over `TableCell['kind']` meets the new `meter`.
- `bx-batch-band` and `bx-river` skipped and carried steps (F-033-T14, for 𖣂 NERV F-185-T19): a `BatchBandStep` may be `skipped` with a `reason` (↷, the reason in its tooltip and its name, not counted as done; the count reads "4 done, 2 skipped of 6"), and carry `carriedFrom` or `carriedTo` (`BatchBandLink`: the other batch's id and label), shown as a "from Q1·6" or "to Q1·8" link that emits `itemSelect` (`BatchBandItemSelect`: step and batch ids); `bx-river` emits it too. New words in `BatchBandLabels`: `skipped`, `skippedCount`, `of`, `from`, `to`. Nothing breaks, except that `BATCH_BAND_STEP_STATES` and a `switch` over `BatchBandStepState` meet the new `skipped`.

## [0.23.0] - 2026-12-11

River v2 parts for 𖣂 NERV: the Landing zone with trains, the future as a flow, batch band step icons, narrow queue columns with Stack and Now, the six-level zoom, lines without a selection, the what-if preview, and the planner calendar with session and night selection. Breaking for `bx-river` users: the zoom and the `days` input change (below).

### Removed
- **Breaking**: `bx-river`'s zoom is bx-gantt's six levels (F-033-T11, 𖣂 NERV owner 2026-12-11): `RiverZoom` is `GanttZoom` (`day`, `week`, `month`, `3m`, `6m`, `all`; Day by default), shown as a `bx-select` named Zoom; the Hours level, the genes view (the river no longer passes `genes` to its bands) and the − + buttons are gone, and so are `RiverLabels.hours`, `day`, `week`, `genes`, `zoomIn` and `zoomOut`. To move: give a level's word in `labels.zoomLevels` (keyed by level), and map a saved `hours` to `day` and `genes` to `week` or wider. From Month out the pool folds each group to its label and count (assumption, see F-033-T11).
- **Breaking**: `bx-river`'s `days` input, the `RiverDay`, `RiverNight` and `RiverMark` types and `RiverBatch.day` are gone (F-033-T08, 𖣂 NERV river v2: nights and owner sessions move to a calendar beside the river). To move: drop `[days]` and `day`; a future batch stays in the future zone's columns; give the work in no batch as `pool` groups instead, their `day` drawing the day lines.

### Added
- `bx-river` lines without a selection (F-033-T05, for 𖣂 NERV F-181-T08, owner 2026-12-09): every dependency line shows thin and muted (each batch or pool step from what it needs, and each batch from the one before it in its queue, the new `RiverLink` kind `queue`), the selected batch's lines stronger in the accent as before; a line to a step in no batch ends at its pool chip. `riverAllLinks(batches, pool)` gives every line. Nothing breaks, except that a `switch` over `RiverLink['kind']` meets the new `queue`.
- `bx-river` narrow queue columns, later queues, Stack and Now (F-033-T11, for 𖣂 NERV F-181-T20, river v2 second pass): queue columns take the new `--bx-river-column` token (15rem) and leave the river free width; `queues` also takes `RiverQueue`s (`name`, `start`): a queue with a `start` draws its head dashed with those words and a dashed start line before its first band; each head has a Stack toggle (`aria-pressed`, `labels.stack`) that emits `stackToggle` with the queue, and `stacked` (true, or a list of queue names) gives those bands `bx-batch-band`'s stacked look; a Now button (`labels.now`) shows while the now line is out of the river's view and scrolls it back. Heads, start lines and controls stay on one line.
- `bx-calendar` `sessionSelect` and `nightSelect` (F-033-T13, for 𖣂 NERV F-181-T10): a click or Enter on a session or a night itself (its chip in the month and the planner, its card in the week, timed or not) emits the `CalendarSession` or the `CalendarNightSlot`, so the host can open its group panel; a night chip is now a button. Moving a session by drag or arrow keys still emits only `sessionMove`. Nothing breaks.
- `bx-river` what-if preview (F-033-T12, for 𖣂 NERV F-181-T21; owner decision 2026-12-11: in place by default, a toggle to an A/B split, Apply or Discard in both): `changes` (`RiverChange`: a band, pool step or milestone id and the host's words) draws a change label in the warning tone with the words on each, and a dashed warning outline on a changed band; `whatIf` (`RiverWhatIf`: `summary`, the queue names and batch ids it `added`, drawn dashed in the accent, and an optional `baseline` `RiverPlan`) draws one summary line above the river with Apply and Discard (outputs `apply`, `discard`) and, with a baseline, a Side by side toggle (`[(whatIfView)]`, `RiverWhatIfView`: `inplace` or `split`) that shows the plan as a river of its own on the left and the what-if on the right, one column on a phone; new words `whatIf`, `apply`, `discard`, `split`, `plan`.
- `bx-river` the future as a flow (F-033-T08, for 𖣂 NERV F-181-T14; owner decision 2026-12-11): under the queues, a `pool` of `RiverPoolGroup`s (an estimate label, an optional `day`, `steps` as `RiverPoolStep`s or a `count`) drawn on a dashed accent line that continues the now line, each label a position on it, a day line (calendar icon and the host's date words) before a new day; a step is a chip (project icon, area square, id, title cut with an ellipsis, hours, 🧑 and the word for an owner step; its full text as the tooltip) that emits `stepOpen`, drags its id as `text/plain`, and emits `stepMenu` (id and point) on right-click, the context-menu key or Shift+F10; a group given as a count is a button that expands into its steps and emits `groupExpand` when it has none; `milestones` (`RiverMilestone`) draw as marked rows under their group; `parked` adds a folded Parked (N) group after Blocked; `riverLinks` takes the pool steps, so a line to a step in no batch ends at its chip. New words: `pool`, `parked`, `steps`, `owner`, `milestone`.
- `bx-river` Landing zone and the past by train (F-033-T07, for 𖣂 NERV F-181-T18, river v2): a `trains` input (`RiverTrain`: id, label, state, `prs` as `RiverPrCell`s with a label, a state and an optional `href`, `landed`, `day`); the trains still landing draw a Landing zone between the past and the now line, each with its state on a toned badge and its PRs as cells (`passed`, `running`, `failed`, `waiting`, always in words; `labels.checks` and `labels.landing` translate them); a landed train groups the past batches whose `train` names it, under a day line that starts with the new `calendar` icon before the host's date words. Each train has a `bx-meter` of its PRs merged out of its PRs (`RiverPrCell.merged`), named and written in words (`labels.merged`, "1 of 3 merged"; owner 2026-12-11). Without `trains` nothing changes. Nothing breaks.
- `bx-calendar` `planner` (F-033-T10, for 𖣂 NERV F-181-T13 and F-181-T15, river v2): the month's square day cells in the week too (no hour axis), a session and a night side by side in a cell, each chip's `state` (`CalendarSlotState`: kept, planned, unplanned) in words for screen readers and repeated by its border (solid, dashed, dotted; words through `slotLabels`); `showSessions` and `showNights` hide either layer; a step dragged in (its id as text) dropped on a day or on a session or night chip emits `stepDrop` (`CalendarStepDrop`: step id, date, slot id), with a dashed accent outline while it is over; the day number is a button that picks the day (`[(selectedDay)]`, `daySelect`). A session dragged within the calendar still emits `sessionMove`; anything else dropped emits `stepDrop` instead. Without `planner` the views look as before.
- `bx-batch-band` step icons, a queued look and a stacked look (F-033-T09, for 𖣂 NERV F-181-T16, river v2): a `BatchBandStep` may carry `state` (`done`, `running`, `todo`), `owner` and `waitsOnOwner`; once a step has a state the band lists one icon per step under its button, keeping its meter of steps done (owner 2026-12-11) (check, runner, chevron; the owner's `owner-check`), each named in words ("S-3: to do, yours"), and a step that waits on the owner gets a small "you" mark; `queued` draws the band dashed; `stacked` draws each step's `card` as a `bx-step-card` row (the category colour on its leading edge, its ID and title as the tooltip), the done ones folded into one "N done" `bx-disclosure`, a card emitting `stepOpen`; the words through the new `labels` input (`BatchBandLabels`). The band's frame now carries its border, so the icons and cards sit inside it. `bx-river` draws its queued bands dashed and passes `labels.band` to every band. Nothing breaks.

## [0.22.0] - 2026-12-11

The group panel, Gantt compact rows and a Day view, area cells and sort values in the data table, a non-modal side dialog, a filling card, the framework-free contract entry point, an active option when a combobox opens, and the menu keeping its width near the screen edge.

### Added
- `bx-gantt` compact rows (F-029-T02, for 𖣂 NERV's Timeline): a `GanttItem` may carry `icon` (a Bricks icon name or a short emoji), `short` (the left column's one-line label, for example an id) and `detail` (the full text); a bar whose title does not fit shows a neutral `…` instead (bx-step-card's new `barPlaceholder` input, measured after each render and on resize); hover, focus or click opens the bar's details (its `detail` or label, and its dates) as a tooltip the bar's `aria-describedby` names, closed by Escape or leaving the bar, with focus kept on it (bx-step-card's new `describedBy` input). The folded groups are a `collapsed` model (`ReadonlySet<string>` of group keys), so a consumer can fold or open them all and start with every group folded.
- `bx-group-panel` (F-045-T01, for 𖣂 NERV F-181-T10 and F-170-T16): one panel for any group of steps (a batch, an owner session, a night run): `kind`, `heading` and `meta` words, the host's `actions` (`GroupPanelAction`: id, label, button variant as `tone`; emits `action` with the id), one `bx-step-card` row per step (emits `stepOpen` with the id), a close button named by `labels.close` that emits `closed`, as Escape does; the step list scrolls inside the panel. Nothing breaks.
- `bx-data-table` area cells (F-044-T01, for 𖣂 NERV F-166-T30): a cell `{ kind: 'area', label, colorSlot }` (`TableAreaCell`) draws a square in the area colour slot (`AREA_COLOR_TOKEN`) before its text, hidden from screen readers, with a border that keeps 3:1 against the table in every theme; the text names the cell and sorts it. Nothing breaks.
- `bx-data-table` sort values (F-003-T08, for 𖣂 NERV F-170-T26 and F-198-T05): a `TableRow` may carry `sort`, a value per column id that the sort compares instead of the cell's text, so a date written in words ("1 Jan", "11 Dec") sorts by day; two numbers compare as numbers. Cells without one sort by text as before. Nothing breaks.
- `bx-gantt` Day view (F-029-T03, for 𖣂 NERV F-170-T09): a `GanttItem`'s `start` and `end` may be an instant with its time, read as written; the new `day` zoom (first in `GANTT_ZOOMS`, label "Day") shows one day with a tick every three hours in the `locale`'s words and places a timed item at its hours; Previous, Today and Next move one day. The other zooms keep a timed item on its day.

- `@voidbrain/bricks/contract` (F-036-T01, for 𖣂 NERV F-004-T11): a secondary entry point with no framework import, so a backend reads the genUI surface contract: `REGISTERED_COMPONENTS`, `SURFACE_SCHEMAS`, `validateSurfaceResult`, the surface types, the answer types (`ChoiceAnswer`, `OrderAnswer`, `ProposalAnswer`, `OwnerCheckAnswer`, `OwnerCheckResult`, `FormAnswer`, `SurfaceAnswer`, moved from the card files) and the new `validateSurfaceAnswer(surface, answer, { today })`, which checks an answer with the card builders' rules and rejects a Postpone day before `today`. `@voidbrain/bricks/surfaces` re-exports all of it, so no import breaks.
- `bx-dialog` `side` (F-006-T21, for 𖣂 NERV F-178-T04): a non-modal side sheet for a detail beside the page. It opens with `show`, so the page stays usable; it is docked to the inline end, `--bx-dialog-side-width` (new token, 28 rem) wide, with a resize handle (a vertical separator named `resizeLabel`: drag it, or the arrow keys, Home and End, between 280 px and the viewport less 48 px), and full width under 480 px; Escape inside it closes it, focus returns to the opener and `closed` reports every close. Without `side` nothing changes.
- `bx-card` `fill` (F-006-T19, for 𖣂 NERV F-130-T20): the card takes its parent's height (flex 1, min-height 0), its body scrolls inside it, and a projected child marked `bx-card-grow` comes after the rest of the body and takes the height left. Without `fill` nothing changes.

### Changed
- `bx-combobox` has an active option as soon as its list opens (F-006-T20, for 𖣂 NERV F-130-T25): on focus the chosen option, or the first enabled one when nothing is chosen, so Enter picks at once and `aria-activedescendant` names it; typing to filter makes the first match active. Before, only ArrowDown or ArrowUp on a closed list marked one.

### Fixed
- `bx-menu` opens at its anchor when its `point` has no finite `x` and `y` (B-029, found by B-027-T01): a point read from an event without coordinates, as a synthetic `contextmenu` Event has, used to set no `left` or `top`, so the menu drew at its static place, off screen. Nothing breaks.
- `bx-menu` keeps its natural width wherever it opens (B-027, for 𖣂 NERV B-313-T01): measured where it last stood, a menu opened again near the right edge shrank to the room left there and wrapped a longer label (axe then could not decide its contrast); it now takes its labels' width, at most the viewport minus 16 px, before it is placed. Nothing breaks.

## [0.21.0] - 2026-12-11

The chat and its floating popover, the queue mark and Matrix rows by lane, calendar times of day and free night hours, readable gantt dates with navigation, the river's blocked work as a folded group, and accessible names for the row step card, the batch band and tabs. Breaks only a test or style that looked for `.bx-rv-blocker` or the river's danger alert.

### Added
- `bx-chat` and `bx-chat-popover` (`BxChat`, `BxChatPopover`, `ChatMessage`; F-006-T09, for 𖣂 NERV F-130-T16 and F-164-T57): a chat with a named message log, a pending line, an error line, an optional context chip the host sets and the user can clear (`contextClear`), and a composer that emits `send`; the host owns sending and receiving, and `messageTemplate` draws a message body its own way (a surface card). `bx-chat-popover` is a floating button in the corner (the new `chat` icon) that opens its content in a non-modal panel above it, a bottom sheet under 480 px; Escape or the button closes it and focus returns to the button; `[(open)]`. Nothing breaks.
- A queue mark with a runner icon, and Matrix rows by lane (F-017-T16, for 𖣂 NERV F-185-T06): the icon set gains `runner`; `bx-step-card`'s full card and `bx-work-graph`'s tree and list rows draw a node's `queue` as the runner icon beside the queue's name, so the words carry it, never colour alone. `WorkGraphNode` gains an optional `lane` (who runs the step, in the host's words, such as agent, night or owner) and `WorkGraphMatrixRowBy` gains `lane`, so `matrixRowsBy="lane"` groups the Matrix rows by it (a node with none sits in `unassigned`). Nothing breaks.
- `bx-calendar` times of day (F-029-T11, for 𖣂 NERV F-170-T03): a session or a night slot may take a `time` (`CalendarTime`: `start` and `end`, "HH:MM"; an end at or before the start is the next day). The week view then adds an hour axis over the hours its items use and places each timed item by its start and end; a night from 23:00 to 05:00 is drawn on its day until midnight and goes on the next morning as a hidden mark, so it stays one item whose name holds both times. Items without a time stay at the top of their day, and the month view shows each start time before the words. Nothing breaks.
- `bx-calendar` free night hours (F-029-T10, for 𖣂 NERV F-170-T15): a night slot's `free` hours show after its items as an empty slot in words ("2 h free", `freeLabel` gives the words); a click or Enter on it emits `slotSelect` with the night, so the host can put a step there. Nothing breaks.
- `bx-gantt` readable dates and navigation (F-029-T01, for 𖣂 NERV F-170-T11): ticks fit the window and follow `locale` (a tick a day up to two weeks, "Mon 8"; a day every few days up to two months, "8 Dec"; longer, the month's name, "Jan 2027" when the year changes), never a raw date. In Week, Month, 3 and 6 months, Previous, Today and Next move one window at a time (`navLabels` gives the words; `today` the day Today goes to) and a sideways scroll moves it by the days it covers; the window's first day is the `from` model. The date header stays at the top and the labels at the left while the chart scrolls inside its box, at most `--bx-gantt-max-height` (70vh) tall. Bars outside the window are not drawn. Nothing breaks; a host that scrolled the chart in its own box can drop that box.

### Changed
- `bx-river` blocked work (F-033-T06, for 𖣂 NERV F-181): the red dashed danger band goes; `blockers` become one folded "Blocked (N)" group of `bx-step-card` rows, each with its title and what it waits on in words, neutral with the waiting glyph; a blocker of `kind: 'problem'` keeps the danger tone. `RiverBlocker` gains optional `title` and `kind`, and the river emits `blockerOpen` with a row's id. Breaks only a test or style that looked for `.bx-rv-blocker` or the danger alert.

### Fixed
- `bx-step-card`'s `row` button name contains its visible text (B-025, for 𖣂 NERV F-201-T02; axe label-content-name-mismatch, wcag21a): the row's parts are separated by spaces, and its name lists the category before the ID, in the order the row shows them. Breaks only a test that matched a row's name with the category after the title.
- `bx-batch-band`'s button name contains its visible text (B-013, for 𖣂 NERV F-181-T03; axe label-content-name-mismatch, wcag21a): the band's parts are separated by spaces, and zoomed out (`genes`) the name lists the label, the status, then the queue it does not show. Breaks only a test that matched a genes band's name with the queue second.
- `bx-tabs` tab and panel ids stay valid for any tab id (B-014, for 𖣂 NERV F-181-T03; axe aria-valid-attr-value): the id is encoded, so `bx-river`'s phone tabs work with a queue named "Queue 1". Nothing breaks; simple ids are unchanged.

## [0.20.0] - 2026-12-10

Mono for simple and eva, the river scrolling in its own area, calendar item cards and lanes, the gantt group end, skeleton and spinner, step-card category icons and band words, and block cards that stay inside their calendar day. Breaks only code that assumes every theme takes every accent: read `THEME_ACCENTS[theme]` instead.

### Added
- `bx-step-card` shows a step's category icon (F-006-T18, for 𖣂 NERV F-164-T22): `StepCardItem` gains optional `categoryIcon` (a bricks icon name, such as `code`) and `categoryLabel`; the full, row and block sizes draw the icon, muted, with the label as its accessible name and tooltip, and the row and block names include the label. `WorkGraphNode` gains the same two fields and `bx-work-graph` passes them to its cards. Nothing changes without them; nothing breaks.
- `bx-river` passes the band words to every `bx-batch-band` (F-033-T04): `RiverLabels` gains `status` (each status word), `done` and `hoursLeft`, English by default, so a host shows the bands in its own language. Nothing breaks.
- Mono, a colour choice for `simple` and `eva` (F-038-T01): `data-bx-accent="mono"` (`ACCENTS` gains `mono`; `THEME_ACCENTS` lists the accents each theme takes) turns every colour token black, white or grey in dark and light, status and series tones included; images render in greys and emoji in their text glyph where the platform has one. `base` and `plain` do not take it: `themeChoice()` gives them their default accent. `THEME_COMBINATIONS` has 44 entries (was 40). Breaks only code that assumes every theme takes every entry of `ACCENTS`: read `THEME_ACCENTS[theme]` instead.
- `bx-calendar` item cards and lanes (F-029-T08): a session's or a night's `items` may hold `CalendarItem`s (`id`, `icon`, `title`, `duration`, `description`), each drawn in the week view as a block step card under its session or night; a click or Enter emits `itemSelect` with its id. `lanes` (`CalendarLanes`) shows a day's sessions and nights as two lanes under the host's headings. Text items work as before. Nothing breaks.
- `bx-gantt` group end (F-029-T09): a collapsed group draws a ◆ at its end on its own row, named and titled with the end date in words ("Library ends 14 Dec 2026"); new inputs `endLabel` (`ends`) and `locale` (`en-GB`) give the host's words and date format. Nothing breaks.
- `bx-skeleton` and `bx-spinner` (`BxSkeleton`, `SkeletonShape`, `BxSpinner`; F-039-T01): a placeholder (lines, cards or table rows) for a first load and a small inline spinner beside its label for a refresh; each announces the host's label once as a polite status and stays still under reduced motion. Nothing breaks.
- `bx-river` scrolls in its own area (F-041-T01): the river sits in a focusable group (named by the new `RiverLabels.river` word, `River` by default) that scrolls past `--bx-river-max-height` (new component token, 70 % of the window) without scrolling the page at its ends; pressing on empty river space and dragging 4 px or more pans it (a press on a band or a control does not, so a click still opens a band); arrow keys and Page Up/Down scroll it when focused. Nothing breaks; a host that wants the river to fill the room below its header sets the token.

### Fixed
- `bx-step-card` block size (B-023-T01): a long title or subtitle no longer runs past its calendar day; the card takes its cell's width, each line is cut with an ellipsis, and the card's title (tooltip) holds the whole text. Nothing breaks.
## [0.19.0] - 2026-12-09

The batch river by day: date lines, night bands with free slots, owner marks and a time zoom on bx-river. Nothing breaks.

### Added
- `bx-river` by day and time zoom (`RiverDay`, `RiverNight`, `RiverMark`, `RiverZoom`, `RIVER_ZOOMS`; F-033-T03): `days` divide the future zone with a date line (the host's text, such as "Wed 10 Dec"); a future batch with a `day` is drawn in its day, per queue; a day's night is a band with its free slot, dashed when planned, dotted when not, with the word; its `marks` (an owner session) follow. `[(zoom)]` moves through hours, day, week and genes with two buttons or Ctrl and the wheel (a trackpad pinch); from week out the bands show as genes, and zooming keeps the selected batch, else the now line, in view. New `RiverLabels` words for the zoom. Nothing breaks.

## [0.18.0] - 2026-12-09

The batch river and its pieces (bx-river, bx-batch-band), the search popover, lasso selection, bx-menu, bx-file-tree, calendar days off and holidays, and accessibility fixes. Nothing breaks.

### Added
- `bx-file-tree` (`BxFileTree`, `FileTreeEntry`, `truncateMiddle`; F-006-T10): a folder tree with lazy folders (the host loads children on `opened`), the ARIA tree keyboard, `[(expanded)]` and `[(selected)]`, and long names cut in the middle; a `folder` icon joins the set.
- `bx-data-table` icon first cell (F-006-T16): in an expandable row with a `rowPanel`, a first-column `icon` cell is a button (at least 24 px) that opens and closes the panel in place, named by the icon's name for screen readers and on hover, as a text first cell does. Catalogue: a Projects table.
- `bx-menu` (`BxMenu`, `MenuItem`, `MenuPoint`; F-030-T01): a menu popup at an anchor element or a pointer point, kept inside the viewport; `role="menu"` with arrow, Home/End, Enter and Space keys, disabled items skipped; Escape, Tab and an outside press close it and return focus to the opener.
- `bx-button` show/hide (F-006-T13): optional `expanded` (sets `aria-expanded`) and `controls` (an id, sets `aria-controls`) for a button that shows or hides a panel; neither attribute is rendered when unset. Catalogue: a Details button.
- `bx-calendar` days off and holidays (F-034-T01): `marks` (`CalendarDayMark`: date, `off` or `holiday`, an optional holiday name) show an icon and words on their day; a holiday is not a day off unless it is marked so. A Day off or Holiday mode turns each day into a toggle that emits `dayToggle` ({date, kind}) for the host to save; `markLabels` gives the words. The month view draws small day squares with their marks, sessions and night slots, and fits a 320 px phone. New icons `day-off` and `holiday`. Nothing breaks.
- `bx-work-graph` selection (F-017-T15): dragging on the empty stage with a mouse or pen draws a rubber band and emits `lassoSelect` with the ids of the cards it touches (`add` with Shift); a plain click on the stage still lets the focus go. Ctrl-click (Cmd-click on the Mac) on a card emits `selectionToggle` with `range: false`, Shift-click with `range: true`, without opening the card; the checkbox stays. The consumer still owns `selectedIds`. Nothing breaks.
- `bx-batch-band` (`BxBatchBand`, `BatchBandItem`, `BatchBandStep`, `BatchBandStatus`, `BATCH_BAND_STATUSES`; F-033-T01): one batch as a band — label, queue, a meter of steps done, hours left and the status as a word — and, with `genes`, a strip of one cell per step coloured by area or category, a waiting cell hatched. A click or Enter emits the batch; the words are inputs. `AREA_COLOR_TOKEN` (the area colour slot to its token) is now exported. Nothing breaks.
- `bx-search-popover` (`BxSearchPopover`, `SearchKind`, `SearchResult`, `SearchToggle`, `SearchResultRef`; F-035-T01): a search box whose popover lists results by kind, each kind a group headed with its count, its first `limit` matches (icon, ID, title and detail, the typed words marked) and a "more" row for the rest; arrows move, Enter or a click emits `resultOpen` with the kind and id, Escape closes, focus stays in the box; field toggles and project icon toggles inside report their state through `[(fieldsOn)]` and `[(projectsOn)]`, and the app filters `results`. Every word is an input. Nothing breaks.
- `bx-river` (`BxRiver`, `RiverBatch`, `RiverLane`, `RiverBlocker`, `RiverLabels`, `RiverLink`, `RiverZone`, `RIVER_ZONES`, `riverLinks`; F-033-T02): the batch river, time running downward through past, running, queued and future with the present as a labelled line; one column of `bx-batch-band`s per queue, one queue at a time with `bx-tabs` below 480 px; future lanes dashed when planned and dotted when not, with the word; blockers as a band across the river (a danger `bx-alert`, a thick dashed border and the word); a click selects a batch (`[(selected)]`), emits `open`, marks the batches it needs and those that wait on it, and draws their lines. Nothing breaks.

### Fixed
- `bx-calendar` session names (B-010-T01): a session's name holds what it shows (its label and items, then its date), so axe's label-content-name-mismatch passes; the move instruction is read once as the grid's description. New inputs `weekdayNames` (Monday first) and `moveHint` take the host's words (English by default). `bx-step-card` in `block` size names itself with the words it shows, in their order, then its date.
- `bx-data-table` header hints (B-011-T01): the scroll box is positioned, so the screen-reader hints of columns past it stay inside it and no longer widen the page on a phone.

## [0.17.0] - 2026-12-08

Icons for each step category (F-006-T17). Nothing breaks.

### Added
- Icons for each step category (F-006-T17): `code`, `docs`, `research`, `evaluation`, `owner-check`, `night-run`, `purchase` and `hardware`, on the same 24 px box and stroke, shown in the catalogue. Nothing breaks.

## [0.16.0] - 2026-12-08

One draft and commit bar: `bx-draft-bar` (F-032). Nothing breaks.

### Added
- `bx-draft-bar` (`BxDraftBar`, `DraftBarState`, `DRAFT_BAR_STATES`; F-032-T01): one bar for a pending change and its commit — Commit and Drop, Re-apply on a conflict, the commit's state (saving, waiting, done with a PR link each, error, optionally an alert) in a polite status note, and a `compact` toolbar form. Labels, texts and test ids are inputs. It is NERV's `nerv-draft-bar` (NERV F-184-T07) moved here with the same inputs and outputs, except `drop`, which is `dropDraft` here (`drop` is a DOM event). Nothing breaks.

## [0.15.0] - 2026-12-08

One step card for every item view: `bx-step-card` in five sizes, drawn by `bx-work-graph`, `bx-gantt` and `bx-calendar` (F-031). Breaks only styles aimed at the internal `.bx-gantt-bar` and `.bx-cal-session` nodes; inputs and outputs stay compatible. To move: style `bx-step-card` or the theme tokens instead.

### Added
- `bx-step-card` (`BxStepCard`, `StepCardItem`, `StepCardSize`, `STEP_CARD_SIZES`; F-031-T01): one step item model (ID, title, project mark, area colour and pattern, state word with decorative Eva glyph, rank, hours, start and end) rendered in five sizes — `full` (work graph card with optional selection checkbox, ⋯ menu and `handleTemplate`), `row` (lists), `block` (calendar and Timeline), `bar` (Gantt), and `box` (treemap). Nothing breaks.

### Changed
- `bx-work-graph`, `bx-gantt`, and `bx-calendar` now draw items through `bx-step-card` (F-031-T02): `bx-work-graph` renders `full` cards and `box` treemap tiles, `bx-gantt` renders `bar` items via `ganttItemToStepCard`, and `bx-calendar` renders `block` sessions and night slots via `calendarSessionToStepCard` and `calendarNightToStepCard`; the old duplicate card, bar, and block renderings and CSS were removed. To move: existing `WorkGraphNode`, `GanttItem`, `CalendarSession`, and `CalendarNightSlot` inputs and outputs stay compatible; consumers that styled internal `.bx-gantt-bar` or `.bx-cal-session` DOM nodes directly should target `bx-step-card` or theme tokens instead.

## [0.14.1] - 2026-12-07

Keyboard scrolling for wide data tables (B-009-T01). Nothing breaks.

### Fixed
- `bx-data-table` scroll region (B-009-T01): the wrapper that scrolls a table wider than its box is now a labelled region in the Tab order (`tabindex="0"`, `role="region"`, `aria-label` from the table's `label`) with the theme focus ring, so a keyboard user can scroll it with the arrow keys and axe's `scrollable-region-focusable` passes on a table with no focusable cell (found adopting 0.14.0 in NERV at 390 px). The table gains one Tab stop.

## [0.14.0] - 2026-12-07

Data-table icons, marks, hints and an in-place row panel; date, time and checkbox inputs; clickable chart legends and sunburst branch colours; no layout shift on chart hover; auto theme mode; work-graph typed nodes, fixed and free layouts, area zones with a 6×6 palette and treemap colour legends (B-008-T01, F-006-T15, F-008-T03, F-017-T10, F-017-T12, F-017-T14, F-025-T02, F-028-T01, F-028-T02). Nothing breaks: every new input has a default.

### Fixed
- Chart hover readout layout shift (`bx-chart-frame`, B-008-T01): `.readout` now stays mounted with a reserved single-line height (`line-height: 1.5; min-block-size: 1.5em`) when idle so hovering or focusing a datum in `bx-bar-chart`, `bx-stacked-bar-chart`, `bx-donut-chart`, `bx-line-chart`, or `bx-sunburst-chart` never shifts the legend or content below.

### Added
- Sunburst zoomed-in branch colours and interactive chart legends (F-028-T01, F-028-T02): `bx-sunburst-chart` now colours rings by the current focus level's direct children (honouring each child's `tone` or `seriesTone`) and updates its legend when zoomed; `bx-chart-frame` (`interactiveLegend`, `legendToggle`, `ChartLegendItem.hidden`), `bx-donut-chart`, `bx-stacked-bar-chart`, `bx-line-chart`, and `bx-sunburst-chart` let users click or press Enter/Space on legend items to toggle series/slices on or off (dimmed/struck-through with AA contrast, excluded from totals/bars/arcs/lines). Nothing breaks.
- Date, time and checkbox inputs (F-008-T03, Gap G1): `bx-input` accepts `type="date"` and `type="time"` and forwards optional `min`, `max` and `step` attributes; `bx-checkbox` (`BxCheckbox`) provides an accessible token-styled checkbox bound with `[(checked)]`, `formControlName` or `[formField]`. Nothing breaks.
- `bx-work-graph` typed nodes/edges, fixed-map and free-placement layouts (F-017-T10): `WorkGraphNode.kind` (`data-kind`), `WorkGraphEdge.kind` (`data-edge-kind`) and `label`, plus `layoutFixedMap` (`fixed`, for Sephirot) and `layoutFreePlacement` (`free`, for Boards); treemap tile labels now sit bottom-left with a compact contrast pill behind the text only. Nothing breaks.
- `bx-data-table` header hints, rich cells and in-place row panel (F-006-T15): columns accept `hint` (hover/focus tooltip + `aria-describedby` description); cells accept structured `icon`, `mark` (`✓`/`•`/`✗`/`?` with accessible word and hint), `link`, and `actions` (`cellAction` output); rows/mark cells can expand one in-place consumer-projected panel (`rowPanel`, `panelOpen`, `aria-expanded`, Escape closes and returns focus); headers and marks never wrap mid-word. Nothing breaks.
- Auto theme mode (`mode: 'auto'`, F-025-T02): `themeChoice` defaults omitted/unknown `mode` to `'auto'`, and `applyThemeChoice` follows `prefers-color-scheme` and its live changes (with `stopAutoTheme` cleanup); explicit `'light'` and `'dark'` choices stay explicit.
- `bx-work-graph` card area zone and 6×6 area palette (F-017-T12): cards with `area` render a leading-edge coloured area zone holding `projectIcon` (accessible name + tooltip), assigned stably by `areaOrder` from 6 non-state theme tokens × 6 patterns (`workGraphAreaStyle`, `workGraphAreaLegend`), preserved across all skins. Nothing breaks.

- `bx-work-graph` treemap colours and colour legend (F-017-T14): `treemapColorBy` (`project`, `area`, or `project-area` matching 𖣂 NERV#1192), `workGraphColorLegend`, leading-edge semantic-token stripe on treemap boxes, and `showLegend` to show the colour legend in other layouts. Nothing breaks.

## [0.13.0] - 2026-12-06

One colour per category in charts, light and dark modes for every theme, a Gantt timeline and a schedule calendar, work-graph layouts with a visible window and scrollTo, and legible column chart icons in dark themes (B-007-T01, F-017-T11, F-017-T13, F-024-T01, F-024-T02, F-025-T01, F-027-T01). Nothing breaks: every new input has a default and the existing themes keep their default mode.

### Fixed

- Column chart category icons (`bx-bar-chart` and `bx-stacked-bar-chart`, B-007-T01): `text.icon` now fills with `var(--bx-chart-fg)` so text glyphs stay legible in dark themes instead of inheriting SVG's default black.

### Added

- One colour per category in every chart (F-027-T01; for 𖣂 NERV:F-164-T85): a top-level `SunburstNode` takes an optional `tone`, used by its whole branch and its legend entry; a new `violet` chart tone drawn with the token `--bx-series-violet` in every theme, light and dark. Nothing breaks: a branch without a tone keeps the colour of its place.
- Light and dark modes for `base` and `plain` themes (F-025-T01): `base` gains `data-bx-mode="dark"` and `plain` gains `data-bx-mode="light"` with all semantic tokens defined in both modes; both join `VARIANT_THEMES` (`THEME_COMBINATIONS` now covers all 40 theme × mode × accent combinations). Defaults unchanged (`base` light/blue, `plain` dark/blue).
- `bx-calendar` schedule calendar (F-024-T02): week and month views placing sessions (with items) and night slots (items, hours, model) on days; sessions move by drag-and-drop or arrow keys (`sessionMove`). Nothing breaks.
- `bx-gantt` Gantt-style timeline (F-024-T01): one bar per item, collapsible grouped rows summarised to one span bar, goal/milestone markers, zoom levels (`week`, `month`, `3m`, `6m`, `all`), weekends treated as working days, keyboard navigation, and a semantic table fallback. Nothing breaks.
- `bx-work-graph` layouts and sticky controls (F-017-T11): pure layout functions (`layoutSituationTree`, `layoutMatrix`, `layoutTreemap`, `layoutTreeRows`, `layoutListRows`) and `layoutMode` (`queue`, `situation`, `matrix`, `treemap`, `tree`, `list`), matrix rows by area/project/queue and columns by state/Kanban/week, queue marks on cards, and sticky controls (`showControls`, `zoom`) staying together at the top while scrolling. Nothing breaks.
- `bx-work-graph` visible window and `scrollTo(id)` + `bx-list-row` `inView` (F-017-T13): `bx-work-graph` emits `visibleNodes` (node ids currently on screen from the same visible window, at most once per animation frame) and exposes `scrollTo(id)` to bring a step into view and focus it; `bx-list-row` accepts `inView` (`aria-current="location"` and a token-only leading accent bar distinct from `active`). Nothing breaks.

## [0.12.0] - 2026-12-06

Icon buttons, a ring meter, the form and board surfaces, category icons on column charts, a translatable work graph with kept focus, and a smoother sortable drag (F-006-T14, F-017-T07, F-017-T09, F-021-T06, F-021-T07, F-022-T01, F-023-T01, F-026-T01). Nothing breaks: every new input has a default; `bx-sortable-list` now changes the order on the drop, and hovering a work-graph card lights its whole chain.

### Added

- `bx-work-graph` kept focus (F-017-T09; for 𖣂 NERV:F-164-T46): `[(focus)]` keeps a clicked card focused while the view scrolls (Escape or a click on the empty stage lets it go); the cards it needs and the cards that wait on it are told apart by colour, line style and a word (`labels.needs`, `labels.waits`), and the rest dim without fading. Hovering a card now lights its whole chain and dims the other cards. Nothing breaks.
- `bx-icon-button`: an icon-only button whose `label` is its accessible name and its tooltip on hover and focus (F-006-T14; for 𖣂 NERV:F-164-T70, owner: "can use icon buttons"). `kind` `button`, `toggle` (`aria-pressed`) or `switch` (`role="switch"`, `aria-checked`), bound with `[(on)]`; `size` `md` or `sm` (24 px), 44 px on a coarse pointer; disabled stays in place and focusable. New icons for NERV's Workshop: `collapse-all`, `expand-all`, `show-done`, `hide-to-verify`, `dependency-lines`, `flow-lines`, `chain`, `area`, `record`, `graph`, `tree`, `kanban`, `treemap`, `list`, `timeline`. Nothing breaks.
- `bx-work-graph` text, focus and controls (F-017-T07; for 𖣂 NERV:F-130-T21): `labels` (`WorkGraphLabels`) translates every shown or spoken word, English by default; `nodeFocus` emits the hovered or focused card (null on leave); `highlight` (`WorkGraphHighlight`: `lineage` or `dim`) marks cards with a ring or a dotted border, never by fading; `selectable` and `menu` switch off the checkbox and the ⋯ button; `focusNode(id)` returns focus to a card. Nothing breaks.
- The board surface `nerv-board-card` with `bx-board-card` (F-021-T07; for 𖣂 NERV:F-175): boxes, notes, groups and arrows the owner edits by pointer or keys and a model edits by validated operations (`BoardOp`, `applyBoardOps`), each attributed; read-only for generated views. Token `--bx-board-height`.
- Category icons on column charts (F-023-T01; for 𖣂 NERV's Workshop steps chart, owner: "can use just the proj icon so dont need to rotate (proper proj name on hover)"): `BarChartDatum` takes an optional `icon`, `bx-stacked-bar-chart` an optional `categoryIcons` (by category name). A vertical chart draws the icon unrotated under the column, the name as its tooltip; the name stays the accessible name and in the table; a category without an icon shows its name; horizontal bars show names. Nothing breaks.
- The form surface `nerv-form-card` with `bx-form-card` (F-021-T06; for 𖣂 NERV:F-004-T11, uses such as Grover doses and estimate edits): typed fields (number with a unit, text, date) with bounds, the answer typed and validated by `formAnswer` (a decimal comma or point; errors shown next to each field). `bx-surface` forwards `labels.form` and emits its answer through `answered`. Nothing breaks.
- `bx-ring-meter`: a small ring meter for a header line (F-026-T01; for 𖣂 NERV:F-170-T06, owner: "small donut for each metric"). The full circle is `max`, the filled arc is `value`, an optional `threshold` tick, one or two letters of `text` inside, a `tone` and a `size` (`md` 32 px, `sm` 24 px); the required `label` is its accessible name and tooltip. A `null` value draws an empty ring. New tokens `--bx-ring-meter-size`, `--bx-ring-meter-size-sm`, `--bx-ring-meter-font-size`, `--bx-ring-meter-track`. Nothing breaks.

### Changed

- `bx-sortable-list` drag (F-022-T01; ported from 𖣂 NERV's list, nerv#1004, owner 2026-12-04): the dragged row follows the pointer above the others, the rows it passes slide to open the gap, and a dashed placeholder the size of the row marks the landing slot; the slot comes from the row boxes measured when the drag starts, so nothing flips back and forth. The order now changes on the drop instead of during the drag: `orderChange` is emitted as before, on the drop. Keyboard, move buttons and touch unchanged; reduced motion stops the slide. Nothing to change in a consumer.

## [0.11.0] - 2026-12-06

Work graph lines routed in the gaps between cards, and listbox rows that never overlap (F-017-T08, B-006-T01). No input or output is removed; the work graph's lines look different by default.

### Added

- `bx-work-graph` routes its lines through the gaps between rows and columns, never across a card (F-017-T08; for 𖣂 NERV's Workshop, owner: "should turn around cards better"): straight segments with rounded corners, lines that share a gap spaced apart, row gaps that grow with the lines in them, and only the lines near the screen drawn. New inputs `lines` (`WorkGraphLineMode`: `'gaps'`, the default, or `'under'`, straight lines under the cards raised for the hovered or selected card) and `lineShape` (`WorkGraphLineShape`: `'rounded'`, the default, or `'square'`); each line is a keyboard-reachable button that emits `lineSelect` (`{ from, to }`). The layout exports `WorkGraphPoint`, `WorkGraphBox` and `WorkGraphLayoutOptions`. To move: nothing to change; a host that wants lines under the cards sets `lines="under"`.

### Fixed

- `bx-listbox` (and so `bx-combobox`) options keep their content height when the list scrolls, so a wrapped name or description no longer spills over the next option, and the description always sits on its own line under the name (B-006-T01; from 𖣂 NERV:B-234, owner: "issues on rich ui selects"). Nothing breaks.

## [0.10.0] - 2026-12-05

A sunburst chart, description search in the combobox and five genUI surfaces: runway, choice, order, proposal and owner check (F-018-T03, F-020-T01, F-021-T01 to T05). Nothing breaks: the surface contract stays version 1 with new component ids only, and every new input has a default.

### Added

- The owner check surface `nerv-owner-check-card` with `bx-owner-check-card` (F-021-T05; for 𖣂 NERV:F-004-T11's owner checks): commands to copy, the expected result, Pass or Fail with a note, the answer validated by `ownerCheckAnswer`. Nothing breaks.
- The proposal surface `nerv-proposal-card` with `bx-proposal-card` (F-021-T04; for 𖣂 NERV:F-004-T11's gap proposals, approval cards and reorder PRs): a diff or preview, Accept, Decline, Postpone until a date or Re-evaluate with an optional reason, the answer validated by `proposalAnswer`. Nothing breaks.
- The order surface `nerv-order-card` with `bx-order-card` (F-021-T03; for 𖣂 NERV:F-004-T11's solution order, priorities and night queue): reorder by drag and drop or keys, the answer validated by `orderAnswer`. `bx-sortable-list` gains `labels` (`SortableLabels`): its handle, move buttons, instructions and announcements come from the consumer, English by default. Nothing breaks.
- The choice surface `nerv-choice-card` with `bx-choice-card` (F-021-T02; for 𖣂 NERV:F-004-T11's Agent questions and owner decisions): single or multiple choice with an Other text, the answer validated by `choiceAnswer`. `bx-surface` gains the `answered` output (`SurfaceAnswer`: the component and its validated answer) for every input surface. Nothing breaks.
- The runway surface `nerv-runway-card` with `bx-runway-card` (F-021-T01; for 𖣂 NERV:F-164-T31's runway panel and a model's chat answer): per project agent hours, blocks and the owner hours that unblock, then the idle projects; `runwaySurfaceSchema` and validation with size limits. `bx-surface` gains a `labels` input (`SurfaceLabels`) that carries each newer card's words, so a consumer passes Italian. The surface contract stays version 1: a new component id only. Nothing breaks.
- `bx-sunburst-chart`: a hierarchy as rings, sized by value (F-020-T01; for 𖣂 NERV:F-149-T04, the Workshop's hours left by project, area and record). Rings per depth, colours per top-level branch, keyboard across siblings and levels, zoom into a branch and back, labels only where they fit, a data table. `layoutSunburst` gives the arcs; `donutArc` is now exported for it. Nothing breaks.
- `bx-combobox` filters by each option's `hint` too, besides its label and group, and marks the typed text in the label and the hint (F-018-T03; requested by 𖣂 NERV for the Workshop's Project, Lane, Area and Goal filters: "search in the dropdowns also in description?"). `bx-listbox` gains the `highlight` input that does the marking. Nothing breaks.

## [0.9.2] - 2026-12-03

Chart text at readable sizes (B-005). Nothing breaks.

### Fixed

- `bx-bar-chart`, `bx-stacked-bar-chart`, `bx-line-chart` and `bx-donut-chart` draw category labels and values at `--bx-font-size-md` (14 px) and ticks and legends at `--bx-font-size-sm` (12 px), up from `--bx-font-size-xs` (B-005; owner feedback on 𖣂 NERV's charts: "text and numbers aren't still too small?"). Category labels are cut at 160 px (`CHART_LABEL_MAX`, was 128) with the full name as a tooltip, and the plot padding and rotated label depth grow with the font so nothing overlaps. The catalogue's browser test checks the sizes in every theme.

## [0.9.1] - 2026-12-03

Readable bar charts (B-004). Nothing breaks.

### Fixed

- `bx-bar-chart` and `bx-stacked-bar-chart` stay readable in a narrow card (B-004; owner feedback on 𖣂 NERV's "Steps by repository and state"): the chart lays out in its measured width (`chartWidth`, a `ResizeObserver` on the `<svg>`), so its viewBox maps one unit to one CSS pixel and tick, category and value labels keep `--bx-font-size-xs` instead of shrinking with the chart. Bars and stacked columns are at most `CHART_BAR_MAX` (40 px) thick, centred in their slot (`bandScale` takes an optional `max`), so a few categories leave space. Category labels longer than `CHART_LABEL_MAX` (128 px) are cut with an ellipsis by `fitChartLabel`, the full name in a `<title>` tooltip (the aria labels, `<desc>` and data table keep the full name). Hover lowers the fill opacity (new token `--bx-chart-hover-opacity`) instead of drawing an axis-coloured stroke, and focus draws an outline ring (`--bx-focus`, `--bx-focus-width`, `--bx-focus-offset`) instead of widening the stroke: neither changes a mark's outline or box. Nothing breaks; a chart is as tall as before and may be narrower in its bars.

## [0.9.0] - 2026-12-03

### Changed (breaking)

- `bx-work-graph` lays its cards out by queue order, not by dependency depth (F-017-T04; owner decision 2026-12-02 for 𖣂 nerv's Workshop v2): `WorkGraphNode` gains a required `rank` (1 first) and loses `lane`, `mustFollow` and `mustPrecede`; `layoutWorkGraph(nodes, edges, columns)` takes the column count (`workGraphColumns(width)` gives it) and returns `index`, `row` and `column` per card instead of lanes and layers. Cards flow left to right then down, one column on a phone, with a dependency line per edge and a rank number on every card. The `part="lane"` CSS part is gone. To move: pass `rank` instead of `lane`.
- `bx-work-graph` cards follow the Workshop v2 card (F-017-T06): the title is a button that emits `nodeOpen` (replaces `nodeSelect`); a checkbox per card emits `selectionToggle` (`{ id, range }`) and the new `selectedIds` input shows the selection with an outline; a ⋯ button, the Menu key and Shift+F10 emit `menuRequest`; `handleTemplate` holds the consumer's drag handle; an Eva glyph per state sits beside the state word. Cards are 104 px tall. To move: listen to `nodeOpen` instead of `nodeSelect`, and pass `selectedIds` if you select.

## [0.8.0] - 2026-12-02

Column charts that sit side by side (F-019). The default orientation is unchanged; nothing breaks.

### Added

- `bx-bar-chart` and `bx-stacked-bar-chart` now lean on their vertical (column) orientation as the side-by-side variant (F-019-T01, T02; requested by 𖣂 nerv, which pairs two charts): column category labels rotate −45° when the widest label's diagonal footprint fits the band step and −90° when it does not (`categoryLabelRotation` and `chartLabelWidth` in `@voidbrain/bricks/components`), the bottom pad and the height floor grow so rotated labels stay inside the plot, and the `orientation` input is guarded like the other transforms — a value that is neither `horizontal` nor `vertical` reads as the default. The value axis keeps its nice whole ticks (B-003), and the data table, point readout, `<desc>` and keyboard behaviour are the same as horizontal, so a screen-reader and a keyboard see one chart in two shapes. The catalogue shows the two column variants side by side, axe-checked in every theme and at 320 px. Nothing breaks: the `orientation` default stays `vertical`, as shipped since 0.5.0.

## [0.7.1] - 2026-12-02

One axis fix (B-003). Nothing changes for consumers that do not read tick labels; the charts just stop inventing decimals.

### Fixed

- Chart value axes show nice ticks (B-003): `linearTicks` (the 1/2/5 × 10ⁿ step) picks round values instead of splitting the domain into equal parts (no more 0, 168.48, 336.96 labels on count axes), and the new `niceLinearTicks` helper returns those ticks with the domain extended to the first and last tick (like d3's `nice`); `bx-line-chart`, `bx-bar-chart` and `bx-stacked-bar-chart` now scale to that extended domain, so the round top tick covers the data. With `integerValues` (what the charts pass when every plotted value is a whole number) the step never drops below 1, so a counts axis never shows decimals.

## [0.7.0] - 2026-12-02

A surface and an axis: an image-choice card for genUI (F-013) and a viewer-local time axis for the charts (F-016). Nothing existing changes; the surface contract stays version 1 (additive component id).

### Added

- `@voidbrain/bricks/surfaces` + `components`: the `nerv-image-choice-card` surface — `imageChoiceSurfaceSchema` (title, prompt, 1–12 candidates with required `alt`, source, licence, author; optional `allowNone`) and `bx-image-choice-card`: a radio-group gallery with roving-tabindex keyboard choice (arrows/Home/End, Space/Enter or click), a "none of these" option, a source/licence line per candidate and a `chosen` event; `imageUrl` is validated against the consumer-passed `SurfaceValidationOptions.imageUrlPattern` (default: relative paths only, no scheme), so no third-party image loads unasked; `bx-surface` forwards the pattern, the none label and the event (F-013-T01/T02). First consumer: nerv:F-143.
- `bx-line-chart` `timeZone` input (`utc` by default, `local` for the viewer's zone): a time axis, its point readout and the data table label in local time, DST-correct, without shifting the data (x, bands, markers, domain and `pointSelect` keep real instants). `formatChartTime` takes the zone as an optional third argument; new `ChartTimeZone` type (F-016-T01). Requested by grover:F-029 so its offset-shift workaround can go.

## [0.6.0] - 2026-12-01

One component: a list the consumer reorders (F-015). Nothing existing changes.

### Added

- `@voidbrain/bricks/components`: `bx-sortable-list` (`BxSortableList`, `SortableItem`, `moveItem`): pointer and touch drag with a live drop position, move up/down buttons, Space grab / arrows move / Space drop / Escape cancel, every move announced in a polite live region, `orderChange` (the ids in the new order) and `reorderCancel` outputs, never persists; CSS parts `item` and `handle`; component tokens `--bx-sortable-item-bg`, `--bx-sortable-border`, `--bx-sortable-active`, `--bx-sortable-gap` (F-015-T01). First consumer: nerv:F-150.

## [0.5.0] - 2026-11-27

Four chart components in plain SVG, themed by tokens only (F-014). Nothing existing changes.

### Added

- `@voidbrain/bricks/components`: shared chart frame and scale/axis helpers (`BxChartFrame`, `linearDomain`, `linearScale`, `linearTicks`, `formatChartNumber`, `formatChartTime`, `stepChartIndex`, `CHART_TONES`) and `bx-line-chart` (`BxLineChart`, plain SVG over number or UTC-time axes with target bands, event markers, non-colour series dashes and point glyphs, roving keyboard focus, `<title>`/`<desc>` and a `bx-disclosure` data-table fallback), plus `--bx-chart-*` component tokens in `COMPONENT_TOKENS` (F-014-T03).
- `@voidbrain/bricks/components`: `bx-bar-chart` (`BxBarChart`, vertical or horizontal, value labels), `bx-stacked-bar-chart` (`BxStackedBarChart`, totals, series told apart by colour and fill pattern) and `bx-donut-chart` (`BxDonutChart`, percentages, centre total, an Other slice past `maxSlices`), on the shared chart frame, with the helpers `bandScale`, `formatChartShare`, `seriesPattern`, `CHART_PATTERNS` and `ChartRoving`; the legend draws a pattern swatch (F-014-T04, T05, T06).

## [0.4.0] - 2026-11-26

**Breaking (minor under 1.0):** `eva.css` now builds its colours from the accent shades in `styles/themes/accents.css`. A page that imports `eva.css` on its own (not through `bricks.css`) must also import `@voidbrain/bricks/styles/themes/accents.css`, or eva loses its accent colours. Importing `bricks.css` needs no change. Other changes that may affect a consumer are under Changed.

### Added

- `bx-card` header: `heading`, `headingLevel` (2 to 6) and `headingId` inputs and a `[bx-card-meta]` slot; a headed card is a region named by its heading. Component tokens `--bx-card-title`, `--bx-card-header-bg`, `--bx-card-header-fg`, `--bx-card-header-padding`, `--bx-card-glow`; eva sets a filled accent header bar and an inset glow (F-006-T04).
- `bx-stat`: a stat tile with label, value and detail, and its `--bx-stat-*` component tokens (F-006-T04).
- `bx-button` `size="sm"` (compact, 24 px target; `--bx-control-padding-sm`); `bx-badge` `appearance` (`solid`, `outline`, `dashed`) and a `neutral` tone (`--bx-badge-outline-bg`) (F-006-T05).
- `bx-meter` (value, range, threshold mark, tone; `--bx-meter-*`), `bx-disclosure` (native `details`, `[(open)]`; `--bx-disclosure-*`) and `bx-alert` (inline note, status or alert; `--bx-alert-*`) (F-006-T05).
- Foundations: `bx-sr-only` (`SR_ONLY_CLASS`) and `bx-columns-phone`, which keeps `bx-columns` columns on a phone (in `LAYOUT_CLASSES`) (F-006-T05).
- `bx-timeline` and `bx-timeline-item` (time, meta and actions slots, detail, marker tone; `--bx-timeline-*`), `bx-avatar` (image or initials, decorative, pixelated, `sm` and `md`; `--bx-avatar-*`) and `bx-avatar-stack` (F-006-T06).
- `bx-message-log` and `bx-message` (log role, keeps the newest in view; `--bx-log-*`, `--bx-message-*`), `bx-composer` (labelled field, send, actions slot, slash-command menu as a WAI-ARIA combobox; `--bx-composer-gap`) and `bx-listbox` (a combobox popup; `--bx-listbox-*`) (F-006-T07).
- Theme `simple` (NERV's Simple: monospace, 6 px corners; dark and orange by default, NERV's `/full` default) and theme variants: `simple` and `eva` take `data-bx-mode` (`dark`, `light`) and `data-bx-accent` (`orange`, `blue`, `green`, `violet`, `ochre`), NERV's 20 Theme · Mode · Accent combinations, each at WCAG AA. `styles/themes/accents.css` (accent shades `--bx-hue-*`, imported by `bricks.css`; import it with `simple.css` or `eva.css` when importing files one by one). `@voidbrain/bricks/themes`: `VARIANT_THEMES`, `MODES`, `ACCENTS`, `MODE_ATTRIBUTE`, `ACCENT_ATTRIBUTE`, `VARIANT_DEFAULTS`, `THEME_COMBINATIONS`, `themeChoice()`, `applyThemeChoice()` and the `isVariantTheme`, `isMode`, `isAccent` guards (F-006-T02).
- Semantic tokens `--bx-brand-bg`, `--bx-brand-fg` (a brand chip or mark; eva light keeps the bright accent with black text) and `--bx-series-green`, `--bx-series-orange`, `--bx-series-blue` (series and sub-label colours, AA on every surface) in every theme and in `SEMANTIC_TOKENS` (F-006-T08).

### Changed

- eva's card header bar reads `--bx-brand-bg` and `--bx-brand-fg` instead of the accent: the same colours in dark mode.
- `THEMES` lists `simple` too; `applyTheme()` now also sets the default `data-bx-mode` and `data-bx-accent` on `simple` and `eva`, and removes both on `base` and `plain`. `eva` builds its colours from the accent shades: a page importing `eva.css` without `bricks.css` needs `accents.css` too.
- `bx-card` wraps its content in a padded `.body`; the `section.card` itself has no padding now (it holds the header and the body). Content projected into the card is unaffected.
- `bx-badge` has a 1 px transparent border (the outlined appearances draw it), so a solid badge is 2 px larger than before.

### Breaking

- Import `styles/themes/accents.css` together with `eva.css` (or `simple.css`) when importing theme files one by one; `bricks.css` already does.

## [0.3.0] - 2026-11-26

Published from the release workflow with npm trusted publishing and provenance. It also carries everything listed under 0.2.0, which was tagged but never reached npm (its publish failed, F-004-T04).

### Added

- `@voidbrain/bricks/live`: framework-free live-view helpers (`setText`, `setAttr`, `patchKeyedRows`, `createLiveView`) that render once with DOM nodes (no `innerHTML`) and patch only changed values and keyed rows (F-003-T03).

### Breaking

- Nothing.

## [0.2.0] - 2026-11-26

Tagged `v0.2.0` but not published on npm: the publish step failed (F-004-T04). Its changes ship in 0.3.0.

### Added

- `@voidbrain/bricks/components`: `bx-button`, `bx-input`, `bx-select`, `bx-toggle` and `bx-tag` form primitives (`bx-input`, `bx-select` and `bx-toggle` bind `[(value)]`/`[(checked)]`, signal forms `[formField]` and reactive form controls, and emit `touch` on blur), plus `--bx-control-*` and `--bx-tag-*` component tokens (`COMPONENT_TOKENS`) (F-003-T01).
- `@voidbrain/bricks/foundations`: layout classes in `foundations.css` (`bx-stack`, `bx-cluster`, `bx-grid`, `bx-columns`, `bx-safe-area`, `bx-gap-1` to `bx-gap-8`) and their names (`LAYOUT_CLASSES`, `gapClass()`), breakpoints (`BREAKPOINTS`, `minWidth()`), safe-area tokens (`--bx-safe-top`, `-right`, `-bottom`, `-left`, `SAFE_AREA_TOKENS`), and a 14-icon inline SVG set (`ICONS`, `ICON_NAMES`, `iconPaths()`, `isIconName()`) (F-003-T07).
- `@voidbrain/bricks/components`: `bx-icon`, an inline SVG icon in `currentColor`, decorative unless given a `label`; component tokens `--bx-icon-size` and `--bx-icon-stroke` (F-003-T07).

### Breaking

- Nothing.

## [0.1.0] - 2026-11-25

First version.

### Added

- `@voidbrain/bricks/tokens`: primitive, semantic and component CSS custom properties and their names (`SEMANTIC_TOKENS`).
- `@voidbrain/bricks/themes`: the base, plain and eva themes (`THEMES`), applied with `data-bx-theme`.
- `@voidbrain/bricks/foundations`: type, spacing, layout, icons, focus and motion.
- `@voidbrain/bricks/components`: badge and card.
- `@voidbrain/bricks/patterns`: the entry point, with no patterns yet.
- `@voidbrain/bricks/surfaces`: the genUI surface contract, version 1 (NERV's component ids, schemas and validation), the status, notice, checklist and recipe cards, and `bx-surface`.
- `@voidbrain/bricks/styles/*`: `bricks.css`, `tokens.css`, `foundations.css` and the theme files.

### Breaking

- Nothing: first version.
