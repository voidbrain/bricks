/** A foreign key target: the referenced table and optional column (falls back to its primary key). */
export interface SchemaForeignKey {
  readonly table: string;
  readonly column?: string;
}

/** One column of a database table. */
export interface SchemaColumn {
  readonly name: string;
  readonly type: string;
  readonly pk: boolean;
  readonly fk?: SchemaForeignKey;
}

/** One database table with its columns. */
export interface SchemaTable {
  readonly name: string;
  readonly columns: readonly SchemaColumn[];
}

/** One table box placed in diagram coordinates. */
export interface SchemaPlacedTable {
  readonly table: SchemaTable;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Zero-based layer from left (referenced) to right (referring), or null for unlinked tables below. */
  readonly layer: number | null;
}

/** One routed foreign key line from its column to the referenced column's row. */
export interface SchemaDiagramLine {
  readonly id: string;
  readonly fromTable: string;
  readonly fromColumn: string;
  readonly toTable: string;
  readonly toColumn: string;
  readonly name: string;
  readonly fromX: number;
  readonly fromY: number;
  readonly toX: number;
  readonly toY: number;
  readonly path: string;
}

/** The full deterministic layout of a schema diagram, in CSS pixels. */
export interface SchemaDiagramLayout {
  readonly width: number;
  readonly height: number;
  readonly tables: readonly SchemaPlacedTable[];
  readonly lines: readonly SchemaDiagramLine[];
}

export const SCHEMA_BOX_WIDTH = 240;
export const SCHEMA_HEADER_HEIGHT = 36;
export const SCHEMA_ROW_HEIGHT = 28;

const BOX_BORDER = 2;
const LAYER_GAP = 72;
const ROW_GAP = 24;
const SECTION_GAP = 40;
const PAD = 24;
const LOOP_EXTENT = 32;

const num = (v: number): string => String(Number(v.toFixed(2)));

function cubic(
  x1: number,
  y1: number,
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  x2: number,
  y2: number,
): string {
  const c1 = `${num(cx1)} ${num(cy1)}`;
  const c2 = `${num(cx2)} ${num(cy2)}`;
  return `M ${num(x1)} ${num(y1)} C ${c1} ${c2} ${num(x2)} ${num(y2)}`;
}

/**
 * Resolves the referenced column in `target`: the named column when present, otherwise its primary key
 * column (index -1 and empty name when the table has neither).
 */
export function resolveSchemaFkTarget(
  target: SchemaTable,
  column?: string,
): { readonly index: number; readonly name: string } {
  if (column) {
    const exact = target.columns.findIndex((c) => c.name === column);
    if (exact >= 0) return { index: exact, name: target.columns[exact]!.name };
  }
  const pk = target.columns.findIndex((c) => c.pk);
  if (pk >= 0) return { index: pk, name: target.columns[pk]!.name };
  return { index: -1, name: column ?? '' };
}

function columnCenterY(box: SchemaPlacedTable, columnIndex: number): number {
  if (columnIndex < 0) return box.y + 1 + SCHEMA_HEADER_HEIGHT / 2;
  return box.y + 1 + SCHEMA_HEADER_HEIGHT + columnIndex * SCHEMA_ROW_HEIGHT + SCHEMA_ROW_HEIGHT / 2;
}

/**
 * Lays out database tables in layers from left (referenced) to right (referring), with unlinked tables
 * in rows below and one SVG path per in-diagram foreign key. Deterministic, non-overlapping, pure.
 */
export function layoutSchemaDiagram(tables: readonly SchemaTable[]): SchemaDiagramLayout {
  if (!tables.length) return { width: 0, height: 0, tables: [], lines: [] };

  const uniqueTables: SchemaTable[] = [];
  const tableByName = new Map<string, SchemaTable>();
  const inputOrder = new Map<string, number>();
  for (const table of tables) {
    if (tableByName.has(table.name)) continue;
    inputOrder.set(table.name, uniqueTables.length);
    uniqueTables.push(table);
    tableByName.set(table.name, table);
  }

  // Directed graph for layering: referenced table -> referring table (excluding self-references).
  const connected = new Set<string>();
  const adj = new Map<string, string[]>();
  const rawInDegree = new Map<string, number>();
  const edgeSeen = new Set<string>();
  for (const t of uniqueTables) {
    adj.set(t.name, []);
    rawInDegree.set(t.name, 0);
  }

  for (const table of uniqueTables) {
    for (const col of table.columns) {
      const targetName = col.fk?.table;
      if (!targetName || !tableByName.has(targetName)) continue;
      connected.add(table.name);
      connected.add(targetName);
      if (targetName === table.name) continue;
      const key = `${targetName}\0${table.name}`;
      if (edgeSeen.has(key)) continue;
      edgeSeen.add(key);
      adj.get(targetName)!.push(table.name);
      rawInDegree.set(table.name, rawInDegree.get(table.name)! + 1);
    }
  }

  const connectedTables = uniqueTables.filter((t) => connected.has(t.name));
  const unlinkedTables = uniqueTables.filter((t) => !connected.has(t.name));

  // Break cycles deterministically with an iterative DFS starting from in-degree-0 roots first.
  const state = new Map<string, number>(); // 0 = unvisited, 1 = on stack, 2 = done
  const dagOut = new Map<string, string[]>();
  const dagIn = new Map<string, string[]>();
  const dagInDegree = new Map<string, number>();
  for (const t of connectedTables) {
    state.set(t.name, 0);
    dagOut.set(t.name, []);
    dagIn.set(t.name, []);
    dagInDegree.set(t.name, 0);
  }

  const starts = [
    ...connectedTables.filter((t) => rawInDegree.get(t.name) === 0),
    ...connectedTables.filter((t) => rawInDegree.get(t.name)! > 0),
  ];
  for (const start of starts) {
    if (state.get(start.name) !== 0) continue;
    const stack: { node: string; next: number }[] = [{ node: start.name, next: 0 }];
    state.set(start.name, 1);
    while (stack.length) {
      const frame = stack[stack.length - 1]!;
      const neighbors = adj.get(frame.node)!;
      if (frame.next < neighbors.length) {
        const next = neighbors[frame.next++]!;
        const s = state.get(next)!;
        if (s === 1) continue; // Back-edge: skip for layering so the remaining graph is a DAG.
        dagOut.get(frame.node)!.push(next);
        dagIn.get(next)!.push(frame.node);
        dagInDegree.set(next, dagInDegree.get(next)! + 1);
        if (s === 0) {
          state.set(next, 1);
          stack.push({ node: next, next: 0 });
        }
      } else {
        state.set(frame.node, 2);
        stack.pop();
      }
    }
  }

  // Assign layers via topological longest path so referenced tables sit left of referring tables.
  const layerOf = new Map<string, number>();
  const queue: string[] = [];
  for (const t of connectedTables) {
    layerOf.set(t.name, 0);
    if (dagInDegree.get(t.name) === 0) queue.push(t.name);
  }
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head]!;
    const nextLayer = layerOf.get(u)! + 1;
    for (const v of dagOut.get(u)!) {
      if (nextLayer > layerOf.get(v)!) layerOf.set(v, nextLayer);
      const deg = dagInDegree.get(v)! - 1;
      dagInDegree.set(v, deg);
      if (deg === 0) queue.push(v);
    }
  }

  const layers: SchemaTable[][] = [];
  for (const t of connectedTables) {
    const l = layerOf.get(t.name)!;
    while (layers.length <= l) layers.push([]);
    layers[l]!.push(t);
  }

  // Order tables inside each layer after layer 0 by the average vertical rank of their referenced tables.
  const orderInLayer = new Map<string, number>();
  layers.forEach((group, l) => {
    if (l > 0) {
      group.sort((a, b) => {
        const avg = (name: string) => {
          const parents = dagIn.get(name)!;
          if (!parents.length) return Number.POSITIVE_INFINITY;
          let sum = 0;
          for (const p of parents) sum += orderInLayer.get(p) ?? 0;
          return sum / parents.length;
        };
        return avg(a.name) - avg(b.name) || inputOrder.get(a.name)! - inputOrder.get(b.name)!;
      });
    }
    group.forEach((t, idx) => orderInLayer.set(t.name, idx));
  });

  const placed: SchemaPlacedTable[] = [];
  const placedByName = new Map<string, SchemaPlacedTable>();
  const boxHeight = (t: SchemaTable) =>
    SCHEMA_HEADER_HEIGHT + t.columns.length * SCHEMA_ROW_HEIGHT + BOX_BORDER;

  let layeredBottom = 0;
  layers.forEach((group, l) => {
    const x = PAD + l * (SCHEMA_BOX_WIDTH + LAYER_GAP);
    let y = PAD;
    for (const table of group) {
      const height = boxHeight(table);
      const item: SchemaPlacedTable = { table, x, y, width: SCHEMA_BOX_WIDTH, height, layer: l };
      placed.push(item);
      placedByName.set(table.name, item);
      y += height + ROW_GAP;
      if (item.y + height > layeredBottom) layeredBottom = item.y + height;
    }
  });

  if (unlinkedTables.length) {
    const startY = layers.length ? layeredBottom + SECTION_GAP : PAD;
    const cols = Math.max(layers.length || 1, Math.min(unlinkedTables.length, 4));
    let rowY = startY;
    for (let i = 0; i < unlinkedTables.length; i += cols) {
      const row = unlinkedTables.slice(i, i + cols);
      let rowHeight = 0;
      row.forEach((table, col) => {
        const height = boxHeight(table);
        const item: SchemaPlacedTable = {
          table,
          x: PAD + col * (SCHEMA_BOX_WIDTH + ROW_GAP),
          y: rowY,
          width: SCHEMA_BOX_WIDTH,
          height,
          layer: null,
        };
        placed.push(item);
        placedByName.set(table.name, item);
        if (height > rowHeight) rowHeight = height;
      });
      rowY += rowHeight + ROW_GAP;
    }
  }

  const lines: SchemaDiagramLine[] = [];
  let maxCurveX = 0;
  let maxCurveY = 0;

  for (const src of placed) {
    src.table.columns.forEach((col, colIndex) => {
      if (!col.fk) return;
      const dst = placedByName.get(col.fk.table);
      if (!dst) return;
      const resolved = resolveSchemaFkTarget(dst.table, col.fk.column);
      const fromY = columnCenterY(src, colIndex);
      const toY = columnCenterY(dst, resolved.index);
      let fromX: number;
      let toX: number;
      let path: string;

      if (src.table.name === dst.table.name) {
        fromX = src.x + src.width;
        toX = dst.x + dst.width;
        const bulgeX = fromX + LOOP_EXTENT;
        const spread = fromY === toY ? 14 : 0;
        path = cubic(fromX, fromY, bulgeX, fromY - spread, bulgeX, toY + spread, toX, toY);
        if (bulgeX > maxCurveX) maxCurveX = bulgeX;
        if (toY + spread > maxCurveY) maxCurveY = toY + spread;
      } else if (src.x > dst.x) {
        fromX = src.x;
        toX = dst.x + dst.width;
        const dx = Math.max(24, Math.min(80, Math.abs(fromX - toX) * 0.45));
        path = cubic(fromX, fromY, fromX - dx, fromY, toX + dx, toY, toX, toY);
      } else if (src.x < dst.x) {
        fromX = src.x + src.width;
        toX = dst.x;
        const dx = Math.max(24, Math.min(80, Math.abs(toX - fromX) * 0.45));
        path = cubic(fromX, fromY, fromX + dx, fromY, toX - dx, toY, toX, toY);
      } else {
        fromX = src.x + src.width;
        toX = dst.x + dst.width;
        const bulgeX = fromX + LOOP_EXTENT;
        path = cubic(fromX, fromY, bulgeX, fromY, bulgeX, toY, toX, toY);
        if (bulgeX > maxCurveX) maxCurveX = bulgeX;
      }

      const id = `${src.table.name}.${col.name}`;
      const targetRef = resolved.name ? `${dst.table.name}.${resolved.name}` : dst.table.name;
      lines.push({
        id,
        fromTable: src.table.name,
        fromColumn: col.name,
        toTable: dst.table.name,
        toColumn: resolved.name,
        name: `${id} → ${targetRef}`,
        fromX,
        fromY,
        toX,
        toY,
        path,
      });
    });
  }

  let maxRight = maxCurveX;
  let maxBottom = maxCurveY;
  for (const t of placed) {
    if (t.x + t.width > maxRight) maxRight = t.x + t.width;
    if (t.y + t.height > maxBottom) maxBottom = t.y + t.height;
  }

  return {
    width: maxRight + PAD,
    height: maxBottom + PAD,
    tables: placed,
    lines,
  };
}
