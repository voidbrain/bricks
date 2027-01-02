# Migration note: Grover (`F-008-T02`)

How 🪴 Grover moves its UI onto `@voidbrain/bricks`. This page is bricks' side only. The switch itself is Grover's own work.

The note was written on 2027-01-02. It describes bricks 0.42.0 (published 2026-12-31), the first release with the `grover` theme (F-008-T04) and `bx-segmented` (F-094-T04); 0.43.0 is the latest and changes nothing here. The mapping comes from the [Grover UI inventory](../inventories/2026-12-02-grover-ui.md) (Grover `a860cb7`, which pinned bricks 0.5.0). The owner chose the look on 2026-12-09: Grover's look ships as a theme in bricks, as NERV's Eva theme does, and Grover selects it.

## 1. The one change: the `grover` theme

Grover raises its pin from 0.5.0 to 0.42.0 or later, deletes `apps/client/src/grover-theme.css` and its import, and applies the theme to its root element at start-up:

```ts
import { applyThemeChoice } from '@voidbrain/bricks/themes';

applyThemeChoice(document.documentElement, { theme: 'grover' });
```

With no `mode`, the choice is `auto`. The root takes `data-bx-mode="dark"` or `"light"` from `prefers-color-scheme` and follows the device while the page is open (F-025-T02). This replaces the `@media (prefers-color-scheme: dark)` block of the old file (inventory gap G4 is closed). The accent is `green`, the only accent `grover` takes (`THEME_ACCENTS.grover`). `bx-theme-switch` lists `grover` too.

The theme keeps Grover's values: 28 of 29 are the same as Grover's own file in light and dark. One differs: the light `--bx-warn` is `#a36100` where Grover had `#a86400`, which has 4.31:1 on the paper and failed the AA checks. Grover's own tokens that are not bricks slots (`--gr-radius-lg` 16 px, `--gr-space-10` 40 px) stay in Grover's styles, as do the body's 16 px size override and loading the Inter face in `index.html`.

## 2. Pieces that replace Grover's hand-made ones

| Grover piece | Bricks |
|---|---|
| Global `button` styles | `bx-button` (its danger is filled, its small size differs from `.small`; accept the bricks looks) |
| `input`, `select`, labelled fields with hint and error | `bx-input`, `bx-select`, `bx-form-field` |
| Date and time inputs (G1) | `bx-input` `type="date"` and `"time"` (F-008-T03) |
| `.field.check` rows (G1) | `bx-checkbox` |
| `.segmented` pill picker: room mode, chart time range (G2) | `bx-segmented` (0.42.0) |
| Empty lines, alert lists, loading lines | `bx-empty-state`, `bx-status-row`, `bx-alert` |
| Tables with text cells | `bx-data-table` |
| `localAxis` and `localStamp` UTC workaround (grover:F-029) | `bx-line-chart` `timeZone="local"`; `fullPointTime` names each point in full |
| Number inputs bound to numbers or null | `bx-input` `type="number"` (F-077-T01) |

Look shifts Grover accepts or tunes with bricks: component body text is 14 px (`--bx-font-size-md`) while Grover's pages read at 16 px, and the button looks above.

## 3. What stays open

These stay Grover's own until a decision, and this note does not close them:

- G3, the plants table: name links, per-row buttons, inline selects and conditional cells. `bx-data-table` has icon, tone and action cells since the inventory, but no per-column template; whether it covers Grover's cells is for Grover's adoption to test, and a missing piece is requested from bricks, never worked around in Grover.
- G5, status tints (`color-mix` grounds for the connection pill and alerts): they read `--bx-ok`, `--bx-warn` and `--bx-danger`, so they follow the theme; bricks adds tint tokens only if a second consumer asks.
- Grover's shell, rig map, skip link, swatches and `.button-link` anchors: not bricks parts.
