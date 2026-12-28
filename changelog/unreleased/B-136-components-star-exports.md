### Fixed
- `@voidbrain/bricks/components`: `river-needs` and `dock` are re-exported with `export *`, as the rest are; a named re-export kept every component in the first load. Their other exports (helpers and types) are now public too (B-136-T01).
