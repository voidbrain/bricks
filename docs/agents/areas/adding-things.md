# bricks: adding things

Moved out of AGENTS.md, word for word. Read it before you add one of these: its rules are as binding as AGENTS.md.

## Adding things

- **A token**: primitive or component token in `projects/bricks/styles/tokens.css`; a semantic token in every theme file and in `SEMANTIC_TOKENS` (`tokens/tokens.ts`); the style guide's token table in the same change.
- **A theme**: `projects/bricks/styles/themes/<name>.css` defining every semantic token, its name in `THEMES`, an import in `styles/bricks.css`; the catalogue then shows it and the browser suite runs axe on it.
- **A component**: its folder's file and spec first, exported from the entry point's `public-api.ts`, shown in the catalogue in every theme, and a line in the style guide; name the demand that asked for it.
- **A surface**: a new component id in the contract with its schema and validation tests first, then the card, then the `bx-surface` case and a catalogue sample.
- **A UI component or view**: Bricks is the solution's shared UI library, so first search its own parts (the style guide's Components and UI families) and reuse or extend them; a new part is built from the existing ones.
