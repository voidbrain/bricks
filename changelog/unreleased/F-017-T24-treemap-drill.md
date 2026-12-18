### Added

- `bx-work-graph` `treemapDrill` (F-017-T24, for 𖣂 NERV:F-164-T48's Graph tab): the treemap groups its tiles under project heads, then area heads (steps with neither under `treemapOther`, "Other"); a head opens its group, a crumb trail (`treemapAll` "All", named by `treemapLevels`) leads back, and every treemap tile names its step in a hover title ("ID · title"). New exports `layoutTreemapLevel` and `WorkGraphTreemapGroup`. Nothing changes by default.
