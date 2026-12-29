### Added

- `bx-batch-band` and `bx-river`: a batch's optional `noteMore` is a second line under its `note` that wraps and is never cut, and `noteLink` (`label`, optional `href`) a link at its end: with an `href` it opens a new tab and says so to screen readers (`labels.newTab`), without one it emits `noteLinkOpen` with the batch. New type `BatchBandNoteLink`. Nothing breaks (F-086-T01, for 𖣂 NERV F-238-T02).
