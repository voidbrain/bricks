import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxRiver, RIVER_ZONES, riverLinks, type RiverBatch } from './river';

// F-033-T02: the batch river, layout A (NERV docs/design/batch-river.md): zones top to bottom, the now line,
// one column per queue, future lanes, the blocker band and the selection's dependency lines.
function batch(
  id: string,
  queue: string,
  zone: RiverBatch['zone'],
  dependsOn: readonly string[] = [],
): RiverBatch {
  return {
    id,
    label: id.toUpperCase(),
    queue,
    zone,
    dependsOn,
    done: zone === 'past' ? 10 : 2,
    total: 10,
    hoursLeft: zone === 'past' ? 0 : 8,
    status: zone === 'past' ? 'done' : zone === 'running' ? 'running' : 'waiting',
    steps: [],
  };
}

const batches: readonly RiverBatch[] = [
  batch('a1', 'Queue A', 'past'),
  batch('a2', 'Queue A', 'running'),
  batch('b1', 'Queue B', 'running', ['a2']),
  batch('a3', 'Queue A', 'queued', ['a2']),
  batch('b2', 'Queue B', 'future', ['b1']),
];

function make(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(BxRiver);
  fixture.componentRef.setInput('queues', ['Queue A', 'Queue B']);
  fixture.componentRef.setInput('batches', batches);
  fixture.componentRef.setInput('nowLabel', 'now 16:40');
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

const ids = (root: Element) =>
  [...root.querySelectorAll('bx-batch-band')].map((b) => b.getAttribute('data-batch-id'));

describe('riverLinks', () => {
  it('links the selected batch to what it needs and to what waits on it', () => {
    expect(riverLinks(batches, 'a2')).toEqual([
      { from: 'a2', to: 'b1', kind: 'waits' },
      { from: 'a2', to: 'a3', kind: 'waits' },
    ]);
    expect(riverLinks(batches, 'b1')).toEqual([
      { from: 'a2', to: 'b1', kind: 'needs' },
      { from: 'b1', to: 'b2', kind: 'waits' },
    ]);
  });

  it('draws nothing without a selection, and skips a prerequisite that is not on the river', () => {
    expect(riverLinks(batches, null)).toEqual([]);
    expect(riverLinks([batch('x', 'Queue A', 'queued', ['gone'])], 'x')).toEqual([]);
  });
});

describe('BxRiver', () => {
  it('lists its zones from top to bottom', () => {
    expect(RIVER_ZONES).toEqual(['past', 'running', 'queued', 'future']);
  });

  it('draws past, the now line, running, queued and future in that order', () => {
    const { el } = make();
    const order = [...el.querySelectorAll('[data-zone], .bx-rv-now')].map(
      (n) => n.getAttribute('data-zone') ?? 'now',
    );
    expect(order).toEqual(['past', 'now', 'running', 'queued', 'future']);
    expect(el.querySelector('.bx-rv-now')?.textContent?.trim()).toBe('now 16:40');
    expect(el.querySelector('.bx-rv-now')?.getAttribute('role')).toBe('separator');
  });

  it('puts each batch in its zone and in its queue column', () => {
    const { el } = make();
    const col = (zone: string, i: number) =>
      el.querySelectorAll(`[data-zone="${zone}"] .bx-rv-col`)[i]!;
    expect(ids(col('past', 0))).toEqual(['a1']);
    expect(ids(col('running', 0))).toEqual(['a2']);
    expect(ids(col('running', 1))).toEqual(['b1']);
    expect(ids(col('queued', 0))).toEqual(['a3']);
    expect(ids(col('future', 1))).toEqual(['b2']);
    expect([...el.querySelectorAll('.bx-rv-head')].map((h) => h.textContent?.trim())).toEqual([
      'Queue A',
      'Queue B',
    ]);
  });

  it('shows the zone names from labels', () => {
    const { el } = make({ labels: { past: 'Passato', future: 'Futuro' } });
    const names = [...el.querySelectorAll('.bx-rv-zone-label')].map((n) => n.textContent?.trim());
    expect(names).toEqual(['Passato', 'Running', 'Queued', 'Futuro']);
  });

  it('draws future lanes dashed when planned and dotted when not, with the word', () => {
    const { el } = make({
      lanes: [
        { id: 'n1', label: 'night 9 Dec 01:00', planned: true },
        { id: 'n2', label: 'night 10 Dec 01:00', planned: false },
      ],
    });
    const lanes = [...el.querySelectorAll('[data-zone="future"] .bx-rv-lane')];
    expect(lanes.map((l) => l.getAttribute('data-planned'))).toEqual(['true', 'false']);
    expect(lanes[0]!.textContent?.replace(/\s+/g, ' ').trim()).toBe('night 9 Dec 01:00 (planned)');
    expect(lanes[1]!.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'night 10 Dec 01:00 (unplanned)',
    );
  });

  it('draws a blocker band across the river with the word, on a danger alert', () => {
    const { el } = make({
      blockers: [{ id: 'k1', text: 'F-024-T08 waits for 2026-12-15' }],
    });
    const band = el.querySelector('[data-zone="future"] .bx-rv-blocker')!;
    expect(band.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Blocked: F-024-T08 waits for 2026-12-15',
    );
    expect(band.querySelector('bx-alert')?.getAttribute('data-tone')).toBe('danger');
  });

  it('selects a batch on open, emits it, and marks what it needs and what waits on it', () => {
    const { fixture, el } = make();
    const opened: string[] = [];
    fixture.componentInstance.open.subscribe((b) => opened.push(b.id));
    (el.querySelector('[data-batch-id="b1"] button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(opened).toEqual(['b1']);
    expect(fixture.componentInstance.selected()).toBe('b1');
    const link = (id: string) =>
      el.querySelector(`[data-batch-id="${id}"]`)!.getAttribute('data-link');
    expect(link('b1')).toBe('selected');
    expect(link('a2')).toBe('needs');
    expect(link('b2')).toBe('waits');
    expect(link('a1')).toBeNull();
  });

  it('shows one queue at a time with tabs when narrower than a phone', () => {
    const real = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(private readonly cb: ResizeObserverCallback) {}
      observe() {
        this.cb([{ contentRect: { width: 390 } } as ResizeObserverEntry], this as never);
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      const { fixture, el } = make();
      fixture.detectChanges();
      expect(el.querySelector('bx-tabs [role="tablist"]')?.getAttribute('aria-label')).toBe(
        'Queues',
      );
      expect(el.querySelectorAll('.bx-rv-head').length).toBe(0);
      expect(ids(el)).toEqual(['a1', 'a2', 'a3']);
      (el.querySelectorAll('[role="tab"]')[1] as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(ids(el)).toEqual(['b1', 'b2']);
    } finally {
      globalThis.ResizeObserver = real;
    }
  });
});
