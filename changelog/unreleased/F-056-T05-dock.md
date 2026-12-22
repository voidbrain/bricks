### Added
- `bx-dock` with `bxDockPanel` templates (`BxDock`, `BxDockPanel`, `DockLabels`; F-056-T05, owner 2026-12-22 for 𖣂 NERV's River page): one 320 px column of panels beside the page. Each panel folds to one line, is dragged by its bar to another place or out over the page, snaps back near the column, and resizes; the app opens a `closable` one on top, or calls `show(id)` on one that is there, and the content beside keeps its place and size. When room is short other panels fold. The arrangement is kept under `storageKey` and repaired when it no longer fits; the grip's menu and the arrow keys do all a pointer can. A panel's `control` template puts a small control in its bar. New token `--bx-dock-height`, which the app sets to the room below its header, and icon `grip`. Nothing breaks.

### Fixed
- `bx-floating-panel`: a quick first move that leaves the title bar at once drags the panel; the move was lost before (F-056-T05).
- `bx-dialog` side sheet: pressing the resize handle no longer shifts the edge by the few pixels between it and the pointer (F-056-T05).
