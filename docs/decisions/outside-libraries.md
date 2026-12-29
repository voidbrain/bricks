# When an outside library may enter Bricks (decision)

## Context

[F-103-T07](../work/tasks/F-103-T07.json), from finding 1 of the [architecture review of 2026-12-29](../reviews/architecture/2026-12-29.md): Monaco, xterm.js and three.js entered as optional peers with no page to say why, and the next request for a library had no rule to be measured against. The [charts](charts.md) and [work graph](work-graph.md) pages say Angular stays the only runtime dependency; that is still true of the main entry point, and this page says where the line is.

## Decision

Written by the agent from what the repository already does; the owner may amend it. Angular is the only runtime dependency of `@voidbrain/bricks` and its main entry point. An outside library may enter only when all three hold:

1. **Its own entry point.** One folder under `projects/bricks/`, listed in `exports`. No other entry point imports the library, and the main entry point never re-exports the entry point that does.
2. **Optional.** It is a `peerDependencies` entry marked optional in `peerDependenciesMeta`, so a project that does not use the entry point installs and builds without it.
3. **Loaded late.** The component loads it with a dynamic `import()` when it first needs it, so the library stays out of the initial bundle of a consumer that imports the entry point.

A library is also measured against the work it saves: a part Bricks can draw itself with tokens and accessible markup (plain SVG, as in charts and the work graph) is built, not imported.

## The three that entered

| Entry point | Library | Why it could not be drawn by hand |
| --- | --- | --- |
| `terminal` | xterm.js (`@xterm/xterm`, `@xterm/addon-fit`) | A terminal emulator: escape sequences, scrollback, input |
| `code-view` | Monaco (`monaco-editor`) | An editor: tokenising, languages, selection, search |
| `model-viewer` | three.js (`three`) | 3D rendering and the STL, 3MF and glTF loaders |

Each loads its library with `import()` in the component (`terminal/terminal.ts`, `code-view/code-view.ts`, `model-viewer/model-viewer.ts`).

## Rejected options

- **A chart library** and **a graph library**: rejected in [charts](charts.md) and [work graph](work-graph.md): a new dependency, a library's own palette instead of theme tokens, and less control of accessibility. Plain SVG stays.
- **A required dependency, or one imported at the top of its file:** every consumer would pay for a library most never use.
- **A library inside an existing entry point:** a consumer of that entry point would need the peer.

## Supersedes

Nothing.
