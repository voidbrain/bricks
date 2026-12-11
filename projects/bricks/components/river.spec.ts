import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import {
  BxRiver,
  RIVER_ZONES,
  RIVER_ZOOMS,
  riverLinks,
  type RiverBatch,
  type RiverPoolGroup,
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

  // F-033-T03: the time zoom (F-033-T08 removed the future's days: the pool's day lines replace them).
  const futureBatches: readonly RiverBatch[] = [
    ...batches,
    batch('a4', 'Queue A', 'future'),
    batch('b3', 'Queue B', 'future'),
  ];

  it('zooms through hours, day, week and genes with two buttons, genes bands from week out', () => {
    expect(RIVER_ZOOMS).toEqual(['hours', 'day', 'week', 'genes']);
    const { fixture, el } = make({ batches: futureBatches });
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
    expect(el.querySelectorAll('bx-batch-band[data-genes]').length).toBe(futureBatches.length);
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
      const { fixture, el } = make({ batches: futureBatches });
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
        { label: '#14', state: 'passed', href: 'https://example.test/pr/14', merged: true },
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

  // F-033-T08 (NERV river v2, owner decision 2026-12-11: the future as a flow): the pool under the queues.
  const pool: readonly RiverPoolGroup[] = [
    {
      id: 'g1',
      label: '~22:00 today',
      steps: [
        {
          id: 'S-1',
          title: 'Write the guide',
          projectMark: '📡',
          projectLabel: 'Relay',
          area: 'Docs',
          areaStyle: { area: 'docs', colorSlot: 'series-blue', pattern: 'solid' },
          meta: '2 h',
        },
        {
          id: 'S-2',
          title: 'Check the colours',
          projectMark: '📡',
          meta: '1 h',
          owner: true,
          dependsOn: ['a2'],
        },
      ],
    },
    {
      id: 'g2',
      label: 'tomorrow ~01:00',
      day: 'Fri 12 Dec',
      steps: [{ id: 'S-3', title: 'Ship it', meta: '3 h' }],
    },
    { id: 'g3', label: 'next week', day: 'Mon 15 Dec', count: 6 },
  ];
  const poolMake = (inputs: Record<string, unknown> = {}) => make({ pool, ...inputs });

  it('draws the future under the queues as a flow: labels on the line, day lines, chips with icon, area, hours and owner mark', () => {
    const { el } = poolMake();
    const flow = el.querySelector('[data-zone="future"] .bx-rv-pool')!;
    expect(flow.getAttribute('aria-label')).toBe('Not in a batch yet');
    const sequence = [...flow.querySelectorAll('.bx-rv-dayline, .bx-rv-pool-label')].map((n) =>
      n.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(sequence).toEqual([
      '~22:00 today',
      'Fri 12 Dec',
      'tomorrow ~01:00',
      'Mon 15 Dec',
      'next week · 6 steps',
    ]);
    expect(flow.querySelector('.bx-rv-dayline bx-icon svg path')).not.toBeNull();
    const chips = [...flow.querySelectorAll('.bx-rv-chip')];
    expect(chips.map((c) => c.getAttribute('data-pool-step'))).toEqual(['S-1', 'S-2', 'S-3']);
    expect(chips[0]!.textContent?.replace(/\s+/g, ' ').trim()).toBe('📡 S-1 Write the guide 2 h');
    expect(chips[0]!.getAttribute('title')).toBe('Relay · Docs · S-1 Write the guide · 2 h');
    expect(chips[0]!.querySelector('.bx-rv-chip-area')?.getAttribute('style')).toContain('--bx-');
    expect(chips[1]!.querySelector('.bx-rv-chip-owner')?.textContent?.trim()).toBe('🧑');
    expect(chips[1]!.querySelector('.bx-sr-only')?.textContent?.trim()).toBe('yours');
    expect(chips[0]!.getAttribute('draggable')).toBe('true');
    // The future's day strips are gone: no days input, no night bands.
    expect(el.querySelector('.bx-rv-night, .bx-rv-mark')).toBeNull();
  });

  it('expands a counted group on click and asks the host for its steps when it has none', () => {
    const { fixture, el } = poolMake();
    const asked: string[] = [];
    fixture.componentInstance.groupExpand.subscribe((id) => asked.push(id));
    const toggle = el.querySelector(
      '[data-pool-group="g3"] button.bx-rv-pool-label',
    ) as HTMLButtonElement;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(asked).toEqual(['g3']);
    fixture.componentRef.setInput('pool', [
      ...pool.slice(0, 2),
      { ...pool[2]!, steps: [{ id: 'S-9', title: 'Later work' }] },
    ]);
    fixture.detectChanges();
    expect(el.querySelector('[data-pool-group="g3"] [data-pool-step="S-9"]')).not.toBeNull();
    toggle.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-pool-step="S-9"]')).toBeNull();
    expect(asked).toEqual(['g3']);
  });

  it('draws each milestone as a marked row under the label the forecast places it', () => {
    const { el } = poolMake({
      milestones: [{ id: 'm1', label: '~12 Dec · Docs complete', group: 'g2' }],
    });
    const row = el.querySelector('[data-pool-group="g2"] .bx-rv-milestone')!;
    expect(row.textContent?.replace(/\s+/g, ' ').trim()).toBe('Milestone: ~12 Dec · Docs complete');
    expect(el.querySelectorAll('.bx-rv-milestone').length).toBe(1);
  });

  it('closes the pool with folded Blocked and Parked groups', () => {
    const { el } = poolMake({
      blockers: [{ id: 'S-7', text: 'waits on an owner step' }],
      parked: [{ id: 'S-8', text: 'parked until January', title: 'Old idea' }],
    });
    const folds = [...el.querySelectorAll('[data-zone="future"] bx-disclosure')];
    expect(folds.map((f) => f.querySelector('summary')?.textContent?.trim())).toEqual([
      'Blocked (1)',
      'Parked (1)',
    ]);
    expect(folds.every((f) => !f.querySelector('details')?.open)).toBe(true);
    expect(el.querySelector('.bx-rv-pool')!.compareDocumentPosition(folds[0]!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('opens a chip, drags its step id, and asks for its menu on right-click, the context-menu key or Shift+F10', () => {
    const { fixture, el } = poolMake();
    const opened: string[] = [];
    const menus: { id: string; x: number; y: number }[] = [];
    fixture.componentInstance.stepOpen.subscribe((id) => opened.push(id));
    fixture.componentInstance.stepMenu.subscribe((m) => menus.push(m));
    const chip = el.querySelector('[data-pool-step="S-1"]') as HTMLButtonElement;
    chip.click();
    expect(opened).toEqual(['S-1']);
    const data = new Map<string, string>();
    const drag = new Event('dragstart', { bubbles: true }) as DragEvent;
    Object.defineProperty(drag, 'dataTransfer', {
      value: { setData: (k: string, v: string) => data.set(k, v), effectAllowed: '' },
    });
    chip.dispatchEvent(drag);
    expect(data.get('text/plain')).toBe('S-1');
    const right = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 40,
      clientY: 50,
    });
    chip.dispatchEvent(right);
    expect(right.defaultPrevented).toBe(true);
    const key = new KeyboardEvent('keydown', {
      key: 'ContextMenu',
      bubbles: true,
      cancelable: true,
    });
    chip.dispatchEvent(key);
    const shift = new KeyboardEvent('keydown', {
      key: 'F10',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    chip.dispatchEvent(shift);
    const plain = new KeyboardEvent('keydown', { key: 'F10', bubbles: true, cancelable: true });
    chip.dispatchEvent(plain);
    expect(menus.map((m) => m.id)).toEqual(['S-1', 'S-1', 'S-1']);
    expect(menus[0]).toEqual({ id: 'S-1', x: 40, y: 50 });
    expect(key.defaultPrevented && shift.defaultPrevented).toBe(true);
    expect(plain.defaultPrevented).toBe(false);
  });

  it('ends a line to a step in no batch at its chip', () => {
    expect(riverLinks(batches, 'a2', pool[0]!.steps)).toContainEqual({
      from: 'a2',
      to: 'S-2',
      kind: 'waits',
    });
    expect(riverLinks([batch('x', 'Queue A', 'queued', ['S-1'])], 'x', pool[0]!.steps)).toEqual([
      { from: 'S-1', to: 'x', kind: 'needs' },
    ]);
  });

  it('gives each train a meter of its PRs merged, in words (owner 2026-12-11)', () => {
    const { el } = make({ batches: trainBatches, trains });
    const row = el.querySelector('[data-zone="landing"] .bx-rv-train')!;
    const meter = row.querySelector('bx-meter')!;
    expect(meter.getAttribute('role')).toBe('meter');
    expect(meter.getAttribute('aria-valuenow')).toBe('1');
    expect(meter.getAttribute('aria-valuemax')).toBe('3');
    expect(meter.getAttribute('aria-label')).toBe('1 of 3 merged');
    expect(row.querySelector('.bx-rv-train-merged')?.textContent?.trim()).toBe('1 of 3 merged');
    const it = make({
      batches: trainBatches,
      trains,
      labels: { merged: '{merged} di {total} uniti' },
    }).el;
    expect(it.querySelector('[data-zone="landing"] bx-meter')?.getAttribute('aria-label')).toBe(
      '1 di 3 uniti',
    );
  });
});

// F-033-T12 (NERV F-181-T21, owner 2026-12-11: in place by default, a toggle to an A/B split, Apply or Discard in
// both): a what-if redraws the river with a change label on what moved, a summary line, and the plan beside it.
describe('BxRiver what-if', () => {
  const flow: readonly RiverPoolGroup[] = [
    { id: 'g1', label: '~22:00 today', steps: [{ id: 'S-1', title: 'Write the guide' }] },
  ];
  const whatIf = (over: Record<string, unknown> = {}) =>
    make({
      pool: flow,
      milestones: [{ id: 'm1', label: '~12 Dec · Docs complete', group: 'g1' }],
      changes: [
        { id: 'a3', text: 'starts 2 h earlier' },
        { id: 'S-1', text: 'ready tomorrow 07:00, was 11:00' },
        { id: 'm1', text: 'was 14 Dec' },
      ],
      whatIf: { summary: '+1 agent now: queue C, 3 steps earlier' },
      ...over,
    });
  const text = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

  it('labels what moved, a band, a chip and a milestone, in the warning tone with the words', () => {
    const { el } = whatIf();
    const label = (id: string) => el.querySelector(`.bx-rv-change[data-change-for="${id}"]`);
    expect(text(label('a3'))).toBe('starts 2 h earlier');
    expect(text(label('S-1'))).toBe('ready tomorrow 07:00, was 11:00');
    expect(text(label('m1'))).toBe('was 14 Dec');
    expect(
      [...el.querySelectorAll('.bx-rv-change')].map((c) => c.getAttribute('data-tone')),
    ).toEqual(['warn', 'warn', 'warn']);
    expect(el.querySelector('[data-batch-id="a3"]')?.hasAttribute('data-changed')).toBe(true);
    expect(el.querySelector('[data-batch-id="a2"]')?.hasAttribute('data-changed')).toBe(false);
    // No what-if: no labels and no summary line.
    const { el: plain } = make({ pool: flow });
    expect(plain.querySelector('.bx-rv-change, .bx-rv-whatif')).toBeNull();
  });

  it("draws the what-if's new queues and bands dashed in the accent", () => {
    const { el } = whatIf({
      queues: ['Queue A', 'Queue B', 'Queue C'],
      batches: [...batches, batch('c1', 'Queue C', 'running')],
      whatIf: { summary: '+1 agent now', added: ['Queue C', 'c1'] },
    });
    const heads = [...el.querySelectorAll('.bx-rv-head')];
    expect(heads.map((h) => h.hasAttribute('data-whatif'))).toEqual([false, false, true]);
    expect(el.querySelector('[data-batch-id="c1"]')?.hasAttribute('data-whatif')).toBe(true);
    expect(el.querySelector('[data-batch-id="a2"]')?.hasAttribute('data-whatif')).toBe(false);
  });

  it('puts one summary line above the queues with Apply and Discard, which emit', () => {
    const { fixture, el } = whatIf();
    const line = el.querySelector('.bx-rv-whatif')!;
    expect(line.getAttribute('role')).toBe('group');
    expect(line.getAttribute('aria-label')).toBe('What if');
    expect(text(line.querySelector('.bx-rv-whatif-summary'))).toBe(
      '+1 agent now: queue C, 3 steps earlier',
    );
    expect(line.compareDocumentPosition(el.querySelector('.bx-rv-scroll')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const said: string[] = [];
    fixture.componentInstance.apply.subscribe(() => said.push('apply'));
    fixture.componentInstance.discard.subscribe(() => said.push('discard'));
    (line.querySelector('[data-whatif-action="apply"]') as HTMLButtonElement).click();
    (line.querySelector('[data-whatif-action="discard"]') as HTMLButtonElement).click();
    expect(said).toEqual(['apply', 'discard']);
    // Without a plan to compare there is nothing to split.
    expect(line.querySelector('[data-whatif-action="split"]')).toBeNull();
  });

  it('toggles to an A/B split: the plan on the left, the what-if on the right with its labels; Apply and Discard stay', () => {
    const { fixture, el } = whatIf({
      whatIf: {
        summary: '+1 agent now',
        baseline: { queues: ['Queue A', 'Queue B'], batches, pool: flow },
      },
    });
    const toggle = el.querySelector('[data-whatif-action="split"]') as HTMLButtonElement;
    expect(text(toggle)).toBe('Side by side');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('.bx-rv-split')).toBeNull();
    toggle.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.whatIfView()).toBe('split');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    const sides = [...el.querySelectorAll('.bx-rv-split > .bx-rv-side')];
    expect(sides.map((s) => [s.getAttribute('data-side'), s.getAttribute('aria-label')])).toEqual([
      ['plan', 'Plan'],
      ['whatif', 'What if'],
    ]);
    // The plan is a river of its own with no change labels; the what-if side keeps them.
    expect(sides[0]!.querySelector('bx-river bx-batch-band')).not.toBeNull();
    expect(sides[0]!.querySelector('.bx-rv-change, .bx-rv-whatif')).toBeNull();
    expect(sides[1]!.querySelectorAll('.bx-rv-change').length).toBe(3);
    expect(el.querySelectorAll('[data-whatif-action="apply"]').length).toBe(1);
    toggle.click();
    fixture.detectChanges();
    expect(el.querySelector('.bx-rv-split')).toBeNull();
  });

  it('takes its words from labels', () => {
    const { el } = whatIf({
      whatIf: { summary: '+1 agente ora', baseline: { queues: ['Queue A'], batches: [] } },
      labels: {
        whatIf: 'E se',
        apply: 'Applica',
        discard: 'Scarta',
        split: 'Affiancati',
        plan: 'Piano',
      },
    });
    const line = el.querySelector('.bx-rv-whatif')!;
    expect(line.getAttribute('aria-label')).toBe('E se');
    expect([...line.querySelectorAll('button')].map((b) => text(b))).toEqual([
      'Affiancati',
      'Applica',
      'Scarta',
    ]);
  });
});
