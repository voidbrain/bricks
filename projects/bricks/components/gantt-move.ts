import type { GanttItem } from './gantt';

/** F-029-T05: a bar moved into `group`, before the bar `before`, or at the group's end when absent. */
export interface GanttItemMove {
  readonly id: string;
  readonly group: string;
  readonly before?: string;
}

/** F-029-T05: a group row moved before the group `before`, or last when absent. */
export interface GanttGroupMove {
  readonly group: string;
  readonly before?: string;
}

function groupOrder(items: readonly GanttItem[]): string[] {
  return [...new Set(items.map((i) => i.group))];
}

/**
 * F-029-T05: the items with one moved as `move` says; moved into another group it takes that group's display name.
 * Put back into a group it left empty, it goes back where it was.
 */
export function moveGanttItem(items: readonly GanttItem[], move: GanttItemMove): GanttItem[] {
  const from = items.findIndex((i) => i.id === move.id);
  if (from === -1) return [...items];
  const rest = items.filter((i) => i.id !== move.id);
  const old = items[from]!;
  const moved: GanttItem =
    old.group === move.group
      ? old
      : {
          ...old,
          group: move.group,
          groupLabel: rest.find((i) => i.group === move.group)?.groupLabel,
        };
  const before = move.before ? rest.findIndex((i) => i.id === move.before) : -1;
  const lastOfGroup = rest.map((i) => i.group).lastIndexOf(move.group);
  const at = before !== -1 ? before : lastOfGroup !== -1 ? lastOfGroup + 1 : from;
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

/** F-029-T05: the items with one group, all its items, moved as `move` says. */
export function moveGanttGroup(items: readonly GanttItem[], move: GanttGroupMove): GanttItem[] {
  const order = groupOrder(items).filter((g) => g !== move.group);
  const at = move.before ? order.indexOf(move.before) : -1;
  order.splice(at === -1 ? order.length : at, 0, move.group);
  return order.flatMap((g) => items.filter((i) => i.group === g));
}

/**
 * F-029-T05: every place the bar `id` can land, in display order: before each other bar of an open group, then the
 * group's end. A folded group takes no bar.
 */
export function ganttItemTargets(
  items: readonly GanttItem[],
  id: string,
  folded: ReadonlySet<string>,
): GanttItemMove[] {
  return groupOrder(items)
    .filter((g) => !folded.has(g))
    .flatMap((group) => [
      ...items
        .filter((i) => i.group === group && i.id !== id)
        .map((i) => ({ id, group, before: i.id })),
      { id, group },
    ]);
}

/** F-029-T05: every place the group can land: before each other group, then last. */
export function ganttGroupTargets(items: readonly GanttItem[], group: string): GanttGroupMove[] {
  return [
    ...groupOrder(items)
      .filter((g) => g !== group)
      .map((before) => ({ group, before })),
    { group },
  ];
}

/** A row of the chart as drawn: a group's head, or one of its bars. */
export interface GanttRowRef {
  readonly group: string;
  readonly item?: string;
}

/**
 * F-029-T05: the index in `targets` a pointer over row `hovered` drops at, or null to stay put. Over a row above the
 * dragged one it lands before that row, over a row below it after; over a dragged row (`isDragged`) it stays put, so a
 * row that just moved under the pointer never moves back. `targets` are `ganttItemTargets` or `ganttGroupTargets`.
 */
export function ganttDropIndex(
  rows: readonly GanttRowRef[],
  isDragged: (row: GanttRowRef) => boolean,
  hovered: number,
  targets: readonly (GanttItemMove | GanttGroupMove)[],
): number | null {
  const row = rows[hovered];
  if (!row || isDragged(row)) return null;
  const below = hovered > rows.findIndex(isDragged);
  const isItemDrag = targets.length > 0 && 'id' in targets[0]!;
  let at: number;
  if (!isItemDrag) {
    at = targets.findIndex((t) => t.before === row.group);
    return below ? at + 1 : at;
  }
  if (row.item) {
    at = targets.findIndex((t) => t.group === row.group && t.before === row.item);
    return at === -1 ? null : below ? at + 1 : at;
  }
  at = targets.findIndex((t) => t.group === row.group);
  if (at === -1) return null;
  return below ? at : Math.max(0, at - 1);
}
