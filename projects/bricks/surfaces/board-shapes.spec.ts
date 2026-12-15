import { describe, expect, it } from 'vitest';
import type { BoardItem } from '@voidbrain/bricks/contract';
import { itemBox, lassoed } from './board-shapes';

// F-054-T05: an invented board with a box, an ellipse and a line drawn up and to the left.
const items: BoardItem[] = [
  { id: 'box', kind: 'box', x: 10, y: 10, w: 40, h: 30, label: '' },
  { id: 'oval', kind: 'ellipse', x: 200, y: 10, w: 60, h: 40, label: '' },
  { id: 'rule', kind: 'line', x: 120, y: 120, w: -60, h: -40, label: '' },
];

describe('board shapes (F-054-T05)', () => {
  it('gives a line drawn either way a positive box', () => {
    expect(itemBox(items[2]!)).toEqual({ x: 60, y: 80, w: 60, h: 40 });
    expect(itemBox(items[0]!)).toEqual({ x: 10, y: 10, w: 40, h: 30 });
  });

  it('selects the items a freehand path encloses whole, a line by its two ends', () => {
    // A rough loop around the box and the line, not the ellipse
    const loop = [
      { x: 0, y: 0 },
      { x: 90, y: 0 },
      { x: 140, y: 70 },
      { x: 130, y: 140 },
      { x: 40, y: 130 },
      { x: 0, y: 60 },
    ];
    expect(lassoed(items, loop)).toEqual(['box', 'rule']);
  });

  it('leaves out an item the path only crosses, and a path of fewer than three points', () => {
    const half = [
      { x: 0, y: 0 },
      { x: 30, y: 0 },
      { x: 30, y: 60 },
      { x: 0, y: 60 },
    ];
    expect(lassoed(items, half)).toEqual([]);
    expect(
      lassoed(items, [
        { x: 0, y: 0 },
        { x: 300, y: 300 },
      ]),
    ).toEqual([]);
  });
});
