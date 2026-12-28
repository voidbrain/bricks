# Migration note: FPVBuddy (`F-009-T02`)

How 🛸 FPVBuddy moves its UI onto `@voidbrain/bricks`. This page is bricks' side only. The switch itself is FPVBuddy's own work (its F-008), and most of it is done: FPVBuddy is on bricks 0.41.0, with its own theme, `bx-nav-bar` and `bx-status-row`.

The note was written on 2026-12-28. It describes bricks 0.41.0 (released 2026-12-23, changelog heading `## [0.41.0] - 2026-12-23`), the first release that carries every piece FPVBuddy asked for. The mapping comes from the [FPVBuddy UI inventory](../inventories/2026-12-06-fpvbuddy-ui.md) (FPVBuddy `7d8c38d`).

## 1. Prerequisite: Angular 22

`@voidbrain/bricks` has the peer range `^22.3.0` for `@angular/core` and `@angular/common`, so it needs Angular 22. FPVBuddy finished its Angular 21 → 22 upgrade in `fpvbuddy:F-007-T03` (its PR #15), so the prerequisite is met; a project still on Angular 21 upgrades first and then installs bricks.

## 2. Install and theme

Install `@voidbrain/bricks@0.41.0` or later. FPVBuddy keeps its look as a theme of its own, dark only, in its `src/fpvbuddy-theme.css`: that file sets the bricks semantic tokens under `[data-bx-theme='fpvbuddy']`, and `<body>` carries `data-bx-theme="fpvbuddy"`. The style sheet imports, in this order:

1. `@voidbrain/bricks/styles/tokens.css`
2. `fpvbuddy-theme.css`
3. `@voidbrain/bricks/styles/foundations.css`

`styles/bricks.css` would bring bricks' own themes too, which FPVBuddy does not use. `applyThemeChoice` is not for this theme: it knows only the names in `THEMES` and falls back to `base` for another.

FPVBuddy's Material-style names (`--color-*` in its `@theme`) stay as one alias layer that reads the bricks tokens, as the inventory's section 1 maps them. Colours, fonts and radii change in the theme file, never by overriding a component. The fonts are local files, since the app works offline.

## 3. Pieces

Every gap the inventory named is published:

| Inventory | Bricks | Since |
|---|---|---|
| G1, bottom route bar (`nav`, three route links) | `bx-nav-bar` with `NavBarItem` and the `navigate` output; router-agnostic, safe-area inset at the bottom | 0.36.0 (F-009-T04) |
| G3, headline font (`Space Grotesk`) | `--bx-font-display`, used by `bx-card` titles and `bx-dialog` headings; bricks' themes set it to their own `--bx-font`, FPVBuddy's theme sets Space Grotesk | 0.36.0 (F-009-T05) |
| Full-width actions in the vision panel | `bx-button` `block` | 0.41.0 (F-009-T03) |
| G2, filter toggles and chips | `bx-toggle` and `bx-filter-chip`, checked against 0.34.1 by FPVBuddy:F-008-T06; `bx-filter-bar` keeps its `text` and `select` kinds | `bx-filter-chip` 0.34.0, `bx-toggle` earlier |

The buttons, inputs, form fields, badges, cards, status rows, list rows and empty state in the inventory's section 2 map as listed there.

These stay FPVBuddy's own: the camera viewfinder and LIVE overlay, the Material Symbols icon font, and the PWA page shell.
