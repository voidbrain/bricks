# Migration note: NERV (`F-006-T03`)

How 𖣂 NERV moves its UI onto `@voidbrain/bricks`. This page is bricks' side only. The switch itself is NERV's own work (its F-130 migration).

The note was written on 2026-12-09. It describes bricks `main` at 0.17.0 plus Unreleased, and NERV `origin/main`, which depends on `^0.16.0`. The release that carries this note is named here when it is published.

## 1. Tokens

NERV keeps its own palette: `src/dashboard-theme.ts` `palette()`, bound to the host by `ThemeService`. It maps bricks' tokens onto that palette. Today NERV sets the mapping again in each component's styles; there are 28 such blocks in `web/src`. Put it in one place instead: one host rule in `web/src/styles.css` on the workspace root. Each component then reads `var(--bx-…)` with no local block.

| NERV `var(--…)` | Bricks token | Note |
|---|---|---|
| `--panel` | `--bx-surface` | the card and panel face |
| `--panel2` | `--bx-surface-raised`, `--bx-control-bg` on a panel, `--bx-data-table-bg`, `--bx-stat-bg` | |
| `--bg` | `--bx-surface-sunken`, `--bx-control-bg` | the neutral `bx-badge` needs `--bx-surface-sunken: var(--bg)` to pass axe contrast |
| `--border` | `--bx-border`, `--bx-control-border`, `--bx-dialog-border`, `--bx-data-table-border` | |
| `--text`, `--muted` | `--bx-text`, `--bx-text-muted` and each component's `-fg` / `-muted` | |
| `--accent` | `--bx-accent`, `--bx-data-table-sort`, `--bx-disclosure-fg` | axe passes with the disclosure in accent |
| `--brand-fg` | `--bx-on-accent`, `--bx-on-status` | text on danger buttons and status badges |
| `--ok`, `--warn`, `--danger`, `--info` | `--bx-ok`, `--bx-warn`, `--bx-danger`, `--bx-info` | |
| `--brand-bg` | `--bx-brand-bg` | |
| `--title`, `--glow` | `--bx-card-title`, `--bx-card-glow` | the Eva skin |
| `--green`, `--orange`, `--blue` | `--bx-series-green`, `--bx-series-orange`, `--bx-series-blue` | |
| `--control-font` | `--bx-font-size-md` | only inside `@media (max-width: 850px), (pointer: coarse)`: 16 px fields stop phone zoom (NERV's B-182 test) |
| `--kanji`, `--eva00`–`--eva03`, `--topo`, `--land`, `--sea`, `--mark` | none | these stay in NERV: EVA units, the map, the brand mark |

The alternative is bricks' own themes. `applyThemeChoice(element, {theme, mode, accent})` from `@voidbrain/bricks/themes` sets `data-bx-theme`, `data-bx-mode` and `data-bx-accent` on the element. The themes are `base`, `plain`, `eva` and `simple`. Each comes in dark, light or auto, with five accents. NERV's 20 Theme · Mode · Accent combinations correspond to `simple` and `eva` (`THEME_COMBINATIONS`). With this path NERV drops `palette()` and keeps only `ThemeService`, which holds the stored choice.

## 2. Surfaces: `rejected` instead of the global rejection log

NERV's `nerv-surface-renderer` (`web/src/surface-renderer.ts`) draws its own REJECTED block. `bx-surface` validates the same component ids and schemas, then:

- emits `rejected` with the reason as a string. NERV logs it, or sends it to the service, where its rejection log lives. Bricks keeps no global log.
- shows `rejectedLabel` and `rejectedText` in place of the surface.
- emits `checklistToggle`, `chosen` and `answered` (`SurfaceAnswer`). NERV keeps the API calls and approval cards they lead to.

## 3. Fallback and words

Every word bricks shows has an input, with English by default. NERV passes its `i18n.ts` strings:

- `bx-surface`: `rejectedLabel`, `rejectedText`, `noneLabel`, and `labels` (`SurfaceLabels`: `runway`, `ownerCheck`, `proposal`, `order`, `choice`, `form`, `board`).
- Components: `bx-calendar` takes `markLabels`, plus `weekdayNames` and `moveHint` from Unreleased. `bx-step-card` takes `selectLabel` and `menuLabel`. `bx-filter-bar` takes its filter labels and placeholders.
- Dates and numbers come from the host already formatted. NERV formats every date through `src/dates.ts`, never with `toLocale*` inside a component.

## 4. Lessons from NERV's first swaps

- **axe "undecided" glyphs:** an aria-hidden "●" text dot is reported by axe as undecided. Draw it in CSS instead.
- **Accessible names:** a name must start with the words the element shows (label-content-name-mismatch). Bricks' block step cards and calendar sessions do this from Unreleased (B-010-T01). NERV can then drop the calendar workaround from its F-170-T03.
- **Data table hints:** NERV's `::ng-deep .scroll { position: relative }` from F-166-T14 can go once B-011-T01 is released.
- **Unique class names:** NERV's browser tests select by class. A panel class must not repeat a bricks class (`bx-…`) or another panel's class.
