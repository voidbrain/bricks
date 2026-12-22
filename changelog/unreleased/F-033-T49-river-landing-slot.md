### Added

- `bx-river`: a `bx-landing-board` marked `bx-river-landing` stands above the now line, in place of the Landing zone; a phone keeps the Landing zone (F-033-T49, for 𖣂 NERV:F-238-T04).

### Changed

- `bx-landing-board`: the layout the owner approved. One lander card per repository, as wide as a queue's column, its trains stacked above it, and arrows up from the river's own queue columns. A row can name its PR's state and origin (`state`, `from`), a lander its `mark`, a card without trains its `noTrainReason`; a train shows a meter of its jobs in place of the list (F-033-T49).

### Breaking

- `bx-landing-board`: the `queues` input and the labels `queues` and `jobs` are gone: the arrows start from the river's columns, and a train's jobs are counted, not listed. Remove them from the host's template (F-033-T49).
