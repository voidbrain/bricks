/** A card's box in the river's own coordinates. */
export interface LineBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

type Point = readonly [number, number];

/** Offsets of the lanes inside a gutter, so parallel lines never share a path. */
const LANES = [0, -3, 3, -6, 6];
/** Cost of one bend, so a shorter route with fewer turns wins. */
const BEND = 8;

/**
 * B-040: routes each line from the bottom edge of the card it starts on (`from`, what is needed) to the top edge of
 * the card it ends on (`to`), in straight runs through the gaps between rows and the `gutters` between columns
 * (their x), never over a card (`boxes`: every card drawn, by id). Lines leaving or reaching one card get their own
 * points along its edge; a route that would cross a card or run along a line already drawn loses to one that does
 * not. Returns the SVG path of each line in order, or null when one of its cards is not drawn.
 */
export function routeLines(
  lines: readonly { readonly from: string; readonly to: string }[],
  boxes: ReadonlyMap<string, LineBox>,
  gutters: readonly number[],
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
  const lanes = gutters.flatMap((g) => LANES.map((d) => g + d));
  const done: (readonly [Point, Point])[] = [];

  return lines.map((l) => {
    const a = boxes.get(l.from);
    const b = boxes.get(l.to);
    if (!a || !b) return null;
    const out = slot(l, 'from');
    const into = slot(l, 'to');
    const x1 = a.left + ((a.right - a.left) * (out.i + 1)) / (out.n + 1);
    const x2 = b.left + ((b.right - b.left) * (into.i + 1)) / (into.n + 1);
    const y1 = a.bottom;
    const y2 = b.top;
    const ya = y1 + 1.5 * (out.i + 1);
    const yb = y2 - 4 - 1.5 * into.i;
    const routes: Point[][] = [
      [
        [x1, y1],
        [x1, ya],
        [x2, ya],
        [x2, y2],
      ],
      [
        [x1, y1],
        [x1, yb],
        [x2, yb],
        [x2, y2],
      ],
      ...lanes.map((g): Point[] => [
        [x1, y1],
        [x1, ya],
        [g, ya],
        [g, yb],
        [x2, yb],
        [x2, y2],
      ]),
    ];
    let best = pick(routes, cards, done);
    if (best.hits) {
      // Across columns with cards in between: down the gutter beside one card, across a free row, down beside the other.
      const rows = cards.flatMap((c) => [c.top - 2, c.bottom + 2, c.top - 5, c.bottom + 5]);
      const near = (x: number) =>
        [...lanes].sort((p, q) => Math.abs(p - x) - Math.abs(q - x)).slice(0, 10);
      const twice = near(x1).flatMap((g1) =>
        near(x2).flatMap((g2) =>
          rows.map((yc): Point[] => [
            [x1, y1],
            [x1, ya],
            [g1, ya],
            [g1, yc],
            [g2, yc],
            [g2, yb],
            [x2, yb],
            [x2, y2],
          ]),
        ),
      );
      const other = pick(twice, cards, done);
      if (other.cost < best.cost) best = other;
    }
    const points = best.points.filter(
      (p, i, all) => i === 0 || p[0] !== all[i - 1]![0] || p[1] !== all[i - 1]![1],
    );
    done.push(...segments(points));
    return 'M ' + points.map(([x, y]) => `${round(x)} ${round(y)}`).join(' L ');
  });
}

function pick(
  routes: readonly Point[][],
  cards: readonly LineBox[],
  done: readonly (readonly [Point, Point])[],
) {
  let best = { points: routes[0]!, hits: Infinity, cost: Infinity };
  for (const points of routes) {
    const segs = segments(points);
    let hits = 0;
    let shared = 0;
    let length = 0;
    for (const s of segs) {
      length += Math.abs(s[1][0] - s[0][0]) + Math.abs(s[1][1] - s[0][1]);
      for (const c of cards) if (crosses(s, c)) hits++;
      for (const t of done) shared += overlap(s, t);
    }
    const cost = hits * 1e6 + shared * 1e3 + length + segs.length * BEND;
    if (cost < best.cost) best = { points, hits, cost };
  }
  return best;
}

function segments(points: readonly Point[]): (readonly [Point, Point])[] {
  return points
    .slice(1)
    .map((q, i) => [points[i]!, q] as const)
    .filter(([p, q]) => p[0] !== q[0] || p[1] !== q[1]);
}

/** A run that enters a card's box (touching its edge is fine: lines start and end there). */
function crosses([[ax, ay], [bx, by]]: readonly [Point, Point], c: LineBox): boolean {
  return (
    Math.max(ax, bx) > c.left + 0.5 &&
    Math.min(ax, bx) < c.right - 0.5 &&
    Math.max(ay, by) > c.top + 0.5 &&
    Math.min(ay, by) < c.bottom - 0.5
  );
}

/** How long two runs lie on top of each other. */
function overlap(s: readonly [Point, Point], t: readonly [Point, Point]): number {
  const [[ax, ay], [bx, by]] = s;
  const [[cx, cy], [dx, dy]] = t;
  const run = (p: number, q: number, r: number, u: number) =>
    Math.max(
      0,
      Math.min(Math.max(p, q), Math.max(r, u)) - Math.max(Math.min(p, q), Math.min(r, u)),
    );
  if (ax === bx && cx === dx && Math.abs(ax - cx) < 1) return run(ay, by, cy, dy);
  if (ay === by && cy === dy && Math.abs(ay - cy) < 1) return run(ax, bx, cx, dx);
  return 0;
}

function round(n: number): number {
  return Math.round(n * 2) / 2;
}
