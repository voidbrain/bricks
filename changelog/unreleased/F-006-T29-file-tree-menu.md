### Added
- `bx-file-tree` `menuRequest` (F-006-T29, for 𖣂 NERV:F-174-T13): a right click, Shift+F10, the Menu key or a long press on a row selects it, opens nothing and emits `FileTreeMenuRequest` (`path`, and the `point` for a `bx-menu`); the page draws the menu, which gives the focus back to the row. A page that does not listen keeps the browser's own menu: nothing breaks.
