### Added
- `bx-file-tree` `dragData` (F-006-T33, for 𖣂 NERV:F-174-T85): a function that gives what an entry's row carries when it is dragged out of the tree with the mouse, a `FileTreeDrag` (`type`, `text`), or null for a row that stays. A finger starts no drag; offer the same in the row's menu, as dragging has no keyboard form. A tree without `dragData` has no draggable rows: nothing breaks.
