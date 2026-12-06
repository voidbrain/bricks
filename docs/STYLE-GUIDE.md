# bricks style guide

How bricks looks and talks, and how this repository's documents are written. Read it before changing UI (component templates and styles, tokens, themes, user-facing text). The values live in code: [`projects/bricks/styles/`](../projects/bricks/styles/) (`tokens.css`, `themes/*.css`, `foundations.css`). When this guide and the code disagree, the code is what ships: fix whichever is wrong and record the discrepancy in the backlog if it is not fixed in the same change.

bricks is the shared UI kit of the voidbrain projects (NERV, Grover, FPVBuddy, Hobo). It has no look of its own beyond its themes: **base** and **plain** are neutral, **simple** and **eva** are NERV's Simple and EVA looks, each in two modes and five accents. A project picks a theme; it never overrides a component.

## Documentation ownership

This guide governs the library's UI and repository writing; [Backlog rules](BACKLOG-RULES.md) govern tracking. Backlog status/priority emoji are documentation cues, not UI icons. README describes capabilities; AGENTS directs implementation. User instructions take precedence.

## Content and voice

- **Voice:** short, direct, calm. No "we", no exclamation marks, no emoji in components.
- **Sentence case** for labels; capitals come from a text style (a badge may upper-case a tone, as NERV's notice card does).
- **State honesty** (from NERV): say *ok*, *waiting* or *error* as observed; a component never claims a state its input did not give it.
- Components carry no copy of their own beyond fallbacks (`Invalid surface`, `REJECTED`); a fallback a project shows is an input so the project can translate it (`bx-surface` `rejectedLabel`, `rejectedText`).

## Tokens

Three layers, each read only by the next. Prefix `--bx-`.

| Layer | Where | Read by | Example |
|---|---|---|---|
| Primitive | `styles/tokens.css` `:root`; accent shades in `styles/themes/accents.css` | semantic and component tokens, foundations; the shades only by theme files | `--bx-space-4: 16px`, `--bx-hue-base` |
| Semantic | each `styles/themes/<name>.css` | components | `--bx-accent`, `--bx-text-muted` |
| Component | `styles/tokens.css`, declared on `:root` and every `[data-bx-theme]` | one component | `--bx-card-bg: var(--bx-surface-raised)` |

- Components use semantic and component tokens only, never a literal colour. A literal colour lives only in a theme file.
- A component token is declared on every theme root, not only `:root`: `var()` resolves where a property is declared, so a `:root`-only declaration carries base's colours into every theme (the browser suite caught exactly this on 2026-11-25).
- A theme may set component tokens too (eva sets the card header bar and glow). Its file then loads after `tokens.css`: both declare on a `[data-bx-theme]` selector of equal specificity, so the later file wins.
- A new token is added here in the same change; a semantic token goes in every theme and in `SEMANTIC_TOKENS` (`tokens/tokens.ts`).

### Semantic tokens

| Token | Use |
|---|---|
| `--bx-surface` / `--bx-surface-raised` / `--bx-surface-sunken` | page ground / cards and panels / wells and inputs |
| `--bx-border` | lines and outlines |
| `--bx-text` / `--bx-text-muted` | body text / secondary text, details, counts |
| `--bx-accent` / `--bx-on-accent` | the one accent: primary actions, the waiting badge / text on it |
| `--bx-focus` | the focus outline |
| `--bx-ok`, `--bx-warn`, `--bx-danger`, `--bx-info` / `--bx-on-status` | status fills / text on a status fill |
| `--bx-brand-bg` / `--bx-brand-fg` | a project's mark or brand chip / text on it: the accent and text on accent, except eva light, where it is the bright accent shade with black text (NERV `--brand-bg`, `--brand-fg`); eva's card header bar reads it |
| `--bx-series-green`, `--bx-series-orange`, `--bx-series-blue` | fixed series and sub-label colours that do not follow the accent (NERV `--green`, `--orange`, `--blue`); text at 4.5:1 on every surface. A hint only: the text says what the series is |
| `--bx-font`, `--bx-radius`, `--bx-radius-badge` | the theme's type family and corner radii |

### Component tokens

| Token | Use |
|---|---|
| `--bx-card-bg`, `--bx-card-fg`, `--bx-card-border`, `--bx-card-radius`, `--bx-card-padding`, `--bx-card-gap` | card surface, text, border, radius and spacing |
| `--bx-card-title`, `--bx-card-header-bg`, `--bx-card-header-fg`, `--bx-card-header-padding`, `--bx-card-glow` | card header: heading colour, bar fill, meta text, padding; the card's shadow. Transparent bar and no glow by default; eva fills the bar with the brand colour (`--bx-brand-bg`, text `--bx-brand-fg`) and adds an inset accent glow (NERV `--hdr-bg`, `--hdr-fg`, `--title`, `--glow`) |
| `--bx-stat-bg`, `--bx-stat-fg`, `--bx-stat-muted`, `--bx-stat-border`, `--bx-stat-radius`, `--bx-stat-padding` | stat tile (`bx-stat`) well, value text, label and detail text, border, radius, padding |
| `--bx-badge-radius`, `--bx-badge-font-size`, `--bx-badge-padding`, `--bx-badge-outline-bg` | badge radius, type size and padding; the fill behind an outlined or dashed badge (transparent) |
| `--bx-control-bg`, `--bx-control-fg`, `--bx-control-border`, `--bx-control-radius`, `--bx-control-padding`, `--bx-control-padding-sm` | form controls (`bx-button`, `bx-input`, `bx-select`, `bx-toggle`); `-sm` is the compact button's padding |
| `--bx-meter-height`, `--bx-meter-track`, `--bx-meter-border`, `--bx-meter-radius`, `--bx-meter-mark` | meter (`bx-meter`) bar height, track, border, radius and threshold mark |
| `--bx-ring-meter-size`, `--bx-ring-meter-size-sm`, `--bx-ring-meter-font-size`, `--bx-ring-meter-track` | ring meter (`bx-ring-meter`) size (32 px, `sm` 24 px), its inside text and its track (the border colour, so an empty ring shows in every theme); the tick is the meter's mark |
| `--bx-disclosure-fg`, `--bx-disclosure-indent` | disclosure (`bx-disclosure`) summary text and content indent |
| `--bx-alert-fg`, `--bx-alert-padding`, `--bx-alert-radius`, `--bx-alert-tint` | inline alert (`bx-alert`) text, padding, radius, and how much of the tone tints its ground (10 %) |
| `--bx-timeline-line`, `--bx-timeline-marker-size`, `--bx-timeline-marker-radius`, `--bx-timeline-gap`, `--bx-timeline-indent` | timeline (`bx-timeline`) line colour, marker size (8 px) and radius, gap between rows, indent that holds the line and markers |
| `--bx-avatar-size-sm`, `--bx-avatar-size-md`, `--bx-avatar-bg`, `--bx-avatar-fg`, `--bx-avatar-border`, `--bx-avatar-radius`, `--bx-avatar-stack-gap` | avatar (`bx-avatar`) sizes (20 and 32 px), the well and initials text behind it, border, radius; the gap in a `bx-avatar-stack` |
| `--bx-log-bg`, `--bx-log-border`, `--bx-log-padding`, `--bx-log-max-height` | message log (`bx-message-log`) well, border, padding and the height it scrolls past (300 px) |
| `--bx-message-gap`, `--bx-message-muted`, `--bx-message-own-tint` | message (`bx-message`) gap after the avatar, time and context text, how much accent tints the person's own messages (7 %) |
| `--bx-listbox-bg`, `--bx-listbox-border`, `--bx-listbox-active`, `--bx-listbox-max-height` | listbox popup (`bx-listbox`) well, border, the active option's border and 12 % tint, the height it scrolls past (180 px) |
| `--bx-combobox-popover-z` | combobox (`bx-combobox`) popup overlay: its stack level above the page (10) |
| `--bx-sortable-item-bg`, `--bx-sortable-border`, `--bx-sortable-active`, `--bx-sortable-gap` | sortable list (`bx-sortable-list`) row surface, border, the grabbed or dragged row's border and 12 % tint, gap between rows |
| `--bx-board-height` | board surface (`bx-board-card`) height, 420 px; the board pans and zooms inside it |
| `--bx-composer-gap` | composer (`bx-composer`) gap between the menu, field and buttons |
| `--bx-form-field-gap`, `--bx-form-field-label`, `--bx-form-field-hint`, `--bx-form-field-error`, `--bx-form-field-required` | form field (`bx-form-field`) gap between label, control and texts; label, hint, error and required-marker colours |
| `--bx-list-row-bg`, `--bx-list-row-border`, `--bx-list-row-radius`, `--bx-list-row-padding`, `--bx-list-row-gap`, `--bx-list-row-active`, `--bx-list-row-detail` | list row (`bx-list-row`) surface, border, radius, padding, gap between leading, text and trailing; the active row's border and 12 % tint; secondary text |
| `--bx-tabs-gap`, `--bx-tabs-tab-bg`, `--bx-tabs-tab-fg`, `--bx-tabs-tab-border`, `--bx-tabs-tab-radius`, `--bx-tabs-tab-padding`, `--bx-tabs-active-bg`, `--bx-tabs-active-fg`, `--bx-tabs-active-border`, `--bx-tabs-panel-padding` | tabs (`bx-tabs`) gap between tabs; a tab's surface, text, border, radius and padding; the selected tab's fill, text and border (the accent); panel padding |
| `--bx-dialog-bg`, `--bx-dialog-fg`, `--bx-dialog-border`, `--bx-dialog-radius`, `--bx-dialog-padding`, `--bx-dialog-gap`, `--bx-dialog-width`, `--bx-dialog-backdrop` | modal (`bx-dialog`) surface, text, border, radius, padding and gap; its width (32 rem, capped to the viewport) and the backdrop scrim (45 % of the text colour) |
| `--bx-toast-bg`, `--bx-toast-fg`, `--bx-toast-radius`, `--bx-toast-padding`, `--bx-toast-gap`, `--bx-toast-tint`, `--bx-toast-max-width` | transient message (`bx-toast`) surface, text, radius, padding and gap; how much of the tone tints its ground (10 %) and its width (24 rem) |
| `--bx-tag-bg`, `--bx-tag-fg`, `--bx-tag-border`, `--bx-tag-radius` | tag chip (`bx-tag`) surface, text, border and radius |
| `--bx-chart-bg`, `--bx-chart-fg`, `--bx-chart-axis`, `--bx-chart-grid`, `--bx-chart-border`, `--bx-chart-radius`, `--bx-chart-band-tint`, `--bx-chart-hover-opacity` | charts (`bx-chart-frame` and every `bx-*-chart`): plot surface, value text, axis and tick labels, grid lines, frame border, corner radius, target-band tint (14 %) and the fill opacity of a hovered bar or segment (0.75) |
| `--bx-status-row-gap` | status row (`bx-status-row`) gap between the status badge and the actions |
| `--bx-approval-card-effect`, `--bx-approval-card-gap` | approval card (`bx-approval-card`) what-will-happen text colour; gap between the approve and reject buttons |
| `--bx-empty-state-gap`, `--bx-empty-state-padding`, `--bx-empty-state-fg`, `--bx-empty-state-hint`, `--bx-empty-state-icon` | empty state (`bx-empty-state`) gap between icon, title, hint and action; padding; title text, hint text and icon slot colours |
| `--bx-data-table-bg`, `--bx-data-table-fg`, `--bx-data-table-border`, `--bx-data-table-header-fg`, `--bx-data-table-padding`, `--bx-data-table-sort` | data table (`bx-data-table`) surface, text, row lines, header text and cell padding; the sorted column's header text and chevron (the accent) |
| `--bx-filter-bar-gap` | filter bar (`bx-filter-bar`) gap between the filter fields |

### Themes

| Theme | Look | Mode and accent | Source |
|---|---|---|---|
| `base` | neutral, light, sans, 8 px corners; also the `:root` default | fixed | NERV's Simple · Light palette |
| `plain` | neutral, dark, sans, 8 px corners | fixed | NERV's Simple · Dark · Blue palette |
| `simple` | plain's neutral surfaces, monospace, 6 px corners | dark (default) or light; five accents, orange by default | NERV's Simple (`palette()` in NERV's `src/dashboard-theme.ts`); Simple · Dark · Orange is NERV's `/full` default |
| `eva` | NERV's EVA look: accent-tinted text on near-black (dark) or warm paper (light), square corners, monospace (Share Tech Mono only when installed; no remote fonts), a filled card header bar and glow | dark (default) or light; five accents, orange by default | NERV's Eva (F-047); Eva · Dark · Orange is the original |

A theme is applied with `data-bx-theme="<name>"` on any element; themes nest. `simple` and `eva` also read `data-bx-mode` (`dark`, `light`) and `data-bx-accent` (`orange`, `blue`, `green`, `violet`, `ochre`) **on the same element**: `applyThemeChoice(element, { theme, mode, accent })` in `@voidbrain/bricks/themes` sets all three, checks each part (`themeChoice()`) and clears mode and accent for `base` and `plain`; `applyTheme(element, name)` gives a theme its default mode and accent. The 20 combinations are `THEME_COMBINATIONS`.

How it is built: `accents.css` sets five accent shades per accent (`--bx-hue-base`, the accent on dark; `-tint` and `-soft`, eva's text and muted text on dark; `-deep`, the accent on light; `-ink`, deep mixed 50 % with black, eva's text on light), and each variant theme's dark rule and its `[data-bx-mode='light']` rule build the semantic tokens from them. A light rule redefines every literal colour its dark rule sets (tokens built with `var()` from other tokens, such as the brand colours, follow them). On light grounds the accent is the deep shade with white text on it; eva's light card header keeps the bright shade with black text, as NERV's does.

Every theme and every combination meets WCAG AA: 4.5:1 for text (including text on status fills and on the accent), 3:1 for UI parts. The browser suite runs axe on each theme section and on all 20 combinations through the catalogue's switcher, and checks each text pair's contrast from the computed tokens (text, status, accent and series colours on every surface; text on the accent, status, brand and header fills).

## Foundations

- **Type:** sizes `--bx-font-size-xs` 11 px to `--bx-font-size-2xl` 23 px; body line height 1.5; weights regular 400, medium 500, bold 700.
- **Spacing:** a 4 px grid, `--bx-space-1` 4 px to `--bx-space-8` 32 px.
- **Radii and lines:** `--bx-radius-0`, `-sm` 3 px, `-md` 6 px, `-lg` 8 px; 1 px lines.
- **Focus:** a 3 px `--bx-focus` outline, 2 px offset, on `:focus-visible`, inside any themed root (`foundations.css`).
- **Motion:** `--bx-duration-fast` 120 ms, `--bx-duration-base` 200 ms, one standard easing; `prefers-reduced-motion` stops motion.
- **Layout:** classes in `foundations.css`, names in `LAYOUT_CLASSES` (`@voidbrain/bricks/foundations`). `bx-stack` (a column), `bx-cluster` (a wrapping row), `bx-grid` (as many columns as fit `--bx-grid-min`, default 16rem, never wider than the screen), `bx-columns` (one column below `md`, `--bx-columns` from `md` up; add `bx-columns-phone` to keep `--bx-columns`, default 2, on a phone too, for short paired fields), `bx-safe-area` (padding clear of a phone's notch and home indicator, at least `--bx-safe-min`; the page needs `viewport-fit=cover`). Gaps come from the spacing scale: `--bx-gap`, or a `bx-gap-n` class for `--bx-space-n`; default `--bx-space-3`.
- **Visually hidden:** `bx-sr-only` (`SR_ONLY_CLASS`) hides text on screen and keeps it for screen readers: a label the layout shows another way, a heading for the outline.
- **Breakpoints:** phone first, `min-width` only: `sm` 480 px, `md` 768 px, `lg` 1024 px (`BREAKPOINTS`, `minWidth()`). A media query cannot read a custom property, so CSS repeats the numbers; the browser suite checks `bx-columns` switches at `md`. Everything fits 320 px without horizontal scroll.
- **Safe areas:** `--bx-safe-top`, `-right`, `-bottom`, `-left`: `env(safe-area-inset-*)`, 0 px off phones.
- **Icons:** a small line set on a 24 px box, 2 px stroke, round caps, in `currentColor` so it takes the text colour of every theme (`ICON_NAMES`: check, close, plus, minus, chevrons, menu, more, search, info, warning, error). Inline SVG through `bx-icon`; no icon font, sprite file or CDN. Size `--bx-icon-size` (1.25em), stroke `--bx-icon-stroke`. An icon next to text that says the same is decorative (hidden from screen readers); an icon alone gets a `label`. Colour never carries meaning alone, so a status icon sits next to its status in text. A new icon is added on real demand, drawn to the same box and stroke.

## Components

| Component | Entry point | Use |
|---|---|---|
| `bx-button` | `components` | action button (`primary`, `secondary`, `danger`, `ghost`), `size` `md` or compact `sm` (24 px target, for dense rows), emits `pressed` |
| `bx-input` | `components` | single-line text input bound with `[(value)]`, `[formField]` or a reactive form control; sets `aria-invalid` when `invalid`; emits `touch` on blur |
| `bx-select` | `components` | native select over `SelectOption[]` (with optional `group` rendered as `<optgroup>`), bound like `bx-input`; emits `touch` on blur |
| `bx-combobox` | `components` | WAI-ARIA filterable select over `ComboboxOption[]` built on `bx-listbox`: optional `group`, `rank` and `hint`, type-to-filter by label, hint and group with the match marked in label and hint (F-018-T03), sort switch (`given`, `alpha`, `rank` highest first), empty-state text, bound like `bx-select`; emits `touch` on blur. The popup is an overlay under the input at the control's width (`--bx-combobox-popover-z`): opening it never moves the page; it always opens downward |
| `bx-toggle` | `components` | accessible binary switch (`role="switch"`) bound with `[(checked)]`, `[formField]` or a reactive form control; emits `touch` on blur |
| `bx-form-field` | `components` | a labelled wrapper for one control: the label wraps it, `hint` and `error` are linked with `aria-describedby`, an error marks the control `aria-invalid` and is announced (`role="alert"`), `required` adds `aria-required` and a marker; the field owns the wiring, so do not also bind `ariaDescribedBy` or `invalid` on the control inside |
| `bx-tag` | `components` | bordered chip for metadata or filters; `removable` adds an accessible remove button emitting `removed` |
| `bx-card` | `components` | a raised panel; `heading` adds a header row (an `h2` to `h6` by `headingLevel`, a meta slot for `[bx-card-meta]` content) and names the region by it; without a heading, `label` names the region |
| `bx-stat` | `components` | a stat tile: `label`, `value` (text; the project formats numbers) and optional `detail`, as a group named by its label; lay several out with `bx-grid` |
| `bx-icon` | `components` | an inline SVG icon from the set in `currentColor`; decorative unless given a `label` (then `role="img"` with that name); an unknown name draws nothing |
| `bx-badge` | `components` | a short label on a tone (`accent`, `ok`, `warn`, `danger`, `info`, `neutral`); `appearance` `solid`, `outline` (tone as border and text, a vote chip) or `dashed` (a provisional or shadow state; the text says so too); `live` gives it `role="status"` |
| `bx-meter` | `components` | a bar for `value` between `min` and `max` (`role="meter"`, needs a `label`, `valueText` for words), an optional `threshold` mark and a tone; show the number in text beside it |
| `bx-ring-meter` | `components` | a small ring for a header line (F-026, nerv:F-170-T06): the full circle is `max`, the arc is `value`, a `threshold` tick, one or two letters of `text` inside, a tone, `size` `sm` or `md`; the required `label` is its name and tooltip and says the value in words; `null` draws an empty ring, never zero |
| `bx-disclosure` | `components` | a native `details` with a `summary` line; `[(open)]`; keyboard and expanded state from the browser |
| `bx-alert` | `components` | an inline note or error with a toned border and tint, a decorative icon and a `[bx-alert-actions]` slot; `announce` `none` (`role="note"`), `polite` (`status`) or `assertive` (`alert`) |
| `bx-timeline`, `bx-timeline-item` | `components` | a vertical timeline: a list (`label` names it) of items, each a `time` (`datetime` for machines), a `[bx-timeline-meta]` slot (a badge, a version), the body, a muted `detail` and a `[bx-timeline-actions]` slot; the marker's `tone` is a hint, the text says the kind; the project orders the rows and shows its own empty text |
| `bx-avatar`, `bx-avatar-stack` | `components` | an avatar: the image at `src`, or the initials of `name` when there is none or it fails to load; named by `name`, or `decorative` when the name is written beside it; `pixelated` for pixel-art sprites; `size` `sm` 20 px or `md` 32 px. `bx-avatar-stack` is a row of avatars named as a group by `label` |
| `bx-message-log`, `bx-message` | `components` | a scrolling, focusable message log (`role="log"`, polite, named by `label`) that keeps the newest message in view while the reader is at the end (`follow`); each `bx-message` has a `[bx-message-avatar]` slot, a `time`, the sender `who`, a muted `context`, the body, `own` (accent tint) and a `tone` side bar (a hint; the text says what happened) |
| `bx-composer` | `components` | a message field with a visually hidden `label`, `[bx-composer-avatar]` and `[bx-composer-actions]` slots and a send button (`sendLabel`); `[(value)]`; emits `send` with the trimmed text and clears; with `commands`, `/` opens a slash-command menu (WAI-ARIA combobox, list autocomplete: ArrowDown and ArrowUp, Enter picks, Escape closes) and emits `commandPick` |
| `bx-listbox` | `components` | the popup of a combobox: options (`ListboxOption`) with an `active` index the input points at with `aria-activedescendant`, `handleKey` for the input's keys, `pick` on Enter or click; `highlight` marks a text in each label and description (bold, underlined, as text); each option keeps its content height (the list scrolls past `--bx-listbox-max-height`) with the description on its own line under the name (B-006); focus stays in the input |
| `bx-chart-frame`, `bx-line-chart` | `components` | plain-SVG line chart (`bx-line-chart`) on the shared chart frame (`bx-chart-frame`): one or more series over a number or time axis (`timeZone` `utc` by default, `local` for the viewer's zone, DST-correct; axis ticks, point readout and data table follow it, the data is never shifted), optional target bands and markers, non-colour dashes and point shapes, roving keyboard focus on points (`pointSelect`), SVG `<title>`/`<desc>`, and a `bx-disclosure` data-table fallback |
| `bx-bar-chart`, `bx-stacked-bar-chart`, `bx-donut-chart` | `components` | on the same frame: a bar chart (one series, vertical or horizontal, from zero, a value label on every bar, `barSelect`); a stacked bar chart (several series per category, a total per bar, each series a colour and a fill pattern in bars and legend, `segmentSelect`); a donut (shares with percentages, a centre total, at most `maxSlices` slices with the smallest grouped into an Other slice, colour and pattern per slice, `sliceSelect`); the vertical column variant (`orientation="vertical"`, the default) rotates its category labels −45° when the widest label's estimated diagonal footprint fits the band step and −90° when it does not, so a chart is narrow enough to sit beside another (F-019); both bar charts draw their text at the theme size whatever their width (laid out in the measured width, not scaled by the viewBox), keep bars at most 40 px thick, cut category labels past 128 px with an ellipsis and the full name as a tooltip, and highlight a hovered mark by its fill alone, with an outline focus ring that never resizes it (B-004); a column chart draws a category's optional icon (`BarChartDatum.icon`, `categoryIcons` on the stacked chart) unrotated in place of its name, which becomes its tooltip and stays the accessible name and in the table (F-023); each with roving keyboard focus, SVG `<title>`/`<desc>` and the data table |
| `bx-sunburst-chart` | `components` | on the same frame: a tree (`SunburstNode`: `label`, `value`, `children`; a parent without a value sums its children) as rings, one per depth, angles by value, a colour per top-level branch (deeper rings lighter); hover and focus read path, value and share; Left and Right move between siblings, Up to the parent, Down to the first child; Enter or a click zooms into a branch, Escape or the centre button (`zoomOutLabel`) goes back; a label only where it fits, with a background halo, the rest in the tooltip; a data table of every arc (F-020-T01) |
| `bx-work-graph` | `components` | cards in queue order (`rank`, left to right then down, one column on a phone; `layoutWorkGraph`) with plain-SVG dependency lines, critical path and slack labels, rank numbers, keyboard-focusable cards (Left/Right in queue order, Up/Down a row), a text list in queue order by toggle, empty & problems states, the Workshop v2 card (title button emits `nodeOpen`; a checkbox emits `selectionToggle` and shows `selectedIds` with an outline; a ⋯ button, the Menu key and Shift+F10 emit `menuRequest`; a `handleTemplate` slot for the consumer's drag handle; an Eva glyph per state beside the state word, hidden from screen readers), lines routed through the gaps between cards in straight segments with rounded corners (`lineShape="square"` for right angles; `lines="under"` draws straight lines under the cards and raises the lines of a hovered, focused or selected card), each line a button named by both ends that emits `lineSelect`, lines drawn only near the screen, optional `nodeTemplate` skin hook (inside the title) and CSS parts (`node`, `edge`, `line`); no dates, no PERT; every word from `labels` (`WorkGraphLabels`, English by default, so a project passes Italian); `nodeFocus` emits the hovered or focused card's id (null on leave) and `highlight` marks cards `lineage` (an accent ring) or `dim` (dotted border on the sunken surface, never faded); `selectable` and `menu` switch off the checkbox and the ⋯ button; `focusNode(id)` returns focus to a card's title |
| `bx-sortable-list` | `components` | a list the consumer reorders: items (`SortableItem`: `id`, `label`, optional `detail`) with a drag handle (pointer and touch: the row follows the pointer above the others, the rows it passes slide to open the gap, a dashed placeholder the size of the row marks where it lands, and the order changes on the drop; the slot comes from the boxes measured at grab time, F-022) and move up/down buttons; Space grabs, arrows move, Space drops, Escape cancels; each move announced in a polite live region; emits `orderChange` (the ids in the new order) and `reorderCancel`, never persists; CSS parts (`item`, `handle`); its words (handle, move buttons, instructions, announcements) come from `labels` (`SortableLabels`, English defaults; F-021-T03) |
| `bx-list-row` | `components` | a row for a list: a `[bx-list-row-leading]` slot or decorative `icon`, the `label`, optional secondary `detail`, and a `[bx-list-row-trailing]` slot for actions; `interactive` makes the label area a button that emits `rowSelect` and reports `active` with `aria-pressed`; trailing actions stay their own buttons |
| `bx-tabs`, `bxTabPanel` | `components` | the ARIA tabs pattern: a named tablist over `TabItem[]` (`id`, `label`, optional `disabled`), one panel per tab labelled by its tab and hidden unless selected; roving tabindex with automatic activation (ArrowLeft/Right wrap past disabled tabs, Home/End), `[(selected)]` emits `selectedChange`; panels are `ng-template bxTabPanel="<id>"` content |
| `bx-dialog` | `components` | a modal on the native `<dialog>` (`showModal`/`close`): focus trap, inert page and Escape from the browser, focus returned to the opener on close; `[(open)]`, named by its `heading` (or `label`), a body and a `[bx-dialog-actions]` slot, emits `closed`; a backdrop click closes only with `dismissible` (default false) |
| `bx-toast` | `components` | a transient message as a polite live region (`role="status"`, `aria-live="polite"`): `message`, a `tone` hint, an optional `duration` (ms) that auto-dismisses, and a dismiss button (`dismissLabel`); hides and emits `dismissed`, never steals focus, a new message shows it again; motion stops under reduced motion |
| `bx-status-row` | `patterns` | a row naming a thing with its status: a `bx-list-row` (the `label`, optional `detail` meta) with a `bx-badge` saying the `status` on a `tone` and a `[bx-status-row-actions]` slot for the consumer's own buttons; not interactive, emits nothing |
| `bx-approval-card` | `patterns` | a card presenting one action for owner approval: a `bx-card` named by its `heading` (`headingLevel`), a body slot, the `effect` text saying what will happen, and approve/reject buttons (`approveLabel`, `rejectLabel`) emitting `approved`/`rejected`; it never acts itself, the consumer performs the action |
| `bx-empty-state` | `patterns` | an empty state: a `[bx-empty-state-icon]` slot (a decorative icon or an illustration), a `title`, an optional `hint`, and an action button when `actionLabel` is set, emitting `action` |
| `bx-data-table` | `patterns` | a data table named by `label`, with keyed rows (`track row.id`): `columns` (`TableColumn`: `id`, `label`, optional `sortable` and `align` `start`/`end`) and `rows` (`TableRow`: `id`, `cells` holding the text per column id). A sortable header is a button cycling none → ascending → descending → none, reported with `aria-sort` and a chevron; the table sorts its rows by the active column's cell text (numbers in text compare numerically) and emits `sortChange` (`TableSort`, or null when the sort clears). `selectable` makes the first cell of every row a button emitting `rowSelect` with the row id. Cells are text, never markup; the consumer shows its own empty state |
| `bx-filter-bar` | `patterns` | a bar of filters bound by inputs and outputs: `filters` (`FilterDefinition`: `id`, `label`, `kind` `text` or `select`, `options` for a select, optional `placeholder`), one `bx-form-field` wrapping a `bx-input` or `bx-select` each; `[(values)]` holds the value per filter id (a missing id reads as empty) and emits `valuesChange` on every edit. The bar filters nothing itself: the consumer applies the values to its own rows |
| `bx-status-card`, `bx-notice-card`, `bx-checklist-card`, `bx-recipe-card` | `surfaces` | NERV's four genUI cards, same component ids, schemas and validation |
| `bx-image-choice-card` | `surfaces` | the image-choice genUI surface (`nerv-image-choice-card`, added in bricks): a radio-group gallery of candidate images, each with required alt text and a source/licence/author caption (`sourceUrl` shown as text, never a link). Roving tabindex, manual activation: arrows and Home/End move focus, Space/Enter or a click selects; a "none of these" radio when `allowNone`. Emits `chosen` (`{candidateId | null}`); `imageUrlPattern` (default: relative paths only) and `noneLabel` come from the consumer. It never downloads or saves — the consumer saves the accepted image after approval |
| `bx-runway-card` | `surfaces` | the runway surface (`nerv-runway-card`, F-021-T01): per project the agent hours before a block ("at least" when some steps have no estimate), the blocks it reaches by kind and id, the owner hours that unblock, then the projects with nothing to do and why. One card for the fixed panel and a model's answer; its words come from `labels` (`RunwayLabels`, English defaults) |
| `bx-choice-card` | `surfaces` | the choice surface (`nerv-choice-card`, F-021-T02): a question in a fieldset named by its prompt, one choice (radios) or several (checkboxes, `multiple`), an optional Other text (`allowOther`); native inputs, so the keyboard works; Send emits `answered` (`ChoiceAnswer`: option ids and the Other text, checked by `choiceAnswer`); words from `labels` (`ChoiceLabels`) |
| `bx-form-card` | `surfaces` | the form surface (`nerv-form-card`, F-021-T06): up to 12 typed fields (number with an optional unit and bounds, text with a limit, date with bounds), each in a `bx-form-field` with its hint and bounds in words; native inputs (a number takes a decimal comma or point, a date the native picker); Send checks every field (`formAnswer`), shows each error next to its field and focuses the first, or emits `answered` (`FormAnswer`: typed values by field id, `null` for an empty optional field); words from `labels` (`FormLabels`) |
| `bx-board-card` | `surfaces` | the board surface (`nerv-board-card`, F-021-T07): boxes, sticky notes, group frames and labelled arrows, each item attributed (`by`). The owner edits by pointer (drag an item, drag the board to pan) or by keys: arrows move (Shift: 50), Space selects, C connects the selected item to the focused one, Enter edits a label, arrows on the board pan; zoom and reset buttons. Every edit is a validated `BoardOp` (add, connect, move, group, label) emitted as `changed`; a model edits only through `applyBoardOps` (all or nothing, at most 100 operations). `readOnly` keeps pan and zoom only (a generated code view). Connections are listed for a screen reader. Height `--bx-board-height` |
| `bx-order-card` | `surfaces` | the order surface (`nerv-order-card`, F-021-T03): a list named by its prompt that the owner reorders with `bx-sortable-list` (drag and drop, move buttons, Space grab and arrows); Send emits `answered` (`OrderAnswer`: every id once, checked by `orderAnswer`); words from `labels` (`OrderLabels`, with the list's own words under `list`) |
| `bx-proposal-card` | `surfaces` | the proposal surface (`nerv-proposal-card`, F-021-T04): a summary with a diff (each line says Added or Removed in words) or a text preview, then Accept, Decline, Postpone until a date or Re-evaluate (native radios) and an optional reason; Send emits `answered` (`ProposalAnswer`, checked by `proposalAnswer`); the card never acts; words from `labels` (`ProposalLabels`) |
| `bx-owner-check-card` | `surfaces` | the owner check surface (`nerv-owner-check-card`, F-021-T05): the commands to paste as code, each with a Copy button (clipboard when allowed; `copied` reports it), the expected result, then Pass or Fail (native radios) and an optional note; Send emits `answered` (`OwnerCheckAnswer`, checked by `ownerCheckAnswer`); words from `labels` (`OwnerCheckLabels`) |
| `bx-surface` | `surfaces` | validates one surface payload and renders its card, or a rejection alert; emits `rejected`, `checklistToggle`, `chosen` and `answered` (`SurfaceAnswer`, the input surfaces' validated answers); forwards `imageUrlPattern` and `noneLabel` to the image-choice card and `labels` (`SurfaceLabels`, per card) to the cards added from F-021 on |

Each component is shown in every theme in the catalogue (`npm start`). Components are added only on real demand: the record that adds one names the project or surface that needs it.

## Live views

Render once, then update only what changed; lists are keyed rows (`@for … track id`): a new payload patches, adds, moves or removes rows, never rebuilds the list. The checklist card keeps a row's DOM node across payloads (unit-tested). Non-Angular pages use `@voidbrain/bricks/live` (`createLiveView`, `patchKeyedRows`, `setText`, `setAttr`), which builds nodes with DOM APIs only (never `innerHTML`) and writes only changed text and attributes. `setAttr` refuses `on*` attributes, and `patchKeyedRows` throws on a duplicate key before touching the DOM. The helper adds no listeners and keeps no global state beyond a `WeakMap` per container. Angular templates keep `@for … track`; when an Angular component hosts the helper (as the catalogue's `live-demo.ts` does), it mounts `createLiveView` in `ngAfterViewInit` on a `viewChild` element, calls `update` from its own state changes, and releases what it started (observers, subscriptions, timers) in `ngOnDestroy`.

## Accessibility

- Every interactive element is reachable and operable by keyboard, with a visible focus and an accessible name.
- Colour never carries meaning alone: a status badge also says the status in text.
- Text from a payload is always text: never `innerHTML`, never parsed as markup (unit-tested with hostile payloads).
- Images that carry meaning have alt text (a recipe photo uses its caption, or the recipe title; an image-choice candidate requires alt).

## Writing in this repository

- Plain English, short sentences, active voice. Say what is, not what might be.
- Name things as the code names them: files, functions, commands in backticks, linked when they are paths.
- Dates are absolute (`2026-11-25`), never "yesterday" or "last week".
- One owner per fact: link to it rather than restating it. AGENTS for how to work, the backlog for status, this guide for look and voice, README for what the library does.

## Keeping it in step

A change that adds or alters a token, a theme, a text style, a component or the voice updates this guide in the same PR. A design doc that disagrees with the code becomes a backlog record.
