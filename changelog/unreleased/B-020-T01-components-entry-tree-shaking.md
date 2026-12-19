### Fixed

- The `@voidbrain/bricks/components` entry point no longer keeps every component in an app's first load (B-020-T01): its one named re-export (`moveGanttItem`, `moveGanttGroup` and their types) moved to a file of its own that `public-api.ts` re-exports with `export *`, as every other line there, and an app's build drops the components it does not import again. The exported names do not change: a patch. The catalogue's first load went from 1.01 MB to 207.10 kB with its sections loaded lazily.
