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
    expect(items.map((i) => i.querySelector('bx-icon svg')?.getAttribute('aria-label'))).toEqual([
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
    const names = [...el.querySelectorAll('ul.bx-bb-steps bx-icon svg')].map((i) =>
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
  it('stacked, draws no step icons, shows at most `openCards` open cards on two lines and folds the rest', () => {
    const steps = Array.from({ length: 7 }, (_, i) => ({
      id: `S-${i + 1}`,
      state: i < 2 ? ('done' as const) : ('todo' as const),
      card: { id: `S-${i + 1}`, title: `Step ${i + 1}`, stateWord: 'code · to do', meta: '1 h' },
    }));
    const many: BatchBandItem = { ...batch, done: 2, total: 7, hoursLeft: 5, steps };
    const { el } = make({ batch: many, stacked: true, openCards: 3, labels: { more: 'altri' } });
    expect(el.querySelector('.bx-bb-steps')).toBeNull();
    const open = [...el.querySelectorAll('.bx-bb-stack > bx-step-card')];
    expect(open.map((c) => c.querySelector('.bx-sc-id')?.textContent?.trim())).toEqual([
      'S-3',
      'S-4',
      'S-5',
    ]);
    expect(open[0]!.querySelectorAll('.bx-sc-line').length).toBe(2);
    const summaries = [...el.querySelectorAll('.bx-bb-stack > bx-disclosure summary')];
    expect(summaries.map((x) => x.textContent?.trim())).toEqual(['✓ 2 done', '+ 2 altri']);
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
    expect(skipped.getAttribute('title')).toBe('S-5: skipped, needs an owner decision');
    expect(skipped.querySelector('.bx-bb-sr')?.textContent?.trim()).toBe(
      'S-5: skipped, needs an owner decision',
    );
    const text = button(el).textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('4 done, 2 skipped of 6');
    expect(button(el).getAttribute('aria-label')).toContain('4 done, 2 skipped of 6');
    // Without a skipped step the count reads as before.
    expect(button(make({}).el).textContent).toContain('6/10 done');
  });

  it('a carried step says where it came from, a skipped one where it went; each emits itemSelect with both ids', () => {
    const { el, fixture } = make({ batch: moved });
    const selected: unknown[] = [];
    fixture.componentInstance.itemSelect.subscribe((e) => selected.push(e));
    const links = [...el.querySelectorAll<HTMLButtonElement>('ul.bx-bb-steps button.bx-bb-carry')];
    expect(links.map((b) => b.textContent!.trim())).toEqual(['to Q1·8', 'from Q1·6']);
    links[0]!.click();
    links[1]!.click();
    expect(selected).toEqual([
      { step: 'S-5', batch: 'q1-8' },
      { step: 'S-7', batch: 'q1-6' },
    ]);
  });

  it('takes the words through its labels input', () => {
    const { el } = make({
      batch: moved,
      doneLabel: 'fatti',
      labels: { skipped: 'saltato', skippedCount: 'saltati', of: 'su', from: 'da', to: 'a' },
    });
    expect(button(el).textContent!.replace(/\s+/g, ' ')).toContain('4 fatti, 2 saltati su 6');
    const links = [...el.querySelectorAll('button.bx-bb-carry')].map((b) => b.textContent!.trim());
    expect(links).toEqual(['a Q1·8', 'da Q1·6']);
    expect(el.querySelectorAll('ul.bx-bb-steps li')[5]!.getAttribute('title')).toBe(
      'S-6: saltato, context ran out',
    );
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
    // The state stays in each step's name, never in the shape or colour alone.
    expect(
      ticks.map(
        (t) =>
          t.querySelector('svg')?.getAttribute('aria-label') ??
          t.querySelector('.bx-bb-sr')?.textContent?.trim(),
      ),
    ).toEqual([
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

  it('draws no meter and no note under its head; a band not stacked keeps both', () => {
    const { el } = make({ batch: b7, stacked: true });
    expect(el.querySelector('bx-meter')).toBeNull();
    expect(el.querySelector('.bx-bb-note')).toBeNull();
    expect(el.querySelector('.bx-bb-head')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Q1·7 Queue 1 running 20:40 · 1/4 done · 9.5 h left',
    );
    const flat = make({ batch: b7 }).el;
    expect(flat.querySelector('bx-meter')).not.toBeNull();
    expect(flat.querySelector('.bx-bb-note')).not.toBeNull();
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
  it('draws no toggle unless stackable, nor for a band without cards', () => {
    expect(make({ batch: carded }).el.querySelector('.bx-bb-stack-toggle')).toBeNull();
    expect(make({ stackable: true }).el.querySelector('.bx-bb-stack-toggle')).toBeNull();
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
    expect(summary.lastElementChild?.classList.contains('chevron')).toBe(true);
  });
});
