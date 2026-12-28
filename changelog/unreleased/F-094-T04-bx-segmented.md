### Added
- `bx-segmented` (`BxSegmented`, `SegmentedOption`, F-094-T04, for 🏚️ OpenBando:F-060-T04 and 🪴 Grover's gap G2): one choice of a few words in one row, a named radio group on native radio inputs with `[(value)]` (text, numbers or null), `[formField]` and reactive forms, `size="sm"`, `disabled` for one option or all, and a bar under the chosen words. Options that do not fit wrap inside the control. Nothing breaks.

### Changed
- `bx-language-switch` draws a `bx-segmented` inside (F-094-T04). Its inputs, names and keys are the same; its look changes a little: a bar under the chosen code, wider padding, and the height of the theme's other controls (`--bx-control-height`) instead of a fixed 34 px.
