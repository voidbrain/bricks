import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import {
  BxWorkGraph,
  layoutWorkGraph,
  workGraphColumns,
  type WorkGraphEdge,
  type WorkGraphHighlight,
  type WorkGraphLabels,
  type WorkGraphNode,
  type WorkGraphProblem,
} from './work-graph';

const mkNode = (id: string, extra: Partial<WorkGraphNode> = {}): WorkGraphNode => ({
  id,
  label: `Task ${id}`,
  rank: 1,
  remainingHours: 2,
  actualHours: null,
  slack: 0,
  state: 'available',
  critical: false,
  link: `https://example.com/${id}`,
  ...extra,
});

describe('layoutWorkGraph (F-017-T04: queue order)', () => {
  it('places cards by rank, left to right then down, ignoring dependency depth', () => {
    const nodes = [mkNode('C', { rank: 3 }), mkNode('A', { rank: 1 }), mkNode('B', { rank: 2 })];
    const edges: WorkGraphEdge[] = [{ from: 'A', to: 'C' }];
    const first = layoutWorkGraph(nodes, edges, 2);
    expect(first).toEqual(layoutWorkGraph(nodes, edges, 2));
    expect(first.cycle).toBeNull();
    expect(first.nodes.map((n) => [n.node.id, n.row, n.column])).toEqual([
      ['A', 0, 0],
      ['B', 0, 1],
      ['C', 1, 0],
    ]);
    const byId = new Map(first.nodes.map((n) => [n.node.id, n]));
    expect(byId.get('A')!.x).toBeLessThan(byId.get('B')!.x);
    expect(byId.get('C')!.x).toBe(byId.get('A')!.x);
    expect(byId.get('C')!.y).toBeGreaterThan(byId.get('A')!.y);
  });

  it('breaks rank ties by id and uses one column when told to', () => {
    const nodes = [mkNode('B', { rank: 1 }), mkNode('A', { rank: 1 }), mkNode('C', { rank: 2 })];
    const out = layoutWorkGraph(nodes, [], 1);
    expect(out.nodes.map((n) => n.node.id)).toEqual(['A', 'B', 'C']);
    expect(new Set(out.nodes.map((n) => n.x)).size).toBe(1);
    expect(out.columns).toBe(1);
  });

  it('draws one line per dependency between the cards and marks the critical ones', () => {
    const nodes = [
      mkNode('A', { rank: 1, critical: true }),
      mkNode('B', { rank: 2, critical: true }),
      mkNode('C', { rank: 3 }),
      mkNode('D', { rank: 4 }),
    ];
    const out = layoutWorkGraph(
      nodes,
      [
        { from: 'A', to: 'B' },
        { from: 'A', to: 'C', critical: false },
        { from: 'B', to: 'D' },
        { from: 'A', to: 'missing' },
      ],
      3,
    );
    expect(out.edges.map((e) => [e.edge.from, e.edge.to, e.critical])).toEqual([
      ['A', 'B', true],
      ['A', 'C', false],
      ['B', 'D', false],
    ]);
    for (const e of out.edges) expect(e.path).toMatch(/^M [\d.]+ [\d.]+ [LC] /);
  });

  it('works out how many columns fit a width, at least one', () => {
    expect(workGraphColumns(0)).toBe(1);
    expect(workGraphColumns(320)).toBe(1);
    expect(workGraphColumns(1200)).toBeGreaterThan(3);
  });

  it('names a cycle instead of hanging', () => {
    const out = layoutWorkGraph(
      [mkNode('X', { rank: 1 }), mkNode('Y', { rank: 2 })],
      [
        { from: 'X', to: 'Y' },
        { from: 'Y', to: 'X' },
      ],
      4,
    );
    expect(out.cycle).toContain('X');
    expect(out.cycle).toContain('Y');
  });

  it('lays out 150 cards in well under 1 second', () => {
    const nodes = Array.from({ length: 150 }, (_, i) => mkNode(`N-${i}`, { rank: i + 1 }));
    const edges: WorkGraphEdge[] = Array.from({ length: 140 }, (_, i) => ({
      from: `N-${i}`,
      to: `N-${i + 1}`,
    }));
    const start = performance.now();
    const out = layoutWorkGraph(nodes, edges, 5);
    expect(out.nodes.length).toBe(150);
    expect(performance.now() - start).toBeLessThan(1000);
  });
});

type Pt = { x: number; y: number };
type Box = { x: number; y: number; width: number; height: number };

/** True when the segment p-q passes through the inside of the box (touching its border is fine). */
function crossesBox(p: Pt, q: Pt, b: Box): boolean {
  const minX = Math.min(p.x, q.x);
  const maxX = Math.max(p.x, q.x);
  const minY = Math.min(p.y, q.y);
  const maxY = Math.max(p.y, q.y);
  return minX < b.x + b.width && maxX > b.x && minY < b.y + b.height && maxY > b.y;
}

function onBorder(p: Pt, b: Box): boolean {
  const inX = p.x >= b.x && p.x <= b.x + b.width;
  const inY = p.y >= b.y && p.y <= b.y + b.height;
  return (
    (inX && (p.y === b.y || p.y === b.y + b.height)) ||
    (inY && (p.x === b.x || p.x === b.x + b.width))
  );
}

describe('layoutWorkGraph lines (F-017-T08: routed in the gaps)', () => {
  const nine = Array.from({ length: 9 }, (_, i) => mkNode(`N${i + 1}`, { rank: i + 1 }));
  const tangle: WorkGraphEdge[] = [
    { from: 'N1', to: 'N2' },
    { from: 'N1', to: 'N3' },
    { from: 'N1', to: 'N9' },
    { from: 'N3', to: 'N7' },
    { from: 'N8', to: 'N2' },
    { from: 'N6', to: 'N4' },
    { from: 'N2', to: 'N5' },
    { from: 'N5', to: 'N2' },
    { from: 'N4', to: 'N6' },
    { from: 'N7', to: 'N1' },
  ];

  it('runs every line in straight segments through the gaps, never across a card, ending on its target', () => {
    const out = layoutWorkGraph(nine, tangle, 3);
    const byId = new Map(out.nodes.map((n) => [n.node.id, n]));
    expect(out.edges.length).toBe(tangle.length);
    for (const e of out.edges) {
      const pts = e.points;
      expect(pts.length).toBeGreaterThanOrEqual(2);
      for (let i = 1; i < pts.length; i++) {
        const [p, q] = [pts[i - 1]!, pts[i]!];
        expect(
          p.x === q.x || p.y === q.y,
          `${e.edge.from}->${e.edge.to} segment ${i} is straight`,
        ).toBe(true);
        for (const card of out.nodes) {
          expect(
            crossesBox(p, q, card),
            `${e.edge.from}->${e.edge.to} crosses ${card.node.id}`,
          ).toBe(false);
        }
      }
      expect(onBorder(pts[0]!, byId.get(e.edge.from)!)).toBe(true);
      expect(onBorder(pts[pts.length - 1]!, byId.get(e.edge.to)!)).toBe(true);
    }
  });

  it('never lets two lines share a stretch, even both ways between the same two cards', () => {
    const out = layoutWorkGraph(nine, tangle, 3);
    const segs = out.edges.flatMap((e, k) =>
      e.points.slice(1).map((q, i) => ({ k, p: e.points[i]!, q })),
    );
    for (const a of segs) {
      for (const b of segs) {
        if (a.k === b.k) continue;
        const bothH = a.p.y === a.q.y && b.p.y === b.q.y && a.p.y === b.p.y;
        const bothV = a.p.x === a.q.x && b.p.x === b.q.x && a.p.x === b.p.x;
        if (bothH) {
          const overlap =
            Math.min(Math.max(a.p.x, a.q.x), Math.max(b.p.x, b.q.x)) -
            Math.max(Math.min(a.p.x, a.q.x), Math.min(b.p.x, b.q.x));
          expect(overlap, 'horizontal stretches overlap').toBeLessThanOrEqual(0);
        }
        if (bothV) {
          const overlap =
            Math.min(Math.max(a.p.y, a.q.y), Math.max(b.p.y, b.q.y)) -
            Math.max(Math.min(a.p.y, a.q.y), Math.min(b.p.y, b.q.y));
          expect(overlap, 'vertical stretches overlap').toBeLessThanOrEqual(0);
        }
      }
    }
  });

  it('grows the gap between two rows with the lines that run in it', () => {
    const plain = layoutWorkGraph(nine, [], 3);
    const busy = layoutWorkGraph(nine, tangle, 3);
    const gap = (l: typeof plain, row: number) => {
      const a = l.nodes.find((n) => n.row === row - 1)!;
      const b = l.nodes.find((n) => n.row === row)!;
      return b.y - (a.y + a.height);
    };
    expect(gap(busy, 1)).toBeGreaterThan(gap(plain, 1));
    expect(busy.height).toBeGreaterThan(plain.height);
  });

  it('rounds the corners by default, squares them for right angles, and draws straight lines under the cards', () => {
    const rounded = layoutWorkGraph(nine, [{ from: 'N1', to: 'N9' }], 3);
    expect(rounded.edges[0]!.path).toMatch(/ Q /);
    const square = layoutWorkGraph(nine, [{ from: 'N1', to: 'N9' }], 3, { shape: 'square' });
    expect(square.edges[0]!.path).not.toMatch(/[QC]/);
    const under = layoutWorkGraph(nine, tangle, 3, { lines: 'under' });
    for (const e of under.edges) expect(e.points.length).toBe(2);
    expect(under.height).toBe(layoutWorkGraph(nine, [], 3).height);
  });

  it('gives each line a bounding box so only the visible ones are drawn', () => {
    const out = layoutWorkGraph(nine, tangle, 3);
    for (const e of out.edges) {
      for (const p of e.points) {
        expect(p.x).toBeGreaterThanOrEqual(e.box.x);
        expect(p.x).toBeLessThanOrEqual(e.box.x + e.box.width);
        expect(p.y).toBeGreaterThanOrEqual(e.box.y);
        expect(p.y).toBeLessThanOrEqual(e.box.y + e.box.height);
      }
    }
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      label="Release plan"
      [nodes]="nodes()"
      [edges]="edges()"
      [problems]="problems()"
      [selectedIds]="selectedIds()"
      [handleTemplate]="withHandle() ? handle : null"
      (nodeOpen)="picked.set($event)"
      (selectionToggle)="toggled.set($event); toggles.push($event)"
      (lassoSelect)="lassoed.set($event)"
      (menuRequest)="menu.set($event)"
      [lines]="lines()"
      (lineSelect)="line.set($event)"
      [labels]="labels()"
      [highlight]="highlight()"
      [selectable]="selectable()"
      [menu]="withMenu()"
      (nodeFocus)="focused.push($event)"
      [(focus)]="kept"
    />
    <ng-template #handle let-node>
      <span class="demo-handle">⠿{{ node.id }}</span>
    </ng-template>
  `,
})
class Host {
  readonly nodes = signal<WorkGraphNode[]>([
    mkNode('A', {
      label: 'Spec',
      rank: 1,
      state: 'done',
      remainingHours: 0,
      actualHours: 1,
      slack: null,
    }),
    mkNode('B', {
      label: 'Build',
      rank: 2,
      state: 'available',
      critical: true,
      remainingHours: 3,
      slack: 0,
    }),
    mkNode('C', {
      label: 'Verify',
      rank: 3,
      state: 'locked',
      critical: true,
      remainingHours: 1,
      slack: 0,
    }),
  ]);
  readonly edges = signal<WorkGraphEdge[]>([
    { from: 'A', to: 'B', critical: false },
    { from: 'B', to: 'C', critical: true },
  ]);
  readonly problems = signal<WorkGraphProblem[]>([]);
  readonly picked = signal('');
  readonly selectedIds = signal<readonly string[]>([]);
  readonly withHandle = signal(false);
  readonly toggled = signal<{ id: string; range: boolean } | null>(null);
  readonly menu = signal('');
  readonly lines = signal<'gaps' | 'under'>('gaps');
  readonly line = signal<{ from: string; to: string } | null>(null);
  readonly labels = signal<Partial<WorkGraphLabels>>({});
  readonly highlight = signal<Readonly<Record<string, WorkGraphHighlight>>>({});
  readonly selectable = signal(true);
  readonly withMenu = signal(true);
  readonly focused: (string | null)[] = [];
  readonly kept = signal<string | null>(null);
  readonly toggles: { id: string; range: boolean }[] = [];
  readonly lassoed = signal<{ ids: readonly string[]; add: boolean } | null>(null);
}

describe('BxWorkGraph (F-017-T03)', () => {
  it('draws cards in queue order with their rank, critical labels, the text list, and emits nodeOpen from the title', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) => [ns[2]!, ns[0]!, ns[1]!]);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;

    expect(el.querySelector('.bx-wg-lane')).toBeNull();
    const cards = [...el.querySelectorAll('.bx-wg-node')];
    expect(cards.map((c) => c.getAttribute('data-node-id'))).toEqual(['A', 'B', 'C']);
    expect(cards.map((c) => c.querySelector('.bx-wg-rank')?.textContent?.trim())).toEqual([
      '1',
      '2',
      '3',
    ]);
    expect(el.querySelectorAll('.bx-wg-edge').length).toBe(2);
    expect(el.querySelectorAll('.bx-wg-edge.bx-dependency-lines-critical').length).toBe(1);
    const rows = [...el.querySelectorAll('[data-testid="bx-wg-text-list"] li')];
    expect(rows.map((r) => r.getAttribute('data-node-id'))).toEqual(['A', 'B', 'C']);
    expect(el.querySelector('.bx-wg-node[data-node-id="B"]')?.textContent).toContain('critical');

    // The title opens.
    (el.querySelector('.bx-wg-node[data-node-id="B"] .bx-wg-title') as HTMLButtonElement).click();
    f.detectChanges();
    expect(f.componentInstance.picked()).toBe('B');

    // Switch to text list shows Depends on and Unlocks.
    (el.querySelector('[data-testid="bx-wg-view-text"]') as HTMLButtonElement).click();
    f.detectChanges();
    const listText = el.querySelector('[data-testid="bx-wg-text-list"]')?.textContent ?? '';
    expect(listText).toContain('Spec');
    expect(listText).toContain('Depends on');
    expect(listText).toContain('Unlocks');
  });

  it('shows empty state and problems state cleanly', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.set([]);
    f.componentInstance.edges.set([]);
    f.componentInstance.problems.set([{ kind: 'unknown-reference', message: 'Missing ref X' }]);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="bx-wg-empty"]')?.textContent).toContain('No work items');
    expect(el.querySelector('[data-testid="bx-wg-problems"]')?.textContent).toContain(
      'Missing ref X',
    );
  });

  it('handles keyboard arrow navigation, cycle problem reporting, view toggle back to draw, and missing-estimate / blocked states', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.set([
      mkNode('A', {
        label: 'Done no actual',
        state: 'done',
        remainingHours: 0,
        actualHours: null,
        slack: null,
      }),
      mkNode('B', {
        label: 'Unestimated',
        state: 'blocked',
        remainingHours: null,
        actualHours: null,
        slack: null,
      }),
      mkNode('C', {
        label: 'With slack',
        state: 'locked',
        remainingHours: 2,
        actualHours: null,
        slack: 4,
      }),
    ]);
    f.componentInstance.edges.set([
      { from: 'A', to: 'B' },
      { from: 'B', to: 'A' },
      { from: 'B', to: 'C' },
    ]);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="bx-wg-problems"]')?.textContent).toContain(
      'Dependency cycle',
    );
    const first = el.querySelector('.bx-wg-title') as HTMLButtonElement;
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    (el.querySelector('[data-testid="bx-wg-view-text"]') as HTMLButtonElement).click();
    f.detectChanges();
    const rowBtn = el.querySelector(
      '[data-testid="bx-wg-text-list"] li button',
    ) as HTMLButtonElement;
    rowBtn.click();
    expect(f.componentInstance.picked()).not.toBe('');
    (el.querySelector('[data-testid="bx-wg-view-draw"]') as HTMLButtonElement).click();
    f.detectChanges();
    expect(el.querySelector('[data-testid="bx-wg-canvas"]')).not.toBeNull();
  });

  it('renders a custom nodeTemplate skin hook when provided', () => {
    @Component({
      imports: [BxWorkGraph],
      template: `
        <ng-template #custom let-node let-selected="selected">
          <span class="custom-node">{{ node.id }}:{{ selected }}</span>
        </ng-template>
        <bx-work-graph [nodes]="nodes" [edges]="[]" [nodeTemplate]="custom" />
      `,
    })
    class SkinHost {
      readonly nodes = [mkNode('K-1', { label: 'Custom' })];
    }
    const f = TestBed.createComponent(SkinHost);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.custom-node')?.textContent).toBe('K-1:false');
    expect(el.querySelector('.bx-wg-title .custom-node')).not.toBeNull();
  });

  it('selects with a checkbox, shows the selection, and never selects by opening (F-017-T06)', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const box = el.querySelector(
      '.bx-wg-node[data-node-id="B"] input[type="checkbox"]',
    ) as HTMLInputElement;
    expect(box.getAttribute('aria-label')).toBe('Select B Build');
    box.click();
    expect(f.componentInstance.toggled()).toEqual({ id: 'B', range: false });
    box.dispatchEvent(new MouseEvent('click', { shiftKey: true, bubbles: true }));
    expect(f.componentInstance.toggled()).toEqual({ id: 'B', range: true });

    f.componentInstance.selectedIds.set(['B']);
    f.detectChanges();
    const card = el.querySelector('.bx-wg-node[data-node-id="B"]')!;
    expect(card.classList).toContain('bx-work-graph-selected');
    expect((card.querySelector('input[type="checkbox"]') as HTMLInputElement).checked).toBe(true);
    expect(el.querySelector('.bx-wg-node[data-node-id="A"]')!.classList).not.toContain(
      'bx-work-graph-selected',
    );

    (el.querySelector('.bx-wg-node[data-node-id="A"] .bx-wg-title') as HTMLButtonElement).click();
    expect(f.componentInstance.picked()).toBe('A');
    expect(f.componentInstance.toggled()).toEqual({ id: 'B', range: true });
  });

  it('asks for the menu from the ⋯ button, the Menu key and Shift+F10 (F-017-T06)', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const more = el.querySelector('.bx-wg-node[data-node-id="C"] .bx-wg-more') as HTMLButtonElement;
    expect(more.getAttribute('aria-label')).toBe('More actions for C Verify');
    expect(more.getAttribute('aria-haspopup')).toBe('menu');
    more.click();
    expect(f.componentInstance.menu()).toBe('C');

    const title = el.querySelector('.bx-wg-node[data-node-id="A"] .bx-wg-title') as HTMLElement;
    title.dispatchEvent(new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true }));
    expect(f.componentInstance.menu()).toBe('A');
    f.componentInstance.menu.set('');
    title.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }));
    expect(f.componentInstance.menu()).toBe('');
    title.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true }),
    );
    expect(f.componentInstance.menu()).toBe('A');
  });

  it('asks for the menu on a right click and a touch long press, the browser menu kept when the menu is off (F-017-T26)', () => {
    vi.useFakeTimers();
    try {
      const f = TestBed.createComponent(Host);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      const card = el.querySelector('.bx-wg-node[data-node-id="B"]') as HTMLElement;
      const right = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      card.dispatchEvent(right);
      expect(f.componentInstance.menu()).toBe('B');
      expect(right.defaultPrevented).toBe(true);

      f.componentInstance.menu.set('');
      const press = (id: string, hold: number, move = 0) => {
        const target = el.querySelector(`.bx-wg-node[data-node-id="${id}"] .bx-wg-title`)!;
        const at = { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: 10, clientY: 10 };
        target.dispatchEvent(new PointerEvent('pointerdown', at));
        if (move)
          target.dispatchEvent(
            new PointerEvent('pointermove', { ...at, clientX: 10 + move, clientY: 10 }),
          );
        vi.advanceTimersByTime(hold);
        target.dispatchEvent(new PointerEvent('pointerup', at));
      };
      press('C', 200);
      expect(f.componentInstance.menu()).toBe('');
      press('C', 300, 20);
      expect(f.componentInstance.menu()).toBe('');
      press('C', 600);
      expect(f.componentInstance.menu()).toBe('C');
      // The browser's own contextmenu after a long press does not ask twice.
      f.componentInstance.menu.set('');
      const after = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      el.querySelector('.bx-wg-node[data-node-id="C"]')!.dispatchEvent(after);
      expect(after.defaultPrevented).toBe(true);
      expect(f.componentInstance.menu()).toBe('');

      f.componentInstance.withMenu.set(false);
      f.detectChanges();
      const plain = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      card.dispatchEvent(plain);
      expect(plain.defaultPrevented).toBe(false);
      press('B', 600);
      expect(f.componentInstance.menu()).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('marks a step that waits (done but not finished) on its full card, the words kept (F-017-T25)', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) =>
      ns.map((n) => (n.id === 'A' ? { ...n, waiting: 'in PR #12' } : n)),
    );
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const waiting = el.querySelector('.bx-wg-node[data-node-id="A"] .bx-sc') as HTMLElement;
    expect(waiting.hasAttribute('data-waiting')).toBe(true);
    expect(waiting.textContent).toContain('Spec');
    expect(waiting.textContent).toContain('in PR #12');
    expect(
      el.querySelector('.bx-wg-node[data-node-id="B"] .bx-sc')!.hasAttribute('data-waiting'),
    ).toBe(false);
  });

  it('passes a node tooltip to its card and its list row as their title (F-017-T31)', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) =>
      ns.map((n) => (n.id === 'A' ? { ...n, tooltip: 'Waits on nothing · starts 2026-12-22' } : n)),
    );
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const card = el.querySelector('.bx-wg-node[data-node-id="A"] button.bx-sc-btn') as HTMLElement;
    expect(card.getAttribute('title')).toBe('Waits on nothing · starts 2026-12-22');
    const row = el.querySelector('.bx-wg-item[data-node-id="A"] button.bx-sc-btn') as HTMLElement;
    expect(row.getAttribute('title')).toBe('Waits on nothing · starts 2026-12-22');
    const other = el.querySelector('.bx-wg-node[data-node-id="B"] button.bx-sc-btn') as HTMLElement;
    expect(other.hasAttribute('title')).toBe(false);
  });

  it('shows an Eva glyph per state beside the state word, and the consumer handle (F-017-T06)', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) => [...ns, mkNode('D', { rank: 4, state: 'blocked' })]);
    f.componentInstance.withHandle.set(true);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const glyphs = [...el.querySelectorAll('.bx-wg-node .bx-wg-glyph')];
    expect(glyphs.map((g) => g.getAttribute('data-glyph'))).toEqual([
      'done',
      'available',
      'locked',
      'blocked',
    ]);
    for (const g of glyphs) expect(g.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.bx-wg-node[data-node-id="B"]')?.textContent).toContain('ready');
    expect(el.querySelector('.bx-wg-node[data-node-id="D"] .demo-handle')?.textContent).toBe('⠿D');
  });

  it('selects a line by click or key, raises the lit lines in under mode, and draws only lines near the screen (F-017-T08)', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const line = el.querySelector<SVGGElement>('[data-line="A->B"]')!;
    expect(line.getAttribute('aria-label')).toBe('Line from A to B');
    expect(line.getAttribute('tabindex')).toBe('0');
    line.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(f.componentInstance.line()).toEqual({ from: 'A', to: 'B' });
    f.componentInstance.line.set(null);
    el.querySelector('[data-line="B->C"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(f.componentInstance.line()).toEqual({ from: 'B', to: 'C' });

    f.componentInstance.lines.set('under');
    f.componentInstance.selectedIds.set(['C']);
    f.detectChanges();
    const layers = el.querySelectorAll('.bx-wg-svg');
    expect(layers.length).toBe(2);
    expect(layers[1]!.querySelector('[data-line="B->C"]')?.classList).toContain(
      'bx-dependency-lines-lit',
    );
    expect(layers[0]!.querySelector('[data-line="A->B"]')).not.toBeNull();

    const many = Array.from({ length: 200 }, (_, i) => mkNode(`N${i}`, { rank: i + 1 }));
    f.componentInstance.lines.set('gaps');
    f.componentInstance.nodes.set(many);
    f.componentInstance.edges.set(many.slice(1).map((n, i) => ({ from: `N${i}`, to: n.id })));
    f.detectChanges();
    const svg = el.querySelector<SVGSVGElement>('.bx-wg-svg')!;
    const stage = el.querySelector<HTMLElement>('.bx-wg-stage')!;
    expect(Number(svg.getAttribute('height'))).toBeLessThan(parseFloat(stage.style.height));
    expect(el.querySelectorAll('.bx-wg-line').length).toBeLessThan(199);
  });

  it('takes every word from labels, English by default, Italian when passed (F-017-T07)', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) => [...ns, mkNode('D', { rank: 4, state: 'blocked' })]);
    f.componentInstance.labels.set({
      graph: 'Grafo',
      textList: 'Elenco testuale',
      view: '(vista)',
      select: 'Seleziona',
      moreActionsFor: 'Altre azioni per',
      lineFrom: 'Linea da',
      lineTo: 'a',
      dependsOn: 'Dipende da',
      unlocks: 'Sblocca',
      critical: 'critico',
      slack: 'margine',
      hours: 'ore',
      unknownHours: 'n/d',
      cycle: 'Ciclo di dipendenze',
      done: 'fatto',
      available: 'pronto',
      locked: 'bloccato da altri',
      blocked: 'fermo',
    });
    f.componentInstance.edges.update((es) => [...es, { from: 'C', to: 'A', critical: false }]);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const text = (sel: string) => el.querySelector(sel)?.textContent?.replace(/\s+/g, ' ').trim();
    expect(text('[data-testid="bx-wg-view-draw"]')).toBe('Grafo');
    expect(text('[data-testid="bx-wg-view-text"]')).toBe('Elenco testuale');
    expect(el.querySelector('.bx-wg-toggle')?.getAttribute('aria-label')).toBe(
      'Release plan (vista)',
    );
    expect(
      el
        .querySelector('.bx-wg-node[data-node-id="B"] input[type="checkbox"]')
        ?.getAttribute('aria-label'),
    ).toBe('Seleziona B Build');
    expect(
      el.querySelector('.bx-wg-node[data-node-id="C"] .bx-wg-more')?.getAttribute('aria-label'),
    ).toBe('Altre azioni per C Verify');
    expect(el.querySelector('[data-line="A->B"]')?.getAttribute('aria-label')).toBe(
      'Linea da A a B',
    );
    expect(text('.bx-wg-node[data-node-id="A"] .bx-wg-node-meta')).toBe('fatto · 1ore');
    expect(text('.bx-wg-node[data-node-id="B"] .bx-wg-node-meta')).toBe('pronto · 3ore · critico');
    expect(text('.bx-wg-node[data-node-id="D"] .bx-wg-node-meta')).toContain('fermo');
    expect(text('[data-testid="bx-wg-problems"]')).toContain('Ciclo di dipendenze');
    (el.querySelector('[data-testid="bx-wg-view-text"]') as HTMLButtonElement).click();
    f.detectChanges();
    const list = text('[data-testid="bx-wg-text-list"]') ?? '';
    expect(list).toContain('Dipende da: A');
    expect(list).toContain('Sblocca: C');
    expect(list).toContain('critico');
    expect(list).not.toMatch(/Depends on|Unlocks|ready|critical/);
  });

  it('draws an edge tone apart and says it in the line name; an edge without one is unchanged (F-017-T29)', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) => [
      ...ns,
      mkNode('D', { rank: 4 }),
      mkNode('E', { rank: 5 }),
    ]);
    f.componentInstance.edges.set([
      { from: 'A', to: 'B', tone: 'ok' },
      { from: 'B', to: 'C', tone: 'decision', critical: true },
      { from: 'C', to: 'D', tone: 'dim' },
      { from: 'D', to: 'E', tone: 'faded' },
      { from: 'A', to: 'E' },
    ]);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const line = (id: string) => el.querySelector(`[data-line="${id}"]`)!;
    expect(line('A->B').getAttribute('data-tone')).toBe('ok');
    expect(line('B->C').getAttribute('data-tone')).toBe('decision');
    expect(line('C->D').getAttribute('data-tone')).toBe('dim');
    expect(line('D->E').getAttribute('data-tone')).toBe('faded');
    expect(line('A->B').getAttribute('aria-label')).toBe('Line from A to B, taken');
    expect(line('B->C').getAttribute('aria-label')).toBe('Line from B to C, decision');
    expect(line('C->D').getAttribute('aria-label')).toBe('Line from C to D, conditional');
    expect(line('D->E').getAttribute('aria-label')).toBe('Line from D to E, not taken');
    // A toned line's arrowhead is in its tone, never the critical accent.
    const marker = (id: string) =>
      line(id)
        .querySelector('.bx-wg-edge')!
        .getAttribute('marker-end')!
        .replace(/^url\(#|\)$/g, '');
    expect(el.querySelector(`[id="${marker('B->C')}"] path`)?.getAttribute('class')).toBe(
      'bx-wg-arrow-decision',
    );
    expect(line('A->E').hasAttribute('data-tone')).toBe(false);
    expect(line('A->E').getAttribute('aria-label')).toBe('Line from A to E');
    expect(el.querySelector(`[id="${marker('A->E')}"] path`)?.getAttribute('class')).toBe(
      'bx-wg-arrow',
    );

    f.componentInstance.labels.set({
      toneOk: 'percorsa',
      toneDecision: 'decisione',
      toneDim: 'condizionale',
      toneFaded: 'non percorsa',
    });
    f.detectChanges();
    expect(line('A->B').getAttribute('aria-label')).toBe('Line from A to B, percorsa');
    expect(line('D->E').getAttribute('aria-label')).toBe('Line from D to E, non percorsa');
  });

  it('keeps the English words by default', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) => [
      ...ns,
      mkNode('D', { rank: 4, state: 'available', remainingHours: null, slack: 2 }),
    ]);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.bx-wg-toggle')?.getAttribute('aria-label')).toBe('Release plan view');
    expect(
      el.querySelector('.bx-wg-node[data-node-id="D"] .bx-wg-node-meta')?.textContent?.trim(),
    ).toBe('ready · ? · +2h slack');
  });

  it('emits nodeFocus with the id on hover and focus and null on leave (F-017-T07)', () => {
    vi.useFakeTimers();
    onTestFinished(() => void vi.useRealTimers());
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const card = el.querySelector('.bx-wg-node[data-node-id="B"]')!;
    card.dispatchEvent(new PointerEvent('pointerenter'));
    card.dispatchEvent(new PointerEvent('pointerleave'));
    // B-022-T01: the pointer's leave waits 150 ms; focus moves at once.
    vi.advanceTimersByTime(150);
    card.querySelector('.bx-wg-title')!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    card
      .querySelector('.bx-wg-title')!
      .dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(f.componentInstance.focused).toEqual(['B', null, 'B', null]);
  });

  it('marks lineage and dimmed cards from highlight, with a border and no opacity (F-017-T07)', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.highlight.set({ A: 'lineage', B: 'lineage', C: 'dim' });
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const card = (id: string) =>
      el.querySelector<HTMLElement>(`.bx-wg-node[data-node-id="${id}"]`)!;
    expect(card('A').getAttribute('data-highlight')).toBe('lineage');
    expect(card('C').getAttribute('data-highlight')).toBe('dim');
    f.componentInstance.highlight.set({});
    f.detectChanges();
    expect(card('C').hasAttribute('data-highlight')).toBe(false);
  });

  it('leaves out the checkbox and the ⋯ button when switched off (F-017-T07)', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.selectable.set(false);
    f.componentInstance.withMenu.set(false);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.bx-wg-check')).toBeNull();
    expect(el.querySelector('.bx-wg-more')).toBeNull();
    expect(el.querySelector('.bx-wg-bar')).toBeNull();
    f.componentInstance.withMenu.set(true);
    f.detectChanges();
    expect(el.querySelectorAll('.bx-wg-more').length).toBe(3);
    expect(el.querySelector('.bx-wg-check')).toBeNull();
  });

  it('returns focus to a card title with focusNode, in either view (F-017-T07)', () => {
    const f = TestBed.createComponent(GraphRefHost);
    f.detectChanges();
    document.body.appendChild(f.nativeElement);
    const el: HTMLElement = f.nativeElement;
    const graph = f.componentInstance.graph();
    graph.focusNode('B');
    expect(document.activeElement).toBe(
      el.querySelector('.bx-wg-node[data-node-id="B"] .bx-wg-title'),
    );
    (el.querySelector('[data-testid="bx-wg-view-text"]') as HTMLButtonElement).click();
    f.detectChanges();
    graph.focusNode('A');
    expect(document.activeElement).toBe(el.querySelector('.bx-wg-item[data-node-id="A"] button'));
    f.nativeElement.remove();
  });
});

describe('BxWorkGraph kept focus and highlight roles (F-017-T09)', () => {
  function chain() {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) => [...ns, mkNode('D', { label: 'Ship', rank: 4 })]);
    f.componentInstance.edges.update((es) => [...es, { from: 'C', to: 'D', critical: false }]);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const card = (id: string) =>
      el.querySelector<HTMLElement>(`.bx-wg-node[data-node-id="${id}"]`)!;
    const line = (k: string) => el.querySelector(`[data-line="${k}"]`)!;
    return { f, el, card, line };
  }

  it('a click on a card keeps it focused, lighting what it needs and what waits on it', () => {
    const { f, card, line } = chain();
    card('B').querySelector<HTMLElement>('.bx-wg-title')!.click();
    f.detectChanges();
    expect(f.componentInstance.kept()).toBe('B');
    expect(card('B').getAttribute('data-role')).toBe('focus');
    expect(card('A').getAttribute('data-role')).toBe('needs');
    expect(card('C').getAttribute('data-role')).toBe('waits');
    expect(card('D').getAttribute('data-role')).toBe('waits');
    expect(card('A').querySelector('.bx-wg-role')?.textContent?.trim()).toBe('needed');
    expect(card('D').querySelector('.bx-wg-role')?.textContent?.trim()).toBe('waits');
    expect(line('A->B').getAttribute('data-role')).toBe('needs');
    expect(line('B->C').getAttribute('data-role')).toBe('waits');
    expect(line('C->D').getAttribute('data-role')).toBe('waits');
  });

  it('keeps the focus when the pointer leaves or the view scrolls, and dims the cards outside the chain', () => {
    const { f, card } = chain();
    f.componentInstance.nodes.update((ns) => [...ns, mkNode('E', { label: 'Aside', rank: 5 })]);
    f.componentInstance.kept.set('C');
    f.detectChanges();
    card('C').dispatchEvent(new PointerEvent('pointerleave'));
    window.dispatchEvent(new Event('scroll'));
    f.detectChanges();
    expect(f.componentInstance.kept()).toBe('C');
    expect(card('C').getAttribute('data-role')).toBe('focus');
    expect(card('E').getAttribute('data-highlight')).toBe('dim');
    expect(card('E').hasAttribute('data-role')).toBe(false);
  });

  it('hover lights the chain without keeping it; a kept focus wins over hover', () => {
    vi.useFakeTimers();
    onTestFinished(() => void vi.useRealTimers());
    const { f, card } = chain();
    card('C').dispatchEvent(new PointerEvent('pointerenter'));
    f.detectChanges();
    expect(card('A').getAttribute('data-role')).toBe('needs');
    card('C').dispatchEvent(new PointerEvent('pointerleave'));
    vi.advanceTimersByTime(150);
    f.detectChanges();
    expect(card('A').hasAttribute('data-role')).toBe(false);
    expect(f.componentInstance.kept()).toBeNull();
    f.componentInstance.kept.set('A');
    f.detectChanges();
    card('D').dispatchEvent(new PointerEvent('pointerenter'));
    f.detectChanges();
    expect(card('A').getAttribute('data-role')).toBe('focus');
  });

  it('Escape or a click on the empty stage lets the focus go', () => {
    const { f, el, card } = chain();
    f.componentInstance.kept.set('B');
    f.detectChanges();
    card('B')
      .querySelector('.bx-wg-title')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    f.detectChanges();
    expect(f.componentInstance.kept()).toBeNull();
    f.componentInstance.kept.set('B');
    f.detectChanges();
    el.querySelector<HTMLElement>('.bx-wg-stage')!.click();
    f.detectChanges();
    expect(f.componentInstance.kept()).toBeNull();
  });

  it('takes the role words from labels', () => {
    const { f, card } = chain();
    f.componentInstance.labels.set({ needs: 'serve', waits: 'attende' });
    f.componentInstance.kept.set('B');
    f.detectChanges();
    expect(card('A').querySelector('.bx-wg-role')?.textContent?.trim()).toBe('serve');
    expect(card('C').querySelector('.bx-wg-role')?.textContent?.trim()).toBe('attende');
  });

  it("a consumer's highlight still wins for its cards", () => {
    const { f, card } = chain();
    f.componentInstance.highlight.set({ D: 'lineage' });
    f.componentInstance.kept.set('A');
    f.detectChanges();
    expect(card('D').getAttribute('data-highlight')).toBe('lineage');
  });
});

describe('BxWorkGraph hover grace (B-022-T01)', () => {
  function setup() {
    vi.useFakeTimers();
    onTestFinished(() => void vi.useRealTimers());
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) => [...ns, mkNode('D', { label: 'Ship', rank: 4 })]);
    f.componentInstance.edges.update((es) => [...es, { from: 'C', to: 'D', critical: false }]);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const card = (id: string) =>
      el.querySelector<HTMLElement>(`.bx-wg-node[data-node-id="${id}"]`)!;
    const role = (id: string) => card(id).getAttribute('data-role');
    return { f, card, role };
  }

  it('keeps the highlight for 150 ms after the pointer leaves a card, then returns to normal', () => {
    const { f, card, role } = setup();
    card('B').dispatchEvent(new PointerEvent('pointerenter'));
    card('B').dispatchEvent(new PointerEvent('pointerleave'));
    f.detectChanges();
    expect(role('B')).toBe('focus');
    vi.advanceTimersByTime(149);
    f.detectChanges();
    expect(role('B')).toBe('focus');
    vi.advanceTimersByTime(1);
    f.detectChanges();
    expect(role('B')).toBeNull();
    expect(f.componentInstance.focused).toEqual(['B', null]);
  });

  it('switches straight to the next card entered within the delay, with no normal frame', () => {
    const { f, card, role } = setup();
    card('A').dispatchEvent(new PointerEvent('pointerenter'));
    card('A').dispatchEvent(new PointerEvent('pointerleave'));
    f.detectChanges();
    vi.advanceTimersByTime(60);
    card('C').dispatchEvent(new PointerEvent('pointerenter'));
    f.detectChanges();
    expect(role('C')).toBe('focus');
    expect(role('A')).toBe('needs');
    vi.advanceTimersByTime(500);
    f.detectChanges();
    expect(role('C')).toBe('focus');
    expect(f.componentInstance.focused).toEqual(['A', 'C']);
  });

  it('moves the highlight at once on focus changes', () => {
    const { f, card, role } = setup();
    const title = (id: string) => card(id).querySelector('.bx-wg-title')!;
    title('B').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    f.detectChanges();
    expect(role('B')).toBe('focus');
    title('B').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    f.detectChanges();
    expect(role('B')).toBeNull();
  });

  it('clears the timer on destroy', () => {
    const { f, card } = setup();
    card('B').dispatchEvent(new PointerEvent('pointerenter'));
    const before = vi.getTimerCount();
    card('B').dispatchEvent(new PointerEvent('pointerleave'));
    expect(vi.getTimerCount()).toBe(before + 1);
    f.destroy();
    expect(vi.getTimerCount()).toBeLessThanOrEqual(before);
    vi.advanceTimersByTime(500);
    expect(f.componentInstance.focused).toEqual(['B']);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `<bx-work-graph #g [nodes]="nodes" [edges]="[]" (visibleNodes)="seen.push($event)" />`,
})
class GraphRefHost {
  readonly graph = viewChild.required<BxWorkGraph>('g');
  readonly nodes = [mkNode('A', { rank: 1 }), mkNode('B', { rank: 2 })];
  readonly seen: (readonly string[])[] = [];
}

describe('BxWorkGraph visible window and scrollTo (F-017-T13)', () => {
  it('emits visibleNodes from the measured on-screen window and scrollTo scrolls and focuses a step', async () => {
    const f = TestBed.createComponent(GraphRefHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const stage = el.querySelector<HTMLElement>('.bx-wg-stage')!;
    // Simulate stage positioned in viewport so cards A and B are on screen
    stage.getBoundingClientRect = () =>
      ({
        top: 0,
        left: 0,
        bottom: 600,
        right: 1200,
        width: 1200,
        height: 600,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    window.dispatchEvent(new Event('scroll'));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    f.detectChanges();
    expect(f.componentInstance.seen.length).toBeGreaterThan(0);
    expect(f.componentInstance.seen.at(-1)).toEqual(['A', 'B']);

    // Scroll stage far above viewport so nothing is on screen
    stage.getBoundingClientRect = () =>
      ({
        top: -5000,
        left: 0,
        bottom: -4400,
        right: 1200,
        width: 1200,
        height: 600,
        x: 0,
        y: -5000,
        toJSON: () => ({}),
      }) as DOMRect;
    window.dispatchEvent(new Event('scroll'));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    f.detectChanges();
    expect(f.componentInstance.seen.at(-1)).toEqual([]);

    // scrollTo brings the card into view and focuses its title button
    const cardB = el.querySelector<HTMLElement>('.bx-wg-node[data-node-id="B"]')!;
    let scrolled = false;
    cardB.scrollIntoView = () => {
      scrolled = true;
    };
    f.componentInstance.graph().scrollTo('B');
    expect(scrolled).toBe(true);
    expect(document.activeElement).toBe(cardB.querySelector('.bx-wg-title'));
  });
});

describe('BxWorkGraph selection by modifier clicks and lasso (F-017-T15)', () => {
  function mount() {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const card = (id: string) =>
      el.querySelector<HTMLElement>(`.bx-wg-node[data-node-id="${id}"]`)!;
    const stage = el.querySelector<HTMLElement>('.bx-wg-stage')!;
    const click = (target: HTMLElement, mods: PointerEventInit) => {
      target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, ...mods }));
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, ...mods }));
      f.detectChanges();
    };
    const pos = (id: string) => ({
      x: parseFloat(card(id).style.left),
      y: parseFloat(card(id).style.top),
    });
    const drag = (from: { x: number; y: number }, to: { x: number; y: number }, shift = false) => {
      const at = (type: string, p: { x: number; y: number }) =>
        stage.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            button: 0,
            pointerType: 'mouse',
            clientX: p.x,
            clientY: p.y,
            shiftKey: shift,
          }),
        );
      at('pointerdown', from);
      at('pointermove', to);
      f.detectChanges();
      const band = el.querySelector('.bx-wg-lasso');
      at('pointerup', to);
      stage.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: shift }));
      f.detectChanges();
      return band;
    };
    return { f, el, card, click, drag, pos };
  }

  it('Ctrl-click and Cmd-click on a card toggle it without opening it or keeping focus', () => {
    const { f, card, click } = mount();
    click(card('B').querySelector<HTMLElement>('.bx-wg-title')!, { ctrlKey: true });
    expect(f.componentInstance.toggled()).toEqual({ id: 'B', range: false });
    expect(f.componentInstance.picked()).toBe('');
    expect(f.componentInstance.kept()).toBeNull();
    click(card('C'), { metaKey: true });
    expect(f.componentInstance.toggled()).toEqual({ id: 'C', range: false });
  });

  it('Shift-click asks for the range, once, also on the checkbox', () => {
    const { f, card, click } = mount();
    click(card('C').querySelector<HTMLElement>('.bx-wg-title')!, { shiftKey: true });
    expect(f.componentInstance.toggles).toEqual([{ id: 'C', range: true }]);
    expect(f.componentInstance.picked()).toBe('');
    click(card('A').querySelector<HTMLElement>('.bx-sc-check')!, { shiftKey: true });
    expect(f.componentInstance.toggles).toEqual([
      { id: 'C', range: true },
      { id: 'A', range: true },
    ]);
  });

  it('a plain click still opens from the title and keeps the card in focus', () => {
    const { f, card, click } = mount();
    click(card('B').querySelector<HTMLElement>('.bx-wg-title')!, {});
    expect(f.componentInstance.picked()).toBe('B');
    expect(f.componentInstance.kept()).toBe('B');
    expect(f.componentInstance.toggles).toEqual([]);
  });

  it('dragging on the empty stage draws a band and emits the cards it touches', () => {
    const { f, drag, pos } = mount();
    f.componentInstance.kept.set('B');
    f.detectChanges();
    const a = pos('A');
    const band = drag({ x: a.x + 2, y: a.y + 2 }, { x: a.x + 20, y: a.y + 20 });
    expect(band).not.toBeNull();
    expect(f.componentInstance.lassoed()).toEqual({ ids: ['A'], add: false });
    expect(f.componentInstance.kept()).toBe('B');
    drag({ x: 0, y: 0 }, { x: 10000, y: 10000 }, true);
    expect(f.componentInstance.lassoed()).toEqual({ ids: ['A', 'B', 'C'], add: true });
  });

  it('a press without a drag is still a click that lets the focus go', () => {
    const { f, el, drag } = mount();
    f.componentInstance.kept.set('B');
    f.detectChanges();
    drag({ x: 5, y: 5 }, { x: 6, y: 6 });
    expect(f.componentInstance.lassoed()).toBeNull();
    expect(f.componentInstance.kept()).toBeNull();
    expect(el.querySelector('.bx-wg-lasso')).toBeNull();
  });
});

describe('BxWorkGraph text list rows are step cards (B-021-T01)', () => {
  it('each Text list row is a bx-step-card row with project, area, kind, state, hours and slack; dependencies and unlocks stay on the row', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.nodes.update((ns) =>
      ns.map((n) => ({
        ...n,
        project: 'Relay',
        projectIcon: '🛰',
        area: n.id === 'A' ? 'Web' : 'Core',
        categoryIcon: 'code',
        categoryLabel: 'Code',
      })),
    );
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    (el.querySelector('[data-testid="bx-wg-view-text"]') as HTMLButtonElement).click();
    f.detectChanges();
    const rows = [...el.querySelectorAll<HTMLElement>('[data-testid="bx-wg-text-list"] li')];
    expect(rows.map((r) => r.getAttribute('data-node-id'))).toEqual(['A', 'B', 'C']);
    expect(el.querySelector('.bx-wg-row')).toBeNull();
    const b = rows[1]!;
    const card = b.querySelector('bx-step-card .bx-sc[data-size="row"]')!;
    expect(card).not.toBeNull();
    expect(card.classList.contains('bx-step-card-critical')).toBe(true);
    const button = card.querySelector<HTMLButtonElement>('button')!;
    expect(button.querySelector('.bx-sc-mark')!.textContent!.trim()).toBe('🛰');
    expect(button.querySelector('.bx-sc-cat')).not.toBeNull();
    expect(button.getAttribute('aria-label')).toBe(
      'Relay · Code · B · Build · ready · 3h · critical',
    );
    // The area's colour on the card's edge, its name and the project's name in words on the row.
    expect((card as HTMLElement).style.getPropertyValue('--bx-sc-tone')).toContain('--bx-series');
    const words = b.textContent!.replace(/\s+/g, ' ');
    expect(words).toContain('Relay');
    expect(words).toContain('Core');
    expect(words).toContain('Depends on: A');
    expect(words).toContain('Unlocks: C');
    expect(b.querySelector('.bx-wg-rank')!.textContent!.trim()).toBe('2');
    const slackRow = rows[0]!.textContent!.replace(/\s+/g, ' ');
    expect(slackRow).toContain('1h');
    button.click();
    expect(f.componentInstance.picked()).toBe('B');
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      label="Pick plan"
      [nodes]="nodes()"
      [selectedIds]="selectedIds()"
      [pickOrder]="true"
      [labels]="{ picked: 'picked as' }"
      (selectionToggle)="toggled.push($event.id)"
      (lassoSelect)="lassoed = $event.ids"
    />
  `,
})
class PickHost {
  readonly nodes = signal<WorkGraphNode[]>([
    mkNode('A', { rank: 1, state: 'done', selectable: false, menu: false }),
    mkNode('B', { rank: 2 }),
    mkNode('C', { rank: 3 }),
    mkNode('D', { rank: 4, menu: false }),
  ]);
  readonly selectedIds = signal<readonly string[]>(['C', 'B']);
  readonly toggled: string[] = [];
  lassoed: readonly string[] = [];
}

describe('BxWorkGraph pick order and per-card select and menu (F-017-T32)', () => {
  const card = (el: HTMLElement, id: string) =>
    el.querySelector<HTMLElement>(`.bx-wg-node[data-node-id="${id}"]`)!;

  it('shows the pick number beside the checkbox, in the order of selectedIds, and says it in the checkbox name', () => {
    const f = TestBed.createComponent(PickHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(card(el, 'C').querySelector('.bx-sc-pick')!.textContent!.trim()).toBe('1');
    expect(card(el, 'B').querySelector('.bx-sc-pick')!.textContent!.trim()).toBe('2');
    expect(card(el, 'D').querySelector('.bx-sc-pick')).toBeNull();
    expect(card(el, 'C').querySelector('.bx-sc-check')!.getAttribute('aria-label')).toBe(
      'Select C Task C, picked as 1',
    );
    f.componentInstance.selectedIds.set(['B']);
    f.detectChanges();
    expect(card(el, 'B').querySelector('.bx-sc-pick')!.textContent!.trim()).toBe('1');
    expect(card(el, 'C').querySelector('.bx-sc-pick')).toBeNull();
  });

  // 𖣂 NERV's look, the one the owner knows: plain bold text, no badge.
  it('draws the pick number as plain text beside the checkbox, hidden from screen readers (the checkbox says it)', () => {
    const f = TestBed.createComponent(PickHost);
    f.detectChanges();
    const number = card(f.nativeElement, 'C').querySelector('.bx-sc-check + .bx-sc-pick')!;
    expect(number.tagName).toBe('SPAN');
    expect(number.getAttribute('aria-hidden')).toBe('true');
  });

  it('never selects a card whose checkbox is off: not by a Ctrl or Shift click, not by the lasso', () => {
    const f = TestBed.createComponent(PickHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const click = (id: string, mods: MouseEventInit) => {
      card(el, id).dispatchEvent(new MouseEvent('click', { bubbles: true, ...mods }));
      f.detectChanges();
    };
    click('A', { ctrlKey: true });
    click('A', { shiftKey: true });
    expect(f.componentInstance.toggled).toEqual([]);
    click('D', { ctrlKey: true });
    expect(f.componentInstance.toggled).toEqual(['D']);
    const stage = el.querySelector<HTMLElement>('.bx-wg-stage')!;
    const at = (type: string, x: number) =>
      stage.dispatchEvent(
        new PointerEvent(type, { button: 0, pointerType: 'mouse', clientX: x, clientY: x }),
      );
    at('pointerdown', 0);
    at('pointermove', 10000);
    at('pointerup', 10000);
    expect(f.componentInstance.lassoed).toEqual(['B', 'C', 'D']);
  });

  it('leaves out the checkbox or the menu of a card whose node turns it off', () => {
    const f = TestBed.createComponent(PickHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(card(el, 'A').querySelector('.bx-sc-check')).toBeNull();
    expect(card(el, 'A').querySelector('.bx-sc-more')).toBeNull();
    expect(card(el, 'B').querySelector('.bx-sc-check')).not.toBeNull();
    expect(card(el, 'B').querySelector('.bx-sc-more')).not.toBeNull();
    expect(card(el, 'D').querySelector('.bx-sc-check')).not.toBeNull();
    expect(card(el, 'D').querySelector('.bx-sc-more')).toBeNull();
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      [layoutMode]="mode()"
      [nodes]="nodes"
      [edges]="edges"
      [movable]="movable()"
      [menu]="menu()"
      [rowTemplate]="rows() ? body : null"
      (move)="moved.push($event)"
      (menuRequest)="asked.push($event)"
    />
    <ng-template #body let-n>
      <em class="host-body">{{ n.id }} body</em>
    </ng-template>
  `,
})
class RowHost {
  readonly mode = signal<'tree' | 'list'>('list');
  readonly movable = signal(true);
  readonly menu = signal(true);
  readonly rows = signal(true);
  readonly nodes = [
    mkNode('A', { rank: 1, state: 'done' }),
    mkNode('B', { rank: 2 }),
    mkNode('C', { rank: 3 }),
    mkNode('D', { rank: 4, menu: false }),
  ];
  readonly edges: WorkGraphEdge[] = [
    { from: 'A', to: 'B' },
    { from: 'B', to: 'C' },
  ];
  readonly moved: { id: string; direction: string }[] = [];
  readonly asked: string[] = [];
}

describe('BxWorkGraph tree and list rows take the host body, move and menu (F-017-T22)', () => {
  for (const mode of ['list', 'tree'] as const) {
    it(`${mode} rows show the host's row template, a move control and a card menu on open rows`, () => {
      const f = TestBed.createComponent(RowHost);
      f.componentInstance.mode.set(mode);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      const row = (id: string) =>
        el.querySelector<HTMLElement>(
          `${mode === 'list' ? '[data-testid="bx-wg-text-list"]' : '[data-testid="bx-wg-tree"]'} li[data-node-id="${id}"]`,
        )!;
      expect(row('B').querySelector('.host-body')!.textContent).toContain('B body');
      // Open rows offer both controls; a done row offers the menu only.
      expect(row('A').querySelector('[data-testid="bx-wg-move-earlier"]')).toBeNull();
      expect(row('A').querySelector('.bx-wg-row-more')).not.toBeNull();
      row('B').querySelector<HTMLButtonElement>('[data-testid="bx-wg-move-later"] button')!.click();
      expect(f.componentInstance.moved).toEqual([{ id: 'B', direction: 'later' }]);
      const more = row('C').querySelector<HTMLButtonElement>('.bx-wg-row-more')!;
      expect(more.getAttribute('aria-label')).toBe('More actions for C Task C');
      more.click();
      expect(f.componentInstance.asked).toEqual(['C']);
      // F-017-T32: a step whose own menu is off has none on its row either.
      expect(row('D').querySelector('.bx-wg-row-more')).toBeNull();
      expect(row('D').querySelector('[data-testid="bx-wg-move-later"]')).not.toBeNull();
    });
  }

  it('a row has no menu or move control when the host turns them off, and keeps its words without a template', () => {
    const f = TestBed.createComponent(RowHost);
    f.componentInstance.menu.set(false);
    f.componentInstance.movable.set(false);
    f.componentInstance.rows.set(false);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.bx-wg-row-more')).toBeNull();
    expect(el.querySelector('[data-testid="bx-wg-move-later"]')).toBeNull();
    expect(el.querySelector('.host-body')).toBeNull();
    expect(el.querySelector('[data-testid="bx-wg-text-list"]')!.textContent).toContain(
      'Depends on: A',
    );
  });
});
