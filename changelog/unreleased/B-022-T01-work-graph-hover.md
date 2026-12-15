### Changed
- `bx-work-graph` keeps a card's hover highlight for 150 ms after the pointer leaves it (B-022-T01, reported by 𖣂 NERV): moving to the next card no longer flashes the normal state in the gap, and `nodeFocus` emits `null` after the same delay; focus moves still switch at once. Nothing breaks.
