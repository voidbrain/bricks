### Added

- `bx-schema-diagram`: a database's tables as boxes with their columns, primary and foreign key marks, and a line for each foreign key. Referenced tables stand left, the ones that refer to them right, tables without a key below; the same tables always give the same picture (`layoutSchemaDiagram`). Hover or focus on a foreign key column highlights its line and names it; a press on a table's name emits `picked` (F-006-T34).
