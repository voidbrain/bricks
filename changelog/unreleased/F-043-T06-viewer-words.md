### Added
- `bx-model-viewer` `labels` (`ModelViewerLabels`; F-043-T06): the hint, the Reset view button and every error line in the host's words, English by default; the reason three.js itself gives for a file it cannot parse stays in English.
- `bx-code-view` `labels` also words a diff's two sides, a new or deleted file and the line shown when Monaco does not load (`before`, `after`, `newFile`, `deletedFile`, `loadFailed`; F-043-T06). A host that types a whole `CodeViewLabels` adds these five; a partial set needs no change.

### Changed
- `bx-model-viewer` gives the unpacked size of a 3MF it refuses in MB, not bytes (F-043-T06).
