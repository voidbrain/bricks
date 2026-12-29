# Tokens and themes

Part of the [area notes](../areas.md). Read it before you change `styles/`, `tokens/`, `themes/` or `foundations/`.

- Code: `projects/bricks/styles/` (CSS), `tokens/`, `themes/`, `foundations/` (plain TypeScript names and helpers; no Angular imports, ESLint and `check:conventions` enforce it).
- Three layers: primitive → semantic → component ([style guide](../../STYLE-GUIDE.md), "Tokens"). Literal colours only in `styles/themes/*.css`.
- Component tokens are declared on `:root` and on every `[data-bx-theme]`: a `:root`-only declaration resolves `var()` once, with base's values, and leaks them into other themes. The browser suite's "a theme changes colours" test guards it.
- A theme defines every semantic token; the browser suite checks each theme against `SEMANTIC_TOKENS` and runs axe on it, contrast included.
- `simple` and `eva` follow NERV's `palette()` (Theme · Mode · Accent, 20 combinations, F-006-T02): `data-bx-mode` and `data-bx-accent` work only on the element that carries `data-bx-theme` (their selectors combine with it, and `var()` resolves where it is declared), so `applyThemeChoice()` sets all three together. A light rule redefines every colour its dark rule sets, or a nested theme would inherit the wrong mode. The browser suite runs axe and a token contrast check on all 20 through the catalogue's switcher.

## Adding

- **A token**: primitive or component token in `projects/bricks/styles/tokens.css`; a semantic token in every theme file and in `SEMANTIC_TOKENS` (`tokens/tokens.ts`); the style guide's token table in the same change.
- **A theme**: `projects/bricks/styles/themes/<name>.css` defining every semantic token, its name in `THEMES`, an import in `styles/bricks.css`; the catalogue then shows it and the browser suite runs axe on it.
