import { describe, expect, it } from 'vitest';
import {
  linePath,
  lineNodes,
  planReturns,
  routeReturns,
  type LinePoint,
  type RiverReturn,
} from './river-returns';

// F-033-T55 (picture and rules the owner approved 2026-12-22): the lines back from a lander or a train to a batch.
const at = (paths: readonly (readonly LinePoint[])[]) => lineNodes(paths).map((p) => p.join(' '));

describe('lineNodes: a dot where lines of one project join or split (owner, 2026-12-22)', () => {
  it('join: two lines meet a third end', () => {
    expect(
      at([
        [
          [0, 50],
          [0, 20],
          [30, 20],
          [30, 0],
        ],
        [
          [60, 50],
          [60, 20],
          [30, 20],
          [30, 0],
        ],
      ]),
    ).toEqual(['30 20']);
  });
  it('split: one line leaves and goes two ways', () => {
    expect(
      at([
        [
          [0, 0],
          [10, 0],
          [10, 40],
          [30, 40],
        ],
        [
          [0, 0],
          [10, 0],
          [10, 80],
          [30, 80],
        ],
      ]),
    ).toEqual(['10 40']);
  });
  it('none on a corner, a straight line, or where two lines only cross', () => {
    expect(
      at([
        [
          [0, 50],
          [0, 20],
          [30, 20],
        ],
      ]),
    ).toEqual([]);
    expect(
      at([
        [
          [0, 50],
          [0, 0],
        ],
      ]),
    ).toEqual([]);
    // Two projects' lines are asked for apart, so a crossing of theirs is never a node.
    const flat: LinePoint[] = [
      [-20, 20],
      [20, 20],
    ];
    const up: LinePoint[] = [
      [0, 40],
      [0, 0],
    ];
    expect([...at([flat]), ...at([up])]).toEqual([]);
  });
});

it('linePath rounds a corner, not a node', () => {
  const points: LinePoint[] = [
    [0, 0],
    [20, 0],
    [20, 30],
  ];
  expect(linePath(points, [])).toBe('M0 0L16 0Q20 0 20 4L20 30');
  expect(linePath(points, [[20, 0]])).toBe('M0 0L20 0L20 30');
});

describe('planReturns and routeReturns', () => {
  const fix = (what: string, from: string, to?: string): RiverReturn => ({
    kind: 'fix',
    what,
    from: { id: from, label: from },
    ...(to ? { to: { id: to, label: to } } : {}),
  });
  /** Four columns of 230 px, 26 px apart. */
  const cols = [0, 1, 2, 3].map((i) => ({ left: i * 256, right: i * 256 + 230 }));
  const board = new Map([
    ['red', 0],
    ['blue', 1],
    ['t1', 1],
  ]);
  const batches = new Map([
    ['a', 0],
    ['a2', 0],
    ['b', 1],
    ['c', 2],
    ['d', 3],
  ]);
  const box = (column: number, top: number) => ({ ...cols[column]!, top, bottom: top + 70 });
  const boxes = new Map([
    ['red', box(0, 100)],
    ['blue', box(1, 100)],
    ['t1', box(1, 20)],
    ['a', box(0, 300)],
    ['a2', box(0, 390)],
    ['b', box(1, 300)],
    ['c', box(2, 300)],
    ['d', box(3, 300)],
  ]);
  const route = (lines: readonly RiverReturn[], gap = cols) => {
    const plan = planReturns(lines, board, batches, gap.length, true);
    return { plan, routes: routeReturns(lines, plan, boxes, gap, 240) };
  };
  /** Every upright run stands in a gap; every level one in a gap or on a lane under the landers. */
  const clear = (points: readonly LinePoint[]) => {
    const inGap = (x: number) => cols.every((c) => x <= c.left || x >= c.right);
    points.slice(1).forEach(([x, y], i) => {
      const [px, py] = points[i]!;
      if (px === x) expect(inGap(x)).toBe(true);
      else if (Math.abs(px - x) > 26) expect(y >= 240 && y < 290).toBe(true);
      expect(px === x || py === y).toBe(true);
    });
  };

  it('goes straight down the shared gap when there is one, else over the lane above the now line', () => {
    const { plan, routes } = route([fix('#1', 't1', 'b'), fix('#2', 'red', 'c')]);
    expect(plan.lanes).toBe(1);
    routes.forEach((r) => clear(r!));
    expect(routes[0]!.length).toBe(4);
    expect(routes[1]!.length).toBe(6);
    // Out of the card's edge, into the batch's.
    expect(routes[0]![0]![0]).toBe(cols[1]!.right);
    expect(routes[0]!.at(-1)![0]).toBe(cols[1]!.right);
    expect(routes[1]!.at(-1)![0]).toBe(cols[2]!.left);
  });

  it('keeps two lines in one gap apart, with a straight run before each arrowhead', () => {
    const { routes } = route([fix('#1', 't1', 'b'), fix('#2', 'red', 'c')]);
    const x = (r: readonly LinePoint[]) => r.at(-2)![0];
    expect(Math.abs(x(routes[0]!) - x(routes[1]!))).toBeGreaterThanOrEqual(5);
    for (const r of routes) expect(Math.abs(r!.at(-1)![0] - x(r!))).toBeGreaterThanOrEqual(17);
  });

  it('keeps the arrowheads on both sides of one gap apart', () => {
    const { routes } = route([fix('#1', 't1', 'b'), fix('#2', 'red', 'c')]);
    const y = (r: readonly LinePoint[]) => r.at(-1)![1];
    expect(Math.abs(y(routes[0]!) - y(routes[1]!))).toBeGreaterThanOrEqual(16);
  });

  it('draws one PR that goes back to two batches as one line that splits', () => {
    const { plan, routes } = route([fix('#1', 'red', 'a'), fix('#1', 'red', 'a2')]);
    expect(plan.lanes).toBe(0);
    expect(at([routes[0]!, routes[1]!]).length).toBe(1);
  });

  it('draws nothing with nobody on it, a batch or card not drawn, no gap, or no room left in it', () => {
    const { routes } = route([fix('#1', 'red'), fix('#2', 'red', 'past'), fix('#3', 'gone', 'a')]);
    expect(routes).toEqual([null, null, null]);
    expect(route([fix('#1', 'red', 'a')], cols.slice(0, 1)).routes).toEqual([null]);
    const many = route(['#1', '#2', '#3', '#4', '#5', '#6'].map((w) => fix(w, 'blue', 'b'))).routes;
    expect(many.filter((r) => r).length).toBeGreaterThanOrEqual(2);
    expect(many).toContain(null);
  });

  it('takes a skipped step from its batch to the one that took it', () => {
    const carry: RiverReturn = {
      kind: 'carry',
      what: 'S-1',
      from: { id: 'a', label: 'A·1' },
      to: { id: 'a2', label: 'A·2' },
    };
    const { routes } = route([carry]);
    clear(routes[0]!);
    expect([routes[0]![0]![0], routes[0]!.at(-1)![0]]).toEqual([cols[0]!.right, cols[0]!.right]);
  });
});
