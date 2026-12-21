### Added
- `WorkGraphNode` takes an optional `ariaLabel` (F-017-T34, for 𖣂 NERV:F-235-T01): `bx-work-graph` passes it to the `bx-step-card` of that node in every layout (full, matrix, treemap box, list and tree rows), so a host's screen-reader line reaches the card. The full-size `bx-step-card` now honours its `ariaLabel` input too. A node without one keeps its card's own name. Nothing breaks.
