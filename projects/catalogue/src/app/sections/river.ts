import { Component, inject } from '@angular/core';
import { BxRiver } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "River" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-section',
  imports: [BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River</h3>
    <bx-river
      [allLines]="true"
      data-testid="river"
      [queues]="['Queue A', 'Queue B']"
      [batches]="s.riverBatches"
      nowLabel="now 16:40"
      [lanes]="[
        { id: 'n1', label: 'Night 9 Dec 01:00', planned: true },
        { id: 'n2', label: 'Night 10 Dec 01:00', planned: false },
      ]"
      [blockers]="s.riverBlockers"
      [pool]="s.riverPool"
      [milestones]="[
        { id: 'm-1', label: '~12 Dec · Docs complete', group: 'g-2', steps: ['S-51', 'S-53'] },
      ]"
      (openGroupsChange)="s.riverEvent.set('open: ' + ($event ?? []).join(' '))"
      [parked]="s.riverParked"
      (stepOpen)="s.riverEvent.set('step: ' + $event)"
      (stepMenu)="s.riverEvent.set('menu: ' + $event.id)"
      (groupExpand)="s.riverEvent.set('expand: ' + $event)"
      [trains]="s.riverTrains"
      [labels]="{
        status: { waiting: 'in attesa' },
        done: 'fatti',
        hoursLeft: 'h rimaste',
        checksOf: 'controlli {done} di {total}',
      }"
      (open)="s.riverEvent.set('open: ' + $event.id)"
    />
    <p class="hint" data-testid="river-events">{{ s.riverEvent() || 'no event yet' }}</p>
    <h4>A queue that starts later, stacked on demand</h4>
    <bx-river
      [allLines]="true"
      data-testid="river-queues"
      [queues]="['Queue A', { name: 'Queue C', start: 'starts tomorrow 01:00' }]"
      [batches]="s.riverQueueBatches"
      [trains]="s.riverQueueTrains"
      nowLabel="now 16:40"
      [stacked]="s.riverStacked()"
      (stackToggle)="s.toggleRiverStack($event)"
    />
  `,
})
export class CatRiverSection {
  protected readonly s = inject(CatalogueState);
}
