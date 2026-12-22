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
/** The queues' states in turn: "needs you" is a stuck queue whose words say that it waits for the reader. */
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
        tone: state === 'you' ? 'stuck' : state,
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
}
