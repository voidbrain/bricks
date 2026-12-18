### Added

- `bx-gantt` `labels` (`GanttLabels`, F-029-T12, for 𖣂 NERV:F-170-T11 and T12): the zoom names (`zoomLevels`), the control groups' names (`zoom`, `navigation`, `view`), Timeline and Table, the axis head and the table heads in the host's words, English by default. Nothing breaks.

### Changed

- `bx-gantt` (F-029-T12): the bar details', the table's, a folded group's title and the markers' dates are written in `locale`'s words ("7 Dec 2026, 09:00" with the time on a timed item), no longer raw ISO. With `areaOrder`, only a group whose key is in it draws a swatch and an area colour, from its first item's `colorKey` (its key when absent); a queue or step row draws none, its bars keep their own colours.
