# bricks area notes

Detailed rules and lessons for each part of the project, kept out of AGENTS.md so that file stays short. Read the section of the area you change before you change it; AGENTS.md applies to every task. Keep this file current like AGENTS.md: a change that alters a rule here updates it in the same PR.

## Tokens and themes

- Code: `projects/bricks/styles/` (CSS), `tokens/`, `themes/`, `foundations/` (plain TypeScript names and helpers; no Angular imports, ESLint and `check:conventions` enforce it).
- Three layers: primitive → semantic → component ([style guide](../STYLE-GUIDE.md), "Tokens"). Literal colours only in `styles/themes/*.css`.
- Component tokens are declared on `:root` and on every `[data-bx-theme]`: a `:root`-only declaration resolves `var()` once, with base's values, and leaks them into other themes. The browser suite's "a theme changes colours" test guards it.
- A theme defines every semantic token; the browser suite checks each theme against `SEMANTIC_TOKENS` and runs axe on it, contrast included.
- `simple` and `eva` follow NERV's `palette()` (Theme · Mode · Accent, 20 combinations, F-006-T02): `data-bx-mode` and `data-bx-accent` work only on the element that carries `data-bx-theme` (their selectors combine with it, and `var()` resolves where it is declared), so `applyThemeChoice()` sets all three together. A light rule redefines every colour its dark rule sets, or a nested theme would inherit the wrong mode. The browser suite runs axe and a token contrast check on all 20 through the catalogue's switcher.

## Components and patterns

- Code: `projects/bricks/components/` (primitives and components), `patterns/` (status row, approval card, empty state, data table, filter bar). Each component: a file, a spec, an export from `public-api.ts`, a catalogue entry in every theme, a style-guide line. A pattern composes components and imports them only by package name (`@voidbrain/bricks/components`).
- Inputs and outputs only: no injected services, no HTTP, routing, maps or storage. A project's behaviour stays in the project; shared domain logic belongs in 🧊 blocks (`voidbrain/blocks`), not here.
- Charts (`components/chart-base.ts`): value axes take nice 1/2/5 × 10ⁿ ticks — `niceLinearTicks` returns the ticks and the domain extended to the first and last tick (B-003), and a chart scales to that extended domain, never to the raw or padded one (`linearTicks` alone labels outside its scale). Pass `integerValues` when every plotted value is whole, so count axes stay integers. Column bar charts (`orientation="vertical"`, the default of both bar charts, F-019) rotate their category labels by `categoryLabelRotation`: −45° when the widest label's diagonal footprint (0.71 × the `chartLabelWidth` character estimate, there is no SVG text metrics here) fits the band step, −90° when it does not; the bottom pad and the height floor grow to hold the labels, and the `orientation` input carries a guard transform (an unknown value reads as the default). Bar charts lay out in their measured width (`chartWidth`, a `ResizeObserver` on the `<svg>`; 800 until measured) so the viewBox maps one unit to one CSS pixel: never scale chart text through the viewBox, or `--bx-font-size-xs` labels shrink with a narrow card (B-004). Bars are at most `CHART_BAR_MAX` (40 px) thick, category labels are cut to `CHART_LABEL_MAX` (128 px) by `fitChartLabel` with the full name as a `<title>` tooltip, hover only lowers the fill opacity (`--bx-chart-hover-opacity`) and focus draws an outline ring outside the mark: neither changes a mark's stroke or box.
- Added only on real demand (AGENTS.md); the planned set (button, input, select, toggle, tag, form field, list row, tabs, dialog, toast; status row, approval card, data table, filters, empty state) is in F-003, each step naming its first consumer.

## genUI surfaces

- Code: `projects/bricks/surfaces/`. `surface.ts` is the contract: NERV's `shared/surface.ts` (2026-11-25, `5e1237dd`) with the same component ids (`nerv-*`), schemas and validation, plus `recipeSurfaceSchema` and `SURFACE_SCHEMAS`. Not ported: NERV's global rejection log; `bx-surface` emits `(rejected)` and the project logs it.
- Version 1 is frozen: a change is a new version with its own validation and tests, a changelog entry, and a note in each consumer's adoption record.
- Cards validate their own input too (as NERV's Web Components do): a card given a payload of another component shows its fallback, never the payload.
- Payload text is rendered as text only; tests feed hostile markup to every card.

## Catalogue and accessibility

- Code: `projects/catalogue/` (one page, every component and surface in every theme, invented samples), `e2e/` (Playwright on the built catalogue served by `e2e/serve.mjs`).
- `npm run test:browser` runs axe (WCAG 2.2 AA and best practice) on the page and on each theme, checks token coverage, keyboard focus and a 320 px width. CI runs it in the `check` job after the build.
- Landmark names must stay unique on the page: samples carry the theme name in their titles.

## Consumers and releases

- The package `@voidbrain/bricks` is built by `npm run build` into `dist/bricks` from `projects/bricks/package.json` `exports`. It is not published yet. Owner decision 2026-11-25: the public npm registry with npm trusted publishing (GitHub Actions OIDC, no stored token); the npm account, the `voidbrain` organisation and the trusted-publisher setting are owner steps in F-004.
- Versions follow semantic versioning with a `CHANGELOG.md` (F-005, Keep a Changelog layout). Before 1.0.0 a minor version may break; the changelog says so. `npm run check:changelog` (in CI and `check:fast`) fails when the version in `projects/bricks/package.json` has no `## [X.Y.Z] - YYYY-MM-DD` heading with lines under it; `node tools/check-changelog.mjs --version X.Y.Z` checks another version, such as a release tag. Its tests run with `npm run test:tools`.
- Consumers (NERV F-006, Hobo F-007, Grover F-008, FPVBuddy F-009 after its Angular 22 upgrade) adopt bricks in their own repositories; the records here hold only bricks' side (what the consumer needs from bricks and the release it ships in).
