import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BxTimeline, BxTimelineDetail, type TimelineAction } from './timeline';
import { BxTimelineTicks } from './timeline-ticks';

const ACTIONS: readonly TimelineAction[] = [
  { id: '1', kind: 'read', title: 'src/relay.ts', time: '09:00' },
  { id: '2', kind: 'read', title: 'src/queue.ts', time: '09:01' },
  { id: '3', kind: 'test-fail', title: 'npm test', result: '12 passed, 2 failed', time: '09:02' },
  { id: '4', kind: 'test-pass', title: 'npm test', result: '14 passed', time: '09:03' },
  { id: '5', kind: 'waiting', title: 'Which queue?', time: '09:04' },
];
const NEXT: TimelineAction = { id: '6', kind: 'edit', title: 'src/mast.ts', time: '09:05' };
const LAST: TimelineAction = { id: '7', kind: 'run', title: 'npm run build', time: '09:06' };

@Component({
  imports: [BxTimeline, BxTimelineDetail, BxTimelineTicks],
  template: `
    <bx-timeline-ticks label="Overview" [actions]="actions()" (picked)="line.reveal($event)" />
    <bx-timeline-ticks compact label="At a glance" [actions]="actions()" />
    <bx-timeline #line label="Job steps" follow [actions]="actions()">
      <ng-template bxTimelineDetail let-action>details of {{ action.title }}</ng-template>
    </bx-timeline>
  `,
})
class Host {
  readonly actions = signal<readonly TimelineAction[]>(ACTIONS);
}

/** jsdom has no ResizeObserver: the test says when a size changed. */
let resized: () => void = () => undefined;
class Observer {
  constructor(done: () => void) {
    resized = done;
  }
  observe() {}
  disconnect() {}
}

function setup() {
  let extra = 0;
  const f = TestBed.createComponent(Host);
  document.body.append(f.nativeElement);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const list = el.querySelector<HTMLElement>('.bx-tl-list')!;
  // jsdom lays nothing out: a list 100 px high over 40 px per row and 60 px more for an open one.
  let top = 0;
  Object.defineProperties(list, {
    clientHeight: { get: () => 100 },
    scrollHeight: {
      get: () =>
        40 * list.querySelectorAll('bx-timeline-item').length +
        60 * list.querySelectorAll('details[open]').length +
        extra,
    },
    scrollTop: {
      get: () => top,
      set: (v: number) => (top = Math.max(0, Math.min(v, list.scrollHeight - 100))),
    },
  });
  const add = (...more: TimelineAction[]) => {
    f.componentInstance.actions.update((a) => [...a, ...more]);
    f.detectChanges();
  };
  const scroll = (to: number) => {
    list.scrollTop = to;
    list.dispatchEvent(new Event('scroll'));
    f.detectChanges();
  };
  const atEnd = () => list.scrollTop === list.scrollHeight - 100;
  const latest = () => el.querySelector<HTMLButtonElement>('.bx-tl-latest button');
  const said = () => el.querySelector('.bx-tl-said')!.textContent!.trim();
  const ticks = () => [
    ...el.querySelectorAll<HTMLButtonElement>('bx-timeline-ticks:not([compact]) button'),
  ];
  const row = (id: string) =>
    el.querySelector<HTMLElement>(`[data-action-id="${id}"], [data-fold="${id}"]`)!;
  const open = (id: string) => {
    const details = row(id).querySelector('details')!;
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    f.detectChanges();
  };
  /** The rows take more room with no new action: a style or font that loads late, a narrower panel. */
  const grow = (px: number) => {
    extra += px;
    resized();
    f.detectChanges();
  };
  const change = (id: string, to: Partial<TimelineAction>) => {
    f.componentInstance.actions.update((all) =>
      all.map((a) => (a.id === id ? { ...a, ...to } : a)),
    );
    f.detectChanges();
  };
  // The browser reports the first size.
  resized();
  scroll(list.scrollHeight);
  return { f, el, list, add, scroll, atEnd, latest, said, ticks, row, open, change, grow };
}

describe('bx-timeline that follows a live job (F-058-T02)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('ResizeObserver', Observer);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    // B-084-T20: jsdom's frame clock started on fake time here; it ends only if it runs once more.
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it('keeps the newest row in view while the reader is at the end', () => {
    const { add, atEnd, latest } = setup();
    add(NEXT);
    expect(atEnd()).toBe(true);
    expect(latest()).toBeNull();
  });

  it('stops when the reader scrolls up, counts what is new and jumps back to it', () => {
    const { f, list, add, scroll, atEnd, latest } = setup();
    scroll(20);
    add(NEXT, LAST);
    expect(list.scrollTop).toBe(20);
    expect(latest()!.textContent!.trim()).toBe('Jump to latest (2 new)');
    latest()!.click();
    f.detectChanges();
    expect(atEnd()).toBe(true);
    expect(latest()).toBeNull();
    expect(document.activeElement).toBe(list);
    add({ ...NEXT, id: '8', kind: 'commit' });
    expect(atEnd()).toBe(true);
  });

  it('notices a reader who scrolls up before the browser has reported the jump to the end', () => {
    const { list, add, scroll, latest } = setup();
    add(NEXT);
    // Up 30 px from the new end, still below where the end was before.
    scroll(list.scrollTop - 30);
    expect(latest()).not.toBeNull();
  });

  it('keeps the end in view when the rows grow without a new action, unless the reader is elsewhere', () => {
    const { list, scroll, atEnd, latest, grow } = setup();
    grow(80);
    expect(atEnd()).toBe(true);
    expect(latest()).toBeNull();
    scroll(20);
    grow(80);
    expect(list.scrollTop).toBe(20);
  });

  it('stays with a row the reader opens, though the browser reports its height first', () => {
    const { list, atEnd, latest, row, open } = setup();
    const top = list.scrollTop;
    row('5').querySelector('summary')!.click();
    row('5').querySelector('details')!.open = true;
    resized();
    expect(list.scrollTop).toBe(top);
    open('5');
    vi.advanceTimersByTime(5000);
    expect(list.scrollTop).toBe(top);
    expect(atEnd()).toBe(false);
    expect(latest()).not.toBeNull();
  });

  it('goes on following when an opened row only wraps, was hidden, or is above the view', () => {
    const { row, open, grow, list, atEnd, latest, scroll } = setup();
    let box = { top: 0, width: 300, height: 100 };
    row('5').getBoundingClientRect = () => box as DOMRect;
    list.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
    open('5');
    scroll(list.scrollHeight);
    vi.advanceTimersByTime(1000);
    for (const next of [
      { top: 0, width: 200, height: 160 },
      { top: 0, width: 200, height: 0 },
      { top: 0, width: 200, height: 160 },
      { top: -200, width: 200, height: 160 },
      { top: -200, width: 200, height: 500 },
    ]) {
      box = next;
      grow(50);
      expect(atEnd(), JSON.stringify(next)).toBe(true);
    }
    box = { top: 0, width: 200, height: 700 };
    const kept = list.scrollTop;
    grow(200);
    expect(list.scrollTop).toBe(kept);
    expect(latest()).not.toBeNull();
  });

  it('goes on following when a new action joins the run the reader opened', () => {
    const { add, row, open, list, atEnd, latest, scroll } = setup();
    add(NEXT, { ...NEXT, id: '8' });
    open('6');
    scroll(list.scrollHeight);
    vi.advanceTimersByTime(1000);
    let height = 100;
    row('6').getBoundingClientRect = () => ({ top: 0, width: 300, height }) as DOMRect;
    add({ ...NEXT, id: '9' });
    height = 140;
    resized();
    expect(row('9')).not.toBeNull();
    expect(atEnd()).toBe(true);
    expect(latest()).toBeNull();
  });

  it('goes back to following when a click in the list opened nothing', () => {
    const { list, atEnd, grow } = setup();
    list.click();
    grow(80);
    vi.advanceTimersByTime(1000);
    expect(atEnd()).toBe(true);
  });

  it('notices a reader who scrolls up in the same frame as the jump to the end', () => {
    const { list, add, scroll, latest } = setup();
    const top = list.scrollTop;
    // A smooth jump: the list is still where it was when the reader's wheel turns.
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    list.scrollTo = () => undefined;
    add(NEXT);
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -40 }));
    // One report for the jump down and the move up: lower than the last one, and short of the end.
    scroll(top + 10);
    expect(list.scrollHeight - 100 - list.scrollTop).toBeGreaterThan(24);
    expect(latest()).not.toBeNull();
  });

  it('shows the way back without a count while nothing is new', () => {
    const { scroll, latest } = setup();
    scroll(20);
    expect(latest()!.textContent!.trim()).toBe('Jump to latest');
  });

  it('says new actions politely, at most once every five seconds', () => {
    const { f, el, add, said } = setup();
    expect(el.querySelector('.bx-tl-said')!.getAttribute('aria-live')).toBe('polite');
    expect(said()).toBe('');
    add(NEXT);
    expect(said()).toBe('Edit src/mast.ts');
    add(LAST);
    add({ ...NEXT, id: '8', kind: 'commit', title: 'Mast' });
    expect(said()).toBe('Edit src/mast.ts');
    vi.advanceTimersByTime(5000);
    f.detectChanges();
    expect(said()).toBe('2 updates: Commit Mast');
  });

  it('stays where the reader opened a row, once the end is out of view', () => {
    const { list, add, open, latest } = setup();
    open('4');
    const kept = list.scrollTop;
    add(NEXT);
    expect(list.scrollTop).toBe(kept);
    expect(latest()!.textContent!.trim()).toBe('Jump to latest (1 new)');
  });

  it('stays after Expand all', () => {
    const { f, el, list, add } = setup();
    el.querySelector<HTMLButtonElement>('button[aria-label="Expand all"]')!.click();
    f.detectChanges();
    const kept = list.scrollTop;
    add(NEXT);
    expect(list.scrollTop).toBe(kept);
  });

  it('stays with the row a tick opened, and goes on following the newest one', async () => {
    const { f, list, add, ticks, atEnd } = setup();
    ticks()[2]!.click();
    f.detectChanges();
    await f.whenStable();
    list.dispatchEvent(new Event('scroll'));
    const kept = list.scrollTop;
    add(NEXT);
    expect(list.scrollTop).toBe(kept);
    list.scrollTop = list.scrollHeight;
    list.dispatchEvent(new Event('scroll'));
    add(LAST);
    expect(atEnd()).toBe(true);
  });

  it('does not move for a list that is the same, and follows a new row that opens itself', () => {
    const { f, list, add, atEnd } = setup();
    list.scrollTop = list.scrollTop - 10;
    const kept = list.scrollTop;
    f.componentInstance.actions.update((a) => [...a]);
    f.detectChanges();
    expect(list.scrollTop).toBe(kept);
    add({ ...LAST, kind: 'error', result: 'exit 1' });
    expect(atEnd()).toBe(true);
  });

  it('keeps the focus when the focused row or tick folds into a run', () => {
    const { add, row, ticks } = setup();
    add(NEXT);
    row('6').querySelector('summary')!.focus();
    add({ ...NEXT, id: '8' });
    expect(document.activeElement).toBe(row('fold:6').querySelector('summary'));
    add(LAST);
    ticks().at(-1)!.focus();
    add({ ...LAST, id: '9' });
    expect(document.activeElement).toBe(ticks().at(-1));
    expect(ticks().at(-1)!.getAttribute('aria-label')).toContain('ran 2 commands');
  });

  it('leaves the focus alone when the reader had moved it away', async () => {
    const { add, row } = setup();
    add(NEXT);
    const summary = row('6').querySelector('summary')!;
    summary.focus();
    summary.blur();
    await Promise.resolve();
    add({ ...NEXT, id: '8' });
    expect(document.activeElement).toBe(document.body);
  });

  it('says a failure and a question that come from a running action, not a plain end', () => {
    const { f, add, change, said } = setup();
    add({ ...LAST, running: true });
    expect(said()).toBe('Run command npm run build');
    add({ ...NEXT, id: '8', running: true });
    change('7', { kind: 'test-fail', running: false, result: '2 failed' });
    change('8', { running: false, result: '+1 −0' });
    vi.advanceTimersByTime(5000);
    f.detectChanges();
    expect(said()).toBe('2 updates: Tests failed npm run build, 2 failed');
    change('8', { result: '+2 −0' });
    vi.advanceTimersByTime(5000);
    f.detectChanges();
    expect(said()).toBe('2 updates: Tests failed npm run build, 2 failed');
  });

  it('says the same words again when the same thing happens twice', () => {
    const { f, el, add } = setup();
    const raw = () => el.querySelector('.bx-tl-said')!.textContent;
    add(NEXT);
    const first = raw();
    add({ ...NEXT, id: '8' });
    vi.advanceTimersByTime(5000);
    f.detectChanges();
    expect(raw()!.trim()).toBe(first!.trim());
    expect(raw()).not.toBe(first);
  });

  it('says the first action of a job that starts empty', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.actions.set([]);
    f.detectChanges();
    f.componentInstance.actions.set([NEXT]);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.bx-tl-said')!.textContent!.trim()).toBe('Edit src/mast.ts');
  });

  it('starts a different job at its end, without announcing it', () => {
    const { f, scroll, atEnd, latest, said } = setup();
    scroll(20);
    f.componentInstance.actions.set(ACTIONS.map((a) => ({ ...a, id: 'other-' + a.id })));
    f.detectChanges();
    expect(atEnd()).toBe(true);
    expect(latest()).toBeNull();
    expect(said()).toBe('');
  });

  it('draws a running action in words, and ends it in the same row', () => {
    const { f, el, add } = setup();
    add({ ...LAST, running: true });
    const row = () => el.querySelector<HTMLElement>('bx-timeline-item[data-action-id="7"]')!;
    const before = row();
    expect(before.querySelector('.bx-tl-result')!.textContent!.trim()).toBe('running');
    f.componentInstance.actions.update((a) =>
      a.map((x) => (x.id === '7' ? { ...LAST, result: 'exit 0' } : x)),
    );
    f.detectChanges();
    expect(row()).toBe(before);
    expect(row().querySelector('.bx-tl-result')!.textContent!.trim()).toBe('exit 0');
  });

  it('keeps a row the reader opened in sight when a second one folds it', () => {
    const { f, el, add } = setup();
    add(NEXT);
    const details = el.querySelector<HTMLDetailsElement>('[data-action-id="6"] details')!;
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    add({ ...NEXT, id: '8', title: 'src/queue.ts' });
    f.detectChanges();
    const fold = el.querySelector<HTMLElement>('[data-fold="fold:6"]')!;
    expect(fold.querySelector('details')!.open).toBe(true);
  });
});

describe('bx-timeline-ticks (F-058-T02)', () => {
  afterEach(() => document.body.replaceChildren());

  it('draws one named tick per row, its state in words and as a shape', () => {
    const { ticks } = setup();
    expect(ticks().map((t) => t.getAttribute('aria-label'))).toEqual([
      'read 2 files, 09:00',
      'Tests failed: npm test, 12 passed, 2 failed, 09:02',
      'Tests passed: npm test, 14 passed, 09:03',
      'Waiting for the owner: Which queue?, 09:04',
    ]);
    expect(ticks().map((t) => t.dataset['state'])).toEqual(['neutral', 'danger', 'ok', 'warn']);
    expect(ticks().map((t) => t.title)).toEqual(ticks().map((t) => t.getAttribute('aria-label')));
  });

  it('names a running action so', () => {
    const { add, ticks } = setup();
    add({ ...LAST, running: true });
    expect(ticks().at(-1)!.dataset['state']).toBe('running');
    expect(ticks().at(-1)!.getAttribute('aria-label')).toBe(
      'Run command: npm run build, running, 09:06',
    );
  });

  it('is one tab stop, on the newest tick first, with the arrow keys, Home and End inside', () => {
    const { f, el, ticks } = setup();
    expect(el.querySelector('bx-timeline-ticks [role="group"]')!.getAttribute('aria-label')).toBe(
      'Overview',
    );
    const stops = () => ticks().map((t) => t.tabIndex);
    expect(stops()).toEqual([-1, -1, -1, 0]);
    ticks()[3]!.focus();
    const press = (key: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
      f.detectChanges();
      return ticks().indexOf(document.activeElement as HTMLButtonElement);
    };
    expect(press('ArrowLeft')).toBe(2);
    expect(stops()).toEqual([-1, -1, 0, -1]);
    expect(press('Home')).toBe(0);
    expect(press('ArrowLeft')).toBe(0);
    expect(press('ArrowRight')).toBe(1);
    expect(press('End')).toBe(3);
  });

  it('opens and focuses the row of the tick picked, a folded run too', async () => {
    const { f, el, ticks } = setup();
    for (const [tick, id] of [
      [2, '[data-action-id="4"]'],
      [0, '[data-fold="fold:1"]'],
    ] as const) {
      ticks()[tick]!.click();
      f.detectChanges();
      await f.whenStable();
      const row = el.querySelector<HTMLElement>(`bx-timeline-item${id}`)!;
      expect(row.querySelector('details')!.open).toBe(true);
      expect(document.activeElement).toBe(row.querySelector('summary'));
    }
  });

  it('compact, is one picture named in words, with nothing to press', () => {
    const { el } = setup();
    const compact = el.querySelector<HTMLElement>('bx-timeline-ticks[compact]')!;
    expect(compact.querySelector('button')).toBeNull();
    const picture = compact.querySelector('[role="img"]')!;
    expect(picture.getAttribute('aria-label')).toBe('At a glance: 5 actions, 1 failed, 1 waiting');
    expect(picture.querySelectorAll('[data-state]').length).toBe(4);
  });

  it('compact, counts actions, not rows, one alone too, and says what runs', () => {
    const { f, el } = setup();
    const name = () =>
      el.querySelector('bx-timeline-ticks[compact] [role="img"]')!.getAttribute('aria-label');
    f.componentInstance.actions.set([{ ...LAST, running: true }]);
    f.detectChanges();
    expect(name()).toBe('At a glance: 1 action, 1 running');
    f.componentInstance.actions.set(ACTIONS.slice(0, 2));
    f.detectChanges();
    expect(name()).toBe('At a glance: 2 actions');
  });
});

// B-084-T20: the spec files of a worker share one window; the next ones need its frames.
it('gives the window its frames back after the fake time (B-084-T20)', async () => {
  await new Promise((done) => requestAnimationFrame(done));
});
