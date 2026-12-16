### Added

- bx-work-graph edge tones (F-017-T29, for 𖣂 NERV's Sephirot routes, nerv:F-130-T07): a `WorkGraphEdge` takes an optional `tone` (`ok`, `decision`, `dim`, `faded`) that draws that one line in `--bx-ok`, `--bx-warn`, `--bx-text-muted` or `--bx-border` with its own weight or dash and arrowhead, and adds the tone's word to the line's accessible name (`labels`: `toneOk`, `toneDecision`, `toneDim`, `toneFaded`; English taken, decision, conditional, not taken). The shared dependency lines take `tone` and `toneWords`. An edge without a tone is unchanged.
