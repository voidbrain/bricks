import type { BoardItem, BoardLink, BoardSide } from '@voidbrain/bricks/contract';
import { distanceTo, partName, wiringLanes, type Lane } from './wiring-lanes';

const part = (
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  pads: Partial<Record<BoardSide, number>>,
): BoardItem => ({
  id,
  kind: 'box',
  x,
  y,
  w,
  h,
  label: id,
  pads: Object.entries(pads).flatMap(([side, count]) =>
    Array.from({ length: count }, (_, n) => ({
      id: `${side}${n + 1}`,
      label: `${side}${n + 1}`,
      side: side as BoardSide,
    })),
  ),
});
const wire = (from: string, fromPad: string, to: string, toPad: string): BoardLink => ({
  id: `${from}.${fromPad}-${to}.${toPad}`,
  from,
  to,
  fromPad,
  toPad,
});

/** The least room between two lanes. */
const room = (a: Lane, b: Lane) =>
  Math.min(
    ...a.points.map((p) => distanceTo(b.points, p)),
    ...b.points.map((p) => distanceTo(a.points, p)),
  );
/** Points along a lane, close together. */
const along = ({ points }: Lane) =>
  points.slice(1).flatMap((q, n) => {
    const p = points[n]!;
    return Array.from({ length: 41 }, (_, i) => ({
      x: p.x + ((q.x - p.x) * i) / 40,
      y: p.y + ((q.y - p.y) * i) / 40,
    }));
  });
const inside = (lane: Lane, i: BoardItem) =>
  along(lane).some(
    (p) => p.x > i.x + 0.5 && p.x < i.x + i.w - 0.5 && p.y > i.y + 0.5 && p.y < i.y + i.h - 0.5,
  );
const named = (i: BoardItem, label: string): BoardItem => ({ ...i, label });
/** The parts whose name a lane runs through. */
const through = (lane: Lane, items: readonly BoardItem[]) =>
  items.filter((i) => inside(lane, { ...i, ...partName(i)! })).map((i) => i.id);
const apart = (lanes: readonly Lane[]) =>
  lanes.forEach((a, n) =>
    lanes.slice(n + 1).forEach((b) => expect(room(a, b)).toBeGreaterThanOrEqual(5.3)),
  );

describe('wiring lanes (F-090-T03)', () => {
  it('nests wires between two pads on the same side, the shortest nearest the parts, each in its own lane', () => {
    const items = [part('top', 0, 0, 100, 200, { w: 4 }), part('low', 0, 260, 100, 200, { w: 4 })];
    const links = [1, 2, 3, 4].map((n) => wire('top', `w${n}`, 'low', `w${5 - n}`));
    const lanes = wiringLanes(items, links);
    const out = links.map((l) => Math.min(...lanes.get(l.id)!.points.map((p) => p.x)));
    // The first joins the two farthest pads.
    expect([...out].sort((a, b) => a - b)).toEqual(out);
    expect(Math.max(...out)).toBeLessThan(-5);
    apart([...lanes.values()]);
  });

  it('keeps wires between facing pads apart, however steep', () => {
    const items = [part('a', 0, 0, 100, 300, { e: 6 }), part('b', 150, 0, 100, 150, { w: 6 })];
    const links = [1, 2, 3, 4, 5, 6].map((n) => wire('a', `e${n}`, 'b', `w${n}`));
    apart([...wiringLanes(items, links).values()]);
  });

  it('goes around a part in the way, ends on its own two pads, and is the same each time', () => {
    const items = [
      part('a', 0, 0, 100, 100, { e: 2 }),
      part('wall', 180, -60, 100, 240, { n: 1 }),
      part('b', 360, 0, 100, 100, { w: 2, e: 1 }),
    ];
    const links = [
      wire('a', 'e1', 'b', 'w1'),
      wire('a', 'e2', 'b', 'w2'),
      wire('wall', 'n1', 'b', 'e1'),
    ];
    const lanes = wiringLanes(items, links);
    for (const l of links)
      for (const i of items) expect(inside(lanes.get(l.id)!, i), `${l.id} in ${i.id}`).toBe(false);
    const first = lanes.get(links[0]!.id)!.points;
    expect(first[0]).toEqual({ x: 100, y: 33 });
    expect(first.at(-1)).toEqual({ x: 360, y: 33 });
    expect(room(lanes.get(links[0]!.id)!, lanes.get(links[1]!.id)!)).toBeGreaterThanOrEqual(5.3);
    expect(wiringLanes(items, links)).toEqual(lanes);
  });

  it("puts a part's name where no wire leaves: below a part with top pads, beside the pads when it has both", () => {
    const at = (pads: Parameters<typeof part>[5]) => partName(part('a', 10, 20, 100, 60, pads))!;
    expect(at({ e: 1 }).y).toBeLessThan(20);
    expect(at({ n: 1 }).y).toBeGreaterThan(80);
    const both = at({ n: 2, s: 1 });
    expect(both.y).toBeLessThan(20);
    expect(both.x).toBeGreaterThan(10 + (100 * 2) / 3);
  });

  it('runs no wire between top pads through a name, of its own parts or of one on the way', () => {
    const items = [
      named(part('a', 0, 60, 120, 80, { n: 2 }), 'Flight controller'),
      named(part('mid', 180, 60, 120, 80, { e: 1 }), 'Voltage regulator'),
      named(part('b', 360, 60, 120, 80, { n: 2, s: 1 }), 'Video sender'),
    ];
    const links = [wire('a', 'n1', 'b', 'n2'), wire('a', 'n2', 'b', 'n1')];
    const lanes = wiringLanes(items, links);
    for (const l of links) {
      expect(through(lanes.get(l.id)!, items), l.id).toEqual([]);
      for (const i of items) expect(inside(lanes.get(l.id)!, i), `${l.id} in ${i.id}`).toBe(false);
    }
  });

  it('goes around the name of a part with a top pad too', () => {
    const items = [
      part('a', 0, 100, 100, 100, { e: 2 }),
      named(part('wall', 180, 0, 100, 240, { n: 1 }), 'Distribution board'),
      named(part('hub', 180, 320, 100, 100, { n: 1, s: 1 }), 'Camera switch'),
      part('b', 360, 100, 100, 100, { w: 2 }),
    ];
    const links = [
      wire('a', 'e1', 'b', 'w1'),
      wire('a', 'e2', 'b', 'w2'),
      wire('wall', 'n1', 'hub', 'n1'),
      wire('hub', 's1', 'a', 'e1'),
    ];
    const lanes = wiringLanes(items, links);
    for (const l of links) expect(through(lanes.get(l.id)!, items), l.id).toEqual([]);
  });
});
