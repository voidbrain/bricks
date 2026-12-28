// F-017-T02, reworked in F-017-T04 and F-017-T08 (lines routed in the gaps) (owner decision 2026-12-02, nerv:F-164 Workshop v2): cards flow in queue order
// (rank), left to right then down, with dependency lines between them. Dependency depth is no layout axis.
// No framework imports, no graph library, no calendar dates, no three-point (PERT) estimates.

export type WorkGraphNodeState = 'done' | 'available' | 'locked' | 'blocked';
/** `to-verify` (F-017-T18): merged, only its closing left. */
export type WorkGraphKanbanColumn = 'in-progress' | 'in-pr' | 'to-verify' | 'planned' | 'done';
export type WorkGraphLayoutMode =
  'queue' | 'situation' | 'matrix' | 'treemap' | 'tree' | 'list' | 'fixed' | 'free';
export type WorkGraphMatrixRowBy = 'area' | 'project' | 'queue' | 'lane';
export type WorkGraphMatrixColumnBy = 'state' | 'kanban' | 'week';

export interface WorkGraphNode {
  id: string;
  /** F-017-T27: the host's short name for the node (for example the step ID without its project), in move and line names. */
  shortName?: string;
  label: string;
  /** F-017-T34: the host's accessible name for the node's card (for example title, state, queue and slack in words). */
  ariaLabel?: string;
  /** Queue order, 1 first. Ties break by id. */
  rank: number;
  remainingHours: number | null;
  actualHours: number | null;
  slack: number | null;
  state: WorkGraphNodeState;
  critical: boolean;
  link?: string | null;
  subtitle?: string;
  area?: string;
  project?: string;
  projectIcon?: string;
  queue?: string;
  /** F-017-T35: the group (a queue, an area) the Tree draws the step under, in the host's words; none has no group row. */
  group?: string;
  /** F-017-T16: who runs the step (agent, night, owner), in the host's words; the matrix can group rows by it. */
  lane?: string;
  kanban?: WorkGraphKanbanColumn;
  week?: string;
  /** F-006-T18: the step's category icon (a bricks icon name) and its label, shown on its card. */
  categoryIcon?: string;
  categoryLabel?: string;
  /** F-017-T25: the host's words for a step done but not finished (in an open PR, to verify); its card is striped. */
  waiting?: string;
  /** F-017-T32: false leaves this card's checkbox out (a done card the host cannot pick); the graph's `selectable` must be on too. */
  selectable?: boolean;
  /** F-017-T32: false leaves this card's ⋯ button and menu out; the graph's `menu` must be on too. */
  menu?: boolean;
  /** F-017-T31: the host's hover text for the step (what it waits on, its forecast start), passed to its card's title. */
  tooltip?: string;
  /** F-017-T10: caller-defined node kind (for example 'sephirah', 'note', 'box') and optional coordinates. */
  kind?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

export interface WorkGraphEdge {
  from: string;
  to: string;
  critical?: boolean;
  /** F-017-T10: caller-defined edge kind (for example 'dependency', 'order', 'route', 'arrow') and optional label. */
  kind?: string;
  label?: string;
  /** F-017-T29: what the line did, drawn apart in weight or dash and said in its name; none draws the plain line. */
  tone?: WorkGraphEdgeTone;
}

/** F-017-T29: `ok` (taken), `decision` (the decision colour), `dim` (conditional) or `faded` (not taken). */
export type WorkGraphEdgeTone = 'ok' | 'decision' | 'dim' | 'faded';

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
  /** F-017-T27: the host's card height in pixels (room for a title on up to three lines); 104 by default. */
  cardHeight?: number;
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

/** The first dependency cycle among the nodes, or null (F-017-T28: a folded graph asks for its steps' own). */
export function workGraphCycle(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
): string[] | null {
  const succs = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const e of edges) if (succs.has(e.to)) succs.get(e.from)?.push(e.to);
  return detectCycle([...succs.keys()], succs);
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
      height: options.cardHeight ?? CARD_H,
    };
  });
  return routePlacedNodes(placedNodes, edges, cols, rows, cycle, mode, shape);
}

function routePlacedNodes(
  placedNodes: WorkGraphPlacedNode[],
  edges: readonly WorkGraphEdge[],
  cols: number,
  rows: number,
  cycle: string[] | null,
  mode: WorkGraphLineMode,
  shape: WorkGraphLineShape,
): WorkGraphLayout {
  const colX = (c: number) => PAD + c * (WORK_GRAPH_CARD_WIDTH + COL_GAP);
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

  const cardH = placedNodes[0]?.height ?? CARD_H;
  const rowTop: number[] = [];
  let y = PAD;
  for (let r = 0; r < rows; r++) {
    y += gapHeights[r]!;
    rowTop.push(y);
    y += cardH;
  }
  for (const p of placedNodes) p.y = rowTop[p.row]!;
  const gapTop = (g: number) => (g === 0 ? PAD : rowTop[g - 1]! + cardH);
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

// --- F-017-T11: additional pure graph layouts ---

/** Situation tree: rows by dependency depth (roots at row 0), queue order (`rank`, then `id`) inside each row. */
export function layoutSituationTree(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
  options: WorkGraphLayoutOptions = {},
): WorkGraphLayout {
  const mode = options.lines ?? 'gaps';
  const shape = options.shape ?? 'rounded';
  if (!nodes.length) {
    return { width: 320, height: 120, columns: 1, nodes: [], edges: [], cycle: null };
  }
  const ids = new Set(nodes.map((n) => n.id));
  const preds = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  const succs = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (ids.has(e.from) && ids.has(e.to)) {
      preds.get(e.to)!.push(e.from);
      succs.get(e.from)!.push(e.to);
    }
  }
  const cycle = detectCycle([...ids], succs);

  const depth = new Map<string, number>();
  const visiting = new Set<string>();
  const depthOf = (id: string): number => {
    if (depth.has(id)) return depth.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const ps = preds.get(id) ?? [];
    const d = ps.length ? Math.max(...ps.map((p) => depthOf(p) + 1)) : 0;
    visiting.delete(id);
    depth.set(id, d);
    return d;
  };
  for (const n of nodes) depthOf(n.id);

  const byRow = new Map<number, WorkGraphNode[]>();
  for (const n of nodes) {
    const d = depth.get(n.id) ?? 0;
    const list = byRow.get(d) ?? [];
    list.push(n);
    byRow.set(d, list);
  }
  const maxRow = Math.max(...byRow.keys());
  const rows = maxRow + 1;
  let maxCols = 1;
  const colX = (c: number) => PAD + c * (WORK_GRAPH_CARD_WIDTH + COL_GAP);
  const placedNodes: WorkGraphPlacedNode[] = [];
  let index = 0;
  for (let r = 0; r < rows; r++) {
    const list = (byRow.get(r) ?? []).sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
    maxCols = Math.max(maxCols, list.length);
    list.forEach((node, column) => {
      placedNodes.push({
        node,
        index: index++,
        row: r,
        column,
        x: colX(column),
        y: 0,
        width: WORK_GRAPH_CARD_WIDTH,
        height: options.cardHeight ?? CARD_H,
      });
    });
  }
  return routePlacedNodes(placedNodes, edges, maxCols, rows, cycle, mode, shape);
}

export interface WorkGraphMatrixCell {
  column: string;
  nodes: WorkGraphNode[];
}

export interface WorkGraphMatrixRow {
  key: string;
  cells: WorkGraphMatrixCell[];
}

export interface WorkGraphMatrix {
  columns: string[];
  rows: WorkGraphMatrixRow[];
}

/** F-017-T17: the matrix row and column heads folded, by key; the host keeps it. */
export interface WorkGraphMatrixFold {
  rows: readonly string[];
  columns: readonly string[];
}

const STATE_COLUMNS: readonly WorkGraphNodeState[] = ['available', 'locked', 'blocked', 'done'];
const KANBAN_COLUMNS: readonly WorkGraphKanbanColumn[] = [
  'in-progress',
  'in-pr',
  'to-verify',
  'planned',
  'done',
];

/**
 * Matrix: rows by area, project, queue or lane; columns by state, Kanban or forecast week. With `toVerify: false` the
 * Kanban has no To verify column and its cards sit in Done.
 */
export function layoutMatrix(
  nodes: readonly WorkGraphNode[],
  options: { rowsBy: WorkGraphMatrixRowBy; columnsBy: WorkGraphMatrixColumnBy; toVerify?: boolean },
): WorkGraphMatrix {
  const toVerify = options.toVerify ?? true;
  const ordered = [...nodes].sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
  const rowKey = (n: WorkGraphNode): string => n[options.rowsBy] ?? 'unassigned';
  const colKey = (n: WorkGraphNode): string => {
    if (options.columnsBy === 'state') return n.state;
    if (options.columnsBy === 'kanban') {
      const column = n.kanban ?? (n.state === 'done' ? 'done' : 'planned');
      return column === 'to-verify' && !toVerify ? 'done' : column;
    }
    return n.week ?? 'unscheduled';
  };
  const columns: string[] =
    options.columnsBy === 'state'
      ? [...STATE_COLUMNS]
      : options.columnsBy === 'kanban'
        ? KANBAN_COLUMNS.filter((c) => toVerify || c !== 'to-verify')
        : [...new Set(ordered.map(colKey))].sort();
  const rowKeys = [...new Set(ordered.map(rowKey))].sort();
  const rows: WorkGraphMatrixRow[] = rowKeys.map((key) => {
    const inRow = ordered.filter((n) => rowKey(n) === key);
    return {
      key,
      cells: columns.map((column) => ({
        column,
        nodes: inRow.filter((n) => colKey(n) === column),
      })),
    };
  });
  return { columns, rows };
}

/** F-017-T12: 6 non-state theme tokens × 6 patterns so area colours never collide with ok/warn/danger state colours. */
export const WORK_GRAPH_AREA_COLORS = [
  'series-blue',
  'series-green',
  'series-orange',
  'info',
  'accent',
  'text-muted',
] as const;
/**
 * F-033-T30: `series-violet` is a slot a host may pick (NERV edges an owner check's card in it), outside the area cycle
 * above, so no area's colour changes.
 */
export type WorkGraphAreaColor = (typeof WORK_GRAPH_AREA_COLORS)[number] | 'series-violet';

export const WORK_GRAPH_AREA_PATTERNS = [
  'solid',
  'stripe',
  'dots',
  'diag',
  'grid',
  'band',
] as const;
export type WorkGraphAreaPattern = (typeof WORK_GRAPH_AREA_PATTERNS)[number];

export interface WorkGraphAreaStyle {
  area: string;
  colorSlot: WorkGraphAreaColor;
  pattern: WorkGraphAreaPattern;
  /** F-029-T16: a CSS custom property (such as `--app-area-2`) drawn instead of `colorSlot` by bx-step-card and bx-gantt (other parts still draw the slot). */
  colorToken?: string;
}

export interface WorkGraphAreaLegendItem extends WorkGraphAreaStyle {
  projectIcon?: string;
  projectLabel?: string;
}

/** Stable colour + pattern for an area ID across projects, ordered by the caller's `areaOrder`. */
export function workGraphAreaStyle(area: string, areaOrder: readonly string[]): WorkGraphAreaStyle {
  const idx = Math.max(0, areaOrder.indexOf(area));
  return {
    area,
    colorSlot: WORK_GRAPH_AREA_COLORS[idx % WORK_GRAPH_AREA_COLORS.length]!,
    pattern:
      WORK_GRAPH_AREA_PATTERNS[
        Math.floor(idx / WORK_GRAPH_AREA_COLORS.length) % WORK_GRAPH_AREA_PATTERNS.length
      ]!,
  };
}

/** Legend helper: one band per area on screen with its colour, pattern and optional project icon. */
export function workGraphAreaLegend(
  nodes: readonly WorkGraphNode[],
  areaOrder?: readonly string[],
): WorkGraphAreaLegendItem[] {
  const present = [...new Set(nodes.map((n) => n.area).filter((v): v is string => !!v))];
  const order = areaOrder?.length ? areaOrder : [...present].sort();
  return present
    .sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia < 0 ? 9999 : ia) - (ib < 0 ? 9999 : ib) || a.localeCompare(b);
    })
    .map((area) => {
      const sample =
        nodes.find((n) => n.area === area && n.projectIcon) ?? nodes.find((n) => n.area === area);
      return {
        ...workGraphAreaStyle(area, order),
        ...(sample?.projectIcon ? { projectIcon: sample.projectIcon } : {}),
        ...(sample?.project ? { projectLabel: sample.project } : {}),
      };
    });
}

export type WorkGraphTreemapColorBy = 'project' | 'area' | 'project-area' | 'category';
/** F-017-T19: what sizes a treemap box: its hours left (at least 1) or one step each. */
export type WorkGraphTreemapSizeBy = 'hours' | 'steps';
export const WORK_GRAPH_COLOR_SLOTS = [
  'accent',
  'ok',
  'warn',
  'info',
  'series-green',
  'series-orange',
  'series-blue',
  'danger',
] as const;
export type WorkGraphColorSlot = (typeof WORK_GRAPH_COLOR_SLOTS)[number];

export interface WorkGraphLegendItem {
  key: string;
  label: string;
  icon?: string;
  /** A category's bricks icon name (F-017-T19), drawn beside its label. */
  iconName?: string;
  tone: WorkGraphColorSlot;
}

export interface WorkGraphTreemapRect {
  node: WorkGraphNode;
  x: number;
  y: number;
  width: number;
  height: number;
  weight: number;
  /** Colour key (project or area) and semantic token slot, or null when uncoloured. */
  colorKey: string | null;
  tone: WorkGraphColorSlot | null;
  /** Top-level project colour slot when colouring projects on the outer box and areas inside (NERV#1192). */
  projectTone: WorkGraphColorSlot | null;
}

/** A node's category key: its label, else its icon name. */
function categoryKey(n: WorkGraphNode): string | undefined {
  return n.categoryLabel ?? n.categoryIcon;
}

/** Deterministic colour legend mapping each distinct project, area or category on screen to a theme token slot. */
export function workGraphColorLegend(
  nodes: readonly WorkGraphNode[],
  by: 'project' | 'area' | 'category',
): WorkGraphLegendItem[] {
  const keyOf = (n: WorkGraphNode) =>
    by === 'project' ? n.project : by === 'area' ? n.area : categoryKey(n);
  const keys = [...new Set(nodes.map(keyOf).filter((v): v is string => !!v))].sort();
  return keys.map((key, idx) => {
    const sample = nodes.find((n) => keyOf(n) === key);
    return {
      key,
      label: key,
      ...(by === 'project' && sample?.projectIcon ? { icon: sample.projectIcon } : {}),
      ...(by === 'category' && sample?.categoryIcon ? { iconName: sample.categoryIcon } : {}),
      tone: WORK_GRAPH_COLOR_SLOTS[idx % WORK_GRAPH_COLOR_SLOTS.length]!,
    };
  });
}

/**
 * Deterministic slice-and-dice treemap over nodes weighted by hours (minimum 1) or one step each, coloured by project,
 * area, project-then-area or category.
 */
export function layoutTreemap(
  nodes: readonly WorkGraphNode[],
  width: number,
  height: number,
  options: {
    colorBy?: WorkGraphTreemapColorBy;
    sizeBy?: WorkGraphTreemapSizeBy;
    /** The nodes the colours come from (all of them, when `nodes` is one drilled group), so tones match the legend. */
    colorNodes?: readonly WorkGraphNode[];
  } = {},
): WorkGraphTreemapRect[] {
  if (!nodes.length || width <= 0 || height <= 0) return [];
  const colorBy = options.colorBy ?? 'project';
  const colorNodes = options.colorNodes ?? nodes;
  const projectLegend = new Map(
    workGraphColorLegend(colorNodes, 'project').map((i) => [i.key, i.tone]),
  );
  const areaLegend = new Map(workGraphColorLegend(colorNodes, 'area').map((i) => [i.key, i.tone]));
  const categoryLegend = new Map(
    workGraphColorLegend(colorNodes, 'category').map((i) => [i.key, i.tone]),
  );
  const colorFor = (n: WorkGraphNode) => {
    if (colorBy === 'category') {
      const key = categoryKey(n) ?? null;
      return {
        colorKey: key,
        tone: key ? (categoryLegend.get(key) ?? null) : null,
        projectTone: null,
      };
    }
    const projectTone = n.project ? (projectLegend.get(n.project) ?? null) : null;
    if (colorBy === 'project')
      return { colorKey: n.project ?? null, tone: projectTone, projectTone };
    const areaTone = n.area ? (areaLegend.get(n.area) ?? null) : null;
    if (colorBy === 'area') return { colorKey: n.area ?? null, tone: areaTone, projectTone: null };
    return { colorKey: n.area ?? n.project ?? null, tone: areaTone ?? projectTone, projectTone };
  };
  const items = [...nodes]
    .map((node) => ({ node, weight: treemapWeight(node, options.sizeBy) }))
    .sort(
      (a, b) =>
        b.weight - a.weight || a.node.rank - b.node.rank || a.node.id.localeCompare(b.node.id),
    );
  return sliceAndDice(items, width, height).map(({ item, x, y, w, h }) => ({
    node: item.node,
    x,
    y,
    width: w,
    height: h,
    weight: item.weight,
    ...colorFor(item.node),
  }));
}

function treemapWeight(node: WorkGraphNode, sizeBy: WorkGraphTreemapSizeBy | undefined): number {
  return sizeBy === 'steps' ? 1 : Math.max(1, node.remainingHours ?? node.actualHours ?? 1);
}

/** Splits a box among weighted items, in their order, halving the list along the longer side each time. */
function sliceAndDice<T extends { weight: number }>(
  items: readonly T[],
  width: number,
  height: number,
): { item: T; x: number; y: number; w: number; h: number }[] {
  const out: { item: T; x: number; y: number; w: number; h: number }[] = [];
  const split = (list: readonly T[], x: number, y: number, w: number, h: number): void => {
    if (list.length === 1) {
      out.push({ item: list[0]!, x, y, w, h });
      return;
    }
    const total = list.reduce((s, i) => s + i.weight, 0);
    let acc = 0;
    let cut = 1;
    for (let i = 0; i < list.length - 1; i++) {
      acc += list[i]!.weight;
      cut = i + 1;
      if (acc >= total / 2) break;
    }
    const left = list.slice(0, cut);
    const right = list.slice(cut);
    const ratio = left.reduce((s, i) => s + i.weight, 0) / total;
    if (w >= h) {
      const lw = w * ratio;
      split(left, x, y, lw, h);
      split(right, x + lw, y, w - lw, h);
    } else {
      const lh = h * ratio;
      split(left, x, y, w, lh);
      split(right, x, y + lh, w, h - lh);
    }
  };
  if (items.length) split(items, 0, 0, width, height);
  return out;
}

/** F-017-T24: one group of a drilled treemap: its head's key, its box, and its tiles inside the box under the head. */
export interface WorkGraphTreemapGroup {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** The head's height: the asked head, shrunk to half the box when the box is shorter than twice the head. */
  head: number;
  /** Tiles placed inside the group's box, below the head. */
  rects: WorkGraphTreemapRect[];
}

/**
 * F-017-T24: the treemap at one drill level. `path` holds the project, then the area, opened so far (a node with none
 * is under `other`): with fewer than two, the level's nodes are grouped by the next key, each group a box with a head
 * `head` units tall over its tiles; with two, the area's steps fill the box as tiles. Colours come from every node.
 */
export function layoutTreemapLevel(
  nodes: readonly WorkGraphNode[],
  path: readonly string[],
  width: number,
  height: number,
  options: {
    colorBy?: WorkGraphTreemapColorBy;
    sizeBy?: WorkGraphTreemapSizeBy;
    other: string;
    head: number;
  },
): { groups: WorkGraphTreemapGroup[] | null; rects: WorkGraphTreemapRect[] } {
  const keyAt = (n: WorkGraphNode, depth: number) =>
    (depth === 0 ? n.project : n.area) ?? options.other;
  const level = nodes.filter((n) => path.every((key, depth) => keyAt(n, depth) === key));
  const tileOptions = { colorBy: options.colorBy, sizeBy: options.sizeBy, colorNodes: nodes };
  if (path.length >= 2)
    return { groups: null, rects: layoutTreemap(level, width, height, tileOptions) };
  const byKey = new Map<string, WorkGraphNode[]>();
  for (const n of level)
    byKey.set(keyAt(n, path.length), [...(byKey.get(keyAt(n, path.length)) ?? []), n]);
  const groups = [...byKey]
    .map(([key, members]) => ({
      key,
      members,
      weight: members.reduce((s, n) => s + treemapWeight(n, options.sizeBy), 0),
    }))
    .sort((a, b) => b.weight - a.weight || a.key.localeCompare(b.key));
  return {
    groups: sliceAndDice(groups, width, height).map(({ item, x, y, w, h }) => {
      const head = Math.min(options.head, h / 2);
      return {
        key: item.key,
        x,
        y,
        width: w,
        height: h,
        head,
        rects: layoutTreemap(item.members, w, h - head, tileOptions).map((r) => ({
          ...r,
          y: r.y + head,
        })),
      };
    }),
    rects: [],
  };
}

export interface WorkGraphTreeRow {
  node: WorkGraphNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
}

/** Indented tree rows: prerequisites leading to `goalId`, or downstream from roots when `goalId` is omitted. */
export function layoutTreeRows(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
  goalId?: string | null,
): WorkGraphTreeRow[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const byRank = (a: string, b: string) =>
    (byId.get(a)!.rank ?? 0) - (byId.get(b)!.rank ?? 0) || a.localeCompare(b);
  const childrenOf = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  const hasParent = new Set<string>();
  for (const e of edges) {
    if (!byId.has(e.from) || !byId.has(e.to)) continue;
    if (goalId) {
      childrenOf.get(e.to)!.push(e.from);
    } else {
      childrenOf.get(e.from)!.push(e.to);
      hasParent.add(e.to);
    }
  }
  const roots =
    goalId && byId.has(goalId)
      ? [goalId]
      : nodes
          .filter((n) => !hasParent.has(n.id))
          .map((n) => n.id)
          .sort(byRank);
  const out: WorkGraphTreeRow[] = [];
  const seen = new Set<string>();
  const walk = (id: string, depth: number, parentId: string | null) => {
    if (seen.has(id)) return;
    seen.add(id);
    const kids = [...new Set(childrenOf.get(id) ?? [])].sort(byRank);
    out.push({ node: byId.get(id)!, depth, parentId, hasChildren: kids.length > 0 });
    for (const k of kids) walk(k, depth + 1, id);
  };
  for (const r of roots) walk(r, 0, null);
  return out;
}

export interface WorkGraphTreeGroup {
  /** The nodes' `group`; null for the steps with none. */
  group: string | null;
  rows: WorkGraphTreeRow[];
}

/**
 * F-017-T35: tree rows under their node's `group`, the groups in the order of their first step (steps with no group
 * first). A row is indented under its parent only inside the same group; the others start their own branch, by rank.
 */
export function groupTreeRows(rows: readonly WorkGraphTreeRow[]): WorkGraphTreeGroup[] {
  const branches = new Map<string | null, WorkGraphTreeRow[][]>();
  const placed = new Map<string, { row: WorkGraphTreeRow; branch: WorkGraphTreeRow[] }>();
  for (const { node, parentId } of rows) {
    const group = node.group ?? null;
    const above = parentId === null ? undefined : placed.get(parentId);
    const parent = above && (above.row.node.group ?? null) === group ? above : null;
    const row = {
      node,
      depth: parent ? parent.row.depth + 1 : 0,
      parentId: parent ? parentId : null,
      hasChildren: false,
    };
    const branch = parent?.branch ?? [];
    branch.push(row);
    placed.set(node.id, { row, branch });
    if (parent) parent.row.hasChildren = true;
    else branches.set(group, [...(branches.get(group) ?? []), branch]);
  }
  const first = (g: WorkGraphTreeGroup) =>
    g.group === null ? -Infinity : Math.min(...g.rows.map((r) => r.node.rank));
  return [...branches]
    .map(([group, list]) => ({
      group,
      rows: list
        .sort(([a], [b]) => a!.node.rank - b!.node.rank || a!.node.id.localeCompare(b!.node.id))
        .flat(),
    }))
    .sort((a, b) => first(a) - first(b) || (a.group ?? '').localeCompare(b.group ?? ''));
}

export interface WorkGraphListRow {
  index: number;
  node: WorkGraphNode;
  dependsOn: string[];
  unlocks: string[];
}

/** Flat queue-ordered list rows with each step's upstream dependencies and downstream unlocks. */
export function layoutListRows(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
): WorkGraphListRow[] {
  const ordered = [...nodes].sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
  const preds = new Map<string, string[]>();
  const succs = new Map<string, string[]>();
  for (const e of edges) {
    preds.set(e.to, [...(preds.get(e.to) ?? []), e.from]);
    succs.set(e.from, [...(succs.get(e.from) ?? []), e.to]);
  }
  return ordered.map((node, index) => ({
    index,
    node,
    dependsOn: (preds.get(node.id) ?? []).sort(),
    unlocks: (succs.get(node.id) ?? []).sort(),
  }));
}

/** F-017-T10: fixed-map layout (for example Sephirot) placing nodes at caller `x`/`y` coordinates with direct typed edges. */
export function layoutFixedMap(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
): WorkGraphLayout {
  return layoutPositioned(nodes, edges, false);
}

/** F-017-T10: free-placement layout (for example Boards) honouring caller `x`/`y`/`width`/`height` with direct typed arrows. */
export function layoutFreePlacement(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
): WorkGraphLayout {
  return layoutPositioned(nodes, edges, true);
}

function layoutPositioned(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
  freeSize: boolean,
): WorkGraphLayout {
  if (!nodes.length) {
    return { width: 320, height: 120, columns: 1, nodes: [], edges: [], cycle: null };
  }
  const placedNodes: WorkGraphPlacedNode[] = nodes.map((node, index) => ({
    node,
    index,
    row: 0,
    column: index,
    x: node.x ?? PAD + (index % 3) * (WORK_GRAPH_CARD_WIDTH + COL_GAP),
    y: node.y ?? PAD + Math.floor(index / 3) * (CARD_H + ROW_GAP),
    width: freeSize && node.width ? node.width : WORK_GRAPH_CARD_WIDTH,
    height: freeSize && node.height ? node.height : CARD_H,
  }));
  const byId = new Map(placedNodes.map((p) => [p.node.id, p]));
  const placedEdges: WorkGraphPlacedEdge[] = [];
  for (const edge of edges) {
    const a = byId.get(edge.from);
    const b = byId.get(edge.to);
    if (!a || !b) continue;
    const points = cleanPoints([borderPoint(a, b), borderPoint(b, a)]);
    placedEdges.push({
      edge,
      path: pathOf(points, 'square'),
      critical: Boolean(edge.critical ?? (a.node.critical && b.node.critical)),
      points,
      box: boxOf(points),
    });
  }
  const width = Math.max(320, ...placedNodes.map((p) => p.x + p.width + PAD));
  const height = Math.max(120, ...placedNodes.map((p) => p.y + p.height + PAD));
  return { width, height, columns: 1, nodes: placedNodes, edges: placedEdges, cycle: null };
}

/** F-017-T28: a folded area's head in the graph view: its area and how many steps it holds. */
export interface WorkGraphAreaFold {
  readonly id: string;
  readonly area: string;
  readonly count: number;
}

/** The node id a folded area's head takes in the graph. */
export function workGraphFoldId(area: string): string {
  return `bx-area-fold:${area}`;
}

/**
 * F-017-T28: the graph with each `folded` area's steps replaced by one head node at the area's first rank (its
 * remaining hours summed, critical when any step is), every line into or out of the area drawn to the head once,
 * and lines inside the area left out; a merged line keeps its tone only when every line under it has that tone. No
 * step is dropped: each is counted in its head, and `headOf` gives the head a folded step is under.
 */
export function foldWorkGraphAreas(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
  folded: readonly string[],
): {
  nodes: WorkGraphNode[];
  edges: WorkGraphEdge[];
  heads: Map<string, WorkGraphAreaFold>;
  headOf: Map<string, string>;
} {
  const heads = new Map<string, WorkGraphAreaFold>();
  const headOf = new Map<string, string>();
  if (!folded.length) return { nodes: [...nodes], edges: [...edges], heads, headOf };
  const out: WorkGraphNode[] = [];
  for (const area of folded) {
    const steps = nodes.filter((n) => n.area === area);
    if (!steps.length) continue;
    const id = workGraphFoldId(area);
    for (const n of steps) headOf.set(n.id, id);
    heads.set(id, { id, area, count: steps.length });
    const hours = steps.map((n) => n.remainingHours).filter((h): h is number => h !== null);
    out.push({
      id,
      shortName: area,
      label: area,
      rank: Math.min(...steps.map((n) => n.rank)),
      remainingHours: hours.length ? hours.reduce((a, b) => a + b, 0) : null,
      actualHours: null,
      slack: null,
      state: steps.every((n) => n.state === 'done') ? 'done' : 'available',
      critical: steps.some((n) => n.critical),
      area,
    });
  }
  const kept = new Map<string, WorkGraphEdge>();
  for (const e of edges) {
    const from = headOf.get(e.from) ?? e.from;
    const to = headOf.get(e.to) ?? e.to;
    if (from === to) continue;
    const key = `${from}\u0000${to}\u0000${e.kind ?? ''}`;
    const same = kept.get(key);
    if (!same) kept.set(key, from === e.from && to === e.to ? e : { ...e, from, to });
    else
      kept.set(key, {
        ...same,
        tone: same.tone === e.tone ? e.tone : undefined,
        critical: same.critical || e.critical,
      });
  }
  return {
    nodes: [...nodes.filter((n) => !headOf.has(n.id)), ...out],
    edges: [...kept.values()],
    heads,
    headOf,
  };
}
