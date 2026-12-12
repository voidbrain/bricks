/** A card's box in the river's own coordinates. */
export interface LineBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

type Point = readonly [number, number];
type Seg = readonly [Point, Point];

/** Offsets of the tracks inside a gutter between columns. */
const LANES = [0, -3, 3];
/** Distances of the tracks from a card's edge, in the gaps beside and between cards. */
const TRACKS = [1, 3, 5, 7];
/** Room kept around a card: a run closer than this to it counts as over it. */
const MARGIN = 1;
/** Two parallel runs closer than this share a path. */
const APART = 2;
/** Cost of one bend, so a shorter route with fewer turns wins. */
const BEND = 8;
const OVER = 1e6;
const SHARED = 1e3;
/** Moves on the grid: right, left, down, up. */
const MOVES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
const DOWN = 2;

/**
 * B-040, B-049: routes each line from the bottom edge of the card it starts on (`from`, what is needed) to the top
 * edge of the card it ends on (`to`), in straight runs on a grid of tracks: the `gutters` between columns (their
 * x), beside every card and in the gaps between rows, never over a card (`boxes`: every card drawn, by id) and never
 * outside `bounds` (the river's own box). Lines leaving or reaching one card get their own points along its edge; a
 * run over a card or along a line already drawn (closer than 2 px) loses to any route that has none. Returns the SVG
 * path of each line in order, or null when one of its cards is not drawn.
 */
export function routeLines(
  lines: readonly { readonly from: string; readonly to: string }[],
  boxes: ReadonlyMap<string, LineBox>,
  gutters: readonly number[],
  bounds: LineBox,
): (string | null)[] {
  const drawn = lines.filter((l) => boxes.has(l.from) && boxes.has(l.to));
  const centre = (id: string) => (boxes.get(id)!.left + boxes.get(id)!.right) / 2;
  /** The place of a line among those on one card's edge, ordered by the far card's centre. */
  const slot = (l: (typeof lines)[number], end: 'from' | 'to') => {
    const far = end === 'from' ? 'to' : 'from';
    const same = drawn
      .filter((o) => o[end] === l[end])
      .sort((a, b) => centre(a[far]) - centre(b[far]));
    return { i: same.indexOf(l), n: same.length };
  };
  const cards = [...boxes.values()];
  const inX = (x: number) => x > bounds.left && x < bounds.right;
  const inY = (y: number) => y > bounds.top && y < bounds.bottom;
  const xs = [
    ...gutters.flatMap((g) => LANES.map((d) => g + d)),
    ...cards.flatMap((c) => TRACKS.flatMap((d) => [c.left - d, c.right + d])),
  ].filter(inX);
  const ys = cards.flatMap((c) => TRACKS.flatMap((d) => [c.top - d, c.bottom + d])).filter(inY);
  const done = new Drawn();

  return lines.map((l) => {
    const a = boxes.get(l.from);
    const b = boxes.get(l.to);
    if (!a || !b) return null;
    const out = slot(l, 'from');
    const into = slot(l, 'to');
    const start: Point = [a.left + ((a.right - a.left) * (out.i + 1)) / (out.n + 1), a.bottom];
    const end: Point = [b.left + ((b.right - b.left) * (into.i + 1)) / (into.n + 1), b.top];
    const points = shortest(start, end, a, b, xs, ys, cards, done);
    for (const s of segments(points)) done.add(s);
    return 'M ' + points.map(([x, y]) => `${round(x)} ${round(y)}`).join(' L ');
  });
}

/** Dijkstra on the grid of tracks, leaving `start` downwards and coming down onto `end`. */
function shortest(
  start: Point,
  end: Point,
  a: LineBox,
  b: LineBox,
  xs: readonly number[],
  ys: readonly number[],
  cards: readonly LineBox[],
  done: Drawn,
): Point[] {
  const gx = unique([...xs, start[0], end[0]]);
  const gy = unique([...ys, start[1], end[1]]);
  const W = gx.length;
  const H = gy.length;
  const key = (i: number, j: number, d: number) => (j * W + i) * 4 + d;
  const cost = new Float64Array(W * H * 4).fill(Infinity);
  const from = new Int32Array(W * H * 4).fill(-1);
  const si = gx.indexOf(start[0]);
  const sj = gy.indexOf(start[1]);
  const ei = gx.indexOf(end[0]);
  const ej = gy.indexOf(end[1]);
  /** Each run's cost but its bend, once per run: index (j * W + i) * 4 + move. */
  const runs = new Float64Array(W * H * 4).fill(-1);
  /** A* estimate: no route is shorter than the straight distance. */
  const left = (i: number, j: number) => Math.abs(gx[i]! - end[0]) + Math.abs(gy[j]! - end[1]);
  const heap = new Heap();
  const first = key(si, sj, DOWN);
  cost[first] = 0;
  heap.push(left(si, sj), first);
  let goal = -1;
  while (heap.size) {
    const k = heap.pop()[1];
    const c = cost[k]!;
    const d = k % 4;
    const n = (k - d) / 4;
    const i = n % W;
    const j = (n - i) / W;
    if (heap.seen(k)) continue;
    if (i === ei && j === ej && d === DOWN) {
      goal = k;
      break;
    }
    MOVES.forEach(([dx, dy], m) => {
      if (k === first && m !== DOWN) return;
      if ((m ^ 1) === d && k !== first) return;
      const ni = i + dx;
      const nj = j + dy;
      if (ni < 0 || nj < 0 || ni >= W || nj >= H) return;
      const r = n * 4 + m;
      if (runs[r]! < 0) {
        const p: Point = [gx[i]!, gy[j]!];
        const q: Point = [gx[ni]!, gy[nj]!];
        runs[r] =
          Math.abs(q[0] - p[0]) +
          Math.abs(q[1] - p[1]) +
          OVER * over(p, q, start, end, a, b, cards) +
          SHARED * done.shared([p, q]);
      }
      const step = runs[r]! + (m !== d ? BEND : 0);
      const nk = key(ni, nj, m);
      if (c + step < cost[nk]!) {
        cost[nk] = c + step;
        from[nk] = k;
        heap.push(c + step + left(ni, nj), nk);
      }
    });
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

/** How many cards a run enters, its own cards' edges excepted where it leaves `start` down or reaches `end` from above. */
function over(
  p: Point,
  q: Point,
  start: Point,
  end: Point,
  a: LineBox,
  b: LineBox,
  cards: readonly LineBox[],
): number {
  const vertical = p[0] === q[0];
  const top = Math.min(p[1], q[1]);
  const bottom = Math.max(p[1], q[1]);
  let hits = 0;
  for (const c of cards) {
    if (c === a && vertical && p[0] === start[0] && top === start[1]) continue;
    if (c === b && vertical && p[0] === end[0] && bottom === end[1]) continue;
    if (
      Math.max(p[0], q[0]) > c.left - MARGIN &&
      Math.min(p[0], q[0]) < c.right + MARGIN &&
      bottom > c.top - MARGIN &&
      top < c.bottom + MARGIN
    )
      hits++;
  }
  return hits;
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
  private readonly items: [number, number][] = [];
  private readonly settled = new Set<number>();
  /** True when `state` was settled before; settles it otherwise. */
  seen(state: number): boolean {
    if (this.settled.has(state)) return true;
    this.settled.add(state);
    return false;
  }
  get size(): number {
    return this.items.length;
  }
  push(cost: number, state: number): void {
    const items = this.items;
    items.push([cost, state]);
    let i = items.length - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (items[up]![0] <= cost) break;
      [items[up], items[i]] = [items[i]!, items[up]!];
      i = up;
    }
  }
  pop(): [number, number] {
    const items = this.items;
    const top = items[0]!;
    const last = items.pop()!;
    if (items.length) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < items.length && items[l]![0] < items[m]![0]) m = l;
        if (r < items.length && items[r]![0] < items[m]![0]) m = r;
        if (m === i) break;
        [items[m], items[i]] = [items[i]!, items[m]!];
        i = m;
      }
    }
    return top;
  }
}
