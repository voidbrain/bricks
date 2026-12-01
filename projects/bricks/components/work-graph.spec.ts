import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxWorkGraph,
  layoutWorkGraph,
  type WorkGraphEdge,
  type WorkGraphNode,
  type WorkGraphProblem,
} from './work-graph';

const mkNode = (id: string, extra: Partial<WorkGraphNode> = {}): WorkGraphNode => ({
  id,
  label: `Task ${id}`,
  lane: 'agent',
  remainingHours: 2,
  actualHours: null,
  slack: 0,
  state: 'available',
  critical: false,
  link: `https://example.com/${id}`,
  ...extra,
});

describe('layoutWorkGraph (F-017-T02)', () => {
  it('lays out a chain deterministically left to right', () => {
    const nodes = [mkNode('A'), mkNode('B'), mkNode('C')];
    const edges: WorkGraphEdge[] = [
      { from: 'A', to: 'B', critical: true },
      { from: 'B', to: 'C', critical: true },
    ];
    const first = layoutWorkGraph(nodes, edges);
    const second = layoutWorkGraph(nodes, edges);
    expect(first).toEqual(second);
    expect(first.cycle).toBeNull();
    const byId = new Map(first.nodes.map((n) => [n.node.id, n]));
    expect(byId.get('A')!.x).toBeLessThan(byId.get('B')!.x);
    expect(byId.get('B')!.x).toBeLessThan(byId.get('C')!.x);
    expect(first.edges.length).toBe(2);
  });

  it('lays out a diamond with two middle nodes stacked in layer 1', () => {
    const nodes = [
      mkNode('A'),
      mkNode('B', { critical: true }),
      mkNode('C', { slack: 3 }),
      mkNode('D'),
    ];
    const edges: WorkGraphEdge[] = [
      { from: 'A', to: 'B' },
      { from: 'A', to: 'C' },
      { from: 'B', to: 'D' },
      { from: 'C', to: 'D' },
    ];
    const out = layoutWorkGraph(nodes, edges);
    const byId = new Map(out.nodes.map((n) => [n.node.id, n]));
    expect(byId.get('A')!.layer).toBe(0);
    expect(byId.get('B')!.layer).toBe(1);
    expect(byId.get('C')!.layer).toBe(1);
    expect(byId.get('D')!.layer).toBe(2);
    expect(byId.get('B')!.y).not.toBe(byId.get('C')!.y);
  });

  it('places two lanes with a cross-lane edge and an isolated node', () => {
    const nodes = [
      mkNode('A', { lane: 'agent' }),
      mkNode('B', { lane: 'owner' }),
      mkNode('Z', { lane: 'night' }),
    ];
    const out = layoutWorkGraph(nodes, [{ from: 'A', to: 'B' }]);
    expect(out.lanes.map((l) => l.id)).toEqual(['agent', 'night', 'owner']);
    const byId = new Map(out.nodes.map((n) => [n.node.id, n]));
    expect(byId.get('A')!.y).not.toBe(byId.get('B')!.y);
    expect(byId.get('Z')!.layer).toBe(0);
  });

  it('rejects a cycle with the cycle named instead of hanging', () => {
    const nodes = [mkNode('X'), mkNode('Y')];
    const out = layoutWorkGraph(nodes, [
      { from: 'X', to: 'Y' },
      { from: 'Y', to: 'X' },
    ]);
    expect(out.cycle).not.toBeNull();
    expect(out.cycle).toContain('X');
    expect(out.cycle).toContain('Y');
  });

  it('lays out 150 nodes in well under 1 second', () => {
    const lanes = ['agent', 'owner', 'night', 'codex'];
    const nodes = Array.from({ length: 150 }, (_, i) =>
      mkNode(`N-${i}`, { lane: lanes[i % lanes.length]! }),
    );
    const edges: WorkGraphEdge[] = Array.from({ length: 140 }, (_, i) => ({
      from: `N-${i}`,
      to: `N-${i + 1}`,
    }));
    const start = performance.now();
    const out = layoutWorkGraph(nodes, edges);
    const elapsed = performance.now() - start;
    expect(out.nodes.length).toBe(150);
    expect(elapsed).toBeLessThan(1000);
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
      (nodeSelect)="picked.set($event)"
    />
  `,
})
class Host {
  readonly nodes = signal<WorkGraphNode[]>([
    mkNode('A', {
      label: 'Spec',
      lane: 'agent',
      state: 'done',
      remainingHours: 0,
      actualHours: 1,
      slack: null,
    }),
    mkNode('B', {
      label: 'Build',
      lane: 'agent',
      state: 'available',
      critical: true,
      remainingHours: 3,
      slack: 0,
    }),
    mkNode('C', {
      label: 'Verify',
      lane: 'owner',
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
}

describe('BxWorkGraph (F-017-T03)', () => {
  it('draws lanes, nodes, critical labels, text list fallback, and emits nodeSelect', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;

    expect(el.querySelectorAll('.bx-wg-lane').length).toBe(2);
    expect(el.querySelectorAll('.bx-wg-node').length).toBe(3);
    expect(el.querySelector('.bx-wg-node[data-node-id="B"]')?.textContent).toContain('critical');

    // Click emits nodeSelect.
    (el.querySelector('.bx-wg-node[data-node-id="B"]') as HTMLButtonElement).click();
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
    const first = el.querySelector('.bx-wg-node') as HTMLButtonElement;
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
    (el.querySelector('.bx-wg-node') as HTMLButtonElement).click();
    f.detectChanges();
    expect(el.querySelector('.custom-node')?.textContent).toBe('K-1:true');
  });
});
