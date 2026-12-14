import { describe, expect, it } from 'vitest';
import type { BoardItem, BoardLink } from '@voidbrain/bricks/contract';
import { SPREAD_GAP, linkEnds, nearestSide, sideMidpoint } from './board-lines';

// F-054-T03, T04: an invented hub with three cards around it.
const box = (id: string, x: number, y: number): BoardItem => ({
  id,
  kind: 'box',
  x,
  y,
  w: 100,
  h: 50,
  label: id,
});
const items = [box('hub', 200, 200), box('a', 0, 0), box('b', 200, 0), box('c', 400, 0)];

describe('board lines (F-054-T03, T04)', () => {
  it('finds side midpoints and the side nearest a point', () => {
    const hub = items[0]!;
    expect(sideMidpoint(hub, 'n')).toEqual({ x: 250, y: 200 });
    expect(sideMidpoint(hub, 'e')).toEqual({ x: 300, y: 225 });
    expect(nearestSide(hub, { x: 255, y: 190 })).toBe('n');
    expect(nearestSide(hub, { x: 190, y: 230 })).toBe('w');
    expect(nearestSide(hub, { x: 260, y: 260 })).toBe('s');
  });

  it('aims an end with no side at the other end and stops at the edge', () => {
    const ends = linkEnds(items, [{ id: 'l', from: 'b', to: 'hub' }]).get('l')!;
    expect(ends.start).toEqual({ x: 250, y: 50 });
    expect(ends.tip).toEqual({ x: 250, y: 200 });
  });

  it('meets the midpoint for one arrow on a side, and follows the card when it moves', () => {
    const links: BoardLink[] = [{ id: 'l', from: 'a', to: 'hub', toSide: 'w', fromSide: 'e' }];
    expect(linkEnds(items, links).get('l')).toEqual({
      start: { x: 100, y: 25 },
      tip: { x: 200, y: 225 },
    });
    const moved = items.map((i) => (i.id === 'hub' ? { ...i, y: 300, h: 80 } : i));
    expect(linkEnds(moved, links).get('l')!.tip).toEqual({ x: 200, y: 340 });
  });

  it('spreads ends sharing a side evenly around the midpoint, ordered so they do not cross', () => {
    const links: BoardLink[] = [
      { id: 'toC', from: 'c', to: 'hub', toSide: 'n' },
      { id: 'toA', from: 'a', to: 'hub', toSide: 'n' },
      { id: 'toB', from: 'b', to: 'hub', toSide: 'n' },
    ];
    const ends = linkEnds(items, links);
    expect(ends.get('toA')!.tip).toEqual({ x: 250 - SPREAD_GAP, y: 200 });
    expect(ends.get('toB')!.tip).toEqual({ x: 250, y: 200 });
    expect(ends.get('toC')!.tip).toEqual({ x: 250 + SPREAD_GAP, y: 200 });
    const two = linkEnds(items, links.slice(0, 2));
    expect(two.get('toA')!.tip.x).toBe(250 - SPREAD_GAP / 2);
    expect(two.get('toC')!.tip.x).toBe(250 + SPREAD_GAP / 2);
  });
});
