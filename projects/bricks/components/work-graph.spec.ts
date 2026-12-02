import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxWorkGraph,
  layoutWorkGraph,
  workGraphColumns,
  type WorkGraphEdge,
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
      (selectionToggle)="toggled.set($event)"
      (menuRequest)="menu.set($event)"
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
    expect(el.querySelectorAll('.bx-wg-edge.critical').length).toBe(1);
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
    const rowBtn = el.querySelector('.bx-wg-row-btn') as HTMLButtonElement;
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
    expect(card.classList).toContain('selected');
    expect((card.querySelector('input[type="checkbox"]') as HTMLInputElement).checked).toBe(true);
    expect(el.querySelector('.bx-wg-node[data-node-id="A"]')!.classList).not.toContain('selected');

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
});
