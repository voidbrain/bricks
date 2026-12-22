### Added

- `bx-timeline`: `follow` keeps the newest action in view while the reader is at the end, stops once they scroll up and shows "Jump to latest" with the count of new actions; new actions are said politely, at most every 5 seconds. An action with `running` says so until its result arrives, and `reveal(id)` opens, shows and focuses a row (F-058-T02).
- `bx-timeline-ticks`: a strip with one tick per row of a timeline, coloured and shaped by result; a tick opens its row, and `compact` draws it as one small picture (F-058-T02).
