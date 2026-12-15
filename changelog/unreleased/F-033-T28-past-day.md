### Changed
- `bx-river` past (F-033-T28, for 𖣂 NERV:F-181-T31): a past batch with no landed train but a `day` goes under a day line for its day (calendar icon, the date in words), its bands in their queue columns in a group named by the day, in time order among the landed trains: before the first train landed after its `start` (the new optional `RiverTrain.at`, epoch ms), else after the last train of its day. A past batch with no day stays in the zone's own columns. Nothing breaks.
- `bx-batch-band`: a done batch leaves out hours left ("0 h left") in its words and its name.
