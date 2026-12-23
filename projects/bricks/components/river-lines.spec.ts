import { describe, expect, it, vi } from 'vitest';
import { routeLines, type LineBox } from './river-lines';

// B-040 (𖣂 NERV owner 2026-12-11 on the river: "overlapping, weid start end point, no arrows"): each line joins
// two cards' edges (B-120: an order line points up, from the later card's top edge to the earlier one's bottom edge), runs in the gutters between columns and
// rows, never over a card, and no two lines share a path.
const box = (left: number, top: number, width = 100, height = 40): LineBox => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

// Two queue columns 100 px wide with a 12 px gutter, three cards each with 8 px between them, and a pool chip below.
const cards = new Map<string, LineBox>([
  ['a1', box(0, 0)],
  ['a2', box(0, 48)],
  ['a3', box(0, 96)],
  ['b1', box(112, 0)],
  ['b2', box(112, 48)],
  ['b3', box(112, 96)],
  ['S-1', box(40, 160, 60, 20)],
]);
const gutters = [-6, 106, 218];
// F-033-T16 (deliberate change, owner 2026-12-13: "go side rails"): only order lines (`queue`, one batch to the
// next in its column) still join two facing edges; every other line leaves and enters its row from the side.
const links: { from: string; to: string; kind?: string }[] = [
  { from: 'a1', to: 'a2', kind: 'queue' },
  { from: 'b1', to: 'b2', kind: 'queue' },
  { from: 'a1', to: 'b2' },
  { from: 'a1', to: 'b3' },
  { from: 'a1', to: 'a3' },
  { from: 'b1', to: 'a2' },
  { from: 'b3', to: 'a2' },
  { from: 'b2', to: 'S-1' },
  { from: 'a1', to: 'gone' },
];

type Point = readonly [number, number];
const points = (d: string): Point[] =>
  [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
const segments = (p: readonly Point[]) => p.slice(1).map((q, i) => [p[i]!, q] as const);
const inside = (s: readonly [Point, Point], b: LineBox) => {
  const [[x1, y1], [x2, y2]] = s;
  return (
    Math.max(x1, x2) > b.left + 0.5 &&
    Math.min(x1, x2) < b.right - 0.5 &&
    Math.max(y1, y2) > b.top + 0.5 &&
    Math.min(y1, y2) < b.bottom - 0.5
  );
};
const overlap = (a: readonly [Point, Point], b: readonly [Point, Point]) => {
  const [[ax1, ay1], [ax2, ay2]] = a;
  const [[bx1, by1], [bx2, by2]] = b;
  const run = (p1: number, p2: number, q1: number, q2: number) =>
    Math.min(Math.max(p1, p2), Math.max(q1, q2)) - Math.max(Math.min(p1, p2), Math.min(q1, q2));
  if (ax1 === ax2 && bx1 === bx2 && Math.abs(ax1 - bx1) < 0.5) return run(ay1, ay2, by1, by2) > 0.5;
  if (ay1 === ay2 && by1 === by2 && Math.abs(ay1 - by1) < 0.5) return run(ax1, ax2, bx1, bx2) > 0.5;
  return false;
};

/** F-033-T16: the path's first point is on the row's left or right edge and its first run goes straight out. */
const expectSide = (p: readonly Point[], row: LineBox, how: string) => {
  const [x, y] = p[0]!;
  const [nx, ny] = p[1]!;
  const left = Math.abs(x - row.left) < 0.5;
  const right = Math.abs(x - row.right) < 0.5;
  expect(left || right, `${how} at ${x},${y}, not a side of ${JSON.stringify(row)}`).toBe(true);
  expect(y).toBeGreaterThan(row.top);
  expect(y).toBeLessThan(row.bottom);
  expect(ny, `${how} sideways`).toBe(y);
  expect(left ? nx < x : nx > x, `${how} outwards`).toBe(true);
};

describe('routeLines (B-040)', () => {
  const paths = routeLines(links, cards, gutters, { left: -12, top: -12, right: 230, bottom: 200 });

  // B-120 (deliberate change, the owner of 𖣂 NERV 2026-12-23: the arrows go up): it ran from the card before down.
  it('starts each order line on the top edge of the later card and ends it on the bottom edge of the one before', () => {
    expect(paths.length).toBe(links.length);
    links.forEach((l, i) => {
      if (l.to === 'gone') return expect(paths[i]).toBeNull();
      if (l.kind !== 'queue') return;
      const p = points(paths[i]!);
      const from = cards.get(l.from)!;
      const to = cards.get(l.to)!;
      const [x1, y1] = p[0]!;
      const [x2, y2] = p.at(-1)!;
      expect(y1).toBe(to.top);
      expect(x1).toBeGreaterThan(to.left);
      expect(x1).toBeLessThan(to.right);
      expect(y2).toBe(from.bottom);
      expect(x2).toBeGreaterThan(from.left);
      expect(x2).toBeLessThan(from.right);
      // the last leg goes up to the card, so the arrowhead points at it
      expect(p.at(-2)![0]).toBe(x2);
      expect(p.at(-2)![1]).toBeGreaterThan(y2);
    });
  });

  it('leaves and enters every other line from the side of its card (F-033-T16)', () => {
    links.forEach((l, i) => {
      if (l.to === 'gone' || l.kind === 'queue') return;
      const p = points(paths[i]!);
      expectSide(p, cards.get(l.from)!, 'leaves');
      expectSide([...p].reverse(), cards.get(l.to)!, 'enters');
    });
  });

  it('runs straight lines in the gutters, never over a card', () => {
    for (const d of paths) {
      if (!d) continue;
      for (const s of segments(points(d))) {
        expect(s[0][0] === s[1][0] || s[0][1] === s[1][1]).toBe(true);
        for (const [id, b] of cards) expect(inside(s, b), `${d} crosses ${id}`).toBe(false);
      }
    }
  });

  it('spreads lines so no two share a path', () => {
    const drawn = paths.filter((d): d is string => d !== null).map((d) => segments(points(d)));
    drawn.forEach((a, i) =>
      drawn.slice(i + 1).forEach((b) => {
        for (const s of a) for (const t of b) expect(overlap(s, t)).toBe(false);
      }),
    );
  });
});

// B-049 (𖣂 NERV owner 2026-12-12, two River screenshots: lines over the batch cards and the pool's chips, over the
// column beside the river, in bundles at the batch rows): two queues of four stacked bands, the pool's chips below,
// the river's own box. Every segment stays in the gutters inside the river, and two lines are never closer than 2 px
// on a common run, so each reads as its own track.
describe('routeLines in a full river (B-049)', () => {
  const col = (q: number) => q * 252;
  const band = (q: number, row: number) => box(col(q), 24 + row * 128, 240, 120);
  const chip = (row: number, left = 0) => box(left, 560 + row * 28, 300, 24);
  const river = new Map<string, LineBox>([
    ...[0, 1, 2, 3].map((r) => [`a${r + 1}`, band(0, r)] as const),
    ...[0, 1, 2, 3].map((r) => [`b${r + 1}`, band(1, r)] as const),
    ['S-1', chip(0)],
    ['S-2', chip(1)],
    ['S-3', chip(2)],
    ['S-4', chip(3)],
    ['S-5', chip(4, 320)],
    // F-033-T16: a second chip on the first chip line, 4 px after S-1: one row with it
    ['S-6', chip(0, 304)],
  ]);
  /** F-033-T16: a pool label above the chips, and the pool's time axis down its left side. */
  const texts: LineBox[] = [box(8, 536, 120, 16), box(0, 530, 3, 180)];
  const bounds: LineBox = { left: 0, top: 0, right: 900, bottom: 720 };
  // F-033-T16: rail lanes every 4 px in the 12 px gaps beside the columns.
  const riverGutters = [-8, -4, 244, 248, 496, 500];
  const riverLinks: { from: string; to: string; kind?: string }[] = [
    { from: 'a1', to: 'a2', kind: 'queue' },
    { from: 'a2', to: 'a3', kind: 'queue' },
    { from: 'a3', to: 'a4', kind: 'queue' },
    { from: 'b1', to: 'b2', kind: 'queue' },
    { from: 'b2', to: 'b3', kind: 'queue' },
    { from: 'b3', to: 'b4', kind: 'queue' },
    { from: 'a1', to: 'b3' },
    { from: 'b1', to: 'a3' },
    { from: 'b2', to: 'a4' },
    { from: 'a1', to: 'a4' },
    { from: 'a2', to: 'S-1' },
    { from: 'b4', to: 'S-2' },
    { from: 'a4', to: 'S-3' },
    { from: 'b3', to: 'S-4' },
    { from: 'a1', to: 'S-4' },
    { from: 'b1', to: 'S-5' },
    { from: 'a3', to: 'S-5' },
    { from: 'b2', to: 'S-6' },
    { from: 'S-6', to: 'S-3' },
  ];
  const routed = routeLines(riverLinks, river, riverGutters, bounds, texts);
  const near = (a: readonly [Point, Point], b: readonly [Point, Point]) => {
    const [[ax1, ay1], [ax2, ay2]] = a;
    const [[bx1, by1], [bx2, by2]] = b;
    const run = (p1: number, p2: number, q1: number, q2: number) =>
      Math.min(Math.max(p1, p2), Math.max(q1, q2)) - Math.max(Math.min(p1, p2), Math.min(q1, q2));
    if (ax1 === ax2 && bx1 === bx2 && Math.abs(ax1 - bx1) < 2) return run(ay1, ay2, by1, by2) > 0.5;
    if (ay1 === ay2 && by1 === by2 && Math.abs(ay1 - by1) < 2) return run(ax1, ax2, bx1, bx2) > 0.5;
    return false;
  };

  it('draws every line, never over a band or a chip, in straight runs', () => {
    routed.forEach((d, i) => {
      expect(d, `${riverLinks[i]!.from}->${riverLinks[i]!.to}`).not.toBeNull();
      for (const s of segments(points(d!))) {
        expect(s[0][0] === s[1][0] || s[0][1] === s[1][1]).toBe(true);
        for (const [id, b] of river) expect(inside(s, b), `${d} crosses ${id}`).toBe(false);
      }
    });
  });

  it('never crosses a text or the time axis (F-033-T16)', () => {
    for (const d of routed)
      for (const s of segments(points(d!)))
        for (const t of texts)
          expect(inside(s, t), `${d} crosses ${JSON.stringify(t)}`).toBe(false);
  });

  it('ends every line but the order lines at a row edge from the side, a chip line as one row (F-033-T16)', () => {
    const row = (id: string) =>
      id === 'S-1' || id === 'S-6' ? { ...river.get('S-1')!, right: 604 } : river.get(id)!;
    riverLinks.forEach((l, i) => {
      if (l.kind === 'queue') return;
      const p = points(routed[i]!);
      expectSide(p, row(l.from), `${l.from}->${l.to} leaves`);
      expectSide([...p].reverse(), row(l.to), `${l.from}->${l.to} enters`);
    });
  });

  it('keeps every segment inside the river', () => {
    for (const d of routed)
      for (const [x, y] of points(d!)) {
        expect(x, d!).toBeGreaterThanOrEqual(bounds.left);
        expect(x, d!).toBeLessThanOrEqual(bounds.right);
        expect(y, d!).toBeGreaterThanOrEqual(bounds.top);
        expect(y, d!).toBeLessThanOrEqual(bounds.bottom);
      }
  });

  it('gives each line its own track: no two closer than 2 px on a common run', () => {
    const drawn = routed.map((d) => segments(points(d!)));
    drawn.forEach((a, i) =>
      drawn.slice(i + 1).forEach((b, j) => {
        for (const s of a)
          for (const t of b)
            expect(near(s, t), `${routed[i]} and ${routed[i + 1 + j]}`).toBe(false);
      }),
    );
  });
});

// B-053 (found by 𖣂 NERV:B-346): a river the live index's shape (8 bands, one folded pool group, about 1150
// milestone labels down a river 34 000 px tall, 44 lines) took about 28 s per route; it must stay interactive.
describe('routeLines on a large river (B-053)', () => {
  const band = (q: number, row: number) => box(q * 252, 24 + row * 128, 240, 120);
  const fold = box(320, 300, 300, 24);
  const river = new Map<string, LineBox>([
    ...[0, 1, 2, 3].flatMap((q) => [0, 1].map((r) => [`q${q}-${r}`, band(q, r)] as const)),
    // F-033-T15: a folded group's hidden chips take its head's box.
    ...Array.from({ length: 10 }, (_, i) => [`F-${i}`, fold] as const),
    ...Array.from(
      { length: 30 },
      (_, i) => [`S-${i}`, box(320 + (i % 3) * 112, 420 + i * 1100, 100, 24)] as const,
    ),
  ]);
  // About 1150 milestone labels of varied width down the pool's left side, and its time axis.
  const texts: LineBox[] = [
    ...Array.from({ length: 1150 }, (_, i) => box(12, 400 + i * 29, 60 + ((i * 37) % 140), 16)),
    box(0, 400, 6, 33_400),
  ];
  const bounds: LineBox = { left: 0, top: 0, right: 1100, bottom: 34_279 };
  const largeGutters = [-8, -4, 244, 248, 496, 500, 748, 752, 1000, 1004];
  const largeLinks: { from: string; to: string; kind?: string }[] = [
    ...[0, 1, 2, 3].map((q) => ({ from: `q${q}-0`, to: `q${q}-1`, kind: 'queue' })),
    ...Array.from({ length: 30 }, (_, i) => ({ from: `q${i % 4}-${i % 2}`, to: `S-${i}` })),
    ...Array.from({ length: 10 }, (_, i) => ({ from: `q${(i + 1) % 4}-${i % 2}`, to: `F-${i}` })),
  ];

  it('routes 44 lines past 1150 texts within a bounded time, every line drawn', () => {
    const start = performance.now();
    const routed = routeLines(largeLinks, river, largeGutters, bounds, texts);
    const took = performance.now() - start;
    expect(routed.every((d) => d !== null)).toBe(true);
    // 3 s: CI took 539 ms (run 49060765525) against 58 ms locally; before B-053 it took 13-16 s.
    expect(took).toBeLessThan(3000);
  });
});

// B-056 (found by 𖣂 NERV:F-181-T33): 0.32.0's river puts a full-width text (the pool's head) between the bands and
// the pool, so every line from a band to the pool must cross it: each route then cost more than any route without a
// crossing, and the search went over the whole grid for every line (NERV's River opened in about 400 ms, not 175 ms).
describe('routeLines past a full-width text (B-056)', () => {
  const band = (i: number) => box(i % 2 ? 336 : 56, 129 + i * 536, 240, 494);
  const chips = box(129, 4431, 243, 24);
  const river = new Map<string, LineBox>([
    ...Array.from({ length: 8 }, (_, i) => [`b${i}`, band(i)] as const),
    ...Array.from({ length: 16 }, (_, i) => [`S-${i}`, chips] as const),
  ]);
  const texts: LineBox[] = [
    box(0, 9, 186, 15),
    ...Array.from({ length: 8 }, (_, i) => box(19, 101 + i * 536, 66, 20)),
    // The pool's rows of words.
    ...Array.from({ length: 1150 }, (_, i) => box(129, 4459 + i * 28, 240 + ((i * 37) % 90), 24)),
  ];
  // The pool's head, across the river above its rows.
  const head = box(0, 4388, 1016, 26);
  const bounds: LineBox = { left: 0, top: 0, right: 1016, bottom: 36_750 };
  const wideGutters = [20, 24, 28, 32, 36, 40, 44, 48, 52, 300, 304, 308, 312, 316, 320, 324, 328];
  const wideLinks = [
    ...Array.from({ length: 7 }, (_, i) => ({ from: `b${i}`, to: `b${i + 1}`, kind: 'queue' })),
    ...Array.from({ length: 16 }, (_, i) => ({ from: `b${(i * 3) % 8}`, to: `S-${i}` })),
  ];
  /**
   * The cost of a routing: how often it reads the texts' edges. B-058: a count, not the wall clock, so a busy machine
   * cannot change the verdict; it tracks the search, since every run the search tries reads the texts near it.
   * Measured: with the B-056 estimate 1.16 times the reads without the head, without it (0.32.0's search) 2.69 times.
   */
  const cost = (obstacles: readonly LineBox[]) => {
    let reads = 0;
    const counted = obstacles.map(
      (o) => new Proxy(o, { get: (box, edge: keyof LineBox) => (reads++, box[edge]) }),
    );
    const routed = routeLines(wideLinks, river, wideGutters, bounds, counted);
    expect(routed.every((d) => d !== null)).toBe(true);
    return reads;
  };

  it('routes across the text about as fast as without it', () => {
    const without = cost(texts);
    const across = cost([...texts, head]);
    // 0.32.0: about 2.5 times as long (105 ms against 41); a route that must cross the text searches near its way.
    expect(across).toBeLessThan(1.5 * without);
  });

  // B-058: under a loaded machine the wall clock ran slow in one measure (59.9 ms against a 56.4 ms limit); the
  // verdict must come from the routing's own work, not from how busy the machine is.
  it('keeps its verdict when the machine slows down between the two measures', () => {
    const without = cost(texts);
    const real = performance.now.bind(performance);
    const slow = vi.spyOn(performance, 'now').mockImplementation(() => 3 * real());
    try {
      expect(cost([...texts, head])).toBeLessThan(1.5 * without);
    } finally {
      slow.mockRestore();
    }
  });
});

// F-033-T60 (the owner of 𖣂 NERV, 2026-12-23: "wouldnt be better all lines btwn dates and items").
describe('routeLines to the steps in no batch, with a lane (F-033-T60)', () => {
  const all = new Map<string, LineBox>([
    ['a1', box(0, 0)],
    ['b1', box(112, 0)],
    ['S-1', box(60, 100, 50, 20)],
    ['S-2', box(114, 100, 50, 20)],
    ['S-3', box(60, 140, 80, 20)],
    ['S-4', box(60, 180, 80, 20)],
  ]);
  const lane = {
    steps: new Set(['S-1', 'S-2', 'S-3', 'S-4']),
    trunks: [42, 38, 34],
    top: 80,
    above: 72,
    gaps: [{ left: 100, right: 112 }],
    tracks: [],
  };
  const route = (lines: readonly { from: string; to: string }[]) =>
    routeLines(
      lines,
      all,
      [-6, 106, 218],
      { left: -12, top: -12, right: 230, bottom: 220 },
      [],
      lane,
    ).map((d) => points(d!));

  it('runs from a step to the next rows on one trunk, out of its row and into theirs at the left', () => {
    const [near, far] = route([
      { from: 'S-2', to: 'S-3' },
      { from: 'S-2', to: 'S-4' },
    ]);
    // S-2 is second on its row: the line leaves the row, not the step.
    expect(near).toEqual([
      [60, 110],
      [42, 110],
      [42, 150],
      [57, 150],
    ]);
    expect(far!.at(-1)).toEqual([57, 190]);
    expect(far!.at(-2)![0]).toBe(42);
  });

  it('gives a row that lines leave and enter a place for each, and what a step needs a trunk of its own', () => {
    const [into, same, on] = route([
      { from: 'a1', to: 'S-1' },
      { from: 'S-1', to: 'S-2' },
      { from: 'S-1', to: 'S-4' },
    ]);
    expect(into!.at(-1)).toEqual([57, 106]);
    // On one row: out and in again.
    expect(same!.at(-1)).toEqual([57, 106]);
    expect(same![0]![1]).toBeGreaterThan(114);
    expect(into!.at(-2)![0]).not.toBe(on!.at(-2)![0]);
  });

  it("brings a batch's lines in over the lane, as one line until they split", () => {
    const [near, far] = route([
      { from: 'b1', to: 'S-3' },
      { from: 'b1', to: 'S-4' },
    ]);
    expectSide(near!, all.get('b1')!, 'leaves');
    expect(near!.slice(0, -2)).toEqual(far!.slice(0, -2));
    const across = near!.at(-3)![1];
    expect(across).toBeGreaterThan(72);
    expect(across).toBeLessThan(80);
    for (const s of [...segments(near!), ...segments(far!)])
      for (const [id, b] of all) expect(inside(s, b), id).toBe(false);
  });

  it('takes a step a batch waits for up the lane to the side of that batch', () => {
    const [up] = route([{ from: 'S-4', to: 'a1' }]);
    expect(up![0]).toEqual([60, 190]);
    expect(up![1]).toEqual([42, 190]);
    expectSide([...up!].reverse(), all.get('a1')!, 'enters');
  });

  // F-033-T61: it ran 1 px beside the next card, as if it started there.
  const spread = (width: number, tracks: readonly number[], from: readonly string[]) => {
    const wide = new Map(all);
    for (const [id, b] of [...all].slice(0, 2))
      wide.set(id, id === 'b1' ? { ...b, left: 100 + width, right: 200 + width, bottom: 40 } : b);
    return routeLines(
      from.map((id, i) => ({ from: id, to: `S-${i + 3}` })),
      wide,
      [100 + width / 2],
      { left: 0, top: -12, right: 230 + width, bottom: 220 },
      [],
      { ...lane, gaps: [{ left: 100, right: 100 + width }], tracks },
    ).map((d) => points(d!)[1]![0]);
  };

  it('runs a line down the middle of the gap, and two evenly around it (F-033-T61)', () => {
    expect(spread(12, [], ['b1'])).toEqual([106]);
    expect(spread(40, [], ['b1'])).toEqual([120]);
    const [a, b] = spread(40, [], ['a1', 'b1']);
    expect(a! + b!).toBe(240);
    expect(Math.abs(a! - b!)).toBeGreaterThanOrEqual(4);
  });

  it('keeps clear of a line that goes back through the same gap (F-033-T61)', () => {
    const [x] = spread(40, [120], ['b1']);
    expect(Math.abs(x! - 120)).toBeGreaterThanOrEqual(5);
    expect(x! - 100).toBeGreaterThanOrEqual(6);
    expect(140 - x!).toBeGreaterThanOrEqual(6);
  });

  // Review of #662: batches of different heights in two queues 12 px apart, as on a plan with start times. The bounds
  // leave no way but the gap.
  const uneven = (from: readonly string[], tracks: readonly number[] = []) => {
    const cards = new Map<string, LineBox>([
      ['a1', box(0, 0, 100, 60)],
      ['a2', box(0, 100, 100, 40)],
      ['a3', box(0, 160, 100, 30)],
      ['b1', box(112, 0, 100, 25)],
      ['b2', box(112, 68, 100, 60)],
      ['b3', box(112, 150, 100, 25)],
      ...[0, 1, 2, 3, 4, 5].map((i) => [`S-${i}`, box(60, 230 + 30 * i, 80, 20)] as const),
    ]);
    return routeLines(
      from.map((id, i) => ({ from: id, to: `S-${i}` })),
      cards,
      [104, 108],
      { left: 0, top: -12, right: 212, bottom: 420 },
      [],
      {
        steps: new Set([0, 1, 2, 3, 4, 5].map((i) => `S-${i}`)),
        trunks: [42, 38, 34],
        top: 215,
        above: 205,
        gaps: [{ left: 100, right: 112 }],
        tracks,
      },
    ).map((d) =>
      segments(points(d!))
        .filter(([p, q]) => p[0] === q[0] && p[0] > 100 && p[0] < 112)
        .map(([p]) => p[0]),
    );
  };

  it('runs down a narrow gap in one straight run past cards of different heights (F-033-T61)', () => {
    expect(uneven(['b1'])).toEqual([[106]]);
    expect(uneven(['b2'])).toEqual([[106]]);
  });

  it('keeps up to five lines in a narrow gap straight and at least 2 px apart (F-033-T61)', () => {
    for (const from of [
      ['a1', 'b1'],
      ['a1', 'b1', 'b2'],
      ['a1', 'a2', 'b1', 'b2'],
      ['a1', 'a2', 'a3', 'b1', 'b2'],
    ]) {
      const ways = uneven(from);
      for (const way of ways) expect(way, from.join()).toHaveLength(1);
      const xs = ways.map((w) => w[0]!).sort((a, b) => a - b);
      xs.slice(1).forEach((x, i) =>
        expect(x - xs[i]!, `${from.join()}: ${xs.join()}`).toBeGreaterThanOrEqual(2),
      );
    }
  });
});
