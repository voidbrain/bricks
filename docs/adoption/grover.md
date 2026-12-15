# Migration note: Grover (`F-008-T02`)

How Grover moves its theme into `@voidbrain/bricks`. This page is bricks' side only. The switch itself is Grover's own work.

The note was written on 2026-12-15. It describes bricks `main` at 0.33.0 plus Unreleased, and Grover `origin/main` (`a7defa7`), which pins `0.33.0` and already uses the bricks tokens, foundations and charts with its own `apps/client/src/grover-theme.css`. The release that carries this note and the `grover` theme is named here when it is published. The [Grover UI inventory](../inventories/2026-12-02-grover-ui.md) lists every piece; its gaps G1 to G6 are tracked in [F-008](../work/records/F-008.md).

## 1. The one change: select the `grover` theme

The owner decided on 2026-12-09 that Grover's look ships as a theme in bricks, as NERV's Eva theme does. bricks now has `styles/themes/grover.css`: the same colours, font and radii as Grover's `grover-theme.css`, light and dark, with one change: light `--bx-warn` is `#a15c07` (base's), not `#a86400`, because `#a86400` is 4.31:1 on `--bx-surface`, under AA for text, and the bricks browser suite fails it.

| Grover today | With the bricks theme |
|---|---|
| `@use 'grover-theme';` in `apps/client/src/styles.scss` | `@use '@voidbrain/bricks/styles/themes/grover.css';` (or `@voidbrain/bricks/styles/bricks.css` for every theme) |
| `apps/client/src/grover-theme.css` | deleted: bricks owns the palette |
| `<body data-bx-theme="grover">` | `applyThemeChoice(document.documentElement, { theme: 'grover' })` from `@voidbrain/bricks/themes` once at start-up; the attribute on `<html>` also covers the page outside the body (overscroll), which the theme file's `:root` rule did |
| dark under `@media (prefers-color-scheme: dark)` with no script | `data-bx-mode`: mode `auto` (the default) sets `dark` or `light` from `prefers-color-scheme` and follows it live |

`grover` is one fixed green palette: it takes the `green` accent only (`THEME_ACCENTS.grover`), and any other accent falls back to it. It is light by default. Its two combinations, `grover·light·green` and `grover·dark·green`, are in `THEME_COMBINATIONS`, so the browser suite runs axe and the text contrast checks on them, and the catalogue shows every component in a `grover` section.

Grover's own tests that read `grover-theme.css` (`apps/client/src/theme.spec.ts`) then check the bricks import and the start-up call instead. Its Grover-only `--gr-` tokens and its 16 px body text stay in `styles.scss`.

## 2. What stays in Grover

- **Status tints (G5):** the `color-mix` grounds from `--bx-ok`, `--bx-warn` and `--bx-danger` follow the theme already; bricks has no tint tokens.
- **The segmented picker (G2) and rich table cells (G3):** Grover keeps its own CSS on bricks tokens until bricks has a piece for each.
- **Domain views:** the rig map, room cards and plant pages are Grover's.
