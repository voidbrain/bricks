### Fixed
- `bx-code-view`: brackets take the theme's `--bx-code-*` colours; Monaco coloured them by depth, in dark blue and green (B-112-T01).
- `bx-code-view`: in a box narrower than 480 px a diff has no strip of change marks and a thin scrollbar, so a phone's width goes to the code; it took 30 px of about 300 (B-112-T02).
- `bx-code-view`: a read-only diff with an empty `original` (a new file) or an empty `code` (a deleted one) shows one side with every line marked and is named "new file" or "deleted file", without an empty line of the other side (B-112-T03).
- `bx-code-view`: no box stands around the line of the cursor (B-112-T04).
- `bx-code-view`: both sides of a diff keep their names for a screen reader when the box changes its width; Monaco cleared them where it switches between two columns and one (B-112-T02).
