import type { LineBox } from './river-lines';
import type { LinePoint } from './river-returns';

/** One batch that waits on another: `to` needs `from`. */
export interface RiverNeed {
  readonly from: string;
  readonly to: string;
}

/** Between two parallel lines, side by side in a gap or above each other between two rows. */
export const NEED_APART = 10;
/** Between two ends on one side of a card. */
const END_ROOM = 14;
/** Between lines, between the tracks tried, for the ring at a line's start, and for a rounded corner and an arrowhead at its end. */
interface Room {
  readonly apart: number;
  readonly step: number;
  readonly start: number;
  readonly head: number;
}
const ROOMY: Room = { apart: NEED_APART, step: 5, start: 9, head: 17 };
/** For the few lines of one card looked at, in a gap that is full: all others step back then. */
export const TIGHT: Room = { apart: 4, step: 1, start: 5, head: 12 };
/** Between a line and a card it passes. */
const CLEAR = 4;
/** Between a line and a card with an order line's arrowhead at its bottom edge (B-120): 9.6 px of head, and the line's own half. */
const CLEAR_HEAD = 12;
/** How far from an end a line looks for room across the columns. */
const REACH = 200;
/** How many orders of the lines are tried while one finds no room. */
const TRIES = 4;
/** What a batch not reached costs a way, more than any length. */
const UNREACHED = 1e5;

/**
 * B-106: the needs no other line says already: one that follows from the order of a queue (`follows`) or from other
 * needs is left out, so each batch waits on what it needs last.
 */
export function impliedNeeds(
  needs: readonly RiverNeed[],
  follows: readonly RiverNeed[],
): RiverNeed[] {
  const next = new Map<string, Set<string>>();
  for (const l of [...follows, ...needs])
    next.set(l.from, (next.get(l.from) ?? new Set()).add(l.to));
  const reaches = (from: string, to: string, skip: RiverNeed) => {
    const seen = new Set([from]);
    const open = [from];
    for (let at = open.pop(); at !== undefined; at = open.pop())
      for (const n of next.get(at) ?? []) {
        if (at === skip.from && n === skip.to) continue;
        if (n === to) return true;
        if (!seen.has(n)) {
          seen.add(n);
          open.push(n);
        }
      }
    return false;
  };
  return needs.filter((l) => {
    if (!reaches(l.from, l.to, l)) return true;
    next.get(l.from)!.delete(l.to);
    return false;
  });
}

/**
 * B-106-T03: each need with no line of its own and the last batch on its way there (`through`): the line from that one
 * says it too. `drawn`: the needs that have a line; the order of a queue only where no need leads there.
 */
export function throughNeeds(
  needs: readonly RiverNeed[],
  drawn: readonly RiverNeed[],
  follows: readonly RiverNeed[],
): (RiverNeed & { readonly through: string })[] {
  const lines = [...drawn, ...follows];
  const before = (id: string) => {
    const seen = new Set([id]);
    for (const at of seen) for (const l of lines) if (l.to === at) seen.add(l.from);
    return seen;
  };
  return needs.flatMap((n) => {
    if (lines.some((l) => l.from === n.from && l.to === n.to)) return [];
    const last = lines.find((l) => l.to === n.to && before(l.from).has(n.from));
    return last ? [{ from: n.from, to: n.to, through: last.from }] : [];
  });
}

type Run = readonly [LinePoint, LinePoint];
/** A run already drawn: upright or level, where it stands and from where to where. */
interface Taken {
  readonly key: string;
  readonly upright: boolean;
  readonly at: number;
  readonly low: number;
  readonly high: number;
}

const runsOf = (points: readonly LinePoint[]): Run[] =>
  points.slice(1).map((p, i) => [points[i]!, p]);
const boxOf = ([a, b]: Run, by = 0): LineBox => ({
  left: Math.min(a[0], b[0]) - by,
  right: Math.max(a[0], b[0]) + by,
  top: Math.min(a[1], b[1]) - by,
  bottom: Math.max(a[1], b[1]) + by,
});
const meet = (a: LineBox, b: LineBox) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const takenOf = (key: string, [a, b]: Run): Taken => {
  const upright = a[0] === b[0];
  const n = upright ? 1 : 0;
  return {
    key,
    upright,
    at: a[1 - n]!,
    low: Math.min(a[n]!, b[n]!),
    high: Math.max(a[n]!, b[n]!),
  };
};

/**
 * B-106 (the drawing the owner of 𖣂 NERV saw 2026-12-22, "train / metro style lateral"): one line for each batch that
 * is waited for. It leaves the card's side, runs down the gap beside it and splits to each batch that waits, through
 * the gaps between columns and the room between rows; the runs of one line are one way until they split. Two lines are
 * never closer than `NEED_APART` side by side, nor to `taken` (the lines that go back). Null for a need with no room
 * left: the card then says it in words. `followed`: the batches with an order line's arrowhead at their bottom edge.
 */
export function routeNeeds(
  needs: readonly RiverNeed[],
  boxes: ReadonlyMap<string, LineBox>,
  columnOf: ReadonlyMap<string, number>,
  columns: readonly { readonly left: number; readonly right: number }[],
  obstacles: readonly LineBox[],
  taken: readonly (readonly LinePoint[])[],
  room: Room = ROOMY,
  followed: ReadonlySet<string> = new Set(),
): (readonly LinePoint[] | null)[] {
  const out: (readonly LinePoint[] | null)[] = needs.map(() => null);
  const drawn: Taken[] = taken.flatMap((points) => runsOf(points).map((run) => takenOf('', run)));
  /** The ring or the arrowhead at an end: no other line runs through it. */
  const marks: { key: string; box: LineBox }[] = taken.flatMap((p) =>
    [p[0]!, p.at(-1)!].map((at) => ({ key: '', box: boxOf([at, at], room.start) })),
  );
  const cards = [...columnOf].flatMap(([id, column]) =>
    boxes.has(id)
      ? [{ column, box: boxes.get(id)!, below: followed.has(id) ? CLEAR_HEAD : CLEAR }]
      : [],
  );
  const isFree = (key: string, ...run: Run) => {
    const box = boxOf(run, 1);
    const { upright, at, low, high } = takenOf(key, run);
    return (
      !obstacles.some((o) => meet(o, box)) &&
      // Side by side and too near, or along one path; two that cross are neither.
      drawn.every(
        (t) =>
          t.key === key ||
          t.upright !== upright ||
          Math.abs(t.at - at) >= room.apart ||
          t.high + CLEAR <= low ||
          high + CLEAR <= t.low,
      ) &&
      marks.every((m) => m.key === key || !meet(m.box, box))
    );
  };
  /** The answers for the line in hand; the next one starts anew, as this one is then drawn. */
  const known = new Map<string, boolean>();
  const free = (key: string, a: LinePoint, b: LinePoint) => {
    const run = `${a[0]} ${a[1]} ${b[0]} ${b[1]}`;
    let answer = known.get(run);
    if (answer === undefined) known.set(run, (answer = isFree(key, a, b)));
    return answer;
  };
  /** The places for an end on a card's side, from its head down. */
  const places = (box: LineBox) => {
    const at: number[] = [];
    for (let y = box.top + 20; y <= box.bottom - 8; y += END_ROOM) at.push(Math.round(y));
    return at.length ? at : [Math.round((box.top + box.bottom) / 2)];
  };
  const sides = (column: number) => [column + 1, column].filter((g) => g > 0 && g < columns.length);
  /** `first`: from the near edge to the first track. */
  const tracks = (gap: number, near: 'left' | 'right', first = room.start) => {
    const [left, right] = [columns[gap - 1]!.right, columns[gap]!.left];
    const at: number[] = [];
    for (let x = first; x <= right - left - room.start; x += room.step)
      at.push(near === 'left' ? left + x : right - x);
    return at;
  };
  /** The y between rows where a run across the columns from gap `a` to gap `b` meets no card. */
  const rooms = new Map<string, number[]>();
  const floor = Math.max(0, ...cards.map((c) => c.box.bottom)) + 40;
  const across = (a: number, b: number) => {
    const [first, last] = [Math.min(a, b), Math.max(a, b)];
    const key = `${first} ${last}`;
    if (!rooms.has(key)) {
      const passed = cards.filter((c) => c.column >= first && c.column < last);
      const at: number[] = [];
      for (let y = 4; y < floor; y += 4)
        if (passed.every(({ box, below }) => y < box.top - CLEAR || y > box.bottom + below))
          at.push(y);
      rooms.set(key, at);
    }
    return rooms.get(key)!;
  };
  const length = (points: readonly LinePoint[]) =>
    runsOf(points).reduce((n, [a, b]) => n + Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), 0);

  /** The way from a trunk at `x` in `gap`, left at `start`, to one batch that waits. */
  const branch = (
    key: string,
    start: LinePoint,
    x: number,
    gap: number,
    to: LineBox,
    column: number,
    lanes: readonly number[],
  ): LinePoint[] | null => {
    let best: LinePoint[] | null = null;
    for (const side of sides(column)) {
      const enter = side > column ? to.right : to.left;
      const fits = (at: number) => Math.abs(at - enter) >= room.head;
      const near = side > column ? 'left' : 'right';
      const wayTo = (y: number): LinePoint[] | null => {
        const head: LinePoint[] = [start, [x, start[1]]];
        if (side === gap)
          return fits(x) && free(key, head[1]!, [x, y]) && free(key, [x, y], [enter, y])
            ? [...head, [x, y], [enter, y]]
            : null;
        // B-106-T06: in a gap for three lines (46 px), as near the card as its arrowhead lets it, so that three fit.
        const wide = columns[side]!.left - columns[side - 1]!.right;
        const three = wide >= room.start + 2 * room.apart + room.head;
        const downs = tracks(side, near, three ? room.head : room.start).filter(
          (down) => fits(down) && free(key, [down, y], [enter, y]),
        );
        if (!downs.length) return null;
        // A lane this line has already, then the nearest: one on the way there first.
        const cost = (l: number) =>
          Math.abs(l - start[1]) + Math.abs(l - y) + (lanes.includes(l) ? 0 : NEED_APART);
        const at = across(gap, side)
          .filter((l) => Math.abs(l - start[1]) < REACH || Math.abs(l - y) < REACH)
          .sort((p, q) => cost(p) - cost(q) || Math.abs(p - start[1]) - Math.abs(q - start[1]));
        for (const lane of at) {
          if (!free(key, head[1]!, [x, lane])) continue;
          const down = downs.find(
            (d) => free(key, [x, lane], [d, lane]) && free(key, [d, lane], [d, y]),
          );
          if (down !== undefined) return [...head, [x, lane], [down, lane], [down, y], [enter, y]];
        }
        return null;
      };
      for (const y of places(to)) {
        let found = wayTo(y);
        if (!found) continue;
        // B-106-T02: the arrowhead of a line that goes back, across the gap, can send this one round a card. It enters
        // just above that arrowhead then, when the way is shorter even with the piece down to `y`.
        const high = Math.floor(to.top + 20 - NEED_APART);
        const facing = side > column ? columns[side]!.left : columns[side - 1]!.right;
        const beside = taken.some((p) => {
          const [tipX, tipY] = p.at(-1)!;
          return tipX === facing && tipY > high && tipY <= y;
        });
        const above = beside ? wayTo(high) : null;
        if (above && length(above) + y - high < length(found)) found = above;
        if (!best || length(found) < length(best)) best = found;
        break;
      }
    }
    return best;
  };

  const sources = [...new Set(needs.map((n) => n.from))]
    .filter((id) => boxes.has(id) && columnOf.has(id))
    .sort((a, b) => boxes.get(a)!.top - boxes.get(b)!.top);
  const before = [drawn.length, marks.length] as const;
  const draw = (order: readonly string[]) => {
    out.fill(null);
    [drawn.length, marks.length] = before;
    for (const from of order) {
      const box = boxes.get(from)!;
      const column = columnOf.get(from)!;
      const targets = needs
        .map((n, i) => ({ i, to: boxes.get(n.to), column: columnOf.get(n.to) }))
        .filter((t) => needs[t.i]!.from === from && t.to && t.column !== undefined)
        .sort((a, b) => a.to!.top - b.to!.top);
      known.clear();
      let best: { ways: { i: number; way: LinePoint[] }[]; cost: number } | null = null;
      for (const gap of sides(column))
        ways: for (const y of places(box))
          for (const x of tracks(gap, gap > column ? 'left' : 'right')) {
            const start: LinePoint = [gap > column ? box.right : box.left, y];
            if (!free(from, start, [x, y])) continue;
            const lanes: number[] = [];
            const ways: { i: number; way: LinePoint[] }[] = [];
            let cost = 0;
            for (const t of targets) {
              const way = branch(from, start, x, gap, t.to!, t.column!, lanes);
              cost += way ? length(way) : UNREACHED;
              // Worse than the best so far already.
              if (best && cost >= best.cost) break;
              if (!way) continue;
              if (way.length === 6) lanes.push(way[2]![1]);
              ways.push({ i: t.i, way });
            }
            if (ways.length && (!best || cost < best.cost)) best = { ways, cost };
            // Every batch reached: another place on this side is no better.
            if (ways.length === targets.length) break ways;
          }
      for (const { i, way } of best?.ways ?? []) {
        out[i] = way.filter((p, k) => !k || p[0] !== way[k - 1]![0] || p[1] !== way[k - 1]![1]);
        drawn.push(...runsOf(out[i]!).map((run) => takenOf(from, run)));
        const [ring, tip] = [way[0]!, way.at(-1)!];
        const back = Math.sign(way.at(-2)![0] - tip[0]) * 12;
        marks.push(
          { key: from, box: boxOf([ring, ring], 6) },
          { key: from, box: boxOf([tip, [tip[0] + back, tip[1]]], 6) },
        );
      }
    }
    return out.filter((way, i) => !way && order.includes(needs[i]!.from)).length;
  };
  // A line drawn early can take the one place a later one needs: those with no room go first then, while that helps.
  let order = sources;
  let best = { missing: Infinity, ways: out };
  for (let tries = 0; tries < TRIES; tries++) {
    const missing = draw(order);
    if (missing < best.missing) best = { missing, ways: [...out] };
    if (!missing) break;
    const late = new Set(needs.flatMap((n, i) => (out[i] ? [] : [n.from])));
    order = [...order.filter((id) => late.has(id)), ...order.filter((id) => !late.has(id))];
  }
  return best.ways;
}
