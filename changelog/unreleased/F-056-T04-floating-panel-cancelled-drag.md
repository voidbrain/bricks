### Fixed

- `bx-floating-panel`: after a drag the browser cancels (`pointercancel`), the next Enter, Space or click on the title bar minimises the panel instead of being swallowed. The title button names the body it controls (`aria-controls`) and is described by a visually hidden hint that arrow keys move the panel; `moveHint` translates it (F-056-T04).
