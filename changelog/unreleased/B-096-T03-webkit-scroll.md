### Fixed

- `bx-river`: in Safari and on an iPhone, the past or a train that arrived while the reader scrolled threw them far up. There the river now draws nothing new while the reader scrolls, drags or touches it, and draws what arrived about 0.2 s after they have stopped. One wheel step (about 10 px) in the very moment of that drawing can still be lost; the river does not jump (B-096-T03).
- `bx-river`: a mouse drag whose release the page never hears of ends by itself (B-096-T03).
- `bx-river`: on an iPhone, with the now line out of view, a train that landed moved what the reader looked at by up to 40 px; it stays (B-096-T03).
