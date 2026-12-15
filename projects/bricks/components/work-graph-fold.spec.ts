import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxWorkGraph, type WorkGraphLabels } from './work-graph';
import { foldWorkGraphAreas, workGraphFoldId, type WorkGraphNode } from './work-graph-layout';

const node = (id: string, area: string, rank: number, patch: Partial<WorkGraphNode> = {}) =>
  ({
    id,
    label: id,
    rank,
    remainingHours: 1,
    actualHours: null,
    slack: 0,
    state: 'available',
    critical: false,
    area,
    ...patch,
  }) as WorkGraphNode;

const nodes = [
  node('A-01', 'Library', 1, { critical: true }),
  node('B-01', 'Docs', 2),
  node('A-02', 'Library', 3, { remainingHours: 2 }),
  node('C-01', 'Tools', 4),
];
const edges = [
  { from: 'A-01', to: 'A-02' },
  { from: 'A-01', to: 'B-01' },
  { from: 'A-02', to: 'B-01' },
  { from: 'B-01', to: 'C-01' },
];

describe('foldWorkGraphAreas (F-017-T28)', () => {
  it('leaves the graph as it is with no area folded', () => {
    const r = foldWorkGraphAreas(nodes, edges, []);
    expect(r.nodes).toEqual(nodes);
    expect(r.edges).toEqual(edges);
    expect(r.heads.size).toBe(0);
  });

  it('folds an area into one head that counts its steps, at its first rank, with its hours and lines', () => {
    const r = foldWorkGraphAreas(nodes, edges, ['Library']);
    const id = workGraphFoldId('Library');
    expect(r.nodes.map((n) => n.id)).toEqual(['B-01', 'C-01', id]);
    const head = r.nodes.find((n) => n.id === id)!;
    expect(head).toMatchObject({ rank: 1, remainingHours: 3, critical: true, area: 'Library' });
    expect(r.heads.get(id)).toEqual({ id, area: 'Library', count: 2 });
    // the line inside the area goes, the two lines out of it become one
    expect(r.edges).toEqual([
      { from: id, to: 'B-01' },
      { from: 'B-01', to: 'C-01' },
    ]);
  });

  it('folds every area for a fold-all: every step counted in a head', () => {
    const r = foldWorkGraphAreas(nodes, edges, ['Library', 'Docs', 'Tools']);
    expect([...r.heads.values()].reduce((s, h) => s + h.count, 0)).toBe(nodes.length);
    expect(r.nodes).toHaveLength(3);
    expect(r.edges.map((e) => `${e.from}>${e.to}`)).toEqual([
      `${workGraphFoldId('Library')}>${workGraphFoldId('Docs')}`,
      `${workGraphFoldId('Docs')}>${workGraphFoldId('Tools')}`,
    ]);
  });

  it('ignores an area the graph does not have', () => {
    expect(foldWorkGraphAreas(nodes, edges, ['Nowhere']).nodes).toEqual(nodes);
  });
});

@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      label="Lavori"
      [nodes]="nodes"
      [edges]="edges"
      [areaFolding]="true"
      [labels]="labels()"
      [(foldedAreas)]="folded"
    />
  `,
})
class FoldHost {
  readonly nodes = nodes;
  readonly edges = edges;
  readonly labels = signal<Partial<WorkGraphLabels>>({});
  readonly folded = signal<readonly string[]>([]);
  readonly graph = viewChild.required(BxWorkGraph);
}

describe('bx-work-graph area folds (F-017-T28)', () => {
  async function render() {
    const fixture = TestBed.createComponent(FoldHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const bar = () => [...el.querySelectorAll<HTMLButtonElement>('.bx-wg-area-folds button')];
    const cards = () => [...el.querySelectorAll('.bx-wg-stage bx-step-card')];
    const heads = () => [...el.querySelectorAll<HTMLButtonElement>('.bx-wg-fold-head')];
    return { fixture, el, bar, cards, heads, host: fixture.componentInstance };
  }

  it('lists each area with its count, open, and folds one into a head by click', async () => {
    const { fixture, el, bar, cards, heads, host } = await render();
    expect(el.querySelector('.bx-wg-area-folds')?.getAttribute('aria-label')).toBe('Areas');
    expect(bar().map((b) => b.textContent?.trim())).toEqual([
      'Docs · 1 step',
      'Library · 2 steps',
      'Tools · 1 step',
    ]);
    expect(bar().every((b) => b.getAttribute('aria-expanded') === 'true')).toBe(true);
    bar()[1]!.click();
    await fixture.whenStable();
    expect(host.folded()).toEqual(['Library']);
    expect(cards()).toHaveLength(2);
    expect(heads().map((h) => [h.textContent?.trim(), h.dataset['count']])).toEqual([
      ['Library · 2 steps', '2'],
    ]);
    heads()[0]!.click();
    await fixture.whenStable();
    expect(host.folded()).toEqual([]);
    expect(cards()).toHaveLength(4);
  });

  it("takes a host's fold-all and open-all, and its words", async () => {
    const { fixture, cards, heads, bar, host } = await render();
    host.labels.set({ areas: 'Aree', steps: 'passi' });
    host.graph().foldAll();
    await fixture.whenStable();
    expect(cards()).toHaveLength(0);
    expect(heads().reduce((s, h) => s + Number(h.dataset['count']), 0)).toBe(4);
    expect(bar()[1]!.textContent?.trim()).toBe('Library · 2 passi');
    host.graph().openAll();
    await fixture.whenStable();
    expect(heads()).toHaveLength(0);
    host.folded.set(['Tools']);
    await fixture.whenStable();
    expect(heads().map((h) => h.dataset['count'])).toEqual(['1']);
  });
});
