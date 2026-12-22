import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxWorkGraph, type WorkGraphLabels } from './work-graph';
import {
  foldWorkGraphAreas,
  workGraphFoldId,
  type WorkGraphEdge,
  type WorkGraphNode,
} from './work-graph-layout';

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

// The review of #436 (2026-12-17) and what the join with main showed: a head is not a step, so no head id leaves the graph.
@Component({
  imports: [BxWorkGraph],
  template: `
    <bx-work-graph
      #g
      label="Work"
      [nodes]="nodes()"
      [edges]="edges()"
      [movable]="true"
      [layoutMode]="mode()"
      [selectedIds]="selected()"
      [(foldedAreas)]="folded"
      [(focus)]="kept"
      (lassoSelect)="lassoed.set($event.ids)"
      (visibleNodes)="seen.set($event)"
      (lineSelect)="lines.set([...lines(), $event])"
    />
  `,
})
class HeadHost {
  readonly nodes = signal<readonly WorkGraphNode[]>(nodes);
  readonly edges = signal<readonly WorkGraphEdge[]>(edges);
  readonly folded = signal<readonly string[]>(['Library']);
  readonly kept = signal<string | null>(null);
  readonly mode = signal<'queue' | 'situation'>('queue');
  readonly selected = signal<readonly string[]>([]);
  readonly lassoed = signal<readonly string[]>([]);
  readonly seen = signal<readonly string[]>([]);
  readonly lines = signal<readonly { from: string; to: string }[]>([]);
  readonly graph = viewChild.required<BxWorkGraph>('g');
}

describe('a folded area head is not a step (F-017-T28 review)', () => {
  async function render() {
    const fixture = TestBed.createComponent(HeadHost);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const head = () => el.querySelector<HTMLButtonElement>('.bx-wg-fold-head')!;
    const title = (id: string) =>
      el.querySelector<HTMLButtonElement>(`.bx-wg-node[data-node-id="${id}"] .bx-wg-title`)!;
    const key = (target: HTMLElement, name: string) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
    return { fixture, el, head, title, key, host: fixture.componentInstance };
  }

  it('names a line to the head by its area and never selects it by the head id', async () => {
    const { fixture, el, host } = await render();
    const lines = [...el.querySelectorAll('.bx-wg-stage [aria-label^="Line from"]')];
    expect(lines.map((l) => l.getAttribute('aria-label'))).toEqual([
      'Line from Library to B-01',
      'Line from B-01 to C-01',
    ]);
    for (const line of lines) line.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();
    expect(host.lines()).toEqual([{ from: 'B-01', to: 'C-01' }]);
  });

  it('says a merged line tone only when every line under it has it', () => {
    const toned = (a: WorkGraphEdge['tone'], b: WorkGraphEdge['tone']) =>
      foldWorkGraphAreas(
        nodes,
        [
          { from: 'A-01', to: 'B-01', tone: a },
          { from: 'A-02', to: 'B-01', tone: b },
        ],
        ['Library'],
      ).edges.map((e) => e.tone);
    expect(toned('decision', 'decision')).toEqual(['decision']);
    expect(toned('decision', undefined)).toEqual([undefined]);
    expect(toned(undefined, 'decision')).toEqual([undefined]);
  });

  it('reports no cycle that only the fold makes, and still names a real one by its steps', async () => {
    const { fixture, el, host } = await render();
    host.edges.set([
      { from: 'A-01', to: 'B-01' },
      { from: 'B-01', to: 'A-02' },
    ]);
    await fixture.whenStable();
    expect(el.querySelector('[data-testid="bx-wg-problems"]')).toBeNull();
    host.edges.set([
      { from: 'A-01', to: 'A-02' },
      { from: 'A-02', to: 'A-01' },
    ]);
    await fixture.whenStable();
    expect(el.querySelector('[data-testid="bx-wg-problems"]')?.textContent).toContain('A-01');
  });

  it('leaves the head out of the lasso and of the steps on screen', async () => {
    const { fixture, el, host } = await render();
    const stage = el.querySelector<HTMLElement>('.bx-wg-stage')!;
    const width = parseFloat(stage.style.width);
    const height = parseFloat(stage.style.height);
    stage.getBoundingClientRect = () =>
      ({ top: 0, left: 0, bottom: height, right: width, width, height, x: 0, y: 0 }) as DOMRect;
    window.dispatchEvent(new Event('scroll'));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await fixture.whenStable();
    expect(host.seen()).toEqual(['B-01', 'C-01']);
    const at = (type: string, x: number, y: number) =>
      stage.dispatchEvent(
        new PointerEvent(type, { pointerId: 1, pointerType: 'mouse', clientX: x, clientY: y }),
      );
    at('pointerdown', 0, 0);
    at('pointermove', width, height);
    at('pointerup', width, height);
    await fixture.whenStable();
    expect(host.lassoed()).toEqual(['B-01', 'C-01']);
  });

  it('opening an area from its head moves focus to its first step', async () => {
    const { fixture, head, title } = await render();
    head().focus();
    head().click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(title('A-01'));
  });

  it('arrow keys reach the head and go on from it, and scrollTo a folded step lands on its head', async () => {
    const { head, title, key, host } = await render();
    head().focus();
    key(head(), 'ArrowRight');
    expect(document.activeElement).toBe(title('B-01'));
    key(title('B-01'), 'ArrowLeft');
    expect(document.activeElement).toBe(head());
    title('C-01').focus();
    host.graph().scrollTo('A-02');
    expect(document.activeElement).toBe(head());
  });

  it('keeps the other cards queue numbers, their move ends and a kept focus while an area is folded', async () => {
    const { fixture, el, host } = await render();
    const rank = (id: string) =>
      el.querySelector(`.bx-wg-node[data-node-id="${id}"] .bx-wg-rank`)?.textContent?.trim();
    expect([rank('B-01'), rank('C-01')]).toEqual(['2', '4']);
    const earlier = el.querySelector(
      '[data-node-id="B-01"] [data-testid="bx-wg-move-earlier"] button',
    );
    // A-01 is before B-01 in the queue, folded or not.
    expect(earlier?.getAttribute('aria-disabled')).not.toBe('true');
    host.kept.set('A-02');
    await fixture.whenStable();
    expect(
      [...el.querySelectorAll('[data-highlight="dim"]')].map((n) => n.getAttribute('data-node-id')),
    ).not.toContain('B-01');
  });

  it('draws a line to the head as a named picture, not a button that does nothing', async () => {
    const { el } = await render();
    const line = (name: string) => el.querySelector(`.bx-wg-stage [aria-label="${name}"]`)!;
    const merged = line('Line from Library to B-01');
    expect([merged.getAttribute('role'), merged.getAttribute('tabindex')]).toEqual(['img', null]);
    const own = line('Line from B-01 to C-01');
    expect([own.getAttribute('role'), own.getAttribute('tabindex')]).toEqual(['button', '0']);
  });

  it('keeps the other cards numbers in the situation layout too', async () => {
    const { fixture, el, host } = await render();
    const ranks = () =>
      ['B-01', 'C-01'].map((id) =>
        el.querySelector(`.bx-wg-node[data-node-id="${id}"] .bx-wg-rank`)?.textContent?.trim(),
      );
    host.mode.set('situation');
    host.folded.set([]);
    await fixture.whenStable();
    expect(ranks()).toEqual(['3', '4']);
    host.folded.set(['Library']);
    await fixture.whenStable();
    expect(ranks()).toEqual(['3', '4']);
  });

  it('says on the head that a step inside is selected, in focus or waiting', async () => {
    const { fixture, head, host } = await render();
    const text = () => head().textContent?.replace(/\s+/g, ' ').trim();
    expect(text()).toBe('Library · 2 steps');
    expect(head().hasAttribute('data-marked')).toBe(false);
    host.selected.set(['A-01', 'A-02', 'B-01']);
    host.kept.set('A-02');
    host.nodes.set(nodes.map((n) => (n.id === 'A-01' ? { ...n, waiting: 'in PR' } : n)));
    await fixture.whenStable();
    expect(text()).toBe('Library · 2 steps 2 selected · in focus · 1 waiting');
    expect(head().hasAttribute('data-marked')).toBe(true);
    host.selected.set(['B-01']);
    host.kept.set('B-01');
    host.nodes.set(nodes);
    await fixture.whenStable();
    expect(text()).toBe('Library · 2 steps');
  });
});
