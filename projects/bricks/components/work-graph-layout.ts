// F-017-T02, reworked in F-017-T04 and F-017-T08 (lines routed in the gaps) (owner decision 2026-12-02, nerv:F-164 Workshop v2): cards flow in queue order
// (rank), left to right then down, with dependency lines between them. Dependency depth is no layout axis.
// No framework imports, no graph library, no calendar dates, no three-point (PERT) estimates.

export type WorkGraphNodeState = 'done' | 'available' | 'locked' | 'blocked';

export interface WorkGraphNode {
  id: string;
  label: string;
  /** Queue order, 1 first. Ties break by id. */
  rank: number;
  remainingHours: number | null;
  actualHours: number | null;
  slack: number | null;
  state: WorkGraphNodeState;
  critical: boolean;
  link?: string | null;
  subtitle?: string;
}

export interface WorkGraphEdge {
  from: string;
  to: string;
  critical?: boolean;
}

export interface WorkGraphProblem {
  kind: string;
  message: string;
}

export interface WorkGraphPlacedNode {
  node: WorkGraphNode;
  /** Position in queue order, 0 first. */
  index: number;
  row: number;
  column: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WorkGraphPoint {
  x: number;
  y: number;
}

export interface WorkGraphBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WorkGraphPlacedEdge {
  edge: WorkGraphEdge;
  path: string;
  critical: boolean;
  /** The line's corners, from the source card's border to the target card's border. */
  points: WorkGraphPoint[];
  /** The smallest box holding the line, to draw only the lines on screen. */
  box: WorkGraphBox;
}

/** `gaps`: lines run through the gaps between cards; `under`: straight lines under the cards. */
export type WorkGraphLineMode = 'gaps' | 'under';
/** `rounded`: straight segments with small rounded corners; `square`: right angles. */
export type WorkGraphLineShape = 'rounded' | 'square';

export interface WorkGraphLayoutOptions {
  lines?: WorkGraphLineMode;
  shape?: WorkGraphLineShape;
}

export interface WorkGraphLayout {
  width: number;
  height: number;
  columns: number;
  nodes: WorkGraphPlacedNode[];
  edges: WorkGraphPlacedEdge[];
  cycle: string[] | null;
}

export const WORK_GRAPH_CARD_WIDTH = 224;
const CARD_H = 104;
const COL_GAP = 40;
const ROW_GAP = 40;
const PAD = 12;
/** Space between lines that share a gap. */
const LANE = 10;
/** Space between lines that leave or reach one side of a card. */
const PORT = 12;
const RADIUS = 6;

/** How many card columns fit in `width` pixels (at least one). */
export function workGraphColumns(width: number): number {
  return Math.max(1, Math.floor((width - PAD * 2 + COL_GAP) / (WORK_GRAPH_CARD_WIDTH + COL_GAP)));
}

function detectCycle(
  nodeIds: readonly string[],
  adj: ReadonlyMap<string, readonly string[]>,
): string[] | null {
  const color = new Map<string, number>(); // 0 = white, 1 = gray, 2 = black
  const parent = new Map<string, string>();

  const dfs = (u: string): string[] | null => {
    color.set(u, 1);
    for (const v of adj.get(u) ?? []) {
      const c = color.get(v) ?? 0;
      if (c === 1) {
        const cycle = [v, u];
        let cur = parent.get(u);
        while (cur && cur !== v) {
          cycle.push(cur);
          cur = parent.get(cur);
        }
        return cycle.reverse();
      }
      if (c === 0) {
        parent.set(v, u);
        const found = dfs(v);
        if (found) return found;
      }
    }
    color.set(u, 2);
    return null;
  };

  for (const id of [...nodeIds].sort()) {
    if ((color.get(id) ?? 0) === 0) {
      const found = dfs(id);
      if (found) return found;
    }
  }
  return null;
}

type Side = 'top' | 'bottom' | 'left' | 'right';

interface Route {
  edge: WorkGraphEdge;
  a: WorkGraphPlacedNode;
  b: WorkGraphPlacedNode;
  /** Cards side by side in one row: one straight line between them. */
  beside: boolean;
  fromSide: Side;
  toSide: Side;
  /** Row gap the line leaves into and the row gap it reaches its target from (gap r sits above row r). */
  gapFrom: number;
  gapTo: number;
  /** Column gap k (between columns k-1 and k) the line runs down or up in, when the two row gaps differ. */
  colGap: number | null;
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  xc: number;
}

/** Greedy interval colouring: lines whose stretches overlap get different tracks. */
function assignTracks(spans: { lo: number; hi: number; set: (track: number) => void }[]): number {
  const ends: number[] = [];
  for (const s of [...spans].sort((p, q) => p.lo - q.lo || p.hi - q.hi)) {
    let t = ends.findIndex((end) => end < s.lo);
    if (t < 0) t = ends.push(0) - 1;
    ends[t] = s.hi;
    s.set(t);
  }
  return ends.length;
}

function cleanPoints(points: WorkGraphPoint[]): WorkGraphPoint[] {
  const out: WorkGraphPoint[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && last.x === p.x && last.y === p.y) continue;
    const prev = out[out.length - 2];
    if (
      prev &&
      last &&
      ((prev.x === last.x && last.x === p.x) || (prev.y === last.y && last.y === p.y))
    ) {
      out[out.length - 1] = p;
      continue;
    }
    out.push(p);
  }
  return out;
}

const num = (v: number) => String(Number(v.toFixed(2)));

function pathOf(points: readonly WorkGraphPoint[], shape: WorkGraphLineShape): string {
  const first = points[0]!;
  let d = `M ${num(first.x)} ${num(first.y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [a, p, b] = [points[i - 1]!, points[i]!, points[i + 1]!];
    if (shape === 'square') {
      d += ` L ${num(p.x)} ${num(p.y)}`;
      continue;
    }
    const la = Math.hypot(a.x - p.x, a.y - p.y);
    const lb = Math.hypot(b.x - p.x, b.y - p.y);
    const r = Math.min(RADIUS, la / 2, lb / 2);
    const p1 = { x: p.x + ((a.x - p.x) / la) * r, y: p.y + ((a.y - p.y) / la) * r };
    const p2 = { x: p.x + ((b.x - p.x) / lb) * r, y: p.y + ((b.y - p.y) / lb) * r };
    d += ` L ${num(p1.x)} ${num(p1.y)} Q ${num(p.x)} ${num(p.y)} ${num(p2.x)} ${num(p2.y)}`;
  }
  const last = points[points.length - 1]!;
  return `${d} L ${num(last.x)} ${num(last.y)}`;
}

function boxOf(points: readonly WorkGraphPoint[]): WorkGraphBox {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** Where the straight line from the centre of `from` towards `to` leaves the card `from`. */
function borderPoint(from: WorkGraphPlacedNode, to: WorkGraphPlacedNode): WorkGraphPoint {
  const cx = from.x + from.width / 2;
  const cy = from.y + from.height / 2;
  const dx = to.x + to.width / 2 - cx;
  const dy = to.y + to.height / 2 - cy;
  if (!dx && !dy) return { x: cx, y: from.y };
  const t = Math.min(
    dx ? from.width / 2 / Math.abs(dx) : Infinity,
    dy ? from.height / 2 / Math.abs(dy) : Infinity,
  );
  return { x: cx + dx * t, y: cy + dy * t };
}

/**
 * Places cards by queue order in `columns` columns and draws a line per dependency. Deterministic.
 * With `lines: 'gaps'` (the default) a line runs in straight segments through the gaps between rows and columns,
 * never across a card; lines sharing a gap are spaced apart and a row gap grows with the lines that run in it.
 * With `lines: 'under'` each line is one straight segment between the two cards, drawn under them by the host.
 */
export function layoutWorkGraph(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
  columns: number,
  options: WorkGraphLayoutOptions = {},
): WorkGraphLayout {
  const cols = Math.max(1, Math.floor(columns));
  const mode = options.lines ?? 'gaps';
  const shape = options.shape ?? 'rounded';
  if (!nodes.length) {
    return { width: 320, height: 120, columns: cols, nodes: [], edges: [], cycle: null };
  }

  const ids = new Set(nodes.map((n) => n.id));
  const succs = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (ids.has(e.from) && ids.has(e.to)) succs.get(e.from)!.push(e.to);
  }
  const cycle = detectCycle([...ids], succs);

  const ordered = [...nodes].sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
  const rows = Math.ceil(ordered.length / cols);
  const colX = (c: number) => PAD + c * (WORK_GRAPH_CARD_WIDTH + COL_GAP);
  const placedNodes: WorkGraphPlacedNode[] = ordered.map((node, index) => {
    const row = Math.floor(index / cols);
    const column = index % cols;
    return {
      node,
      index,
      row,
      column,
      x: colX(column),
      y: 0,
      width: WORK_GRAPH_CARD_WIDTH,
      height: CARD_H,
    };
  });
  const placedById = new Map(placedNodes.map((p) => [p.node.id, p]));

  const routes: Route[] = [];
  for (const edge of edges) {
    const a = placedById.get(edge.from);
    const b = placedById.get(edge.to);
    if (!a || !b) continue;
    const beside = a.row === b.row && b.column === a.column + 1;
    const down = b.row > a.row;
    const up = b.row < a.row;
    const gapFrom = down ? a.row + 1 : a.row;
    const gapTo = up ? b.row + 1 : b.row;
    let colGap: number | null = null;
    if (mode === 'gaps' && !beside && gapFrom !== gapTo) {
      const ax = a.x + a.width / 2;
      const choices = cols === 1 ? [1] : [b.column, b.column + 1].filter((k) => k >= 1 && k < cols);
      colGap = choices.reduce((best, k) =>
        Math.abs(colX(k) - COL_GAP / 2 - ax) < Math.abs(colX(best) - COL_GAP / 2 - ax) ? k : best,
      );
    }
    routes.push({
      edge,
      a,
      b,
      beside,
      fromSide: beside ? 'right' : down ? 'bottom' : 'top',
      toSide: beside ? 'left' : up ? 'bottom' : 'top',
      gapFrom,
      gapTo,
      colGap,
      x1: 0,
      x2: 0,
      y1: 0,
      y2: 0,
      xc: 0,
    });
  }

  const gapHeights = Array.from({ length: rows }, () => ROW_GAP);
  const gapTracks = Array.from({ length: rows }, () => 0);
  /** Per route, the track of its first and (with a column gap) second horizontal stretch. */
  const rowTracks: number[] = [];
  if (mode === 'gaps') {
    // Lines in one column gap, each on its own track where their stretches overlap.
    const byColGap = new Map<number, Route[]>();
    for (const r of routes) {
      if (r.colGap !== null) byColGap.set(r.colGap, [...(byColGap.get(r.colGap) ?? []), r]);
    }
    for (const [k, list] of byColGap) {
      const tracks: number[] = [];
      const count = assignTracks(
        list.map((r, i) => ({
          lo: Math.min(r.gapFrom, r.gapTo),
          hi: Math.max(r.gapFrom, r.gapTo),
          set: (t: number) => (tracks[i] = t),
        })),
      );
      list.forEach(
        (r, i) => (r.xc = colX(k) - COL_GAP + ((tracks[i]! + 1) * COL_GAP) / (count + 1)),
      );
    }

    // Ports: lines leaving or reaching one side of a card are spread along it, ordered by where they head.
    const ports = new Map<string, { r: Route; end: 'from' | 'to'; key: number }[]>();
    const addPort = (
      card: WorkGraphPlacedNode,
      side: Side,
      r: Route,
      end: 'from' | 'to',
      key: number,
    ) => {
      const k = `${card.node.id}\u0000${side}`;
      ports.set(k, [...(ports.get(k) ?? []), { r, end, key }]);
    };
    routes.forEach((r, i) => {
      const bx = r.b.x + r.b.width / 2;
      const ax = r.a.x + r.a.width / 2;
      addPort(r.a, r.fromSide, r, 'from', r.beside ? i : r.colGap !== null ? r.xc : bx);
      addPort(r.b, r.toSide, r, 'to', r.beside ? i : r.colGap !== null ? r.xc : ax);
    });
    for (const [k, list] of ports) {
      const side = k.slice(k.indexOf('\u0000') + 1) as Side;
      const card = list[0]!.end === 'from' ? list[0]!.r.a : list[0]!.r.b;
      const along = side === 'left' || side === 'right' ? card.height : card.width;
      const step = Math.min(PORT, (along - 4 * RADIUS) / list.length);
      // Bottom and top ports sit on different offsets, so a line leaving a card never runs on top of one
      // reaching the card below it.
      const shift = side === 'bottom' ? -step / 6 : side === 'top' ? step / 6 : 0;
      list
        .sort((p, q) => p.key - q.key)
        .forEach((p, i) => {
          const offset = (i - (list.length - 1) / 2) * step + shift;
          if (side === 'left' || side === 'right') {
            p.r.y1 = p.r.y2 = card.height / 2 + offset;
          } else if (p.end === 'from') {
            p.r.x1 = card.x + card.width / 2 + offset;
          } else {
            p.r.x2 = card.x + card.width / 2 + offset;
          }
        });
    }

    // Row gap tracks: horizontal stretches that overlap get different tracks; the gap grows to hold them.
    const byGap = new Map<number, { lo: number; hi: number; set: (t: number) => void }[]>();
    const addSpan = (gap: number, x1: number, x2: number, set: (t: number) => void) =>
      byGap.set(gap, [
        ...(byGap.get(gap) ?? []),
        { lo: Math.min(x1, x2) - 1, hi: Math.max(x1, x2) + 1, set },
      ]);
    routes.forEach((r, i) => {
      if (r.beside) return;
      addSpan(r.gapFrom, r.x1, r.colGap !== null ? r.xc : r.x2, (t) => (rowTracks[i * 2] = t));
      if (r.colGap !== null) addSpan(r.gapTo, r.xc, r.x2, (t) => (rowTracks[i * 2 + 1] = t));
    });
    for (const [gap, spans] of byGap) {
      gapTracks[gap] = assignTracks(spans);
      gapHeights[gap] = Math.max(ROW_GAP, (gapTracks[gap] + 1) * LANE);
    }
  }

  const rowTop: number[] = [];
  let y = PAD;
  for (let r = 0; r < rows; r++) {
    y += gapHeights[r]!;
    rowTop.push(y);
    y += CARD_H;
  }
  for (const p of placedNodes) p.y = rowTop[p.row]!;
  const gapTop = (g: number) => (g === 0 ? PAD : rowTop[g - 1]! + CARD_H);
  const trackY = (g: number, track: number) =>
    gapTop(g) + ((track + 1) * gapHeights[g]!) / (gapTracks[g]! + 1);

  const placedEdges: WorkGraphPlacedEdge[] = routes.map((r, i) => {
    const { a, b } = r;
    let points: WorkGraphPoint[];
    if (mode === 'under') {
      points = [borderPoint(a, b), borderPoint(b, a)];
    } else if (r.beside) {
      points = [
        { x: a.x + a.width, y: a.y + r.y1 },
        { x: b.x, y: b.y + r.y2 },
      ];
    } else {
      const start = { x: r.x1, y: r.fromSide === 'bottom' ? a.y + a.height : a.y };
      const end = { x: r.x2, y: r.toSide === 'bottom' ? b.y + b.height : b.y };
      const t1 = trackY(r.gapFrom, rowTracks[i * 2]!);
      points =
        r.colGap === null
          ? [start, { x: r.x1, y: t1 }, { x: r.x2, y: t1 }, end]
          : [
              start,
              { x: r.x1, y: t1 },
              { x: r.xc, y: t1 },
              { x: r.xc, y: trackY(r.gapTo, rowTracks[i * 2 + 1]!) },
              { x: r.x2, y: trackY(r.gapTo, rowTracks[i * 2 + 1]!) },
              end,
            ];
    }
    points = cleanPoints(points);
    return {
      edge: r.edge,
      path: pathOf(points, shape),
      critical: Boolean(r.edge.critical ?? (a.node.critical && b.node.critical)),
      points,
      box: boxOf(points),
    };
  });

  const usedCols = Math.min(cols, placedNodes.length);
  const sideChannel = cols === 1 && routes.some((r) => r.colGap !== null) ? COL_GAP : 0;
  return {
    width: PAD * 2 + usedCols * WORK_GRAPH_CARD_WIDTH + (usedCols - 1) * COL_GAP + sideChannel,
    height: y + PAD,
    columns: cols,
    nodes: placedNodes,
    edges: placedEdges,
    cycle,
  };
}
