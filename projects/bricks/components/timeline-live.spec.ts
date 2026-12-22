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

function setup() {
  const f = TestBed.createComponent(Host);
  document.body.append(f.nativeElement);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const list = el.querySelector<HTMLElement>('.bx-tl-list')!;
  // jsdom lays nothing out: a list 100 px high over 40 px per row.
  let top = 0;
  Object.defineProperties(list, {
    clientHeight: { get: () => 100 },
    scrollHeight: { get: () => 40 * list.querySelectorAll('bx-timeline-item').length },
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
  scroll(list.scrollHeight);
  return { f, el, list, add, scroll, atEnd, latest, said, ticks };
}

describe('bx-timeline that follows a live job (F-058-T02)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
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
    expect(said()).toBe('2 new actions, latest: Commit Mast');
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
    expect(picture.getAttribute('aria-label')).toBe('At a glance: 4 actions, 1 failed');
    expect(picture.querySelectorAll('[data-state]').length).toBe(4);
  });
});
