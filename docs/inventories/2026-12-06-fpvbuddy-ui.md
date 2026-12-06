# FPVBuddy UI inventory against `@voidbrain/bricks`

Read-only inventory for `F-009-T01`: FPVBuddy `origin/main` (`7d8c38d`, Angular 22 offline PWA — Angular 22 upgrade already landed in `fpvbuddy:F-007-T03`) mapped against `bricks` `origin/main` (`07aa708`, published `v0.12.0`).

FPVBuddy restyles by theme, never by overriding a bricks component locally. Generic gaps go to `bricks` as proposals (`fpvbuddy:F-008-T06`); domain-specific pieces stay in FPVBuddy.

## 1. Visual tokens (`src/styles.css` `@theme`)

| FPVBuddy token | Bricks semantic / primitive token | Status | Notes |
|---|---|---|---|
| `--color-background`, `--color-surface` | `--bx-surface` | ✅ Published | Set in consumer FPVBuddy dark theme |
| `--color-surface-container-lowest` .. `highest` | `--bx-surface-sunken`, `--bx-surface-raised` | ✅ Published | Three-tier surface mapping; intermediate M3 steps map to these in the theme |
| `--color-on-surface`, `--color-on-surface-variant` | `--bx-text`, `--bx-text-muted` | ✅ Published | — |
| `--color-primary`, `--color-primary-container` | `--bx-accent`, `--bx-on-accent`, `--bx-focus` | ✅ Published | — |
| `--color-secondary`, `--color-secondary-container` | `--bx-ok`, `--bx-on-status` | ✅ Published | — |
| `--color-tertiary`, `--color-error` | `--bx-warn`, `--bx-danger`, `--bx-on-status` | ✅ Published | — |
| `--color-outline`, `--color-outline-variant` | `--bx-border` | ✅ Published | — |
| `--font-family-body`, `--font-family-label` (`Inter`) | `--bx-font` (`--bx-font-sans`) | ✅ Published | Local woff2 preserved in FPVBuddy theme (offline PWA) |
| `--font-family-headline` (`Space Grotesk`) | — | ❌ Gap (G3) | Bricks exposes `--bx-font` / `--bx-font-sans` / `--bx-font-mono`; optional display font token |
| `--radius-*` | `--bx-radius`, `--bx-radius-badge`, `--bx-radius-0`/`sm`/`md`/`lg` | ✅ Published | — |
| Safe-area & spacing | `--bx-space-1`..`8`, `--bx-safe-top`/`right`/`bottom`/`left` | ✅ Published | — |

## 2. Components and patterns (`src/app/`)

| FPVBuddy piece | Bricks target (exported name) | `F-003` step | Status | Notes |
|---|---|---|---|---|
| `actions-bar`, `vision-ui`, `llm-ui` buttons | `BxButton` (`bx-button`) | `F-003-T01` | ✅ Published | Variants `primary`, `secondary`, `danger`, `ghost` |
| `llm-ui` text input | `BxInput` (`bx-input`), `BxFormField` (`bx-form-field`) | `F-003-T01`, `F-003-T02` | ✅ Published | — |
| `batteries-filters` checkboxes (Charged…) | `BxToggle` (`bx-toggle`), `BxTag` (`bx-tag`) | `F-003-T01` | ✅ Published | — |
| Battery state labels (`pages/batteries`) | `BxBadge` (`bx-badge`) | `F-003-T01` | ✅ Published | Tones `accent`, `ok`, `warn`, `danger`, `info`, `neutral` |
| `header`, `llm-ui`, `vision-ui` panels | `BxCard` (`bx-card`) | `F-003-T01` | ✅ Published | — |
| `nav` (mobile bottom nav bar, 3 route links) | — | — | ❌ Gap (G1) | `BxTabs` (`F-003-T02`) is an ARIA `role="tablist"` over in-page panels, not a `<nav>` route bar with `--bx-safe-bottom` |
| Battery rows with status rail (`pages/batteries`) | `BxStatusRow` (`bx-status-row`) / `BxListRow` (`bx-list-row`) | `F-003-T05`, `F-003-T02` | ✅ Published | — |
| `batteries-filters` bar | `BxFilterBar` (`bx-filter-bar`) | `F-003-T06` | ⚠️ Partial (G2) | Supports `FilterKind = 'text' \| 'select'`; multi-toggle chip filters not yet a `FilterKind` |
| Empty battery list (`pages/batteries`) | `BxEmptyState` (`bx-empty-state`) | `F-003-T05` | ✅ Published | — |
| `vision-ui` camera viewfinder & LIVE overlay | — | — | ➖ Stays FPVBuddy | Domain-specific live camera stream and overlay |
| `Material Symbols Outlined` local icon font | — | `F-003-T07` | ➖ Stays FPVBuddy | Offline PWA icon font; `BxIcon` uses its own SVG registry |
| `footer` & mobile PWA page shell (`app.ts`) | — | `F-003-T07` | ➖ Stays FPVBuddy | App-specific PWA shell using `--bx-space-*` and `--bx-safe-*` |

## 3. Gap candidates owned by `bricks`

- **G1 — Bottom navigation bar:** a mobile `<nav>` bar with route links, icon + label slots, active-route state, and `--bx-safe-bottom` inset (`BxTabs` does not fit route navigation).
- **G2 — Toggle / chip `FilterKind` in `BxFilterBar`:** extend `FilterKind` (`'text' | 'select'`) with a toggle/chip filter if FPVBuddy's battery filter bar needs it without a local wrapper.
- **G3 — Display / headline font token (optional):** `--bx-font-display` alongside `--bx-font` and `--bx-font-mono` so themes with a separate headline face (`Space Grotesk`) need no project-only token.

## 4. Angular prerequisite status

FPVBuddy completed its Angular 21 → 22 upgrade (`fpvbuddy:F-007-T03`, PR #15), so `@voidbrain/bricks`'s Angular `^22.3.0` peer range is already met. Next step here: `F-009-T02` (migration note `docs/adoption/fpvbuddy.md` and release).
