### Added
- `bx-terminal` (F-037-T03, for 𖣂 NERV:B-647-T05): `mark()` leaves a mark on the present line; `previousMark()` and `nextMark()` scroll to the nearest one, say its line to a screen reader, and answer false when there is none. The catalogue shows a long output with them.
### Changed
- `bx-terminal` (F-037-T03, for 𖣂 NERV): the scroll bar stays while there is something to scroll, in the theme's scroll bar colour (it showed only under a moving pointer), and the terminal keeps 10,000 lines instead of 1,000: about 20 MB for a full one of 153 columns, before about 3 MB. An app that imports `styles/terminal.css` changes nothing.
