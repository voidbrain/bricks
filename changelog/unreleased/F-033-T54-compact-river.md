### Added

- `bx-landing-board`: a compact look for landers (name, how many wait, a chip per PR) and trains (name, checks, finish time, bar, only what failed): `stacked` says which are drawn in full (all by default), `stackable` puts a Stack button on each card, which emits `stackToggle` with the lander's or train's id; label `stack` (F-033-T54, for 𖣂 NERV:F-238-T04).
- `RiverTrain`: `mark` and `project`: every train shows its project's mark before its name; in a `bx-landing-board` a train without them takes its lander's (F-033-T54).

### Changed

- `bx-batch-band`: the Stack button stands on the title line instead of on a row of its own, and the hours left are never cut: in a narrow column the start time goes first and they read "3 h" (F-033-T54).

### Fixed

- `bx-river`: a dependency line to a step in no batch passes beside the words and switches of that list's head, not through them, each on its own track (F-033-T54).
- `bx-landing-board`: beside a Stack button how many PRs wait is never cut: a lander's long name gives way, and its title has it whole (F-033-T54).
