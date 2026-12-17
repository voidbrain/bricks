### Fixed
- `bx-step-card` two-line row (F-033-T33, for 𖣂 NERV:F-185-T19): a long `meta` is cut with an ellipsis inside the card instead of running past its edge; its whole text is the tooltip and stays in the name; the state word keeps its place. Nothing breaks.
- `bx-batch-band` stacked (F-033-T34, for 𖣂 NERV:F-185-T19): a band whose steps have no `card` (a past band) draws its step icons, a skipped step's ↷ and reason and the carried links, as a folded band does. A band with cards is unchanged.

### Added
- `bx-batch-band` (F-033-T35, for 𖣂 NERV:F-185-T19): a carried step's `reason` (with `carriedFrom`) is the earlier skip's: its name says "skipped: <reason>" and its "from …" link's tooltip says it. Nothing breaks.
