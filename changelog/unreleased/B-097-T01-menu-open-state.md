### Fixed
- `bx-menu` (B-097-T01): the button it opens from gets `aria-haspopup="menu"` and `aria-expanded`, set while the menu is open at it; a button that sets `aria-expanded` itself keeps its own. With every item disabled the menu itself takes the focus, so Escape and Tab close it and the focus goes back.
