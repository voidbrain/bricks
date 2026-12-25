### Added

- `bx-window-layout` marks the active window, the last one with the focus in it, with an accent frame, a tinted title bar and `aria-current="true"`; the titles of the others are muted. A press on a title bar or an edge takes the focus into that window, so the marked window is the one that gets the typing. Nothing moves when it changes, and a `bx-terminal` in the marked window shows no focus ring of its own (F-095-T04, for 𖣂 NERV F-174-T03).
- `bxWindow`: `bxWindowState` and `bxWindowActions` fill the end of a window's title bar with the page's state, last message (`bxWindowMessage`, cut first in a narrow window) and buttons such as Close; under tabs the same row stands above the shown window (F-095-T02, for 𖣂 NERV F-174-T05).
- `bx-window-layout`: `show(id)` brings a window to the front, also one the page just added: below `narrowWidth` it selects its tab, else the window takes the focus and the mark (F-095-T06, for 𖣂 NERV F-174-T03).
- `bx-window-layout`: while a window is dragged or resized, each edge that has snapped shows a 2 px accent line across the whole area (F-095-T01, for 𖣂 NERV F-174-T03).
- `bx-window-layout`: with `windowButtons` each window has a minimize and a maximize button. Maximized, it fills the area until the same button, or Escape on its frame, puts it back; minimized, it waits in a bar at the bottom of the area with its title and the page's `bxWindowBadge`, hidden and never destroyed. `[(maximized)]` and `[(minimized)]` hold which, apart from `[(layout)]`; `labels` has the words. New icons `maximize` and `restore` (F-095-T03, for 𖣂 NERV F-174-T31).
- `bx-window-layout`: with `overPage` (off by default), empty parts of the area let pointer presses, wheel scrolling and hover pass through to the page behind, while windows, their handles, the minimized bar and narrow tabs take them as before (F-095-T07, for 𖣂 NERV F-174-T75).
- `bx-tabs`: `oneLine` keeps the tabs on one line that scrolls sideways to the selected one (F-095-T05).

### Changed

- `bx-window-layout`: below `narrowWidth` its tabs stand on one line that scrolls, instead of wrapping (F-095-T05, for 𖣂 NERV F-174-T03).
- `bx-window-layout`: the title bar is a `<div>`, no longer a `<header>`, so a page's style for page headers does not reach it. When a window with the focus goes away, the focus goes to the next one or to the area, without scrolling the page; under tabs the shown tab stays when another window opens or closes. A closed window that keeps its place in the layout no longer holds the others off (F-095-T02).
