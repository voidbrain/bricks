# @voidbrain/bricks/patterns

Compositions of bricks components, added on real demand ([F-003](../../../docs/BACKLOG.md#f-003)) with their specs, catalogue entries and style-guide lines, and named in `PATTERNS`. Landed: `bx-status-row`, `bx-approval-card`, `bx-empty-state` (F-003-T05, demand: the NERV dashboard's hand-rolled status rows, approval cards and empty states); `bx-data-table`, `bx-filter-bar` (F-003-T06, demand: the NERV dashboard's owner-turn and model lists, and Grover's and FPVBuddy's hand-rolled table sorting and filtering).

Angular 22's `@angular/build:library` builds an entry point from `projects/bricks/package.json` `exports` (`"./patterns": "./patterns/public-api.ts"`); there is no `ng-package.json`.
