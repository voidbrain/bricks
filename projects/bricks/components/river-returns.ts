import type { LineBox } from './river-lines';

/** One end of a return line, and how the host names it ("B·7"). */
export interface RiverReturnEnd {
  readonly id: string;
  readonly label: string;
}

/**
 * F-033-T55: work that goes back down the river, given by the host. `fix`: a PR sent back, or one that failed in its
 * train, from the `bx-landing-board`'s lander or train to the batch that fixes it (`to`; none: it is not in a queue, or fixed
 * outside them, `outside`).
 * `carry`: a step a batch skipped, from that batch to the one that took it.
 */
export interface RiverReturn {
  readonly kind: 'fix' | 'carry';
  /** The PR or step, in the host's words ("#507"), as the board's PR `label`. */
  readonly what: string;
  /** Its project's mark, before `what` on the batch that fixes it. */
  readonly mark?: string;
  readonly from: RiverReturnEnd;
  readonly to?: RiverReturnEnd;
  /** B-120: a `fix` with no `to` that somebody works on where the river draws no batch. */
  readonly outside?: boolean;
  /** B-106-T03: why, in the host's words, one plain sentence ("#507 failed: browser 3"): shown at the line pointed at. */
  readonly reason?: string;
}

export type LinePoint = readonly [number, number];

/** Where a line leaves and enters: gap `g` stands left of column `g`; `lane`: which one above the now line it takes. */
interface PlannedLine {
  readonly from: { readonly column: number; readonly gap: number };
  readonly to: { readonly column: number; readonly gap: number };
  readonly lane: number | null;
}

export interface ReturnPlan {
  readonly lines: readonly (PlannedLine | null)[];
  /** How many lanes the lines take above the now line. */
  readonly lanes: number;
}

/** Room for an arrowhead (8 px) after a rounded corner and a straight run. */
const HEAD_ROOM = 17;
const HEAD_ROOM_MAX = 24;
/** Room for the ring at a line's start. */
const START_ROOM = 9;
/** Between two ends beside one gap. */
const END_ROOM = 16;
const CORNER = 4;
/** Between two lines side by side, in a gap or on the lanes. */
const APART = 6;
export const RETURN_LANE = 10;

/** Lines with one key are one PR or step that goes to more than one batch: they share their way until they split. */
const keyOf = (r: RiverReturn) => `${r.kind}>${r.from.id}>${r.what}`;

/**
 * Which gaps each line runs in, by the columns of its ends alone: the nearest pair, one gap when they share it, else a
 * lane above the now line (`lanes`: whether there is room for one). Null when an end has no column or no gap beside it.
 */
export function planReturns(
  returns: readonly RiverReturn[],
  board: ReadonlyMap<string, number>,
  batches: ReadonlyMap<string, number>,
  columns: number,
  lanes: boolean,
): ReturnPlan {
  const taken: string[] = [];
  const gaps = (column: number) => [column + 1, column].filter((g) => g > 0 && g < columns);
  const lines = returns.map((r): PlannedLine | null => {
    const from = (r.kind === 'fix' ? board : batches).get(r.from.id);
    const to = r.to && batches.get(r.to.id);
    if (from === undefined || to === undefined) return null;
    const pair = gaps(from)
      .flatMap((a) => gaps(to).map((b) => [a, b] as const))
      .sort((p, q) => Math.abs(p[0] - p[1]) - Math.abs(q[0] - q[1]))[0];
    if (!pair) return null;
    const line = { from: { column: from, gap: pair[0] }, to: { column: to, gap: pair[1] } };
    if (pair[0] === pair[1]) return { ...line, lane: null };
    if (!lanes) return null;
    const key = keyOf(r);
    if (!taken.includes(key)) taken.push(key);
    return { ...line, lane: taken.indexOf(key) };
  });
  return { lines, lanes: taken.length };
}

/** An upright run in a gap, to keep the others off it. */
interface Track {
  readonly gap: number;
  readonly key: string;
  readonly x: number;
  readonly top: number;
  readonly bottom: number;
}

/**
 * F-033-T55: the corners of each planned line, from the edge of the card it leaves to the edge of the batch it enters;
 * null when a card is not drawn or its gap has no room left. Each upright run has a track of its own in its gap; of the
 * lines that enter batches on one side of a gap, the one that turns first runs nearest, so they do not cross. `laneTop`
 * is the y of the first lane.
 */
export function routeReturns(
  returns: readonly RiverReturn[],
  plan: ReturnPlan,
  boxes: ReadonlyMap<string, LineBox>,
  columns: readonly { readonly left: number; readonly right: number }[],
  laneTop: number,
): (readonly LinePoint[] | null)[] {
  const tracks: Track[] = [];
  const order = returns
    .map((r, i) => ({
      r,
      i,
      line: plan.lines[i],
      a: boxes.get(r.from.id),
      b: boxes.get(r.to?.id ?? ''),
    }))
    .filter((o) => o.line && o.a && o.b)
    .sort((p, q) => p.b!.top - q.b!.top);
  const out: (readonly LinePoint[] | null)[] = returns.map(() => null);
  /** The place of a line's end on its card's edge, clear of the rings and arrowheads on both sides of the gap. */
  const ends: { gap: number; key: string; y: number }[] = [];
  const place = (gap: number, key: string, box: LineBox) => {
    let y = Math.min(box.top + 20, box.bottom - 8);
    while (
      ends.some((e) => e.gap === gap && e.key !== key && Math.abs(e.y - y) < END_ROOM) &&
      y + END_ROOM <= box.bottom - 8
    )
      y += END_ROOM;
    ends.push({ gap, key, y });
    return y;
  };
  for (const { r, i, line, a, b } of order) {
    const { from, to, lane } = line!;
    const key = keyOf(r);
    const right = from.gap > from.column;
    const y = place(from.gap, `${key}>`, a!);
    const end = place(to.gap, `${key}>${r.to!.id}`, b!);
    const laneY = lane === null ? null : laneTop + RETURN_LANE * lane;
    /** The nearest free x in `gap`, going away from the card it must keep `room` to. */
    const track = (gap: number, near: 'left' | 'right', room: number, y1: number, y2: number) => {
      const left = columns[gap - 1]!.right;
      const edge = columns[gap]!.left;
      const lowest = left + (from.gap === gap && right ? START_ROOM : 3);
      const highest = edge - (from.gap === gap && !right ? START_ROOM : 3);
      const [top, bottom] = [Math.min(y1, y2), Math.max(y1, y2)];
      const mine = tracks.find((t) => t.gap === gap && t.key === key);
      const steps = Array.from({ length: Math.ceil((edge - left) / 2) }, (_, n) =>
        near === 'left' ? left + room + 2 * n : edge - room - 2 * n,
      );
      const x = [...(mine && steps.includes(mine.x) ? [mine.x] : []), ...steps].find(
        (x) =>
          x >= lowest &&
          x <= highest &&
          tracks.every(
            (t) =>
              t.gap !== gap ||
              t.key === key ||
              Math.abs(t.x - x) >= APART ||
              t.top > bottom + APART ||
              t.bottom < top - APART,
          ),
      );
      return x === undefined ? null : { gap, key, x, top, bottom };
    };
    const width = columns[to.gap]!.left - columns[to.gap - 1]!.right;
    const room = Math.max(HEAD_ROOM, Math.min(HEAD_ROOM_MAX, width - START_ROOM));
    const enter = to.gap > to.column ? 'left' : 'right';
    const down = track(to.gap, enter, room, laneY ?? y, end);
    const out1 = laneY === null ? down : track(from.gap, right ? 'left' : 'right', 13, y, laneY);
    if (!down || !out1) continue;
    tracks.push(down, ...(laneY === null ? [] : [out1]));
    const start: LinePoint = [right ? a!.right : a!.left, y];
    const stop: LinePoint = [enter === 'left' ? b!.right : b!.left, end];
    out[i] =
      laneY === null
        ? [start, [down.x, y], [down.x, end], stop]
        : [start, [out1.x, y], [out1.x, laneY], [down.x, laneY], [down.x, end], stop];
  }
  return out;
}

/**
 * F-033-T55 (owner 2026-12-22: "dots on nodes / divergences"): where lines of one project join or split, three or more
 * ends meeting: never a corner or a straight line. Lines of two projects are asked for apart: they only cross.
 */
export function lineNodes(paths: readonly (readonly LinePoint[])[]): LinePoint[] {
  const nodes = new Map<string, LinePoint>();
  for (const [x, y] of paths.flat()) {
    const ends = new Set<string>();
    for (const path of paths)
      path.slice(1).forEach(([bx, by], i) => {
        const [ax, ay] = path[i]!;
        if (ax === x && bx === x && Math.min(ay, by) <= y && Math.max(ay, by) >= y) {
          if (Math.min(ay, by) < y) ends.add('up');
          if (Math.max(ay, by) > y) ends.add('down');
        }
        if (ay === y && by === y && Math.min(ax, bx) <= x && Math.max(ax, bx) >= x) {
          if (Math.min(ax, bx) < x) ends.add('left');
          if (Math.max(ax, bx) > x) ends.add('right');
        }
      });
    if (ends.size > 2) nodes.set(`${x} ${y}`, [x, y]);
  }
  return [...nodes.values()];
}

/** The SVG path through `points`, its corners rounded but for those that are a node. */
export function linePath(points: readonly LinePoint[], nodes: readonly LinePoint[]): string {
  const node = ([x, y]: LinePoint) => nodes.some((n) => n[0] === x && n[1] === y);
  return points
    .map((p, i) => {
      const a = points[i - 1];
      const b = points[i + 1];
      if (!a) return `M${p.join(' ')}`;
      if (!b || node(p)) return `L${p.join(' ')}`;
      const toward = (q: LinePoint): LinePoint => {
        const length = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const k = Math.min(CORNER, length / 2) / length;
        return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      };
      return `L${toward(a).join(' ')}Q${p.join(' ')} ${toward(b).join(' ')}`;
    })
    .join('');
}
