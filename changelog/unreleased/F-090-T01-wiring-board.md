### Added
- `bx-wiring-board` (F-090-T01, for 🏗️ Blueprints:F-005-T02): `headingLevel` sets the title's heading level (2 to 6, 3 by default).

### Changed
- `bx-wiring-board` (F-090-T01): a part's name stands above its box, clear of its pads, no longer in the middle of them; below it when the part has pads on top. A read-only board is as tall as its drawing at the width it has, instead of `--bx-board-height`: a finger on it scrolls the page, zoom widens and heightens it, and it pans only sideways, never past its edge. An editable board keeps its height and its own drag.

### Fixed
- `bx-wiring-board` (F-090-T01): dragging an editable board no longer moves the page the other way.
