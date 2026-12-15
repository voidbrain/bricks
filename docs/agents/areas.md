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

- Code: `projects/bricks/contract/` (the contract) and `projects/bricks/surfaces/` (the cards). `contract/surface.ts` is the contract: NERV's `shared/surface.ts` (2026-11-25, `5e1237dd`) with the same component ids (`nerv-*`), schemas and validation, plus `recipeSurfaceSchema` and `SURFACE_SCHEMAS`. Not ported: NERV's global rejection log; `bx-surface` emits `(rejected)` and the project logs it.
- Version 1 keeps its existing schemas and validation: a new component id with its own schema, validation and tests is additive and stays version 1 (changelog 0.7.0 on); editing an existing schema or its validation is a new version with its own validation and tests, a changelog entry, and a note in each consumer's adoption record.
- Cards validate their own input too (as NERV's Web Components do): a card given a payload of another component shows its fallback, never the payload.
- Payload text is rendered as text only; tests feed hostile markup to every card.

## Catalogue and accessibility

- Code: `projects/catalogue/` (one page, every component and surface in every theme, invented samples), `e2e/` (Playwright on the built catalogue served by `e2e/serve.mjs`).
- `npm run test:browser` runs axe (WCAG 2.2 AA and best practice) on the page and on each theme, checks token coverage, keyboard focus and a 320 px width. CI runs it in the `check` job after the build.
- Parallel lanes (worktrees) set their own `BRICKS_E2E_PORT` (default 4300) before `npm run test:browser`, for example `BRICKS_E2E_PORT=4391`: the suite never reuses a running server, so a second lane on the same port stops at the busy port instead of testing another lane's build (B-066).
- Landmark names must stay unique on the page: samples carry the theme name in their titles.

## Consumers and releases

- The package `@voidbrain/bricks` is built by `npm run build` into `dist/bricks` from `projects/bricks/package.json` `exports`. It is published on the public npm registry with npm trusted publishing (owner decision 2026-11-25; GitHub Actions OIDC, no stored token): `.github/workflows/release.yml` publishes on a pushed `vX.Y.Z` tag, with provenance. The npm account, the `voidbrain` organisation, the trusted-publisher setting and the `npm` environment's protection are the owner's (F-004).
- Versions follow semantic versioning with a `CHANGELOG.md` (F-005, Keep a Changelog layout). Before 1.0.0 a minor version may break; the changelog says so. `npm run check:changelog` (in CI and `check:fast`) fails when the version in `projects/bricks/package.json` has no `## [X.Y.Z] - YYYY-MM-DD` heading with lines under it; `node tools/check-changelog.mjs --version X.Y.Z` checks another version, such as a release tag. Its tests run with `npm run test:tools`.
- **A release** (F-005-T02; done this way for 0.10.0, #105, and 0.11.0, #117):
  1. The owner approves the release in chat ("bricks approved" for 0.11.0); an agent never releases on its own.
  2. A release PR from `main`: `projects/bricks/package.json` `version` to the new X.Y.Z (only this file: the root `package.json` is private and stays at version 0.0.0 on purpose, which `npm sbom` needs (B-019; `tools/root-manifest.test.mjs` fails if another comes back), so there is nothing to keep in sync); the `## [Unreleased]` entries move under `## [X.Y.Z] - YYYY-MM-DD` (the release day) with a one-line summary of what it ships and what breaks; the records of the steps it ships say "in the X.Y.Z release". The PR body names the owner's approval, what ships, what does not, and the consumers waiting. `npm run check:changelog` and `check:fast` pass.
  3. The PR lands on green CI through the landing queue.
  4. Once `main` CI is green on the merge commit, the agent the owner named creates the annotated tag `vX.Y.Z` on that commit (`git tag -a vX.Y.Z -m "Bricks X.Y.Z" <sha>`) and pushes it. An agent without that permission (a queued batch, a reviewer) never pushes a tag: it stops and names the release step for the owner.
  5. The tag starts `release.yml`: verify (tag on `main`, equal to the library version, a changelog entry), the full CI `check` job, build and `npm pack`, then publish, which waits for the owner's approval in the `npm` environment and publishes with provenance. Nobody runs `npm publish` by hand.
  6. After the run: `npm view @voidbrain/bricks@X.Y.Z` shows the version; the records of the shipped steps close with the release run id, and the consumers' records are told the version.
- **Breaking changes.** Before 1.0.0 a minor version (0.Y.0) may break an input, output, token, class or file; a patch (0.Y.Z) never breaks. Every break is written in its changelog entry with what breaks and how to move ("To move: …"), and the release summary says so. From 1.0.0 on, only a major version breaks; a minor adds and a patch fixes, and a deprecated name stays until the next major.
- Consumers (NERV F-006, Hobo F-007, Grover F-008, FPVBuddy F-009 after its Angular 22 upgrade) adopt bricks in their own repositories; the records here hold only bricks' side (what the consumer needs from bricks and the release it ships in).
