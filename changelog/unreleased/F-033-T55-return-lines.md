### Added

- `bx-river`: `returns` draws work that goes back: a PR sent back or failed, from its lander or train to the batch that fixes it (red, dashed), and a skipped step to the batch that took it (amber, dotted), with words at both ends; labels `fixing`, `carriedFrom`, `carriedTo`; type `RiverReturn` (F-033-T55, for 𖣂 NERV:F-238-T04).
- `bx-landing-board`: says which batch fixes a PR sent back, or that nobody does; labels `fixedIn`, `nobody` (F-033-T55).
- `bx-batch-band`: `returns`, a line each for what came back to the batch (F-033-T55).

### Changed

- `bx-river`, `bx-landing-board`: every line is 2 px; the arrows up to a lander have rounded corners, a dot where its lines join and a gap where two landers' lines cross. While a line goes back, the gaps between queues are at least 26 px, `--bx-river-gap-return` (F-033-T55).

### Breaking

- `bx-river`: a dependency line, and the line between two batches of one queue, shows only for the card picked, focused or under the pointer. Migration: a host that wants them all sets `allLines`, and one with a switch binds it (`[allLines]="on"`) and always passes `dependsOn`, instead of emptying it: with an empty `dependsOn`, pointing at a card shows no line (F-033-T55).
