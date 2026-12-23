import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { iconPaths } from '@voidbrain/bricks/foundations';
import {
  BxWorkGraph,
  layoutFixedMap,
  layoutFreePlacement,
  layoutListRows,
  layoutMatrix,
  layoutSituationTree,
  layoutTreeRows,
  layoutTreemap,
  layoutTreemapLevel,
  layoutWorkGraph,
  workGraphAreaLegend,
  workGraphAreaStyle,
  workGraphColorLegend,
  WORK_GRAPH_AREA_COLORS,
  WORK_GRAPH_AREA_PATTERNS,
  type WorkGraphEdge,
  type WorkGraphLabels,
  type WorkGraphLayoutMode,
  type WorkGraphMatrixColumnBy,
  type WorkGraphMatrixFold,
  type WorkGraphMatrixRowBy,
  type WorkGraphNode,
  type WorkGraphTreemapSizeBy,
} from './work-graph';

function node(id: string, over: Partial<WorkGraphNode> = {}): WorkGraphNode {
  return {
    id,
    label: `Step ${id}`,
    rank: 1,
    remainingHours: 2,
    actualHours: null,
    slack: 0,
    state: 'available',
    critical: false,
    ...over,
  };
}

describe('Work graph pure layouts (F-017-T11)', () => {
  const sampleNodes: WorkGraphNode[] = [
    node('A', {
      rank: 2,
      area: 'ui',
      project: 'bricks',
      queue: 'Q1',
      kanban: 'done',
      state: 'done',
      week: '2026-W50',
      remainingHours: 0,
      actualHours: 3,
    }),
    node('B', {
      rank: 1,
      area: 'core',
      project: 'nerv',
      queue: 'Q1',
      kanban: 'in-progress',
      state: 'available',
      week: '2026-W50',
      remainingHours: 4,
    }),
    node('C', {
      rank: 3,
      area: 'ui',
      project: 'bricks',
      queue: 'Q2',
      kanban: 'in-pr',
      state: 'locked',
      week: '2026-W51',
      remainingHours: 2,
    }),
    node('D', {
      rank: 4,
      area: 'core',
      project: 'nerv',
      queue: 'Q2',
      kanban: 'planned',
      state: 'blocked',
      week: '2026-W51',
      remainingHours: 6,
    }),
  ];
  const sampleEdges: WorkGraphEdge[] = [
    { from: 'A', to: 'C' },
    { from: 'B', to: 'C' },
    { from: 'C', to: 'D' },
  ];

  it('layoutSituationTree puts each dependency depth on its own row, sorted by queue rank inside', () => {
    const res = layoutSituationTree(sampleNodes, sampleEdges);
    const byId = new Map(res.nodes.map((p) => [p.node.id, p]));
    expect(byId.get('B')!.row).toBe(0);
    expect(byId.get('A')!.row).toBe(0);
    // B has rank 1, A has rank 2 -> B comes before A in depth 0
    expect(byId.get('B')!.column).toBe(0);
    expect(byId.get('A')!.column).toBe(1);
    expect(byId.get('C')!.row).toBe(1);
    expect(byId.get('D')!.row).toBe(2);
    expect(res.edges.length).toBe(3);
    expect(res.cycle).toBeNull();
  });

  it('layoutMatrix groups rows by area, project or queue and columns by state, kanban or week', () => {
    const kanban = layoutMatrix(sampleNodes, { rowsBy: 'area', columnsBy: 'kanban' });
    // F-017-T18: a To verify column (merged, only its closing left) right after In PR.
    expect(kanban.columns).toEqual(['in-progress', 'in-pr', 'to-verify', 'planned', 'done']);
    expect(kanban.rows.map((r) => r.key)).toEqual(['core', 'ui']);
    const uiRow = kanban.rows.find((r) => r.key === 'ui')!;
    expect(uiRow.cells.find((c) => c.column === 'done')!.nodes.map((n) => n.id)).toEqual(['A']);
    expect(uiRow.cells.find((c) => c.column === 'in-pr')!.nodes.map((n) => n.id)).toEqual(['C']);

    const byQueue = layoutMatrix(sampleNodes, { rowsBy: 'queue', columnsBy: 'week' });
    expect(byQueue.rows.map((r) => r.key)).toEqual(['Q1', 'Q2']);
    expect(byQueue.columns).toEqual(['2026-W50', '2026-W51']);

    // F-017-T16: rows by lane (agent, night, owner, as the host words them); a node with none sits in unassigned.
    const byLane = layoutMatrix(
      sampleNodes.map((n, i) => ({
        ...n,
        lane: i < 3 ? ['agent', 'owner', 'agent'][i] : undefined,
      })),
      { rowsBy: 'lane', columnsBy: 'state' },
    );
    expect(byLane.rows.map((r) => r.key)).toEqual(['agent', 'owner', 'unassigned']);

    const byProject = layoutMatrix(sampleNodes, { rowsBy: 'project', columnsBy: 'state' });
    expect(byProject.rows.map((r) => r.key)).toEqual(['bricks', 'nerv']);
    expect(byProject.columns).toEqual(['available', 'locked', 'blocked', 'done']);
  });

  it('layoutTreemap fits every node inside the box with positive area and no overlap', () => {
    const rects = layoutTreemap(sampleNodes, 400, 200);
    expect(rects.length).toBe(4);
    for (const r of rects) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.width).toBeGreaterThan(0);
      expect(r.height).toBeGreaterThan(0);
      expect(r.x + r.width).toBeLessThanOrEqual(400.01);
      expect(r.y + r.height).toBeLessThanOrEqual(200.01);
    }
    const totalArea = rects.reduce((s, r) => s + r.width * r.height, 0);
    expect(Math.round(totalArea)).toBe(400 * 200);
  });

  it('F-017-T30: layoutTreemapLevel keeps the tiles of a light group visible and its head inside the group', () => {
    const heavy = Array.from({ length: 14 }, (_, i) =>
      node(`H${i}`, { project: 'big', remainingHours: 1 }),
    );
    const light = node('L1', { project: 'small', remainingHours: 1 });
    // 100 x 300: the groups stack, and the 1 h group of 15 h gets a 20-unit slice, shorter than the 24-unit head.
    const { groups } = layoutTreemapLevel([...heavy, light], [], 100, 300, {
      other: 'other',
      head: 24,
    });
    const small = groups!.find((g) => g.key === 'small')!;
    expect(small.height).toBeLessThan(24);
    expect(small.head).toBeLessThanOrEqual(small.height);
    expect(small.rects.length).toBe(1);
    for (const r of small.rects) {
      expect(r.height).toBeGreaterThan(0);
      expect(r.y).toBeGreaterThanOrEqual(small.head);
      expect(r.y + r.height).toBeLessThanOrEqual(small.height + 0.01);
    }
    for (const g of groups!) expect(g.head).toBeLessThanOrEqual(g.height);
  });

  it('layoutTreeRows builds indented rows to a goal (prerequisites) and from roots', () => {
    const toGoal = layoutTreeRows(sampleNodes, sampleEdges, 'D');
    expect(toGoal.map((r) => [r.node.id, r.depth])).toEqual([
      ['D', 0],
      ['C', 1],
      ['B', 2],
      ['A', 2],
    ]);
    const fromRoots = layoutTreeRows(sampleNodes, sampleEdges);
    expect(fromRoots[0].node.id).toBe('B');
    expect(fromRoots[0].depth).toBe(0);
  });

  it('layoutListRows orders nodes by rank with dependsOn and unlocks', () => {
    const rows = layoutListRows(sampleNodes, sampleEdges);
    expect(rows.map((r) => r.node.id)).toEqual(['B', 'A', 'C', 'D']);
    const c = rows.find((r) => r.node.id === 'C')!;
    expect(c.dependsOn).toEqual(['A', 'B']);
    expect(c.unlocks).toEqual(['D']);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      [nodes]="nodes"
      [edges]="edges"
      [(layoutMode)]="mode"
      [matrixRowsBy]="rowsBy()"
      [matrixColumnsBy]="colsBy()"
      [goalId]="goal()"
      [showControls]="true"
    />
  `,
})
class LayoutHost {
  readonly mode = signal<WorkGraphLayoutMode>('situation');
  readonly rowsBy = signal<WorkGraphMatrixRowBy>('queue');
  readonly colsBy = signal<WorkGraphMatrixColumnBy>('kanban');
  readonly goal = signal<string | null>('B');
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1, queue: 'Q1', area: 'core', kanban: 'in-progress' }),
    node('B', { rank: 2, queue: 'Q2', area: 'ui', kanban: 'planned' }),
  ];
  readonly edges: WorkGraphEdge[] = [{ from: 'A', to: 'B' }];
}

@Component({
  imports: [BxWorkGraph],
  template: `<bx-work-graph [nodes]="nodes" [edges]="[]" />`,
})
class CategoryHost {
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1, categoryIcon: 'docs', categoryLabel: 'Docs' }),
    node('B', { rank: 2 }),
  ];
}

describe('BxWorkGraph step category (F-006-T18)', () => {
  it('passes each node category icon to its card', () => {
    const f = TestBed.createComponent(CategoryHost);
    f.detectChanges();
    const cats = [...(f.nativeElement as HTMLElement).querySelectorAll('.bx-wg-node .bx-sc-cat')];
    // B-021-T01: the (hidden) text list's row cards carry it too; this counts the graph's cards.
    expect(cats.map((c) => c.getAttribute('title'))).toEqual(['Docs']);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `<bx-work-graph [nodes]="nodes" [edges]="[]" [layoutMode]="mode()" />`,
})
class AriaLabelHost {
  readonly mode = signal<WorkGraphLayoutMode>('situation');
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1, queue: 'Q1', area: 'core', kanban: 'planned', ariaLabel: 'Spoken A' }),
    node('B', { rank: 2, queue: 'Q1', area: 'core', kanban: 'planned' }),
  ];
}

describe('BxWorkGraph host accessible name on each card (F-017-T34)', () => {
  it('passes a node ariaLabel to the card in every layout and leaves other cards as they were', () => {
    const f = TestBed.createComponent(AriaLabelHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    for (const mode of ['situation', 'matrix', 'treemap', 'tree', 'list'] as const) {
      f.componentInstance.mode.set(mode);
      f.detectChanges();
      const named = [...el.querySelectorAll('[data-node-id="A"] [aria-label="Spoken A"]')];
      expect(named.length, mode).toBeGreaterThan(0);
      expect(el.querySelectorAll('[data-node-id="B"] [aria-label="Spoken A"]').length, mode).toBe(
        0,
      );
    }
  });
});

describe('BxWorkGraph layout modes and sticky controls (F-017-T11)', () => {
  it('renders situation, matrix (with queue rows), treemap, tree, list and queue mark on cards', () => {
    const f = TestBed.createComponent(LayoutHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;

    // Controls stay together in the sticky bar
    expect(el.querySelector('[data-testid="bx-wg-layout-select"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="bx-wg-zoom-in"]')).not.toBeNull();
    // Queue mark on cards: F-017-T16, the runner icon with the queue's name (words and icon, never colour alone)
    expect(el.querySelector('.bx-wg-queue')?.textContent?.trim()).toBe('Q1');
    expect(el.querySelector('.bx-wg-queue bx-icon path')?.getAttribute('d')).toBe(
      iconPaths('runner')[0],
    );

    f.componentInstance.mode.set('matrix');
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-wg-matrix"]')).not.toBeNull();
    expect(el.textContent).toContain('Q1');
    expect(el.textContent).toContain('in-progress');

    // F-017-T16: tree and list rows carry the same queue mark.
    for (const mode of ['tree', 'list'] as const) {
      f.componentInstance.mode.set(mode);
      f.detectChanges();
      const marks = [
        ...el.querySelectorAll(
          `[data-testid="${mode === 'tree' ? 'bx-wg-tree' : 'bx-wg-text-list'}"] .bx-wg-queue`,
        ),
      ];
      expect(marks.map((m) => m.textContent?.trim()).sort()).toEqual(['Q1', 'Q2']);
      expect(marks[0]!.querySelector('bx-icon path')?.getAttribute('d')).toBe(
        iconPaths('runner')[0],
      );
    }

    f.componentInstance.mode.set('treemap');
    f.detectChanges();
    expect(el.querySelectorAll('[data-testid="bx-wg-treemap"] [data-node-id]').length).toBe(2);
    // F-017-T14: treemap tiles carry semantic tone and legend lists every area on screen
    expect(
      el
        .querySelector('[data-testid="bx-wg-treemap"] [data-node-id="A"]')
        ?.getAttribute('data-tone'),
    ).toBeTruthy();
    expect(el.querySelectorAll('[data-testid="bx-wg-legend"] li').length).toBe(2);

    const projLegend = workGraphColorLegend(
      [
        node('P1', { project: 'bricks', projectIcon: '🧱', area: 'ui' }),
        node('P2', { project: 'nerv', projectIcon: '𖣂', area: 'core' }),
      ],
      'project',
    );
    expect(projLegend.map((i) => [i.key, i.icon])).toEqual([
      ['bricks', '🧱'],
      ['nerv', '𖣂'],
    ]);
    const pa = layoutTreemap([node('P1', { project: 'bricks', area: 'ui' })], 200, 100, {
      colorBy: 'project-area',
    });
    expect(pa[0].colorKey).toBe('ui');
    expect(pa[0].projectTone).toBeTruthy();

    f.componentInstance.mode.set('tree');
    f.detectChanges();
    expect(el.querySelectorAll('[data-testid="bx-wg-tree"] [data-node-id]').length).toBe(2);

    f.componentInstance.mode.set('list');
    f.detectChanges();
    expect(el.querySelectorAll('[data-testid="bx-wg-text-list"] [data-node-id]').length).toBe(2);
  });

  it('F-017-T12: assigns 6 non-state colours × 6 patterns stably by areaOrder and renders area zone with project icon', () => {
    expect(WORK_GRAPH_AREA_COLORS.length).toBe(6);
    expect(WORK_GRAPH_AREA_PATTERNS.length).toBe(6);
    // No state colours (ok/warn/danger) in the area palette
    for (const c of WORK_GRAPH_AREA_COLORS) {
      expect(['ok', 'warn', 'danger']).not.toContain(c);
    }
    const order = ['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6'];
    const s0 = workGraphAreaStyle('a0', order);
    const s6 = workGraphAreaStyle('a6', order);
    // Same colour slot wraps at 6, pattern advances to second channel
    expect(s0.colorSlot).toBe(s6.colorSlot);
    expect(s0.pattern).not.toBe(s6.pattern);
    // Same area in different projects gets identical colour & pattern
    const legend = workGraphAreaLegend(
      [
        node('N1', { area: 'a1', project: 'bricks', projectIcon: '🧱' }),
        node('N2', { area: 'a1', project: 'nerv', projectIcon: '𖣂' }),
      ],
      order,
    );
    expect(legend.length).toBe(1);
    expect(legend[0].colorSlot).toBe(workGraphAreaStyle('a1', order).colorSlot);
    expect(legend[0].projectIcon).toBe('🧱');

    const f = TestBed.createComponent(LayoutHost);
    f.componentInstance.nodes[0].project = 'bricks';
    f.componentInstance.nodes[0].projectIcon = '🧱';
    f.detectChanges();
    const zone = (f.nativeElement as HTMLElement).querySelector('.bx-wg-area-zone');
    expect(zone).not.toBeNull();
    expect(zone!.textContent).toContain('🧱');
    expect(zone!.getAttribute('aria-label')).toContain('bricks');

    // Cover remaining branch paths: legend without areaOrder, unknown area in areaOrder, zoom/select/empty treemap
    expect(
      workGraphAreaLegend([node('Z', { area: 'zeta' }), node('A', { area: 'alpha' })]).map(
        (i) => i.area,
      ),
    ).toEqual(['alpha', 'zeta']);
    expect(
      workGraphAreaLegend(
        [node('U', { area: 'unlisted' }), node('K', { area: 'known' })],
        ['known'],
      ).map((i) => i.area),
    ).toEqual(['known', 'unlisted']);
    expect(layoutTreemap([], 100, 100)).toEqual([]);
    expect(layoutTreemap([node('X')], 0, 100)).toEqual([]);
    expect(layoutTreemap([node('X')], 100, 100, { colorBy: 'project' })[0].tone).toBeNull();
    expect(layoutTreemap([node('X')], 100, 100, { colorBy: 'area' })[0].tone).toBeNull();
    expect(layoutTreemap([node('X')], 100, 100, { colorBy: 'project-area' })[0].tone).toBeNull();
    expect(
      workGraphColorLegend([node('P', { project: 'solo' })], 'project')[0].icon,
    ).toBeUndefined();
    const zoomIn = (f.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '[data-testid="bx-wg-zoom-in"]',
    )!;
    const zoomOut = (f.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '[data-testid="bx-wg-zoom-out"]',
    )!;
    zoomIn.click();
    zoomOut.click();
    const sel = (f.nativeElement as HTMLElement).querySelector<HTMLSelectElement>(
      '[data-testid="bx-wg-layout-select"]',
    )!;
    sel.value = 'tree';
    sel.dispatchEvent(new Event('change'));
    f.detectChanges();
    expect(
      (f.nativeElement as HTMLElement).querySelector('[data-testid="bx-wg-tree"]'),
    ).not.toBeNull();
  });

  it('F-017-T10: supports typed nodes/edges and fixed-map and free-placement layouts', () => {
    const fixedNodes: WorkGraphNode[] = [
      node('Kether', { kind: 'sephirah', x: 200, y: 20 }),
      node('Tiferet', { kind: 'sephirah', x: 200, y: 180 }),
    ];
    const fixedEdges: WorkGraphEdge[] = [
      { from: 'Kether', to: 'Tiferet', kind: 'route', label: 'sortie' },
    ];
    const fixed = layoutFixedMap(fixedNodes, fixedEdges);
    expect(fixed.nodes[0].x).toBe(200);
    expect(fixed.nodes[0].y).toBe(20);
    expect(fixed.edges.length).toBe(1);
    expect(fixed.edges[0].edge.kind).toBe('route');
    expect(layoutFixedMap([], []).nodes).toEqual([]);

    const free = layoutFreePlacement(
      [
        node('N1', { kind: 'note', x: 40, y: 60, width: 160, height: 80 }),
        node('N2', { kind: 'box', x: 300, y: 120, width: 200, height: 90 }),
      ],
      [{ from: 'N1', to: 'N2', kind: 'arrow' }],
    );
    expect(free.nodes[0].width).toBe(160);
    expect(free.nodes[1].x).toBe(300);
    expect(free.edges[0].edge.kind).toBe('arrow');

    const f = TestBed.createComponent(LayoutHost);
    f.componentInstance.nodes[0].kind = 'sephirah';
    f.componentInstance.nodes[0].x = 40;
    f.componentInstance.nodes[0].y = 20;
    f.componentInstance.nodes[1].kind = 'sephirah';
    f.componentInstance.nodes[1].x = 320;
    f.componentInstance.nodes[1].y = 140;
    f.componentInstance.edges[0].kind = 'route';
    f.componentInstance.mode.set('fixed');
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-node-id="A"]')?.getAttribute('data-kind')).toBe('sephirah');
    expect(el.querySelector('[data-line="A->B"]')?.getAttribute('data-edge-kind')).toBe('route');

    f.componentInstance.mode.set('free');
    f.detectChanges();
    expect(el.querySelector('[data-node-id="A"]')?.getAttribute('data-kind')).toBe('sephirah');
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      layoutMode="matrix"
      matrixRowsBy="area"
      matrixColumnsBy="kanban"
      [nodes]="nodes"
      [edges]="[]"
      [matrixFolded]="folded()"
      (foldChange)="changes.push($event)"
    />
  `,
})
class FoldHost {
  readonly folded = signal<WorkGraphMatrixFold>({ rows: [], columns: [] });
  readonly changes: WorkGraphMatrixFold[] = [];
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1, area: 'core', kanban: 'in-progress' }),
    node('B', { rank: 2, area: 'ui', kanban: 'in-progress' }),
    node('C', { rank: 3, area: 'ui', kanban: 'planned' }),
  ];
}

describe('BxWorkGraph matrix fold (F-017-T17)', () => {
  const head = (el: HTMLElement, kind: 'row' | 'column', key: string) =>
    el.querySelector<HTMLButtonElement>(
      `.bx-wg-fold[data-fold-kind="${kind}"][data-fold-key="${key}"]`,
    )!;
  const items = (el: HTMLElement, row: string, column: string) =>
    el.querySelectorAll(`td[data-row="${row}"][data-column="${column}"] .bx-wg-cell-item`).length;

  it('folds a column head by its button, shows its count and emits foldChange', () => {
    const f = TestBed.createComponent(FoldHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const col = head(el, 'column', 'in-progress');
    expect(col.tagName).toBe('BUTTON');
    expect(col.getAttribute('aria-expanded')).toBe('true');
    expect(items(el, 'ui', 'in-progress')).toBe(1);

    col.click();
    f.detectChanges();
    expect(col.getAttribute('aria-expanded')).toBe('false');
    expect(col.querySelector('.bx-wg-fold-count')?.textContent?.trim()).toBe('2');
    expect(items(el, 'ui', 'in-progress')).toBe(0);
    expect(items(el, 'ui', 'planned')).toBe(1);
    expect(f.componentInstance.changes).toEqual([{ rows: [], columns: ['in-progress'] }]);

    col.click();
    f.detectChanges();
    expect(col.getAttribute('aria-expanded')).toBe('true');
    expect(col.querySelector('.bx-wg-fold-count')).toBeNull();
    expect(items(el, 'ui', 'in-progress')).toBe(1);
    expect(f.componentInstance.changes.at(-1)).toEqual({ rows: [], columns: [] });
  });

  it('keeps the fold the host passes in, rows included', () => {
    const f = TestBed.createComponent(FoldHost);
    f.componentInstance.folded.set({ rows: ['ui'], columns: [] });
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const row = head(el, 'row', 'ui');
    expect(row.getAttribute('aria-expanded')).toBe('false');
    expect(row.querySelector('.bx-wg-fold-count')?.textContent?.trim()).toBe('2');
    expect(items(el, 'ui', 'in-progress')).toBe(0);
    expect(items(el, 'core', 'in-progress')).toBe(1);

    row.click();
    f.detectChanges();
    expect(f.componentInstance.changes).toEqual([{ rows: [], columns: [] }]);
    f.componentInstance.folded.set({ rows: [], columns: ['planned'] });
    f.detectChanges();
    expect(head(el, 'column', 'planned').getAttribute('aria-expanded')).toBe('false');
    expect(head(el, 'row', 'ui').getAttribute('aria-expanded')).toBe('true');
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      layoutMode="matrix"
      matrixRowsBy="area"
      matrixColumnsBy="kanban"
      [nodes]="nodes"
      [edges]="[]"
      [labels]="labels()"
      [showToVerify]="showToVerify()"
    />
  `,
})
class VerifyHost {
  readonly showToVerify = signal(true);
  readonly labels = signal<Partial<WorkGraphLabels>>({});
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1, area: 'core', kanban: 'to-verify', state: 'done' }),
    node('B', { rank: 2, area: 'core', kanban: 'done', state: 'done' }),
  ];
}

describe('BxWorkGraph kanban To verify column (F-017-T18)', () => {
  it('layoutMatrix puts to-verify cards in their own column, or in Done when the host hides it', () => {
    const nodes = [node('A', { kanban: 'to-verify' }), node('B', { kanban: 'done' })];
    const shown = layoutMatrix(nodes, { rowsBy: 'area', columnsBy: 'kanban' });
    const cell = (m: typeof shown, col: string) =>
      m.rows[0]!.cells.find((c) => c.column === col)?.nodes.map((n) => n.id);
    expect(cell(shown, 'to-verify')).toEqual(['A']);
    expect(cell(shown, 'done')).toEqual(['B']);
    const hidden = layoutMatrix(nodes, { rowsBy: 'area', columnsBy: 'kanban', toVerify: false });
    expect(hidden.columns).toEqual(['in-progress', 'in-pr', 'planned', 'done']);
    expect(cell(hidden, 'done')).toEqual(['A', 'B']);
  });

  it('labels the column through words and hides it when the host says so', () => {
    const f = TestBed.createComponent(VerifyHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const head = () =>
      el.querySelector('.bx-wg-fold[data-fold-kind="column"][data-fold-key="to-verify"]');
    expect(head()?.textContent?.trim()).toBe('to verify');
    expect(el.querySelectorAll('td[data-column="to-verify"] .bx-wg-cell-item').length).toBe(1);

    f.componentInstance.labels.set({ toVerify: 'da verificare', inPr: 'in PR' });
    f.detectChanges();
    expect(head()?.textContent?.trim()).toBe('da verificare');
    expect(el.querySelector('.bx-wg-fold[data-fold-key="in-pr"]')?.textContent?.trim()).toBe(
      'in PR',
    );

    f.componentInstance.showToVerify.set(false);
    f.detectChanges();
    expect(head()).toBeNull();
    expect(el.querySelectorAll('td[data-column="done"] .bx-wg-cell-item').length).toBe(2);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      layoutMode="treemap"
      treemapColorBy="category"
      [treemapSizeBy]="sizeBy()"
      [nodes]="nodes"
      [edges]="[]"
    />
  `,
})
class CategoryTreemapHost {
  readonly sizeBy = signal<WorkGraphTreemapSizeBy>('steps');
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1, remainingHours: 6, categoryIcon: 'code', categoryLabel: 'Code' }),
    node('B', { rank: 2, remainingHours: 1, categoryIcon: 'docs', categoryLabel: 'Docs' }),
  ];
}

describe('BxWorkGraph treemap by category, sized by hours or steps (F-017-T19)', () => {
  const nodes = [
    node('A', { rank: 1, remainingHours: 6, categoryIcon: 'code', categoryLabel: 'Code' }),
    node('B', { rank: 2, remainingHours: 1, categoryIcon: 'docs', categoryLabel: 'Docs' }),
    node('C', { rank: 3, remainingHours: 1, categoryIcon: 'code', categoryLabel: 'Code' }),
  ];
  const area = (r: { width: number; height: number }) => r.width * r.height;

  it('colours boxes by category, one tone per category, with a legend naming each and its icon', () => {
    const rects = layoutTreemap(nodes, 300, 100, { colorBy: 'category' });
    const by = new Map(rects.map((r) => [r.node.id, r]));
    expect(by.get('A')!.colorKey).toBe('Code');
    expect(by.get('A')!.tone).toBe(by.get('C')!.tone);
    expect(by.get('A')!.tone).not.toBe(by.get('B')!.tone);
    expect(
      workGraphColorLegend(nodes, 'category').map((i) => [i.key, i.label, i.iconName]),
    ).toEqual([
      ['Code', 'Code', 'code'],
      ['Docs', 'Docs', 'docs'],
    ]);
  });

  it('sizes boxes by hours left, or gives every step the same box', () => {
    const hours = new Map(layoutTreemap(nodes, 300, 100).map((r) => [r.node.id, area(r)]));
    expect(hours.get('A')!).toBeGreaterThan(hours.get('B')! * 5);
    const steps = layoutTreemap(nodes, 300, 100, { sizeBy: 'steps' });
    for (const r of steps) expect(area(r)).toBeCloseTo(10000, 5);
  });

  it('draws the category legend and the icon on each box, so the boxes read without colour', () => {
    const f = TestBed.createComponent(CategoryTreemapHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const legend = [...el.querySelectorAll('[data-testid="bx-wg-legend"] li')];
    expect(legend.map((li) => li.textContent?.trim())).toEqual(['Code', 'Docs']);
    expect(legend[0]!.querySelector('bx-icon path')?.getAttribute('d')).toBe(iconPaths('code')[0]);
    const tile = (id: string) =>
      el.querySelector<HTMLElement>(`[data-testid="bx-wg-treemap"] [data-node-id="${id}"]`)!;
    expect(tile('A').querySelector('.bx-sc-cat')?.getAttribute('title')).toBe('Code');
    expect(tile('A').style.width).toBe(tile('B').style.width);
    f.componentInstance.sizeBy.set('hours');
    f.detectChanges();
    expect(parseFloat(tile('A').style.width)).toBeGreaterThan(parseFloat(tile('B').style.width));
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      [nodes]="nodes"
      [edges]="[]"
      [movable]="movable()"
      [labels]="{ moveEarlier: 'Sposta prima', moveLater: 'Sposta dopo' }"
      (move)="moves.push($event)"
    />
  `,
})
class MoveHost {
  readonly movable = signal(true);
  readonly moves: { id: string; direction: 'earlier' | 'later' }[] = [];
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1 }),
    node('B', { rank: 2 }),
    node('C', { rank: 3 }),
    node('D', { rank: 4, state: 'done' }),
  ];
}

describe('BxWorkGraph move earlier and later on a card (F-017-T20)', () => {
  it('shows named move buttons only when the host enables them and emits the id and direction', () => {
    const f = TestBed.createComponent(MoveHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const btn = (id: string, dir: 'earlier' | 'later') =>
      el.querySelector<HTMLButtonElement>(
        `.bx-wg-node[data-node-id="${id}"] [data-testid="bx-wg-move-${dir}"] button`,
      );
    expect(btn('B', 'earlier')?.getAttribute('aria-label')).toBe('Sposta prima B');
    expect(btn('B', 'later')?.getAttribute('aria-label')).toBe('Sposta dopo B');
    // The first card cannot go earlier, the last open card cannot go later, and done cards have none.
    // Disabled bricks icon buttons stay focusable (aria-disabled) and emit nothing.
    expect(btn('A', 'earlier')?.getAttribute('aria-disabled')).toBe('true');
    expect(btn('C', 'later')?.getAttribute('aria-disabled')).toBe('true');
    expect(btn('B', 'later')?.getAttribute('aria-disabled')).toBeNull();
    btn('A', 'earlier')!.click();
    expect(btn('D', 'earlier')).toBeNull();

    btn('B', 'earlier')!.click();
    btn('A', 'later')!.click();
    expect(f.componentInstance.moves).toEqual([
      { id: 'B', direction: 'earlier' },
      { id: 'A', direction: 'later' },
    ]);

    f.componentInstance.movable.set(false);
    f.detectChanges();
    expect(el.querySelector('[data-testid^="bx-wg-move"]')).toBeNull();
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `<bx-work-graph [nodes]="nodes" [edges]="edges" [movable]="true" layoutMode="situation" />`,
})
class SituationMoveHost {
  readonly nodes: WorkGraphNode[] = ['A', 'B', 'C', 'D'].map((id, i) => node(id, { rank: i + 1 }));
  readonly edges: WorkGraphEdge[] = [{ from: 'D', to: 'A' }];
}

describe('BxWorkGraph move limits in the text list (B-117)', () => {
  it('follow the list while it shows, not the situation tree', () => {
    const f = TestBed.createComponent(SituationMoveHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    el.querySelector<HTMLElement>('[data-testid="bx-wg-view-text"]')!.click();
    f.detectChanges();
    const rows = [...el.querySelectorAll('[data-testid="bx-wg-text-list"] > li')];
    const off = (dir: string) =>
      rows
        .filter((r) =>
          r.querySelector(`[data-testid="bx-wg-move-${dir}"] button[aria-disabled="true"]`),
        )
        .map((r) => r.getAttribute('data-node-id'));
    expect(rows.map((r) => r.getAttribute('data-node-id'))).toEqual(['A', 'B', 'C', 'D']);
    expect(off('earlier')).toEqual(['A']);
    expect(off('later')).toEqual(['D']);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      [nodes]="nodes"
      [edges]="edges"
      [movable]="true"
      [cardHeight]="cardHeight()"
      [dashedKinds]="['flow']"
      [nodeTemplate]="body"
    />
    <ng-template #body let-n><span class="host-title">{{ n.label }}</span></ng-template>
  `,
})
class SittingHost {
  readonly cardHeight = signal<number | null>(null);
  readonly nodes: WorkGraphNode[] = [
    node('alpha:F-001-T01', { rank: 1, shortName: 'F-001-T01', slack: null, remainingHours: 1 }),
    node('alpha:F-001-T02', { rank: 2, shortName: 'F-001-T02' }),
    node('alpha:F-001-T03', { rank: 3 }),
  ];
  readonly edges: WorkGraphEdge[] = [
    { from: 'alpha:F-001-T01', to: 'alpha:F-001-T02', kind: 'flow' },
    { from: 'alpha:F-001-T02', to: 'alpha:F-001-T03' },
  ];
}

describe('BxWorkGraph queue layout for a host Graph (F-017-T27)', () => {
  const card = (el: HTMLElement, id: string) =>
    el.querySelector<HTMLElement>(`.bx-wg-node[data-node-id="${id}"]`)!;

  it('puts the move buttons in the card foot beside the meta, never over it', () => {
    const f = TestBed.createComponent(SittingHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const c = card(el, 'alpha:F-001-T01');
    expect(c.querySelector(':scope > .bx-wg-move')).toBeNull();
    const foot = c.querySelector('.bx-sc-foot')!;
    expect(foot.querySelector(':scope > .bx-wg-node-meta')).not.toBeNull();
    expect(foot.querySelector(':scope > .bx-wg-move')).not.toBeNull();
    expect(foot.querySelector('.bx-wg-node-meta .bx-wg-move')).toBeNull();
  });

  it("names the move buttons and lines by a node's short name when it has one, else by its id", () => {
    const f = TestBed.createComponent(SittingHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const later = (id: string) =>
      card(el, id).querySelector('[data-testid="bx-wg-move-later"] button')!;
    expect(later('alpha:F-001-T01').getAttribute('aria-label')).toBe('Move later F-001-T01');
    expect(later('alpha:F-001-T03').getAttribute('aria-label')).toBe('Move later alpha:F-001-T03');
    expect(
      el
        .querySelector('[data-line="alpha:F-001-T01->alpha:F-001-T02"]')
        ?.getAttribute('aria-label'),
    ).toBe('Line from F-001-T01 to F-001-T02');
    expect(
      el
        .querySelector('[data-line="alpha:F-001-T02->alpha:F-001-T03"]')
        ?.getAttribute('aria-label'),
    ).toBe('Line from F-001-T02 to alpha:F-001-T03');
  });

  it('takes a host card height, for a title on up to three lines', () => {
    const tall = layoutWorkGraph([node('A'), node('B', { rank: 2 })], [], 1, { cardHeight: 140 });
    expect(tall.nodes.map((p) => p.height)).toEqual([140, 140]);
    expect(tall.nodes[1]!.y - tall.nodes[0]!.y).toBeGreaterThanOrEqual(140);
    expect(layoutSituationTree([node('A')], [], { cardHeight: 140 }).nodes[0]!.height).toBe(140);
    const f = TestBed.createComponent(SittingHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(card(el, 'alpha:F-001-T01').style.height).toBe('104px');
    f.componentInstance.cardHeight.set(140);
    f.detectChanges();
    expect(card(el, 'alpha:F-001-T01').style.height).toBe('140px');
  });

  it('says the state once when the slack is unknown', () => {
    const f = TestBed.createComponent(SittingHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const meta = card(el, 'alpha:F-001-T01').querySelector('.bx-wg-node-meta')!;
    expect(meta.textContent?.replace(/\s+/g, ' ').trim()).toBe('ready · 1h');
  });

  it('draws the edge kinds the host names dashed, apart from dependencies', () => {
    const f = TestBed.createComponent(SittingHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const line = (from: string, to: string) =>
      el.querySelector(`[data-line="alpha:${from}->alpha:${to}"]`)!;
    expect(line('F-001-T01', 'F-001-T02').hasAttribute('data-dashed')).toBe(true);
    expect(line('F-001-T02', 'F-001-T03').hasAttribute('data-dashed')).toBe(false);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      layoutMode="matrix"
      matrixRowsBy="area"
      matrixColumnsBy="kanban"
      [nodes]="nodes"
      [edges]="[]"
      [selectedIds]="['B']"
      [movable]="true"
      [nodeTemplate]="body"
      (nodeOpen)="events.push('open ' + $event)"
      (selectionToggle)="events.push('select ' + $event.id)"
      (menuRequest)="events.push('menu ' + $event)"
      (move)="events.push('move ' + $event.id + ' ' + $event.direction)"
    />
    <ng-template #body let-n><span class="host-body">{{ n.label }} body</span></ng-template>
  `,
})
class MatrixCardHost {
  readonly events: string[] = [];
  readonly nodes: WorkGraphNode[] = [
    node('A', {
      rank: 1,
      area: 'ui',
      kanban: 'planned',
      categoryIcon: 'code',
      categoryLabel: 'Code',
    }),
    node('B', { rank: 2, area: 'ui', kanban: 'planned' }),
    node('C', { rank: 3, area: 'core', kanban: 'done', state: 'done' }),
  ];
}

describe('BxWorkGraph matrix cells draw the full step card (F-017-T21)', () => {
  it('draws each cell step as a step card with the host body, selection, menu and move', () => {
    const f = TestBed.createComponent(MatrixCardHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const item = (id: string) =>
      el.querySelector<HTMLElement>(`.bx-wg-cell-item[data-node-id="${id}"]`)!;
    for (const id of ['A', 'B', 'C'])
      expect(item(id).querySelector('bx-step-card .bx-sc[data-size="full"]')).not.toBeNull();
    expect(item('A').querySelector('.host-body')?.textContent?.trim()).toBe('Step A body');
    expect(item('A').querySelector<HTMLInputElement>('.bx-sc-check')!.checked).toBe(false);
    expect(item('B').querySelector<HTMLInputElement>('.bx-sc-check')!.checked).toBe(true);
    expect(item('B').querySelector('.bx-sc')!.classList.contains('bx-step-card-selected')).toBe(
      true,
    );
    expect(item('A').querySelector('.bx-wg-node-meta')?.textContent).toContain('ready');

    item('A').querySelector<HTMLInputElement>('.bx-sc-check')!.click();
    item('A').querySelector<HTMLButtonElement>('.bx-wg-more')!.click();
    item('A').querySelector<HTMLButtonElement>('.bx-wg-title')!.click();
    item('A')
      .querySelector('.bx-wg-title')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true }));
    item('A').querySelector<HTMLButtonElement>('[data-testid="bx-wg-move-later"] button')!.click();
    expect(item('C').querySelector('[data-testid^="bx-wg-move"]')).toBeNull();
    expect(f.componentInstance.events).toEqual([
      'select A',
      'menu A',
      'open A',
      'menu A',
      'move A later',
    ]);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      layoutMode="matrix"
      matrixRowsBy="area"
      matrixColumnsBy="kanban"
      [nodes]="nodes"
      [edges]="[]"
      [matrixFolded]="folded()"
      [matrixHeadTemplate]="head"
      [matrixFoldTemplate]="recap"
      (foldChange)="changes.push($event)"
    />
    <ng-template #head let-nodes let-kind="kind" let-key="key">
      <span class="host-head">{{ kind }} {{ key }}: {{ nodes.length }} hidden</span>
    </ng-template>
    <ng-template #recap let-nodes let-row="row" let-column="column">
      <span class="host-recap">{{ row }}/{{ column }}: {{ nodes.length }} steps</span>
    </ng-template>
  `,
})
class MatrixHostContent {
  readonly folded = signal<WorkGraphMatrixFold>({ rows: [], columns: ['done'] });
  readonly changes: WorkGraphMatrixFold[] = [];
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1, area: 'ui', kanban: 'planned' }),
    node('B', { rank: 2, area: 'ui', kanban: 'done', state: 'done' }),
    node('C', { rank: 3, area: 'core', kanban: 'done', state: 'done' }),
    node('D', { rank: 4, area: 'core', kanban: 'done', state: 'done' }),
  ];
}

describe('BxWorkGraph host content in a matrix head and a folded cell (F-017-T23)', () => {
  it('puts host content after each head, outside its fold button', () => {
    const f = TestBed.createComponent(MatrixHostContent);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const th = el.querySelector(
      '.bx-wg-fold[data-fold-kind="column"][data-fold-key="done"]',
    )!.parentElement!;
    expect(th.querySelector('.bx-wg-fold .host-head')).toBeNull();
    expect(th.querySelector('.host-head')?.textContent?.trim()).toBe('column done: 3 hidden');
    const row = el.querySelector(
      '.bx-wg-fold[data-fold-kind="row"][data-fold-key="core"]',
    )!.parentElement!;
    expect(row.querySelector('.host-head')?.textContent?.trim()).toBe('row core: 2 hidden');
  });

  it('shows a host recap in a folded cell that unfolds it on click', () => {
    const f = TestBed.createComponent(MatrixHostContent);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const cell = (row: string, column: string) =>
      el.querySelector<HTMLElement>(`td[data-row="${row}"][data-column="${column}"]`)!;
    expect(cell('ui', 'planned').querySelector('.bx-wg-recap')).toBeNull();
    const recap = cell('core', 'done').querySelector<HTMLButtonElement>('button.bx-wg-recap')!;
    expect(recap.getAttribute('aria-expanded')).toBe('false');
    expect(recap.textContent?.trim()).toBe('core/done: 2 steps');
    expect(cell('ui', 'done').querySelector('.bx-wg-recap')?.textContent?.trim()).toBe(
      'ui/done: 1 steps',
    );
    recap.click();
    f.detectChanges();
    expect(f.componentInstance.changes).toEqual([{ rows: [], columns: [] }]);
    expect(cell('core', 'done').querySelector('.bx-wg-recap')).toBeNull();
    expect(cell('core', 'done').querySelectorAll('.bx-wg-cell-item').length).toBe(2);
  });
});

// F-017-T24 (for 𖣂 NERV:F-164-T48): the treemap drills down by project, then area, then the steps; a crumb leads back.
@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      layoutMode="treemap"
      [treemapDrill]="true"
      label="Work"
      [nodes]="nodes"
      [edges]="[]"
    />
  `,
})
class DrillTreemapHost {
  readonly nodes: WorkGraphNode[] = [
    node('A', { rank: 1, project: 'bricks', area: 'ui', remainingHours: 3 }),
    node('B', { rank: 2, project: 'bricks', area: 'core' }),
    node('C', { rank: 3, project: 'bricks', area: 'ui' }),
    node('D', { rank: 4, project: 'nerv', area: 'core' }),
    node('E', { rank: 5 }),
  ];
}

describe('BxWorkGraph treemap drill-down by project and area (F-017-T24)', () => {
  function drill() {
    const f = TestBed.createComponent(DrillTreemapHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const heads = () =>
      [...el.querySelectorAll<HTMLButtonElement>('.bx-wg-tm-head')].map((b) => b.dataset['group']);
    const tiles = () =>
      [...el.querySelectorAll<HTMLElement>('.bx-wg-tm-tile')]
        .map((t) => t.dataset['nodeId'])
        .sort();
    const crumbs = () =>
      [...el.querySelectorAll('[data-testid="bx-wg-tm-crumbs"] li')].map((li) =>
        li.textContent?.trim(),
      );
    const open = (key: string) => {
      el.querySelector<HTMLButtonElement>(`.bx-wg-tm-head[data-group="${key}"]`)!.click();
      f.detectChanges();
    };
    return { f, el, heads, tiles, crumbs, open };
  }

  it('groups the tiles under project heads, each group a named region inside the treemap', () => {
    const { el, heads, tiles, crumbs } = drill();
    expect(heads()).toEqual(['bricks', 'nerv', 'Other']);
    expect(tiles()).toEqual(['A', 'B', 'C', 'D', 'E']);
    const group = el.querySelector('.bx-wg-tm-group[data-group="bricks"]')!;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('bricks');
    expect([...group.querySelectorAll('.bx-wg-tm-tile')].length).toBe(3);
    expect(crumbs()).toEqual(['All']);
  });

  it('a project head opens its areas, an area head its steps, and the crumbs lead back', () => {
    const { el, heads, tiles, crumbs, open, f } = drill();
    open('bricks');
    expect(heads()).toEqual(['ui', 'core']);
    expect(tiles()).toEqual(['A', 'B', 'C']);
    expect(crumbs()).toEqual(['All', 'bricks']);
    open('ui');
    expect(heads()).toEqual([]);
    expect(tiles()).toEqual(['A', 'C']);
    expect(crumbs()).toEqual(['All', 'bricks', 'ui']);
    const current = el.querySelector('[data-testid="bx-wg-tm-crumbs"] [aria-current="page"]');
    expect(current?.textContent?.trim()).toBe('ui');
    el.querySelector<HTMLButtonElement>('[data-testid="bx-wg-tm-crumbs"] button')!.click();
    f.detectChanges();
    expect(heads()).toEqual(['bricks', 'nerv', 'Other']);
  });

  it('names each tile its step in a hover title', () => {
    const { el } = drill();
    expect(el.querySelector('.bx-wg-tm-tile[data-node-id="A"]')?.getAttribute('title')).toBe(
      'A · Step A',
    );
  });
});
