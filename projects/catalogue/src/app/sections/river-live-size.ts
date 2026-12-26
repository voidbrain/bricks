import { Component, computed, signal } from '@angular/core';
import { BxRiver, type RiverPoolView } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { LIVE_BATCHES, LIVE_QUEUES, MANY_BATCHES, MANY_QUEUES } from '../river-live-size';
import { POOL_LINE_BATCHES, POOL_LINE_GROUPS } from '../river-pool-lines';

/** The catalogue's "River at a live plan's size" section (B-105, B-106), loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-live-size-section',
  imports: [BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River at a live plan's size</h3>
    <!-- The line from each batch to the next of its queue always shows; the switch adds the dependencies. -->
    <p class="hint">
      <button type="button" class="demo-button" data-live-lines [attr.aria-pressed]="all()" (click)="all.set(!all())">
        All dependency lines
      </button>
    </p>
    <bx-river
      data-testid="river-live-size"
      [queues]="queues"
      [batches]="batches"
      [allLines]="all()"
      nowLabel="now 10:30"
      nowTime="10:30"
      next="Next"
      [labels]="{ done: '' }"
    />
    <h4>More queues than fit</h4>
    <!-- B-106-T06: where the river scrolls sideways, its gaps keep room for three lines. -->
    <p class="hint">
      @for (n of [4, 5, 6]; track n) {
        <button type="button" class="demo-button" [attr.data-many-queues]="n" [attr.aria-pressed]="many() === n" (click)="many.set(n)">
          {{ n }} queues
        </button>
      }
    </p>
    <bx-river
      data-testid="river-many-queues"
      [queues]="manyQueues()"
      [batches]="manyBatches()"
      [allLines]="true"
      nowLabel="now 10:30"
    />
    <h4>Lines to the steps in no batch yet</h4>
    <!-- F-033-T60: point at a step or a batch: its lines run between the dates and the steps. -->
    <bx-river
      data-testid="river-pool-lines"
      [queues]="['Queue A', 'Queue B']"
      [batches]="poolBatches"
      [pool]="pool"
      [(poolView)]="poolView"
      [poolRowLimit]="5"
      nowLabel="now 10:30"
    />
  `,
})
export class CatRiverLiveSizeSection {
  protected readonly queues = LIVE_QUEUES;
  protected readonly batches = LIVE_BATCHES;
  protected readonly all = signal(false);
  protected readonly many = signal(5);
  protected readonly manyQueues = computed(() => MANY_QUEUES.slice(0, this.many()));
  protected readonly manyBatches = computed(() =>
    MANY_BATCHES.filter((b) => this.manyQueues().includes(b.queue)),
  );
  protected readonly poolBatches = POOL_LINE_BATCHES;
  protected readonly pool = POOL_LINE_GROUPS;
  protected readonly poolView = signal<RiverPoolView>('flow');
}
