# @voidbrain/bricks/patterns

Compositions of bricks components, added on real demand ([F-003](../../../docs/BACKLOG.md#f-003)) with their specs, catalogue entries and style-guide lines, and named in `PATTERNS`. Landed: `bx-status-row`, `bx-approval-card`, `bx-empty-state` (F-003-T05, demand: the NERV dashboard's hand-rolled status rows, approval cards and empty states). Data table and filters follow on demand (F-003-T06).

Angular 22's `@angular/build:library` builds an entry point from `projects/bricks/package.json` `exports` (`"./patterns": "./patterns/public-api.ts"`); there is no `ng-package.json`.
