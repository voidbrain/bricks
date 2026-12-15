# Migration note: FPVBuddy (`F-009-T02`)

How FPVBuddy moves its UI onto `@voidbrain/bricks`. This page is bricks' side only. The switch itself is FPVBuddy's own work (its F-008).

The note was written on 2026-12-15. It describes bricks `main` at 0.33.0 plus Unreleased, and FPVBuddy `origin/main` (`9748c91`), which pins `0.33.0`. The release that carries this note is named here when it is published. The [FPVBuddy UI inventory](../inventories/2026-12-06-fpvbuddy-ui.md) lists every piece; its gaps are tracked in [F-009](../work/records/F-009.md).

## 1. Prerequisite: Angular 22

bricks' peer range is Angular `^22.3.0`. FPVBuddy must be on Angular 22 before it installs bricks. It is: FPVBuddy:F-007-T03 moved it from Angular 21 to 22, and its `package.json` has `@angular/core` `^22.3.0`. A project still on Angular 21 upgrades first; bricks has no Angular 21 build.

## 2. Tokens and theme

FPVBuddy keeps its own theme, `src/fpvbuddy-theme.css`, on `:root` and `[data-bx-theme='fpvbuddy']`. It sets every bricks semantic token (`SEMANTIC_TOKENS` in `@voidbrain/bricks/tokens`) to its dark palette. Load order in `src/styles.css`:

1. `@voidbrain/bricks/styles/tokens.css`
2. `./fpvbuddy-theme.css`
3. `@voidbrain/bricks/styles/foundations.css`

`<body data-bx-theme="fpvbuddy">` then turns on the foundations. FPVBuddy's Tailwind `@theme` maps each colour and radius name to a `--bx-*` token, never to a literal colour. The steps bricks has no token for stay as FPVBuddy-only `--fb-*` tokens: surface container shades, the headline font and the full radius.

The theme stays in FPVBuddy, because no decision moves it into bricks. Grover's moved by an owner decision; see [Grover's note](grover.md). If FPVBuddy's theme moves later, the same path applies: a `fpvbuddy` theme file in bricks and `applyThemeChoice` in place of the local file.

## 3. Components

FPVBuddy uses the bricks components through `@voidbrain/bricks/components` and `/patterns`. It never overrides them locally; any change is made in its theme. The inventory maps each FPVBuddy piece to its bricks export. What is left:

| FPVBuddy piece | bricks today | Owner |
|---|---|---|
| Mobile bottom nav bar (`app-nav`, three route links) | none: `bx-tabs` switches in-page panels and is not route navigation (G1) | a bricks piece when FPVBuddy:F-008-T06 asks for it |
| Battery filter chips | `bx-filter-bar` takes `text` and `select` only (G2) | FPVBuddy keeps its chips on tokens until a chip `FilterKind` is asked for |
| Headline font (Space Grotesk) | no display font token (G3) | `--fb-font-headline` in FPVBuddy's theme |
| Full-width vision buttons | `bx-button` sizes to its text | bricks F-009-T03 (block button) |

## 4. Lessons

- **Fonts:** load local font files, as FPVBuddy does with `@fontsource-variable`. bricks loads no remote fonts, and an offline PWA needs none.
- **Icons in buttons:** a button's accessible name is its text. An icon inside it is `aria-hidden`.
