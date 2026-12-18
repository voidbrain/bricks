### Fixed

- `bx-calendar`: one arrow key on a week session card moves the session one step (B-031-T01, found by 🧱 Bricks:F-033-T13): the card's key and drag start were bound on its host and re-emitted by the card, so a key emitted `sessionMove` twice. Nothing breaks.
