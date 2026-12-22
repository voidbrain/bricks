### Fixed

- `bx-river`: the past, trains or landers that load late no longer push the now line, or the card in view, down (B-096-T01, for 𖣂 NERV's River).

### Changed

- `bx-river`: the past starts as one line and its last landed train; "open", or scrolling up to it, shows the older trains, day lines and past batches (`labels.pastCount`, `pastOpen`, `pastClose`; B-096-T01).

### Breaking

- `bx-river`: the label `pastBy` is gone: remove it from the host's `labels` (B-096-T01).
