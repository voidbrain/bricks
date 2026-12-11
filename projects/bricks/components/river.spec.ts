import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import {
  BxRiver,
  RIVER_ZONES,
  RIVER_ZOOMS,
  riverLinks,
  type RiverBatch,
  type RiverTrain,
} from './river';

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

  // F-033-T06 (deliberate change: blocked work was a red dashed danger band): blocked work is one folded Blocked (N)
  // group of step rows that say what each waits on, in neutral tones; a problem the host marks keeps the danger tone.
  it('folds blocked work into one Blocked group of step rows; only a problem is red', () => {
    const { fixture, el } = make({
      blockers: [
        { id: 'F-024-T08', title: 'Install the live index', text: 'waits on an owner step' },
        {
          id: 'S-9',
          title: 'Ship the river',
          text: 'waits on X-1, not in any backlog',
          kind: 'problem',
        },
      ],
    });
    const group = el.querySelector('[data-zone="future"] bx-disclosure.bx-rv-blocked')!;
    expect(group.querySelector('summary')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Blocked (2)',
    );
    expect(group.querySelector('details')?.hasAttribute('open')).toBe(false);
    const cards = [...group.querySelectorAll<HTMLElement>('.bx-sc')];
    expect(cards.map((c) => c.getAttribute('data-size'))).toEqual(['row', 'row']);
    for (const words of ['F-024-T08', 'Install the live index', 'waits on an owner step'])
      expect(cards[0]!.textContent).toContain(words);
    expect(cards.map((c) => c.getAttribute('data-state'))).toEqual(['locked', 'blocked']);
    expect(cards.map((c) => c.getAttribute('data-tone'))).toEqual(['neutral', 'danger']);
    expect(el.querySelector('.bx-rv-blocker')).toBeNull();
    expect(el.querySelector('bx-alert')).toBeNull();
    const opened: string[] = [];
    fixture.componentInstance.blockerOpen.subscribe((id) => opened.push(id));
    cards[0]!.querySelector('button')!.click();
    expect(opened).toEqual(['F-024-T08']);
  });

  it('draws no Blocked group when nothing is blocked', () => {
    const { el } = make();
    expect(el.querySelector('bx-disclosure.bx-rv-blocked')).toBeNull();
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

  // F-033-T03: the future by day (day lines, night bands with their free slot, owner marks) and the time zoom.
  const days = [
    {
      id: 'd1',
      label: 'Wed 10 Dec',
      night: { label: 'night 01:00', planned: true, free: '3 h free' },
      marks: [{ id: 'm1', label: 'owner session 19:00' }],
    },
    {
      id: 'd2',
      label: 'Thu 11 Dec',
      night: { label: 'night 01:00', planned: false, free: '6 h free' },
    },
  ];
  const dayBatches: readonly RiverBatch[] = [
    ...batches,
    { ...batch('a4', 'Queue A', 'future'), day: 'd1' },
    { ...batch('b3', 'Queue B', 'future'), day: 'd2' },
  ];

  it('divides the future by day: a date line, the day batches per queue, its night and its owner marks', () => {
    const { el } = make({ batches: dayBatches, days });
    const dayEls = [...el.querySelectorAll('[data-zone="future"] .bx-rv-day')];
    expect(dayEls.map((d) => d.getAttribute('aria-label'))).toEqual(['Wed 10 Dec', 'Thu 11 Dec']);
    expect(dayEls[0]!.querySelector('.bx-rv-day-line')?.textContent?.trim()).toBe('Wed 10 Dec');
    expect(ids(dayEls[0]!)).toEqual(['a4']);
    expect(ids(dayEls[1]!)).toEqual(['b3']);
    expect(ids(dayEls[1]!.querySelectorAll('.bx-rv-col')[1]!)).toEqual(['b3']);
    // A future batch with no day stays in the zone's own columns, before the days.
    expect(ids(el.querySelectorAll('[data-zone="future"] > .bx-rv-cols .bx-rv-col')[1]!)).toEqual([
      'b2',
    ]);
    const nights = dayEls.map((d) => d.querySelector('.bx-rv-night')!);
    expect(nights.map((n) => n.getAttribute('data-planned'))).toEqual(['true', 'false']);
    expect(nights[0]!.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'night 01:00 (planned) · 3 h free',
    );
    expect(nights[1]!.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'night 01:00 (unplanned) · 6 h free',
    );
    expect(
      [...dayEls[0]!.querySelectorAll('.bx-rv-mark')].map((m) => m.textContent?.trim()),
    ).toEqual(['owner session 19:00']);
    expect(dayEls[1]!.querySelectorAll('.bx-rv-mark').length).toBe(0);
  });

  it('zooms through hours, day, week and genes with two buttons, genes bands from week out', () => {
    expect(RIVER_ZOOMS).toEqual(['hours', 'day', 'week', 'genes']);
    const { fixture, el } = make({ batches: dayBatches, days });
    const zoomIn = el.querySelector('[data-zoom-step="in"]') as HTMLButtonElement;
    const zoomOut = el.querySelector('[data-zoom-step="out"]') as HTMLButtonElement;
    const level = () => el.querySelector('.bx-rv')!.getAttribute('data-zoom');
    expect(level()).toBe('day');
    expect(el.querySelector('.bx-rv-zoom-level')?.textContent?.trim()).toBe('Day');
    expect(zoomIn.getAttribute('aria-label')).toBe('Zoom in');
    expect(zoomOut.getAttribute('aria-label')).toBe('Zoom out');
    expect(el.querySelector('[data-genes]')).toBeNull();
    zoomOut.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.zoom()).toBe('week');
    expect(el.querySelectorAll('bx-batch-band[data-genes]').length).toBe(dayBatches.length);
    zoomOut.click();
    fixture.detectChanges();
    expect(level()).toBe('genes');
    expect(zoomOut.disabled).toBe(true);
    zoomIn.click();
    zoomIn.click();
    zoomIn.click();
    fixture.detectChanges();
    expect(level()).toBe('hours');
    expect(zoomIn.disabled).toBe(true);
    expect(el.querySelector('[data-genes]')).toBeNull();
  });

  it('zooms with Ctrl and the wheel or a pinch, and leaves a plain scroll alone', () => {
    const { fixture, el } = make();
    const wheel = (deltaY: number, ctrlKey: boolean) => {
      const e = new WheelEvent('wheel', { deltaY, ctrlKey, cancelable: true, bubbles: true });
      el.querySelector('.bx-rv')!.dispatchEvent(e);
      fixture.detectChanges();
      return e;
    };
    expect(wheel(40, false).defaultPrevented).toBe(false);
    expect(fixture.componentInstance.zoom()).toBe('day');
    expect(wheel(40, true).defaultPrevented).toBe(true);
    expect(fixture.componentInstance.zoom()).toBe('week');
    wheel(-40, true);
    wheel(-40, true);
    expect(fixture.componentInstance.zoom()).toBe('hours');
  });

  it('keeps the selected batch in view when zooming, else the now line', () => {
    const spy = vi.fn();
    const real = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = spy;
    try {
      const { fixture, el } = make({ batches: dayBatches, days });
      const zoomOut = el.querySelector('[data-zoom-step="out"]') as HTMLButtonElement;
      zoomOut.click();
      fixture.detectChanges();
      expect(spy.mock.contexts.at(-1)).toBe(el.querySelector('.bx-rv-now'));
      (el.querySelector('[data-batch-id="b3"] button') as HTMLButtonElement).click();
      fixture.detectChanges();
      spy.mockClear();
      zoomOut.click();
      fixture.detectChanges();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy.mock.contexts[0]).toBe(el.querySelector('[data-batch-id="b3"]'));
    } finally {
      Element.prototype.scrollIntoView = real;
    }
  });

  it('names the zoom and its levels from labels', () => {
    const { el } = make({
      labels: { zoom: 'Zoom tempo', zoomIn: 'Ingrandisci', zoomOut: 'Riduci', day: 'Giorno' },
    });
    expect(el.querySelector('.bx-rv-zoom')?.getAttribute('aria-label')).toBe('Zoom tempo');
    expect(el.querySelector('[data-zoom-step="in"]')?.getAttribute('aria-label')).toBe(
      'Ingrandisci',
    );
    expect(el.querySelector('[data-zoom-step="out"]')?.getAttribute('aria-label')).toBe('Riduci');
    expect(el.querySelector('.bx-rv-zoom-level')?.textContent?.trim()).toBe('Giorno');
  });

  it('passes the band words from labels to every band, English by default', () => {
    const english = make().el.textContent ?? '';
    expect(english).toContain('2/10 done');
    expect(english).toContain('8 h left');
    expect(english).toContain('running');
    const { el } = make({
      labels: { status: { running: 'in corso' }, done: 'fatti', hoursLeft: 'h rimaste' },
    });
    const bands = [...el.querySelectorAll('bx-batch-band')].map((b) => b.textContent ?? '');
    expect(bands.length).toBe(batches.length);
    for (const text of bands) {
      expect(text).toMatch(/\d+\/10 fatti/);
      expect(text).toMatch(/\d+ h rimaste/);
      expect(text).not.toContain('h left');
    }
    expect(el.textContent).toContain('in corso');
    expect(el.textContent).toContain('waiting');
  });

  // F-033-T07 (NERV river v2): the Landing zone with trains and their PR cells, the past grouped by train.
  const trains: readonly RiverTrain[] = [
    {
      id: 't1',
      label: 'Train 1',
      state: 'passed',
      landed: true,
      day: 'Tue 9 Dec',
      prs: [{ label: '#11', state: 'passed', href: 'https://example.test/pr/11' }],
    },
    {
      id: 't2',
      label: 'Train 2',
      state: 'passed',
      landed: true,
      day: 'Tue 9 Dec',
      prs: [{ label: '#12', state: 'passed' }],
    },
    {
      id: 't3',
      label: 'Train 3',
      state: 'passed',
      landed: true,
      day: 'Wed 10 Dec',
      prs: [{ label: '#13', state: 'passed' }],
    },
    {
      id: 't4',
      label: 'Train 4',
      state: 'running',
      prs: [
        { label: '#14', state: 'passed', href: 'https://example.test/pr/14' },
        { label: '#15', state: 'failed' },
        { label: '#16', state: 'waiting' },
      ],
    },
  ];
  const trainBatches: readonly RiverBatch[] = [
    { ...batch('p1', 'Queue A', 'past'), train: 't1' },
    { ...batch('p2', 'Queue B', 'past'), train: 't2' },
    { ...batch('p3', 'Queue A', 'past'), train: 't3' },
    batch('p0', 'Queue B', 'past'),
    ...batches.slice(1),
  ];
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

  it('draws a Landing zone between the past and the now line, each train with its PR cells and states in words', () => {
    const { el } = make({ batches: trainBatches, trains });
    const order = [...el.querySelectorAll('[data-zone], .bx-rv-now')].map(
      (n) => n.getAttribute('data-zone') ?? 'now',
    );
    expect(order).toEqual(['past', 'landing', 'now', 'running', 'queued', 'future']);
    const landing = el.querySelector('[data-zone="landing"]')!;
    expect(landing.getAttribute('aria-label')).toBe('Landing');
    const rows = [...landing.querySelectorAll('.bx-rv-train')];
    expect(rows.map((r) => r.getAttribute('data-train-id'))).toEqual(['t4']);
    expect(flat(rows[0]!.querySelector('.bx-rv-train-head'))).toBe('Train 4 running');
    const cells = [...rows[0]!.querySelectorAll('.bx-rv-pr')];
    expect(cells.map((c) => flat(c))).toEqual(['#14 passed', '#15 failed', '#16 waiting']);
    expect(cells.map((c) => c.getAttribute('data-state'))).toEqual(['passed', 'failed', 'waiting']);
    expect(cells[0]!.querySelector('a')?.getAttribute('href')).toBe('https://example.test/pr/14');
    expect(cells[1]!.querySelector('a')).toBeNull();
  });

  it('groups the past by landed train, with a day line and a calendar icon per date', () => {
    const { el } = make({ batches: trainBatches, trains });
    const past = el.querySelector('[data-zone="past"]')!;
    const groups = [...past.querySelectorAll('.bx-rv-train')];
    expect(groups.map((g) => g.getAttribute('data-train-id'))).toEqual(['t1', 't2', 't3']);
    expect(ids(groups[0]!)).toEqual(['p1']);
    expect(ids(groups[1]!.querySelectorAll('.bx-rv-col')[1]!)).toEqual(['p2']);
    expect(flat(groups[2]!.querySelector('.bx-rv-train-head'))).toBe('Train 3 passed');
    // One day line per date, before its first train, the date in words beside the icon.
    const lines = [...past.querySelectorAll('.bx-rv-dayline')];
    expect(lines.map((l) => flat(l))).toEqual(['Tue 9 Dec', 'Wed 10 Dec']);
    expect(lines[0]!.querySelector('bx-icon svg path')).not.toBeNull();
    expect(lines[0]!.querySelector('bx-icon svg')?.getAttribute('aria-hidden')).toBe('true');
    const sequence = [...past.querySelectorAll('.bx-rv-dayline, .bx-rv-train')].map(
      (n) => n.getAttribute('data-train-id') ?? flat(n),
    );
    expect(sequence).toEqual(['Tue 9 Dec', 't1', 't2', 'Wed 10 Dec', 't3']);
    // A past batch with no landed train stays in the zone's own columns.
    expect(ids(past.querySelector(':scope > .bx-rv-cols')!)).toEqual(['p0']);
  });

  it('draws no Landing zone without trains, and takes its words from labels', () => {
    expect(make().el.querySelector('[data-zone="landing"]')).toBeNull();
    const { el } = make({
      batches: trainBatches,
      trains,
      labels: { landing: 'Atterraggio', checks: { failed: 'fallito', waiting: 'in attesa' } },
    });
    const landing = el.querySelector('[data-zone="landing"]')!;
    expect(landing.getAttribute('aria-label')).toBe('Atterraggio');
    expect(flat(landing.querySelector('.bx-rv-zone-label'))).toBe('Atterraggio');
    expect([...landing.querySelectorAll('.bx-rv-pr')].map((c) => flat(c))).toEqual([
      '#14 passed',
      '#15 fallito',
      '#16 in attesa',
    ]);
  });

  it('draws its queued bands dashed and passes the step words to every band (F-033-T09)', () => {
    const { el } = make({ labels: { band: { steps: 'Passi' } } });
    const queued = [...el.querySelectorAll('bx-batch-band[data-queued]')].map((b) =>
      b.getAttribute('data-batch-id'),
    );
    expect(queued).toEqual(['a3']);
  });
});
