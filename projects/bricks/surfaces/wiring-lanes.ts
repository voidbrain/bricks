import type { BoardItem, BoardLink, BoardSide } from '@voidbrain/bricks/contract';
import { padPoint } from './board-lines';
import { Grid, roundedPath, type RoutePoint } from './board-routes';

/** The least room between two lanes, in board units: 5 px on a drawing a phone shows a little smaller. */
const LANE = 5.6;
/** How far the first lane runs from the side of its parts. */
const FIRST = 8;
/** Room between a lane and a part it does not end on. */
const CLEAR = 4;
/** How far a curve leaves its pad straight out: the most that keeps the curves of two parts apart. */
const LEADS = [40, 30, 20, 10];
/** Pads facing each other nearer than this leave no room for a curve. */
const FACING = 16;
/** The grid of the wires that go around: twice a lane, as an end on a pad may shift a run by half of it. */
const TRACK = 12;
/** Above this many grid points a drawing is too large to route around its parts: such a wire stays a curve. */
const POINTS = 100_000;
/** Room for a part's name above or below it, and between the two. */
const NAME = 26;
const NAME_GAP = 6;
/** A letter's width at most, near enough to keep a long name inside a drawing and clear of the wires. */
const LETTER = 8;
/** The straight pieces a curve is measured with. */
const PIECES = 24;

const OUT: Record<BoardSide, { x: number; y: number; move: number }> = {
  e: { x: 1, y: 0, move: 0 },
  w: { x: -1, y: 0, move: 1 },
  s: { x: 0, y: 1, move: 2 },
  n: { x: 0, y: -1, move: 3 },
};

/** A wire as drawn: its SVG path, and the points of the line it follows. */
export interface Lane {
  d: string;
  points: RoutePoint[];
}

interface Wire {
  id: string;
  a: RoutePoint;
  z: RoutePoint;
  from: BoardItem;
  to: BoardItem;
  out: BoardSide;
  into: BoardSide;
}

/** A place on the board. */
export interface NameBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Where a part's name stands, clear of the wires that leave it: above the part; below it when it has pads on top; and
 * above it, after its last top pad, when it has pads on both. Null for a note, whose text is inside it.
 */
export function partName(i: BoardItem): NameBox | null {
  if (i.kind !== 'box') return null;
  const tops = (i.pads ?? []).filter((p) => p.side === 'n');
  const below = tops.length > 0 && !i.pads!.some((p) => p.side === 's');
  const after = below ? [] : tops.map((p) => padPoint(i, p.id)!.x + 2 * NAME_GAP);
  return {
    x: Math.max(i.x, ...after),
    y: below ? i.y + i.h + NAME_GAP : i.y - NAME,
    w: i.label.length * LETTER,
    h: NAME - NAME_GAP,
  };
}

/** How far a point is from a line. */
export function distanceTo(line: readonly RoutePoint[], p: RoutePoint): number {
  let least = Infinity;
  for (let n = 1; n < line.length; n++) {
    const [a, b] = [line[n - 1]!, line[n]!];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const at = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1);
    const t = Math.max(0, Math.min(1, at));
    least = Math.min(least, Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y));
  }
  return least;
}

/** The point halfway along a line. */
export function halfway(line: readonly RoutePoint[]): RoutePoint {
  const lengths = line.slice(1).map((p, n) => Math.hypot(p.x - line[n]!.x, p.y - line[n]!.y));
  let left = lengths.reduce((sum, l) => sum + l, 0) / 2;
  const n = lengths.findIndex((l) => (left -= l) <= 0);
  if (n < 0) return line[0]!;
  const [a, b] = [line[n]!, line[n + 1]!];
  const back = -left / (lengths[n] || 1);
  return { x: b.x + (a.x - b.x) * back, y: b.y + (a.y - b.y) * back };
}

/**
 * F-090-T03: a lane for each wire of a wiring board, always the same for the same board. Pads that face each other are
 * joined by a curve; pads on the same side by a lane outside the parts, the shortest nearest them; the rest, and what a
 * part stands in the way of, goes around on the grid of the sketch board's arrows, beside the lanes already taken. None runs through a part's name. While a part is `moving` those stay curves: the way
 * around takes too long for each move.
 */
export function wiringLanes(
  items: readonly BoardItem[],
  links: readonly BoardLink[],
  moving = false,
): Map<string, Lane> {
  const byId = new Map(items.map((i) => [i.id, i]));
  const wires = links.map((k): Wire => {
    const [from, to] = [byId.get(k.from)!, byId.get(k.to)!];
    const side = (i: BoardItem, pad: string) => i.pads!.find((p) => p.id === pad)!.side;
    return {
      id: k.id,
      a: padPoint(from, k.fromPad!)!,
      z: padPoint(to, k.toPad!)!,
      from,
      to,
      out: side(from, k.fromPad!),
      into: side(to, k.toPad!),
    };
  });
  const lanes = new Map<string, Lane>();
  const names = items.map(partName).filter((n) => n !== null);
  const free = (w: Wire, lane: Lane) =>
    !items.some((i) => meets(lane.points, i, i === w.from || i === w.to ? -1 : CLEAR)) &&
    !names.some((n) => meets(lane.points, n, 0));

  // Facing pads, by the two parts they join.
  const pairs = new Map<string, Wire[]>();
  for (const w of wires) {
    const o = OUT[w.out];
    const ahead = (w.z.x - w.a.x) * o.x + (w.z.y - w.a.y) * o.y;
    if (OUT[w.into].move !== (o.move ^ 1) || ahead < FACING) continue;
    const key = [w.from.id, w.to.id].sort().join(' ');
    pairs.set(key, [...(pairs.get(key) ?? []), w]);
  }
  for (const pair of pairs.values()) {
    const tries = LEADS.map((lead) => pair.map((w) => curve(w, lead)));
    const best = tries.find((all) => apart(pair, all)) ?? tries.at(-1)!;
    pair.forEach((w, n) => free(w, best[n]!) && lanes.set(w.id, best[n]!));
  }

  // Pads on the same side, the shortest first.
  const taken: { side: BoardSide; low: number; high: number; at: number }[] = [];
  const span = (w: Wire) => (OUT[w.out].x ? Math.abs(w.a.y - w.z.y) : Math.abs(w.a.x - w.z.x));
  for (const w of [...wires].sort((a, b) => span(a) - span(b))) {
    if (w.out !== w.into || !span(w)) continue;
    const level = OUT[w.out].x !== 0;
    const sign = OUT[w.out].x + OUT[w.out].y;
    const [along, across] = level ? (['x', 'y'] as const) : (['y', 'x'] as const);
    const low = Math.min(w.a[across], w.z[across]);
    const high = Math.max(w.a[across], w.z[across]);
    const beside = taken.filter((t) => t.low < high + LANE && low < t.high + LANE);
    const out = Math.max(
      Math.max(w.a[along] * sign, w.z[along] * sign) + FIRST,
      ...beside.filter((t) => t.side === w.out).map((t) => t.at * sign + LANE),
    );
    const at = out * sign;
    // Another side's lane may run in the same gap.
    const clash = beside.some(
      (t) => (OUT[t.side].x !== 0) === level && Math.abs(t.at - at) < LANE - 0.01,
    );
    const points = [w.a, { ...w.a, [along]: at }, { ...w.z, [along]: at }, w.z];
    const lane = { d: roundedPath(points), points };
    if (clash || !free(w, lane)) continue;
    taken.push({ side: w.out, low, high, at });
    lanes.set(w.id, lane);
  }

  const rest = wires.filter((w) => !lanes.has(w.id));
  const found = rest.length && !moving ? around(items, links, rest, [...lanes.values()]) : null;
  for (const w of rest) {
    const points = found?.get(w.id);
    lanes.set(w.id, points ? { d: roundedPath(points), points } : curve(w, LEADS[0]!));
  }
  return lanes;
}

function curve(w: Wire, most: number): Lane {
  const { a, z } = w;
  const [o, i] = [OUT[w.out], OUT[w.into]];
  // Two facing curves' ends meet in the middle at most.
  const ahead = (z.x - a.x) * o.x + (z.y - a.y) * o.y;
  const lead = o.move === (i.move ^ 1) && ahead > 0 ? Math.min(most, ahead * 0.8) : most;
  const [b, c] = [
    { x: a.x + o.x * lead, y: a.y + o.y * lead },
    { x: z.x + i.x * lead, y: z.y + i.y * lead },
  ];
  const points = Array.from({ length: PIECES + 1 }, (_, n) => {
    const t = n / PIECES;
    const u = 1 - t;
    const at = (k: 'x' | 'y') =>
      u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * z[k];
    return { x: at('x'), y: at('y') };
  });
  return { d: `M${a.x} ${a.y} C${b.x} ${b.y} ${c.x} ${c.y} ${z.x} ${z.y}`, points };
}

/** Whether the curves of one pair of parts keep their room; two that cross or share a pad cannot. */
function apart(pair: readonly Wire[], curves: readonly Lane[]): boolean {
  return pair.every((w, n) =>
    pair.slice(n + 1).every((v, m) => {
      // Both ways round: a wire may be written from either part.
      const [a, z] = v.from.id === w.from.id ? [v.a, v.z] : [v.z, v.a];
      const across = OUT[w.out].x ? 'y' : 'x';
      if ((w.a[across] - a[across]) * (w.z[across] - z[across]) <= 0) return true;
      const [p, q] = [curves[n]!.points, curves[n + 1 + m]!.points];
      return p.every((at) => distanceTo(q, at) >= LANE);
    }),
  );
}

/** Whether a line runs through a part or a name, or nearer to it than `room`. */
function meets(line: readonly RoutePoint[], i: NameBox, room: number): boolean {
  return line.slice(1).some((q, n) => {
    const p = line[n]!;
    const count = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 4));
    return Array.from({ length: count + 1 }, (_, k) => k / count).some((t) => {
      const [x, y] = [p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t];
      return x > i.x - room && x < i.x + i.w + room && y > i.y - room && y < i.y + i.h + room;
    });
  });
}

/** The ways around, each end straight on its own pad; null when the drawing is too large. */
function around(
  items: readonly BoardItem[],
  links: readonly BoardLink[],
  wires: readonly Wire[],
  lanes: readonly Lane[],
): Map<string, RoutePoint[]> | null {
  // A part's name is in the way too: with its part, or by itself beside the pads of a part that has them on that edge.
  const cards = items.flatMap((i): BoardItem[] => {
    const name = partName(i);
    if (!name) return [i];
    if (name.y > i.y) return [{ ...i, h: i.h + NAME }];
    return i.pads?.some((p) => p.side === 'n')
      ? [i, { id: `${i.id} name`, kind: 'note', label: '', ...name }]
      : [{ ...i, y: i.y - NAME, h: i.h + NAME }];
  });
  const grid = new Grid(cards, links, TRACK);
  if (grid.points > POINTS) return null;
  grid.prepare();
  for (const lane of lanes) grid.shade(lane.points);
  const found = grid.route(
    wires.map((w) => ({
      id: w.id,
      from: w.a,
      to: w.z,
      out: OUT[w.out].move,
      into: OUT[w.into].move ^ 1,
      around: null,
    })),
  );
  // A wire the grid found no way for is left out: it is drawn as a curve.
  return (
    found &&
    new Map(
      wires.filter((w) => found.has(w.id)).map((w) => [w.id, straightEnds(found.get(w.id)!, w)]),
    )
  );
}

/** The grid's nearest line may pass a little beside a pad: the first and the last run move onto it. */
function straightEnds(route: readonly RoutePoint[], w: Wire): RoutePoint[] {
  const inner = route.slice(1, -1).map((p) => ({ ...p }));
  const onto = (run: RoutePoint[], end: RoutePoint, side: BoardSide) => {
    const across = OUT[side].x ? 'y' : 'x';
    const line = run[0]?.[across];
    for (const p of run) {
      if (p[across] !== line) break;
      p[across] = end[across];
    }
  };
  onto(inner, w.a, w.out);
  onto([...inner].reverse(), w.z, w.into);
  // Without what is now on a straight line.
  const line = [w.a, ...inner, w.z];
  return line.filter((p, n) => {
    const [a, b] = [line[n - 1], line[n + 1]];
    return !a || !b || !((a.x === p.x && p.x === b.x) || (a.y === p.y && p.y === b.y));
  });
}
