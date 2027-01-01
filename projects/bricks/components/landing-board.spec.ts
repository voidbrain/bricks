import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { landingArrows } from './landing-arrows';
import { BxLandingBoard, type LandingLander } from './landing-board';
import { BxRiver, type RiverTrain } from './river';
import type { RiverReturn } from './river-returns';

// F-033-T43, reworked by F-033-T49 to the layout the owner approved 2026-12-22: one lander card per repository, its
// trains stacked above it, arrows up from the river's own queue columns.
const words = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

function train(id: string, label: string): LandingLander['trains'][number] {
  return {
    id,
    label,
    state: 'running',
    expectedMerge: '~11:20',
    prs: [
      { label: '#1', state: 'passed', from: 'Queue A' },
      { label: '#2', state: 'running', checksDone: 2, checksTotal: 5 },
    ],
    jobs: [
      { name: 'check', state: 'passed' },
      { name: 'build', state: 'running' },
    ],
  };
}

const landers: readonly LandingLander[] = [
  {
    id: 'red',
    repository: 'repo-red',
    mark: '◆',
    queues: ['Queue A', 'Queue B', 'Queue D'],
    waiting: [
      { label: '#9', why: 'checks 9 of 14', state: 'running', from: 'Queue A' },
      { label: '#8', why: 'in review' },
    ],
    trains: [train('t1', 'Train 1'), train('t2', 'Train 2')],
    noTrain: 'No train yet',
  },
  {
    id: 'blue',
    repository: 'repo-blue',
    queues: ['Queue B'],
    waiting: [],
    trains: [{ ...train('t3', 'Train 3'), state: 'failed', jobs: [], expectedMerge: undefined }],
    noTrain: 'No train yet',
  },
  {
    id: 'green',
    repository: 'repo-green',
    queues: ['Queue A', 'Queue C'],
    waiting: [{ label: '#5', why: 'sent back', state: 'failed' }],
    trains: [],
    noTrain: 'No train yet',
    noTrainReason: '1 PR waits for its checks',
  },
];

function make(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(BxLandingBoard);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return fixture;
}

describe('BxLandingBoard', () => {
  it('draws one lander per repository with its trains above it, the nearest landing first', () => {
    const el: HTMLElement = make({ landers }).nativeElement;
    const repos = [...el.querySelectorAll('[data-repo]')];
    expect(repos.map((r) => r.getAttribute('data-repo'))).toEqual(['red', 'blue', 'green']);
    for (const repo of repos)
      expect([...repo.querySelectorAll('section')].map((s) => s.dataset['row'])).toEqual([
        'trains',
        'landers',
      ]);
    expect(
      [...repos[0]!.querySelectorAll('[data-train-id]')].map((t) =>
        t.getAttribute('data-train-id'),
      ),
    ).toEqual(['t1', 't2']);
  });

  it("says a lander's PRs, where each comes from and why it waits, and how many wait", () => {
    const el: HTMLElement = make({ landers }).nativeElement;
    const lander = el.querySelector('[data-repo="red"] [data-row="landers"]')!;
    expect(words(lander.querySelector('.bx-lb-head'))).toBe('◆ repo-red 2 waiting');
    expect([...lander.querySelectorAll('li')].map(words)).toEqual([
      '#9 Queue A checks 9 of 14',
      '#8 in review',
    ]);
    expect([...lander.querySelectorAll('li')].map((r) => r.getAttribute('data-state'))).toEqual([
      'running',
      'waiting',
    ]);
    expect(words(el.querySelector('[data-repo="blue"] [data-row="landers"] .bx-lb-head'))).toBe(
      'repo-blue',
    );
  });

  it("says a train's checks and merge time beside its name, with a meter of its jobs", () => {
    const el: HTMLElement = make({ landers }).nativeElement;
    const t1 = el.querySelector('[data-train-id="t1"]')!;
    expect(words(t1.querySelector('.bx-lb-head'))).toBe('◆ Train 1 checks 1 of 2 · ~11:20');
    expect(t1.querySelector('bx-meter')?.getAttribute('aria-valuetext')).toBe('checks 1 of 2');
    expect([...t1.querySelectorAll('li')].map(words)).toEqual([
      '#1 Queue A passed',
      '#2 checks 2 of 5',
    ]);
    const t3 = el.querySelector('[data-train-id="t3"]')!;
    expect(words(t3.querySelector('.bx-lb-head'))).toBe('Train 3 failed');
    expect(t3.querySelector('bx-meter')).toBeNull();
  });

  it('says why a repository has no train, in the host words', () => {
    const el: HTMLElement = make({ landers }).nativeElement;
    const none = el.querySelector('[data-repo="green"] [data-empty]');
    expect(words(none)).toBe('No train yet 1 PR waits for its checks');
  });

  it('has no row of queue names; outside a river it says the queues in words, with no queue arrow', () => {
    const el: HTMLElement = make({
      landers,
      labels: { fedBy: 'riceve da', board: 'Bacheca' },
    }).nativeElement;
    const from = el.querySelector('[data-repo="red"] .bx-lb-from')!;
    expect(words(from)).toBe('riceve da Queue A, Queue B, Queue D');
    expect(from.classList.contains('bx-sr-only')).toBe(false);
    expect(el.querySelector('[data-arrow="queue"]')).toBeNull();
    expect(el.getAttribute('aria-label')).toBe('Bacheca');
  });

  it('draws nothing with no landers', () => {
    const el: HTMLElement = make({ landers: [] }).nativeElement;
    expect(el.children.length).toBe(0);
  });

  // B-093 (for 𖣂 NERV:F-238-T04): the repository name is a heading at the level the host's page needs.
  it('names each repository in a heading, level 4 unless the host sets another from 2 to 6', () => {
    const f = make({ landers });
    const levels = () =>
      [...(f.nativeElement as HTMLElement).querySelectorAll('[role="heading"]')].map((h) => [
        h.getAttribute('aria-level'),
        words(h),
      ]);
    expect(levels()).toEqual([
      ['4', '◆ repo-red'],
      ['4', 'repo-blue'],
      ['4', 'repo-green'],
    ]);
    for (const [given, drawn] of [
      [2, '2'],
      ['5', '5'],
      [9, '4'],
      ['x', '4'],
      [undefined, '4'],
    ] as const) {
      f.componentRef.setInput('headingLevel', given);
      f.detectChanges();
      expect(levels()[0]![0], String(given)).toBe(drawn);
    }
  });
});

@Component({
  imports: [BxLandingBoard, BxRiver],
  template: `
    <bx-river [queues]="queues" [batches]="[]" [trains]="trains()" [returns]="returns()" nowLabel="now">
      <bx-landing-board bx-river-landing [landers]="landers()" [stacked]="stacked()" />
    </bx-river>
  `,
})
class RiverHost {
  readonly queues = ['Queue A', { name: 'Queue B', start: 'tomorrow' }, 'Queue C', 'Queue D'];
  readonly trains = signal<readonly RiverTrain[]>([train('t1', 'Train 1')]);
  readonly landers = signal(landers);
  readonly returns = signal<readonly RiverReturn[]>([]);
  readonly stacked = signal(true);
}

// F-033-T49: the board replaces the river's Landing zone, and stands between the past and the now line.
describe('BxLandingBoard in a river (F-033-T49)', () => {
  // Review of #600, 2026-12-22: any lander hid the train of a repository without one.
  it('leaves the Landing zone the trains no lander on the board has', () => {
    const f = TestBed.createComponent(RiverHost);
    f.componentInstance.trains.set([train('t1', 'Train 1'), train('t9', 'Train 9')]);
    f.detectChanges();
    f.detectChanges();
    const zone = (f.nativeElement as HTMLElement).querySelector('[data-zone="landing"]')!;
    expect(zone).not.toBeNull();
    expect(
      [...zone.querySelectorAll('[data-train-id]')].map((t) => t.getAttribute('data-train-id')),
    ).toEqual(['t9']);
    expect(words(zone.querySelector('.bx-rv-landing-count'))).toContain('train 9');
    expect(words(zone.querySelector('.bx-rv-landing-count'))).not.toContain('train 1');
  });

  it('takes the place of the Landing zone while it has a lander, and gives it back', () => {
    const f = TestBed.createComponent(RiverHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const slot = () => el.querySelector<HTMLElement>('.bx-rv-landing-slot')!;
    expect(el.querySelector('[data-zone="landing"]')).toBeNull();
    expect(getComputedStyle(slot()).display).not.toBe('none');
    f.componentInstance.landers.set([]);
    f.detectChanges();
    expect(el.querySelector('[data-zone="landing"]')).not.toBeNull();
    expect(getComputedStyle(slot()).display).toBe('none');
  });

  // F-033-T55 (approved by the owner 2026-12-22).
  it('says on a card who fixes what went back, that it is fixed outside the queues, or that it is not in a queue, with a dashed chip and no line', () => {
    const f = TestBed.createComponent(RiverHost);
    f.componentInstance.returns.set([
      { kind: 'fix', what: '#8', from: { id: 'red', label: 'repo-red' } },
      { kind: 'fix', what: '#9', from: { id: 'red', label: 'repo-red' }, outside: true },
      {
        kind: 'fix',
        what: '#2',
        from: { id: 't3', label: 'Train 3' },
        to: { id: 'x', label: 'B·7' },
      },
    ]);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const said = (card: string) =>
      [...el.querySelectorAll(`${card} .bx-lb-return`)].map((p) => [
        words(p),
        p.classList.contains('bx-sr-only'),
      ]);
    // B-121 (deliberate change, the owner of 𖣂 NERV 2026-12-23: "not in a queue"): it said "nobody on it".
    expect(said('[data-lander-id="red"]')).toEqual([
      ['#8 sent back · not in a queue', false],
      ['#9 fixed outside the queues', false],
    ]);
    // B·7 is not in the river: no line, so the words show.
    expect(said('[data-train-id="t3"]')).toEqual([['#2 fixed in B·7', false]]);
    f.componentInstance.stacked.set(false);
    f.detectChanges();
    const chips = [...el.querySelectorAll('[data-lander-id="red"] .bx-lb-chip')];
    expect(chips.map((c) => c.hasAttribute('data-nobody'))).toEqual([false, true]);
  });

  it('says "fed by" to a screen reader only where the arrows show it', () => {
    const f = TestBed.createComponent(RiverHost);
    f.componentInstance.landers.set([landers[0]!, { ...landers[1]!, queues: ['Queue Z'] }]);
    f.detectChanges();
    const hidden = [...(f.nativeElement as HTMLElement).querySelectorAll('.bx-lb-from')].map((p) =>
      p.classList.contains('bx-sr-only'),
    );
    expect(hidden).toEqual([true, false]);
  });
});

describe('landingArrows (F-033-T49)', () => {
  const heads = new Map(
    ['A', 'B', 'C', 'D'].map((q, i) => [q, { x: 100 + 300 * i, width: 200, top: 200 }] as const),
  );
  const at = (i: number, queues: string[]) => ({ x: 100 + 300 * i, bottom: 100, queues });

  it('goes straight up from the queue below a lander, and over a lane of its own from the others', () => {
    const arrows = landingArrows([at(0, ['A', 'C']), at(1, ['B']), at(2, ['A'])], heads);
    expect(arrows.map((a) => [a.lander, a.queue])).toEqual([
      [0, 'A'],
      [0, 'C'],
      [1, 'B'],
      [2, 'A'],
    ]);
    expect(arrows[0]!.points).toEqual([
      [100, 200],
      [100, 100],
    ]);
    expect(arrows[2]!.points).toEqual([
      [400, 200],
      [400, 100],
    ]);
    const lane = (i: number) => arrows[i]!.points[1]![1];
    for (const i of [1, 3]) {
      expect(lane(i)).toBeGreaterThan(100);
      expect(lane(i)).toBeLessThan(200);
      expect(arrows[i]!.points[0]![1]).toBe(200);
      expect(arrows[i]!.points.at(-1)![1]).toBe(100);
    }
    expect(lane(1)).not.toBe(lane(3));
  });

  it('never leaves a column on the centre line another lander is entered by, nor two landers on one x', () => {
    const all = [0, 1, 2, 3].map((i) => at(i, ['A', 'B', 'C', 'D']));
    const starts = landingArrows(all, heads).map((a) => [a.queue, a.points[0]![0]] as const);
    for (const q of heads.keys()) {
      const xs = starts.filter(([name]) => name === q).map(([, x]) => x);
      expect(new Set(xs).size).toBe(4);
      for (const x of xs) expect(Math.abs(x - heads.get(q)!.x)).toBeLessThan(100);
    }
  });

  it('leaves out a queue the river has no column for', () => {
    expect(landingArrows([at(0, ['Z'])], heads)).toEqual([]);
  });
});

// F-033-T50 (for 𖣂 NERV:F-238-T04): what the river's Landing zone has and the board lacked, each only when given.
describe('BxLandingBoard details (F-033-T50)', () => {
  const pr = (over: object) => ({ label: '#1', state: 'passed' as const, ...over });
  const one = (waiting: object, over: object): readonly LandingLander[] => [
    {
      ...landers[0]!,
      waiting: [{ label: '#9', why: 'sent back', state: 'failed', ...waiting }],
      trains: [{ ...train('t1', 'Train 1'), ...over }],
    },
  ];

  it('links a waiting PR and a train PR to the address the host gives, in a new tab', () => {
    const el: HTMLElement = make({
      labels: { newTab: 'si apre in una nuova scheda' },
      landers: one(
        { href: 'https://git.example.test/pull/9' },
        { prs: [pr({ href: 'http://git.example.test/pull/1' })] },
      ),
    }).nativeElement;
    expect(
      [...el.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.target, a.rel, words(a)]),
    ).toEqual([
      ['http://git.example.test/pull/1', '_blank', 'noopener', '#1 si apre in una nuova scheda'],
      ['https://git.example.test/pull/9', '_blank', 'noopener', '#9 si apre in una nuova scheda'],
    ]);
  });

  it.each(['javascript:alert(1)', 'data:text/html,x', 'mailto:a@example.test', '/pull/9', ''])(
    'draws no link for %j: only http and https',
    (href) => {
      const el: HTMLElement = make({
        landers: one({ href }, { prs: [pr({ href })] }),
      }).nativeElement;
      expect(el.querySelector('a')).toBeNull();
      expect([...el.querySelectorAll('li.bx-lb-row')].map(words)).toEqual([
        '#1 passed',
        '#9 sent back',
      ]);
    },
  );

  it("names the failed checks of a waiting PR, a train and a train's PR in the host's words", () => {
    const labels = {
      failedChecks: 'controlli falliti:',
      checkFailed: '{count} controllo fallito',
      checksFailed: '{count} controlli falliti',
    };
    const f = make({
      labels,
      landers: one(
        { failedChecks: ['lint'] },
        {
          state: 'failed',
          failedChecks: ['browser 3', 'build'],
          prs: [pr({ state: 'failed', failedChecks: ['unit', 'lint'] })],
        },
      ),
    });
    const el: HTMLElement = f.nativeElement;
    expect([...el.querySelectorAll('li.bx-lb-row')].map(words)).toEqual([
      '#1 controlli falliti: unit, lint',
      '#9 sent back · controlli falliti: lint',
    ]);
    const card = el.querySelector('[data-train-id="t1"]')!;
    expect(words(card.querySelector('.bx-lb-head'))).toBe('◆ Train 1 2 controlli falliti · ~11:20');
    expect(words(card.querySelector('.bx-lb-failed'))).toBe('controlli falliti: browser 3, build');
    f.componentRef.setInput('landers', one({}, { state: 'failed', failedChecks: ['build'] }));
    f.detectChanges();
    expect(words(el.querySelector('[data-train-id="t1"] .bx-lb-head'))).toBe(
      '◆ Train 1 1 controllo fallito · ~11:20',
    );
  });

  // F-033-T53: the Landing zone's failed job linked to its run; the board keeps that on the check's name.
  it("links a failed check's name to its run, for http and https only", () => {
    const run = { name: 'browser 3', href: 'https://git.example.test/runs/3' };
    const bad = { name: 'lint', href: 'javascript:alert(1)' };
    const el: HTMLElement = make({
      landers: one(
        { failedChecks: [run, 'build'] },
        {
          state: 'failed',
          failedChecks: [run, bad],
          prs: [pr({ state: 'failed', failedChecks: [bad, run] })],
        },
      ),
    }).nativeElement;
    const links = [...el.querySelectorAll('a')];
    expect(links.map((a) => [a.getAttribute('href'), a.target, a.rel, words(a)])).toEqual(
      Array.from({ length: 2 }, () => [
        'https://git.example.test/runs/3',
        '_blank',
        'noopener',
        'browser 3 opens in a new tab',
      ]),
    );
    // Its PR names both, so the train does not say them again (review of #601).
    expect(el.querySelector('.bx-lb-failed')).toBeNull();
    expect([...el.querySelectorAll('li.bx-lb-row')].map(words)).toEqual([
      '#1 failed checks: lint, browser 3 opens in a new tab',
      '#9 sent back · failed checks: browser 3 opens in a new tab, build',
    ]);
    expect(words(el.querySelector('[data-train-id="t1"] .bx-lb-head'))).toContain(
      '2 checks failed',
    );
  });

  // Review of #601, 2026-12-22: a list that changed gave the focused link to another PR.
  it('keeps a focused link on its own PR as the list before it changes', () => {
    const w = (n: number) => ({
      label: `#${n}`,
      why: 'in review',
      href: `https://git.example.test/pull/${n}`,
    });
    const p = (n: number) => pr({ label: `#${n}`, href: `https://git.example.test/pull/${n}` });
    const board = (waiting: number[], prs: number[]) => [
      {
        ...landers[0]!,
        waiting: waiting.map(w),
        trains: [{ ...train('t1', 'Train 1'), prs: prs.map(p) }],
      },
    ];
    const f = make({ landers: board([1, 2, 3], [4, 5]) });
    const el: HTMLElement = f.nativeElement;
    document.body.append(el);
    for (const n of [2, 5]) {
      f.componentRef.setInput('landers', board([1, 2, 3], [4, 5]));
      f.detectChanges();
      el.querySelector<HTMLElement>(`a[href$="/${n}"]`)!.focus();
      f.componentRef.setInput('landers', board([2, 3], [5]));
      f.detectChanges();
      expect(document.activeElement?.getAttribute('href')).toBe(
        `https://git.example.test/pull/${n}`,
      );
    }
    el.remove();
  });

  it('shows five PRs of a long list, those needing work among them, and the rest on demand', () => {
    const many = Array.from({ length: 200 }, (_, i) => ({
      label: `#${i + 1}`,
      why: i === 150 ? 'sent back' : 'in review',
      state: i === 150 ? ('sent-back' as const) : ('waiting' as const),
    }));
    const f = make({
      labels: { more: 'altre {count}', less: 'mostra meno' },
      landers: [{ ...landers[0]!, waiting: many, trains: [] }],
    });
    const el: HTMLElement = f.nativeElement;
    const rows = () => [...el.querySelectorAll('.bx-lb-row')].map((r) => words(r)!.split(' ')[0]);
    expect(rows()).toEqual(['#1', '#2', '#3', '#4', '#151']);
    expect(words(el.querySelector('.bx-lb-meta'))).toBe('200 waiting');
    const more = el.querySelector<HTMLButtonElement>('button.bx-lb-more')!;
    expect([words(more), more.getAttribute('aria-expanded')]).toEqual(['altre 195', 'false']);
    more.click();
    f.detectChanges();
    expect(rows().length).toBe(200);
    expect(el.querySelector('button.bx-lb-more')).toBe(more);
    expect([words(more), more.getAttribute('aria-expanded')]).toEqual(['mostra meno', 'true']);
  });

  // Second review of #603, 2026-12-22.
  it('says how many of the PRs behind "+N more" need work', () => {
    const list = (bad: number) =>
      Array.from({ length: 12 }, (_, i) => ({
        label: `#${i + 1}`,
        why: 'x',
        state: i < bad ? ('sent-back' as const) : ('waiting' as const),
      }));
    const more = (bad: number) =>
      words(
        make({
          landers: [{ ...landers[0]!, waiting: list(bad), trains: [] }],
        }).nativeElement.querySelector('.bx-lb-more'),
      );
    expect(more(5)).toBe('+7 more');
    expect(more(6)).toBe('+7 more · 1 needs work');
    expect(more(8)).toBe('+7 more · 3 need work');
  });

  it('gives a PR sent back another icon than a failed one, and a cut text its whole words', () => {
    const el: HTMLElement = make({
      landers: one(
        { state: 'sent-back', from: 'Queue A', failedChecks: ['lint'] },
        { prs: [pr({ state: 'failed', from: 'Queue B' })] },
      ),
    }).nativeElement;
    const sent = el.querySelector('.bx-lb-row[data-state="sent-back"]')!;
    const failed = el.querySelector('.bx-lb-row[data-state="failed"]')!;
    const drawn = (row: Element) => row.querySelector('bx-icon svg')!.innerHTML;
    expect(drawn(sent)).not.toBe(drawn(failed));
    expect(sent.querySelector('.bx-lb-word')!.getAttribute('title')).toBe(
      'sent back · failed checks: lint',
    );
    expect(sent.querySelector('.bx-lb-origin')!.getAttribute('title')).toBe('Queue A');
    expect(failed.querySelector('.bx-lb-word')!.getAttribute('title')).toBe('failed');
    expect(el.querySelector('.bx-lb-lander .bx-lb-name')!.getAttribute('title')).toBe('repo-red');
  });

  // F-033-T54 (compact look approved by the owner 2026-12-22, for 𖣂 NERV:F-238-T04).
  describe('compact (F-033-T54)', () => {
    const run = { name: 'browser 3', href: 'https://git.example.test/runs/3' };
    const board = (waiting: number) =>
      one(
        {},
        {
          state: 'failed',
          failedChecks: [run],
          jobs: [{ name: 'a', state: 'failed' }],
          prs: [
            pr({ label: '#1', from: 'Queue A' }),
            pr({ label: '#2', state: 'failed', failedChecks: [run] }),
          ],
        },
      ).map((l) => ({
        ...l,
        waiting: Array.from({ length: waiting }, (_, i) => ({
          label: `#${i + 10}`,
          why: i === 4 ? 'sent back' : 'in review',
          state: i === 4 ? ('sent-back' as const) : ('waiting' as const),
          from: 'Queue B',
          href: `https://git.example.test/pull/${i + 10}`,
        })),
      }));

    it('draws a lander as its name, how many wait and one chip per PR, the rest behind "+N"', () => {
      const f = make({ landers: board(6), stacked: false });
      const lander = (f.nativeElement as HTMLElement).querySelector('.bx-lb-lander')!;
      expect(words(lander.querySelector('.bx-lb-head'))).toBe('◆ repo-red 6 waiting');
      const chips = () => [...lander.querySelectorAll('.bx-lb-chip')];
      expect(chips().map((c) => c.getAttribute('data-state'))).toEqual([
        'waiting',
        'waiting',
        'sent-back',
      ]);
      // The state is an icon; its words are for a screen reader and the title.
      expect(words(chips()[2])).toBe('#14 opens in a new tab · Queue B · sent back');
      expect(words(chips()[2]!.querySelector('.bx-lb-chip-words'))).toBe('· Queue B · sent back');
      expect(chips()[2]!.querySelector('.bx-lb-chip-words')!.classList).toContain('bx-sr-only');
      expect(chips()[2]!.getAttribute('title')).toBe('#14 · Queue B · sent back');
      expect(chips()[2]!.querySelector('bx-icon')).not.toBeNull();
      expect(lander.querySelector('.bx-lb-row')).toBeNull();
      const more = lander.querySelector<HTMLButtonElement>('.bx-lb-more')!;
      expect([words(more), more.getAttribute('aria-label')]).toEqual(['+3', '+3 more']);
      more.click();
      f.detectChanges();
      expect(chips().length).toBe(6);
    });

    it('draws a train as its name, checks and bar, and only the PR and check that failed', () => {
      const el: HTMLElement = make({ landers: board(1), stacked: false }).nativeElement;
      const card = el.querySelector('[data-train-id="t1"]')!;
      expect(words(card.querySelector('.bx-lb-head'))).toBe('◆ Train 1 1 check failed · ~11:20');
      expect(card.querySelector('bx-meter')).not.toBeNull();
      expect([...card.querySelectorAll('.bx-lb-row')].map(words)).toEqual([
        '#2 failed checks: browser 3 opens in a new tab',
      ]);
      const fine: HTMLElement = make({ landers, stacked: false }).nativeElement;
      expect(fine.querySelector('[data-train-id="t1"] .bx-lb-row')).toBeNull();
    });

    it('has a Stack button per lander and train when the host asks, and leaves the state to it', () => {
      const f = make({ landers, stackable: true, stacked: ['red', 't2'] });
      const el: HTMLElement = f.nativeElement;
      const toggles = [...el.querySelectorAll<HTMLButtonElement>('.bx-lb-stack')];
      expect(
        toggles.map((b) => [b.getAttribute('aria-label'), b.getAttribute('aria-pressed')]),
      ).toEqual([
        ['Stack Train 1', 'false'],
        ['Stack Train 2', 'true'],
        ['Stack repo-red', 'true'],
        ['Stack Train 3', 'false'],
        ['Stack repo-blue', 'false'],
        ['Stack repo-green', 'false'],
      ]);
      const got: string[] = [];
      f.componentInstance.stackToggle.subscribe((id) => got.push(id));
      toggles[0]!.click();
      toggles[2]!.click();
      f.detectChanges();
      expect(got).toEqual(['t1', 'red']);
      expect(toggles[0]!.getAttribute('aria-pressed')).toBe('false');
      expect(make({ landers }).nativeElement.querySelector('.bx-lb-stack')).toBeNull();
    });
  });

  // Owner, 2026-12-22: "if train is project related should have icon too, like landers".
  it("puts the project's mark before a train's name: the train's own, else its lander's", () => {
    const el: HTMLElement = make({
      landers: one({}, { prs: [] }).map((l) => ({
        ...l,
        trains: [...l.trains, { ...train('t2', 'Train 2'), mark: '●', project: 'repo-two' }],
      })),
    }).nativeElement;
    const name = (id: string) => el.querySelector(`[data-train-id="${id}"] .bx-lb-name`)!;
    expect([words(name('t1')), words(name('t2'))]).toEqual(['◆ Train 1', '● Train 2']);
    expect(name('t1').querySelector('[aria-hidden]')!.textContent).toBe('◆');
    expect(name('t1').getAttribute('title')).toBe('repo-red · Train 1');
    expect(name('t2').getAttribute('title')).toBe('repo-two · Train 2');
    // A screen reader hears the project from the group of trains.
    expect(el.querySelector('[data-row="trains"]')!.getAttribute('aria-label')).toBe(
      'Trains · repo-red',
    );
  });

  it('says nothing of failed checks for an empty list', () => {
    const el: HTMLElement = make({
      landers: one({ failedChecks: [] }, { failedChecks: [], prs: [pr({ failedChecks: [] })] }),
    }).nativeElement;
    expect(words(el)).not.toContain('failed');
  });

  it('opens a train from a named button when the host asks, and takes focus back', () => {
    const f = make({ landers, trainDetails: true, labels: { details: 'dettagli' } });
    const el: HTMLElement = f.nativeElement;
    document.body.append(el);
    const opened: string[] = [];
    f.componentInstance.trainOpen.subscribe((t) => opened.push(t.id));
    const buttons = [...el.querySelectorAll('button')];
    expect(buttons.map((b) => [b.type, words(b)])).toEqual([
      ['button', '◆ Train 1 dettagli'],
      ['button', '◆ Train 2 dettagli'],
      ['button', 'Train 3 dettagli'],
    ]);
    buttons[1]!.click();
    expect(opened).toEqual(['t2']);
    f.componentInstance.focusTrain('t2');
    expect(document.activeElement).toBe(buttons[1]);
    el.remove();
  });

  it("opens a waiting PR by its words where the host asks for it, and says the count in the host's words", () => {
    const waiting = [
      { label: '#9', why: 'not landed · keeper on it', state: 'failed', opens: true },
      { label: '#8', why: 'in review' },
    ] as const;
    const f = make({
      landers: [{ ...landers[0]!, trains: [], waiting, waitingWord: '1 needs work' }],
    });
    const el: HTMLElement = f.nativeElement;
    const opened: string[][] = [];
    f.componentInstance.waitingOpen.subscribe((o) => opened.push([o.lander.id, o.waiting.label]));
    const buttons = [...el.querySelectorAll('button')];
    expect(buttons.map((b) => [b.type, words(b)])).toEqual([
      ['button', '#9 not landed · keeper on it details'],
    ]);
    expect(words(el.querySelector('[data-row="landers"] .bx-lb-meta'))).toBe('1 needs work');
    buttons[0]!.click();
    expect(opened).toEqual([['red', '#9']]);
  });

  it('has nothing focusable when the host asks for no links and no details', () => {
    const el: HTMLElement = make({ landers }).nativeElement;
    expect(el.querySelector('a, button, [tabindex]')).toBeNull();
  });
});

// F-033-T51 (phone drawing the owner approved 2026-12-22): one repository at a time, then the now line and the queues.
describe('BxLandingBoard on a phone (F-033-T51)', () => {
  function phone(run: (f: ReturnType<typeof TestBed.createComponent<RiverHost>>) => void) {
    const real = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(private readonly cb: ResizeObserverCallback) {}
      observe(target: Element) {
        this.cb(
          [{ target, contentRect: { width: 390, height: 0 } } as ResizeObserverEntry],
          this as never,
        );
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      const f = TestBed.createComponent(RiverHost);
      f.detectChanges();
      f.detectChanges();
      run(f);
    } finally {
      globalThis.ResizeObserver = real;
    }
  }
  const tablist = (el: HTMLElement, name: string) =>
    el.querySelector(`[role="tablist"][aria-label="${name}"]`)!;

  it('shows one repository by tabs, a cross on the one whose train failed', () => {
    phone((f) => {
      const el: HTMLElement = f.nativeElement;
      const repos = () =>
        [...el.querySelectorAll('[data-repo]')].map((r) => r.getAttribute('data-repo'));
      const tabs = [...tablist(el, 'Landers').querySelectorAll<HTMLElement>('[role="tab"]')];
      expect(tabs.map(words)).toEqual(['◆ repo-red', 'repo-blue ✗ failed', 'repo-green']);
      expect(repos()).toEqual(['red']);
      tabs[1]!.click();
      f.detectChanges();
      expect(repos()).toEqual(['blue']);
      // The chosen repository leaves: the first one shows.
      f.componentInstance.landers.set([landers[0]!, landers[2]!]);
      f.detectChanges();
      expect(repos()).toEqual(['red']);
    });
  });

  it('stands in place of the Landing zone, with the queue tabs under the now line', () => {
    phone((f) => {
      const el: HTMLElement = f.nativeElement;
      expect(el.querySelector('[data-zone="landing"]')).toBeNull();
      const order = [
        el.querySelector('[data-zone="past"]')!,
        tablist(el, 'Landers'),
        el.querySelector('[data-repo] [data-row="trains"]')!,
        el.querySelector('[data-repo] [data-row="landers"]')!,
        el.querySelector('.bx-lb-from')!,
        el.querySelector('.bx-rv-now')!,
        tablist(el, 'Queues'),
        el.querySelector('[data-zone="running"]')!,
      ];
      for (const [i, n] of order.slice(1).entries())
        expect(
          order[i]!.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING,
          String(i),
        ).toBeTruthy();
      expect(words(el.querySelector('.bx-lb-from'))).toBe('↑ fed by Queue A, Queue B, Queue D');
      expect(el.querySelector('.bx-lb-from')!.classList.contains('bx-sr-only')).toBe(false);
    });
  });

  // Reviews of #600 and #603, 2026-12-22.
  it('ties both rows of tabs to the panel they change, and says a failed train in words', () => {
    phone((f) => {
      const el: HTMLElement = f.nativeElement;
      document.body.append(el);
      for (const [name, inside] of [
        ['Landers', '[data-repo]'],
        ['Queues', '[data-zone="running"]'],
      ] as const) {
        for (const tab of tablist(el, name).querySelectorAll<HTMLElement>('[role="tab"]')) {
          tab.click();
          f.detectChanges();
          const panel = document.getElementById(tab.getAttribute('aria-controls')!)!;
          expect(panel.getAttribute('role')).toBe('tabpanel');
          expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
          expect(panel.querySelector(inside)).not.toBeNull();
          expect(panel.contains(tab)).toBe(false);
        }
      }
      expect(words(tablist(el, 'Landers').querySelectorAll('[role="tab"]')[1])).toBe(
        'repo-blue ✗ failed',
      );
      el.remove();
    });
  });

  it('keeps focus on a queue tab as the last lander leaves and the first one comes', () => {
    phone((f) => {
      const el: HTMLElement = f.nativeElement;
      document.body.append(el);
      const tab = tablist(el, 'Queues').querySelector<HTMLElement>('[role="tab"]')!;
      tab.focus();
      for (const next of [[], landers]) {
        f.componentInstance.landers.set(next);
        f.detectChanges();
        f.detectChanges();
        expect(document.activeElement).toBe(tab);
      }
      el.remove();
    });
  });

  it('folds the PRs of the second train into one line, but not those of a failed one', () => {
    phone((f) => {
      const el: HTMLElement = f.nativeElement;
      const card = (id: string) => el.querySelector(`[data-train-id="${id}"]`)!;
      expect(card('t1').querySelector('details')).toBeNull();
      expect(card('t2').querySelector('details')!.open).toBe(false);
      expect(words(card('t2').querySelector('summary'))).toBe('2 PRs · from Queue A');
      f.componentInstance.landers.set([
        {
          ...landers[0]!,
          trains: [train('t1', 'Train 1'), { ...train('t2', 'Train 2'), state: 'failed' }],
        },
      ]);
      f.detectChanges();
      expect(card('t2').querySelector('details')!.open).toBe(true);
    });
  });

  // Changed on purpose by the review of #603: the queue tabs stay under the now line as the last lander leaves.
  it('has no tabs for one repository, and keeps its place without a lander', () => {
    phone((f) => {
      const el: HTMLElement = f.nativeElement;
      f.componentInstance.landers.set([landers[0]!]);
      f.detectChanges();
      expect(tablist(el, 'Landers')).toBeNull();
      f.componentInstance.landers.set([]);
      f.detectChanges();
      expect(el.querySelector('[data-zone="landing"]')).not.toBeNull();
      expect(el.querySelector('.bx-rv')!.contains(tablist(el, 'Queues'))).toBe(true);
    });
  });
});
