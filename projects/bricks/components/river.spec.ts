import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';
import { iconPaths } from '@voidbrain/bricks/foundations';
import { BxBatchBand } from './batch-band';
import {
  BxRiver,
  RIVER_JOB_STATES,
  RIVER_ZONES,
  riverAllLinks,
  riverLinks,
  type RiverBatch,
  type RiverPoolGroup,
  type RiverPoolStep,
  type RiverTrain,
  type RiverWhatIf,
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
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el };
}

/**
 * B-106: the queues side by side with a 40 px gap and every batch in a row of its own, for what is drawn between them.
 * `height` is each card's, read anew at each measure; `gap` is between the queues.
 */
function laidOut(work: () => void, height: () => number = () => 90, gap = 40): void {
  const box = (left: number, top: number, width: number, tall: number) =>
    ({ left, top, width, height: tall, right: left + width, bottom: top + tall }) as DOMRect;
  const mock = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: Element,
  ) {
    if (this.matches('.bx-rv')) return box(0, 0, 1100, 4000);
    const col = this.closest('.bx-rv-col');
    const at = col ? [...col.parentElement!.children].indexOf(col) : -1;
    if (this === col) return box(56 + at * (200 + gap), 0, 200, 4000);
    if (this.matches('[data-batch-id]')) {
      const row = [...this.closest('.bx-rv')!.querySelectorAll('[data-batch-id]')].indexOf(this);
      return box(56 + at * (200 + gap), 100 + row * (height() + 30), 200, height());
    }
    if (this.matches('[data-pool-step]')) return box(56, 3000, 100, 20);
    return box(0, 0, 0, 0);
  });
  try {
    work();
  } finally {
    mock.mockRestore();
  }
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
    // F-033-T11 (deliberate change): a head also holds its Stack toggle; its name is the first part.
    expect([...el.querySelectorAll('.bx-rv-head-name')].map((h) => h.textContent?.trim())).toEqual([
      'Queue A',
      'Queue B',
    ]);
  });

  it('shows the zone names from labels', () => {
    const { el } = make({ labels: { past: 'Passato', future: 'Futuro' } });
    const names = [...el.querySelectorAll('.bx-rv-zone-label')].map((n) => n.textContent?.trim());
    expect(names).toEqual(['▲ Passato', 'Running', 'Queued', 'Futuro']);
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

  // F-033-T56 (owner 2026-12-22, deliberate change, replaces F-033-T03's and F-033-T11's zoom): the zoom only regrouped
  // the list of steps in no batch, so it is that list's "Group by", on its own head.
  const pooled: RiverPoolGroup[] = [
    {
      id: 'g-1',
      label: '~22:00 today',
      steps: [
        { id: 'S-1', title: 'One' },
        { id: 'S-2', title: 'Two' },
      ],
    },
  ];
  const groups = (el: HTMLElement) => [
    ...el.querySelectorAll<HTMLButtonElement>('.bx-rv-pool-head .bx-rv-group button'),
  ];

  it('groups the list by day, week, month or all, on its head beside Flow and List, Day by default', () => {
    const { fixture, el } = make({ pool: pooled });
    expect(el.querySelector('bx-select')).toBeNull();
    expect(flat(el.querySelector('.bx-rv-group'))).toBe('Group by: Day Week Month All');
    expect(el.querySelector('.bx-rv-group')!.getAttribute('aria-label')).toBe('Group by');
    const pressed = () => groups(el).map((b) => b.getAttribute('aria-pressed'));
    expect(pressed()).toEqual(['true', 'false', 'false', 'false']);
    groups(el)[1]!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.groupBy()).toBe('week');
    expect(pressed()).toEqual(['false', 'true', 'false', 'false']);
    expect(el.querySelectorAll('[data-pool-step]').length).toBe(2);
    for (const far of [2, 3]) {
      groups(el)[far]!.click();
      fixture.detectChanges();
      expect(el.querySelectorAll('[data-pool-step]').length).toBe(0);
      expect(flat(el.querySelector('[data-pool-group="g-1"] .bx-rv-pool-label'))).toContain(
        '2 steps',
      );
    }
  });

  it('reads an older or unknown value as All', () => {
    for (const old of ['3m', '6m', 'hours', '']) {
      const { el } = make({ pool: pooled, groupBy: old });
      expect(groups(el).map((b) => b.getAttribute('aria-pressed'))).toEqual([
        'false',
        'false',
        'false',
        'true',
      ]);
    }
  });

  it("leaves Ctrl and the wheel, or a pinch, to the browser's own zoom", () => {
    const { fixture, el } = make({ pool: pooled });
    const e = new WheelEvent('wheel', {
      deltaY: 40,
      ctrlKey: true,
      cancelable: true,
      bubbles: true,
    });
    el.querySelector('.bx-rv')!.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(false);
    expect(fixture.componentInstance.groupBy()).toBe('day');
  });

  it('names the groups from labels', () => {
    const { el } = make({
      pool: pooled,
      labels: { groupBy: 'Raggruppa per', groupLevels: { day: 'Giorno' } },
    });
    expect(flat(el.querySelector('.bx-rv-group'))).toBe('Raggruppa per: Giorno Week Month All');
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
      // F-033-T28 (deliberate change): a past band (a1) leaves out hours left.
      if (!text.includes('A1')) expect(text).toMatch(/\d+ h rimaste/);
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
    // F-033-T36 (deliberate change): a middle dot before the state word, as NERV's mock.
    // B-055-T01 (deliberate change): a PR link also says, to screen readers, that it opens in a new tab.
    expect(cells.map((c) => flat(c))).toEqual([
      '#14 opens in a new tab · passed',
      '#15 · failed',
      '#16 · waiting',
    ]);
    expect(cells.map((c) => c.getAttribute('data-state'))).toEqual(['passed', 'failed', 'waiting']);
    expect(cells[0]!.querySelector('a')?.getAttribute('href')).toBe('https://example.test/pr/14');
    expect(cells[1]!.querySelector('a')).toBeNull();
  });

  // B-055-T01 (found by 𖣂 NERV:B-356): a train's head opens it, as a band's click emits open; its PR links open a new tab.
  it('opens a landing train from its head, a button named by its label and checks, on click, Enter and Space', () => {
    const { fixture, el } = make({ batches: trainBatches, trains });
    const opened: string[] = [];
    fixture.componentInstance.trainOpen.subscribe((t) => opened.push(t.id));
    const head = el.querySelector<HTMLButtonElement>(
      '[data-zone="landing"] .bx-rv-train-head button.bx-rv-train-open',
    )!;
    expect(head.type).toBe('button');
    expect(flat(head)).toBe('Train 4 running');
    head.click();
    expect(opened).toEqual(['t4']);
    // A button's own keys: Enter and Space click it in a browser; the native element needs no key handler.
    expect(head.tagName).toBe('BUTTON');
  });

  it('opens a landed train from its past row, which still folds its batches', () => {
    const { fixture, el } = make({ batches: trainBatches, trains });
    const opened: RiverTrain[] = [];
    fixture.componentInstance.trainOpen.subscribe((t) => opened.push(t));
    const row = el.querySelector<HTMLButtonElement>('[data-train-id="t3"] button.bx-rv-past-row')!;
    expect(flat(row)).toBe('Train 3 · 1 PR · checks passed');
    row.click();
    fixture.detectChanges();
    expect(opened).toEqual([trains[2]]);
    expect(row.getAttribute('aria-expanded')).toBe('true');
  });

  // F-033-T37 (for 𖣂 NERV:B-356-T01): when the host's train panel closes, focus goes back to the train's head.
  it('focusTrain puts focus back on a train head, landing or landed', () => {
    const { fixture, el } = make({ batches: trainBatches, trains });
    const river = fixture.componentInstance;
    river.focusTrain('t4');
    expect(document.activeElement).toBe(
      el.querySelector('[data-train-id="t4"] button.bx-rv-train-open'),
    );
    river.focusTrain('t3');
    expect(document.activeElement).toBe(
      el.querySelector('[data-train-id="t3"] button.bx-rv-past-row'),
    );
  });

  it('opens every PR link in a new tab, and says so to screen readers', () => {
    const { fixture, el } = make({ batches: trainBatches, trains });
    for (const row of el.querySelectorAll<HTMLButtonElement>('button.bx-rv-past-row')) row.click();
    fixture.detectChanges();
    const links = [...el.querySelectorAll<HTMLAnchorElement>('.bx-rv-pr a')];
    expect(links.length).toBe(2);
    for (const a of links) {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener');
      expect(a.querySelector('.bx-sr-only')?.textContent?.trim()).toBe('opens in a new tab');
    }
    expect(el.querySelectorAll('[data-zone="landing"] .bx-rv-pr a[target="_blank"]').length).toBe(
      1,
    );
    const it = make({
      batches: trainBatches,
      trains,
      labels: { newTab: 'si apre in una nuova scheda' },
    }).el;
    expect(it.querySelector('.bx-rv-pr a .bx-sr-only')?.textContent?.trim()).toBe(
      'si apre in una nuova scheda',
    );
  });

  it('groups the past by landed train, with a day line and a calendar icon per date', () => {
    const { fixture, el } = make({ batches: trainBatches, trains });
    const past = el.querySelector('[data-zone="past"]')!;
    // F-033-T19 (deliberate change): a landed train is one row; a click shows the batches it carried.
    for (const row of past.querySelectorAll<HTMLButtonElement>('button.bx-rv-past-row'))
      row.click();
    fixture.detectChanges();
    const groups = [...past.querySelectorAll('.bx-rv-past')];
    expect(groups.map((g) => g.getAttribute('data-train-id'))).toEqual(['t1', 't2', 't3']);
    expect(ids(groups[0]!)).toEqual(['p1']);
    expect(ids(groups[1]!.querySelectorAll('.bx-rv-col')[1]!)).toEqual(['p2']);
    expect(flat(groups[2]!.querySelector('.bx-rv-past-row'))).toBe(
      'Train 3 · 1 PR · checks passed',
    );
    // One day line per date, before its first train, the date in words beside the icon.
    const lines = [...past.querySelectorAll('.bx-rv-dayline')];
    expect(lines.map((l) => flat(l))).toEqual(['Tue 9 Dec', 'Wed 10 Dec']);
    expect(lines[0]!.querySelector('bx-icon svg path')).not.toBeNull();
    expect(lines[0]!.querySelector('bx-icon svg')?.getAttribute('aria-hidden')).toBe('true');
    const sequence = [...past.querySelectorAll('.bx-rv-dayline, .bx-rv-past')].map(
      (n) => n.getAttribute('data-train-id') ?? flat(n),
    );
    expect(sequence).toEqual(['Tue 9 Dec', 't1', 't2', 'Wed 10 Dec', 't3']);
    // A past batch with no landed train stays in the zone's own columns.
    expect(ids(past.querySelector(':scope > .bx-rv-cols')!)).toEqual(['p0']);
  });

  // F-033-T28 (found by 𖣂 NERV:F-181-T31): a past batch in no train goes under a day line for its day, in time
  // order among the train groups; a past band leaves out hours left.
  it('puts a past batch with no train under a day line for its day, in time order among the trains', () => {
    const at = (d: number, h: number) => Date.UTC(2026, 11, d, h);
    const landedAt: Record<string, number> = { t1: at(9, 10), t2: at(9, 14), t3: at(10, 10) };
    const timed: readonly RiverTrain[] = trains.map((t) =>
      landedAt[t.id] ? { ...t, at: landedAt[t.id] } : t,
    );
    const { el } = make({
      trains: timed,
      batches: [
        ...trainBatches,
        { ...batch('q1', 'Queue A', 'past'), day: 'Mon 8 Dec', start: at(8, 9) },
        { ...batch('q2', 'Queue B', 'past'), day: 'Tue 9 Dec', start: at(9, 12) },
        { ...batch('q3', 'Queue A', 'past'), day: 'Tue 9 Dec', start: at(9, 13) },
        { ...batch('q4', 'Queue A', 'past'), day: 'Wed 10 Dec', start: at(10, 23) },
      ],
    });
    const past = el.querySelector('[data-zone="past"]')!;
    const sequence = [...past.querySelectorAll('.bx-rv-dayline, .bx-rv-past, .bx-rv-past-day')].map(
      (n) => n.getAttribute('data-train-id') ?? (ids(n).join(' ') || flat(n)),
    );
    expect(sequence).toEqual([
      'Mon 8 Dec',
      'q1',
      'Tue 9 Dec',
      't1',
      // The group draws its bands by queue column: q3 (Queue A) before q2 (Queue B).
      'q3 q2',
      't2',
      'Wed 10 Dec',
      't3',
      'q4',
    ]);
    const day = past.querySelector('.bx-rv-past-day')!;
    expect(day.getAttribute('role')).toBe('group');
    expect(day.getAttribute('aria-label')).toBe('Mon 8 Dec');
    // Coordinator's visual check of #430: its own heading, so it never reads as the train row above's content.
    expect(flat(day.querySelector('.bx-rv-past-loose'))).toBe('Not in a train');
    const it = make({
      batches: [{ ...batch('q9', 'Queue A', 'past'), day: 'Mon 8 Dec' }],
      labels: { pastLoose: 'Fuori dai treni' },
    }).el;
    expect(flat(it.querySelector('.bx-rv-past-loose'))).toBe('Fuori dai treni');
    // q2 and q3 sit in their queues' columns; a batch with no day stays in the zone's own columns.
    const tue = past.querySelectorAll('.bx-rv-past-day')[1]!;
    expect(ids(tue.querySelectorAll('.bx-rv-col')[1]!)).toEqual(['q2']);
    expect(ids(past.querySelector(':scope > .bx-rv-cols')!)).toEqual(['p0']);
  });

  it('places a past batch with no train after the trains of its day when the trains give no time', () => {
    const { el } = make({
      trains,
      batches: [...trainBatches, { ...batch('q2', 'Queue B', 'past'), day: 'Tue 9 Dec' }],
    });
    const past = el.querySelector('[data-zone="past"]')!;
    const sequence = [...past.querySelectorAll('.bx-rv-dayline, .bx-rv-past, .bx-rv-past-day')].map(
      (n) => n.getAttribute('data-train-id') ?? (ids(n).join(' ') || flat(n)),
    );
    expect(sequence).toEqual(['Tue 9 Dec', 't1', 't2', 'q2', 'Wed 10 Dec', 't3']);
  });

  it('leaves hours left out of a past band', () => {
    const { el } = make({ batches: trainBatches, trains });
    const band = el.querySelector('[data-zone="past"] [data-batch-id="p0"]')!;
    expect(band.textContent).toContain('10/10 done');
    expect(band.textContent).not.toContain('h left');
    expect(el.querySelector('[data-batch-id="a2"]')?.textContent).toContain('8 h left');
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
      '#14 opens in a new tab · passed',
      '#15 · fallito',
      '#16 · in attesa',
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
    // F-033-T15 (deliberate change): every group with steps is a fold whose name keeps its count and hours.
    expect(sequence).toEqual([
      '~22:00 today · 2 steps · 3 h',
      'Fri 12 Dec',
      'tomorrow ~01:00 · 1 step · 3 h',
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
    // F-033-T27 (deliberate change): the words moved to the zone head's right end.
    expect(row.querySelector('.bx-rv-train-merged')).toBeNull();
    expect(el.querySelector('.bx-rv-landing-count')?.textContent?.trim()).toMatch(
      /· 1 of 3 merged$/,
    );
    const it = make({
      batches: trainBatches,
      trains,
      labels: { merged: '{merged} di {total} uniti' },
    }).el;
    expect(it.querySelector('[data-zone="landing"] bx-meter')?.getAttribute('aria-label')).toBe(
      '1 di 3 uniti',
    );
  });
  // F-033-T40: the CI jobs as a segmented meter beside the merged-PRs meter.
  it('shows the CI jobs in a segmented meter beside the merged meter, with words from the host', () => {
    const jobs = [
      { name: 'lint', state: 'passed' },
      { name: 'unit', state: 'passed' },
      { name: 'e2e', state: 'running' },
      { name: 'build', state: 'queued' },
    ] as const;
    const t = trains.map((x) => (x.landed ? x : { ...x, jobs }));
    const { el } = make({ batches: trainBatches, trains: t });
    const row = el.querySelector('[data-zone="landing"] .bx-rv-train')!;
    const meters = row.querySelectorAll('bx-meter');
    expect(meters.length).toBe(2);
    expect(meters[0]!.getAttribute('aria-label')).toBe('1 of 3 merged');
    const ci = row.querySelector('bx-meter.bx-rv-train-jobs')!;
    expect(ci.getAttribute('role')).toBe('meter');
    expect(ci.getAttribute('aria-valuemin')).toBe('0');
    expect(ci.getAttribute('aria-valuemax')).toBe('4');
    expect(ci.getAttribute('aria-valuenow')).toBe('2');
    expect(ci.getAttribute('aria-label')).toBe('2/4 done · running: e2e');
    expect(
      Array.from(ci.querySelectorAll('.bx-meter-seg')).map((s) => s.getAttribute('data-state')),
    ).toEqual(['ok', 'ok', 'running', 'neutral']);

    const failed = trains.map((x) =>
      x.landed ? x : { ...x, jobs: [jobs[0], { name: 'unit', state: 'failed' }] as const },
    );
    const f = make({
      batches: trainBatches,
      trains: failed,
      labels: {
        jobsDone: '{done}/{total} fatti',
        jobsFailed: 'fallito: {job}',
      },
    }).el;
    expect(f.querySelector('bx-meter.bx-rv-train-jobs')?.getAttribute('aria-label')).toBe(
      '1/2 fatti · fallito: unit',
    );
    expect(f.querySelector('bx-meter.bx-rv-train-jobs .bx-meter-cross')).not.toBeNull();
    // No jobs, no CI meter.
    expect(
      make({ batches: trainBatches, trains }).el.querySelector('.bx-rv-train-jobs'),
    ).toBeNull();
  });
  // F-033-T27: NERV's mock (docs/design/river-v2/mock2-1440.png, Landing zone).
  it('heads the zone with the train and its merged count, the train with started and expected time, the meter optional', () => {
    const t = trains.map((x) =>
      x.landed ? x : { ...x, label: 'Train #9', started: '22:10', expectedMerge: 'about 22:40' },
    );
    const { el } = make({ batches: trainBatches, trains: t, trainMeter: false });
    // F-033-T32 (deliberate change): the zone head writes the train lowercase, as the mock.
    expect(el.querySelector('.bx-rv-landing-count')?.textContent?.trim()).toBe(
      'train #9 · 1 of 3 merged',
    );
    const head = el.querySelector('.bx-rv-train-head')!;
    expect(head.querySelector('.bx-rv-train-eta')?.textContent?.trim()).toBe(
      'started 22:10 · about 22:40',
    );
    expect(el.querySelector('[data-zone="landing"] bx-meter')).toBeNull();
    const it = make({ batches: trainBatches, trains: t, labels: { started: 'partito' } }).el;
    expect(it.querySelector('.bx-rv-train-eta')?.textContent?.trim()).toBe(
      'partito 22:10 · about 22:40',
    );
    expect(it.querySelector('[data-zone="landing"] bx-meter')).not.toBeNull();
  });
  // F-033-T32 (𖣂 NERV:F-181-T42): the train head as mock2-1440.png, the zone head's train words lowercase.
  it('heads a landing train with its plain bold name, no badge, then muted "· started", the zone head lowercase', () => {
    const t = trains.map((x) =>
      x.landed ? x : { ...x, label: 'Train #9', started: '22:10', expectedMerge: 'about 22:40' },
    );
    const { fixture, el } = make({ batches: trainBatches, trains: t });
    const head = el.querySelector('[data-zone="landing"] .bx-rv-train-head')!;
    const open = head.querySelector<HTMLButtonElement>('button.bx-rv-train-open')!;
    expect(open.querySelector('bx-badge')).toBeNull();
    expect(open.querySelector('.bx-rv-train-label')?.textContent?.trim()).toBe('Train #9');
    // Still one button that emits trainOpen, its checks in its accessible name.
    expect(flat(open)).toBe('Train #9 running');
    const opened: string[] = [];
    fixture.componentInstance.trainOpen.subscribe((x) => opened.push(x.id));
    open.click();
    expect(opened).toEqual(['t4']);
    expect(flat(head)).toBe('Train #9 running · started 22:10 · about 22:40');
    expect(head.querySelector('.bx-rv-train-sep')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('[data-zone="landing"] bx-meter')).not.toBeNull();
    expect(el.querySelector('.bx-rv-landing-count')?.textContent?.trim()).toBe(
      'train #9 · 1 of 3 merged',
    );
    // The host's own words for the zone head (Italian).
    const it = make({
      batches: trainBatches,
      trains: t.map((x) => (x.landed ? x : { ...x, zoneLabel: 'treno #9' })),
      labels: { merged: '{merged} di {total} uniti' },
    }).el;
    expect(it.querySelector('.bx-rv-landing-count')?.textContent?.trim()).toBe(
      'treno #9 · 1 di 3 uniti',
    );
  });
});

// F-033-T11 (NERV owner review 2026-12-11 of the river v2 mock, second pass).
describe('BxRiver queues, Stack and Now (F-033-T11)', () => {
  it('a queue that starts later has a dashed head with its words and a start line before its first band', () => {
    const { el } = make({
      queues: ['Queue A', { name: 'Queue C', start: 'starts tomorrow 01:00' }],
      batches: [...batches, batch('c1', 'Queue C', 'queued'), batch('c2', 'Queue C', 'future')],
    });
    const heads = [...el.querySelectorAll('.bx-rv-head')];
    expect(heads.map((h) => h.hasAttribute('data-later'))).toEqual([false, true]);
    expect(heads[1]!.textContent).toContain('starts tomorrow 01:00');
    expect(heads[1]!.getAttribute('title')).toBe('Queue C · starts tomorrow 01:00');
    const starts = [...el.querySelectorAll('[data-queue-start]')];
    expect(starts.map((p) => p.getAttribute('data-queue-start'))).toEqual(['Queue C']);
    expect(starts[0]!.closest('[data-zone]')!.getAttribute('data-zone')).toBe('queued');
    expect(starts[0]!.nextElementSibling?.getAttribute('data-batch-id')).toBe('c1');
    expect(starts[0]!.textContent).toContain('starts tomorrow 01:00');
  });

  // F-033-T31 (deliberate change, owner 2026-12-14): the toggle moved from the queue heads to each band, and `stacked`
  // lists batch ids.
  it('stacked (all or a list of batch ids) passes the stacked look', () => {
    const { fixture } = make();
    const stackedOf = () =>
      fixture.debugElement
        .queryAll(By.directive(BxBatchBand))
        .filter((d) => (d.componentInstance as BxBatchBand).stacked())
        .map((d) => d.nativeElement.getAttribute('data-batch-id'));
    expect(stackedOf()).toEqual([]);
    fixture.componentRef.setInput('stacked', ['b1', 'b2']);
    fixture.detectChanges();
    expect(stackedOf()).toEqual(['b1', 'b2']);
    fixture.componentRef.setInput('stacked', true);
    fixture.detectChanges();
    expect(stackedOf().length).toBe(batches.length);
  });

  // F-033-T45 (owner 2026-12-19, "keep the band notes").
  it('stackedNote keeps the note on every stacked band, off by default', () => {
    const card = { id: 'S-4', title: 'Write the guide', stateWord: 'to do' };
    const withNote = batches.map((b) =>
      b.id === 'b1'
        ? { ...b, note: 'waiting for review', steps: [{ id: 'S-4', state: 'todo' as const, card }] }
        : b,
    );
    const noteOf = (el: HTMLElement) =>
      el.querySelector('[data-batch-id="b1"] .bx-bb-note')?.textContent?.trim() ?? null;
    expect(noteOf(make({ batches: withNote, stacked: true }).el)).toBeNull();
    expect(noteOf(make({ batches: withNote, stacked: true, stackedNote: true }).el)).toBe(
      'waiting for review',
    );
  });

  it("passes a stacked band's step card click on as stepOpen with the card's id (B-041)", () => {
    const card = { id: 'S-4', title: 'Write the guide', stateWord: 'to do' };
    const withCard = batches.map((b) =>
      b.id === 'b1' ? { ...b, steps: [{ id: 'S-4', state: 'todo' as const, card }] } : b,
    );
    const { fixture, el } = make({ batches: withCard, stacked: true });
    const opened: string[] = [];
    fixture.componentInstance.stepOpen.subscribe((id) => opened.push(id));
    el.querySelector<HTMLElement>('[data-batch-id="b1"] .bx-bb-stack bx-step-card button')!.click();
    expect(opened).toEqual(['S-4']);
  });

  it('a Now button shows while the now line is out of view and scrolls it back', () => {
    const spy = vi.fn();
    const real = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = spy;
    try {
      const { fixture, el } = make({ labels: { now: 'Adesso' } });
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');
      expect(el.querySelector('.bx-rv-nowbtn')).toBeNull();
      const area = el.querySelector('.bx-rv-scroll') as HTMLElement;
      const now = el.querySelector('.bx-rv-now') as HTMLElement;
      area.getBoundingClientRect = () => ({ top: 0, bottom: 300 }) as DOMRect;
      now.getBoundingClientRect = () => ({ top: 500, bottom: 520 }) as DOMRect;
      area.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      const btn = el.querySelector('.bx-rv-nowbtn') as HTMLButtonElement;
      expect(btn.textContent).toContain('Adesso');
      btn.click();
      expect(spy.mock.contexts.at(-1)).toBe(now);
      // The button goes as the now line comes back: the focus is on the river, not lost.
      expect(focus.mock.contexts.at(-1)).toBe(area);
      now.getBoundingClientRect = () => ({ top: 100, bottom: 120 }) as DOMRect;
      area.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      expect(el.querySelector('.bx-rv-nowbtn')).toBeNull();
    } finally {
      Element.prototype.scrollIntoView = real;
    }
  });

  // B-054-T01 (𖣂 NERV:B-352): a host draws Now in its own toolbar.
  it('tools: false leaves the Now button out, and the river says where Now is', () => {
    const spy = vi.fn();
    const real = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = spy;
    try {
      const { fixture, el } = make({ tools: false });
      expect(el.querySelector('.bx-rv-tools')).toBeNull();
      expect(fixture.componentInstance.nowAway()).toBe(false);
      const area = el.querySelector('.bx-rv-scroll') as HTMLElement;
      const now = el.querySelector('.bx-rv-now') as HTMLElement;
      area.getBoundingClientRect = () => ({ top: 0, bottom: 300 }) as DOMRect;
      now.getBoundingClientRect = () => ({ top: 500, bottom: 520 }) as DOMRect;
      area.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      expect(fixture.componentInstance.nowAway()).toBe(true);
      expect(el.querySelector('.bx-rv-nowbtn')).toBeNull();
      fixture.componentInstance.toNow();
      expect(spy.mock.contexts.at(-1)).toBe(now);
    } finally {
      Element.prototype.scrollIntoView = real;
    }
  });

  it('from Month out the pool folds each group to its label and count; milestones stay', () => {
    const pool: RiverPoolGroup[] = [
      {
        id: 'g-1',
        label: '~22:00 today',
        steps: [
          { id: 'S-1', title: 'One' },
          { id: 'S-2', title: 'Two' },
        ],
      },
    ];
    const { fixture, el } = make({
      pool,
      milestones: [{ id: 'm', label: 'Docs complete', group: 'g-1' }],
      groupBy: 'week',
    });
    expect(el.querySelectorAll('[data-pool-step]').length).toBe(2);
    fixture.componentRef.setInput('groupBy', 'month');
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-pool-step]').length).toBe(0);
    expect(el.querySelector('[data-pool-group="g-1"] .bx-rv-pool-label')?.textContent).toContain(
      '2 steps',
    );
    expect(el.querySelector('.bx-rv-milestone')?.textContent).toContain('Docs complete');
  });
});

// F-033-T05 (𖣂 NERV owner 2026-12-09, F-181-T08): lines always on, not only for the selection.
describe('BxRiver lines without a selection (F-033-T05)', () => {
  const more: readonly RiverBatch[] = [...batches, batch('a4', 'Queue A', 'future')];
  const steps = [{ id: 'S-1', title: 'One', dependsOn: ['a3', 'gone'] }];

  it('links every batch and pool step to what it needs, and joins consecutive batches in a queue', () => {
    expect(riverAllLinks(more, steps)).toEqual([
      // B-105 (deliberate change): the queue's order is its own line, also where the later batch needs the earlier.
      { from: 'a2', to: 'a3', kind: 'queue' },
      { from: 'b1', to: 'b2', kind: 'queue' },
      { from: 'a3', to: 'a4', kind: 'queue' },
      { from: 'a2', to: 'b1', kind: 'needs' },
      { from: 'a3', to: 'S-1', kind: 'needs' },
    ]);
  });

  it('joins the batches of a queue in the order they start, as they are drawn, not as the host lists them', () => {
    const at = (id: string, zone: RiverBatch['zone'], start: number) => ({
      ...batch(id, 'Queue A', zone),
      start,
    });
    const now = batch('now', 'Queue A', 'running');
    const joined = (list: readonly RiverBatch[]) =>
      riverAllLinks(list).map((l) => `${l.from}->${l.to}`);
    expect(joined([at('21:00', 'queued', 21), at('19:00', 'future', 19), now])).toEqual([
      'now->19:00',
      '19:00->21:00',
    ]);
    // One batch with no start: they are drawn zone by zone, in the host's order.
    const loose = batch('loose', 'Queue A', 'queued');
    expect(joined([at('21:00', 'queued', 21), loose, at('19:00', 'queued', 19), now])).toEqual([
      'now->21:00',
      '21:00->loose',
      'loose->19:00',
    ]);
  });

  // B-105: the owner of the first host, on a real plan: "where are the follow lines?".
  it('always joins each batch to the next of its queue, also where the later one needs the earlier (4 queues, 20 batches)', () =>
    laidOut(() => {
      const queues = ['A', 'B', 'C', 'D'];
      const plan = queues.flatMap((q, c) =>
        Array.from({ length: 5 }, (_, i) =>
          batch(
            `${q}${i}`,
            q,
            i ? 'queued' : 'running',
            i ? [...(i % 2 ? [`${q}${i - 1}`] : []), `${queues[(c + 1) % 4]}${i - 1}`] : [],
          ),
        ),
      );
      const follow = queues.flatMap((q) => [1, 2, 3, 4].map((i) => `${q}${i - 1}->${q}${i}`));
      const { fixture, el } = make({ queues, batches: plan });
      const drawn = (kind: string) => {
        fixture.detectChanges();
        fixture.detectChanges();
        return [...el.querySelectorAll(`.bx-wg-line[data-edge-kind="${kind}"]`)]
          .map((l) => l.getAttribute('data-line')!)
          .sort();
      };
      expect(drawn('queue')).toEqual(follow);
      // B-120: the arrow points at the batch before, and the line's name says it that way.
      expect(el.querySelector('[data-line="A0->A1"]')!.getAttribute('aria-label')).toMatch(
        /^Line from A1 to A0/,
      );
      expect(drawn('needs')).toEqual([]);
      fixture.componentRef.setInput('allLines', true);
      expect(drawn('queue')).toEqual(follow);
      // The queue's order says it already: no second line between the same two batches.
      expect(drawn('needs').filter((l) => follow.includes(l))).toEqual([]);
      // B-106 (deliberate change): each as a line, or in words on the card that waits where a gap is full.
      const words = [...el.querySelectorAll('.bx-bb-return[data-kind="waits"]')].flatMap((w) =>
        w.textContent!.split(','),
      );
      expect(drawn('needs').length).toBeGreaterThanOrEqual(12);
      expect(drawn('needs').length + words.length).toBe(16);
      // Picked, a card's line to its neighbour is the same one, lit.
      fixture.componentRef.setInput('selected', 'A1');
      expect(drawn('queue')).toEqual(follow);
      expect(
        [...el.querySelectorAll('.bx-wg-line')].filter(
          (l) => l.getAttribute('data-line') === 'A0->A1',
        ).length,
      ).toBe(1);
      expect(
        el.querySelector('[data-line="A0->A1"]')!.classList.contains('bx-dependency-lines-lit'),
      ).toBe(true);
    }));

  // F-033-T55 (deliberate change, the picture the owner approved 2026-12-22 has no grey lines): a line shows for the
  // card the reader picked, points at or has the focus on; `allLines` draws them all, as before.
  it('draws only the lines of the card picked, pointed at or focused, and keeps them while one of them is', () =>
    laidOut(() => {
      const { fixture, el } = make({
        batches: more,
        pool: [{ id: 'g', label: 'later', steps }],
      });
      const lines = () => {
        fixture.detectChanges();
        fixture.detectChanges();
        const all = [...el.querySelectorAll('.bx-wg-line')].map((l) =>
          l.getAttribute('data-line')!,
        );
        // B-105 (deliberate change): the lines between a queue's batches always show; the rest follow the card.
        expect(all.slice(0, 3)).toEqual(['a2->a3', 'b1->b2', 'a3->a4']);
        return all.slice(3);
      };
      const on = (selector: string, type: string, init: object = {}) =>
        el
          .querySelector(selector)!
          .dispatchEvent(new PointerEvent(type, { bubbles: true, ...init }));
      expect(lines()).toEqual([]);
      on('[data-batch-id="a3"] button', 'pointerover', { pointerType: 'mouse' });
      expect(lines()).toEqual(['a3->S-1']);
      // On the line itself they stay; over empty space they go.
      on('.bx-wg-line[data-line="a3->S-1"]', 'pointerover', { pointerType: 'mouse' });
      expect(lines()).toEqual(['a3->S-1']);
      on('.bx-rv-now', 'pointerover', { pointerType: 'mouse' });
      expect(lines()).toEqual([]);
      // A finger does not hover.
      on('[data-batch-id="a3"] button', 'pointerover', { pointerType: 'touch' });
      expect(lines()).toEqual([]);
      const focus = (selector: string) => el.querySelector<HTMLElement>(selector)!.focus();
      document.body.append(el);
      focus('[data-pool-step="S-1"]');
      expect(lines()).toEqual(['a3->S-1']);
      focus('.bx-wg-line');
      // The line with the focus stays first, as others come with the pointer.
      on('[data-batch-id="b1"] button', 'pointerover', { pointerType: 'mouse' });
      expect(lines()).toEqual(['a3->S-1', 'a2->b1']);
      (document.activeElement as HTMLElement).blur();
      expect(lines()).toEqual(['a2->b1']);
      on('.bx-rv', 'pointerleave');
      expect(lines()).toEqual([]);
      (el.querySelector('[data-batch-id="a3"] button') as HTMLButtonElement).click();
      expect(lines()).toEqual(['a3->S-1']);
      // B-106 (deliberate change): the switch draws what batches wait on; a pool step's line only comes with its card.
      fixture.componentRef.setInput('allLines', true);
      expect(lines()).toEqual(['a3->S-1', 'a2->b1']);
      fixture.componentRef.setInput('selected', null);
      expect(lines()).toEqual(['a2->b1']);
      el.remove();
    }));

  it("draws every line thin with no selection, and the selected batch's lines stronger", () =>
    laidOut(() => {
      const { fixture, el } = make({
        batches: more,
        pool: [{ id: 'g', label: 'later', steps }],
        allLines: true,
      });
      fixture.detectChanges();
      // B-040 (deliberate change): the lines are the shared dependency-line part's (lit, not data-strong)
      const lines = () => [...el.querySelectorAll('.bx-wg-line')];
      // B-106 (deliberate change): a pool step's line shows with its card only, so 4 and not 5.
      expect(lines().length).toBe(4);
      expect(lines().filter((l) => l.classList.contains('bx-dependency-lines-lit'))).toEqual([]);
      // B-105 (deliberate change): every batch to the next of its queue, also where it needs it.
      expect(el.querySelectorAll('.bx-wg-line[data-edge-kind="queue"]').length).toBe(3);
      (el.querySelector('[data-batch-id="b1"] button') as HTMLButtonElement).click();
      fixture.detectChanges();
      fixture.detectChanges();
      expect(lines().length).toBe(4);
      const strong = lines().filter((l) => l.classList.contains('bx-dependency-lines-lit'));
      expect(strong.map((l) => l.getAttribute('data-edge-kind'))).toEqual(['queue', 'needs']);
    }));

  // B-053: a route before the river's width is known is thrown away at once; it waits for the width.
  it('draws no line before its width is known, and every line once it is', () =>
    laidOut(() => {
      const real = globalThis.ResizeObserver;
      let report: (() => void) | null = null;
      globalThis.ResizeObserver = class {
        constructor(private readonly cb: ResizeObserverCallback) {}
        observe() {
          report = () =>
            this.cb([{ contentRect: { width: 1200 } } as ResizeObserverEntry], this as never);
        }
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
      try {
        const { fixture, el } = make({
          batches: more,
          pool: [{ id: 'g', label: 'later', steps }],
          allLines: true,
        });
        fixture.detectChanges();
        expect(el.querySelectorAll('.bx-wg-line').length).toBe(0);
        report!();
        fixture.detectChanges();
        expect(el.querySelectorAll('.bx-wg-line').length).toBe(4);
      } finally {
        globalThis.ResizeObserver = real;
      }
    }));
});

// B-106 (the owner of 𖣂 NERV 2026-12-22: "colour per queue").
describe('BxRiver: what a batch waits on (B-106)', () => {
  const queue = (name: string, number?: number) => ({ name, number });
  const waiting: readonly RiverBatch[] = [
    batch('a1', 'A', 'running'),
    batch('b1', 'B', 'running'),
    batch('a2', 'A', 'queued', ['b1']),
    batch('b2', 'B', 'queued', ['a1']),
    batch('b3', 'B', 'queued', ['a2']),
  ];
  const settle = (fixture: { detectChanges(): void }) => {
    for (let i = 0; i < 3; i++) fixture.detectChanges();
  };
  const colours = (el: HTMLElement) =>
    [...el.querySelectorAll('.bx-rv-need')].map((n) =>
      ['data-from', 'data-colour', 'data-long'].map((a) => n.getAttribute(a)).join('|'),
    );
  const marks = (el: HTMLElement) =>
    [...el.querySelectorAll('.bx-rv-head-mark')].map((m) =>
      ['data-colour', 'data-long', 'data-shown'].map((a) => m.getAttribute(a)).join('|'),
    );
  const described = (el: HTMLElement, selector: string) => {
    const id = el.querySelector(selector)!.getAttribute('aria-describedby');
    return id && el.querySelector(`[id="${id}"]`)!.textContent!.trim();
  };
  const classes = (el: HTMLElement, name: string) =>
    [...el.querySelectorAll(`.bx-wg-line.bx-dependency-lines-${name}`)]
      .map((l) => l.getAttribute('data-line'))
      .sort();
  const on = (el: HTMLElement, selector: string, type = 'pointerover') =>
    el
      .querySelector(selector)!
      .dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse' }));

  it('colours a line as the queue it waits for, with the mark at its name, by the number of the queue', () =>
    laidOut(() => {
      const { fixture, el } = make({ queues: ['A', 'B'], batches: waiting, allLines: true });
      settle(fixture);
      expect(colours(el)).toEqual(['b1|2|', 'a1|1|', 'a2|1|']);
      expect(marks(el)).toEqual(['1||', '2||']);
      // Its own number, so it keeps its colour when the queues move; from the fifth on the longer dash.
      fixture.componentRef.setInput('queues', [queue('B', 7), queue('A', 1)]);
      settle(fixture);
      expect(colours(el).sort()).toEqual(['a1|1|', 'a2|1|', 'b1|3|']);
      expect(el.querySelector('.bx-rv-need[data-from="b1"]')!.hasAttribute('data-long')).toBe(true);
      expect(marks(el).length).toBe(2);
    }));

  // B-106-T03 (owner 2026-12-22: "show on each line its one on hover", "will be not legend but motivation").
  it('says why at a line: in its name and after the card it ends at, never invented', () =>
    laidOut(() => {
      const [a1, b1, a2, ...rest] = waiting;
      const why = {
        needReasons: { b1: 'A2 waits: S-2 needs S-1' },
        startReason: 'starts when A1 ends',
      };
      const { fixture, el } = make({
        queues: ['A', 'B'],
        batches: [a1!, b1!, { ...a2!, ...why }, ...rest],
        allLines: true,
      });
      settle(fixture);
      const name = (line: string) =>
        el.querySelector(`.bx-wg-line[data-line="${line}"]`)!.getAttribute('aria-label');
      expect(name('b1->a2')).toMatch(/: A2 waits: S-2 needs S-1$/);
      expect(name('a1->a2')).toMatch(/: starts when A1 ends$/);
      expect(name('a1->b2')).toBe('Line from a1 to b2');
      // B-105-T02 (deliberate change): the card says each of its lines, where it goes too.
      expect(described(el, '[data-batch-id="a2"] button')).toBe(
        'Line from A2 to A1: starts when A1 ends. Line from B1 to A2: A2 waits: S-2 needs S-1. Line from A2 to B3',
      );
      // New words from the host on the same lines.
      fixture.componentRef.setInput('batches', [
        a1!,
        b1!,
        { ...a2!, ...why, startReason: 'waits for the queue' },
        ...rest,
      ]);
      settle(fixture);
      expect(name('a1->a2')).toMatch(/: waits for the queue$/);
    }));

  // B-105-T02: with a plan of a live size the lines were 16 more stops.
  it('has no keyboard stop on a line: the card is the stop, and says where its lines go and why, drawn yet or not', () =>
    laidOut(() => {
      const { fixture, el } = make({
        queues: ['A', 'B'],
        batches: waiting.map((b) =>
          b.id === 'b2' ? { ...b, needReasons: { a1: 'S-4 needs S-1' } } : b,
        ),
        pool: [
          {
            id: 'g',
            label: 'later',
            steps: [{ id: 'S-9', title: 'Later', dependsOn: ['b3'], needReasons: { b3: 'last' } }],
          },
        ],
        returns: [
          {
            kind: 'fix',
            what: '#507',
            from: { id: 'lb-1', label: '#507' },
            to: { id: 'a2', label: 'A2' },
            reason: 'browser 3 failed',
          },
        ],
      });
      settle(fixture);
      const b2 = '[data-batch-id="b2"] button';
      const said = 'Line from B2 to B1. Line from B3 to B2. Line from A1 to B2: S-4 needs S-1';
      // Said before the focus draws the line.
      expect(el.querySelector('[data-line="a1->b2"]')).toBeNull();
      expect(described(el, b2)).toBe(said);
      expect(described(el, '[data-pool-step="S-9"]')).toBe('Line from B3 to S-9: last');
      expect(described(el, '[data-batch-id="a2"] button')).toContain(
        'Line from #507 to A2, #507: browser 3 failed',
      );
      document.body.append(el);
      el.querySelector<HTMLElement>(b2)!.focus();
      settle(fixture);
      expect(classes(el, 'lit')).toEqual(['a1->b2', 'b1->b2', 'b2->b3']);
      expect(described(el, b2)).toBe(said);
      const stops = [...el.querySelectorAll('[data-line]')].map((l) => l.getAttribute('tabindex'));
      expect(new Set(stops)).toEqual(new Set(['-1']));
      el.remove();
    }));

  it('shows the marks only while a coloured line is drawn, and has none where no batch waits', () =>
    laidOut(() => {
      const shown = (el: HTMLElement) => el.querySelectorAll('.bx-rv-head-mark[data-shown]').length;
      const { fixture, el } = make({ queues: ['A', 'B'], batches: waiting });
      settle(fixture);
      expect([marks(el).length, shown(el)]).toEqual([2, 0]);
      on(el, '[data-batch-id="b2"] button');
      settle(fixture);
      expect(shown(el)).toBe(2);
      fixture.componentRef.setInput('batches', [batch('a1', 'A', 'running')]);
      settle(fixture);
      expect(marks(el)).toEqual([]);
    }));

  it('lights the lines of the card or the line looked at, and quiets the others', () =>
    laidOut(() => {
      const { fixture, el } = make({ queues: ['A', 'B'], batches: waiting, allLines: true });
      const path = () =>
        [...el.querySelectorAll('.bx-wg-edge')].map((e) => e.getAttribute('d')).join();
      settle(fixture);
      const before = path();
      expect([classes(el, 'lit'), classes(el, 'quiet')]).toEqual([[], []]);
      on(el, '[data-batch-id="b2"] button');
      settle(fixture);
      expect(classes(el, 'lit')).toEqual(['a1->b2', 'b1->b2', 'b2->b3']);
      expect(classes(el, 'quiet')).toEqual(['a1->a2', 'a2->b3', 'b1->a2']);
      expect(el.querySelectorAll('.bx-rv-need[data-quiet]').length).toBe(2);
      // A line: it alone; where lines from one batch share a way all of them, where others cross only the top one.
      document.elementsFromPoint = () => [
        el.querySelector('[data-line="a1->b2"] .bx-wg-hit')!,
        el.querySelector('[data-line="b1->a2"] .bx-wg-hit')!,
        el.querySelector('[data-line="a1->a2"] .bx-wg-hit')!,
      ];
      on(el, '[data-line="a1->b2"] .bx-wg-hit', 'pointermove');
      settle(fixture);
      expect(classes(el, 'lit')).toEqual(['a1->a2', 'a1->b2']);
      on(el, '.bx-rv-lines', 'pointerleave');
      on(el, '.bx-rv', 'pointerleave');
      settle(fixture);
      expect(classes(el, 'quiet')).toEqual([]);
      document.body.append(el);
      el.querySelector<HTMLElement>('[data-line="a2->b3"]')!.focus();
      settle(fixture);
      expect(classes(el, 'lit')).toEqual(['a2->b3']);
      // F-098: a click where lines share a way selects them together.
      on(el, '[data-line="a1->b2"] .bx-wg-hit', 'click');
      settle(fixture);
      const together = ['a1->a2', 'a1->b2'].map((id) => el.querySelector(`[data-line="${id}"]`)!);
      expect(together.map((l) => l.getAttribute('aria-pressed'))).toEqual(['true', 'true']);
      el.remove();
      expect(path()).toBe(before);
    }));

  it('F-033-T63: a quiet queue mutes what waits in it and its lines, with a sign on each; what runs, and a line to work elsewhere, stay', () =>
    laidOut(() => {
      const quiet = { text: 'Paused', card: 'paused' };
      const { el, fixture } = make({
        queues: ['A', { name: 'B', quiet }],
        batches: waiting.map((b) => (b.zone === 'queued' ? { ...b, status: 'waiting' } : b)),
        allLines: true,
      });
      settle(fixture);
      const ids = (sel: string, name: string) =>
        [...el.querySelectorAll(sel)].map((e) => e.getAttribute(name)).sort();
      expect(ids('bx-batch-band[data-quiet]', 'data-batch-id')).toEqual(['b2', 'b3']);
      expect(ids('.bx-wg-line[data-held]', 'data-line')).toEqual(['b1->b2', 'b2->b3']);
      expect(ids('.bx-rv-sign', 'data-sign')).toEqual(['b1->b2', 'b2->b3']);
      expect(ids('.bx-rv-sign', 'aria-label')).toEqual(['Paused', 'Paused']);
      for (const line of el.querySelectorAll('.bx-wg-line'))
        expect(line.querySelector('.bx-wg-edge')!.hasAttribute('marker-end')).toBe(
          !line.hasAttribute('data-held'),
        );
      expect(el.querySelector('.bx-rv-head-quiet')?.textContent).toBe('Paused');
      const band = el.querySelector('[data-batch-id="b2"]')!;
      expect(band.querySelector('bx-badge')?.textContent).toBe('paused');
      expect(band.querySelector('.bx-bb')?.getAttribute('aria-label')).toContain('paused');
      fixture.componentRef.setInput('queues', ['A', 'B']);
      settle(fixture);
      expect(el.querySelector('.bx-rv-sign, [data-held], [data-quiet]')).toBeNull();
    }));

  it('F-033-T64: a quiet queue says no start time anywhere, and says so on a phone too', () =>
    laidOut(() => {
      const later = { name: 'B', start: 'starts 21:00' };
      const { el, fixture } = make({ queues: ['A', later], batches: waiting, allLines: true });
      settle(fixture);
      const said = () =>
        el.querySelectorAll('.bx-rv-head-start, .bx-rv-start, .bx-rv-head[data-later]').length;
      expect(said()).toBe(3);
      const quiet = { text: 'Paused', card: 'paused' };
      fixture.componentRef.setInput('queues', ['A', { ...later, quiet }]);
      settle(fixture);
      expect(said()).toBe(0);
      expect(el.querySelector('.bx-rv-head[data-queue="B"]')!.getAttribute('title')).toBe(
        'B · Paused',
      );
    }));

  it('F-098: a selected line stays without its card pointed at, through a refresh, and goes when it is gone', () =>
    laidOut(() => {
      const { fixture, el } = make({ queues: ['A', 'B'], batches: waiting });
      document.body.append(el);
      const pressed = () =>
        [...el.querySelectorAll('[data-line][aria-pressed="true"]')].map((l) =>
          l.getAttribute('data-line'),
        );
      // Without every line on, a need shows only for its card.
      on(el, '[data-batch-id="b2"]');
      settle(fixture);
      document.elementsFromPoint = () => [];
      on(el, '[data-line="a1->b2"] .bx-wg-hit', 'click');
      on(el, '.bx-rv', 'pointerleave');
      settle(fixture);
      expect(pressed()).toEqual(['a1->b2']);
      fixture.componentRef.setInput('batches', structuredClone(waiting));
      settle(fixture);
      expect(pressed()).toEqual(['a1->b2']);
      const left = waiting.filter((b) => b.id !== 'b2');
      fixture.componentRef.setInput('batches', left);
      settle(fixture);
      expect(pressed()).toEqual([]);
      fixture.componentRef.setInput('batches', waiting);
      settle(fixture);
      expect(pressed()).toEqual([]);
      el.remove();
    }));

  it('says it in words on the card where a line has no room, unless the host says it itself', () => {
    // Without a layout there is no gap at all.
    const { fixture, el } = make({
      queues: ['A', 'B'],
      batches: waiting,
      allLines: true,
      labels: { waitsOnBatch: 'attende {batch}' },
    });
    settle(fixture);
    const words = () =>
      [...el.querySelectorAll('.bx-bb-return[data-kind="waits"]')].map((w) => [
        w.closest('[data-batch-id]')!.getAttribute('data-batch-id'),
        w.textContent!.replace(/\s+/g, ' ').trim(),
      ]);
    expect(words()).toEqual([
      ['a2', 'attende B1'],
      ['b2', 'attende A1'],
      ['b3', 'attende A2'],
    ]);
    fixture.componentRef.setInput('waitsWords', false);
    settle(fixture);
    expect(words()).toEqual([]);
  });

  it('draws the lines anew when a card changes its height by itself', () => {
    const real = globalThis.ResizeObserver;
    const watched = new Map<Element, () => void>();
    globalThis.ResizeObserver = class {
      constructor(private readonly cb: ResizeObserverCallback) {}
      observe(target: Element) {
        watched.set(target, () =>
          this.cb(
            [{ target, contentRect: { width: 1100, height: 1 } } as unknown as ResizeObserverEntry],
            this as never,
          ),
        );
      }
      unobserve(target: Element) {
        watched.delete(target);
      }
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    let height = 90;
    try {
      laidOut(
        () => {
          const { fixture, el } = make({ queues: ['A', 'B'], batches: waiting, allLines: true });
          watched.get(el)!();
          settle(fixture);
          // B-120 (deliberate change): the later card's top edge is where the line starts, no longer where it ends.
          const end = () =>
            [
              ...el
                .querySelector('[data-line="a1->a2"] .bx-wg-edge')!
                .getAttribute('d')!
                .matchAll(/(-?[\d.]+) (-?[\d.]+)/g),
            ][0]![2];
          expect(end()).toBe('340');
          // Opened, stacked, or its font came late: the river is told by the card alone.
          height = 150;
          watched.get(el.querySelector('[data-batch-id="a1"]')!)!();
          settle(fixture);
          expect(end()).toBe('460');
          const gone = el.querySelector('[data-batch-id="b3"]')!;
          expect(watched.has(gone)).toBe(true);
          fixture.componentRef.setInput('batches', waiting.slice(0, 4));
          settle(fixture);
          expect(watched.has(gone)).toBe(false);
        },
        () => height,
      );
    } finally {
      globalThis.ResizeObserver = real;
    }
  });
});

// B-040 (𖣂 NERV owner 2026-12-11: "no arrows", "should be already a defined style for arrows"): the river draws
// its lines with bx-work-graph's line part: the arrowhead marker, the edge and hit paths, a label and the keyboard.
describe('BxRiver dependency lines (B-040)', () => {
  it("draws each line with the shared arrowhead and edge, lights the selection's lines and names each line", () =>
    laidOut(() => {
      const { fixture, el } = make({
        labels: { lineFrom: 'Linea da', lineTo: 'a' },
        allLines: true,
      });
      const picked: { from: string; to: string }[] = [];
      fixture.componentInstance.lineSelect.subscribe((l) => picked.push(l));
      const lines = [...el.querySelectorAll<SVGGElement>('.bx-rv-lines .bx-wg-line')];
      expect(lines.length).toBe(3);
      for (const line of lines) {
        const edge = line.querySelector('.bx-wg-edge')!;
        expect(line.querySelector('.bx-wg-hit')?.getAttribute('stroke-width')).toBe('12');
        const id = /^url\(#(.+)\)$/.exec(edge.getAttribute('marker-end') ?? '')?.[1];
        const marker = el.querySelector(`marker[id="${id}"]`);
        expect(marker?.querySelector('path')?.getAttribute('d')).toBe('M 0 1 L 10 5 L 0 9 z');
        expect(line.getAttribute('role')).toBe('button');
        // B-105-T02 (deliberate change): its cards are the keyboard stops.
        expect(line.getAttribute('tabindex')).toBe('-1');
      }
      expect(el.querySelector('.bx-rv-lines')?.hasAttribute('aria-hidden')).toBe(false);
      const ab = el.querySelector('.bx-wg-line[data-line="a2->b1"]')!;
      expect(ab.getAttribute('aria-label')).toBe('Linea da a2 a b1');
      ab.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      expect(picked).toEqual([{ from: 'a2', to: 'b1' }]);
      (el.querySelector('[data-batch-id="a2"] button') as HTMLButtonElement).click();
      fixture.detectChanges();
      fixture.detectChanges();
      const lit = [...el.querySelectorAll('.bx-wg-line.bx-dependency-lines-lit')];
      expect(lit.map((l) => l.getAttribute('data-line'))).toEqual(['a2->a3', 'a2->b1']);
      // B-105 (deliberate change): the queue's order is a solid line, only what waits on it is dashed.
      expect(lit.map((l) => l.getAttribute('data-role'))).toEqual([null, 'waits']);
    }));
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

describe('BxRiver skipped and carried steps (F-033-T14)', () => {
  // B-075-T01: requirement changed by the owner 2026-12-17 ("title on hover of tick, tick as link"): no "from"/"to"
  // text link and no itemSelect; the carried tick names its carry and emits stepOpen, which the river passes on.
  it('a band step carried from an earlier batch names its carry on its tick and emits stepOpen from the river', () => {
    const carried: readonly RiverBatch[] = [
      {
        ...batch('a1', 'Queue A', 'past'),
        steps: [
          { id: 'S-1', state: 'skipped', reason: 'context', carriedTo: { id: 'a2', label: 'A2' } },
        ],
      },
      {
        ...batch('a2', 'Queue A', 'running'),
        steps: [{ id: 'S-1', state: 'todo', carriedFrom: { id: 'a1', label: 'A1' } }],
      },
    ];
    const { fixture, el } = make({
      queues: ['Queue A'],
      batches: carried,
      labels: { band: { from: 'portato da', to: 'portato a' } },
    });
    const opened: string[] = [];
    fixture.componentInstance.stepOpen.subscribe((id) => opened.push(id));
    const ticks = [...el.querySelectorAll<HTMLButtonElement>('bx-batch-band button.bx-bb-tick')];
    expect(ticks.map((b) => b.getAttribute('title'))).toEqual([
      'S-1: skipped, context, portato a A2',
      'S-1: to do, portato da A1',
    ]);
    expect(el.querySelector('.bx-bb-carry')).toBeNull();
    ticks[1]!.click();
    expect(opened).toEqual(['S-1']);
  });
});

// B-035-T01 (found by 𖣂 NERV Queue A batch 31): a queue head shows its name, its start and the Stack word, no ">".
describe('BxRiver queue heads (B-035-T01)', () => {
  it('shows no stray character in a head', () => {
    const { el } = make({ queues: ['Queue A', { name: 'Queue B', start: 'starts 01:00' }] });
    const heads = [...el.querySelectorAll('.bx-rv-head')].map((h) =>
      h.textContent?.replace(/\s+/g, ' ').trim(),
    );
    // F-033-T31 (deliberate change, owner 2026-12-14): no Stack on the heads.
    expect(heads).toEqual(['Queue A', 'Queue B starts 01:00']);
  });
});

// B-052 (found by 𖣂 NERV:B-343-T01): a live switch of the host's inputs (NERV's All steps: the stacked look on and
// off) moves the cards; the lines are routed again on the new boxes, never left where the cards were.
describe('BxRiver lines after a live switch (B-052)', () => {
  type Box = readonly [left: number, top: number, width: number, height: number];
  const rect = ([left, top, width, height]: Box) =>
    ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
    }) as DOMRect;
  const ends = (el: HTMLElement, line: string) => {
    const d = el.querySelector(`.bx-wg-line[data-line="${line}"] .bx-wg-edge`)?.getAttribute('d');
    const p = [...(d ?? '').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1]!, +m[2]!]);
    return { first: p[0], last: p.at(-1) };
  };
  const within = (p: number[] | undefined, [left, top, width, height]: Box) =>
    !!p && p[0]! >= left && p[0]! <= left + width && p[1]! >= top && p[1]! <= top + height;

  // F-033-T54 (found by 𖣂 NERV's own line test): beside the head's words there were two tracks, so a third line shared.
  // F-033-T60 (deliberate change, the owner of 𖣂 NERV 2026-12-23): the lines of one card are one way until they split,
  // where each had its own track.
  it('takes the lines of one card past the words of the list as one, into the lane beside its steps', () => {
    // B-106 (deliberate change): the pool's lines come with a card, so four steps that wait for the picked one.
    const steps = [0, 1, 2, 3].map((i) => ({ id: `S-${i}`, title: 'Step', dependsOn: ['a2'] }));
    const layout: Record<string, Box> = {
      a2: [20, 0, 100, 40],
      b1: [132, 0, 100, 40],
      a3: [20, 60, 100, 40],
      b2: [132, 60, 100, 40],
      'S-0': [20, 200, 80, 20],
      'S-1': [20, 230, 80, 20],
      'S-2': [20, 260, 80, 20],
      'S-3': [20, 290, 80, 20],
    };
    const mock = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      if (this.matches('.bx-rv')) return rect([0, 0, 900, 400]);
      if (this.matches('.bx-rv-pool')) return rect([0, 180, 900, 140]);
      if (this.matches('.bx-rv-pool-title')) return rect([0, 140, 438, 20]);
      if (this.matches('.bx-rv-pool-head > :not(.bx-rv-pool-title)'))
        return rect([700, 140, 200, 20]);
      const id = this.getAttribute('data-batch-id') ?? this.getAttribute('data-pool-step');
      return rect((id && layout[id]) || [0, 0, 0, 0]);
    });
    try {
      const { fixture, el } = make({
        selected: 'a2',
        pool: [{ id: 'g', label: 'later', steps }],
      });
      fixture.detectChanges();
      const passing = steps.map((s) => {
        const d = el
          .querySelector(`.bx-wg-line[data-line="${s.dependsOn[0]}->${s.id}"] .bx-wg-edge`)!
          .getAttribute('d')!;
        const p = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1]!, +m[2]!]);
        // The x of the run that passes the head's height.
        return p.find((q, i) => p[i + 1] && q[1]! < 140 && p[i + 1]![1]! > 160)?.[0];
      });
      expect(passing[0]! > 438 && passing[0]! < 700, `at ${passing[0]}`).toBe(true);
      expect(new Set(passing).size).toBe(1);
    } finally {
      mock.mockRestore();
    }
  });

  it('keeps the lines of two cards apart beside the words of the list (F-033-T61)', () => {
    // One line of the picked batch, one of the batch under the pointer.
    const steps = ['a2', 'b1'].map((id, i) => ({
      id: `S-${i}`,
      title: 'Step',
      dependsOn: [id],
    }));
    const layout: Record<string, Box> = {
      a2: [20, 0, 100, 40],
      b1: [132, 0, 100, 40],
      a3: [20, 60, 100, 40],
      b2: [132, 60, 100, 40],
      'S-0': [60, 200, 80, 20],
      'S-1': [60, 230, 80, 20],
      'S-2': [20, 260, 80, 20],
      'S-3': [20, 290, 80, 20],
    };
    const mock = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      if (this.matches('.bx-rv')) return rect([0, 0, 900, 400]);
      if (this.matches('.bx-rv-pool')) return rect([0, 180, 900, 140]);
      if (this.matches('.bx-rv-pool-title')) return rect([0, 140, 438, 20]);
      if (this.matches('.bx-rv-pool-head > :not(.bx-rv-pool-title)'))
        return rect([700, 140, 200, 20]);
      const id = this.getAttribute('data-batch-id') ?? this.getAttribute('data-pool-step');
      return rect((id && layout[id]) || [0, 0, 0, 0]);
    });
    try {
      const { fixture, el } = make({
        selected: 'a2',
        pool: [{ id: 'g', label: 'later', steps }],
      });
      fixture.detectChanges();
      el.querySelector('[data-batch-id="b1"] button')!.dispatchEvent(
        new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }),
      );
      fixture.detectChanges();
      const passing = steps.map((s) => {
        const d = el
          .querySelector(`.bx-wg-line[data-line="${s.dependsOn[0]}->${s.id}"] .bx-wg-edge`)!
          .getAttribute('d')!;
        const p = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1]!, +m[2]!]);
        // The x of the run that passes the head's height.
        return p.find((q, i) => p[i + 1] && q[1]! < 140 && p[i + 1]![1]! > 160)?.[0];
      });
      for (const x of passing) expect(x! > 438 && x! < 700, `at ${x}`).toBe(true);
      expect(Math.abs(passing[0]! - passing[1]!)).toBeGreaterThanOrEqual(2);
    } finally {
      mock.mockRestore();
    }
  });

  it('routes the lines again on the new card boxes when the stacked look switches', () => {
    let layout: Record<string, Box> = {
      a2: [0, 0, 100, 40],
      b1: [140, 0, 100, 40],
    };
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      if (this.classList.contains('bx-rv')) return rect([0, 0, 1000, 1000]);
      // B-106: a line to what waits runs in the gap between the two columns.
      if (this.matches('.bx-rv-col'))
        return rect([this.previousElementSibling ? 140 : 0, 0, 100, 900]);
      const id = this.getAttribute('data-batch-id') ?? this.getAttribute('data-pool-step');
      return rect((id && layout[id]) || [0, 0, 0, 0]);
    });
    try {
      const { fixture, el } = make({ allLines: true });
      fixture.detectChanges();
      expect(within(ends(el, 'a2->b1').last, layout['b1']!)).toBe(true);
      // The stacked look: taller cards, b1 lower down.
      layout = { a2: [0, 0, 100, 160], b1: [140, 300, 100, 160] };
      fixture.componentRef.setInput('stacked', true);
      fixture.detectChanges();
      fixture.detectChanges();
      const { first, last } = ends(el, 'a2->b1');
      expect(within(first, layout['a2']!)).toBe(true);
      expect(within(last, layout['b1']!)).toBe(true);
    } finally {
      vi.restoreAllMocks();
    }
  });
});

// B-056 (found by 𖣂 NERV:F-181-T33): NERV sets its inputs again with equal copies once the River is open; the
// cards stay where they were, so the lines are not routed again (0.32.0 routed twice per open, about 140 ms each).
describe('BxRiver lines after equal inputs (B-056)', () => {
  it('keeps the routed lines when equal inputs leave every card where it was', () => {
    const { fixture } = make({
      pool: [{ id: 'g', label: 'later', steps: [{ id: 'S-1', title: 'One', dependsOn: ['a2'] }] }],
    });
    fixture.detectChanges();
    const paths = (fixture.componentInstance as unknown as { paths: () => unknown }).paths;
    const first = paths();
    fixture.componentRef.setInput(
      'batches',
      batches.map((b) => ({ ...b })),
    );
    fixture.componentRef.setInput('pool', [
      { id: 'g', label: 'later', steps: [{ id: 'S-1', title: 'One', dependsOn: ['a2'] }] },
    ]);
    fixture.detectChanges();
    fixture.detectChanges();
    expect(paths()).toBe(first);
  });
});

// F-033-T15 (for 𖣂 NERV:F-181-T28, owner 2026-12-12; Queue B batch 24, the main session's answer to batch 23's
// question): every pool group and every milestone with steps folds to its count and hours (the sum of its chips'
// hours), the open ones an input/output pair the host keeps, and a folded group's lines end at its head.
describe('BxRiver folds (F-033-T15)', () => {
  const pool: readonly RiverPoolGroup[] = [
    {
      id: 'g1',
      label: '~22:00 today',
      steps: [
        { id: 'S-1', title: 'Write the guide', meta: '2 h' },
        { id: 'S-2', title: 'Check the colours', meta: '1.5 h', dependsOn: ['a2'] },
      ],
    },
    { id: 'g2', label: 'tomorrow', steps: [{ id: 'S-3', title: 'Ship it', meta: '3 h' }] },
    { id: 'g3', label: 'next week', count: 6 },
  ];
  const milestones = [
    { id: 'm1', label: 'area core complete', group: 'g2', steps: ['S-1', 'S-3'] },
    { id: 'm2', label: 'Docs complete', group: 'g2' },
  ];
  const text = (n: Element | null) => n?.textContent?.replace(/\s+/g, ' ').trim();
  const head = (el: HTMLElement, id: string) =>
    el.querySelector<HTMLButtonElement>(`[data-pool-group="${id}"] button.bx-rv-pool-label`)!;

  it('folds every group with steps to its count and hours and keeps the open groups as [(openGroups)]', () => {
    const { fixture, el } = make({ pool, milestones });
    const told: (readonly string[] | null)[] = [];
    fixture.componentInstance.openGroups.subscribe((open) => told.push(open));
    expect(head(el, 'g1').getAttribute('aria-expanded')).toBe('true');
    expect(text(head(el, 'g1'))).toBe('~22:00 today · 2 steps · 3.5 h');
    head(el, 'g1').click();
    fixture.detectChanges();
    expect(head(el, 'g1').getAttribute('aria-expanded')).toBe('false');
    expect(text(head(el, 'g1'))).toBe('~22:00 today · 2 steps · 3.5 h');
    expect(el.querySelector('[data-pool-step="S-1"]')).toBeNull();
    expect(told).toEqual([['g2']]);
    // The host keeps the choice: the open groups it gives are the ones open, counted groups too.
    fixture.componentRef.setInput('openGroups', ['g1', 'g3']);
    fixture.detectChanges();
    expect(head(el, 'g1').getAttribute('aria-expanded')).toBe('true');
    expect(head(el, 'g2').getAttribute('aria-expanded')).toBe('false');
    expect(text(head(el, 'g2'))).toBe('tomorrow · 1 step · 3 h');
    expect(head(el, 'g3').getAttribute('aria-expanded')).toBe('true');
    head(el, 'g3').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(head(el, 'g3').tagName).toBe('BUTTON');
  });

  it('folds a milestone with steps to its count and hours; unfolded it lists those steps as chips', () => {
    const { fixture, el } = make({ pool, milestones });
    const told: (readonly string[] | null)[] = [];
    fixture.componentInstance.openGroups.subscribe((open) => told.push(open));
    const rows = [...el.querySelectorAll('[data-pool-group="g2"] .bx-rv-milestone')];
    const toggle = rows[0]!.querySelector('button')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(text(rows[0]!)).toBe('Milestone: area core complete · 2 steps · 5 h');
    expect(rows[1]!.querySelector('button')).toBeNull();
    expect(text(rows[1]!)).toBe('Milestone: Docs complete');
    toggle.click();
    fixture.detectChanges();
    expect(told).toEqual([['g1', 'g2', 'm1']]);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const chips = [...el.querySelectorAll('[data-milestone="m1"] .bx-rv-chip')];
    expect(chips.map((c) => c.querySelector('.bx-rv-chip-id')?.textContent)).toEqual([
      'S-1',
      'S-3',
    ]);
    // A milestone's chips open their step, but lines keep ending at the group's chips.
    const opened: string[] = [];
    fixture.componentInstance.stepOpen.subscribe((id) => opened.push(id));
    (chips[1] as HTMLButtonElement).click();
    expect(opened).toEqual(['S-3']);
    expect(chips[1]!.hasAttribute('data-pool-step')).toBe(false);
  });

  it("ends a folded group's lines at its head instead of at hidden chips", () => {
    const boxes: Record<string, readonly number[]> = {
      a2: [0, 0, 100, 40],
      g1: [20, 300, 120, 20],
    };
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const id =
        this.getAttribute('data-batch-id') ??
        (this.matches('button.bx-rv-pool-label')
          ? this.closest('[data-pool-group]')!.getAttribute('data-pool-group')
          : null);
      const [left, top, width, height] = this.classList.contains('bx-rv')
        ? [0, 0, 1000, 1000]
        : this.matches('.bx-rv-pool')
          ? [0, 250, 1000, 200]
          : ((id ? boxes[id] : undefined) ?? [0, 0, 0, 0]);
      return { left, top, width, height, right: left! + width!, bottom: top! + height! } as DOMRect;
    });
    try {
      const { fixture, el } = make({ pool, openGroups: [], selected: 'a2' });
      fixture.detectChanges();
      fixture.detectChanges();
      const d = el.querySelector('.bx-wg-line[data-line="a2->S-2"] .bx-wg-edge')?.getAttribute('d');
      const end = [...(d ?? '').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].at(-1)!.map(Number);
      expect(end[2]).toBeGreaterThanOrEqual(300);
      expect(end[2]).toBeLessThanOrEqual(320);
    } finally {
      vi.restoreAllMocks();
    }
  });
});

// F-033-T17 (for 𖣂 NERV:F-191-T03): a train's CI jobs by name with their state in words (a failed job a link to its
// run), reruns so far, expected merge time, and PR cells with project icon and name, ID and title.
describe('BxRiver train jobs, reruns, expected merge time and PR cells (F-033-T17)', () => {
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();
  const detailedTrain: RiverTrain = {
    id: 't-ci',
    label: 'Train 11',
    state: 'running',
    reruns: 2,
    expectedMerge: 'expected ~17:05',
    prs: [
      {
        projectMark: '📡',
        projectLabel: 'Relay',
        label: '#144',
        title: 'Wire the packet parser',
        state: 'passed',
        href: 'https://example.test/pr/144',
        merged: false,
      },
      {
        projectMark: '🛰',
        projectLabel: 'Beacon',
        label: '#88',
        title: 'Calibrate the sweep',
        state: 'running',
      },
    ],
    jobs: [
      { name: 'Linux', state: 'passed', href: 'https://example.test/runs/1' },
      { name: 'Browser', state: 'running' },
      { name: 'Audit', state: 'queued' },
      { name: 'Windows', state: 'rerun' },
      { name: 'macOS', state: 'cancelled' },
      {
        name: 'Smoke',
        state: 'failed',
        detail: 'packet.spec',
        href: 'https://example.test/runs/6',
      },
    ],
  };

  it('lists all six CI job states, renders each job in words with only a failed job linking to its run, shows reruns and expected merge time, and draws PR project icon, name, ID and title', () => {
    expect(RIVER_JOB_STATES).toEqual([
      'queued',
      'running',
      'passed',
      'failed',
      'rerun',
      'cancelled',
    ]);
    const { el } = make({ trains: [detailedTrain] });
    const train = el.querySelector('[data-zone="landing"] [data-train-id="t-ci"]')!;
    // F-033-T32 (deliberate change): a muted '·' before the reruns and the times, as NERV's mock.
    expect(flat(train.querySelector('.bx-rv-train-head'))).toBe(
      'Train 11 running · 2 reruns · expected ~17:05',
    );
    const prs = [...train.querySelectorAll('.bx-rv-pr')];
    expect(prs.map((p) => flat(p))).toEqual([
      '📡 Relay #144 opens in a new tab Wire the packet parser · passed',
      '🛰 Beacon #88 Calibrate the sweep · running',
    ]);
    expect(prs[0]!.querySelector('.bx-rv-pr-mark')?.getAttribute('aria-hidden')).toBe('true');
    expect(prs[0]!.querySelector('a')?.getAttribute('href')).toBe('https://example.test/pr/144');
    expect(prs[0]!.querySelector('a')?.textContent?.trim()).toBe('#144 opens in a new tab');
    expect(prs[0]!.getAttribute('title')).toBe('Relay · #144 · Wire the packet parser · passed');

    const jobs = [...train.querySelectorAll('.bx-rv-job')];
    expect(jobs.map((j) => flat(j))).toEqual([
      'Linux passed',
      'Browser running',
      'Audit queued',
      'Windows rerun',
      'macOS cancelled with no runner',
      'Smoke failed packet.spec',
    ]);
    expect(jobs.map((j) => j.getAttribute('data-state'))).toEqual([
      'passed',
      'running',
      'queued',
      'rerun',
      'cancelled',
      'failed',
    ]);
    // Only a failed job renders a link to open its run.
    expect(jobs[0]!.querySelector('a')).toBeNull();
    expect(jobs[5]!.querySelector('a')?.getAttribute('href')).toBe('https://example.test/runs/6');
    expect(jobs[5]!.querySelector('a')?.textContent?.trim()).toBe('Smoke');
  });

  it('uses singular rerun for 1, shows 0 reruns when given 0, and translates job states and rerun words from labels', () => {
    expect(
      flat(
        make({ trains: [{ ...detailedTrain, reruns: 0 }] }).el.querySelector('.bx-rv-train-head'),
      ),
    ).toBe('Train 11 running · 0 reruns · expected ~17:05'); // F-033-T32: the '·' separators
    const { el } = make({
      trains: [{ ...detailedTrain, reruns: 1 }],
      labels: {
        rerun: 'riesecuzione',
        reruns: 'riesecuzioni',
        jobs: {
          queued: 'in coda',
          running: 'in corso',
          passed: 'passato',
          failed: 'fallito',
          rerun: 'rieseguito',
          cancelled: 'annullato senza runner',
        },
      },
    });
    const train = el.querySelector('[data-zone="landing"] [data-train-id="t-ci"]')!;
    expect(flat(train.querySelector('.bx-rv-train-head'))).toBe(
      'Train 11 running · 1 riesecuzione · expected ~17:05', // F-033-T32: the '·' separators
    );
    expect([...train.querySelectorAll('.bx-rv-job')].map((j) => flat(j))).toEqual([
      'Linux passato',
      'Browser in corso',
      'Audit in coda',
      'Windows rieseguito',
      'macOS annullato senza runner',
      'Smoke fallito packet.spec',
    ]);
  });
});

// F-033-T18 (for 𖣂 NERV:F-181-T18): a running batch's arrow up to the Landing zone with the host's words.
describe('BxRiver lands with the train (F-033-T18)', () => {
  const landingTrain: RiverTrain = {
    id: 't-land',
    label: 'Train 12',
    state: 'running',
    prs: [{ label: '#7', state: 'running' }],
  };
  const lands = 'lands with the next train';
  const withLands: readonly RiverBatch[] = [
    { ...batch('a2', 'Queue A', 'running'), lands },
    { ...batch('a3', 'Queue A', 'queued', ['a2']), lands },
    batch('b1', 'Queue B', 'running'),
  ];

  it('draws an arrow up to the Landing zone with the words on a running batch only, one line with the full text as the title', () => {
    const { el } = make({ batches: withLands, trains: [landingTrain] });
    const marks = [...el.querySelectorAll('[data-zone="running"] .bx-rv-lands')];
    expect(marks.map((m) => m.getAttribute('data-lands-for'))).toEqual(['a2']);
    const mark = marks[0]!;
    expect(mark.textContent?.replace(/\s+/g, ' ').trim()).toBe(`↑ ${lands}`);
    expect(mark.getAttribute('title')).toBe(lands);
    expect(mark.querySelector('.bx-rv-lands-arrow')?.getAttribute('aria-hidden')).toBe('true');
    // The words sit just above their band, in the band's column.
    expect(mark.nextElementSibling?.getAttribute('data-batch-id')).toBe('a2');
    expect(el.querySelector('[data-zone="queued"] .bx-rv-lands')).toBeNull();
  });

  it('draws no arrow without the field or without a Landing zone', () => {
    expect(make({ batches: withLands }).el.querySelector('.bx-rv-lands')).toBeNull();
    expect(make({ trains: [landingTrain] }).el.querySelector('.bx-rv-lands')).toBeNull();
    const landed = { ...landingTrain, landed: true };
    expect(
      make({ batches: withLands, trains: [landed] }).el.querySelector('.bx-rv-lands'),
    ).toBeNull();
  });
});

// F-033-T19 (found by 𖣂 NERV:F-181-T33 against the approved mock): the past as one compact line per landed train,
// under a head that says older trains are above.
describe('BxRiver past by train (F-033-T19)', () => {
  const landed: readonly RiverTrain[] = [
    {
      id: 'l1',
      label: 'Train #1470 · landed 18:10',
      state: 'passed',
      landed: true,
      day: 'Thu 11 Dec',
      prs: [{ label: '#1468', state: 'passed', merged: true }],
    },
    {
      id: 'l2',
      label: 'Train #1471 · landed 19:40',
      state: 'passed',
      landed: true,
      day: 'Thu 11 Dec',
      prs: [
        { label: '#1469', state: 'passed', merged: true },
        { label: '#1470', state: 'passed', merged: true, title: 'Queue heads' },
      ],
    },
  ];
  const carried: readonly RiverBatch[] = [
    { ...batch('p1', 'Queue A', 'past'), train: 'l2' },
    ...batches.slice(1),
  ];
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

  it('draws each landed train as one bordered row with its label, its PR count and its checks in words; no meter, no PR chips', () => {
    const { el } = make({ batches: carried, trains: landed });
    const past = el.querySelector('[data-zone="past"]')!;
    const rows = [...past.querySelectorAll<HTMLButtonElement>('button.bx-rv-past-row')];
    expect(rows.map((r) => flat(r))).toEqual([
      'Train #1470 · landed 18:10 · 1 PR · checks passed',
      'Train #1471 · landed 19:40 · 2 PRs · checks passed',
    ]);
    expect(rows.map((r) => r.getAttribute('aria-expanded'))).toEqual(['false', 'false']);
    // Its PRs in the row's title.
    expect(rows[1]!.getAttribute('title')).toBe('#1469 passed · #1470 Queue heads passed');
    expect(past.querySelector('bx-meter')).toBeNull();
    expect(past.querySelector('.bx-rv-pr')).toBeNull();
    expect(past.querySelector('[data-batch-id="p1"]')).toBeNull();
    // The day line stays, once per date.
    expect([...past.querySelectorAll('.bx-rv-dayline')].map((l) => flat(l))).toEqual([
      'Thu 11 Dec',
    ]);
  });

  it('opens a row on click: its PR cells and the batches it carried', () => {
    const { fixture, el } = make({ batches: carried, trains: landed });
    const row = el.querySelectorAll<HTMLButtonElement>('button.bx-rv-past-row')[1]!;
    row.click();
    fixture.detectChanges();
    expect(row.getAttribute('aria-expanded')).toBe('true');
    const group = el.querySelector('[data-zone="past"] [data-train-id="l2"]')!;
    expect([...group.querySelectorAll('.bx-rv-pr')].map((c) => flat(c))).toEqual([
      '#1469 · passed',
      '#1470 Queue heads · passed',
    ]);
    expect(ids(group)).toEqual(['p1']);
    row.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-zone="past"] [data-batch-id="p1"]')).toBeNull();
  });

  it("heads the past with an up arrow and the host's words", () => {
    const english = make({ batches: carried, trains: landed }).el;
    const head = english.querySelector('[data-zone="past"] .bx-rv-past-head')!;
    expect(flat(head)).toBe('▲ Past · 2 landed');
    expect(head.querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe('▲');
    const { el } = make({
      batches: carried,
      trains: landed,
      labels: {
        past: 'Past: scroll up for earlier trains',
        pastCount: '{count} arrivati',
        pr: 'PR',
        prs: 'PR',
        trainChecks: 'controlli {state}',
        checks: { passed: 'passati' },
      },
    });
    expect(flat(el.querySelector('.bx-rv-past-head'))).toBe(
      '▲ Past: scroll up for earlier trains · 2 arrivati',
    );
    expect(flat(el.querySelector('button.bx-rv-past-row'))).toBe(
      'Train #1470 · landed 18:10 · 1 PR · controlli passati',
    );
  });

  // F-033-T55 (approved by the owner 2026-12-22).
  it('says on a batch what came back to it, and on the batch left what went on', () => {
    const { el } = make({
      batches,
      returns: [
        {
          kind: 'fix',
          what: '#507',
          mark: '●',
          from: { id: 't1', label: 'Train #512' },
          to: { id: 'b1', label: 'B' },
        },
        {
          kind: 'carry',
          what: 'S-5',
          // B-121: as the approved drawing, a carried step has no mark, so its words have the room.
          mark: '●',
          from: { id: 'b1', label: 'B·2' },
          to: { id: 'b-9', label: 'B·9' },
        },
      ],
    });
    const notes = [...el.querySelectorAll('[data-batch-id="b1"] .bx-bb-return')];
    expect(notes.map(flat)).toEqual(['↩ fixing ● #507', '↩ S-5 carried to B·9']);
    expect(notes.map((n) => n.getAttribute('data-kind'))).toEqual(['fix', 'carry']);
    expect(notes[0]!.querySelectorAll('[aria-hidden="true"]').length).toBe(2);
    // B·9 is not in the river: no line, so the words show.
    expect(notes[1]!.classList.contains('bx-sr-only')).toBe(false);
    expect(el.querySelector('.bx-rv-return')).toBeNull();
  });

  // Owner, 2026-12-22: "if train is project related should have icon too, like landers".
  it("puts a train's project mark before its name, landed or landing, its name for a screen reader", () => {
    const marked = [
      { ...landed[0]!, mark: '◆', project: 'repo-red' },
      {
        ...landed[1]!,
        id: 'l9',
        landed: false,
        label: 'Train #9',
        mark: '●',
        project: 'repo-blue',
      },
    ];
    const { el } = make({ batches: carried, trains: marked });
    const row = el.querySelector('button.bx-rv-past-row')!;
    expect(flat(row)).toBe('◆ repo-red Train #1470 · landed 18:10 · 1 PR · checks passed');
    expect(row.getAttribute('title')).toBe('repo-red · #1468 passed');
    const head = el.querySelector('[data-zone="landing"] .bx-rv-train-open')!;
    expect(flat(head)).toBe('● repo-blue Train #9 passed');
    for (const n of [row, head]) {
      expect(n.querySelector('.bx-sr-only')!.textContent).toMatch(/^repo-/);
      // The mark's own span: a past row starts with its chevron, hidden from a screen reader too (B-096-T02).
      expect(n.querySelector('span[aria-hidden="true"]')!.textContent).toMatch(/^[◆●]$/);
    }
    expect(head.getAttribute('title')).toBe('repo-blue · Train #9');
  });

  // B-096-T02 (changed requirement, owner 2026-12-23: "placing the past above without moving now"): nothing folds the past.
  it('draws the whole past under its head line, with nothing to open it', () => {
    const { fixture, el } = make({ batches: carried, trains: landed });
    const past = el.querySelector('[data-zone="past"]')!;
    const rows = () => [...past.querySelectorAll('.bx-rv-past-row')].map((r) => flat(r));
    const head = past.querySelector('.bx-rv-past-head')!;
    expect(flat(head)).toBe('▲ Past · 2 landed');
    expect(head.querySelector('button')).toBeNull();
    expect(past.firstElementChild).toBe(head);
    expect(rows().length).toBe(2);
    expect(rows()[1]).toBe('Train #1471 · landed 19:40 · 2 PRs · checks passed');
    // A newer train goes under the others; the focus stays on its row.
    const row = past.querySelector<HTMLElement>('button.bx-rv-past-row')!;
    row.focus();
    fixture.componentRef.setInput('trains', [
      ...landed,
      { ...landed[1]!, id: 'l3', label: 'Train #1475 · landed 20:10' },
    ]);
    fixture.detectChanges();
    expect(document.activeElement).toBe(row);
    expect(rows()[2]).toBe('Train #1475 · landed 20:10 · 2 PRs · checks passed');
    fixture.componentRef.setInput('trains', []);
    fixture.componentRef.setInput('batches', batches.slice(1));
    fixture.detectChanges();
    expect(flat(past)).toBe('▲ Past');
  });
});

// F-033-T20 (found by 𖣂 NERV:F-181-T33 against the approved mock): a time axis on the left of the queues.
describe('BxRiver time axis (F-033-T20)', () => {
  const at = (b: RiverBatch, start: number, time: string, day: string): RiverBatch => ({
    ...b,
    start,
    time,
    day,
  });
  const timed: readonly RiverBatch[] = [
    batch('a1', 'Queue A', 'past'),
    { ...batch('a2', 'Queue A', 'running'), day: 'Thu 11 Dec' },
    { ...batch('b1', 'Queue B', 'running'), day: 'Thu 11 Dec' },
    at(batch('a3', 'Queue A', 'queued', ['a2']), 3000, '07:30', 'Fri 12 Dec'),
    at(batch('b2', 'Queue B', 'future', ['b1']), 3000, '07:30', 'Fri 12 Dec'),
    at(batch('b3', 'Queue B', 'queued'), 2000, '01:00', 'Fri 12 Dec'),
  ];
  const rowIds = (row: Element) => ids(row);
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

  it('with a start on every queued and future band, sits them at their times beside a rail, the running bands first at the now time', () => {
    const { el } = make({ batches: timed, nowTime: '22:30' });
    expect(el.querySelector('.bx-rv')?.hasAttribute('data-rail')).toBe(true);
    const running = el.querySelector('[data-zone="running"]')!;
    const rows = [...running.querySelectorAll(':scope > .bx-rv-cols')];
    expect(rows.map(rowIds)).toEqual([['a2', 'b1'], ['b3'], ['a3', 'b2']]);
    expect(rows.map((r) => flat(r.querySelector('.bx-rv-rail')))).toEqual([
      '22:30',
      '01:00',
      '07:30',
    ]);
    // No queued zone: the bands sit at their times; the running label gives way to the rail.
    const order = [...el.querySelectorAll('[data-zone], .bx-rv-now')].map(
      (n) => n.getAttribute('data-zone') ?? 'now',
    );
    expect(order).toEqual(['past', 'now', 'running', 'future']);
    expect(running.querySelector('.bx-rv-zone-label')).toBeNull();
    // Each band stays in its queue's column.
    expect(ids(rows[1]!.querySelectorAll('.bx-rv-col')[1]!)).toEqual(['b3']);
    expect(ids(rows[1]!.querySelectorAll('.bx-rv-col')[0]!)).toEqual([]);
  });

  it('draws a day line with its calendar icon across the queues where the day changes', () => {
    const { el } = make({ batches: timed, nowTime: '22:30' });
    const running = el.querySelector('[data-zone="running"]')!;
    const lines = [...running.querySelectorAll('.bx-rv-axisday')];
    expect(lines.map((l) => flat(l))).toEqual(['Fri 12 Dec']);
    expect(lines[0]!.querySelector('bx-icon svg')?.getAttribute('aria-hidden')).toBe('true');
    const sequence = [
      ...running.querySelectorAll(':scope > .bx-rv-axisday, :scope > .bx-rv-cols'),
    ].map((n) =>
      n.classList.contains('bx-rv-axisday') ? flat(n) : flat(n.querySelector('.bx-rv-rail')),
    );
    expect(sequence).toEqual(['22:30', 'Fri 12 Dec', '01:00', '07:30']);
  });

  it('keeps the zones in order when some band has no start, with the earliest start of each zone on the rail', () => {
    const some = timed.map((b) =>
      b.id === 'b2' ? { ...b, start: undefined, time: undefined } : b,
    );
    const { el } = make({ batches: some });
    const order = [...el.querySelectorAll('[data-zone]')].map((n) => n.getAttribute('data-zone'));
    expect(order).toEqual(['past', 'running', 'queued', 'future']);
    expect(ids(el.querySelector('[data-zone="queued"]')!)).toEqual(['a3', 'b3']);
    expect(flat(el.querySelector('[data-zone="queued"] .bx-rv-rail'))).toBe('01:00');
    expect(el.querySelector('[data-zone="future"] .bx-rv-rail')).toBeNull();
    // No now time given: the running row's rail cell is empty.
    expect(flat(el.querySelector('[data-zone="running"] .bx-rv-rail'))).toBeFalsy();
  });

  it('draws no rail when no band has a start', () => {
    const { el } = make({ nowTime: '22:30' });
    expect(el.querySelector('.bx-rv')?.hasAttribute('data-rail')).toBe(false);
    expect(el.querySelector('.bx-rv-rail')).toBeNull();
    expect(el.querySelector('.bx-rv-axisday')).toBeNull();
  });
});

// F-033-T21 (found by 𖣂 NERV:F-181-T33 against the approved mock): the queue head as one line under the now line.
describe('BxRiver queue heads as the mock (F-033-T21)', () => {
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

  it('draws the runner muted beside the name, and a ⋯ menu that emits the queue and a point', () => {
    const { fixture, el } = make({
      queues: [{ name: 'Queue A', meta: 'claude' }, 'Queue B'],
      queueMenus: true,
    });
    const heads = [...el.querySelectorAll('.bx-rv-head')];
    expect(flat(heads[0]!.querySelector('.bx-rv-head-meta'))).toBe('claude');
    // F-033-T31 (deliberate change, owner 2026-12-14): no Stack on the heads.
    expect(heads.map((h) => flat(h))).toEqual(['Queue A claude ⋯', 'Queue B ⋯']);
    const menus: { id: string; x: number; y: number }[] = [];
    fixture.componentInstance.queueMenu.subscribe((m) => menus.push(m));
    const more = heads[0]!.querySelector<HTMLButtonElement>('button.bx-rv-more')!;
    expect(more.getAttribute('aria-label')).toBe('More for Queue A');
    more.click();
    expect(menus.map((m) => m.id)).toEqual(['Queue A']);
    expect(typeof menus[0]!.x).toBe('number');
    // No ⋯ unless the host asks for it.
    expect(make().el.querySelector('.bx-rv-more')).toBeNull();
  });

  it('puts the queue heads under the now line, above the running bands', () => {
    const { el } = make();
    const order = [...el.querySelectorAll('.bx-rv-now, .bx-rv-head, [data-zone="running"]')].map(
      (n) => (n.classList.contains('bx-rv-head') ? 'head' : (n.getAttribute('data-zone') ?? 'now')),
    );
    expect(order).toEqual(['now', 'head', 'head', 'running']);
  });

  it("leaves each band's queue to its column head, and passes the time and the note", () => {
    const { el } = make({
      batches: batches.map((b) =>
        b.id === 'a2' ? { ...b, time: '21:30', note: 'F-181-T13 now' } : b,
      ),
    });
    expect(el.querySelector('bx-batch-band .bx-bb-queue')).toBeNull();
    const a2 = el.querySelector('bx-batch-band[data-batch-id="a2"]')!;
    expect(a2.querySelector('button')?.getAttribute('aria-label')).toBe(
      'A2, running, 21:30, 2/10 done, 8 h left, Queue A',
    );
    expect(flat(a2.querySelector('.bx-bb-note'))).toBe('F-181-T13 now');
  });
});

// F-033-T44 (asked by 𖣂 NERV:B-441-T06): each queue's state on its head, in the host's words; the whole of it a tap away.
describe('BxRiver queue status (F-033-T44)', () => {
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();
  const stuck = {
    name: 'Queue B',
    meta: 'antigravity',
    status: {
      text: 'stuck since 12:54',
      tone: 'stuck',
      detail: 'Alpha has 21 open PRs (limit 20) · starts once they fall under it',
    },
  };
  const queues = [
    { name: 'Queue A', meta: 'claude', status: { text: 'working', tone: 'ok' } },
    stuck,
    { name: 'Queue C', status: { text: 'waiting since 13:40', tone: 'waiting' } },
    'Queue D',
  ];

  it('gives a queue that needs the owner its own mark, on its head and on a phone on its tab', () => {
    const owner = { name: 'Queue E', status: { text: 'needs you since 10:08', tone: 'owner' } };
    const { fixture, el } = make({ queues: [stuck, owner] });
    const marks = (all: string) =>
      [...el.querySelectorAll(`${all} bx-icon`)].map((n) =>
        n.querySelector('path')?.getAttribute('d'),
      );
    const want = [iconPaths('warning')![0], iconPaths('owner-check')![0]];
    expect(marks('.bx-rv-head .bx-rv-status')).toEqual(want);
    const river = fixture.componentInstance as unknown as { width: { set(w: number): void } };
    river.width.set(390);
    fixture.detectChanges();
    expect(marks('[role="tab"]')).toEqual(want);
  });

  it('draws a mark and the words on each head that has a status, and none on the others', () => {
    const { el } = make({ queues, queueMenus: true });
    const heads = [...el.querySelectorAll('.bx-rv-head')];
    const status = heads.map((h) => h.querySelector('button.bx-rv-status'));
    expect(status.map(flat)).toEqual([
      'working',
      'stuck since 12:54',
      'waiting since 13:40',
      undefined,
    ]);
    expect(status.map((s) => s?.getAttribute('data-tone'))).toEqual([
      'ok',
      'stuck',
      'waiting',
      undefined,
    ]);
    const paths = (n: Element | null | undefined) =>
      [...(n?.querySelectorAll('bx-icon path') ?? [])].map((p) => p.getAttribute('d'));
    expect(paths(status[0])).toEqual(iconPaths('dot'));
    expect(paths(status[1])).toEqual(iconPaths('warning'));
    expect(paths(status[2])).toEqual(iconPaths('clock'));
    // The name says whose status it is, and keeps the words seen.
    expect(status[1]!.getAttribute('aria-label')).toBe('Queue B: stuck since 12:54');
    // The head's tooltip has everything the head may cut.
    expect(heads[1]!.getAttribute('title')).toBe(
      'Queue B · antigravity · stuck since 12:54 · Alpha has 21 open PRs (limit 20) · starts once they fall under it',
    );
    expect(heads[3]!.getAttribute('title')).toBe('Queue D');
  });

  it('opens the runner, the words and the detail in full from the status, and Escape closes it', () => {
    const { fixture, el } = make({ queues });
    const head = [...el.querySelectorAll('.bx-rv-head')][1]!;
    const button = head.querySelector<HTMLButtonElement>('button.bx-rv-status')!;
    const panel =
      document.getElementById(button.getAttribute('aria-controls')!) ??
      head.querySelector('bx-popover')!;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect((panel as HTMLElement).hidden).toBe(true);
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect((panel as HTMLElement).hidden).toBe(false);
    expect(panel.getAttribute('aria-label')).toBe('Queue B');
    expect([...panel.querySelectorAll('p')].map(flat)).toEqual([
      'Queue B · antigravity',
      'stuck since 12:54',
      'Alpha has 21 open PRs (limit 20) · starts once they fall under it',
    ]);
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it("shows the chosen queue's status under the queue tabs on a phone", () => {
    const { fixture, el } = make({ queues });
    const river = fixture.componentInstance as unknown as { width: { set(w: number): void } };
    river.width.set(390);
    fixture.detectChanges();
    expect([...el.querySelectorAll('.bx-rv-status')].map(flat)).toEqual(['working']);
    // Each queue's tab has its mark, and its words for a screen reader and in the tooltip.
    const tabs = [...el.querySelectorAll('[role="tab"]')];
    expect(tabs.map(flat)).toEqual([
      'Queue A working',
      'Queue B stuck since 12:54',
      'Queue C waiting since 13:40',
      'Queue D',
    ]);
    expect(tabs.map((t) => t.querySelector('bx-icon path')?.getAttribute('d'))).toEqual([
      iconPaths('dot')![0],
      iconPaths('warning')![0],
      iconPaths('clock')![0],
      undefined,
    ]);
    expect(tabs[1]!.getAttribute('title')).toBe('Queue B stuck since 12:54');
    (fixture.componentInstance as unknown as { tab: { set(q: string): void } }).tab.set('Queue B');
    fixture.detectChanges();
    expect([...el.querySelectorAll('.bx-rv-status')].map(flat)).toEqual(['stuck since 12:54']);
  });
});

// F-033-T22 (found by 𖣂 NERV:F-181-T33 against the approved mock): the pool's flow rows and a Flow | List switch.
describe('BxRiver pool flow (F-033-T22)', () => {
  const step = (id: string, extra: Partial<RiverPoolStep> = {}): RiverPoolStep => ({
    id,
    title: `Title ${id}`,
    projectMark: '𖣂',
    meta: '1 h',
    ...extra,
  });
  const pool: readonly RiverPoolGroup[] = [
    {
      id: 'g1',
      label: '~03:30',
      steps: [step('S-1'), step('S-2', { owner: true, meta: 'your check' }), step('S-3')],
    },
    { id: 'g2', label: '~10:00', day: 'Sat 13 Dec', steps: [step('S-4')] },
    { id: 'g3', label: 'next week', count: 21, hours: 40 },
  ];
  const milestones = [{ id: 'm1', label: '~18 Dec · area complete', group: 'g3' }];
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

  it('heads the pool with its words and a Flow | List switch; the list by default, Flow emits the change', () => {
    const { fixture, el } = make({ pool });
    const head = el.querySelector('.bx-rv-pool-head')!;
    expect(flat(head.querySelector('.bx-rv-pool-title'))).toBe('Not in a batch yet');
    const views = [...head.querySelectorAll<HTMLButtonElement>('.bx-rv-views button')];
    expect(views.map((b) => [flat(b), b.getAttribute('aria-pressed')])).toEqual([
      ['Flow', 'false'],
      ['List', 'true'],
    ]);
    expect(el.querySelector('.bx-rv-pool')).not.toBeNull();
    expect(el.querySelector('.bx-rv-flow')).toBeNull();
    const seen: string[] = [];
    fixture.componentInstance.poolView.subscribe((v) => seen.push(v));
    views[0]!.click();
    fixture.detectChanges();
    expect(seen).toEqual(['flow']);
    expect(el.querySelector('.bx-rv-flow')?.getAttribute('aria-label')).toBe('Not in a batch yet');
    expect(el.querySelector('.bx-rv-pool')).toBeNull();
  });

  it('draws each group as one row: its label left with a ring, then its chips; owner chips outlined; day lines between', () => {
    const { el } = make({ pool, milestones, poolView: 'flow' });
    const rows = [...el.querySelectorAll('.bx-rv-flow-row[data-pool-group]')];
    expect(rows.map((r) => flat(r.querySelector('.bx-rv-flow-label')))).toEqual([
      '~03:30 ▾',
      '~10:00 ▾',
      'next week ▸',
    ]);
    expect(rows[0]!.querySelector('.bx-rv-flow-ring')).not.toBeNull();
    const chips = [...rows[0]!.querySelectorAll('.bx-rv-chip')];
    expect(chips.map((c) => c.getAttribute('data-pool-step'))).toEqual(['S-1', 'S-2', 'S-3']);
    expect(chips[1]!.hasAttribute('data-owner')).toBe(true);
    expect(chips[0]!.hasAttribute('data-owner')).toBe(false);
    // The title stays in the chip's name, out of sight.
    expect(chips[0]!.querySelector('.bx-rv-chip-title')?.classList.contains('bx-sr-only')).toBe(
      true,
    );
    expect([...el.querySelectorAll('.bx-rv-flow-day')].map((d) => flat(d))).toEqual(['Sat 13 Dec']);
  });

  it('shows at most the host-set number of chips in a row and a "+ N more" chip that opens it', () => {
    const { fixture, el } = make({ pool, poolView: 'flow', poolRowLimit: 2 });
    const row = el.querySelector('[data-pool-group="g1"]')!;
    expect(row.querySelectorAll('.bx-rv-chip').length).toBe(2);
    const more = row.querySelector<HTMLButtonElement>('[data-pool-more="g1"]')!;
    expect(flat(more)).toBe('+ 1 more ▸');
    more.click();
    fixture.detectChanges();
    expect(row.querySelectorAll('.bx-rv-chip').length).toBe(3);
    expect(row.querySelector('[data-pool-more]')).toBeNull();
  });

  it('folds a group to a bordered "N steps · about H h · click to open" that opens it, and draws milestones as ◆ chips', () => {
    const { fixture, el } = make({ pool, milestones, poolView: 'flow' });
    const expand: string[] = [];
    fixture.componentInstance.groupExpand.subscribe((id) => expand.push(id));
    const fold = el.querySelector<HTMLButtonElement>(
      'button.bx-rv-flow-fold[data-pool-fold="g3"]',
    )!;
    expect(flat(fold)).toBe('21 steps · about 40 h · click to open');
    expect(fold.getAttribute('aria-expanded')).toBe('false');
    const chip = el.querySelector('.bx-rv-mschip')!;
    expect(flat(chip)).toBe('Milestone: ~18 Dec · area complete');
    expect(chip.querySelector('.bx-sr-only')?.textContent).toBe('Milestone:');
    fold.click();
    fixture.detectChanges();
    expect(expand).toEqual(['g3']);
    expect(
      el.querySelector('[data-pool-group="g3"] .bx-rv-flow-label')?.getAttribute('aria-expanded'),
    ).toBe('true');
  });

  it('closes the pool with Blocked and Parked on one line', () => {
    const { el } = make({
      pool,
      poolView: 'flow',
      blockers: [{ id: 'S-9', text: 'waits for a date' }],
      parked: [{ id: 'S-8', text: 'parked' }],
    });
    const closing = el.querySelector('.bx-rv-closing')!;
    expect(
      [...closing.children].map(
        (c) => c.classList.contains('bx-rv-blocked') || c.classList.contains('bx-rv-parked'),
      ),
    ).toEqual([true, true]);
  });
});

// F-033-T31 (owner 2026-12-14 on NERV's River: "in river stack expands all the cards in the column. remove col stack,
// add button each card. stack all is ok."): no Stack on the queue heads; each band has its own toggle.
describe('BxRiver Stack per band (F-033-T31)', () => {
  it('draws no Stack on the queue heads and one toggle per band, which emits its batch id', () => {
    const carded = batches.map((b) => ({
      ...b,
      steps: [
        { id: `${b.id}-s`, state: 'todo' as const, card: { id: `${b.id}-s`, title: 'Step' } },
      ],
    }));
    const { fixture, el } = make({ batches: carded, stacked: ['b1'] });
    expect(el.querySelectorAll('.bx-rv-head button.bx-rv-stack').length).toBe(0);
    const toggles = [
      ...el.querySelectorAll<HTMLButtonElement>('bx-batch-band .bx-bb-stack-toggle'),
    ];
    const ids = toggles.map((t) => t.closest('bx-batch-band')!.getAttribute('data-batch-id'));
    expect(ids).toContain('b1');
    const b1 = toggles[ids.indexOf('b1')]!;
    expect(b1.getAttribute('aria-pressed')).toBe('true');
    expect(b1.getAttribute('aria-label')).toBe('Stack B1');
    expect(toggles[ids.indexOf('a2')]!.getAttribute('aria-pressed')).toBe('false');
    const toggled: string[] = [];
    fixture.componentInstance.stackToggle.subscribe((q) => toggled.push(q));
    toggles[ids.indexOf('a2')]!.click();
    expect(toggled).toEqual(['a2']);
  });
});

// B-061 (owner 2026-12-14 on NERV's River, "now is doubled"): with no running band, the now time and the first later
// band's start at the same time drew two labels on the rail, one over the other.
describe('BxRiver time rail, now beside a start at the same time (B-061)', () => {
  it('draws one label when they coincide', () => {
    const queued = (id: string, q: string, at: number, time: string): RiverBatch => ({
      ...batch(id, q, 'queued'),
      start: at,
      time,
    });
    const { el } = make({
      batches: [
        queued('a1', 'Queue A', Date.UTC(2026, 11, 14, 18, 11), '18:11'),
        queued('a2', 'Queue A', Date.UTC(2026, 11, 14, 23, 15), '23:15'),
      ],
      nowTime: '18:11',
    });
    const rail = [...el.querySelectorAll('.bx-rv-rail')].map((r) => r.textContent?.trim());
    expect(rail.filter((t) => t === '18:11').length).toBe(1);
    expect(rail).toContain('23:15');
  });

  it('keeps both labels when a running band is on another day than the next start', () => {
    const at = (
      id: string,
      zone: RiverBatch['zone'],
      start: number,
      time: string,
      day: string,
    ): RiverBatch => ({
      ...batch(id, 'Queue A', zone),
      start,
      time,
      day,
    });
    const { el } = make({
      batches: [
        at('a1', 'running', Date.UTC(2026, 11, 14, 17), '17:00', 'Mon 14'),
        at('a2', 'queued', Date.UTC(2026, 11, 15, 18, 11), '18:11', 'Tue 15'),
      ],
      nowTime: '18:11',
    });
    const rail = [...el.querySelectorAll('.bx-rv-rail')].map((r) => r.textContent?.trim());
    expect(rail.filter((t) => t === '18:11').length).toBe(2);
  });
});

// F-033-T41 (for 𖣂 NERV:B-451, owner 2026-12-18: "now should be now, what we have now on the table, working or
// stuck. the following are just not now"): with the host's `next` words, the running zone holds only the running
// bands; every timed band after them sits under a Next heading, with the same rail times and day lines.
describe('BxRiver Next band (F-033-T41)', () => {
  const at = (b: RiverBatch, start: number, time: string, day: string): RiverBatch => ({
    ...b,
    start,
    time,
    day,
  });
  const timed: readonly RiverBatch[] = [
    batch('a1', 'Queue A', 'past'),
    { ...batch('a2', 'Queue A', 'running'), day: 'Thu 11 Dec' },
    { ...batch('b1', 'Queue B', 'running'), day: 'Thu 11 Dec' },
    at(batch('b3', 'Queue B', 'queued'), 2000, '01:00', 'Fri 12 Dec'),
    at(batch('a3', 'Queue A', 'queued', ['a2']), 3000, '07:30', 'Fri 12 Dec'),
    at(batch('b2', 'Queue B', 'future', ['b1']), 3000, '07:30', 'Fri 12 Dec'),
  ];
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

  it('keeps only the running bands under the now line and the rest under the Next heading', () => {
    const { el } = make({ batches: timed, nowTime: '22:30', next: 'Next' });
    const running = el.querySelector('[data-zone="running"]')!;
    expect(ids(running)).toEqual(['a2', 'b1']);
    const next = el.querySelector('[data-zone="queued"]')!;
    expect(next.getAttribute('aria-label')).toBe('Next');
    expect(flat(next.querySelector('.bx-rv-next'))).toBe('Next');
    const rows = [...next.querySelectorAll(':scope > .bx-rv-cols')];
    expect(rows.map((r) => ids(r))).toEqual([['b3'], ['a3', 'b2']]);
    expect(rows.map((r) => flat(r.querySelector('.bx-rv-rail')))).toEqual(['01:00', '07:30']);
    expect([...next.querySelectorAll('.bx-rv-axisday')].map((l) => flat(l))).toEqual([
      'Fri 12 Dec',
    ]);
    const order = [...el.querySelectorAll('[data-zone], .bx-rv-now')].map(
      (n) => n.getAttribute('data-zone') ?? 'now',
    );
    expect(order).toEqual(['past', 'now', 'running', 'queued', 'future']);
  });

  it('takes the heading words from the host', () => {
    const { el } = make({ batches: timed, nowTime: '22:30', next: 'Prossimi' });
    const next = el.querySelector('[data-zone="queued"]')!;
    expect(next.getAttribute('aria-label')).toBe('Prossimi');
    expect(flat(next.querySelector('.bx-rv-next'))).toBe('Prossimi');
  });

  it('without the words draws one flow as before', () => {
    const { el } = make({ batches: timed, nowTime: '22:30' });
    expect(el.querySelector('[data-zone="queued"]')).toBeNull();
    expect(el.querySelector('.bx-rv-next')).toBeNull();
    expect(ids(el.querySelector('[data-zone="running"]')!)).toEqual(['a2', 'b1', 'b3', 'a3', 'b2']);
  });
});

// F-033-T36 (for 𖣂 NERV:F-181-T46, NERV's Landing PR chips against mock2-1440.png): a state icon first, the project
// icon, the PR as a plain link opening a new tab, its title, then a middle dot and the state word; a running PR with job
// counts says its checks done of total.
describe('BxRiver PR cell as the mock (F-033-T36)', () => {
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();
  const paths = (n: Element | null | undefined) =>
    [...(n?.querySelectorAll('path') ?? [])].map((p) => p.getAttribute('d'));
  const mockTrain: RiverTrain = {
    id: 't-mock',
    label: 'Train #1478',
    state: 'running',
    prs: [
      {
        projectMark: '𖣂',
        label: '#1473',
        title: 'Queue B batch 6',
        state: 'passed',
        href: 'https://example.test/pr/1473',
      },
      {
        projectMark: '𖣂',
        label: '#1476',
        title: 'Records',
        state: 'running',
        checksDone: 4,
        checksTotal: 6,
      },
      { projectMark: '𖣂', label: '#1477', title: 'Queue A batch 13', state: 'waiting' },
      { label: '#1479', state: 'running' },
      { label: '#1480', state: 'failed' },
    ],
  };

  it('starts each cell with its state icon, then the project icon, the link, the title, a middle dot and the state word', () => {
    const { el } = make({ trains: [mockTrain] });
    const cells = [...el.querySelectorAll('[data-zone="landing"] .bx-rv-pr')];
    expect(cells.map((c) => flat(c))).toEqual([
      '𖣂 #1473 opens in a new tab Queue B batch 6 · passed',
      '𖣂 #1476 Records · checks 4 of 6',
      '𖣂 #1477 Queue A batch 13 · waiting',
      '#1479 · running',
      '#1480 · failed',
    ]);
    const icons = cells.map((c) => c.firstElementChild);
    expect(icons.every((i) => i?.matches('bx-icon.bx-rv-pr-state'))).toBe(true);
    // Each state its own shape, so a failed PR is never told by colour alone.
    expect(icons.map((i) => paths(i))).toEqual([
      iconPaths('check'),
      iconPaths('circle'),
      iconPaths('clock'),
      iconPaths('circle'),
      iconPaths('error'),
    ]);
    expect(icons[0]!.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    // The middle dot is decoration; the state word stays in words.
    expect(cells[0]!.querySelector('.bx-rv-pr-sep')?.getAttribute('aria-hidden')).toBe('true');
    const link = cells[0]!.querySelector('a')!;
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener');
  });

  it("takes the checks count's words from labels, in Italian too", () => {
    const { el } = make({
      trains: [mockTrain],
      labels: {
        checksOf: 'controlli {done} di {total}',
        checks: {
          passed: 'superati',
          waiting: 'in attesa',
          running: 'in corso',
          failed: 'falliti',
        },
        newTab: 'si apre in una nuova scheda',
      },
    });
    const cells = [...el.querySelectorAll('[data-zone="landing"] .bx-rv-pr')];
    expect(cells.map((c) => flat(c))).toEqual([
      '𖣂 #1473 si apre in una nuova scheda Queue B batch 6 · superati',
      '𖣂 #1476 Records · controlli 4 di 6',
      '𖣂 #1477 Queue A batch 13 · in attesa',
      '#1479 · in corso',
      '#1480 · falliti',
    ]);
    expect(cells[1]!.getAttribute('title')).toBe('#1476 · Records · controlli 4 di 6');
  });
});

@Component({
  imports: [BxRiver],
  template: `
    <bx-river
      [queues]="['Queue A']"
      [batches]="batches"
      [pool]="[{ id: 'g', label: 'Later', steps: [{ id: 'S-1', title: 'Sort the shelf' }] }]"
      nowLabel="now"
      [whatIf]="whatIf()"
      whatIfView="split"
    >
      @if (shown()) {
        <p bx-river-landing>board</p>
      }
    </bx-river>
  `,
})
class LandingSlotHost {
  readonly batches = [batch('r', 'Queue A', 'running'), batch('f', 'Queue A', 'future')];
  readonly shown = signal(true);
  readonly whatIf = signal<RiverWhatIf | null>(null);
}

// F-033-T49 (for 𖣂 NERV:F-238-T04): a host's landing board between the past and the now line (owner 2026-12-22).
describe('BxRiver landing slot (F-033-T49)', () => {
  it('places the content above the now line, in no zone of its own', () => {
    const f = TestBed.createComponent(LandingSlotHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const slot = el.querySelector('[bx-river-landing]')!;
    const follows = (a: Element, b: Element) =>
      !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(el.querySelector('[data-zone="past"]')!, slot)).toBe(true);
    expect(follows(slot, el.querySelector('.bx-rv-now')!)).toBe(true);
    // A screen reader does not hear it as part of the past or the future.
    expect(slot.closest('[data-zone]')).toBeNull();
  });

  it('draws the board once in the what-if side by side, on the what-if side', () => {
    const f = TestBed.createComponent(LandingSlotHost);
    const { batches } = f.componentInstance;
    f.componentInstance.whatIf.set({ summary: '+1', baseline: { queues: ['Queue A'], batches } });
    f.detectChanges();
    const boards = (f.nativeElement as HTMLElement).querySelectorAll('[bx-river-landing]');
    expect([...boards].map((b) => b.closest('[data-side]')?.getAttribute('data-side'))).toEqual([
      'whatif',
    ]);
  });

  it('draws nothing while the slot is empty', () => {
    const f = TestBed.createComponent(LandingSlotHost);
    f.componentInstance.shown.set(false);
    f.detectChanges();
    const slot = (f.nativeElement as HTMLElement).querySelector('.bx-rv-landing-slot')!;
    expect(slot.matches(':empty')).toBe(true);
    expect(getComputedStyle(slot).display).toBe('none');
  });
});

// B-106-T05: with the lines off, a picked card whose line has no room even at the closer distance says what it waits on.
describe('BxRiver words on a picked card with no room for its line (B-106-T05)', () => {
  const said = (el: HTMLElement) =>
    [...el.querySelectorAll('bx-batch-band')].flatMap((b) =>
      /waits on [AB]\d/.test(b.textContent!.replace(/\s+/g, ' '))
        ? [`${b.getAttribute('data-batch-id')} ${/waits on\s+([AB]\d)/.exec(b.textContent!)![1]}`]
        : [],
    );
  const lines = (el: HTMLElement) => el.querySelectorAll('[data-line="a2->b1"]').length;

  it('names the batch it waits on in a full gap, and the words go with the pick', () => {
    laidOut(
      () => {
        const { fixture, el } = make({ allLines: false });
        const pick = (id: string | null) => {
          fixture.componentRef.setInput('selected', id);
          fixture.detectChanges();
        };
        expect(said(el)).toEqual([]);
        pick('b1');
        expect(lines(el)).toBe(0);
        expect(said(el)).toEqual(['b1 A2']);
        // The batch waited for is not the one that waits: nothing is said on either card.
        pick('a2');
        expect(said(el)).toEqual([]);
        pick('b1');
        pick(null);
        expect(said(el)).toEqual([]);
      },
      undefined,
      8,
    );
  });

  it('says nothing where the line has room, nor for a host that says it itself', () => {
    laidOut(() => {
      const { el } = make({ allLines: false, selected: 'b1' });
      expect(lines(el)).toBeGreaterThan(0);
      expect(said(el)).toEqual([]);
    });
    laidOut(
      () => expect(said(make({ selected: 'b1', waitsWords: false }).el)).toEqual([]),
      undefined,
      8,
    );
  });
});

// F-074-T01 (for 𖣂 NERV:F-178-T12): a pool chip's owner mark by kind: 🧑‍🔧 to do, 🤔 to decide, 🧑 for `true`.
describe('BxRiver pool owner kinds (F-074-T01)', () => {
  const kindPool: readonly RiverPoolGroup[] = [
    {
      id: 'g1',
      label: '~22:00 today',
      steps: [
        { id: 'S-1', title: 'Flash the relay', owner: 'do' },
        { id: 'S-2', title: 'Pick a name', owner: 'decide' },
        { id: 'S-3', title: 'Check the colours', owner: true },
        { id: 'S-4', title: 'Write the guide' },
      ],
    },
  ];
  const marks = (el: HTMLElement) =>
    [...el.querySelectorAll('.bx-rv-chip')].map((c) => ({
      mark: c.querySelector('.bx-rv-chip-owner')?.textContent?.trim() ?? null,
      words: c.querySelector('.bx-sr-only')?.textContent?.trim() ?? null,
      owner: c.hasAttribute('data-owner'),
    }));

  it('draws the face of the kind with its words for screen readers; true keeps 🧑 and "yours"', () => {
    const { el } = make({ pool: kindPool });
    expect(marks(el)).toEqual([
      { mark: '🧑‍🔧', words: 'yours to do', owner: true },
      { mark: '🤔', words: 'yours to decide', owner: true },
      { mark: '🧑', words: 'yours', owner: true },
      { mark: null, words: null, owner: false },
    ]);
  });

  it('takes the words of the kinds in Italian through its labels input', () => {
    const { el } = make({
      pool: kindPool,
      labels: { owner: 'tuo', ownerDo: 'tuo da fare', ownerDecide: 'tuo da decidere' },
    });
    expect(marks(el).map((m) => m.words)).toEqual(['tuo da fare', 'tuo da decidere', 'tuo', null]);
  });
});
