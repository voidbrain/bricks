import type { BoardItem } from '@voidbrain/bricks/contract';
import { openingShift } from './board-view';

const card = (
  id: string,
  x: number,
  y: number,
  kind: BoardItem['kind'] = 'project',
): BoardItem => ({
  id,
  kind,
  x,
  y,
  w: 200,
  h: 60,
  label: id,
});

describe('openingShift (F-054-T07)', () => {
  const extent = { x: -40, y: -40, w: 2080, h: 1080 };
  const map = [card('frame', 1500, -20, 'group'), card('low', 0, 500), card('top', 600, 0)];

  it('brings the top card to the middle of a narrow screen', () => {
    // 350 px at 0.7 show 500 units; the extent's middle is 1000, the top card's 700.
    expect(openingShift(extent, map, 350, 0.7)).toBe(-300);
  });
  it('stops at the edge of the board', () => {
    expect(openingShift(extent, [card('top', 0, 0)], 350, 0.7)).toBe(-790);
    expect(openingShift(extent, [card('top', 1800, 0)], 350, 0.7)).toBe(790);
  });
  it('moves nothing when the whole board shows, before it is measured, or with no card', () => {
    expect(openingShift(extent, map, 1500, 0.7)).toBe(0);
    expect(openingShift(extent, map, 0, 0.7)).toBe(0);
    expect(openingShift(extent, [], 350, 0.7)).toBe(0);
  });
  it('takes the one nearest the middle of a top row', () => {
    const row = [card('a', 0, 0), card('b', 1000, 0), card('c', 1800, 0)];
    expect(openingShift(extent, row, 350, 0.7)).toBe(100);
  });
});
