// F-017-T02: pure deterministic swimlane + dependency-layer layout for bx-work-graph.
// No framework imports, no graph library, no calendar dates, no three-point (PERT) estimates.

export type WorkGraphNodeState = 'done' | 'available' | 'locked' | 'blocked';

export interface WorkGraphNode {
  id: string;
  label: string;
  lane: string;
  remainingHours: number | null;
  actualHours: number | null;
  slack: number | null;
  state: WorkGraphNodeState;
  critical: boolean;
  link?: string | null;
  subtitle?: string;
  mustFollow?: readonly string[];
  mustPrecede?: readonly string[];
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
  lane: string;
  layer: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WorkGraphPlacedLane {
  id: string;
  label: string;
  y: number;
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
  lanes: WorkGraphPlacedLane[];
  nodes: WorkGraphPlacedNode[];
  edges: WorkGraphPlacedEdge[];
  cycle: string[] | null;
}

const NODE_W = 192;
const NODE_H = 66;
const COL_GAP = 48;
const ROW_GAP = 14;
const LANE_PAD = 12;
const LANE_LABEL_W = 108;
const PAD_X = 14;
const PAD_Y = 12;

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

export function layoutWorkGraph(
  nodes: readonly WorkGraphNode[],
  edges: readonly WorkGraphEdge[],
): WorkGraphLayout {
  if (!nodes.length) {
    return { width: 320, height: 120, lanes: [], nodes: [], edges: [], cycle: null };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const preds = new Map<string, string[]>();
  const succs = new Map<string, string[]>();
  for (const n of nodes) {
    preds.set(n.id, []);
    succs.set(n.id, []);
  }
  for (const e of edges) {
    if (nodeMap.has(e.from) && nodeMap.has(e.to)) {
      preds.get(e.to)!.push(e.from);
      succs.get(e.from)!.push(e.to);
    }
  }

  const cycle = detectCycle(
    nodes.map((n) => n.id),
    succs,
  );

  // Longest-path topological depth, cycle-safe.
  const depth = new Map<string, number>();
  const visiting = new Set<string>();
  const layerOf = (id: string): number => {
    const cached = depth.get(id);
    if (cached !== undefined) return cached;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    let maxP = -1;
    for (const p of preds.get(id) ?? []) {
      maxP = Math.max(maxP, layerOf(p));
    }
    visiting.delete(id);
    const d = maxP + 1;
    depth.set(id, d);
    return d;
  };
  for (const n of nodes) layerOf(n.id);

  const laneOrder = [...new Set(nodes.map((n) => n.lane))].sort((a, b) => a.localeCompare(b));
  const placedLanes: WorkGraphPlacedLane[] = [];
  const placedNodes: WorkGraphPlacedNode[] = [];
  let maxLayer = 0;
  let curY = PAD_Y;

  for (const laneId of laneOrder) {
    const inLane = nodes.filter((n) => n.lane === laneId);
    const byLayer = new Map<number, WorkGraphNode[]>();
    for (const n of inLane) {
      const l = depth.get(n.id) ?? 0;
      maxLayer = Math.max(maxLayer, l);
      const bucket = byLayer.get(l) ?? [];
      bucket.push(n);
      byLayer.set(l, bucket);
    }
    let maxStack = 1;
    for (const list of byLayer.values()) {
      list.sort((a, b) => Number(b.critical) - Number(a.critical) || a.id.localeCompare(b.id));
      maxStack = Math.max(maxStack, list.length);
    }
    const laneHeight = LANE_PAD * 2 + maxStack * NODE_H + (maxStack - 1) * ROW_GAP;
    placedLanes.push({ id: laneId, label: laneId, y: curY, height: laneHeight });

    for (const [layer, list] of [...byLayer.entries()].sort((a, b) => a[0] - b[0])) {
      list.forEach((node, idx) => {
        placedNodes.push({
          node,
          lane: laneId,
          layer,
          x: PAD_X + LANE_LABEL_W + layer * (NODE_W + COL_GAP),
          y: curY + LANE_PAD + idx * (NODE_H + ROW_GAP),
          width: NODE_W,
          height: NODE_H,
        });
      });
    }
    curY += laneHeight + 8;
  }

  const placedById = new Map(placedNodes.map((p) => [p.node.id, p]));
  const placedEdges: WorkGraphPlacedEdge[] = [];
  for (const edge of edges) {
    const a = placedById.get(edge.from);
    const b = placedById.get(edge.to);
    if (!a || !b) continue;
    const x1 = a.x + a.width;
    const y1 = a.y + a.height / 2;
    const x2 = b.x;
    const y2 = b.y + b.height / 2;
    const dx = Math.max(28, Math.abs(x2 - x1) * 0.45);
    const path =
      x2 >= x1
        ? `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
        : `M ${x1} ${y1} C ${x1 + 36} ${y1 - 36}, ${x2 - 36} ${y2 - 36}, ${x2} ${y2}`;
    placedEdges.push({
      edge,
      path,
      critical: Boolean(edge.critical ?? (a.node.critical && b.node.critical)),
    });
  }

  const width = PAD_X * 2 + LANE_LABEL_W + (maxLayer + 1) * NODE_W + maxLayer * COL_GAP;
  const height = Math.max(120, curY + PAD_Y);
  return { width, height, lanes: placedLanes, nodes: placedNodes, edges: placedEdges, cycle };
}
