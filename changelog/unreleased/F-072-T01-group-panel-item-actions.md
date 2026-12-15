### Added
- `bx-group-panel` item actions (F-072-T01, for 𖣂 NERV:F-185-T18): `itemActions` (step id → `MenuItem`s) puts a ⋯ button on those steps, named `labels.itemActions` (default "Actions for") plus the step's id and title, opening its own `bx-menu`; a choice emits `itemAction` with `stepId` and `action`; Escape inside the menu no longer closes the panel. Nothing breaks.
