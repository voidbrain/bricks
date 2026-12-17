### Added
- `bx-popover` (F-061-T02): the panel under an opener that `bx-toolbar-overflow` and `bx-filter-chip` now share: a group named by `label`, hidden while `open` is false (set by the opener on a template reference), from the parent's start edge or (`end`) its end edge, on `--bx-combobox-popover-z`; Escape in the parent closes it and goes no further, a click outside the parent closes it, focus inside goes back to the opener (the element whose `aria-controls` is its `id`).

### Changed
- `bx-toolbar-overflow` and `bx-filter-chip` draw their panel with `bx-popover` (F-061-T02); their tests pass unchanged. `bx-toolbar-overflow`'s popover now sits on `--bx-combobox-popover-z` (10, as before), is at most the screen's width and 70 % of its height (then it scrolls), and an Escape that closes it no longer reaches a dialog around it. Nothing breaks.
