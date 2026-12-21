### Added
- `TableColumn` takes `nowrap`, `emphasis` and `muted` (F-003-T12, for 𖣂 NERV:F-181-T52): a `nowrap` column's cells never break, an action's label never breaks mid-label, an `emphasis` column draws as the row's title (main text, medium weight) and a `muted` column in muted text, so a host needs no `::ng-deep` on `bx-data-table` cells. Nothing breaks.
