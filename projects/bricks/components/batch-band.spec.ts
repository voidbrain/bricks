import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { iconPaths } from '@voidbrain/bricks/foundations';
import { BATCH_BAND_STATUSES, BxBatchBand, type BatchBandItem } from './batch-band';

// F-033-T01: one batch as a band, and zoomed out as a strip of genes (NERV docs/design/batch-river.md, layout A).
const batch: BatchBandItem = {
  id: 'q1-7',
  label: 'Q1·7',
  queue: 'Queue 1',
  done: 6,
  total: 10,
  hoursLeft: 9.5,
  status: 'running',
  steps: [
    { id: 'S-1', area: { area: 'core', colorSlot: 'series-blue', pattern: 'solid' } },
    {
      id: 'S-2',
      area: { area: 'web', colorSlot: 'series-green', pattern: 'stripe' },
      category: { area: 'docs', colorSlot: 'info', pattern: 'solid' },
    },
    { id: 'S-3', waiting: true },
  ],
};

function make(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(BxBatchBand);
  fixture.componentRef.setInput('batch', batch);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}
const button = (el: HTMLElement) => el.querySelector('button') as HTMLButtonElement;

describe('BxBatchBand', () => {
  // F-033-T57: the head cuts a long label with an ellipsis (e2e/batch-band-label.spec.ts); the tooltip has it whole.
  it('cuts a long label with an ellipsis and keeps it whole in its tooltip and its name, in both zooms', () => {
    const label = 'Night maintenance of the shared shelves 1·1';
    for (const genes of [false, true]) {
      const { el } = make({ batch: { ...batch, label }, genes });
      expect(getComputedStyle(el.querySelector('.bx-bb-label')!).textOverflow).toBe('ellipsis');
      expect(button(el).getAttribute('title')).toContain(label);
      expect(button(el).getAttribute('aria-label')).toContain(label);
    }
  });

  it('lists its four statuses', () => {
    expect(BATCH_BAND_STATUSES).toEqual(['running', 'waiting', 'done', 'blocked']);
  });

  it('shows the queue, the label, steps done of total, hours left and the status as a word', () => {
    const { el } = make({});
    const text = button(el).textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('Q1·7');
    expect(text).toContain('Queue 1');
    expect(text).toContain('6/10 done');
    expect(text).toContain('9.5 h left');
    expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe('running');
    expect(el.querySelector('bx-badge')?.getAttribute('data-tone')).toBe('accent');
    expect(el.getAttribute('data-status')).toBe('running');
    expect(button(el).getAttribute('aria-label')).toBe(
      'Q1·7, Queue 1, running, 6/10 done, 9.5 h left',
    );
  });

  // F-033-T28 (found by 𖣂 NERV:F-181-T31): a finished batch has nothing left, so its band says no hours left.
  it('leaves hours left out of a done batch, in its words and its name', () => {
    const { el } = make({ batch: { ...batch, status: 'done', done: 10, hoursLeft: 0 } });
    expect(button(el).textContent).toContain('10/10 done');
    expect(button(el).textContent).not.toContain('h left');
    expect(button(el).getAttribute('aria-label')).toBe('Q1·7, Queue 1, done, 10/10 done');
  });

  it('draws progress as a decorative meter of steps done', () => {
    const { el } = make({});
    const meter = el.querySelector('bx-meter')!;
    expect(meter.getAttribute('aria-hidden')).toBe('true');
    expect(meter.getAttribute('aria-valuenow')).toBe('6');
    expect(meter.getAttribute('aria-valuemax')).toBe('10');
  });

  it('takes its words as inputs (Italian)', () => {
    const { el } = make({
      statusLabels: { running: 'in corso' },
      doneLabel: 'fatti',
      hoursLeftLabel: 'h rimaste',
    });
    expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe('in corso');
    expect(button(el).getAttribute('aria-label')).toBe(
      'Q1·7, Queue 1, in corso, 6/10 fatti, 9.5 h rimaste',
    );
  });

  it('marks each status with a tone and a word, never colour alone', () => {
    for (const [status, tone] of [
      ['waiting', 'warn'],
      ['done', 'ok'],
      ['blocked', 'danger'],
    ] as const) {
      const { el } = make({ batch: { ...batch, status } });
      expect(el.getAttribute('data-status')).toBe(status);
      expect(el.querySelector('bx-badge')?.getAttribute('data-tone')).toBe(tone);
      expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe(status);
    }
  });

  it('emits the batch on a click (a native button, so Enter does the same)', () => {
    const { fixture, el } = make({});
    const seen: BatchBandItem[] = [];
    fixture.componentInstance.open.subscribe((b) => seen.push(b));
    button(el).click();
    expect(seen).toEqual([batch]);
    expect(button(el).getAttribute('type')).toBe('button');
  });

  it('zoomed out, shows one cell per step coloured by area, the waiting cell hatched', () => {
    const { el } = make({ genes: true });
    expect(el.querySelector('bx-meter')).toBeNull();
    const cells = [...el.querySelectorAll<HTMLElement>('.bx-bb-cell')];
    expect(cells.length).toBe(3);
    expect(cells[0]!.style.getPropertyValue('--bx-bb-cell-bg')).toBe('var(--bx-series-blue)');
    expect(cells[1]!.style.getPropertyValue('--bx-bb-cell-bg')).toBe('var(--bx-series-green)');
    expect(cells[1]!.getAttribute('data-pattern')).toBe('stripe');
    expect(cells[2]!.getAttribute('data-waiting')).toBe('true');
    expect(cells[0]!.getAttribute('data-waiting')).toBeNull();
    expect(el.querySelector('.bx-bb-genes')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe('running');
    // B-013 (deliberate change): zoomed out the queue is not shown, so it follows the shown status in the name.
    expect(button(el).getAttribute('aria-label')).toBe(
      'Q1·7, running, Queue 1, 6/10 done, 9.5 h left',
    );
  });

  // B-013: axe's label-content-name-mismatch (wcag21a) compares the name with the visible text, punctuation dropped:
  // the name must contain the text as the DOM gives it, in both zooms.
  it('has a name that contains its visible text, as axe compares them', () => {
    const plain = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
    for (const genes of [false, true]) {
      const { el } = make({ genes });
      expect(plain(button(el).getAttribute('aria-label')!)).toContain(
        plain(button(el).textContent!),
      );
    }
  });

  it('colours the cells by category when asked', () => {
    const { el } = make({ genes: true, colourBy: 'category' });
    const cells = [...el.querySelectorAll<HTMLElement>('.bx-bb-cell')];
    expect(cells[1]!.style.getPropertyValue('--bx-bb-cell-bg')).toBe('var(--bx-info)');
    expect(cells[0]!.style.getPropertyValue('--bx-bb-cell-bg')).toBe('var(--bx-text-muted)');
  });

  // F-033-T09 (NERV river v2): one icon per step, the owner's marks, a dashed queued band, the stacked look.
  const stepped: BatchBandItem = {
    ...batch,
    steps: [
      { id: 'S-1', state: 'done' },
      { id: 'S-2', state: 'running' },
      { id: 'S-3', state: 'todo', owner: true },
      { id: 'S-4', state: 'todo', waitsOnOwner: true },
    ],
  };

  it('draws one icon per step, each named in words, with the owner and "waits on you" marks', () => {
    const { el } = make({ batch: stepped });
    const list = el.querySelector('ul.bx-bb-steps')!;
    expect(list.getAttribute('aria-label')).toBe('Steps');
    const items = [...list.querySelectorAll('li')];
    expect(items.map((i) => i.getAttribute('data-state'))).toEqual([
      'done',
      'running',
      'todo',
      'todo',
    ]);
    // B-074-T01 (owner 2026-12-17, "title on hover of tick, tick as link"): the name is the tick button's, not the icon's.
    expect(items.map((i) => i.querySelector('.bx-bb-tick')?.getAttribute('aria-label'))).toEqual([
      'S-1: done',
      'S-2: running',
      'S-3: to do, yours',
      'S-4: to do, waits on you',
    ]);
    expect(items[2]!.hasAttribute('data-owner')).toBe(true);
    // The small mark says it in a word too; the icon's name already does for a screen reader.
    expect(items[3]!.querySelector('.bx-bb-you')?.textContent?.trim()).toBe('you');
    expect(items[3]!.querySelector('.bx-bb-you')?.getAttribute('aria-hidden')).toBe('true');
    // The icons sit outside the band's button, so their names reach a screen reader.
    expect(button(el).querySelector('ul')).toBeNull();
  });

  it('draws no step icons for steps without a state, and none zoomed out to genes', () => {
    expect(make({}).el.querySelector('ul.bx-bb-steps')).toBeNull();
    const { el } = make({ batch: stepped, genes: true });
    expect(el.querySelector('ul.bx-bb-steps')).toBeNull();
    expect(el.querySelectorAll('.bx-bb-cell').length).toBe(4);
  });

  it('takes the step words in Italian through its labels input', () => {
    const { el } = make({
      batch: stepped,
      labels: {
        steps: 'Passi',
        done: 'fatto',
        running: 'in corso',
        todo: 'da fare',
        owner: 'tuo',
        waitsOnOwner: 'aspetta te',
        you: 'tu',
      },
    });
    expect(el.querySelector('ul.bx-bb-steps')?.getAttribute('aria-label')).toBe('Passi');
    // B-074-T01 (owner 2026-12-17, "title on hover of tick, tick as link"): the name is the tick button's, not the icon's.
    const names = [...el.querySelectorAll('ul.bx-bb-steps .bx-bb-tick')].map((i) =>
      i.getAttribute('aria-label'),
    );
    expect(names).toEqual([
      'S-1: fatto',
      'S-2: in corso',
      'S-3: da fare, tuo',
      'S-4: da fare, aspetta te',
    ]);
    expect(el.querySelector('.bx-bb-you')?.textContent?.trim()).toBe('tu');
  });

  it('draws a queued band dashed, and it says waiting in words', () => {
    const { el } = make({ batch: { ...batch, status: 'waiting' }, queued: true });
    expect(el.getAttribute('data-queued')).toBe('');
    expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe('waiting');
    expect(make({}).el.hasAttribute('data-queued')).toBe(false);
  });

  it('stacked, shows the open steps as full step cards and folds the done ones into one "N done" line', () => {
    const card = (id: string, title: string) => ({
      id,
      title,
      projectMark: '📡',
      categoryIcon: 'code',
      categoryLabel: 'Code',
      stateWord: 'to do',
      meta: '2 h · 18:00',
    });
    const cards: BatchBandItem = {
      ...batch,
      steps: [
        {
          id: 'S-1',
          state: 'done',
          card: card('S-1', 'Draw the band'),
          category: { area: 'code', colorSlot: 'series-blue', pattern: 'solid' },
        },
        { id: 'S-2', state: 'done', card: card('S-2', 'Test the band') },
        { id: 'S-3', state: 'running', card: card('S-3', 'Wire the river') },
        { id: 'S-4', state: 'todo', card: card('S-4', 'Write the guide') },
      ],
    };
    const { el, fixture } = make({ batch: cards, stacked: true });
    const open = el.querySelectorAll(':scope .bx-bb-stack > bx-step-card');
    expect([...open].map((c) => c.querySelector('.bx-sc-id')?.textContent?.trim())).toEqual([
      'S-3',
      'S-4',
    ]);
    expect(open[0]!.getAttribute('title')).toBe('S-3 Wire the river');
    const fold = el.querySelector('.bx-bb-stack bx-disclosure')!;
    // F-033-T26 (deliberate change): the done fold says ✓ and comes first, as NERV's mock.
    expect(fold.querySelector('summary')?.textContent?.trim()).toBe('✓ 2 done');
    expect(el.querySelector('.bx-bb-stack > :first-child')).toBe(fold);
    expect(fold.querySelectorAll('bx-step-card').length).toBe(2);
    const opened: string[] = [];
    fixture.componentInstance.stepOpen.subscribe((id) => opened.push(id));
    (open[1]!.querySelector('button') as HTMLButtonElement).click();
    expect(opened).toEqual(['S-4']);
    // Not stacked, no cards are drawn.
    expect(make({ batch: cards }).el.querySelector('.bx-bb-stack')).toBeNull();
  });

  // F-033-T26: NERV's mock (docs/design/river-v2/mock2-1440.png, bands B·7 and B·8).
  it('stacked, draws no step icons, shows every open card on two lines in one list and folds only the done ones', () => {
    const steps = Array.from({ length: 7 }, (_, i) => ({
      id: `S-${i + 1}`,
      state: i < 2 ? ('done' as const) : ('todo' as const),
      card: { id: `S-${i + 1}`, title: `Step ${i + 1}`, stateWord: 'code · to do', meta: '1 h' },
    }));
    const many: BatchBandItem = { ...batch, done: 2, total: 7, hoursLeft: 5, steps };
    const { el } = make({ batch: many, stacked: true });
    expect(el.querySelector('.bx-bb-steps')).toBeNull();
    const open = [...el.querySelectorAll('.bx-bb-stack > bx-step-card')];
    expect(open.map((c) => c.querySelector('.bx-sc-id')?.textContent?.trim())).toEqual([
      'S-3',
      'S-4',
      'S-5',
      'S-6',
      'S-7',
    ]);
    expect(open[0]!.querySelectorAll('.bx-sc-line').length).toBe(2);
    const summaries = [...el.querySelectorAll('.bx-bb-stack > bx-disclosure summary')];
    expect(summaries.map((x) => x.textContent?.trim())).toEqual(['✓ 2 done']);
    // Queued, every card folds into the count and its hours.
    const queued = make({ batch: many, stacked: true, queued: true }).el;
    const folds = queued.querySelectorAll('.bx-bb-stack bx-disclosure');
    expect(folds.length).toBe(1);
    expect(folds[0]!.querySelector('summary')?.textContent?.trim()).toBe('7 steps · 5 h');
    expect(folds[0]!.querySelectorAll('bx-step-card').length).toBe(7);
    expect(queued.querySelector('.bx-bb-stack > bx-step-card')).toBeNull();
  });

  it('keeps its meter of steps done beside the step icons (owner 2026-12-11)', () => {
    const { el } = make({ batch: stepped });
    const meter = el.querySelector('bx-meter')!;
    expect(meter.getAttribute('role')).toBe('meter');
    expect(meter.getAttribute('aria-valuenow')).toBe('6');
    expect(meter.getAttribute('aria-valuemax')).toBe('10');
    expect(el.querySelector('ul.bx-bb-steps')).not.toBeNull();
    expect(button(el).getAttribute('aria-label')).toContain('6/10 done');
  });
});

describe('BxBatchBand skipped and carried steps (F-033-T14)', () => {
  const moved: BatchBandItem = {
    ...batch,
    done: 4,
    total: 6,
    steps: [
      { id: 'S-1', state: 'done' },
      { id: 'S-2', state: 'done' },
      { id: 'S-3', state: 'done' },
      { id: 'S-4', state: 'done' },
      {
        id: 'S-5',
        state: 'skipped',
        reason: 'needs an owner decision',
        carriedTo: { id: 'q1-8', label: 'Q1·8' },
      },
      { id: 'S-6', state: 'skipped', reason: 'context ran out' },
      { id: 'S-7', state: 'todo', carriedFrom: { id: 'q1-6', label: 'Q1·6' } },
    ],
  };

  it('a skipped step shows ↷ with its reason in its tooltip and its name, and is not counted as done', () => {
    const { el } = make({ batch: moved });
    const items = [...el.querySelectorAll<HTMLElement>('ul.bx-bb-steps li')];
    const skipped = items[4]!;
    expect(skipped.getAttribute('data-state')).toBe('skipped');
    expect(skipped.querySelector('.bx-bb-skip')?.textContent?.trim()).toBe('↷');
    expect(skipped.querySelector('.bx-bb-skip')?.getAttribute('aria-hidden')).toBe('true');
    // B-074-T01, B-075-T01 (owner 2026-12-17, "title on hover of tick, tick as link"): the tick button carries the
    // title and the name, the carry included.
    const tick = skipped.querySelector('.bx-bb-tick')!;
    expect(tick.getAttribute('title')).toBe(
      'S-5: skipped, needs an owner decision, carried to Q1·8',
    );
    expect(tick.getAttribute('aria-label')).toBe(
      'S-5: skipped, needs an owner decision, carried to Q1·8',
    );
    const text = button(el).textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('4 done, 2 skipped of 6');
    expect(button(el).getAttribute('aria-label')).toContain('4 done, 2 skipped of 6');
    // Without a skipped step the count reads as before.
    expect(button(make({}).el).textContent).toContain('6/10 done');
  });

  // B-075-T01 (owner 2026-12-17, "title on hover of tick, tick as link"): no "from"/"to" text link and no
  // itemSelect: the tick names where the step went and emits stepOpen; the host opens the step.
  it('a carried tick names where the step came from, a skipped one where it went; each emits stepOpen', () => {
    const { el, fixture } = make({ batch: moved });
    const opened: string[] = [];
    fixture.componentInstance.stepOpen.subscribe((id) => opened.push(id));
    const ticks = [...el.querySelectorAll<HTMLButtonElement>('ul.bx-bb-steps button.bx-bb-tick')];
    expect(ticks[6]!.getAttribute('title')).toBe('S-7: to do, carried from Q1·6');
    expect(el.querySelector('.bx-bb-carry')).toBeNull();
    ticks[4]!.click();
    ticks[6]!.click();
    expect(opened).toEqual(['S-5', 'S-7']);
  });

  // F-033-T34 (found by 𖣂 NERV:F-185-T19): a stacked band whose steps have no cards (a past band) still draws
  // each step's state, so a skipped step's ↷, its reason and its carry show in a stacked queue too.
  it('stacked with no step cards, draws the step ticks', () => {
    const { el } = make({ batch: moved, stacked: true });
    const ticks = el.querySelectorAll('ul.bx-bb-steps button.bx-bb-tick');
    expect(ticks.length).toBe(7);
    expect(ticks[4]!.getAttribute('title')).toBe(
      'S-5: skipped, needs an owner decision, carried to Q1·8',
    );
    expect(ticks[6]!.getAttribute('title')).toBe('S-7: to do, carried from Q1·6');
    expect(el.querySelector('.bx-bb-stack')).toBeNull();
  });

  // F-033-T35 (found by 𖣂 NERV:F-185-T19): a carried step says why it was skipped in the batch it came from.
  it('a carried step with a reason says it in its tick name and title', () => {
    const carried: BatchBandItem = {
      ...moved,
      steps: [
        ...moved.steps.slice(0, 6),
        {
          id: 'S-7',
          state: 'todo',
          reason: 'context ran out',
          carriedFrom: { id: 'q1-6', label: 'Q1·6' },
        },
      ],
    };
    const { el } = make({ batch: carried });
    const tick = el.querySelectorAll('ul.bx-bb-steps button.bx-bb-tick')[6]!;
    const name = 'S-7: to do, skipped: context ran out, carried from Q1·6';
    expect(tick.getAttribute('aria-label')).toBe(name);
    expect(tick.getAttribute('title')).toBe(name);
  });

  // F-033-T47 (for 𖣂 NERV:F-238-T03): an optional detail in the host's words ends the tick's name and title.
  describe('a tick detail (F-033-T47)', () => {
    const tickOf = (step: BatchBandItem['steps'][number]) => {
      const { el } = make({ batch: { ...moved, steps: [...moved.steps.slice(0, 6), step] } });
      return el.querySelectorAll('ul.bx-bb-steps button.bx-bb-tick')[6]!;
    };
    it('appends the detail after the state', () => {
      const tick = tickOf({ id: 'S-7', state: 'running', detail: 'PR #18: checks 9/14' });
      const name = 'S-7: running, PR #18: checks 9/14';
      expect(tick.getAttribute('aria-label')).toBe(name);
      expect(tick.getAttribute('title')).toBe(name);
    });
    it('leaves the name as before without one', () => {
      const tick = tickOf({ id: 'S-7', state: 'running' });
      expect(tick.getAttribute('aria-label')).toBe('S-7: running');
      expect(tick.getAttribute('title')).toBe('S-7: running');
    });
    it('comes after the reason and the carry on a carried step', () => {
      const tick = tickOf({
        id: 'S-7',
        state: 'todo',
        reason: 'context ran out',
        carriedFrom: { id: 'q1-6', label: 'Q1·6' },
        detail: 'PR #19: bozza',
      });
      const name = 'S-7: to do, skipped: context ran out, carried from Q1·6, PR #19: bozza';
      expect(tick.getAttribute('aria-label')).toBe(name);
      expect(tick.getAttribute('title')).toBe(name);
    });
  });

  it('takes the words through its labels input', () => {
    const { el } = make({
      batch: moved,
      doneLabel: 'fatti',
      labels: {
        skipped: 'saltato',
        skippedCount: 'saltati',
        of: 'su',
        from: 'portato da',
        to: 'portato a',
      },
    });
    expect(button(el).textContent!.replace(/\s+/g, ' ')).toContain('4 fatti, 2 saltati su 6');
    // B-075-T01 (owner 2026-12-17): the carry words sit in the tick's title, not in a text link.
    const titles = [...el.querySelectorAll('ul.bx-bb-steps .bx-bb-tick')].map((t) =>
      t.getAttribute('title'),
    );
    expect(titles[4]).toBe('S-5: saltato, needs an owner decision, portato a Q1·8');
    expect(titles[5]).toBe('S-6: saltato, context ran out');
    expect(titles[6]).toBe('S-7: to do, portato da Q1·6');
  });
});

// F-033-T21 (found by 𖣂 NERV:F-181-T33 against the approved mock): the band's head as one line, the host's note.
describe('BxBatchBand compact head and note (F-033-T21)', () => {
  const timed: BatchBandItem = {
    ...batch,
    time: '21:30',
    note: 'F-181-T13 now · F-170-T16 ~00:40',
    steps: [
      { id: 'S-1', state: 'done' },
      { id: 'S-2', state: 'running' },
      { id: 'S-3', state: 'todo' },
    ],
  };
  const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

  it('draws label, queue, status badge, time words and counts on one head line', () => {
    const { el } = make({ batch: timed });
    const head = el.querySelector('.bx-bb-head')!;
    expect(head.querySelector('bx-badge')?.textContent?.trim()).toBe('running');
    expect(flat(head.querySelector('.bx-bb-meta'))).toBe('21:30 · 6/10 done · 9.5 h left');
    expect(flat(head)).toBe('Q1·7 Queue 1 running 21:30 · 6/10 done · 9.5 h left');
    expect(button(el).getAttribute('aria-label')).toBe(
      'Q1·7, Queue 1, running, 21:30, 6/10 done, 9.5 h left',
    );
    // The meter stays (owner 2026-12-11), under the head.
    expect(el.querySelector('bx-meter')).not.toBeNull();
  });

  it("draws the host's note as one muted line under the step icons", () => {
    const { el } = make({ batch: timed });
    const note = el.querySelector('.bx-bb-note')!;
    expect(flat(note)).toBe('F-181-T13 now · F-170-T16 ~00:40');
    expect(note.getAttribute('title')).toBe('F-181-T13 now · F-170-T16 ~00:40');
    expect(note.previousElementSibling?.classList.contains('bx-bb-steps')).toBe(true);
    expect(make({}).el.querySelector('.bx-bb-note')).toBeNull();
  });

  // F-033-T70 (for 𖣂 NERV:F-181-T45): as drawn in NERV's compact-1440.png, "14:00 · 6 steps".
  it('a waiting band with nothing done says how many steps it has', () => {
    const waiting: BatchBandItem = { ...timed, status: 'waiting', done: 0, steps: [] };
    const words = { labels: { stepCount: 'passi' }, doneLabel: 'fatti' };
    const { el } = make({ batch: waiting, ...words });
    expect(flat(el.querySelector('.bx-bb-count'))).toBe('10 passi');
    expect(button(el).getAttribute('aria-label')).toContain('21:30, 10 passi, 9.5 h left');
    // Begun, not waiting, or queued and open with its fold saying it, it keeps the count of steps done.
    const count = (inputs: Record<string, unknown>) =>
      flat(make({ batch: waiting, ...words, ...inputs }).el.querySelector('.bx-bb-count'));
    expect(count({ batch: { ...waiting, done: 1 } })).toBe('1/10 fatti');
    expect(count({ batch: { ...waiting, total: 1 } })).toBe('0/1 fatti');
    expect(count({ queued: true })).toBe('10 passi');
    expect(count({ stacked: true })).toBe('10 passi');
    expect(count({ queued: true, stacked: true })).toBe('0/10 fatti');
    expect(count({ batch: { ...waiting, status: 'running' } })).toBe('0/10 fatti');
  });

  // F-033-T71 (for 𖣂 NERV:F-181-T45): NERV's four queues at 1440 px draw the short count.
  it('its short count, for a narrow column, says the steps too', () => {
    const waiting: BatchBandItem = { ...timed, status: 'waiting', done: 0, steps: [] };
    const short = (inputs: Record<string, unknown>) =>
      make({ batch: waiting, labels: { stepCount: 'passi' }, ...inputs })
        .el.querySelector('.bx-bb-count')!
        .getAttribute('data-short');
    expect(short({})).toBe('10 passi');
    expect(short({ batch: { ...waiting, done: 1 } })).toBe('1/10');
    expect(short({ queued: true, stacked: true })).toBe('0/10');
    expect(short({ batch: { ...waiting, status: 'running' } })).toBe('0/10');
  });

  // F-033-T70 (for 𖣂 NERV:F-238-T02): "Steps finished", then where its pull requests stand.
  it('draws the line before the note on a line of its own', () => {
    const lead = 'Steps finished';
    const { el } = make({ batch: { ...timed, noteLead: lead } });
    const line = el.querySelector('.bx-bb-note-lead')!;
    expect(flat(line)).toBe(lead);
    expect(line.getAttribute('title')).toBe(lead);
    expect(line.nextElementSibling?.classList.contains('bx-bb-note')).toBe(true);
    expect(flat(el.querySelector('.bx-bb-note'))).toBe(timed.note);
    expect(make({ batch: timed }).el.querySelector('.bx-bb-note-lead')).toBeNull();
    // As the note: gone while open, unless the host keeps it.
    const stacked = { batch: { ...timed, noteLead: lead }, stacked: true };
    expect(make(stacked).el.querySelector('.bx-bb-note-lead')).toBeNull();
    expect(
      make({ ...stacked, stackedNote: true }).el.querySelector('.bx-bb-note-lead'),
    ).not.toBeNull();
  });

  // B-106-T07 (for 𖣂 NERV:F-238-T14): a host that shortens the note itself still shows every batch it names.
  it('shows the longer text in the title and in the popover, the note in its line', () => {
    const noteFull = 'waits on Q-05·1, Q-01·3 and Q-02·2';
    const { fixture, el } = make({ batch: { ...timed, note: 'Q-05·1 + 2 others', noteFull } });
    const note = el.querySelector('.bx-bb-note')!;
    const button = note.querySelector('button')!;
    expect(flat(button)).toBe('Q-05·1 + 2 others');
    expect(note.getAttribute('title')).toBe(noteFull);
    button.click();
    fixture.detectChanges();
    expect(flat(note.querySelector('bx-popover'))).toBe(noteFull);
    expect(flat(button)).toBe('Q-05·1 + 2 others');
  });

  // F-033-T44 (review of nerv#2074): a note cut with an ellipsis is read in full with a tap or the keyboard.
  it('opens the whole note from the note itself', () => {
    const { fixture, el } = make({ batch: timed });
    const note = el.querySelector('.bx-bb-note')!;
    const button = note.querySelector('button')!;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(note.querySelector('bx-popover')!.hasAttribute('hidden')).toBe(true);
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const panel = note.querySelector('bx-popover')!;
    expect(panel.id).toBe(button.getAttribute('aria-controls'));
    expect(panel.hasAttribute('hidden')).toBe(false);
    expect(panel.getAttribute('aria-label')).toBe('Q1·7');
    expect(flat(panel)).toBe('F-181-T13 now · F-170-T16 ~00:40');
  });

  it('leaves the queue out when its column names it, and an empty done word out of the count', () => {
    const { el } = make({ batch: timed, showQueue: false, doneLabel: '' });
    expect(el.querySelector('.bx-bb-queue')).toBeNull();
    expect(flat(el.querySelector('.bx-bb-head'))).toBe('Q1·7 running 21:30 · 6/10 · 9.5 h left');
    expect(button(el).getAttribute('aria-label')).toBe(
      'Q1·7, running, 21:30, 6/10, 9.5 h left, Queue 1',
    );
  });
});

// F-033-T24 (for 𖣂 NERV:F-181-T33, owner 2026-12-13 "panels, check ticks"): the step ticks as NERV's approved mock
// (docs/design/river-v2/mock2-1440.png, band A·14): one row of equal boxes; done a bordered box with ✓, the step now
// a ringed box with a filled dot, the owner's step its face icon, each step to do an empty circle.
describe('BxBatchBand step ticks (F-033-T24)', () => {
  const ticked: BatchBandItem = {
    ...batch,
    steps: [
      { id: 'S-1', state: 'done' },
      { id: 'S-2', state: 'running' },
      { id: 'S-3', state: 'todo', owner: true },
      { id: 'S-4', state: 'todo', waitsOnOwner: true },
      { id: 'S-5', state: 'skipped', reason: 'needs a decision' },
    ],
  };
  const paths = (n: Element | null | undefined) =>
    [...(n?.querySelectorAll('path') ?? [])].map((p) => p.getAttribute('d'));

  it('draws each step in a box: ✓ done, a filled dot now, the face for the owner, an empty circle to do', () => {
    const { el } = make({ batch: ticked });
    const ticks = [...el.querySelectorAll('ul.bx-bb-steps li > .bx-bb-tick')];
    expect(ticks.length).toBe(5);
    expect(paths(ticks[0])).toEqual(iconPaths('check'));
    expect(paths(ticks[1])).toEqual(iconPaths('dot'));
    expect(paths(ticks[2])).toEqual(iconPaths('owner-check'));
    expect(paths(ticks[3])).toEqual(iconPaths('circle'));
    expect(ticks[4]!.textContent).toContain('↷');
    // The state stays in each step's name, never in the shape or colour alone. B-074-T01 (owner 2026-12-17): the
    // name is the tick button's.
    expect(ticks.map((t) => t.getAttribute('aria-label'))).toEqual([
      'S-1: done',
      'S-2: running',
      'S-3: to do, yours',
      'S-4: to do, waits on you',
      'S-5: skipped, needs a decision',
    ]);
    // The "you" mark sits on the step that waits on the owner, outside its box.
    expect(el.querySelectorAll('.bx-bb-you').length).toBe(1);
    expect(el.querySelectorAll('li')[3]!.querySelector(':scope > .bx-bb-you')).not.toBeNull();
  });
});

// F-033-T30 (owner 2026-12-14 on NERV's River, "really not the same" as the approved mock mock2-1440.png, band B·7):
// a stacked band is its head and its cards only; the step now's card is marked for its accent outline; each card's
// edge takes its step's category colour (violet for an owner check).
describe('BxBatchBand stacked, second look (F-033-T30)', () => {
  const kind = (colorSlot: 'series-blue' | 'series-green' | 'series-violet') => ({
    area: colorSlot,
    colorSlot,
    pattern: 'solid' as const,
  });
  const card = (id: string) => ({
    id,
    title: `Step ${id}`,
    stateWord: 'code · to do',
    meta: '1 h',
  });
  const b7: BatchBandItem = {
    ...batch,
    time: '20:40',
    note: 'F-185-T06 now · F-033-T07 ~00:00',
    done: 1,
    total: 4,
    steps: [
      { id: 'S-1', state: 'done', card: card('S-1'), category: kind('series-blue') },
      { id: 'S-2', state: 'running', card: card('S-2'), category: kind('series-blue') },
      { id: 'S-3', state: 'todo', card: card('S-3'), category: kind('series-green') },
      { id: 'S-4', state: 'todo', owner: true, card: card('S-4'), category: kind('series-violet') },
    ],
  };

  // F-033-T59 (deliberate change to F-033-T30, owner 2026-12-23: the bar stays in both views).
  it('keeps its meter under its head, and no note or step icons; a band not stacked keeps all three', () => {
    const { el } = make({ batch: b7, stacked: true });
    const meter = el.querySelector('.bx-bb > .bx-bb-head + bx-meter')!;
    expect(meter.getAttribute('aria-valuenow')).toBe('1');
    expect(meter.getAttribute('aria-valuemax')).toBe('4');
    expect(el.querySelector('.bx-bb-steps')).toBeNull();
    expect(el.querySelector('.bx-bb-note')).toBeNull();
    expect(el.querySelector('.bx-bb-head')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Q1·7 Queue 1 running 20:40 · 1/4 done · 9.5 h left',
    );
    const flat = make({ batch: b7 }).el;
    expect(flat.querySelector('bx-meter')).not.toBeNull();
    expect(flat.querySelector('.bx-bb-note')).not.toBeNull();
    expect(flat.querySelector('.bx-bb-steps')).not.toBeNull();
  });

  // F-033-T45 (owner 2026-12-19, "keep the band notes"): a host that stacks by default keeps the note line.
  it('keeps the note line when stacked with stackedNote, under the head and above the cards, with the meter (F-033-T59)', () => {
    const { el } = make({ batch: b7, stacked: true, stackedNote: true });
    const note = el.querySelector('.bx-bb-note')!;
    expect(note.textContent?.trim()).toBe('F-185-T06 now · F-033-T07 ~00:00');
    expect(note.getAttribute('title')).toBe('F-185-T06 now · F-033-T07 ~00:00');
    expect(note.previousElementSibling?.classList.contains('bx-bb-top')).toBe(true);
    expect(note.nextElementSibling?.classList.contains('bx-bb-stack')).toBe(true);
    expect(el.querySelector('bx-meter')).not.toBeNull();
    expect(
      make({
        batch: { ...b7, note: undefined },
        stacked: true,
        stackedNote: true,
      }).el.querySelector('.bx-bb-note'),
    ).toBeNull();
  });

  it("marks the step now's card, and only it, for the accent outline", () => {
    const { el } = make({ batch: b7, stacked: true });
    const open = [...el.querySelectorAll('.bx-bb-stack > bx-step-card')];
    expect(open.map((c) => c.hasAttribute('data-now'))).toEqual([true, false, false]);
  });

  it("edges each card in its step's category colour, violet included", () => {
    const { el } = make({ batch: b7, stacked: true });
    const open = [...el.querySelectorAll<HTMLElement>('.bx-bb-stack > bx-step-card')];
    expect(open.map((c) => c.style.getPropertyValue('--bx-sc-edge'))).toEqual([
      'var(--bx-series-blue)',
      'var(--bx-series-green)',
      'var(--bx-series-violet)',
    ]);
  });
});

// F-074-T01 (for 𖣂 NERV:F-178-T12): an owner step's kind: 🧑‍🔧 to do, 🤔 to decide; `owner: true` keeps the face icon.
describe('BxBatchBand owner kinds (F-074-T01)', () => {
  const kinds: BatchBandItem = {
    ...batch,
    steps: [
      { id: 'S-1', state: 'todo', owner: 'do' },
      { id: 'S-2', state: 'todo', owner: 'decide' },
      { id: 'S-3', state: 'todo', owner: true },
      { id: 'S-4', state: 'done', owner: 'decide' },
    ],
  };
  const glyphs = (el: HTMLElement) =>
    [...el.querySelectorAll('ul.bx-bb-steps li')].map((li) => ({
      glyph: li.querySelector('.bx-bb-glyph')?.textContent?.trim() ?? null,
      hidden: li.querySelector('.bx-bb-glyph')?.getAttribute('aria-hidden') ?? null,
      // B-074-T01 (owner 2026-12-17): the name is the tick button's.
      name: li.querySelector('.bx-bb-tick')?.getAttribute('aria-label'),
      owner: li.hasAttribute('data-owner'),
    }));

  it('draws 🧑‍🔧 for a step to do and 🤔 for one to decide, each named in words; true keeps the face icon', () => {
    const { el } = make({ batch: kinds });
    expect(glyphs(el)).toEqual([
      { glyph: '🧑‍🔧', hidden: 'true', name: 'S-1: to do, yours to do', owner: true },
      { glyph: '🤔', hidden: 'true', name: 'S-2: to do, yours to decide', owner: true },
      { glyph: null, hidden: null, name: 'S-3: to do, yours', owner: true },
      { glyph: null, hidden: null, name: 'S-4: done, yours to decide', owner: true },
    ]);
    const paths = (li: Element) =>
      [...li.querySelectorAll('bx-icon svg path')].map((p) => p.getAttribute('d'));
    const items = el.querySelectorAll('ul.bx-bb-steps li');
    expect(paths(items[2]!)).toEqual(iconPaths('owner-check'));
    expect(paths(items[3]!)).toEqual(iconPaths('check'));
  });

  it('takes the kinds in Italian through its labels input', () => {
    const { el } = make({
      batch: kinds,
      labels: { todo: 'da fare', ownerDo: 'tuo da fare', ownerDecide: 'tuo da decidere' },
    });
    expect(glyphs(el).map((g) => g.name)).toEqual([
      'S-1: da fare, tuo da fare',
      'S-2: da fare, tuo da decidere',
      'S-3: da fare, yours',
      'S-4: done, tuo da decidere',
    ]);
  });
});

// F-033-T31: a band's own Stack toggle, only when the host asks and the band has cards to show.
describe('BxBatchBand Stack toggle (F-033-T31)', () => {
  const carded: BatchBandItem = {
    ...batch,
    steps: [{ id: 'S-1', state: 'todo', card: { id: 'S-1', title: 'Step' } }],
  };
  it('emits the batch id, says its state with aria-pressed and is named with the label', () => {
    const { el, fixture } = make({ batch: carded, stackable: true, stacked: true });
    const toggle = el.querySelector<HTMLButtonElement>('.bx-bb-stack-toggle')!;
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Stack Q1·7');
    const got: string[] = [];
    fixture.componentInstance.stackToggle.subscribe((id) => got.push(id));
    toggle.click();
    expect(got).toEqual(['q1-7']);
  });
  // F-033-T54 (compact look approved by the owner 2026-12-22): the toggle stands on the title line, in both looks.
  it('stands beside the title, and the hours left are a part of their own', () => {
    for (const stacked of [true, false]) {
      const { el } = make({ batch: { ...carded, time: '21:30' }, stackable: true, stacked });
      const toggle = el.querySelector('.bx-bb-stack-toggle')!;
      expect(toggle.previousElementSibling).toBe(button(el));
      expect(toggle.parentElement!.classList.contains('bx-bb-top')).toBe(true);
      const hours = el.querySelector('.bx-bb-meta .bx-bb-hours')!;
      expect(hours.textContent!.replace(/\s+/g, ' ').trim()).toBe('· 9.5 h left');
      expect(hours.querySelector('[data-short]')!.getAttribute('data-short')).toBe('9.5 h');
      expect(el.querySelector('.bx-bb-meta')!.textContent!.replace(/\s+/g, ' ').trim()).toBe(
        '21:30 · 6/10 done · 9.5 h left',
      );
    }
  });
  it('draws no toggle unless stackable, nor for a band without cards', () => {
    expect(make({ batch: carded }).el.querySelector('.bx-bb-stack-toggle')).toBeNull();
    expect(make({ stackable: true }).el.querySelector('.bx-bb-stack-toggle')).toBeNull();
  });
});

// B-077-T02 (for 𖣂 NERV:B-458-T01): the band passes wrapMeta to its stacked cards; the default stays the ellipsis.
describe('BxBatchBand wrapMeta (B-077-T02)', () => {
  const steps = [
    {
      id: 'S-1',
      state: 'todo' as const,
      card: {
        id: 'S-1',
        title: 'One',
        stateWord: 'code · to do',
        meta: 'waits on a design · 1 h · ~12:00',
      },
    },
  ];
  const twoLine = (el: HTMLElement) =>
    el.querySelector('.bx-bb-stack bx-step-card button.bx-sc-two') as HTMLElement;

  it('keeps the cards ellipsis by default and wraps their meta when asked', () => {
    const base = { batch: { ...batch, steps }, stacked: true };
    expect(twoLine(make(base).el).hasAttribute('data-wrap-meta')).toBe(false);
    expect(twoLine(make({ ...base, wrapMeta: true }).el).hasAttribute('data-wrap-meta')).toBe(true);
  });
});

// F-033-T30 (found by 𖣂 NERV:F-181-T45): a host that drops the head's count word ("6/10", as the mock) still gets
// "✓ 6 done" on the done fold: the fold says the step word.
describe('BxBatchBand done fold word (F-033-T30)', () => {
  it('says the step word "done" even with an empty count word', () => {
    const steps = [
      { id: 'S-1', state: 'done' as const, card: { id: 'S-1', title: 'One' } },
      { id: 'S-2', state: 'todo' as const, card: { id: 'S-2', title: 'Two' } },
    ];
    const { el } = make({
      batch: { ...batch, steps },
      stacked: true,
      doneLabel: '',
      labels: { done: 'fatto' },
    });
    expect(el.querySelector('.bx-bb-stack bx-disclosure summary')?.textContent?.trim()).toBe(
      '✓ 1 fatto',
    );
  });
});

// F-033-T30 (owner 2026-12-14 "try area"): a card's edge carries its category's pattern too, as the area's zone does;
// the done fold's marker follows its words, as the mock.
describe('BxBatchBand edge pattern and fold marker (F-033-T30)', () => {
  it("passes the step's category pattern to its card, and folds with the marker at the end", () => {
    const steps = [
      { id: 'S-1', state: 'done' as const, card: { id: 'S-1', title: 'One' } },
      {
        id: 'S-2',
        state: 'todo' as const,
        card: { id: 'S-2', title: 'Two' },
        category: { area: 'web', colorSlot: 'series-green' as const, pattern: 'stripe' as const },
      },
    ];
    const { el } = make({ batch: { ...batch, steps }, stacked: true });
    const card = el.querySelector('.bx-bb-stack > bx-step-card')!;
    expect(card.getAttribute('data-edge-pattern')).toBe('stripe');
    const summary = el.querySelector('.bx-bb-stack bx-disclosure summary')!;
    expect(summary.lastElementChild?.classList.contains('bx-disclosure-chevron')).toBe(true);
  });
});

// B-074-T01 and B-075-T01 (owner 2026-12-17 on 𖣂 NERV's river: "title on hover of tick, tick as link"): every tick is
// the control itself, a button whose title and name are the step's full name, carry included; no text link beside it.
describe('BxBatchBand ticks as links (B-074-T01, B-075-T01)', () => {
  const every: BatchBandItem = {
    ...batch,
    steps: [
      { id: 'S-1', state: 'done' },
      { id: 'S-2', state: 'running' },
      { id: 'S-3', state: 'todo' },
      { id: 'S-4', state: 'todo', owner: true },
      { id: 'S-5', state: 'todo', owner: 'do' },
      { id: 'S-6', state: 'todo', owner: 'decide' },
      { id: 'S-7', state: 'todo', waitsOnOwner: true },
      { id: 'S-8', state: 'skipped', reason: 'context ran out' },
      {
        id: 'S-9',
        state: 'skipped',
        reason: 'needs an owner decision',
        carriedTo: { id: 'a-21', label: 'A·21' },
      },
      { id: 'S-10', state: 'todo', carriedFrom: { id: 'b-17', label: 'B·17' } },
    ],
  };
  const ticks = (el: HTMLElement) => [
    ...el.querySelectorAll<HTMLButtonElement>('ul.bx-bb-steps li > button.bx-bb-tick'),
  ];

  it("makes every state's tick a button whose title and name are the step's full name", () => {
    const { el } = make({ batch: every });
    const t = ticks(el);
    expect(t.length).toBe(10);
    const names = [
      'S-1: done',
      'S-2: running',
      'S-3: to do',
      'S-4: to do, yours',
      'S-5: to do, yours to do',
      'S-6: to do, yours to decide',
      'S-7: to do, waits on you',
      'S-8: skipped, context ran out',
      'S-9: skipped, needs an owner decision, carried to A·21',
      'S-10: to do, carried from B·17',
    ];
    expect(t.map((b) => b.getAttribute('type'))).toEqual(Array(10).fill('button'));
    expect(t.map((b) => b.getAttribute('title'))).toEqual(names);
    expect(t.map((b) => b.getAttribute('aria-label'))).toEqual(names);
    // The visuals inside say nothing more: the button's name is the one name.
    for (const b of t) {
      expect(b.querySelector('[role="img"], [aria-label]')).toBeNull();
      expect(b.querySelector('.bx-bb-sr')).toBeNull();
    }
  });

  it('a carried tick names its carry and emits stepOpen with the step; no text link and no itemSelect', () => {
    const { el, fixture } = make({ batch: every });
    const opened: string[] = [];
    fixture.componentInstance.stepOpen.subscribe((id) => opened.push(id));
    const t = ticks(el);
    t[8]!.click();
    t[9]!.click();
    t[0]!.click();
    expect(opened).toEqual(['S-9', 'S-10', 'S-1']);
    expect(el.querySelector('.bx-bb-carry')).toBeNull();
    expect(el.querySelectorAll('ul.bx-bb-steps button').length).toBe(10);
    expect('itemSelect' in fixture.componentInstance).toBe(false);
    // The tick's words are in its title, never as text in the row.
    expect(el.querySelector('ul.bx-bb-steps')!.textContent).not.toContain('B·17');
  });

  it('takes the carry words in Italian through its labels input', () => {
    const { el } = make({
      batch: every,
      labels: {
        todo: 'da fare',
        skipped: 'saltato',
        from: 'portato da',
        to: 'portato a',
      },
    });
    const t = ticks(el);
    expect(t[8]!.getAttribute('title')).toBe(
      'S-9: saltato, needs an owner decision, portato a A·21',
    );
    expect(t[9]!.getAttribute('aria-label')).toBe('S-10: da fare, portato da B·17');
  });
});
