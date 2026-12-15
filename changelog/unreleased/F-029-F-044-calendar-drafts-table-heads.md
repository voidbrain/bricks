### Added

- `bx-calendar` draft steps (F-029-T14, for 𖣂 NERV:F-170-T33): a `CalendarItem`'s `draft` draws its card dashed and says `draftLabel` ("Draft" by default) before the title and in its name; `bx-step-card`'s `StepCardItem.draft` does it for any block card. Nothing breaks.
- `bx-data-table` icon column heads and centred columns (F-044-T06, for 𖣂 NERV:F-166-T26): a `TableColumn`'s `icon` (a Bricks icon name or a short symbol) draws the head as the icon alone, its label and hint in a tooltip on hover and focus (Escape hides it), the label still its accessible name, sorting unchanged; `align: 'center'` centres a column's head and cells. Nothing breaks.
- `bx-data-table` `selectedRow` (F-044-T07, for 𖣂 NERV:F-166-T43): the row the host names is `aria-current` and drawn on a tinted surface with an accent bar at its start; none by default; sorting and folding keep it. Nothing breaks.
