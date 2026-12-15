import { describe, expect, it } from 'vitest';
import type { GanttItem } from './gantt';
import {
  ganttDropIndex,
  ganttGroupTargets,
  ganttItemTargets,
  moveGanttGroup,
  moveGanttItem,
} from './gantt-move';

const item = (id: string, group: string, groupLabel?: string): GanttItem => ({
  id,
  label: `Item ${id}`,
  group,
  start: '2026-12-07',
  end: '2026-12-08',
  ...(groupLabel ? { groupLabel } : {}),
});

const ITEMS = [item('a', 'G1', 'One'), item('b', 'G1', 'One'), item('c', 'G2', 'Two')];
const ids = (items: readonly GanttItem[]) => items.map((i) => `${i.group}:${i.id}`);

describe('bx-gantt moves (F-029-T05)', () => {
  it('moves an item before another, to the end of a group, or into another group with its label', () => {
    expect(ids(moveGanttItem(ITEMS, { id: 'b', group: 'G1', before: 'a' }))).toEqual([
      'G1:b',
      'G1:a',
      'G2:c',
    ]);
    expect(ids(moveGanttItem(ITEMS, { id: 'a', group: 'G1' }))).toEqual(['G1:b', 'G1:a', 'G2:c']);
    const moved = moveGanttItem(ITEMS, { id: 'a', group: 'G2' });
    expect(ids(moved)).toEqual(['G1:b', 'G2:c', 'G2:a']);
    expect(moved.find((i) => i.id === 'a')!.groupLabel).toBe('Two');
    expect(ids(moveGanttItem(ITEMS, { id: 'c', group: 'G1', before: 'b' }))).toEqual([
      'G1:a',
      'G1:c',
      'G1:b',
    ]);
  });

  it('puts an item back in a group it left empty where it was', () => {
    expect(ids(moveGanttItem(ITEMS, { id: 'c', group: 'G2' }))).toEqual(ids(ITEMS));
  });

  it('moves a group before another or to the end, its items with it', () => {
    expect(ids(moveGanttGroup(ITEMS, { group: 'G2', before: 'G1' }))).toEqual([
      'G2:c',
      'G1:a',
      'G1:b',
    ]);
    expect(ids(moveGanttGroup(ITEMS, { group: 'G1' }))).toEqual(['G2:c', 'G1:a', 'G1:b']);
  });

  it('lists the places an item can land, in display order, without a folded group', () => {
    expect(ganttItemTargets(ITEMS, 'a', new Set())).toEqual([
      { id: 'a', group: 'G1', before: 'b' },
      { id: 'a', group: 'G1' },
      { id: 'a', group: 'G2', before: 'c' },
      { id: 'a', group: 'G2' },
    ]);
    expect(ganttItemTargets(ITEMS, 'a', new Set(['G2']))).toEqual([
      { id: 'a', group: 'G1', before: 'b' },
      { id: 'a', group: 'G1' },
    ]);
    // The only item of a group can go back to it.
    expect(ganttItemTargets(ITEMS, 'c', new Set())).toEqual([
      { id: 'c', group: 'G1', before: 'a' },
      { id: 'c', group: 'G1', before: 'b' },
      { id: 'c', group: 'G1' },
      { id: 'c', group: 'G2' },
    ]);
  });

  it('lists the places a group can land', () => {
    expect(ganttGroupTargets(ITEMS, 'G1')).toEqual([
      { group: 'G1', before: 'G2' },
      { group: 'G1' },
    ]);
  });

  it('picks the drop place from the row under the pointer, never moving back over the dragged row', () => {
    // Rows in display order: header G1, a, b, header G2, c; dragging a (row 1), its place is index 0.
    const targets = ganttItemTargets(ITEMS, 'a', new Set());
    const rows = [
      { group: 'G1' },
      { group: 'G1', item: 'a' },
      { group: 'G1', item: 'b' },
      { group: 'G2' },
      { group: 'G2', item: 'c' },
    ];
    const drop = (hovered: number) => ganttDropIndex(rows, (r) => r.item === 'a', hovered, targets);
    expect(drop(1)).toBeNull(); // over itself
    expect(drop(2)).toBe(1); // below b: after b, the end of G1
    expect(drop(3)).toBe(2); // the G2 header below: the start of G2
    expect(drop(4)).toBe(3); // below c: after c
    expect(drop(0)).toBe(0); // the G1 header above: as high as it goes
    // A group: over any row of another group, before it when above, after it when below.
    const groups = ganttGroupTargets(ITEMS, 'G2');
    const byGroup = (hovered: number) =>
      ganttDropIndex(rows, (r) => r.group === 'G2', hovered, groups);
    expect(byGroup(1)).toBe(0);
    expect(byGroup(4)).toBeNull();
  });
});
