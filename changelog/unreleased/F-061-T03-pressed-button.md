### Added
- `bx-button` pressed toggle (F-061-T03): bound with `[(on)]` it reports `aria-pressed`, a click flips it, and the on state shows as a filled box with a bar under the text, not by colour alone; its text is its name (an icon beside it `aria-hidden`, B-024). Unset, a button is unchanged. Nothing breaks.

### Changed
- `bx-filter-chip` (F-061-T03): its options are pressed `bx-button`s (`aria-pressed`) in place of `bx-toggle` switches (`role="switch"`, `aria-checked`), as F-061's Check asks; `[(on)]` and every input are unchanged. A consumer test that finds an option by the switch role now finds it as a button.
