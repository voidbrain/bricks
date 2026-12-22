import { Component, inject } from '@angular/core';
import { BxRiver } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "River owner kinds" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-owner-kinds-section',
  imports: [BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River owner kinds</h3>
    <!-- F-074-T01: owner steps by kind on a queue's step icons and the pool's chips: 🧑‍🔧 to do, 🤔 to decide. -->
    <div class="bx-stack bx-gap-2" data-testid="river-owner-kinds">
      <bx-river
        [queues]="['Queue A']"
        [batches]="s.ownerKindBatches"
        nowLabel="now 16:40"
        [pool]="s.ownerKindPool"
      />
      <bx-river
        lang="it"
        [queues]="['Coda A']"
        [batches]="s.ownerKindBatchesIt"
        nowLabel="ora 16:40"
        [pool]="s.ownerKindPoolIt"
        [labels]="{
          owner: 'tuo',
          ownerDo: 'tuo da fare',
          ownerDecide: 'tuo da decidere',
          band: { steps: 'Passi', done: 'fatto', running: 'in corso', todo: 'da fare', owner: 'tuo', ownerDo: 'tuo da fare', ownerDecide: 'tuo da decidere' },
        }"
      />
    </div>
  `,
})
export class CatRiverOwnerKindsSection {
  protected readonly s = inject(CatalogueState);
}
