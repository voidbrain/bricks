# bricks: architecture

Moved out of AGENTS.md, word for word, so a session starts with less to read. Read it before you change code: its rules are as binding as AGENTS.md.

## About the project

It is an Angular 22 workspace (standalone components, signals, OnPush, strict TypeScript and templates) with two projects: the library `bricks` (`projects/bricks/`) and the `catalogue` app (`projects/catalogue/`), a demo page showing every component in every theme, used for visual and axe accessibility checks. It is a component of the coordinator solution (`voidbrain/coordinator`).

## Commands

```bash
npm run lint              # ESLint: TypeScript, Angular templates and accessibility, the framework-free layer
npm test                  # Vitest unit tests (library and catalogue)
npm run build             # the library package, then the catalogue
npm run test:browser      # Playwright on the built catalogue: axe in every theme, tokens, keyboard, 320 px
npm run typecheck
npm run check:fast        # pre-push bundle: format, lint, typecheck, backlog, work items, rules
```

## Architecture

- `tokens/`, `themes/`, `foundations/`, `live/` and `contract/` are plain TypeScript with no framework imports (enforced by ESLint `no-restricted-imports` and `npm run check:conventions`): the surface contract stays testable and portable.
- **Components use semantic and component tokens only, never a literal colour.** A literal colour lives only in `styles/themes/*.css`.
- **Projects restyle by theme, not by overriding components.** A look a project needs becomes a theme (or a token), never a `::ng-deep` or a selector into a bricks component.
- **Bricks is UI only**: no domain logic, maps, routing, HTTP or storage. Data comes in through inputs; changes go out through outputs. Shared domain logic goes to 🧊 blocks (`voidbrain/blocks`, one package per domain), created only when a package is really shared.
- **Components are added only on real demand**: a consuming project's record (or a surface) needs it now. Name that demand in the record that adds it.
- The genUI surface contract (`contract/surface.ts`) keeps NERV's component ids, schemas and validation (version 1). A new component id with its own schema, validation and tests is additive and stays version 1; editing an existing schema or its validation is a contract change: a new version, never an edit of version 1.
- Entry points, one folder each under `projects/bricks/`, listed in its `package.json` `exports` (README, "What is in it", says what each holds; `tools/docs-index.test.mjs` fails when one is missing here or there): `@voidbrain/bricks` (`src/`, re-exports tokens, themes, foundations and live), `@voidbrain/bricks/tokens` (primitive → semantic → component CSS custom properties), `@voidbrain/bricks/themes` (`THEMES`: `base`, `plain`, `eva`, `simple`, `blueprint`, `hobo`, `grover`), `@voidbrain/bricks/foundations` (type, spacing, layout, icons, focus, motion), `@voidbrain/bricks/live` (framework-free live-view helpers), `@voidbrain/bricks/components` (primitives and components), `@voidbrain/bricks/terminal` (xterm.js, optional peer), `@voidbrain/bricks/code-view` (Monaco, optional peer), `@voidbrain/bricks/model-viewer` (three.js, optional peer), `@voidbrain/bricks/patterns`, `@voidbrain/bricks/contract` (the genUI surface contract: schemas and validation), `@voidbrain/bricks/surfaces` (the genUI cards and `bx-surface`). CSS lives in `projects/bricks/styles/` and ships as `@voidbrain/bricks/styles/*`. An entry point imports another only by its package name (`@voidbrain/bricks/components`), never by a relative path across folders.

## Known pitfalls

- Angular 22's generated `tsconfig.json` has no `"strict": true`; bricks sets it with `strictTemplates`. Keep both.
- Angular 22 builds the library with `@angular/build:library` from `projects/bricks/package.json` `exports`: an entry point not listed there is not built. Non-TypeScript exports (`./styles/*`) are copied by the `assets` option in `angular.json`.
- The catalogue imports bricks from source through `tsconfig.json` `paths`; a consuming project imports the built package. A path that works in the catalogue can still be missing from `exports`: `npm run build` catches it.
