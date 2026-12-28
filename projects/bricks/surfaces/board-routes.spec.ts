import type { BoardItem, BoardLink, BoardSide } from '@voidbrain/bricks/contract';
import { boardRoutes, roundedPath, type RoutePoint } from './board-routes';

// F-054-T07: an invented map: 12 cards in four rows, 57 arrows.
const card = (id: string, x: number, y: number, w = 190, h = 62): BoardItem => ({
  id,
  kind: 'project',
  x,
  y,
  w,
  h,
  label: id,
});
const row = ['clay', 'kites', 'plans', 'garden', 'maps', 'caves'];
const all = ['screens', 'code', 'tests', ...row];
const items: BoardItem[] = [
  { id: 'shared', kind: 'group', x: 75, y: 192, w: 1870, h: 100, label: 'Shared' },
  card('rules', 880, 30, 260, 70),
  card('screens', 245, 215),
  card('code', 915, 215),
  card('tests', 1585, 215),
  ...row.map((id, n) => card(id, 95 + n * 300 + (n > 2 ? 140 : 0), 480)),
  card('hub', 810, 815, 400, 84),
  card('list', 1555, 815, 250, 84),
];
const link = (from: string, to: string, fromSide?: BoardSide, toSide?: BoardSide): BoardLink => ({
  id: `${from}-${to}-${fromSide ?? ''}`,
  from,
  to,
  ...(fromSide ? { fromSide } : {}),
  ...(toSide ? { toSide } : {}),
});
const links: BoardLink[] = [
  ...all.map((to) => link('rules', to)),
  link('rules', 'hub', 's', 'w'),
  link('rules', 'list', 's', 'e'),
  ...all.map((to) => link('hub', to)),
  link('hub', 'rules', 'n', 'e'),
  link('hub', 'list', 'n', 'n'),
  ...['kites', 'plans', 'garden', 'maps'].map((to) => link('hub', to, 'n', 's')),
  ...['clay', 'kites', 'plans', 'garden', 'maps', 'hub', 'list'].map((to) => link('screens', to)),
  ...['garden', 'hub'].map((to) => link('code', to)),
  ...['clay', 'kites', 'plans', 'garden', 'maps', 'hub'].map((to) => link('tests', to)),
  ...all.map((from) => link(from, 'list', 's', 'n')),
  link('rules', 'list', 'w', 'n'),
  link('hub', 'list'),
  link('list', 'hub'),
  link('clay', 'hub'),
  link('garden', 'hub'),
  link('kites', 'plans'),
  link('plans', 'kites'),
];

/** Each straight run of the routes: level or upright, where, and from where to where. */
function runs(routes: ReadonlyMap<string, readonly RoutePoint[]>) {
  return [...routes].flatMap(([id, points]) =>
    points.slice(1).map((q, i) => {
      const p = points[i]!;
      const upright = p.x === q.x;
      const [a, b] = upright ? [p.y, q.y] : [p.x, q.x];
      return {
        id,
        upright,
        straight: upright || p.y === q.y,
        at: upright ? p.x : p.y,
        from: Math.min(a, b),
        to: Math.max(a, b),
      };
    }),
  );
}
type Run = ReturnType<typeof runs>[number];
/** Two routes on top of each other, or side by side too close to tell apart. */
const onTop = (all: Run[]) =>
  all.flatMap((a) =>
    all
      .filter(
        (b) =>
          a.id < b.id &&
          a.upright === b.upright &&
          Math.abs(a.at - b.at) < 5 &&
          Math.min(a.to, b.to) >= Math.max(a.from, b.from),
      )
      .map((b) => `${a.id} on ${b.id}`),
  );
const through = (all: Run[], cards: readonly BoardItem[]) =>
  all.flatMap((r) =>
    cards
      .filter((i) => i.kind !== 'group')
      .filter((i) => {
        const [low, high, from, to] = r.upright
          ? [i.x, i.x + i.w, i.y, i.y + i.h]
          : [i.y, i.y + i.h, i.x, i.x + i.w];
        return low < r.at && r.at < high && Math.min(r.to, to) > Math.max(r.from, from);
      })
      .map((i) => `${r.id} through ${i.id}`),
  );

// B-084-T16: the largest maps take a fixed number of search steps, a second here and five under CI's coverage run.
describe('boardRoutes (F-054-T07)', { timeout: 30_000 }, () => {
  /** The map of 57 arrows, routed once for the tests that only read it. */
  let drawn: ReturnType<typeof boardRoutes> | undefined;
  const wholeMap = () => (drawn ??= boardRoutes(items, links));

  it('gives each of 57 arrows its own right-angle line: none on another, none through a card', () => {
    expect(new Set(links.map((l) => l.id)).size).toBe(57);
    const routes = wholeMap();
    expect(routes.size).toBe(57);
    const lines = runs(routes);
    expect(lines.filter((r) => !r.straight)).toEqual([]);
    expect(onTop(lines)).toEqual([]);
    expect(through(lines, items)).toEqual([]);
  });

  it.each([3, 5])('still routes the map with %i more projects, through no card', (more) => {
    const added = Array.from({ length: more }, (_, n) => card(`new${n}`, 2035 + n * 300, 480));
    const map = [...items, ...added];
    const some = [
      ...links,
      ...added.flatMap(({ id }) => [
        link('rules', id),
        link('hub', id),
        link('screens', id),
        link('tests', id),
        link(id, 'list', 's', 'n'),
      ]),
    ];
    const routes = boardRoutes(map, some);
    expect(routes.size).toBe(57 + 5 * more);
    const lines = runs(routes);
    expect(lines.filter((r) => !r.straight)).toEqual([]);
    expect(through(lines, map)).toEqual([]);
    expect(onTop(lines)).toEqual([]);
  });

  // F-054-T10: new cards in a second row 78 units under the last one, six to a row and 28 units between rows.
  it.each([
    [8, 80],
    [12, 40],
  ])(
    'routes the arrows of %i more projects in a tight second row, through no card',
    (more, least) => {
      const added = Array.from({ length: more }, (_, n) =>
        card(`new${n}`, 95 + (n % 6) * 300, 620 + Math.floor(n / 6) * 90),
      );
      const map = [...items, ...added];
      const some = [
        ...links,
        ...added.flatMap(({ id }) => [
          link('rules', id),
          link('hub', id),
          link('screens', id),
          link('tests', id),
          link(id, 'list', 's', 'n'),
        ]),
      ];
      const routes = boardRoutes(map, some);
      // An arrow with no room may be drawn straight, but the rest stay routed.
      expect(routes.size).toBeGreaterThanOrEqual(least);
      const lines = runs(routes);
      expect(lines.filter((r) => !r.straight)).toEqual([]);
      expect(through(lines, map)).toEqual([]);
      expect(onTop(lines)).toEqual([]);
    },
  );

  it.each([
    ['12 arrows on a 62-high side', 12, { w: 190, h: 62 }, 'e', 'w'],
    ['30 arrows on a 120-wide side', 30, { w: 120, h: 50 }, 's', 'n'],
  ] as const)('leaves only an overfull side straight: %s', (_, n, size, out, into) => {
    const far = Array.from({ length: n }, (_, i) =>
      out === 'e' ? card(`t${i}`, 700, i * 100) : card(`t${i}`, i * 160 - 900, 400, 120, 40),
    );
    const map = [
      card('top', 0, 0, size.w, size.h),
      ...far,
      card('x', 0, 1300),
      card('y', 300, 1500),
    ];
    const routes = boardRoutes(map, [
      ...far.map((t) => link('top', t.id, out, into)),
      link('x', 'y'),
      link('t0', 'x'),
    ]);
    expect([...routes.keys()].sort()).toEqual(['t0-x-', 'x-y-']);
    expect(through(runs(routes), map)).toEqual([]);
  });

  it('starts and ends on the sides asked for, each end on its own place', () => {
    const routes = wholeMap();
    const hub = items.find((i) => i.id === 'hub')!;
    const end = routes.get('rules-hub-s')!.at(-1)!;
    expect(end.x).toBe(hub.x);
    expect(end.y).toBeGreaterThan(hub.y);
    expect(end.y).toBeLessThan(hub.y + hub.h);
    const ends = [...routes.values()].flatMap((r) => [r[0]!, r.at(-1)!]);
    expect(new Set(ends.map((p) => `${p.x} ${p.y}`)).size).toBe(114);
  });

  it("orders a card's arrows by where they go, so a fan does not cross itself", () => {
    const fan = links.filter((l) => l.from === 'rules').slice(0, 9);
    const lines = runs(boardRoutes(items, fan));
    const crossings = lines.flatMap((a) =>
      lines.filter(
        (b) =>
          a.upright &&
          !b.upright &&
          a.id !== b.id &&
          b.from < a.at &&
          a.at < b.to &&
          a.from < b.at &&
          b.at < a.to,
      ),
    );
    expect(crossings).toEqual([]);
  });

  it('takes an arrow that skips two or more rows around the outside of them', () => {
    const lines = runs(wholeMap());
    // The cards of the two rows between the first and the last.
    const [left, right, top, bottom] = [95, 1925, 215, 542];
    const inside = (id: string) =>
      lines.some(
        (r) =>
          r.id === id &&
          r.upright &&
          left < r.at &&
          r.at < right &&
          Math.min(r.to, bottom) > Math.max(r.from, top),
      );
    expect(
      ['rules-hub-s', 'rules-list-s', 'rules-list-w', 'hub-rules-n'].filter((id) => inside(id)),
    ).toEqual([]);
    // One row between: straight through, as before.
    expect(inside('rules-clay-')).toBe(true);
  });

  it('keeps cards off the grid, side by side or on top of each other from breaking it', () => {
    const near = [card('a', 3, 7), card('b', 200, 11), card('c', 100, 40)];
    const routes = boardRoutes(near, [link('a', 'b'), link('b', 'c'), link('c', 'a')]);
    expect(routes.size).toBe(3);
    for (const r of runs(routes)) expect(r.straight).toBe(true);
  });

  it('reaches a frame far outside the cards, from edge to edge, through no card', () => {
    const cards = [card('a', 0, 0), card('b', 300, 0), card('c', 600, 0)];
    const frame: BoardItem = { ...card('f', 1500, -700, 300, 200), kind: 'group' };
    const low: BoardItem = { ...card('g', -900, 900, 300, 200), kind: 'group' };
    const map = [...cards, frame, low];
    const routes = boardRoutes(map, [
      link('a', 'f', 'e', 'w'),
      link('g', 'c', 'e', 's'),
      link('b', 'f'),
    ]);
    const lines = runs(routes);
    expect(lines.filter((r) => !r.straight)).toEqual([]);
    expect(through(lines, map)).toEqual([]);
    expect(onTop(lines)).toEqual([]);
    expect(routes.get('a-f-e')![0]!.x).toBe(190);
    expect(routes.get('a-f-e')!.at(-1)!.x).toBe(1500);
    expect(routes.get('g-c-e')![0]!.x).toBe(-600);
    expect(routes.get('g-c-e')!.at(-1)!.y).toBe(62);
  });

  it('keeps a crowded side at right angles and apart', () => {
    const many = (n: number) => {
      const far = Array.from({ length: n }, (_, i) => card(`t${i}`, i * 160 - 900, 400, 120, 40));
      const map = [card('top', 0, 0, 120, 50), ...far];
      return {
        map,
        routes: boardRoutes(
          map,
          far.map((t) => link('top', t.id, 's', 'n')),
        ),
      };
    };
    for (const n of [12, 18]) {
      const { map, routes } = many(n);
      expect(routes.size, `${n}`).toBe(n);
      const lines = runs(routes);
      expect(lines.filter((r) => !r.straight)).toEqual([]);
      expect(onTop(lines)).toEqual([]);
      expect(through(lines, map)).toEqual([]);
    }
  });

  it.each([0, 6, 12, 20])('joins cards %i units apart without a loop', (gap) => {
    const map = [card('a', 0, 0), card('b', 190 + gap, 20), card('c', 0, 62 + gap)];
    const routes = boardRoutes(map, [link('a', 'b'), link('b', 'a'), link('a', 'c')]);
    const lines = runs(routes);
    expect(lines.filter((r) => !r.straight)).toEqual([]);
    expect(through(lines, map)).toEqual([]);
    for (const p of routes.get('a-b-')!) {
      expect(p.x).toBeGreaterThanOrEqual(190);
      expect(p.x).toBeLessThanOrEqual(190 + gap);
    }
    for (const p of routes.get('a-c-')!) {
      expect(p.y).toBeGreaterThanOrEqual(62);
      expect(p.y).toBeLessThanOrEqual(62 + gap);
    }
  });

  it('gives up once a map has taken its search steps, so the page does not wait for it', () => {
    const grid = Array.from({ length: 60 }, (_, i) =>
      card(`n${i}`, (i % 10) * 240, Math.floor(i / 10) * 160),
    );
    const some = Array.from({ length: 400 }, (_, i) => ({
      id: `k${i}`,
      from: `n${i % 60}`,
      to: `n${(i * 7 + 13 + Math.floor(i / 60)) % 60}`,
    })).filter((l) => l.from !== l.to);
    // Counted steps, not seconds: this map needs far more than 20,000, on any machine.
    expect(boardRoutes(grid, some, 20_000).size).toBe(0);
    expect(boardRoutes(grid, some.slice(0, 1), 20_000).size).toBe(1);
  });

  it('routes nothing on a map too large to do quickly', () => {
    const far = [card('a', 0, 0), card('b', 90000, 90000)];
    expect(boardRoutes(far, [link('a', 'b')]).size).toBe(0);
  });
});

describe('roundedPath (F-054-T07)', () => {
  it('rounds each corner, less when a run is short', () => {
    const at = (x: number, y: number) => ({ x, y });
    expect(roundedPath([at(0, 0), at(0, 40), at(30, 40)])).toBe('M0 0L0 34Q0 40 6 40L30 40');
    expect(roundedPath([at(0, 0), at(0, 4), at(30, 4)])).toBe('M0 0L0 2Q0 4 2 4L30 4');
  });
});
