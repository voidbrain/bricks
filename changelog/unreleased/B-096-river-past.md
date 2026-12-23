### Breaking

- `bx-river`: the past is no longer folded (B-096-T02, for 𖣂 NERV's River). The labels `pastOpen` and `pastClose` are gone: remove them from `labels`. The past's head line ("▲ Past · N landed") now stands under the past, just above the landers and the now line.

### Fixed

- `bx-river`: all of the past the host gives stands above the now line, and the reader sees it by scrolling up. The now line, while it is in view, never moves because of the past or the landers: on the first draw, as they arrive late or go, as a train lands, at the river's very top, or during a drag. A landed train's row opens upwards while the now line is in view.
