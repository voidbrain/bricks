### Added

- `bx-heartbeat-trace` (F-076-T01, for 𖣂 NERV:F-130-T31): a live pulse line, one spike a beat from `beats` timestamps or a `rate` a minute over the last `window` ms; `state` `alive`, `late` or `stopped` in words (`stateLabels`) and tone, a flat line when stopped; a sweep that stays still under reduced motion and pauses while the page is hidden; the same beats from a poll leave the page untouched. New component tokens `--bx-heartbeat-trace-inline-size` and `--bx-heartbeat-trace-block-size`. Nothing breaks.
