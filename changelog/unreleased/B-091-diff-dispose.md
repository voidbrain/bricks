### Fixed

- `bx-code-view`: a diff view that is destroyed lets go of Monaco's diff editor, which stayed in memory and could throw "AbstractContextKeyService has been disposed" or "no diff result available" a moment later (B-091-T01).
