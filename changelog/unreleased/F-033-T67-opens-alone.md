### Changed
- `bx-river`: in a river with start times, opening a batch no longer stretches its row for every queue: it hangs over the free space below it in its own column, and the rows move down only from its own queue's next batch, if that needs it (F-033-T67).
