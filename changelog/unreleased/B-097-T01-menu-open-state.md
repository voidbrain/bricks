### Fixed
- `bx-menu` (B-097-T01): the button it opens from gets `aria-haspopup="menu"` and `aria-expanded`, true while a menu is open from it; a button that has either of its own (one that opens a dialog, for example) stays as it is. With every item disabled the menu itself takes the focus, so Escape and Tab close it and the focus goes back.
