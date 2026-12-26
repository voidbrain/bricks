import { Component, computed, signal } from '@angular/core';
import {
  BxButton,
  BxRiver,
  type RiverBatch,
  type RiverQueue,
  type RiverQueueStatus,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

type Words = Readonly<
  Record<'ok' | 'waiting' | 'stuck' | 'you' | 'why' | 'decide' | 'starts' | 'now' | 'note', string>
>;
const EN: Words = {
  ok: 'working',
  waiting: 'waiting since 10:54',
  stuck: 'stuck since 10:08',
  you: 'needs you since 10:08',
  why: 'Relay has 23 open PRs (limit 20) · starts the next step once the open PRs fall under the limit',
  decide: 'S-95 is your decision · goes on once you answer',
  starts: 'starts 01:00',
  now: 'now 11:00',
  note: 'S-92 now · S-93 ~12:30, then the closing sweep',
};
const IT: Words = {
  ok: 'al lavoro',
  waiting: 'in attesa dalle 10:54',
  stuck: 'ferma dalle 10:08',
  you: 'aspetta te dalle 10:08',
  why: 'Relay ha 23 PR aperte (limite 20) · avvia il passo successivo quando le PR aperte scendono sotto il limite',
  decide: 'S-95 è una tua decisione · riprende appena rispondi',
  starts: 'parte 01:00',
  now: 'adesso 11:00',
  note: 'S-92 adesso · S-93 ~12:30, poi il giro di chiusura',
};
const RUNNERS = ['claude', 'antigravity', 'claude-sdk-overnight', 'codex'];
const LONG_RUNNER = 'claude-sdk-overnight-with-fallback';
/** A batch of the quiet example, one hour a step. */
const held = (
  id: string,
  queue: string,
  zone: 'running' | 'queued' | 'future',
  steps: number,
  dependsOn: readonly string[] = [],
): RiverBatch => ({
  id: `quiet-${id}`,
  label: `${queue}·${id.slice(-1)}`,
  queue,
  zone,
  done: zone === 'running' ? 1 : 0,
  total: steps,
  hoursLeft: steps,
  status: zone === 'running' ? 'running' : 'waiting',
  dependsOn: dependsOn.map((d) => `quiet-${d}`),
  steps: Array.from({ length: steps }, (_, i) => ({
    id: `S-${queue.slice(-1)}${id.slice(-1)}${i}`,
    title: 'An invented step',
    state: i === 0 && zone === 'running' ? ('done' as const) : ('todo' as const),
  })),
});
/** A batch at its start time (F-033-T66). */
const at = (b: RiverBatch, day: number, time: string): RiverBatch => ({
  ...b,
  label: b.label.replace('Q-0', 'Q'),
  time,
  day: day === 11 ? 'Fri 11' : 'Sat 12',
  start: Date.parse(`2026-12-${day}T${time}:00Z`),
});
/** Its steps as cards, to open it (F-033-T67). */
const withCards = (b: RiverBatch): RiverBatch => ({
  ...b,
  steps: b.steps.map((s) => ({
    ...s,
    card: { id: s.id, title: 'An invented step', stateWord: 'code · to do', meta: '1 h' },
  })),
});
/** The queues' states in turn. */
const STATES = ['ok', 'waiting', 'stuck', 'you'] as const;

/** The catalogue's "River queue status" section (F-033-T44): 1 to 6 queues, long runner names, two languages. */
@Component({
  selector: 'cat-river-queue-status-section',
  imports: [BxButton, BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River queue status</h3>
    <div class="bx-stack bx-gap-2" data-testid="river-queue-status">
      <div class="bx-cluster bx-gap-1">
        @for (n of counts; track n) {
          <bx-button (click)="count.set(n)">Queues: {{ n }}</bx-button>
        }
        <bx-button (click)="italian.set(!italian())">English / Italiano</bx-button>
        <bx-button (click)="long.set(!long())">Short / long names</bx-button>
      </div>
      <bx-river
        [queues]="queues()"
        [batches]="batches()"
        [nowLabel]="words().now"
        [queueMenus]="true"
      />
    </div>
    <div class="bx-stack bx-gap-2">
      <!-- F-033-T63: a queue paused with work running, one stopped, one over its limit, and Q-01 that works. -->
      <h4>Quiet queues</h4>
      <bx-river
        data-testid="river-quiet"
        [queues]="quietQueues()"
        [batches]="quietBatches"
        [nowLabel]="words().now"
        [allLines]="true"
      />
    </div>
    <div class="bx-stack bx-gap-2">
      <!-- F-033-T66: nothing of another queue starts between Q-01·2 and Q-01·3; Q-01·5 comes on the next day. -->
      <h4>One batch after the other</h4>
      <bx-river
        data-testid="river-follows"
        [queues]="followQueues"
        [batches]="followBatches"
        [labels]="{ done: '' }"
        [nowLabel]="words().now"
      />
    </div>
    <div class="bx-stack bx-gap-2">
      <!-- F-033-T67: opening Q1·2 leaves Q2 and Q3 where they are; Q1·3 makes room for it. -->
      <h4>A batch opens alone</h4>
      <bx-river
        data-testid="river-opens"
        [queues]="openQueues"
        [batches]="openBatches"
        [labels]="{ done: '' }"
        [nowLabel]="words().now"
        [stacked]="opened()"
        (stackToggle)="flip($event)"
      />
    </div>
  `,
})
export class CatRiverQueueStatusSection {
  protected readonly counts = [1, 2, 3, 4, 6];
  protected readonly count = signal(4);
  protected readonly italian = signal(false);
  protected readonly long = signal(false);
  protected readonly words = computed(() => (this.italian() ? IT : EN));
  protected readonly queues = computed(() =>
    Array.from({ length: this.count() }, (_, i): RiverQueue => {
      const state = STATES[i % STATES.length]!;
      const status: RiverQueueStatus = {
        text: this.words()[state],
        tone: state === 'you' ? 'owner' : state,
        ...(state === 'ok'
          ? {}
          : { detail: state === 'you' ? this.words().decide : this.words().why }),
      };
      return {
        name: this.long() ? `Night maintenance ${i + 1}` : `Q-0${i + 1}`,
        meta: this.long() && i % 2 ? LONG_RUNNER : RUNNERS[i % RUNNERS.length]!,
        status,
        // The sixth starts later: its head is dashed.
        ...(i === 5 ? { start: this.words().starts } : {}),
      };
    }),
  );
  protected readonly batches = computed(() =>
    this.queues().map((q, i): RiverBatch => ({
      id: `qs-${i + 1}`,
      label: `Q-0${i + 1}·1`,
      queue: q.name,
      zone: 'running',
      done: 1,
      total: 3,
      hoursLeft: 3,
      status: 'running',
      note: this.words().note,
      steps: [],
    })),
  );
  protected readonly quietQueues = computed((): RiverQueue[] => {
    const it = this.italian();
    const card = it ? 'in pausa' : 'paused';
    return [
      { name: 'Q-01', meta: 'claude' },
      { name: 'Q-02', meta: 'claude', quiet: { text: it ? 'In pausa' : 'Paused', card } },
      // Its start is said nowhere while it is quiet (F-033-T64).
      {
        name: 'Q-03',
        meta: 'codex',
        start: 'starts 21:00',
        quiet: { text: it ? 'Ferma' : 'Stopped', card },
      },
      {
        name: 'Q-04',
        meta: 'claude',
        quiet: {
          text: it ? 'Oltre il massimo di 4' : 'Over max 4',
          card: it ? 'sospeso' : 'on hold',
        },
      },
    ];
  });
  // Q-01·2 waits for Q-03·1: its line crosses the ones of Q-02, and keeps its colour.
  protected readonly quietBatches: readonly RiverBatch[] = [
    held('q1-1', 'Q-01', 'running', 5),
    held('q1-2', 'Q-01', 'queued', 8, ['q3-1']),
    held('q1-3', 'Q-01', 'future', 7),
    held('q2-1', 'Q-02', 'running', 6),
    held('q2-2', 'Q-02', 'queued', 7),
    held('q2-3', 'Q-02', 'future', 4),
    held('q3-1', 'Q-03', 'queued', 8),
    held('q3-2', 'Q-03', 'future', 10),
    held('q4-1', 'Q-04', 'queued', 6),
    held('q4-2', 'Q-04', 'future', 9),
  ];
  protected readonly openQueues: readonly RiverQueue[] = [
    { name: 'Q-01', meta: 'claude' },
    { name: 'Q-02', meta: 'codex' },
    { name: 'Q-03', meta: 'claude' },
  ];
  protected readonly openBatches: readonly RiverBatch[] = [
    withCards(at(held('o1-1', 'Q-01', 'running', 4), 11, '04:00')),
    withCards(at(held('o1-2', 'Q-01', 'queued', 5), 11, '07:13')),
    withCards(at(held('o2-2', 'Q-02', 'queued', 6), 11, '08:00')),
    withCards(at(held('o3-2', 'Q-03', 'queued', 5), 11, '09:30')),
    withCards(at(held('o2-3', 'Q-02', 'queued', 4, ['o3-2']), 11, '11:00')),
    withCards(at(held('o3-3', 'Q-03', 'queued', 5), 11, '12:15')),
    withCards(at(held('o1-3', 'Q-01', 'queued', 6), 11, '13:28')),
    withCards(at(held('o3-4', 'Q-03', 'queued', 12), 11, '15:00')),
    withCards(at(held('o2-4', 'Q-02', 'queued', 4), 11, '16:00')),
  ];
  protected readonly opened = signal<readonly string[]>([]);
  protected flip(id: string): void {
    this.opened.update((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  }
  protected readonly followQueues: readonly RiverQueue[] = [
    { name: 'Q-01', meta: 'claude' },
    { name: 'Q-02', meta: 'codex' },
  ];
  protected readonly followBatches: readonly RiverBatch[] = [
    at(held('f1-1', 'Q-01', 'running', 4), 11, '04:00'),
    at(held('f2-1', 'Q-02', 'running', 3), 11, '04:00'),
    at(held('f1-2', 'Q-01', 'queued', 10), 11, '07:13'),
    at(held('f1-3', 'Q-01', 'queued', 6), 11, '13:28'),
    at(held('f2-2', 'Q-02', 'queued', 5), 11, '15:00'),
    at(held('f1-4', 'Q-01', 'queued', 7), 11, '19:30'),
    at(held('f1-5', 'Q-01', 'queued', 4), 12, '02:30'),
  ];
}
