import { Component, inject } from '@angular/core';
import { BxRiver } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "River what-if" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-what-if-section',
  imports: [BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River what-if</h3>
    <bx-river
      [allLines]="true"
      data-testid="river-whatif"
      [queues]="['Queue A', 'Queue B', 'Queue C']"
      [batches]="s.riverWhatIfBatches"
      nowLabel="now 16:40"
      [pool]="s.riverPool"
      [milestones]="[{ id: 'm-1', label: '~12 Dec · Docs complete', group: 'g-2' }]"
      [changes]="[
        { id: 'r-4', text: 'starts 2 h earlier' },
        { id: 'S-51', text: 'ready tomorrow 07:00, was 11:00' },
        { id: 'm-1', text: 'was 14 Dec' },
      ]"
      [whatIf]="{
        summary: '+1 agent now: Queue C takes 3 steps, Docs complete 2 days earlier',
        added: ['Queue C', 'r-9'],
        baseline: { queues: ['Queue A', 'Queue B'], batches: s.riverBatches, pool: s.riverPool },
      }"
      (apply)="s.riverWhatIfEvent.set('apply')"
      (discard)="s.riverWhatIfEvent.set('discard')"
    />
    <p class="hint" data-testid="river-whatif-events">{{ s.riverWhatIfEvent() || 'no event yet' }}</p>
  `,
})
export class CatRiverWhatIfSection {
  protected readonly s = inject(CatalogueState);
}
