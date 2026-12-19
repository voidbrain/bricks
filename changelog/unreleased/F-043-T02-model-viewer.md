### Added

- `bx-model-viewer` in the new entry point `@voidbrain/bricks/model-viewer` (F-043-T02, for 🏗️ Blueprints:F-004-T02): a 3D preview of an STL, 3MF or GLB file's bytes on three.js, loaded lazily on first render; orbit, zoom and reset by pointer and by keys; a file that does not parse, or a browser without WebGL, shows an error, not a blank picture. New tokens `--bx-model-bg` and `--bx-model-color`. `three` (0.187) is a new optional peer an app using the viewer installs. Nothing changes for an app that does not use it.
