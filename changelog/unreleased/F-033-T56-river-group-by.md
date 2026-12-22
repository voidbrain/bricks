### Breaking

- `bx-river` has no Zoom (F-033-T56, owner 2026-12-22): it only regrouped the steps in no batch, so that list has "Group by: Day, Week, Month, All" on its own head, a small select on a phone. Gone: the input and output `[(zoom)]`, the labels `zoom` and `zoomLevels`, `RIVER_ZOOMS` and `RiverZoom`, the 3 and 6 months levels, and Ctrl and the wheel or a pinch, which now zoom the page. Migration: bind `[(groupBy)]` (`RiverGroupBy`: `day`, `week`, `month`, `all`) and group `pool` by it; pass the labels `groupBy` and `groupLevels`; drop a Zoom select of your own. An older stored value such as `3m` shows as All. `tools: false` now leaves out only the Now button. `bx-gantt` keeps its zoom.

### Changed

- `bx-river`: the Now button lies over the river's top edge, so nothing moves as it comes and goes, and once pressed the focus is on the river; a list that gets shorter keeps the reader's place (F-033-T56).
