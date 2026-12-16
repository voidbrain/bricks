### Added
- `bx-river` `RiverTrain.zoneLabel` (F-033-T32, for 𖣂 NERV:F-181-T42): the Landing zone head's words for a train in the host's words ("treno #1478"); without it the zone head writes the train's `label` with its first letter lowercased, as NERV's mock ("train #1478 · 1 of 3 merged").

### Changed
- `bx-river` Landing train head as NERV's approved mock (F-033-T32): the name in plain bold text, with no border and no checks badge (the checks state is still in the head button's accessible name, and the head is still the one button that emits `trainOpen`); the reruns and "started 22:10 · about 22:40" follow after a muted "·"; the meter stays under the head while `trainMeter` is on. The zone head's train words are lowercase by default (see `zoneLabel`). Nothing breaks: a host that builds "started" into `label` (NERV's `rvTrainStarted`) passes the time as `started` instead to get the mock's "· started", and gives `zoneLabel` for its own zone-head words.
