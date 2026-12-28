### Added
- `bx-proposal-card` inputs `before` and `after` (F-089-T01, for 🗿 Clay): the card works out the changed lines itself, with three unchanged lines around each change, the lines left out counted in words, a line over 500 characters shown in pieces marked as going on, and a final line break counted; `proposalDiffRows` and `linePieces` are exported. Input `unavailable` refuses one answer with a reason that is read with it (`aria-describedby`); a choice already made is taken back. New labels `continues`, `empty`, `unchanged`, `omitted`, `omittedOne`.

### Changed
- `bx-proposal-card` emits one answer per payload: a second Send, also a double click, does nothing until a new surface comes.
