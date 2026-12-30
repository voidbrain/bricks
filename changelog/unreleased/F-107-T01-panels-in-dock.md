### Added
- `docked` on `bx-group-panel` and `bx-train-panel` (F-107-T01, for 𖣂 NERV): inside a `bx-dock` panel they draw no title, frame, scroll or Close of their own, because the dock's bar and body have them, and leave Escape to the dock. Without it nothing changes.

### Fixed
- `bx-dock` (F-107-T01): the focus ring goes round a panel's whole bar instead of through its words, and a panel that scrolls keeps its scroll: at its end the page behind it stays where it is.
