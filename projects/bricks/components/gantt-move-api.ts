/**
 * The public part of `gantt-move`, re-exported here so `public-api.ts` stays all `export *` lines: one named re-export
 * there made the build keep every component of the entry point in an app's first load (B-020).
 */
export {
  moveGanttGroup,
  moveGanttItem,
  type GanttGroupMove,
  type GanttItemMove,
} from './gantt-move';
