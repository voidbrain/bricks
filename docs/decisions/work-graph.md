# Work graph component: inputs, layout and skin hook (decision)

Fixes the design of `bx-work-graph` (🧱 bricks:[F-017](../BACKLOG.md#f-017)) for 𖣂 nerv:F-160 and any other consumer. Follows the chart decision ([charts.md](charts.md)): **plain SVG, no graph library**, keeping Angular as bricks' only runtime dependency.

## Inputs and generic contract

- `bx-work-graph` takes generic, domain-neutral inputs (never the coordinator's payload type, so any consumer can feed it):
  - `nodes`: `WorkGraphNode[]` — `{ id, label, lane, remainingHours, actualHours, slack, state, critical, link, subtitle?, mustFollow?, mustPrecede? }`.
  - `edges`: `WorkGraphEdge[]` — `{ from, to, critical? }`.
  - `problems`: `WorkGraphProblem[]` — optional problem entries (cycles, unknown references, unreadable sources) shown in an inline alert area, never hidden.
  - `label`: accessible name for the graph.
  - `emptyText`: text shown when `nodes` is empty.
- No calendar dates and no three-point (PERT) estimates anywhere in the component's inputs or outputs.

## Layout and accessibility

- **Pure layout function (`layoutWorkGraph`):** places nodes left to right by dependency depth (topological layer) and vertically in one swimlane row per `lane`, routing edges with smooth cubic curves; deterministic for the same input; rejects cycles by naming the cycle instead of hanging.
- **Visual and non-colour cues:** critical nodes and edges use heavier strokes and an explicit `"critical"` label (never colour alone); done nodes are marked done; slack is shown as a number on the node.
- **Controls and contrast:** SVG renders the swimlane bands and directed edges (`aria-hidden="true"`), while each node is a native focusable `<button>` positioned at its layout coordinates with `--bx-surface-raised` / `--bx-text` tokens, so keyboard navigation (arrows between nodes, Enter/Space to select) and axe WCAG AA contrast checks work cleanly across all themes and modes.
- **Text list fallback:** always available in the component — shown on narrow screens (`max-width: 640px`, keeping 320 px phone width free of horizontal scroll) and via an explicit **Graph / Text list** toggle, listing every node in dependency order with `Depends on`, `Unlocks`, slack, and state.
- **Motion:** respects `prefers-reduced-motion: reduce` (no transitions when reduced motion is preferred).

## Outputs and single-source-of-truth reorder rule

- `bx-work-graph` **only proposes and never saves**:
  - `nodeSelect`: emits the selected node's `id`.
  - In-lane reorder (added in `F-017-T04`, reusing `bx-sortable-list` from `F-015-T01`) reads `mustFollow` / `mustPrecede` directly from the input and never re-derives transitive dependencies; an allowed move emits `reorderRequest` and a blocked move emits `reorderRefused` with the reason `"X depends on Y"`.

## Skin hook

- Plain look is the default across all themes.
- A consumer may supply an optional `nodeTemplate` (`TemplateRef<{ $implicit: WorkGraphNode; selected: boolean }>`) and style exposed CSS parts (`part="lane"`, `part="node"`, `part="edge"`) with theme tokens to draw a custom look (such as NERV's Eva skill tree in `nerv:F-160-T04`).
