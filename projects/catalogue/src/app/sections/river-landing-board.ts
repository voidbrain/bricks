import { Component, computed, inject, signal } from '@angular/core';
import {
  BxCard,
  BxLandingBoard,
  BxRiver,
  BxTrainPanel,
  type LandingLander,
  type LandingTrain,
  type RiverBatch,
  type RiverPoolGroup,
  type RiverReturn,
  type RiverTrain,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** `passed` of `total` CI jobs passed, the rest running. */
function jobs(passed: number, total: number): NonNullable<LandingTrain['jobs']> {
  return Array.from({ length: total }, (_, i) => ({
    name: `job ${i + 1}`,
    state: i < passed ? 'passed' : 'running',
  }));
}

/** Landed trains numbered `from` to `to`, oldest first. */
function landedTrains(from: number, to: number, day: string): readonly RiverTrain[] {
  return Array.from({ length: to - from + 1 }, (_, i) => ({
    id: `late-${from + i}`,
    label: `Train #${900 + from + i} · landed`,
    state: 'passed',
    landed: true,
    day,
    prs: [{ label: `#${800 + from + i}`, state: 'passed', merged: true }],
  }));
}

/** B-096-T02: a long past: 400 trains over 20 days, with five batches a day that no train carried. */
const MANY_DAYS = Array.from({ length: 20 }, (_, i) => `${i + 11} Nov`);
const MANY_TRAINS = MANY_DAYS.flatMap((day, i) => landedTrains(i * 20 - 399, i * 20 - 380, day));
const MANY_BATCHES: readonly RiverBatch[] = MANY_DAYS.flatMap((day, i) =>
  Array.from({ length: 5 }, (_, n) => ({
    id: `many-${i}-${n}`,
    label: `${'ABCD'[n % 4]}·${i * 5 + n}`,
    queue: `Queue ${'ABCD'[n % 4]}`,
    zone: 'past' as const,
    status: 'done' as const,
    steps: [],
    done: 4,
    total: 4,
    hoursLeft: 0,
    day,
  })),
);

const BROWSER_3 = { name: 'browser 3', href: 'https://git.example.test/runs/31' };

const RED: LandingLander = {
  id: 'red',
  repository: 'Red lander',
  mark: '🍎',
  queues: ['Queue A', 'Queue B', 'Queue C', 'Queue D'],
  queueReasons: {
    'Queue A': '#941 waits for its checks, 9 of 14',
    'Queue C': '#965 sent back: the lint check fails on two files',
    'Queue D': '#967 waits for its review',
  },
  waiting: [
    {
      label: '#941',
      href: 'https://git.example.test/pull/941',
      from: 'Queue A',
      why: 'checks 9 of 14',
      state: 'running',
    },
    {
      label: '#965',
      href: 'https://git.example.test/pull/965',
      from: 'Queue C',
      why: 'sent back',
      state: 'sent-back',
      failedChecks: ['lint'],
    },
    { label: '#967', href: 'https://git.example.test/pull/967', from: 'Queue D', why: 'in review' },
    {
      label: '#972',
      href: 'https://git.example.test/pull/972',
      from: 'Queue B',
      why: 'not landed · keeper on it',
      state: 'sent-back',
      opens: true,
      failedChecks: ['lint'],
    },
  ],
  trains: [
    {
      id: 'lb-969',
      label: 'Train #969',
      state: 'passed',
      expectedMerge: '~11:20',
      jobs: jobs(12, 14),
      prs: [
        {
          label: '#964',
          href: 'https://git.example.test/pull/964',
          from: 'Queue A',
          state: 'passed',
        },
        {
          label: '#968',
          href: 'https://git.example.test/pull/968',
          from: 'records',
          state: 'passed',
        },
      ],
    },
    {
      id: 'lb-970',
      label: 'Train #970',
      state: 'running',
      expectedMerge: '~11:45',
      jobs: jobs(3, 14),
      prs: [
        {
          label: '#907',
          href: 'https://git.example.test/pull/907',
          from: 'Queue B',
          state: 'running',
        },
        {
          label: '#944',
          href: 'https://git.example.test/pull/944',
          from: 'Queue D',
          state: 'running',
        },
        {
          label: '#948',
          href: 'https://git.example.test/pull/948',
          from: 'Queue C',
          state: 'running',
        },
      ],
    },
  ],
  noTrain: 'No train yet',
};

const BLUE: LandingLander = {
  id: 'blue',
  repository: 'Blue lander',
  mark: '🫐',
  queues: ['Queue B'],
  waiting: [
    {
      label: '#511',
      href: 'https://git.example.test/pull/511',
      from: 'Queue B',
      why: 'checks 5 of 11',
      state: 'running',
    },
    { label: '#513', href: 'https://git.example.test/pull/513', from: 'Queue B', why: 'in review' },
  ],
  trains: [
    {
      id: 'lb-512',
      label: 'Train #512',
      state: 'failed',
      failedChecks: [BROWSER_3],
      jobs: jobs(7, 11),
      prs: [
        {
          label: '#506',
          href: 'https://git.example.test/pull/506',
          from: 'Queue B',
          state: 'passed',
        },
        {
          label: '#507',
          href: 'https://git.example.test/pull/507',
          from: 'Queue B',
          state: 'failed',
          failedChecks: [BROWSER_3],
        },
      ],
    },
  ],
  noTrain: 'No train yet',
};

const GREEN: LandingLander = {
  id: 'green',
  repository: 'Green lander',
  mark: '🍏',
  queues: ['Queue A', 'Queue C'],
  waiting: [
    {
      label: '#668',
      href: 'https://git.example.test/pull/668',
      from: 'Queue C',
      why: 'checks 2 of 4',
      state: 'running',
    },
    {
      label: '#670',
      href: 'https://git.example.test/pull/670',
      from: 'Queue A',
      why: 'checks 1 of 4',
      state: 'running',
    },
  ],
  trains: [],
  noTrain: 'No train yet',
  noTrainReason: '2 PRs wait for their checks',
};

/** The catalogue's "River with a landing board" section (F-033-T49), loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-landing-board-section',
  imports: [BxCard, BxLandingBoard, BxRiver, BxTrainPanel],
  styles: [
    ':host { display: contents; }',
    CATALOGUE_STYLES,
    `
      .river-fit {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 320px;
        gap: var(--bx-space-4);
      }
      .river-late {
        --bx-river-max-height: 26rem;
      }
      @media (max-width: 60rem) {
        .river-fit {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
  template: `
    <h3>River with a landing board</h3>
    <!-- F-033-T49: from the bottom up the queues, the now line, one lander per repository, its trains, the past. -->
    <bx-river
      data-testid="river-landing-board"
      [allLines]="true"
      [queues]="queues"
      [batches]="s.landingBatches"
      [trains]="trains"
      [pool]="pool"
      nowLabel="now 11:00"
      nowTime="11:00"
      [stacked]="true"
      [labels]="{ done: '' }"
    >
      <bx-landing-board
        #board
        bx-river-landing
        [landers]="landers"
        trainDetails
        (trainOpen)="openTrain.set($event)"
        (waitingOpen)="openPr.set($event.waiting.label)"
      />
    </bx-river>
    <p class="hint">A train's name opens its panel; Close and Escape put focus back on the name.</p>
    <!-- F-033-T72: a PR that did not land leads to what the host knows of it. -->
    <p class="hint" role="status">A PR's words open its details where the host says so. Opened: {{ openPr() || 'none' }}.</p>
    <div class="train-panel-demo" data-testid="river-landing-board-panel">
      @if (openTrain(); as t) {
        <bx-train-panel [train]="t" (closed)="openTrain.set(null); board.focusTrain(t.id)" />
      }
    </div>
    <h4>Beside a panel</h4>
    <!-- F-033-T52: the queues' columns and gaps shrink before the river scrolls sideways. -->
    <!-- F-033-T54: the host keeps which batches, landers and trains are drawn in full, and switches them all. -->
    <p class="hint">
      <button type="button" class="demo-button" data-stack-all [attr.aria-pressed]="stacked().length > 0" (click)="toggleAll()">
        Stack all
      </button>
      <!-- F-033-T55: work sent back, failed or skipped, from its card to the batch that has it now. -->
      <button type="button" class="demo-button" data-return-lines [attr.aria-pressed]="back()" (click)="back.set(!back())">
        Return lines
      </button>
      <button type="button" class="demo-button" data-all-lines [attr.aria-pressed]="all()" (click)="all.set(!all())">
        All dependency lines
      </button>
    </p>
    <div class="river-fit" data-testid="river-fit">
      <bx-river
        [queues]="queues"
        [batches]="fitBatches"
        [trains]="trains"
        [pool]="fitPool"
        nowLabel="now 11:00"
        nowTime="11:00"
        [returns]="back() ? returns : []"
        [allLines]="all()"
        [stacked]="stacked()"
        (stackToggle)="toggle($event)"
        [labels]="{ done: '' }"
      >
        <bx-landing-board
          bx-river-landing
          [landers]="landers"
          [headingLevel]="5"
          stackable
          [stacked]="stacked()"
          (stackToggle)="toggle($event)"
        />
      </bx-river>
      <bx-card heading="Plan" [headingLevel]="5" quiet>A panel of 320 px.</bx-card>
    </div>
    <h4>Late data</h4>
    <!-- B-096: the past and the landers arrive after the queues; the now line stays where the reader has it. -->
    <p class="hint">
      <button type="button" class="demo-button" data-late="past" (click)="latePast.set(true)">Load the past</button>
      <button type="button" class="demo-button" data-late="more" (click)="lateMore.set(true)">Load older trains</button>
      <button type="button" class="demo-button" data-late="landers" (click)="lateLanders.set(!lateLanders())">Load the landers</button>
      <button type="button" class="demo-button" data-late="lands" (click)="lateLands.set(true)">Land a train</button>
      <button type="button" class="demo-button" data-late="many" (click)="lateMany.set(true)">Load 400 older trains</button>
      <button type="button" class="demo-button" data-late="again" (click)="lateDrawn.set(lateDrawn() + 1)">Draw it again</button>
    </p>
    @for (drawn of [lateDrawn()]; track drawn) {
      <bx-river
        class="river-late"
        data-testid="river-late"
        [queues]="queues"
        [batches]="lateBatches()"
        [trains]="lateTrains()"
        [pool]="pool"
        nowLabel="now 11:00"
        nowTime="11:00"
        [stacked]="true"
        [labels]="{ done: '' }"
      >
        <bx-landing-board
          bx-river-landing
          [landers]="lateBoard()"
          [headingLevel]="5"
        />
      </bx-river>
    }
    <h4>One repository</h4>
    <!-- Its card stays as wide as a queue's column. -->
    <bx-river
      data-testid="river-landing-board-one"
      [queues]="queues"
      [batches]="s.landingBatches"
      nowLabel="now 11:00"
      nowTime="11:00"
    >
      <bx-landing-board bx-river-landing [landers]="one" [headingLevel]="5" />
    </bx-river>
  `,
})
export class CatRiverLandingBoardSection {
  protected readonly s = inject(CatalogueState);
  protected readonly queues = [
    { name: 'Queue A', meta: 'runner 1' },
    { name: 'Queue B', meta: 'runner 2' },
    { name: 'Queue C', meta: 'runner 3' },
    { name: 'Queue D', meta: 'runner 4' },
  ];
  /** The same batches, with needs across the queues: their lines run in the gaps. */
  protected readonly fitBatches = this.s.landingBatches.map((b) =>
    b.id === 'lb-b2'
      ? { ...b, dependsOn: ['lb-a', 'lb-d'] }
      : b.id === 'lb-a2'
        ? { ...b, dependsOn: ['lb-c'] }
        : b,
  );
  protected readonly landers = [RED, BLUE, GREEN];
  protected readonly one = [BLUE];
  private readonly cards = [
    ...this.fitBatches.map((b) => b.id),
    ...this.landers.flatMap((l) => [l.id, ...l.trains.map((t) => t.id)]),
  ];
  protected readonly stacked = signal<readonly string[]>(this.cards);
  protected toggle(id: string): void {
    this.stacked.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }
  protected toggleAll(): void {
    this.stacked.update((ids) => (ids.length ? [] : this.cards));
  }
  protected readonly back = signal(false);
  protected readonly all = signal(false);
  protected readonly returns: readonly RiverReturn[] = [
    {
      kind: 'fix',
      what: '#965',
      mark: RED.mark!,
      from: { id: RED.id, label: RED.repository },
      to: { id: 'lb-c', label: 'C·31' },
      reason: '#965 sent back: the lint check fails on two files',
    },
    { kind: 'fix', what: '#967', from: { id: RED.id, label: RED.repository } },
    { kind: 'fix', what: '#972', from: { id: RED.id, label: RED.repository }, outside: true },
    {
      kind: 'fix',
      what: '#507',
      mark: BLUE.mark!,
      from: { id: BLUE.trains[0]!.id, label: BLUE.trains[0]!.label },
      to: { id: 'lb-b', label: 'B·7' },
      reason: '#507 failed: browser 3, a card loses its focus',
    },
    {
      kind: 'carry',
      what: 'S-105',
      from: { id: 'lb-a', label: 'A·14' },
      to: { id: 'lb-a2', label: 'A·15' },
      reason: 'S-105 moved: it waits for an answer until tomorrow',
    },
  ];
  protected readonly latePast = signal(false);
  protected readonly lateMore = signal(false);
  protected readonly lateLanders = signal(false);
  protected readonly lateLands = signal(false);
  protected readonly lateMany = signal(false);
  /** Counts up to draw the river anew with what has arrived, as on a first load. */
  protected readonly lateDrawn = signal(0);
  /** The landers; once Train #969 has landed the board has it no more. */
  protected readonly lateBoard = computed(() =>
    !this.lateLanders()
      ? []
      : this.lateLands()
        ? [{ ...RED, trains: RED.trains.slice(1) }, BLUE, GREEN]
        : this.landers,
  );
  protected readonly lateBatches = computed(() => [
    ...(this.lateMany() ? MANY_BATCHES : []),
    ...(this.latePast()
      ? [
          {
            ...this.s.landingBatches[0]!,
            id: 'late-loose',
            label: 'A·12',
            zone: 'past' as const,
            status: 'done' as const,
            steps: [],
            done: 6,
            total: 6,
            hoursLeft: 0,
            day: 'Thu 11 Dec',
            start: undefined,
            time: undefined,
          },
        ]
      : []),
    ...this.s.landingBatches,
  ]);
  protected readonly lateTrains = computed((): readonly RiverTrain[] => [
    ...(this.lateMany() ? MANY_TRAINS : []),
    ...(this.lateMore() ? landedTrains(1, 5, 'Wed 10 Dec') : []),
    ...(this.latePast() ? landedTrains(6, 13, 'Thu 11 Dec') : []),
    ...(this.lateLands() ? [{ ...RED.trains[0]!, landed: true, day: 'Fri 12 Dec' }] : []),
    ...(this.lateLanders() ? [...RED.trains.slice(this.lateLands() ? 1 : 0), ...BLUE.trains] : []),
  ]);
  protected readonly openTrain = signal<LandingTrain | null>(null);
  protected readonly openPr = signal('');
  /** The river's own trains: the landed one is the past; the others show in its Landing zone on a phone. */
  protected readonly trains: readonly RiverTrain[] = [
    {
      id: 'lb-963',
      label: 'Train #963',
      state: 'passed',
      landed: true,
      mark: '🍎',
      project: 'Red lander',
      prs: [{ label: '#961', state: 'passed', merged: true }],
    },
    ...RED.trains,
    ...BLUE.trains,
  ];
  /** More steps that wait on a batch: their lines pass the list's head side by side. */
  protected readonly fitPool: readonly RiverPoolGroup[] = [
    {
      id: 'lb-g',
      label: '~16:00',
      steps: [
        { id: 'S-91', title: 'Paint the bracket', meta: '1 h', dependsOn: ['lb-a'] },
        // F-033-T58: with a project's mark the chip leaves the project out of the ID it shows; without one it stays.
        { id: 'Red:S-92', title: 'Label the shelf', projectMark: '🍎', meta: '1 h' },
      ],
    },
    {
      id: 'lb-g2',
      label: '~18:30',
      steps: [
        { id: 'S-93', title: 'Sand the lid', meta: '1 h', dependsOn: ['lb-b', 'lb-b2'] },
        { id: 'Blue:S-94', title: 'Oil the hinge', meta: '1 h', dependsOn: ['lb-b', 'lb-d'] },
        { id: 'S-95', title: 'Test the lamp', meta: '1 h', dependsOn: ['lb-a2', 'lb-d'] },
      ],
    },
  ];
  protected readonly pool: readonly RiverPoolGroup[] = [
    {
      id: 'lb-g',
      label: '~16:00',
      steps: [
        { id: 'S-91', title: 'Paint the bracket', meta: '1 h', dependsOn: ['lb-a'] },
        { id: 'S-92', title: 'Label the shelf', meta: '1 h' },
      ],
    },
  ];
}
