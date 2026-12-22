### Added

- `bx-river`: a queue can have a `status` (`text`, a `tone` of `ok`, `waiting` or `stuck`, and an optional `detail`), drawn with a mark on a line under its name, and under the queue tabs on a phone; a press opens the runner, the words and the detail in full. No card moves on a wide screen. Migration: none needed; a host that put the state in `meta` passes it as `status` instead (F-033-T44).
- `bx-popover`: `toggle()` opens or closes it and brings it into view inside a scroll area (F-033-T44).

### Changed

- `bx-river`: a queue head's `meta` (its runner) stands at the right end of the column, right before the ⋯ (F-033-T44).

### Fixed

- `bx-river`: a long `meta` on a queue head is cut with an ellipsis, its whole text in the tooltip, instead of running over the next queue's name with the ⋯ on top of it (F-033-T44).
- `bx-batch-band`: a note cut with an ellipsis opens in full with a tap or the keyboard; it is now a button inside `.bx-bb-note` (F-033-T44).
