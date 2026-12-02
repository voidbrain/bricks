// F-017-T02, reworked in F-017-T04 (owner decision 2026-12-02, nerv:F-164 Workshop v2): cards flow in queue order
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

export interface WorkGraphPlacedEdge {
  edge: WorkGraphEdge;
  path: string;
  critical: boolean;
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

function edgePath(a: WorkGraphPlacedNode, b: WorkGraphPlacedNode): string {
  if (a.row === b.row && b.column === a.column + 1) {
    const y = a.y + a.height / 2;
    return `M ${a.x + a.width} ${y} L ${b.x} ${y}`;
  }
  if (a.row === b.row) {
    // Arc through the gap above the row, so the line never crosses the cards between.
    const x1 = a.x + a.width / 2;
    const x2 = b.x + b.width / 2;
    const top = a.y - ROW_GAP * 0.7;
    return `M ${x1} ${a.y} C ${x1} ${top}, ${x2} ${top}, ${x2} ${b.y}`;
  }
  if (a.row === b.row - 1 && a.column === b.column) {
    const x = a.x + a.width / 2;
    return `M ${x} ${a.y + a.height} L ${x} ${b.y}`;
  }
  const down = b.row > a.row;
  const x1 = a.x + a.width / 2;
  const y1 = down ? a.y + a.height : a.y;
  const x2 = b.x + b.width / 2;
  const y2 = down ? b.y : b.y + b.height;
  const bend = (down ? 1 : -1) * ROW_GAP * 0.8;
  return `M ${x1} ${y1} C ${x1} ${y1 + bend}, ${x2} ${y2 - bend}, ${x2} ${y2}`;
}

/** Places cards by queue order in `columns` columns and draws a line per dependency. Deterministic. */
export function layoutWorkGraph(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
  columns: number,
): WorkGraphLayout {
  const cols = Math.max(1, Math.floor(columns));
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
  const placedNodes: WorkGraphPlacedNode[] = ordered.map((node, index) => {
    const row = Math.floor(index / cols);
    const column = index % cols;
    return {
      node,
      index,
      row,
      column,
      x: PAD + column * (WORK_GRAPH_CARD_WIDTH + COL_GAP),
      y: PAD + ROW_GAP + row * (CARD_H + ROW_GAP),
      width: WORK_GRAPH_CARD_WIDTH,
      height: CARD_H,
    };
  });

  const placedById = new Map(placedNodes.map((p) => [p.node.id, p]));
  const placedEdges: WorkGraphPlacedEdge[] = [];
  for (const edge of edges) {
    const a = placedById.get(edge.from);
    const b = placedById.get(edge.to);
    if (!a || !b) continue;
    placedEdges.push({
      edge,
      path: edgePath(a, b),
      critical: Boolean(edge.critical ?? (a.node.critical && b.node.critical)),
    });
  }

  const usedCols = Math.min(cols, placedNodes.length);
  const rows = Math.ceil(placedNodes.length / cols);
  return {
    width: PAD * 2 + usedCols * WORK_GRAPH_CARD_WIDTH + (usedCols - 1) * COL_GAP,
    height: PAD * 2 + ROW_GAP + rows * CARD_H + (rows - 1) * ROW_GAP,
    columns: cols,
    nodes: placedNodes,
    edges: placedEdges,
    cycle,
  };
}
