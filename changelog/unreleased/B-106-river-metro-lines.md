### Added

- `bx-river`: a queue's `number` picks the colour of the lines that wait for its batches; `waitsWords` switches off the words on a card whose line has no room; the label `waitsOnBatch`. New tokens `--bx-river-queue-1` to `--bx-river-queue-4` and `--bx-river-gap-needs`; `bxDependencyLines` reads `--bx-dependency-line-lit-color` and a line's `quiet` (B-106-T01, for 𖣂 NERV's River).

### Changed

- `bx-river`: what batches wait on is one dashed line for each batch waited for, through the gaps between the columns, split to each card that waits, in the colour of its queue; a need that the queue's order or another need says already has no line. The card or line pointed at, focused or picked stands out and the others step back. A step in no batch shows its line only with its batch's card. The words of a what-if stand left of the card's middle (B-106-T01).

### Fixed

- `bx-river`: the lines follow a card that changes its size by itself, and the landing board's arrows follow the columns when every line is switched on (B-106-T01).
