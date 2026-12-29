# Work graph component: inputs, layout and skin hook (decision)

Fixes the design of `bx-work-graph` (🧱 bricks:[F-017](../BACKLOG.md#f-017)) for 𖣂 nerv:F-160 and any other consumer. Follows the chart decision ([charts.md](charts.md)): **plain SVG, no graph library**, keeping Angular as bricks' only runtime dependency (the rule for outside libraries: [outside-libraries.md](outside-libraries.md)).

## Inputs and generic contract

- `bx-work-graph` takes generic, domain-neutral inputs (never the coordinator's payload type, so any consumer can feed it):
  - `nodes`: `WorkGraphNode[]` — `{ id, label, rank, remainingHours, actualHours, slack, state, critical, link, subtitle? }`; `rank` is the queue order (1 first), served by the consumer (NERV reads it from the coordinator).
  - `edges`: `WorkGraphEdge[]` — `{ from, to, critical? }`.
  - `problems`: `WorkGraphProblem[]` — optional problem entries (cycles, unknown references, unreadable sources) shown in an inline alert area, never hidden.
  - `label`: accessible name for the graph.
  - `emptyText`: text shown when `nodes` is empty.
- No calendar dates and no three-point (PERT) estimates anywhere in the component's inputs or outputs.

## Layout and accessibility

- **Queue order, not dependency depth (owner decision 2026-12-02, 𖣂 nerv:F-164 Workshop v2, `docs/decisions/workshop-v2.md` there; F-017-T04 replaced the T02/T03 lanes and depth columns):** the pure `layoutWorkGraph(nodes, edges, columns)` places cards by `rank` (ties by id), left to right then down, in as many columns as fit (`workGraphColumns(width)`; one column on a phone), and draws one **dependency line** per edge between the cards (straight to a neighbour, an arc over the row otherwise); deterministic for the same input; names a cycle instead of hanging. Lanes and the in-lane reorder (old T04) are gone: reordering lives in the consumer's order list, and the card only has room for a drag handle.
- **Visual and non-colour cues:** critical nodes and edges use heavier strokes and an explicit `"critical"` label (never colour alone); done nodes are marked done; slack is shown as a number on the node.
- **Controls and contrast:** SVG renders the swimlane bands and directed edges (`aria-hidden="true"`), while each node is a native focusable `<button>` positioned at its layout coordinates with `--bx-surface-raised` / `--bx-text` tokens, so keyboard navigation (Left/Right to the previous/next card in queue order, Up/Down a row; Enter/Space to activate) and axe WCAG AA contrast checks work cleanly across all themes and modes.
- **Text list:** always available through the **Graph / Text list** toggle, listing every card in queue order with its rank, `Depends on`, `Unlocks`, slack and state. On narrow screens the graph itself turns into one column, so 320 px has no horizontal scroll.
- **Motion:** respects `prefers-reduced-motion: reduce` (no transitions when reduced motion is preferred).

## Outputs and single-source-of-truth reorder rule

- `bx-work-graph` **only proposes and never saves**:
  - `nodeOpen`: the card title (or a text-list row) was activated; emits the node's `id`. Selecting is separate: `selectedIds` in, `selectionToggle` (`{ id, range }`, range with Shift) out; `menuRequest` (id) from the ⋯ button, the Menu key or Shift+F10.
  - The card's title opens, a checkbox selects, a ⋯ button asks for the menu and a handle slot holds the consumer's drag handle (F-017-T06); every state has an Eva glyph beside its word.

## Skin hook

- Plain look is the default across all themes.
- A consumer may supply an optional `nodeTemplate` (`TemplateRef<{ $implicit: WorkGraphNode; selected: boolean }>`, drawn inside the title button) and an optional `handleTemplate` (`TemplateRef<{ $implicit: WorkGraphNode }>`, the drag handle) and style exposed CSS parts (`part="node"`, `part="edge"`) with theme tokens to draw a custom look (such as NERV's Eva skill tree in `nerv:F-160-T04`).
