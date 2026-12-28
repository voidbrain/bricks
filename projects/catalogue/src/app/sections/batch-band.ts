import { Component, inject } from '@angular/core';
import { BxBatchBand } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Batch band" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-batch-band-section',
  imports: [BxBatchBand],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Batch band</h3>
    <div class="bx-stack bx-gap-2" data-testid="batch-bands">
      @for (b of s.batchBands; track b.id) {
        <bx-batch-band [batch]="b" (open)="s.batchEvent.set('open: ' + $event.id)" />
      }
      <bx-batch-band [batch]="s.batchBands[0]" [genes]="true" />
      <bx-batch-band
        [batch]="s.batchBands[2]"
        [genes]="true"
        colourBy="category"
        [statusLabels]="{ waiting: 'in attesa' }"
        doneLabel="fatti"
        hoursLeftLabel="h rimaste"
      />
    </div>
    <div class="bx-stack bx-gap-2" data-testid="batch-bands-steps">
      <bx-batch-band
        [batch]="s.steppedBand"
        [stacked]="true"
        (stepOpen)="s.batchEvent.set('step: ' + $event)"
      />
      <bx-batch-band
        [batch]="s.steppedBand"
        [queued]="true"
        [statusLabels]="{ running: 'in corso' }"
        [labels]="{ steps: 'Passi', done: 'fatto', running: 'in corso', todo: 'da fare', owner: 'tuo', waitsOnOwner: 'aspetta te', you: 'tu' }"
      />
      <bx-batch-band
        [batch]="s.movedBand"
        (stepOpen)="s.batchEvent.set('step: ' + $event)"
      />
      <bx-batch-band
        [batch]="s.movedBand"
        [labels]="{ todo: 'da fare', running: 'in corso', done: 'fatto', skipped: 'saltato', skippedCount: 'saltati', of: 'su', from: 'portato da', to: 'portato a' }"
        doneLabel="fatti"
        (stepOpen)="s.batchEvent.set('passo: ' + $event)"
      />
      <!-- F-033-T34: a stacked band whose steps have no cards (a past band) still draws each step's state. -->
      <bx-batch-band
        [batch]="s.pastBand"
        [stacked]="true"
        (stepOpen)="s.batchEvent.set('step: ' + $event)"
      />
      <!-- F-033-T47: each tick's detail, in the host's words, ends its name and title. -->
      <bx-batch-band [batch]="s.detailBand" (stepOpen)="s.batchEvent.set('step: ' + $event)" />
    </div>
    <!-- F-086-T01: a second line that wraps, with a link to an address, then one the host opens (Italian). -->
    <div class="bx-stack bx-gap-2" data-testid="batch-bands-more">
      <bx-batch-band [batch]="s.moreBands[0]" />
      <bx-batch-band
        [batch]="s.moreBands[1]"
        [statusLabels]="{ running: 'in corso' }"
        doneLabel="fatti"
        hoursLeftLabel="h rimaste"
        [labels]="{ steps: 'Passi', done: 'fatto', running: 'in corso', todo: 'da fare', skipped: 'saltato', from: 'portato da', newTab: 'si apre in una nuova scheda' }"
        (noteLinkOpen)="s.batchEvent.set('treno: ' + $event.id)"
      />
    </div>
    <p class="hint" data-testid="batch-events">{{ s.batchEvent() || 'no event yet' }}</p>
  `,
})
export class CatBatchBandSection {
  protected readonly s = inject(CatalogueState);
}
