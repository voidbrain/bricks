import { Component, inject } from '@angular/core';
import { BxRiver, BxTrainPanel } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "River as the approved mock" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-as-the-approved-mock-section',
  imports: [BxRiver, BxTrainPanel],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River as the approved mock</h3>
    <bx-river
      [allLines]="true"
      #riverMock
      data-testid="river-mock"
      [queues]="[
        { name: 'Queue A', meta: 'claude' },
        { name: 'Queue B', meta: 'antigravity' },
        { name: 'Queue C', start: 'starts tomorrow 01:00' },
      ]"
      [queueMenus]="true"
      (queueMenu)="s.riverMockEvent.set('queue menu: ' + $event.id)"
      [stacked]="s.mockStacked()"
      (stackToggle)="s.toggleMockStack($event)"
      [batches]="s.mockBatches"
      [trains]="s.mockTrains"
      (trainOpen)="s.mockOpenTrain.set($event)"
      [trainMeter]="false"
      nowLabel="now 22:30"
      nowTime="22:30"
      [pool]="s.mockPool"
      [poolRowLimit]="6"
      [(poolView)]="s.mockPoolView"
      (poolViewChange)="s.riverMockEvent.set('view: ' + $event)"
      [milestones]="[
        { id: 'ms-1', label: '~18 Dec · area workshop-and-planning complete', group: 'p-week' },
        { id: 'ms-2', label: '~8 Jan · River v2 complete', group: 'p-later' },
      ]"
      [blockers]="[
        { id: 'F-172-T02', text: 'waits for a date' },
        { id: 'F-173-T01', text: 'waits for a decision' },
      ]"
      [parked]="s.riverParked"
      [labels]="{
        past: 'Past: scroll up for earlier trains',
        pool: 'Not in a batch yet · Workshop order · each queue picks from the top',
        done: '',
      }"
    />
    <p class="hint" data-testid="river-mock-events">{{ s.riverMockEvent() || 'no event yet' }}</p>
    <h3>River with a Next band</h3>
    <!-- F-033-T41: the running bands alone under the now line; the timed bands after them under Next. -->
    <div class="bx-stack bx-gap-2" data-testid="river-next">
      <bx-river
      [allLines]="true"
        [queues]="['Queue A', 'Queue B', 'Queue C']"
        [batches]="s.mockBatches"
        nowLabel="now 22:30"
        nowTime="22:30"
        next="Next"
        [labels]="{ done: '' }"
      />
      <bx-river
      [allLines]="true"
        lang="it"
        [queues]="['Queue A', 'Queue B', 'Queue C']"
        [batches]="s.mockBatches"
        nowLabel="ora 22:30"
        nowTime="22:30"
        next="Prossimi"
        [labels]="{ done: '', now: 'Ora', river: 'Fiume', queues: 'Code' }"
      />
    </div>
    <h3>Train panel</h3>
    <p class="hint">A train's head in the river above opens its panel; Close and Escape put focus back on the head.</p>
    <div class="train-panel-demo" data-testid="train-panel">
      @if (s.mockOpenTrain(); as t) {
        <bx-train-panel
          [train]="t"
          project="𖣂 NERV"
          [batches]="s.mockTrainBatches"
          (closed)="s.closeMockTrain(riverMock, t.id)"
        />
      }
    </div>
    <div class="train-panel-demo" data-testid="train-panel-it">
      <bx-train-panel
        [train]="s.mockTrainWithJobs"
        project="𖣂 NERV"
        [batches]="s.mockTrainBatches"
        [labels]="{
          close: 'Chiudi',
          checks: 'Controlli',
          started: 'Partito',
          merge: 'Unione',
          prs: 'Pull request',
          batches: 'Lotti',
          newTab: 'si apre in una nuova scheda',
          checksOf: 'controlli {done} di {total}',
          states: { passed: 'superati', running: 'in corso', waiting: 'in attesa', failed: 'falliti' },
          jobs: 'Lavori CI',
          jobStates: { passed: 'superato', running: 'in corso', failed: 'fallito' },
          reruns: 'riesecuzioni',
          rerun: 'riesecuzione',
        }"
        (closed)="s.trainItEvent.set('closed')"
      />
    </div>
    <p class="hint" data-testid="train-panel-it-events">{{ s.trainItEvent() || 'no event yet' }}</p>
  `,
})
export class CatRiverAsTheApprovedMockSection {
  protected readonly s = inject(CatalogueState);
}
