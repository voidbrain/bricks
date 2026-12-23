/** A card's box in the river's own coordinates. */
export interface LineBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

type Point = readonly [number, number];
type Seg = readonly [Point, Point];

/** Distances of the tracks from a card's edge, in the gaps beside and between cards. */
const TRACKS = [1, 3, 5, 7];
/** Room kept around a card: a run closer than this to it counts as over it. */
const MARGIN = 1;
/** Two parallel runs closer than this share a path. */
const APART = 2;
/** Cards on one line with at most this much between them (pool chips) form one row. */
const ROW = 8;
/** Cost of one bend, so a shorter route with fewer turns wins. */
const BEND = 8;
const OVER = 1e6;
/** B-053: the height of the bands `Near` sorts cards and texts into. */
const BAND = 64;
const SHARED = 1e3;
/** Moves on the grid: right, left, down, up. */
const MOVES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
const RIGHT = 0;
const LEFT = 1;
const DOWN = 2;

/** F-033-T60: how far before a pool row a line ends, so its arrowhead's tip touches the row. */
const TIP = 3;
/** F-033-T61: the room a line keeps from a card it passes, where there is as much. */
const CLEAR = 6;
/** What each px closer than `CLEAR` costs along a level run: less than a bend, so it only chooses between straight ways. */
const TIGHT = 0.01;
/**
 * The room beside the cards and between the lines in a gap, best first: the first that fits all of them counts. Two
 * lines are never closer than `APART`.
 */
const PLACES = [
  [6, 8],
  [6, 7],
  [6, 6],
  [6, 5],
  [6, 4],
  [5, 4],
  [4, 4],
  [3, 3],
  [2, 2.5],
  [2, 2],
  [1, 2],
] as const;

/** F-033-T60: the lane between the time axis of the steps in no batch and their rows. */
export interface PoolLane {
  /** The steps in no batch, by id. */
  readonly steps: ReadonlySet<string>;
  /** The x of each trunk, the nearest to the rows first. */
  readonly trunks: readonly number[];
  /** The lane's upper end, and the bottom of what stands above it: a batch's line comes in between them. */
  readonly top: number;
  readonly above: number;
  /** F-033-T61: the gaps between the columns, and the x of the other lines that run down them. */
  readonly gaps: readonly { readonly left: number; readonly right: number }[];
  readonly tracks: readonly number[];
}

/** One end of a line: its point and the move it leaves (a start) or arrives (an end) with. */
interface End {
  readonly at: Point;
  readonly dir: number;
}

/**
 * B-040, B-049, F-033-T16: routes each line from the card it starts on (`from`, what is needed) to the card it ends
 * on (`to`), in straight runs on a grid of tracks: the `gutters` (the x of each rail lane beside the columns), beside
 * every row of cards and in the gaps between rows (B-053: not beside texts), never over a card (`boxes`: every card
 * drawn, by id), a text or the time axis (`obstacles`), and never outside `bounds` (the river's own box). Cards on one
 * line less than 8 px apart (pool chips) form one row. An order line (`kind: 'queue'`, `to` follows `from` in its queue) points up
 * (B-120): from the top edge of the later card to the bottom edge of the one before; every other line leaves its row at the left or right edge and
 * enters the target's row from the side, ending at the row's edge. Lines on one row's sides, or one card's edge, get
 * their own points along it; a run over a card or along a line already drawn (closer than 2 px) loses to any route
 * that has none. F-033-T60: a line to or from a step in no batch runs in the `lane` beside those rows: it leaves and
 * enters them at the left, and the lines of one card share a trunk. Returns the SVG path of each line in order, or null when one of its cards is not drawn.
 */
export function routeLines(
  lines: readonly { readonly from: string; readonly to: string; readonly kind?: string }[],
  boxes: ReadonlyMap<string, LineBox>,
  gutters: readonly number[],
  bounds: LineBox,
  obstacles: readonly LineBox[] = [],
  lane: PoolLane | null = null,
): (string | null)[] {
  const rows = rowsOf(boxes);
  const drawn = lines.filter((l) => boxes.has(l.from) && boxes.has(l.to));
  const order = (l: (typeof lines)[number]) => l.kind === 'queue';
  const laned = drawn.filter(
    (l) => lane && !order(l) && (lane.steps.has(l.from) || lane.steps.has(l.to)),
  );
  const ways = lane ? laneWays(laned, rows, lane) : new Map<unknown, LaneWay>();
  /** The lines of one batch that share a trunk are one line up to it: the first stands for them. */
  const first = new Map<string, (typeof lines)[number]>();
  for (const l of laned) {
    const { gate } = ways.get(l)!;
    if (gate && !first.has(gate)) first.set(gate, l);
  }
  const single = drawn.filter(
    (l) => !order(l) && (!ways.has(l) || first.get(ways.get(l)!.gate!) === l),
  );
  const centre = (id: string) => (boxes.get(id)!.left + boxes.get(id)!.right) / 2;
  const middle = (id: string) => (rows.get(id)!.top + rows.get(id)!.bottom) / 2;
  /** An order line's place among those on one card's edge, ordered by the far card's centre. */
  const slot = (l: (typeof lines)[number], end: 'from' | 'to') => {
    const far = end === 'from' ? 'to' : 'from';
    const same = drawn
      .filter((o) => order(o) && o[end] === l[end])
      .sort((a, b) => centre(a[far]) - centre(b[far]));
    return (same.indexOf(l) + 1) / (same.length + 1);
  };
  /** A side line's place among those on one row's sides, ordered by the far row's middle. */
  const side = (l: (typeof lines)[number], end: 'from' | 'to') => {
    const row = rows.get(l[end])!;
    const far = (o: (typeof lines)[number]) => middle(rows.get(o.from) === row ? o.to : o.from);
    const same = single
      .filter((o) => rows.get(o.from) === row || rows.get(o.to) === row)
      .sort((a, b) => far(a) - far(b));
    return (same.indexOf(l) + 1) / (same.length + 1);
  };
  const rowBoxes = [...new Set(rows.values())];
  const cards = [...rowBoxes, ...obstacles];
  const inX = (x: number) => x > bounds.left && x < bounds.right;
  const inY = (y: number) => y > bounds.top && y < bounds.bottom;
  // B-053: tracks beside the rows only: a track beside each of a thousand texts made a tall river's grid too big to
  // search; the texts stay obstacles.
  const xs = [
    ...gutters,
    ...rowBoxes.flatMap((c) => TRACKS.flatMap((d) => [c.left - d, c.right + d])),
  ].filter(inX);
  const ys = [
    ...rowBoxes.flatMap((c) => TRACKS.flatMap((d) => [c.top - d, c.bottom + d])),
    // Across to the lane, over its upper end.
    ...(first.size
      ? [1, 2, 3, 4, 5, 6, 7].map((d) => lane!.above + d).filter((y) => y < lane!.top)
      : []),
  ].filter(inY);
  let done = new Drawn();
  const near = new Near(cards, rowBoxes.length);
  const path = (points: readonly Point[]) =>
    'M ' + points.map(([x, y]) => `${round(x)} ${round(y)}`).join(' L ');
  /** From a batch's side to the lane's upper end, once for the lines that share it. */
  const toLane = new Map<string, Point[]>();
  for (const [gate, l] of first) {
    const { x } = ways.get(l)!;
    const end = lane!.steps.has(l.to) ? 'from' : 'to';
    const row = rows.get(l[end])!;
    const y = row.top + (row.bottom - row.top) * side(l, end);
    const at: Point = [x, lane!.top];
    const starts: End[] = [
      { at: [row.left, y], dir: LEFT },
      { at: [row.right, y], dir: RIGHT },
    ];
    const none = { left: x, right: x, top: lane!.top, bottom: lane!.top };
    const points = shortest(starts, [{ at, dir: DOWN }], row, none, xs, ys, near, done);
    for (const s of segments(points)) done.add(s);
    toLane.set(gate, points);
  }
  if (lane && toLane.size) {
    for (const gap of lane.gaps) toMiddle(toLane, gap, lane.tracks, near);
    // The lines after these keep clear of them where they stand now.
    done = new Drawn();
    for (const points of toLane.values()) for (const s of segments(points)) done.add(s);
  }

  return lines.map((l) => {
    const a = boxes.get(l.from);
    const b = boxes.get(l.to);
    if (!a || !b) return null;
    const way = ways.get(l);
    if (way) {
      const { x, leave, enter, gate } = way;
      const into: Point[] = enter ? [[x, enter[1]], enter] : [];
      const out: Point[] = leave ? [leave, [x, leave[1]]] : [];
      if (!gate) return path([...out, ...into]);
      // The lane's upper end is no corner: the line runs straight on.
      const come = toLane.get(gate)!.slice(0, -1);
      if (!come.length) return null;
      return path(enter ? [...come, ...into] : [...out, ...come.reverse()]);
    }
    const ra = rows.get(l.from)!;
    const rb = rows.get(l.to)!;
    let starts: End[];
    let ends: End[];
    if (order(l)) {
      starts = [{ at: [a.left + (a.right - a.left) * slot(l, 'from'), a.bottom], dir: DOWN }];
      ends = [{ at: [b.left + (b.right - b.left) * slot(l, 'to'), b.top], dir: DOWN }];
    } else {
      const ya = ra.top + (ra.bottom - ra.top) * side(l, 'from');
      const yb = rb.top + (rb.bottom - rb.top) * side(l, 'to');
      starts = [
        { at: [ra.left, ya], dir: LEFT },
        { at: [ra.right, ya], dir: RIGHT },
      ];
      ends = [
        { at: [rb.left, yb], dir: RIGHT },
        { at: [rb.right, yb], dir: LEFT },
      ];
    }
    const points = shortest(starts, ends, ra, rb, xs, ys, near, done);
    if (!points.length) return null;
    for (const s of segments(points)) done.add(s);
    if (order(l)) points.reverse();
    return path(points);
  });
}

/** A line in the lane: its trunk, its ends at a row of steps, and the way in it shares with others, from a batch. */
interface LaneWay {
  readonly x: number;
  readonly leave: Point | null;
  readonly enter: Point | null;
  readonly gate: string | null;
}

/**
 * F-033-T60: the lines of one card share a trunk, those to it another. Two trunks side by side have their own x while
 * there is one. A row that lines leave and enter has a place for each.
 */
function laneWays<L extends { readonly from: string; readonly to: string }>(
  lines: readonly L[],
  rows: ReadonlyMap<string, LineBox>,
  { steps, trunks, top }: PoolLane,
): Map<L, LaneWay> {
  const ends = { from: new Set<LineBox>(), to: new Set<LineBox>() };
  const count = new Map<string, number>();
  for (const l of lines)
    for (const end of ['from', 'to'] as const) {
      const key = `${end} ${l[end]}`;
      count.set(key, (count.get(key) ?? 0) + 1);
      if (steps.has(l[end])) ends[end].add(rows.get(l[end])!);
    }
  const point = (id: string, end: 'from' | 'to'): Point | null => {
    if (!steps.has(id)) return null;
    const row = rows.get(id)!;
    const both = ends.from.has(row) && ends.to.has(row);
    const at = both ? (end === 'to' ? 0.3 : 0.78) : 0.5;
    return [row.left - (end === 'to' ? TIP : 0), row.top + (row.bottom - row.top) * at];
  };
  const groups = new Map<string, L[]>();
  for (const l of lines) {
    const [from, to] = [`from ${l.from}`, `to ${l.to}`];
    const key = count.get(from)! >= count.get(to)! ? from : to;
    groups.set(key, [...(groups.get(key) ?? []), l]);
  }
  const taken: { x: number; low: number; high: number }[] = [];
  const out = new Map<L, LaneWay>();
  for (const [key, group] of groups) {
    const reach = group.flatMap((l) =>
      [point(l.from, 'from'), point(l.to, 'to')].map((p) => p?.[1] ?? top),
    );
    const [low, high] = [Math.min(...reach), Math.max(...reach)];
    const x =
      trunks.find((t) => !taken.some((o) => o.x === t && o.low <= high && low <= o.high)) ??
      trunks[taken.length % trunks.length]!;
    taken.push({ x, low, high });
    for (const l of group) {
      const [leave, enter] = [point(l.from, 'from'), point(l.to, 'to')];
      const batch = leave ? (enter ? null : `to ${l.to}`) : `from ${l.from}`;
      out.set(l, { x, leave, enter, gate: batch && `${key} ${batch}` });
    }
  }
  return out;
}

/**
 * F-033-T61: moves the lines that run down one gap to its middle, several spread evenly around it, each clear of the
 * other lines there (`tracks`). A line has one x all the way down the gap, past cards of any height. All of them move,
 * or none: where there is no room for all, or a text stands in the way, they stay as they were routed.
 */
function toMiddle(
  lines: Map<string, Point[]>,
  { left, right }: { readonly left: number; readonly right: number },
  tracks: readonly number[],
  near: Near,
): void {
  const inside = (x: number) => x > left && x < right;
  const ways = [...lines].flatMap(([key, points]) => {
    // Its corners in the gap. Neither the first point, on a card, nor the last, in the lane, moves.
    const at = points.flatMap(([x], i) => (i && i + 2 < points.length && inside(x) ? [i] : []));
    const upright = at.filter((i) => points[i + 1]![0] === points[i]![0]);
    if (!upright.length) return [];
    const from = at[0]!;
    const to = upright.at(-1)! + 1;
    // It leaves the gap and comes back: not one run.
    if (to - from !== at.length - (at.includes(to) ? 1 : 0)) return [];
    const mean = upright.reduce((sum, i) => sum + points[i]![0], 0) / upright.length;
    return [{ key, points, from, to, mean }];
  });
  if (!ways.length) return;
  ways.sort((a, b) => a.mean - b.mean);
  const free = (xs: readonly number[]) =>
    xs.every((x, n) => {
      const { points, from, to } = ways[n]!;
      const [top, bottom] = [points[from]![1], points[to]![1]];
      return !near.meets({ left: x, right: x, top, bottom });
    });
  for (const [edge, apart] of PLACES) {
    const half = ((ways.length - 1) * apart) / 2;
    const slack = (right - left) / 2 - edge - half;
    // From the middle to either side, a px at a time.
    for (let n = 0; Math.ceil(n / 2) <= slack; n++) {
      const middle = (left + right) / 2 + (n % 2 ? 1 : -1) * Math.ceil(n / 2);
      const xs = ways.map((_, k) => middle - half + k * apart);
      // A line that goes back has a ring and an arrowhead: as clear of it as of a card.
      const clear = Math.max(edge, 3);
      if (!xs.every((x) => tracks.every((t) => Math.abs(t - x) >= clear)) || !free(xs)) continue;
      ways.forEach(({ key, points, from, to }, k) => {
        const x = xs[k]!;
        lines.set(key, [
          ...points.slice(0, from),
          [x, points[from]![1]],
          [x, points[to]![1]],
          ...points.slice(to + 1),
        ]);
      });
      return;
    }
  }
}

/** F-033-T16: each card's row, one shared box for the cards on one line with at most `ROW` px between them. */
function rowsOf(boxes: ReadonlyMap<string, LineBox>): Map<string, LineBox> {
  // B-056: each box once: a folded group's hidden chips share its head's box (NERV: 640 chips, one box).
  const list = [...new Set(boxes.values())];
  const group = list.map((_, i) => i);
  const root = (i: number): number => (group[i] === i ? i : (group[i] = root(group[i]!)));
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]!;
      const b = list[j]!;
      const level = a.top < b.bottom && b.top < a.bottom;
      const near = Math.max(a.left, b.left) - Math.min(a.right, b.right) <= ROW;
      if (level && near) group[root(j)] = root(i);
    }
  const union = new Map<number, LineBox>();
  list.forEach((b, i) => {
    const u = union.get(root(i));
    union.set(
      root(i),
      u
        ? {
            left: Math.min(u.left, b.left),
            top: Math.min(u.top, b.top),
            right: Math.max(u.right, b.right),
            bottom: Math.max(u.bottom, b.bottom),
          }
        : b,
    );
  });
  const at = new Map(list.map((b, i) => [b, i]));
  return new Map([...boxes].map(([id, b]) => [id, union.get(root(at.get(b)!))!]));
}

/** Dijkstra on the grid of tracks, leaving by one of `starts` and arriving at one of `ends` with its move. */
function shortest(
  starts: readonly End[],
  ends: readonly End[],
  a: LineBox,
  b: LineBox,
  xs: readonly number[],
  ys: readonly number[],
  near: Near,
  done: Drawn,
): Point[] {
  const gx = unique([...xs, ...starts.map((s) => s.at[0]), ...ends.map((e) => e.at[0])]);
  const gy = unique([...ys, ...starts.map((s) => s.at[1]), ...ends.map((e) => e.at[1])]);
  const W = gx.length;
  const H = gy.length;
  const key = (i: number, j: number, d: number) => (j * W + i) * 4 + d;
  const cost = new Float64Array(W * H * 4).fill(Infinity);
  const from = new Int32Array(W * H * 4).fill(-1);
  const goals = ends.map((e) => key(gx.indexOf(e.at[0]), gy.indexOf(e.at[1]), e.dir));
  /** Each run's cost but its bend, once per run: index (j * W + i) * 4 + move. */
  const runs = new Float64Array(W * H * 4).fill(-1);
  // B-056: a card or text across the whole grid (the pool's head) between a point and an end is crossed by every
  // route between them: the estimate counts it, so a route that must cross it searches only near its way.
  const walls = near.across(gx[0]! - MARGIN, gx[W - 1]! + MARGIN).filter((c) => c !== a && c !== b);
  const crossed = ends.map((e) =>
    gy.map((y) =>
      walls.reduce(
        (n, c) =>
          n +
          Number(
            Math.max(y, e.at[1]) >= c.bottom + MARGIN && Math.min(y, e.at[1]) <= c.top - MARGIN,
          ),
        0,
      ),
    ),
  );
  /** A* estimate, once per point: no route is shorter than the straight distance to the nearest end and the walls on its way. */
  const estimates = new Float64Array(W * H).fill(-1);
  const left = (i: number, j: number) => {
    const n = j * W + i;
    if (estimates[n]! < 0)
      estimates[n] = Math.min(
        ...ends.map(
          (e, m) =>
            Math.abs(gx[i]! - e.at[0]) + Math.abs(gy[j]! - e.at[1]) + OVER * crossed[m]![j]!,
        ),
      );
    return estimates[n]!;
  };
  const heap = new Heap(W * H * 4);
  const first: number[] = [];
  for (const s of starts) {
    const i = gx.indexOf(s.at[0]);
    const j = gy.indexOf(s.at[1]);
    const k = key(i, j, s.dir);
    first.push(k);
    cost[k] = 0;
    heap.push(left(i, j), k, left(i, j));
  }
  let goal = -1;
  while (heap.size) {
    const k = heap.pop();
    const c = cost[k]!;
    const d = k % 4;
    const n = (k - d) / 4;
    const i = n % W;
    const j = (n - i) / W;
    if (heap.seen(k)) continue;
    if (goals.includes(k)) {
      goal = k;
      break;
    }
    const leaving = first.includes(k);
    for (let m = 0; m < 4; m++) {
      if (leaving ? m !== d : (m ^ 1) === d) continue;
      const ni = i + MOVES[m]![0];
      const nj = j + MOVES[m]![1];
      if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const r = n * 4 + m;
      if (runs[r]! < 0) {
        const p: Point = [gx[i]!, gy[j]!];
        const q: Point = [gx[ni]!, gy[nj]!];
        runs[r] =
          Math.abs(q[0] - p[0]) +
          Math.abs(q[1] - p[1]) +
          over(p, q, starts, ends, a, b, near) +
          SHARED * done.shared([p, q]);
      }
      const step = runs[r]! + (m !== d ? BEND : 0);
      const nk = key(ni, nj, m);
      if (c + step < cost[nk]!) {
        cost[nk] = c + step;
        from[nk] = k;
        heap.push(c + step + left(ni, nj), nk, left(ni, nj));
      }
    }
  }
  const path: Point[] = [];
  for (let k = goal; k >= 0; k = from[k]!) {
    const n = (k - (k % 4)) / 4;
    path.unshift([gx[n % W]!, gy[Math.floor(n / W)]!]);
  }
  // Keep the corners only.
  return path.filter((p, i, all) => {
    const o = all[i - 1];
    const r = all[i + 1];
    if (!o || !r) return true;
    return !((o[0] === p[0] && p[0] === r[0]) || (o[1] === p[1] && p[1] === r[1]));
  });
}

/** True when the run from `p` to `q` goes from `p` straight along move `dir`. */
function along(p: Point, q: Point, dir: number): boolean {
  const [dx, dy] = MOVES[dir]!;
  return dx ? q[1] === p[1] && (q[0] - p[0]) * dx > 0 : q[0] === p[0] && (q[1] - p[1]) * dy > 0;
}

/**
 * What a run costs for the cards it enters, its own rows excepted where it leaves a start or reaches an end with its
 * move, and a little for running closer than `CLEAR` over or under one (F-033-T61).
 */
function over(
  p: Point,
  q: Point,
  starts: readonly End[],
  ends: readonly End[],
  a: LineBox,
  b: LineBox,
  near: Near,
): number {
  const same = (s: Point, t: Point) => s[0] === t[0] && s[1] === t[1];
  const leaves = starts.some(
    (s) => (same(p, s.at) && along(p, q, s.dir)) || (same(q, s.at) && along(q, p, s.dir)),
  );
  const reaches = ends.some(
    (e) => (same(q, e.at) && along(p, q, e.dir)) || (same(p, e.at) && along(q, p, e.dir)),
  );
  const top = Math.min(p[1], q[1]);
  const bottom = Math.max(p[1], q[1]);
  let hits = 0;
  let tight = 0;
  const [left, right] = [Math.min(p[0], q[0]), Math.max(p[0], q[0])];
  const level = p[1] === q[1];
  for (const c of near.within(top - CLEAR, bottom + CLEAR)) {
    if ((c === a && leaves) || (c === b && reaches)) continue;
    if (
      right > c.left - MARGIN &&
      left < c.right + MARGIN &&
      bottom > c.top - MARGIN &&
      top < c.bottom + MARGIN
    )
      hits++;
    // Under or over a card, not beside one: down a gap a line gets its place afterwards (`toMiddle`).
    else if (level && near.isCard(c) && c.left < right && c.right > left)
      tight = Math.max(tight, CLEAR - Math.max(c.top - bottom, top - c.bottom));
  }
  return OVER * hits + TIGHT * tight * (right - left);
}

/** B-053: the cards and texts by the bands of rows they cover, to test a run only against those near it. */
class Near {
  private readonly bands = new Map<number, number[]>();
  private readonly cards: readonly LineBox[];
  private readonly marks: number[];
  private mark = 0;
  private readonly rows: ReadonlySet<LineBox>;
  /** `rows`: how many of `cards`, from the first, are cards; the rest are texts. */
  constructor(cards: readonly LineBox[], rows: number) {
    this.cards = cards;
    this.rows = new Set(cards.slice(0, rows));
    this.marks = cards.map(() => 0);
    cards.forEach((c, i) => {
      for (let n = band(c.top - MARGIN); n <= band(c.bottom + MARGIN); n++)
        if (this.bands.has(n)) this.bands.get(n)!.push(i);
        else this.bands.set(n, [i]);
    });
  }
  isCard(c: LineBox): boolean {
    return this.rows.has(c);
  }
  /** A card or text stands where `b` is. */
  meets(b: LineBox): boolean {
    const [top, bottom] = [Math.min(b.top, b.bottom), Math.max(b.top, b.bottom)];
    return this.within(top, bottom).some(
      (c) =>
        c.left < b.right + MARGIN && c.right > b.left - MARGIN && c.top < bottom && c.bottom > top,
    );
  }
  /** B-056: each card or text that reaches from `left` to `right`. */
  across(left: number, right: number): LineBox[] {
    return this.cards.filter((c) => c.left < left && c.right > right);
  }
  /** Each card or text, once, whose bands meet the rows from `top` to `bottom`. */
  within(top: number, bottom: number): LineBox[] {
    const found: LineBox[] = [];
    this.mark++;
    for (let n = band(top); n <= band(bottom); n++)
      for (const i of this.bands.get(n) ?? [])
        if (this.marks[i] !== this.mark) {
          this.marks[i] = this.mark;
          found.push(this.cards[i]!);
        }
    return found;
  }
}

/** B-053: the band of rows a y falls in. */
function band(y: number): number {
  return Math.floor(y / BAND);
}

/** The runs already drawn, by their rounded x (upright runs) or y (level runs), to find the near ones fast. */
class Drawn {
  private readonly upright = new Map<number, Seg[]>();
  private readonly level = new Map<number, Seg[]>();
  add(s: Seg): void {
    const [map, at] = s[0][0] === s[1][0] ? [this.upright, s[0][0]] : [this.level, s[0][1]];
    const key = Math.round(at);
    map.set(key, [...(map.get(key) ?? []), s]);
  }
  /** How long a run lies closer than `APART` along runs already drawn. */
  shared([p, q]: Seg): number {
    const upright = p[0] === q[0];
    const at = upright ? p[0] : p[1];
    const map = upright ? this.upright : this.level;
    const axis = upright ? 1 : 0;
    let length = 0;
    for (let key = Math.round(at) - APART; key <= Math.round(at) + APART; key++)
      for (const [r, u] of map.get(key) ?? [])
        if (Math.abs((upright ? r[0] : r[1]) - at) < APART)
          length += run(p[axis], q[axis], r[axis], u[axis]);
    return length;
  }
}

function run(p: number, q: number, r: number, u: number): number {
  return Math.max(
    0,
    Math.min(Math.max(p, q), Math.max(r, u)) - Math.max(Math.min(p, q), Math.min(r, u)),
  );
}

function segments(points: readonly Point[]): Seg[] {
  return points
    .slice(1)
    .map((q, i) => [points[i]!, q] as const)
    .filter(([p, q]) => p[0] !== q[0] || p[1] !== q[1]);
}

function unique(values: readonly number[]): number[] {
  return [...new Set(values)].sort((p, q) => p - q);
}

function round(n: number): number {
  return Math.round(n * 2) / 2;
}

/** A binary min-heap of (cost, state) that also knows which states it already settled. */
class Heap {
  // B-056: the costs, states and estimates in typed arrays, not an array of tuples.
  private costs = new Float64Array(1024);
  private states = new Int32Array(1024);
  private rests = new Float64Array(1024);
  private count = 0;
  private readonly settled: Uint8Array;
  /** `states` is how many states there are: a flag each. */
  constructor(states: number) {
    this.settled = new Uint8Array(states);
  }
  /** True when `state` was settled before; settles it otherwise. */
  seen(state: number): boolean {
    if (this.settled[state]) return true;
    this.settled[state] = 1;
    return false;
  }
  get size(): number {
    return this.count;
  }
  push(cost: number, state: number, rest: number): void {
    if (this.count === this.costs.length) this.grow();
    let i = this.count++;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (!this.before(cost, rest, up)) break;
      this.move(up, i);
      i = up;
    }
    this.costs[i] = cost;
    this.states[i] = state;
    this.rests[i] = rest;
  }
  /** The state of the lowest cost, taken off the heap. */
  pop(): number {
    const top = this.states[0]!;
    const last = --this.count;
    if (last) {
      const cost = this.costs[last]!;
      const state = this.states[last]!;
      const rest = this.rests[last]!;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = -1;
        if (l < last && this.under(l, cost, rest)) m = l;
        if (
          r < last &&
          (m < 0 ? this.under(r, cost, rest) : this.under(r, this.costs[m]!, this.rests[m]!))
        )
          m = r;
        if (m < 0) break;
        this.move(m, i);
        i = m;
      }
      this.costs[i] = cost;
      this.states[i] = state;
      this.rests[i] = rest;
    }
    return top;
  }
  /** B-053: the lower cost first; at equal cost the state nearer its end, so a route runs on rather than widening. */
  private before(cost: number, rest: number, at: number): boolean {
    return cost < this.costs[at]! || (cost === this.costs[at]! && rest < this.rests[at]!);
  }
  /** True when the item at `at` comes before (`cost`, `rest`). */
  private under(at: number, cost: number, rest: number): boolean {
    return this.costs[at]! < cost || (this.costs[at]! === cost && this.rests[at]! < rest);
  }
  private move(from: number, to: number): void {
    this.costs[to] = this.costs[from]!;
    this.states[to] = this.states[from]!;
    this.rests[to] = this.rests[from]!;
  }
  private grow(): void {
    const costs = new Float64Array(this.costs.length * 2);
    const states = new Int32Array(this.costs.length * 2);
    const rests = new Float64Array(this.costs.length * 2);
    costs.set(this.costs);
    states.set(this.states);
    rests.set(this.rests);
    this.costs = costs;
    this.states = states;
    this.rests = rests;
  }
}
