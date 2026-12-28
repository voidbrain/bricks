# Migration note: FPVBuddy (`F-009-T02`)

How 🛸 FPVBuddy moves its UI onto `@voidbrain/bricks`. This page is bricks' side only. The switch itself is FPVBuddy's own work (its F-008).

The note was written on 2026-12-28. It describes bricks 0.41.0 (released 2026-12-23, changelog heading `## [0.41.0] - 2026-12-23`), the first release that carries every piece FPVBuddy asked for. The mapping comes from the [FPVBuddy UI inventory](../inventories/2026-12-06-fpvbuddy-ui.md) (FPVBuddy `7d8c38d`).

## 1. Prerequisite: Angular 22

`@voidbrain/bricks` has the peer range `@angular/core`, `@angular/common` and `@angular/compiler` `^22.3.0`. FPVBuddy installs it only on Angular 22. FPVBuddy finished its Angular 21 → 22 upgrade in `fpvbuddy:F-007-T03` (its PR #15), so the prerequisite is met; a project still on Angular 21 upgrades first and then installs bricks.

## 2. Install and theme

Install `@voidbrain/bricks@0.41.0` or later, import `@voidbrain/bricks/styles/bricks.css` once, and apply a theme to the root at start-up with `applyThemeChoice(document.documentElement, { theme, mode })` from `@voidbrain/bricks/themes`. FPVBuddy's dark Material-style tokens (`--color-*` in its `@theme`) map to the bricks semantic tokens as the inventory's section 1 lists; keep FPVBuddy's names as one alias layer read from the bricks tokens, never set a bricks token or override a component to match them. The local Inter woff2 files stay (the PWA is offline).

## 3. Pieces

Every gap the inventory named is published:

| Inventory | Bricks | Since |
|---|---|---|
| G1, bottom route bar (`nav`, three route links) | `bx-nav-bar` with `NavBarItem` and the `navigate` output; router-agnostic, safe-area inset at the bottom | 0.36.0 (F-009-T04) |
| G3, headline font (`Space Grotesk`) | `--bx-font-display`, used by `bx-card` titles and `bx-dialog` headings; each theme sets it to its own `--bx-font` until FPVBuddy's theme sets it | 0.36.0 (F-009-T05) |
| Full-width actions in the vision panel | `bx-button` `block` | 0.41.0 (F-009-T03) |
| G2, filter toggles and chips | `bx-toggle` and `bx-filter-chip`, checked against 0.34.1 by FPVBuddy:F-008-T06; `bx-filter-bar` keeps its `text` and `select` kinds | before 0.34.1 |

The buttons, inputs, form fields, badges, cards, status rows, list rows and empty state in the inventory's section 2 map as listed there.

These stay FPVBuddy's own: the camera viewfinder and LIVE overlay, the Material Symbols icon font, and the PWA page shell.
