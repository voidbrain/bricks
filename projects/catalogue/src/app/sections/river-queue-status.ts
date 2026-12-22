import { Component, computed, signal } from '@angular/core';
import {
  BxButton,
  BxRiver,
  type RiverBatch,
  type RiverQueue,
  type RiverQueueStatus,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

type Words = Readonly<Record<'ok' | 'waiting' | 'stuck' | 'why' | 'now' | 'note', string>>;
const EN: Words = {
  ok: 'working',
  waiting: 'waiting since 10:54',
  stuck: 'stuck since 10:08',
  why: 'Relay has 23 open PRs (limit 20) · starts the next step once the open PRs fall under the limit',
  now: 'now 11:00',
  note: 'S-92 now · S-93 ~12:30, then the closing sweep',
};
const IT: Words = {
  ok: 'al lavoro',
  waiting: 'in attesa dalle 10:54',
  stuck: 'ferma dalle 10:08',
  why: 'Relay ha 23 PR aperte (limite 20) · avvia il passo successivo quando le PR aperte scendono sotto il limite',
  now: 'adesso 11:00',
  note: 'S-92 adesso · S-93 ~12:30, poi il giro di chiusura',
};
const RUNNERS = ['claude', 'antigravity', 'claude-sdk-overnight', 'codex'];
const TONES = ['ok', 'waiting', 'stuck'] as const;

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
  protected readonly counts = [1, 2, 4, 6];
  protected readonly count = signal(4);
  protected readonly italian = signal(false);
  protected readonly words = computed(() => (this.italian() ? IT : EN));
  protected readonly queues = computed(() =>
    Array.from({ length: this.count() }, (_, i): RiverQueue => {
      const tone = TONES[i % TONES.length]!;
      const status: RiverQueueStatus = {
        text: this.words()[tone],
        tone,
        ...(tone === 'ok' ? {} : { detail: this.words().why }),
      };
      return { name: `Q-0${i + 1}`, meta: RUNNERS[i % RUNNERS.length]!, status };
    }),
  );
  protected readonly batches = computed(() =>
    this.queues().map((q, i): RiverBatch => ({
      id: `qs-${i + 1}`,
      label: `${q.name}·1`,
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
