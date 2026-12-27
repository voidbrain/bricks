### Added

- `impliedNeeds` and `throughNeeds` (with the type `RiverNeed`) are exported from `@voidbrain/bricks/components`: the river's own rule for a wait that has no line of its own, so a host can say in words what the lines say (B-106-T06).
- `--bx-river-gap-lines` (2.875rem): the least gap between queue columns while every dependency line shows and the river scrolls sideways (B-106-T06).

### Fixed

- `bx-river`: with every dependency line on and more queues than fit, the gaps shrank to their least and no line had room, though the river scrolled sideways anyway. The gaps then keep room for three lines; where the queues fit, they are as before (B-106-T06).
- `bx-river`: a third line that comes from a column further finds room in a gap of 46 px; it missed by 2 px (B-106-T06).
