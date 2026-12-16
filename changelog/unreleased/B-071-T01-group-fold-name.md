### Fixed
- `bx-data-table` group rows (B-071-T01, for 𖣂 NERV:F-198-T07): a group row's fold button is never unnamed. A row's new `groupLabel` names it, else the text of the column named by the new `groupLabelColumn` input, else the first cell as before, else the row id; a subtotal row can leave its first cell empty and stay axe clean.
