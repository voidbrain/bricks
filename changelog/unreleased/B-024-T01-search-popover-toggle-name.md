### Fixed
- `bx-search-popover` project toggles (B-024-T01, found by 𖣂 NERV:B-307-T01): a toggle with an icon hides the icon from screen readers and carries the project's name as visually hidden text instead of an `aria-label`, so a letter icon (𖣂) no longer fails axe's label-content-name-mismatch; the title and the pressed state are unchanged. Nothing breaks.
