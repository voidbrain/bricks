### Added
- `bx-sortable-list` trailing actions (F-007-T04, for 🗺️ Hobo:F-027-T02): an optional `ng-template bxSortableActions let-item` (with `index`) renders the consumer's own buttons at the end of every row, after the move buttons and outside the drag handle, so a click on them never grabs or drags the row; new `BxSortableActions` export and `actions` CSS part. Without the template the rows look the same.

### Changed
- `bx-sortable-list` keyboard grab (F-007-T04): for every list, with or without actions, focus leaving a grabbed row's handle (a Tab, a click elsewhere) now cancels the grab, and a grabbed row the host removes from `items` cancels it too; both emit `reorderCancel`, so a host listening to it gets these new emissions.
