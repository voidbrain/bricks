### Fixed

- `bx-river`: the past, trains or landers that load late no longer push the now line, or the card in view, down, also when the river does not fill its area: the area then keeps its height, and takes the room it has as the reader scrolls up, with `--bx-river-max-height: none` too (B-096-T01, for 𖣂 NERV's River).

### Changed

- `bx-river`: the past starts as one line and its last landed train; "open", or scrolling up to it, shows the older trains, day lines and past batches (`labels.pastCount`, `pastOpen`, `pastClose`; B-096-T01).

### Breaking

- `bx-river`: the label `pastBy` is gone: remove it from the host's `labels` (𖣂 NERV's `river-view.ts` still passes it, and drops it as it adopts this version; B-096-T01).
