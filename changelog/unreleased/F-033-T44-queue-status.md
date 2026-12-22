### Added

- `bx-river`: a queue can have a `status` (`text`, a `tone` of `ok`, `waiting`, `stuck` or `owner`, and an optional `detail`), drawn with a mark on a line under its name, and under the queue tabs on a phone; a press opens the runner, the words and the detail in full. No card moves on a wide screen, a later queue's dashed head included; on a phone the status is a new line of about 19 px. Say with the tone `owner` and in `text` when the reader must act ("needs you since 10:08"); the reason in `detail` is one press away. On a phone each queue's tab has its mark, and its words in the name and the tooltip. Migration: none needed; a host that put the state in `meta` passes it as `status` instead (F-033-T44).
- `bx-popover`: `toggle()` opens or closes it and brings it into view inside a scroll area (F-033-T44).
- `bx-tabs`: a tab can have an `icon` before its label (F-033-T44).

### Changed

- `bx-popover` (`bx-toolbar-overflow`, `bx-filter-chip`): it closes when focus leaves its parent, so it hides nothing that has the focus; a modal dialog opened from it leaves it open and gives the focus back (F-033-T44).
- `bx-river`: a queue head's `meta` (its runner) stands at the right end of the column, right before the ⋯ (F-033-T44).

### Fixed

- `bx-river`: a long `meta` on a queue head is cut with an ellipsis, its whole text in the tooltip, however long the names, instead of running over the next queue's name with the ⋯ on top of it (F-033-T44).
- `bx-batch-band`: a note cut with an ellipsis opens in full with a tap or the keyboard; it is now a button inside `.bx-bb-note` (F-033-T44).
