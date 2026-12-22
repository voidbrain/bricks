# Migration note: Hobo (`F-007-T03`)

How 🗺️ Hobo moves its UI onto `@voidbrain/bricks`. This page is bricks' side only. The switch itself is Hobo's own work (its F-010).

The note was written on 2026-12-15 and checked again on 2026-12-22. It describes bricks 0.40.0 plus the `hobo` theme, which is Unreleased. The release that carries this note and the theme is named here when it is published. The mapping comes from the [Hobo UI inventory](../inventories/2026-12-02-hobo-ui.md) (Hobo `4d38f2e`). The owner chose the look on 2026-12-04, option B: a `hobo` theme in light and dark.

## 1. The one change: the `hobo` theme

Hobo imports `@voidbrain/bricks/styles/bricks.css` once and applies the theme to its root element at start-up:

```ts
import { applyThemeChoice } from '@voidbrain/bricks/themes';

applyThemeChoice(document.documentElement, { theme: 'hobo' });
```

With no `mode`, the choice is `auto`. The root takes `data-bx-mode="dark"` or `"light"` from `prefers-color-scheme` and follows the device while the page is open (F-025-T02). This replaces Hobo's own `@media (prefers-color-scheme: dark)` block. The accent is `teal`, the only accent `hobo` takes (`THEME_ACCENTS.hobo`). To offer a choice later, pass a stored `{ theme: 'hobo', mode }`; `bx-theme-switch` lists `hobo` too.

The theme keeps Hobo's values. Each Hobo token becomes the bricks token:

| Hobo `var(--…)` | Light / dark | Bricks token |
|---|---|---|
| `--color-bg` | `#f7f4ee` / `#12191c` | `--bx-surface` |
| `--color-surface` | `#ffffff` / `#1b2428` | `--bx-surface-raised` |
| `--color-text` | `#1f2a30` / `#e8eef0` | `--bx-text` |
| `--color-muted` | `#5b6970` / `#9aabb2` | `--bx-text-muted` |
| `--color-accent` | `#1d6f72` / `#5bb8b5` | `--bx-accent`, `--bx-focus` |
| `--color-accent-contrast` | `#ffffff` / `#0c1416` | `--bx-on-accent` |
| `--color-border` | `#d9d3c7` / `#2e3a3f` | `--bx-border` |
| `--color-danger` | `#b3261e` / `#ff8a80` | `--bx-danger` |
| `--space-*` | 4 to 32 px | `--bx-space-*`: `--space-3` → `--bx-space-4`, `--space-4` → `--bx-space-6`, `--space-5` → `--bx-space-8` |
| `--font-size-body`, `--font-size-small` | 16 px, 14 px | `--bx-font-size-lg`, `--bx-font-size-md` |

Rename the uses to the bricks names, or keep Hobo's names as one alias layer in `src/styles.scss` read from the bricks tokens (`--color-bg: var(--bx-surface)`). Do not set the bricks tokens to Hobo's values: the theme already holds them, and a project restyles by theme, never by overriding a component. Hobo has no ok, warn, info or chart colours; the theme gives it base's, checked at WCAG AA on the warm ground.

## 2. Visual shifts for the owner to accept or tune

Bricks' parts are not Hobo's hand-made ones. These differences remain after the switch. Each is a bricks-wide value, so tuning one is a change to the `hobo` theme or to bricks, decided by the owner:

| What | Hobo today | With bricks |
|---|---|---|
| Focus ring | 2 px accent, 2 px offset | 3 px `--bx-focus`, 2 px offset |
| Component body text | 16 px | 14 px (`--bx-font-size-md`); page text can stay at 16 px |
| Title | 24 px | 23 px (`--bx-font-size-2xl`) |
| Breakpoint | 720 px | 768 px (`BREAKPOINTS.md`, `minWidth('md')`) |
| Field ground | `--color-surface` (white) | `--bx-surface-sunken` (`#fbfaf7` light, `#151d20` dark) |

## 3. Pieces

Every piece the inventory marked ⏳ is published (0.40.0):

| Hobo piece | Bricks |
|---|---|
| Labelled fields with errors (name, trip name, taxonomy inputs) | `bx-form-field` around `bx-input`, `bx-select` or a native `textarea` |
| Trip start and end dates | `bx-input` `type="date"` (H1 is done) |
| Place, trip and candidate rows with Edit, Delete or Add | `bx-list-row` with trailing `bx-button`s |
| "No places yet…", "No trips yet…" | `bx-empty-state` with Add place or Add trip as its action |
| Category, tag and group-by filters | `bx-filter-bar` |
| Save and delete notices | `bx-alert` (`polite`, `danger`), or `bx-toast` for a passing notice |
| Buttons, selects with groups, combobox, disclosure, sortable stops | `bx-button`, `bx-select`, `bx-combobox`, `bx-disclosure`, `bx-sortable-list` (as the inventory maps them) |
| Per-stop actions (H3) | `bx-sortable-list` with an `ng-template bxSortableActions` (F-007-T04, 0.36.0) |
| Header bar | `bx-app-header` (F-064-T02, 0.36.0) |
| Place photos (`hobo-place-images`, H5) | `bx-photo-strip` (F-063-T01, 0.35.0) |
| Visually hidden lists, safe areas | `bx-sr-only`, `bx-safe-area` |

These stay Hobo's own until the owner decides otherwise:

- home page text and native `fieldset`/`legend` grouping: plain text and markup on bricks tokens;
- H2, server-fed combobox suggestions: `bx-combobox` filters its given options by label, so Hobo's geocode list keeps its own buttons or passes every candidate's label as it is;
- H3's other half, moving a stop to another day: a Hobo action in the row's actions slot;
- H4, the map (`hobo-map-view`): bricks has no map part.
