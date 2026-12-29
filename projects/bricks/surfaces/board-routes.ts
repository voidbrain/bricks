import type { BoardItem, BoardLink, BoardSide } from '@voidbrain/bricks/contract';

/** F-054-T07: the grid arrows run on, in board units: two arrows side by side are this far apart. */
const TRACK = 10;
/** The most room between two arrow ends on one side. */
const PLACE = 40;
/** Room kept free around a card, so an arrow's head has a straight run to it. */
const CLEAR = 14;
/** Room for tracks around the outermost cards. */
const AROUND = 120;
/** What a route pays beyond its length: a turn, a crossing, a step too near a card. */
const TURN = 40;
const CROSS = 20;
const NEAR = 60;
/** A step between the cards of the rows a long arrow skips: enough that it goes around them. */
const INSIDE = 100;
/** The finer grid of a board with a crowded side, where ten units leave no place for every arrow. */
const FINE = 5;
/** Above this many grid points a map is too large to route. */
const POINTS = 100_000;
/**
 * The search steps a board may take in all, about a second on a laptop: past them the routes found so far stay as they
 * are, not drawn again to tidy them. A map with no route yet for every arrow by then (many arrows among many cards)
 * is not routed. The map of 12 cards and 57 arrows takes 1.75 million, a quarter of a second.
 */
const STEPS = 5_000_000;
/** How many grid points are cleared in the time of one step. */
const CLEARED = 20;
/** The radius of a rounded corner. */
const RADIUS = 6;

/** A corner or an end of a route, in board units. */
export interface RoutePoint {
  x: number;
  y: number;
}
/** Moves on the grid: right, left, down, up; `m ^ 1` is the way back. */
const MOVES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
const OUT: Record<BoardSide, number> = { e: 0, w: 1, s: 2, n: 3 };

/** The side an end leaves by when the link names none: up or down between rows, else left or right. */
function facing(a: BoardItem, b: BoardItem): BoardSide {
  if (b.y >= a.y + a.h) return 's';
  if (b.y + b.h <= a.y) return 'n';
  return b.x + b.w / 2 >= a.x + a.w / 2 ? 'e' : 'w';
}

/**
 * F-054-T07: a right-angle route for each link, from its card's edge to the other card's. Every end has its own place
 * along its side, in the order of where its arrow goes; no two routes run on top of each other and none runs through a
 * card. Routes may cross. Groups, lines and strokes are no obstacles. An arrow without a route is drawn straight: those of a side
 * with no room for them all, and every one on a map that takes too long to route.
 */
export function boardRoutes(
  items: readonly BoardItem[],
  all: readonly BoardLink[],
  steps = STEPS,
): Map<string, RoutePoint[]> {
  const byId = new Map(items.map((i) => [i.id, i]));
  const allEnds = all.flatMap((link) => {
    const from = byId.get(link.from)!;
    const to = byId.get(link.to)!;
    return [
      {
        link,
        which: 'from' as const,
        item: from,
        other: to,
        side: link.fromSide ?? facing(from, to),
      },
      { link, which: 'to' as const, item: to, other: from, side: link.toSide ?? facing(to, from) },
    ];
  });
  type End = (typeof allEnds)[number];
  const level = (e: End) => e.side === 'e' || e.side === 'w';
  /** The links whose sides have room for every arrow at `track` units each. */
  const fitting = (track: number) => {
    const full = endsBySide(allEnds).filter((g) => roomOf(g, level) < track);
    const left = new Set(full.flat().map((e) => e.link));
    return all.filter((l) => !left.has(l));
  };
  const solve = (links: readonly BoardLink[], grid: Grid): Map<string, RoutePoint[]> => {
    const { track } = grid;
    const ends = allEnds.filter((e) => links.includes(e.link));
    /** Where each end's arrow goes, along its side: first the other card's middle, then the first route's own way. */
    let aim = new Map(
      ends.map((e) => [e, level(e) ? e.other.y + e.other.h / 2 : e.other.x + e.other.w / 2]),
    );
    let routes = new Map<string, RoutePoint[]>();
    const skipped = links.map((l) => skippedRows(byId.get(l.from)!, byId.get(l.to)!, items));
    if (grid.points > POINTS) return routes;
    grid.prepare();
    for (let pass = 0; pass < 2; pass++) {
      const places = placesOf(ends, aim, level, track);
      const wires = links.map((link, n) => ({
        id: link.id,
        from: places.get(ends[2 * n]!)!,
        to: places.get(ends[2 * n + 1]!)!,
        out: OUT[ends[2 * n]!.side],
        into: OUT[ends[2 * n + 1]!.side] ^ 1,
        around: skipped[n]!,
      }));
      const short = shortWires(wires, links, byId);
      const found = grid.route(wires.filter((w) => !short.has(w.id)));
      // Out of steps: the first pass's routes, or none.
      if (!found) return routes;
      routes = new Map([...short, ...found]);
      aim = new Map(
        ends.map((e) => {
          const r = routes.get(e.link.id);
          // Drawn straight: it keeps its aim.
          if (!r) return [e, aim.get(e)!];
          const p = e.which === 'from' ? r : [...r].reverse();
          const far = p[2] ?? p[1]!;
          const own = level(e) ? p[0]!.y : p[0]!.x;
          const at = level(e) ? far.y : far.x;
          // Straight on: it stays where it is.
          return [e, p.length === 2 ? own : at];
        }),
      );
    }
    return routes;
  };
  const links = fitting(TRACK);
  const grid = new Grid(items, links, TRACK, steps);
  // The finer grid when a side needs it and the map is small enough for it.
  if (links.length < all.length) {
    const more = fitting(FINE);
    const fine = new Grid(items, more, FINE, steps);
    if (more.length > links.length && fine.points <= POINTS) {
      // F-054-T10: it takes half the steps; a map it cannot finish in them is routed on the coarse grid with the rest.
      fine.budget(steps / 2);
      const routes = solve(more, fine);
      if (routes.size) return routes;
      grid.budget(steps - fine.used);
    }
  }
  return solve(links, grid);
}

/** The SVG path of a route, its corners rounded. */
export function roundedPath(points: readonly RoutePoint[]): string {
  let d = `M${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]!;
    /** The point on the way from the corner to `q` where the curve meets the line. */
    const near = (q: RoutePoint, r: number) =>
      `${p.x + Math.sign(q.x - p.x) * r} ${p.y + Math.sign(q.y - p.y) * r}`;
    const half = (q: RoutePoint) => (Math.abs(q.x - p.x) + Math.abs(q.y - p.y)) / 2;
    const [a, b] = [points[i - 1]!, points[i + 1]!];
    const r = Math.min(RADIUS, half(a), half(b));
    d += `L${near(a, r)}Q${p.x} ${p.y} ${near(b, r)}`;
  }
  const last = points.at(-1)!;
  return `${d}L${last.x} ${last.y}`;
}

/** The arrows between two cards that face each other with no room for a turn around: straight over, or one step. */
function shortWires(
  wires: readonly Wire[],
  links: readonly BoardLink[],
  byId: ReadonlyMap<string, BoardItem>,
): Map<string, RoutePoint[]> {
  const pairs = new Map<string, Wire[]>();
  wires.forEach((w, n) => {
    const { from, to } = links[n]!;
    const [a, b] = [byId.get(from)!, byId.get(to)!];
    const gap = w.out < 2 ? Math.abs(w.to.x - w.from.x) : Math.abs(w.to.y - w.from.y);
    const [dx, dy] = MOVES[w.out]!;
    const ahead = (w.to.x - w.from.x) * dx + (w.to.y - w.from.y) * dy >= 0;
    const beside =
      w.out < 2 ? a.y < b.y + b.h && b.y < a.y + a.h : a.x < b.x + b.w && b.x < a.x + a.w;
    if (w.out !== w.into || !ahead || !beside || gap >= 2 * CLEAR) return;
    const key = [from, to].sort().join(' ');
    pairs.set(key, [...(pairs.get(key) ?? []), w]);
  });
  const routes = new Map<string, RoutePoint[]>();
  for (const pair of pairs.values())
    pair.forEach(({ id, from, to, out }, n) => {
      const part = (n + 1) / (pair.length + 1);
      const turn =
        out < 2
          ? { x: Math.min(from.x, to.x) + Math.abs(to.x - from.x) * part }
          : { y: Math.min(from.y, to.y) + Math.abs(to.y - from.y) * part };
      routes.set(id, [from, { ...from, ...turn }, { ...to, ...turn }, to]);
    });
  return routes;
}

/** Each side's ends, by side and card. */
function endsBySide<E extends { item: BoardItem; side: BoardSide }>(ends: readonly E[]): E[][] {
  const sides = new Map<string, E[]>();
  for (const e of ends) {
    const key = `${e.side} ${e.item.id}`;
    sides.set(key, [...(sides.get(key) ?? []), e]);
  }
  return [...sides.values()];
}

/** The room each end of one side has along it. */
function roomOf<E extends { item: BoardItem }>(side: readonly E[], level: (e: E) => boolean) {
  const { item } = side[0]!;
  return (level(side[0]!) ? item.h : item.w) / (side.length + 1);
}

/** A place on its side for each end: on the grid, centred, at most `PLACE` apart. */
function placesOf<E extends { item: BoardItem; side: BoardSide }>(
  ends: readonly E[],
  aim: ReadonlyMap<E, number>,
  level: (e: E) => boolean,
  track: number,
): Map<E, RoutePoint> {
  const places = new Map<E, RoutePoint>();
  for (const group of endsBySide(ends)) {
    const { item, side } = group[0]!;
    const [start, length] = level(group[0]!) ? [item.y, item.h] : [item.x, item.w];
    const fit = length / (group.length + 1);
    const gap = Math.min(PLACE, fit);
    const first = start + length / 2 - (gap * (group.length - 1)) / 2;
    [...group]
      .sort((a, b) => aim.get(a)! - aim.get(b)!)
      .forEach((e, n) => {
        const at = Math.round((first + n * gap) / track) * track;
        places.set(
          e,
          level(e)
            ? { x: side === 'e' ? item.x + item.w : item.x, y: at }
            : { x: at, y: side === 's' ? item.y + item.h : item.y },
        );
      });
  }
  return places;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The box of the cards between two others, when they stand in two or more rows: a link that skips them goes around. */
function skippedRows(a: BoardItem, b: BoardItem, items: readonly BoardItem[]): Box | null {
  const [high, low] = a.y < b.y ? [a, b] : [b, a];
  const between = items
    .filter((i) => i.kind !== 'group' && i.kind !== 'line')
    .filter((i) => i.y >= high.y + high.h && i.y + i.h <= low.y)
    .sort((p, q) => p.y - q.y);
  let rows = 0;
  let bottom = -Infinity;
  for (const i of between) {
    if (i.y >= bottom) rows++;
    bottom = Math.max(bottom, i.y + i.h);
  }
  if (rows < 2) return null;
  return {
    left: Math.min(...between.map((i) => i.x)),
    right: Math.max(...between.map((i) => i.x + i.w)),
    top: between[0]!.y,
    bottom,
  };
}

interface Wire {
  id: string;
  from: RoutePoint;
  to: RoutePoint;
  /** The move it leaves with, and the move it arrives with. */
  out: number;
  into: number;
  /** The rows of cards it goes around. */
  around: Box | null;
}

/** The tracks, what each step costs beside the cards, and what the routes already drawn use. */
export class Grid {
  private readonly x0: number;
  private readonly y0: number;
  private readonly w: number;
  private readonly h: number;
  readonly points: number;
  readonly track: number;
  /** The search steps taken so far, of `most`. */
  private steps = 0;
  private most: number;
  private readonly cards: readonly BoardItem[];
  /** Per point: 0 free, 1 too near a card, 2 on a card. */
  private near!: Uint8Array;
  /** Per point: how many routes go straight level, straight upright, or turn here. */
  private level!: Uint8Array;
  private upright!: Uint8Array;
  private turns!: Uint8Array;
  /** The search's own notes, kept between routes. */
  private cost!: Float64Array;
  private from!: Int32Array;
  private done!: Uint8Array;

  constructor(
    items: readonly BoardItem[],
    links: readonly BoardLink[],
    track: number,
    most = STEPS,
  ) {
    this.track = track;
    this.most = most;
    const cards = items.filter((i) => !['group', 'line', 'stroke'].includes(i.kind));
    // A frame is no obstacle, but one an arrow meets is on the grid.
    const met = new Set(links.flatMap((l) => [l.from, l.to]));
    const all = [...cards, ...items.filter((i) => i.kind === 'group' && met.has(i.id))];
    const down = (v: number) => Math.floor(v / track) * track;
    this.x0 = down(Math.min(0, ...all.map((i) => i.x)) - AROUND);
    this.y0 = down(Math.min(0, ...all.map((i) => i.y)) - AROUND);
    this.w = Math.ceil((Math.max(0, ...all.map((i) => i.x + i.w)) + AROUND - this.x0) / track) + 1;
    this.h = Math.ceil((Math.max(0, ...all.map((i) => i.y + i.h)) + AROUND - this.y0) / track) + 1;
    this.points = this.w * this.h;
    this.cards = cards;
  }

  /** Limits the search steps this grid may take in all. */
  budget(most: number): void {
    this.most = most;
  }

  /** The search steps taken so far. */
  get used(): number {
    return this.steps;
  }

  /** Marks the cards; apart from the constructor so that a map too large costs nothing. */
  prepare(): void {
    const { cards } = this;
    this.near = new Uint8Array(this.w * this.h);
    this.cost = new Float64Array(this.w * this.h * 4);
    this.from = new Int32Array(this.cost.length);
    this.done = new Uint8Array(this.cost.length);
    const mark = (i: BoardItem, room: number, value: number) => {
      const [l, r] = [this.col(i.x - room), this.col(i.x + i.w + room)];
      const [t, b] = [this.row(i.y - room), this.row(i.y + i.h + room)];
      for (let y = Math.ceil(t); y <= b; y++)
        for (let x = Math.ceil(l); x <= r; x++) this.near[y * this.w + x] = value;
    };
    for (const i of cards) mark(i, CLEAR - 1, 1);
    for (const i of cards) mark(i, 0, 2);
  }

  /** F-090-T03: routes keep off a line already drawn there, or cross it. */
  shade(line: readonly RoutePoint[]): void {
    line.slice(1).forEach((q, n) => {
      const p = line[n]!;
      const count = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / this.track) * 2);
      for (let k = 0; k <= count; k++) {
        const x = Math.round(this.col(p.x + ((q.x - p.x) * k) / count));
        const y = Math.round(this.row(p.y + ((q.y - p.y) * k) / count));
        this.near[y * this.w + x] ||= 1;
      }
    });
  }

  /** Whether a grid point is on a card. */
  private in(c: BoardItem, p: number): boolean {
    const x = this.x0 + (p % this.w) * this.track;
    const y = this.y0 + Math.floor(p / this.w) * this.track;
    return c.x <= x && x <= c.x + c.w && c.y <= y && y <= c.y + c.h;
  }

  private col(x: number): number {
    return (x - this.x0) / this.track;
  }
  private row(y: number): number {
    return (y - this.y0) / this.track;
  }

  /** The grid point `CLEAR` straight out from a place on a side, or nearer when a card is in the way. */
  private outside(p: RoutePoint, move: number): number {
    const [dx, dy] = MOVES[move]!;
    const at = (d: number) =>
      Math.round(this.row(p.y + dy * d)) * this.w + Math.round(this.col(p.x + dx * d));
    // The first grid line beyond the edge, then on while it is nearer than `CLEAR` and free.
    const edge = dx ? this.col(p.x) * dx : this.row(p.y) * dy;
    let d = (Math.floor(edge) + 1 - edge) * this.track;
    while (d < CLEAR - 1 && this.near[at(d + this.track)] !== 2) d += this.track;
    return at(d);
  }

  /** The route of each wire, or null when the steps run out before each has one. */
  route(wires: readonly Wire[]): Map<string, RoutePoint[]> | null {
    const n = this.w * this.h;
    this.level = new Uint8Array(n);
    this.upright = new Uint8Array(n);
    this.turns = new Uint8Array(n);
    const length = (w: Wire) => Math.abs(w.from.x - w.to.x) + Math.abs(w.from.y - w.to.y);
    const order = [...wires].sort((a, b) => length(b) - length(a));
    // Each end's straight way out is its own before any route is drawn.
    for (const w of wires) {
      this.mark([this.outside(w.from, w.out)], w.out, 1);
      this.mark([this.outside(w.to, w.into ^ 1)], w.into, 1);
    }
    const found = new Map<string, number[]>();
    // F-054-T10: an arrow the cards leave no way for stays out, drawn straight, and is not searched for again.
    const walled = new Set<string>();
    // The far ones first: they take the tracks nearest their card. Each is then drawn again among all the others.
    for (let sweep = 0; sweep < 3; sweep++)
      for (const w of order) {
        const old = found.get(w.id);
        if (old) this.draw(old, w, -1);
        if (walled.has(w.id)) continue;
        const searched = this.search(w);
        if (searched && !searched.length) {
          walled.add(w.id);
          continue;
        }
        const path = searched ?? old;
        if (!path) return null;
        found.set(w.id, path);
        this.draw(path, w, 1);
      }
    return new Map(
      wires.filter((w) => found.has(w.id)).map((w) => [w.id, this.corners(found.get(w.id)!, w)]),
    );
  }

  private mark(points: readonly number[], move: number, by: number): void {
    for (const p of points) (move < 2 ? this.level : this.upright)[p]! += by;
  }

  /** Counts a route in (`by` 1) or out (-1) of the points it uses. */
  private draw(path: readonly number[], w: Wire, by: number): void {
    path.forEach((p, i) => {
      const before = i ? this.move(path[i - 1]!, p) : w.out;
      const after = i < path.length - 1 ? this.move(p, path[i + 1]!) : w.into;
      if (before !== after) this.turns[p]! += by;
      else this.mark([p], before, by);
    });
  }

  private move(p: number, q: number): number {
    return q === p + 1 ? 0 : q === p - 1 ? 1 : q > p ? 2 : 3;
  }

  /**
   * The cheapest way (A*) from one end to the other, as grid points; null when the steps run out, and an empty way
   * when cards leave no route at all.
   */
  private search(w: Wire): number[] | null {
    if (this.steps > this.most) return null;
    const start = this.outside(w.from, w.out);
    const goal = this.outside(w.to, w.into ^ 1);
    // Its own ways out are free for it.
    this.mark([start], w.out, -1);
    this.mark([goal], w.into, -1);
    const a = w.around;
    const box = a && {
      left: this.col(a.left),
      right: this.col(a.right),
      top: this.row(a.top),
      bottom: this.row(a.bottom),
    };
    const within = this.cards.filter((c) => this.in(c, start) || this.in(c, goal));
    const [gx, gy] = [goal % this.w, Math.floor(goal / this.w)];
    const cost = this.cost.fill(Infinity);
    const from = this.from.fill(-1);
    const done = this.done.fill(0);
    // Clearing the notes is work too.
    this.steps += this.points / CLEARED;
    const queue = new Queue();
    /** What a step costs beside its length is set for `TRACK`. */
    const part = this.track / TRACK;
    const rest = (p: number, m: number) => {
      const dx = gx - (p % this.w);
      const dy = gy - Math.floor(p / this.w);
      const turns = dx && dy ? 1 : (dx || dy) && (m < 2 ? dy : dx) ? 1 : 0;
      return (Math.abs(dx) + Math.abs(dy)) * this.track + turns * TURN;
    };
    const first = start * 4 + w.out;
    cost[first] = 0;
    queue.push(rest(start, w.out), first);
    let end = -1;
    while (queue.size) {
      const k = queue.pop();
      const m = k % 4;
      const p = (k - m) / 4;
      if (done[k]) continue;
      done[k] = 1;
      if (++this.steps > this.most) break;
      if (p === goal && m === w.into) {
        end = k;
        break;
      }
      const x = p % this.w;
      const y = (p - x) / this.w;
      for (let t = 0; t < 4; t++) {
        if (t === (m ^ 1)) continue;
        // Turning here, or going straight on: what is already at this point decides what it costs.
        const turn = t !== m;
        if (turn && p === goal && t !== w.into) continue;
        const here =
          (turn ? TURN : 0) + (turn ? 0 : (m < 2 ? this.upright : this.level)[p]! ? CROSS : 0);
        // F-054-T10: never on a point another route turns at, or runs along the same way on.
        const taken =
          this.turns[p]! ||
          (turn ? this.level[p]! + this.upright[p]! : (m < 2 ? this.level : this.upright)[p]!);
        if (taken) continue;
        if (p === goal) {
          // Turned into the end's own way.
          const nk = p * 4 + t;
          if (cost[k]! + here < cost[nk]!) {
            cost[nk] = cost[k]! + here;
            from[nk] = k;
            queue.push(cost[nk]! + rest(p, t), nk);
          }
          continue;
        }
        const nx = x + MOVES[t]![0];
        const ny = y + MOVES[t]![1];
        if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h) continue;
        const np = ny * this.w + nx;
        const nk = np * 4 + t;
        const near = this.near[np]!;
        // F-054-T10: a card is no way through, even when every other way costs more.
        // Unless the arrow starts or ends inside it: cards laid over each other.
        if (near === 2 && !within.some((c) => this.in(c, np))) continue;
        const inside =
          box && nx >= box.left && nx <= box.right && ny >= box.top && ny <= box.bottom
            ? INSIDE * part
            : 0;
        const c = cost[k]! + here + this.track + inside + (near ? NEAR * part : 0);
        if (c < cost[nk]!) {
          cost[nk] = c;
          from[nk] = k;
          queue.push(c + rest(np, t), nk);
        }
      }
    }
    this.mark([start], w.out, 1);
    this.mark([goal], w.into, 1);
    if (end < 0) return this.steps > this.most ? null : [];
    const path: number[] = [];
    for (let k = end; k >= 0; k = from[k]!) {
      const p = (k - (k % 4)) / 4;
      if (path[0] !== p) path.unshift(p);
    }
    return path;
  }

  /** The route's corners, from edge to edge. */
  private corners(path: readonly number[], w: Wire): RoutePoint[] {
    const all = path.map((p) => ({
      x: this.x0 + (p % this.w) * this.track,
      y: this.y0 + Math.floor(p / this.w) * this.track,
    }));
    const line = [w.from, ...all, w.to];
    return line.filter((p, i) => {
      const [a, b] = [line[i - 1], line[i + 1]];
      return !a || !b || !((a.x === p.x && p.x === b.x) || (a.y === p.y && p.y === b.y));
    });
  }
}

/** A min-heap of states by estimate. */
class Queue {
  private readonly keys: number[] = [];
  private readonly states: number[] = [];
  get size(): number {
    return this.keys.length;
  }
  push(key: number, state: number): void {
    const { keys, states } = this;
    let i = keys.length;
    while (i) {
      const up = (i - 1) >> 1;
      if (keys[up]! <= key) break;
      keys[i] = keys[up]!;
      states[i] = states[up]!;
      i = up;
    }
    keys[i] = key;
    states[i] = state;
  }
  pop(): number {
    const { keys, states } = this;
    const top = states[0]!;
    const key = keys.pop()!;
    const state = states.pop()!;
    const n = keys.length;
    if (n) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && keys[c + 1]! < keys[c]!) c++;
        if (keys[c]! >= key) break;
        keys[i] = keys[c]!;
        states[i] = states[c]!;
        i = c;
      }
      keys[i] = key;
      states[i] = state;
    }
    return top;
  }
}
