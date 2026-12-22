### Fixed
- `bx-step-card` (B-077-T01): in the row size a state word longer than the card stays inside it. On the two-line row it is cut with an ellipsis, its whole text in the tooltip, and the hours and finish beside it stay readable; with `wrapMeta` it wraps as the meta does. On the one-line row it wraps.
