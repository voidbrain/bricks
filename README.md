# 🧱 bricks

bricks is the shared Angular UI library of the voidbrain projects, packaged as `@voidbrain/bricks`. It holds UI only: design tokens, themes, foundations, components, patterns and NERV's genUI surfaces, so every project looks consistent and restyles by theme instead of overriding components. No domain logic, maps or routing: shared domain logic lives in a separate monorepo, 🧊 [blocks](https://github.com/voidbrain/blocks) (one npm package per domain, such as `@voidbrain/web-push`), where a package is added only when two or more projects really share it.

Status: published on the public npm registry as `@voidbrain/bricks` with trusted publishing (F-004); what each version changed is in the [changelog](CHANGELOG.md). The plan, in steps with estimates, is the [backlog](https://github.com/voidbrain/bricks/blob/backlog-views/docs/BACKLOG.md).

## What is in it

| Entry point | Holds |
|---|---|
| `@voidbrain/bricks` | the framework-free pieces in one import: tokens, themes, foundations and live, re-exported |
| `@voidbrain/bricks/tokens` | the token names (`SEMANTIC_TOKENS`, `COMPONENT_TOKENS`, `cssVar`); CSS in `@voidbrain/bricks/styles/tokens.css` |
| `@voidbrain/bricks/themes` | `THEMES` (`base`, `plain`, `eva`, `simple`, `blueprint`, `hobo`, `grover`), `MODES`, `ACCENTS`, `applyTheme` and `applyThemeChoice`; CSS in `@voidbrain/bricks/styles/themes/<name>.css` |
| `@voidbrain/bricks/foundations` | type and spacing scales; focus and motion in `@voidbrain/bricks/styles/foundations.css` |
| `@voidbrain/bricks/live` | framework-free live-view helpers (`setText`, `setAttr`, `patchKeyedRows`, `createLiveView`) |
| `@voidbrain/bricks/components` | the components (`bx-*`): form controls, buttons, lists and menus, charts, the batch river, calendar, gantt and work graph, chat and dialogs, docks and windows, tree, table and Markdown editors, diagrams; the full list is the [style guide's Components table](docs/STYLE-GUIDE.md#components) and the catalogue (`npm start`) |
| `@voidbrain/bricks/terminal` | the terminal view on xterm.js, apart from `components` so a project without xterm builds; it needs the optional peers `@xterm/xterm` and `@xterm/addon-fit` and `@voidbrain/bricks/styles/terminal.css` |
| `@voidbrain/bricks/code-view` | the code view and diff on Monaco, loaded lazily, apart from `components` so a project without Monaco builds; it needs the optional peer `monaco-editor` and Monaco's stylesheet served as `monaco-editor.css` |
| `@voidbrain/bricks/model-viewer` | the 3D preview of STL, 3MF and GLB part files on three.js, loaded lazily, apart from `components` so a project without three.js builds; it needs the optional peer `three`, and `@types/three` (a dev dependency) for its types |
| `@voidbrain/bricks/contract` | the genUI surface contract with no framework import, for a backend too: component ids, `SURFACE_SCHEMAS`, `validateSurfaceResult`, the surface and answer types, `validateSurfaceAnswer` |
| `@voidbrain/bricks/surfaces` | the contract above, re-exported, and the genUI cards (one per contract component id) and `bx-surface`, which picks the card for a payload |
| `@voidbrain/bricks/patterns` | the patterns built from components (rows, approval cards, empty states, data tables, filters), listed in `PATTERNS` and the style guide |
| `@voidbrain/bricks/styles/*` | the CSS: `bricks.css` (everything below except `terminal.css`), `tokens.css`, `themes/<name>.css`, `themes/accents.css`, `foundations.css`, `terminal.css` |

Using it in a project, after `npm install @voidbrain/bricks`:

```css
/* global styles: everything, or tokens.css + one theme (+ accents.css for simple or eva) + foundations.css */
@import '@voidbrain/bricks/styles/bricks.css';
```

The terminal only: it comes from `@voidbrain/bricks/terminal`, and xterm.js is an optional peer, so an app using it installs xterm and imports its styles too.

```sh
npm install @xterm/xterm @xterm/addon-fit
```

```css
@import '@voidbrain/bricks/styles/terminal.css';
```

The code view only: it comes from `@voidbrain/bricks/code-view`, and `monaco-editor` is an optional peer. The app serves Monaco's stylesheet beside its pages, out of its first load (`angular.json`, the build's options); the view links it when it first renders. Monaco keeps one theme for the whole page and the view sets it, so another Monaco editor on the same page takes the view's theme; an app's own `MonacoEnvironment` (its editor worker) is kept.

```sh
npm install monaco-editor
```

```json
"styles": [{ "input": "node_modules/monaco-editor/min/vs/editor/editor.main.css", "bundleName": "monaco-editor", "inject": false }],
"loader": { ".ttf": "empty" }
```

```html
<body data-bx-theme="eva" data-bx-mode="light" data-bx-accent="blue">
  <bx-surface [surface]="payload" (rejected)="log($event)" (checklistToggle)="save($event)" />
</body>
```

A new Angular project starts from the [app shell](docs/adoption/app-shell.md): the version to install, the styles to load, the theme root, the layout parts and a start example to copy.

The package also ships its role map, `ui-roles.json` (F-062): for each ARIA role or tag a part builds (tablist, switch, dialog, disclosure, menu, listbox, combobox, toolbar), the `bx-*` part to use. A project's `check:conventions` reads it from the installed package, offline, when `.harness.json` sets `conventions.uiRoles` to `node_modules/@voidbrain/bricks/ui-roles.json`, and reports a component that hand-builds one of those roles.

## Run it

```bash
npm ci
npm start              # the catalogue: every component in every theme, http://localhost:4200
npm test               # unit tests (library and catalogue)
npm run build          # dist/bricks (the package), then dist/catalogue
npm run test:browser   # axe and theme checks on the built catalogue (npx playwright install chromium once)
BRICKS_E2E_WEBKIT=1 npm run test:browser -- --project=webkit   # the river's past in WebKit, as on an iPhone; CI runs it too (npx playwright install webkit once)
```

Node 24 or later.

### Installed catalogue app

On macOS, the built catalogue can run outside this checkout on `http://127.0.0.1:4360` through launchd (`com.voidbrain.bricks`, on demand via `~/.bricks/agent.plist`), without a terminal or npm once installed:

```bash
npm run app -- install     # build and install into ~/.bricks
npm run app -- start       # start through launchd
npm run app -- stop        # stop through launchd
npm run app -- uninstall   # stop and remove ~/.bricks
```

## Where things are

```
projects/bricks/          the library: one folder per entry point (src/, tokens/, themes/, ...), styles/ (CSS)
projects/catalogue/       the catalogue app, a demo page for visual and accessibility checks
e2e/                      the browser suite (Playwright and axe on the built catalogue)
docs/                     backlog, rules, style guide, audits, archives
docs/work/                backlog record sources and steps (npm run work:build writes docs/BACKLOG.md)
tools/                    harness checks (backlog, freshness, conventions, coverage)
```

## Working on it

- [AGENTS.md](AGENTS.md): how to work in this repository (for people and coding agents), with per-area rules in [docs/agents/areas.md](docs/agents/areas.md).
- [Backlog](https://github.com/voidbrain/bricks/blob/backlog-views/docs/BACKLOG.md): current bugs and features, with their status and next action ([rules](docs/BACKLOG-RULES.md)), published from `main` on the `backlog-views` branch (`npm run work:build` writes it locally).
- [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md): tokens, themes, components and voice.

## Licence

[MIT](LICENSE).
