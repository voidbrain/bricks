### Added

- `bx-board-card`: the owner removes a picture from a version 2 board, with its arrows, by Delete or Backspace on it or by its button in the Connections list; it is emitted as the `remove` operation, and the focus goes to the board. New label `removeImage` (F-080).

### Changed

- The board contract refuses an image item whose `label` is not empty, on a board and in an `add` operation: its name is its `alt` (F-080).
