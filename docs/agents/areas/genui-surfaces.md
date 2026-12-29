# genUI surfaces

Part of the [area notes](../areas.md). Read it before you change `contract/` or `surfaces/`.

- Code: `projects/bricks/contract/` (the contract) and `projects/bricks/surfaces/` (the cards). `contract/surface.ts` is the contract: NERV's `shared/surface.ts` (2026-11-25, `5e1237dd`) with the same component ids (`nerv-*`), schemas and validation, plus `recipeSurfaceSchema` and `SURFACE_SCHEMAS`. Not ported: NERV's global rejection log; `bx-surface` emits `(rejected)` and the project logs it.
- Version 1 keeps its existing schemas and validation: a new component id with its own schema, validation and tests is additive and stays version 1 (changelog 0.7.0 on); editing an existing schema or its validation is a new version with its own validation and tests, a changelog entry, and a note in each consumer's adoption record.
- Cards validate their own input too (as NERV's Web Components do): a card given a payload of another component shows its fallback, never the payload.
- Payload text is rendered as text only; tests feed hostile markup to every card.

## Adding

- **A surface**: a new component id in the contract with its schema and validation tests first, then the card, then the `bx-surface` case and a catalogue sample.
