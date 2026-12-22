import { Component, inject } from '@angular/core';
import { BxRiver } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "River stacked notes" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-stacked-note-section',
  imports: [BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River stacked notes</h3>
    <!-- F-033-T45: every band stacked, each keeping its note line under the head (stackedNote). -->
    <div class="bx-stack bx-gap-2" data-testid="river-stacked-note">
      <bx-river
        [queues]="['Queue A', 'Queue B']"
        [batches]="s.stackedNoteBatches"
        nowLabel="now 16:40"
        [stacked]="true"
        [stackedNote]="true"
      />
    </div>
  `,
})
export class CatRiverStackedNoteSection {
  protected readonly s = inject(CatalogueState);
}
